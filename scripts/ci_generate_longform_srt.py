#!/usr/bin/env python3
"""Cloud-only SRT generator for long-form 16:9 chapters (GitHub Actions, CPU-only).

Runs faster-whisper (model='base', device='cpu', compute_type='int8', language='id',
word_timestamps=True, vad_filter=True) on public/audio/longform/<slug>/ch01.mp3..chNN.mp3
and emits YouTube-CC-friendly non-overlapping SRT cues to ch01.srt..chNN.srt.

NO PyTorch / NO Chatterbox — designed for fast CI runtime with Hugging Face cache.
"""

from __future__ import annotations

import argparse
import re
import subprocess
from pathlib import Path
from typing import List, Tuple

MAX_WORDS_PER_CUE = 9
MAX_CHARS_PER_CUE = 78
PAUSE_SPLIT_SEC = 0.45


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
        raise RuntimeError(f"Durasi MP3 tidak valid untuk {audio_path}: {proc.stdout!r}")
    return dur


def check_hf_auth_error(exc: Exception) -> None:
    msg = str(exc).lower()
    if any(k in msg for k in ("401", "403", "gated", "unauthorized", "access to model")):
        raise RuntimeError(
            "Model Hugging Face terdeteksi gated / membutuhkan token autentikasi! "
            f"Detail: {exc}"
        ) from exc


def wrap_two_lines(text: str, max_line: int = 42) -> str:
    """Wrap caption cleanly onto at most 2 balanced lines for YouTube 16:9 CC."""
    if len(text) <= max_line:
        return text
    words = text.split()
    if len(words) <= 1:
        return text
    best_idx = 1
    best_diff = len(text)
    for i in range(1, len(words)):
        left = " ".join(words[:i])
        right = " ".join(words[i:])
        diff = abs(len(left) - len(right))
        if diff < best_diff:
            best_diff = diff
            best_idx = i
    return " ".join(words[:best_idx]) + "\n" + " ".join(words[best_idx:])


def chunk_words_for_cc(words: List[Tuple[float, float, str]]) -> List[Tuple[float, float, str]]:
    """Group word timestamps into readable YouTube CC cues with strict non-overlapping bounds."""
    phrases: List[List[Tuple[float, float, str]]] = []
    cur: List[Tuple[float, float, str]] = []

    for w in words:
        w_start, w_end, w_text = w
        if not w_text:
            continue
        if cur and (w_start - cur[-1][1]) >= PAUSE_SPLIT_SEC:
            phrases.append(cur)
            cur = []
        cur.append((w_start, w_end, w_text))
        if re.search(r"[.!?][\"')\]]*$", w_text):
            phrases.append(cur)
            cur = []
    if cur:
        phrases.append(cur)

    raw_cues: List[List[Tuple[float, float, str]]] = []
    for phrase in phrases:
        chunk: List[Tuple[float, float, str]] = []
        chunk_len = 0
        for item in phrase:
            token = item[2]
            projected_len = chunk_len + (1 if chunk else 0) + len(token)
            if chunk and (len(chunk) >= MAX_WORDS_PER_CUE or projected_len > MAX_CHARS_PER_CUE):
                raw_cues.append(chunk)
                chunk = [item]
                chunk_len = len(token)
            else:
                chunk.append(item)
                chunk_len = projected_len
                if len(chunk) >= 5 and re.search(r"[,;:][\"')\]]*$", token):
                    raw_cues.append(chunk)
                    chunk = []
                    chunk_len = 0
        if chunk:
            raw_cues.append(chunk)

    cues: List[Tuple[float, float, str]] = []
    for chunk in raw_cues:
        start = max(0.0, chunk[0][0])
        end = max(start + 0.12, chunk[-1][1])
        text = " ".join(w[2] for w in chunk)
        text = re.sub(r"\s+([,.;:!?])", r"\1", text)
        text = re.sub(r"\s+", " ", text).strip()
        if text:
            cues.append((start, end, wrap_two_lines(text)))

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
            e = s + 0.12
        normalized.append((s, e, t))

    return normalized


def transcribe_chapter(model: object, mp3_path: Path, out_srt: Path) -> Tuple[int, int]:
    print(f"[ASR] Transcribing {mp3_path} (language='id', word_timestamps=True, vad_filter=True)...")
    segments, info = model.transcribe(  # type: ignore[attr-defined]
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
        f"[ASR] Detected: {info.language} "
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
            fallback_cues.append((float(seg.start), float(seg.end), wrap_two_lines(seg_text)))

    cues = chunk_words_for_cc(all_words) if all_words else fallback_cues
    if not cues:
        raise RuntimeError(f"faster-whisper tidak menghasilkan segmen subtitle untuk {mp3_path}.")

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
    parser = argparse.ArgumentParser(description="Generate long-form chapter SRT files in GitHub Actions Cloud.")
    parser.add_argument("--episode", required=True, help="Slug episode (mis. long01)")
    parser.add_argument("--chapters", required=True, type=int, help="Jumlah bab (mis. 7)")
    args = parser.parse_args()

    episode = str(args.episode).strip()
    chapter_count = int(args.chapters)
    if not episode or not re.fullmatch(r"[A-Za-z0-9_-]+", episode):
        raise ValueError(f"Slug episode tidak valid: {episode!r}")
    if chapter_count < 1:
        raise ValueError("--chapters harus >= 1.")

    audio_dir = Path("public/audio/longform") / episode
    chapter_files: List[Tuple[int, Path, Path]] = []
    for i in range(1, chapter_count + 1):
        mp3_path = audio_dir / f"ch{i:02d}.mp3"
        out_srt = audio_dir / f"ch{i:02d}.srt"
        if not mp3_path.is_file() or mp3_path.stat().st_size < 1024:
            raise FileNotFoundError(f"File MP3 bab tidak ditemukan atau tidak valid: {mp3_path}")
        chapter_files.append((i, mp3_path, out_srt))

    from faster_whisper import WhisperModel

    print("[ASR] Loading faster-whisper model='base', device='cpu', compute_type='int8'...")
    try:
        model = WhisperModel("base", device="cpu", compute_type="int8")
    except Exception as exc:
        check_hf_auth_error(exc)
        raise

    total_duration = 0.0
    print(f"=== Generate Longform SRT | Episode '{episode}' ({chapter_count} bab) ===")
    for i, mp3_path, out_srt in chapter_files:
        dur = probe_duration(mp3_path)
        total_duration += dur
        cue_count, word_count = transcribe_chapter(model, mp3_path, out_srt)
        print(
            f"[DONE] ch{i:02d}: duration={dur:.3f}s | cues={cue_count} | "
            f"words={word_count} | out={out_srt}"
        )

    print(f"=== ALL DONE | Episode '{episode}' | Total Duration: {total_duration:.3f}s ===")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
