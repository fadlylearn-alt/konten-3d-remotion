#!/usr/bin/env python3
"""Cloud-only lightweight SRT generator executed inside GitHub Actions (ubuntu-latest, CPU-only).

Pipeline:
1. Read public/audio/video_<N>.mp3 (imported from CapCut VO).
2. Run faster-whisper (model='base', device='cpu', compute_type='int8', language='id',
   word_timestamps=True, vad_filter=True).
3. Emit strict non-overlapping SRT cues of 2-4 words per cue -> public/audio/video_<N>.srt.

NO PyTorch / NO Chatterbox — designed for ~30-45s CI runtime with Hugging Face cache.
"""

from __future__ import annotations

import argparse
import re
import subprocess
from pathlib import Path
from typing import List, Tuple

MIN_WORDS_PER_CUE = 2
MAX_WORDS_PER_CUE = 4


def format_srt_timestamp(seconds: float) -> str:
    ms_total = max(0, int(round(seconds * 1000.0)))
    hours, rem = divmod(ms_total, 3_600_000)
    minutes, rem = divmod(rem, 60_000)
    secs, millis = divmod(rem, 1000)
    return f"{hours:02d}:{minutes:02d}:{secs:02d},{millis:03d}"


def probe_duration(audio_path: Path) -> float:
    proc = subprocess.run(
        [
            "ffprobe",
            "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            str(audio_path),
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    dur = float(proc.stdout.strip())
    if dur <= 0:
        raise RuntimeError(f"Durasi MP3 tidak valid: {proc.stdout!r}")
    return dur


def check_hf_auth_error(exc: Exception) -> None:
    msg = str(exc).lower()
    if any(k in msg for k in ("401", "403", "gated", "unauthorized", "access to model")):
        raise RuntimeError(
            "Model Hugging Face terdeteksi gated / membutuhkan token autentikasi! "
            f"Detail: {exc}"
        ) from exc


def normalize_script_hint(path: Path | None) -> str | None:
    if path is None or not path.is_file():
        return None
    raw = path.read_text(encoding="utf-8", errors="ignore").strip()
    if not raw:
        return None
    compact = re.sub(r"\s+", " ", raw)
    return compact[:220]


def chunk_words_into_cues(
    words: List[Tuple[float, float, str]],
    pause_split_sec: float = 0.35,
) -> List[Tuple[float, float, str]]:
    """Group timed words into clean 2-4 word non-overlapping SRT cues."""
    # First split into natural phrases by sentence punctuation or clear speech pauses
    phrases: List[List[Tuple[float, float, str]]] = []
    cur: List[Tuple[float, float, str]] = []

    for w in words:
        w_start, w_end, w_text = w
        if not w_text:
            continue
        if cur and (w_start - cur[-1][1]) >= pause_split_sec:
            phrases.append(cur)
            cur = []
        cur.append((w_start, w_end, w_text))
        if re.search(r"[.!?][\"')\]]*$", w_text):
            phrases.append(cur)
            cur = []
    if cur:
        phrases.append(cur)

    # Split each phrase into 2-4 word chunks (avoid lonely 1-word trailing cue when possible)
    raw_cues: List[List[Tuple[float, float, str]]] = []
    for phrase in phrases:
        n = len(phrase)
        if n == 0:
            continue
        if n <= MAX_WORDS_PER_CUE:
            raw_cues.append(phrase)
            continue

        idx = 0
        while idx < n:
            rem = n - idx
            if rem <= MAX_WORDS_PER_CUE:
                raw_cues.append(phrase[idx:])
                break
            # Prefer breaking after comma/semicolon/colon within 2..4 words
            size = 3
            for k in range(MIN_WORDS_PER_CUE, min(MAX_WORDS_PER_CUE, rem) + 1):
                if re.search(r"[,;:][\"')\]]*$", phrase[idx + k - 1][2]):
                    size = k
                    break
            # Avoid leaving a single orphan word at the end of a phrase
            if rem - size == 1:
                if size < MAX_WORDS_PER_CUE:
                    size += 1
                else:
                    size = 3
            raw_cues.append(phrase[idx : idx + size])
            idx += size

    cues: List[Tuple[float, float, str]] = []
    for chunk in raw_cues:
        start = max(0.0, chunk[0][0])
        end = max(start + 0.08, chunk[-1][1])
        text = " ".join(w[2] for w in chunk)
        text = re.sub(r"\s+([,.;:!?])", r"\1", text)
        text = re.sub(r"\s+", " ", text).strip()
        if text:
            cues.append((start, end, text))

    # Enforce strict monotonic non-overlapping timestamps
    normalized: List[Tuple[float, float, str]] = []
    for i, (s, e, t) in enumerate(cues):
        if i > 0 and s < normalized[-1][1]:
            s = normalized[-1][1]
        if i < len(cues) - 1:
            next_s = max(0.0, cues[i + 1][0])
            if e > next_s:
                e = next_s
        if e <= s:
            e = s + 0.08
        normalized.append((s, e, t))

    return normalized


def generate_srt(mp3_path: Path, out_srt: Path, initial_prompt: str | None = None) -> Tuple[int, int]:
    from faster_whisper import WhisperModel

    print("[ASR] Loading faster-whisper model='base', device='cpu', compute_type='int8'...")
    try:
        model = WhisperModel("base", device="cpu", compute_type="int8")
    except Exception as exc:
        check_hf_auth_error(exc)
        raise

    print(f"[ASR] Transcribing {mp3_path} (language='id', word_timestamps=True, vad_filter=True)...")
    segments, info = model.transcribe(
        str(mp3_path),
        language="id",
        word_timestamps=True,
        vad_filter=True,
        condition_on_previous_text=False,
        beam_size=5,
        temperature=0.0,
        no_speech_threshold=0.6,
        vad_parameters={"min_silence_duration_ms": 250},
    )
    print(
        f"[ASR] Detected language: {info.language} "
        f"(prob={info.language_probability:.2f}), duration={info.duration:.3f}s"
    )

    all_words: List[Tuple[float, float, str]] = []
    fallback_cues: List[Tuple[float, float, str]] = []

    for seg in segments:
        seg_text = (seg.text or "").strip()
        if seg.words:
            for w in seg.words:
                wt = (w.word or "").strip()
                if wt:
                    all_words.append((float(w.start), float(w.end), wt))
        elif seg_text:
            fallback_cues.append((float(seg.start), float(seg.end), seg_text))

    if all_words:
        cues = chunk_words_into_cues(all_words)
    else:
        cues = fallback_cues

    if not cues:
        raise RuntimeError("faster-whisper tidak menghasilkan segmen subtitle sama sekali.")

    lines: List[str] = []
    for idx, (s, e, t) in enumerate(cues, start=1):
        lines.append(str(idx))
        lines.append(f"{format_srt_timestamp(s)} --> {format_srt_timestamp(e)}")
        lines.append(t)
        lines.append("")

    out_srt.parent.mkdir(parents=True, exist_ok=True)
    out_srt.write_text("\n".join(lines), encoding="utf-8")

    if not out_srt.is_file() or out_srt.stat().st_size == 0:
        raise RuntimeError(f"File SRT hasil kosong: {out_srt}")

    return len(cues), len(all_words)


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate Whisper SRT (2-4 words/cue) in GitHub Actions Cloud.")
    parser.add_argument("--episode", required=True, help="Nomor episode (mis. 51)")
    parser.add_argument("--mp3", default=None, help="Path MP3 opsional (default: public/audio/video_<N>.mp3)")
    parser.add_argument("--out-srt", default=None, help="Path SRT opsional (default: public/audio/video_<N>.srt)")
    parser.add_argument("--text-file", default=None, help="Path naskah opsional untuk initial_prompt ejaan")
    args = parser.parse_args()

    episode = str(args.episode).strip()
    mp3_path = Path(args.mp3) if args.mp3 else Path(f"public/audio/video_{episode}.mp3")
    out_srt = Path(args.out_srt) if args.out_srt else Path(f"public/audio/video_{episode}.srt")
    text_file = Path(args.text_file) if args.text_file else Path(f"scripts/naskah/video_{episode}.txt")

    if not mp3_path.is_file() or mp3_path.stat().st_size < 1024:
        raise FileNotFoundError(f"File MP3 tidak ditemukan atau tidak valid: {mp3_path}")

    duration = probe_duration(mp3_path)
    hint = normalize_script_hint(text_file)
    print(f"=== Generate SRT Cloud | Episode {episode} ===")
    print(f"MP3      : {mp3_path} ({mp3_path.stat().st_size / 1024.0:.1f} KB, {duration:.3f}s)")
    print(f"Out SRT  : {out_srt}")
    print(f"Hint txt : {text_file if hint else '(none)'}")

    cue_count, word_count = generate_srt(mp3_path, out_srt, initial_prompt=hint)
    print(f"=== DONE | Episode {episode} | Cues: {cue_count} | Words: {word_count} | Duration: {duration:.3f}s ===")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
