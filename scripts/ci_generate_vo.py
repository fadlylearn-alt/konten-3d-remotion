#!/usr/bin/env python3
"""Cloud-only Custom VO generator executed inside GitHub Actions (ubuntu-latest, CPU-only).

Pipeline:
1. Load Dzakiamriz22/Indonesian-TTS-Microservice (grandhigh/Chatterbox-TTS-Indonesian) on CPU.
2. Clone permanently from assets/voices/voice_template.wav using sentence chunking + silence padding.
3. Convert & normalize output to MP3 (44100 Hz, 128k, loudnorm).
4. Run faster-whisper (base, cpu, int8, language=id, word_timestamps=True) -> precise SRT.
5. Verify non-empty outputs and print exact duration via ffprobe.

DO NOT run this locally on Windows (heavy PyTorch/TTS/Whisper dependencies run in CI only).
"""

from __future__ import annotations

import argparse
import inspect
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import List, Tuple

MIN_MP3_BYTES = 1024


def format_srt_timestamp(seconds: float) -> str:
    ms_total = max(0, int(round(seconds * 1000.0)))
    hours, rem = divmod(ms_total, 3_600_000)
    minutes, rem = divmod(rem, 60_000)
    secs, millis = divmod(rem, 1000)
    return f"{hours:02d}:{minutes:02d}:{secs:02d},{millis:03d}"


def normalize_script_text(raw: str) -> str:
    text = raw.strip()
    # Replace em-dash / en-dash with comma pause for natural Indonesian TTS prosody
    text = re.sub(r"\s*[—–]\s*", ", ", text)
    # Collapse newlines and excess spaces
    text = re.sub(r"\s+", " ", text)
    return text.strip()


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
    raw = proc.stdout.strip()
    dur = float(raw)
    if dur <= 0:
        raise RuntimeError(f"Durasi MP3 tidak valid: {raw}")
    return dur


def check_hf_auth_error(exc: Exception) -> None:
    msg = str(exc).lower()
    if any(k in msg for k in ("401", "403", "gated", "unauthorized", "access to model")):
        raise RuntimeError(
            "Model Hugging Face terdeteksi gated / membutuhkan token autentikasi! "
            "Sesuai aturan proyek (tanpa HF token), proses dihentikan.\n"
            f"Detail: {exc}"
        ) from exc


def clean_chunk_wav(
    wav,
    sr: int,
    top_db: float = 30.0,
    pad_ms: float = 35.0,
    fade_in_ms: float = 10.0,
    fade_out_ms: float = 40.0,
):
    """Trim leading/trailing silence/hallucination hum safely and apply micro fades."""
    import numpy as np
    import torch

    raw_samples = wav.squeeze(0).detach().cpu().numpy().astype(np.float32, copy=True)
    if raw_samples.size == 0:
        return wav

    start_idx = 0
    end_idx = raw_samples.size
    try:
        import librosa

        _, (s_idx, e_idx) = librosa.effects.trim(raw_samples, top_db=top_db, frame_length=1024, hop_length=256)
        if e_idx > s_idx:
            start_idx, end_idx = int(s_idx), int(e_idx)
    except Exception:
        # Energy-based fallback if librosa is unavailable
        peak = float(np.max(np.abs(raw_samples)))
        if peak > 0.0:
            thresh = peak * (10.0 ** (-top_db / 20.0))
            active = np.flatnonzero(np.abs(raw_samples) >= thresh)
            if active.size > 0:
                start_idx, end_idx = int(active[0]), int(active[-1]) + 1

    # Add small safety padding so initial/final consonants are never clipped
    pad_samples = int(sr * (pad_ms / 1000.0))
    start_idx = max(0, start_idx - pad_samples)
    end_idx = min(raw_samples.size, end_idx + pad_samples)
    trimmed = raw_samples[start_idx:end_idx].copy()
    if trimmed.size == 0:
        trimmed = raw_samples.copy()

    # Apply short fade-in (10 ms) and smooth fade-out (40 ms) to remove clicks/buzz tails
    fi = min(int(sr * (fade_in_ms / 1000.0)), trimmed.size // 2)
    if fi > 1:
        trimmed[:fi] *= np.linspace(0.0, 1.0, fi, dtype=np.float32)

    fo = min(int(sr * (fade_out_ms / 1000.0)), trimmed.size // 2)
    if fo > 1:
        # Smooth raised-cosine fade-out for natural decay
        t = np.linspace(0.0, np.pi, fo, dtype=np.float32)
        trimmed[-fo:] *= 0.5 * (1.0 + np.cos(t))

    return torch.from_numpy(trimmed).unsqueeze(0).to(torch.float32)


def synthesize_wav(
    tts_repo_dir: Path,
    text: str,
    ref_audio: Path,
    out_wav: Path,
    exaggeration: float,
    cfg_weight: float,
    silence_sec: float,
) -> int:
    if not tts_repo_dir.is_dir():
        raise FileNotFoundError(f"Repo Indonesian-TTS-Microservice tidak ditemukan di: {tts_repo_dir}")

    # Ensure no Hugging Face token is used (strict anonymous public download rule)
    for var in ("HF_TOKEN", "HUGGING_FACE_HUB_TOKEN", "HUGGINGFACE_HUB_TOKEN"):
        os.environ.pop(var, None)

    sys.path.insert(0, str(tts_repo_dir))

    # Import app.core.config early to set HF_HOME, TORCH_HOME, DEVICE='cpu', and torch.load map_location='cpu'
    from app.core import config  # type: ignore
    from app.services.tts_service import tts_service  # type: ignore
    import torch
    import torchaudio

    print(f"[TTS] Device: {config.DEVICE} | Model: {config.MODEL_REPO} ({config.CHECKPOINT_FILENAME})")
    print(f"[TTS] HF_HOME: {os.environ.get('HF_HOME')} | TORCH_HOME: {os.environ.get('TORCH_HOME')}")
    print(f"[TTS] Reference audio: {ref_audio}")
    print(f"[TTS] Params: exaggeration={exaggeration:.2f}, cfg_weight={cfg_weight:.2f}, silence={silence_sec:.2f}s")

    try:
        tts_service.load_model()
    except Exception as exc:
        check_hf_auth_error(exc)
        raise

    model = tts_service.model
    if model is None:
        raise RuntimeError("tts_service.model bernilai None setelah load_model().")

    sig_params = inspect.signature(model.generate).parameters
    supports_exag = "exaggeration" in sig_params
    supports_cfg = "cfg_weight" in sig_params
    print(f"[TTS] model.generate supports exaggeration={supports_exag}, cfg_weight={supports_cfg}")

    mono_prompt = tts_service.ensure_wav_mono(str(ref_audio))
    sentences = tts_service.split_sentences(text)
    if not sentences:
        raise RuntimeError("Tidak ada kalimat yang dapat disintesis dari file naskah.")

    print(f"[TTS] Total chunks: {len(sentences)}")
    sr = int(model.sr)
    silence = torch.zeros(1, int(sr * silence_sec), dtype=torch.float32)
    chunks: List[torch.Tensor] = []

    try:
        for idx, sentence in enumerate(sentences, start=1):
            print(f"[TTS] Chunk {idx}/{len(sentences)}: {sentence}")
            kwargs = {"audio_prompt_path": mono_prompt}
            if supports_exag:
                kwargs["exaggeration"] = exaggeration
            if supports_cfg:
                kwargs["cfg_weight"] = cfg_weight

            wav = model.generate(sentence, **kwargs)
            if not isinstance(wav, torch.Tensor):
                wav = torch.as_tensor(wav)
            wav = wav.detach().cpu().to(torch.float32)
            if wav.dim() == 1:
                wav = wav.unsqueeze(0)
            elif wav.shape[0] > 1:
                wav = wav.mean(dim=0, keepdim=True)

            raw_dur = wav.shape[1] / float(sr)
            wav = clean_chunk_wav(wav, sr=sr, top_db=30.0, pad_ms=35.0, fade_in_ms=10.0, fade_out_ms=40.0)
            clean_dur = wav.shape[1] / float(sr)
            print(f"[TTS]   -> trimmed chunk {idx}: {raw_dur:.2f}s -> {clean_dur:.2f}s (fade 10ms/40ms)")

            chunks.append(wav)
            if idx < len(sentences) and silence_sec > 0:
                chunks.append(silence)
    finally:
        if mono_prompt != str(ref_audio) and os.path.exists(mono_prompt):
            os.unlink(mono_prompt)

    final_wav = torch.cat(chunks, dim=1)
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    torchaudio.save(str(out_wav), final_wav, sr)
    print(f"[TTS] Saved raw WAV: {out_wav} (sr={sr} Hz, samples={final_wav.shape[1]})")
    return sr


def convert_to_mp3(in_wav: Path, out_mp3: Path) -> None:
    out_mp3.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "ffmpeg",
        "-y",
        "-i", str(in_wav),
        "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
        "-ac", "1",
        "-ar", "44100",
        "-c:a", "libmp3lame",
        "-b:a", "128k",
        str(out_mp3),
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        raise RuntimeError(f"ffmpeg gagal mengonversi ke MP3 (exit {proc.returncode}):\n{proc.stderr.strip()}")
    if not out_mp3.is_file() or out_mp3.stat().st_size < MIN_MP3_BYTES:
        raise RuntimeError(f"File MP3 hasil kosong atau terlalu kecil: {out_mp3}")
    print(f"[MP3] Saved normalized MP3: {out_mp3} ({out_mp3.stat().st_size / 1024.0:.1f} KB)")


def build_cues_from_words(
    words: List[Tuple[float, float, str]],
    pause_split_sec: float = 0.35,
    soft_max_words: int = 10,
    hard_max_words: int = 14,
) -> List[Tuple[float, float, str]]:
    cues: List[Tuple[float, float, str]] = []
    cur: List[Tuple[float, float, str]] = []

    def flush() -> None:
        if not cur:
            return
        start = cur[0][0]
        end = max(start + 0.08, cur[-1][1])
        text = " ".join(w[2] for w in cur)
        text = re.sub(r"\s+([,.;:!?])", r"\1", text).strip()
        if text:
            cues.append((start, end, text))
        cur.clear()

    for idx, (w_start, w_end, w_text) in enumerate(words):
        if not w_text:
            continue
        if cur:
            gap = w_start - cur[-1][1]
            if gap >= pause_split_sec:
                flush()
        cur.append((w_start, w_end, w_text))

        is_sentence_end = bool(re.search(r"[.!?][\"')\]]*$", w_text))
        is_clause_break = bool(re.search(r"[,;:][\"')\]]*$", w_text))
        if is_sentence_end:
            flush()
        elif len(cur) >= soft_max_words and is_clause_break:
            flush()
        elif len(cur) >= hard_max_words:
            flush()

    flush()

    # Enforce strict non-overlapping monotonic timestamps compatible with parse_srt_v*.mjs
    normalized: List[Tuple[float, float, str]] = []
    for i, (s, e, t) in enumerate(cues):
        s = max(0.0, s)
        if i < len(cues) - 1:
            next_s = max(0.0, cues[i + 1][0])
            if e > next_s:
                e = next_s
        if e <= s:
            e = s + 0.08
        normalized.append((s, e, t))

    return normalized


def generate_srt(mp3_path: Path, out_srt: Path, reference_prompt: str = "") -> int:
    from faster_whisper import WhisperModel

    print("[ASR] Loading faster-whisper model='base', device='cpu', compute_type='int8'...")
    try:
        model = WhisperModel("base", device="cpu", compute_type="int8")
    except Exception as exc:
        check_hf_auth_error(exc)
        raise

    # Pass a concise initial prompt hint only for Indonesian punctuation/spelling stability
    initial_prompt = reference_prompt[:220] if reference_prompt else None
    print(f"[ASR] Transcribing {mp3_path} (language='id', word_timestamps=True)...")
    segments, info = model.transcribe(
        str(mp3_path),
        language="id",
        word_timestamps=True,
        vad_filter=True,
        initial_prompt=initial_prompt,
    )
    print(f"[ASR] Detected language: {info.language} (prob={info.language_probability:.2f}), duration={info.duration:.3f}s")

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
        cues = build_cues_from_words(all_words)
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

    print(f"[SRT] Saved {len(cues)} cues ({len(all_words)} words timed) -> {out_srt}")
    return len(cues)


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate Custom VO + SRT inside GitHub Actions (CPU-only).")
    parser.add_argument("--episode", required=True, help="Nomor episode (mis. 50)")
    parser.add_argument("--text-file", required=True, help="Path file naskah UTF-8 (.txt)")
    parser.add_argument(
        "--ref-audio",
        default="assets/voices/voice_template.wav",
        help="Path master suara tetap (.wav)",
    )
    parser.add_argument("--out-mp3", required=True, help="Path output MP3")
    parser.add_argument("--out-srt", required=True, help="Path output SRT")
    parser.add_argument("--exaggeration", type=float, default=0.50, help="Chatterbox exaggeration (default: 0.50)")
    parser.add_argument("--cfg-weight", type=float, default=0.50, help="Chatterbox cfg_weight (default: 0.50)")
    parser.add_argument(
        "--tts-repo-dir",
        default="/tmp/indonesian-tts",
        help="Lokasi clone Indonesian-TTS-Microservice (default: /tmp/indonesian-tts)",
    )
    parser.add_argument(
        "--silence-sec",
        type=float,
        default=0.18,
        help="Jeda hening antar kalimat dalam detik (default: 0.18)",
    )
    args = parser.parse_args()

    text_path = Path(args.text_file)
    ref_audio = Path(args.ref_audio)
    out_mp3 = Path(args.out_mp3)
    out_srt = Path(args.out_srt)
    tts_repo_dir = Path(args.tts_repo_dir)

    if not text_path.is_file():
        raise FileNotFoundError(f"File naskah tidak ditemukan: {text_path}")
    if not ref_audio.is_file() or ref_audio.stat().st_size == 0:
        raise FileNotFoundError(
            f"Master suara tidak ditemukan atau kosong: {ref_audio}. "
            "Jalankan scripts/prepare_voice_template.py terlebih dahulu."
        )

    raw_text = text_path.read_text(encoding="utf-8")
    clean_text = normalize_script_text(raw_text)
    if not clean_text:
        raise RuntimeError(f"File naskah kosong: {text_path}")

    print(f"=== Generate Custom VO | Episode {args.episode} ===")
    print(f"Text file : {text_path} ({len(clean_text.split())} words)")
    print(f"Ref audio : {ref_audio}")
    print(f"Out MP3   : {out_mp3}")
    print(f"Out SRT   : {out_srt}")

    with tempfile.TemporaryDirectory(prefix="ci_vo_") as tmpdir:
        raw_wav = Path(tmpdir) / f"video_{args.episode}_raw.wav"
        synthesize_wav(
            tts_repo_dir=tts_repo_dir,
            text=clean_text,
            ref_audio=ref_audio,
            out_wav=raw_wav,
            exaggeration=args.exaggeration,
            cfg_weight=args.cfg_weight,
            silence_sec=args.silence_sec,
        )
        convert_to_mp3(raw_wav, out_mp3)

    cue_count = generate_srt(out_mp3, out_srt, reference_prompt=clean_text)

    if not out_mp3.is_file() or out_mp3.stat().st_size < MIN_MP3_BYTES:
        raise RuntimeError(f"Validasi gagal: {out_mp3} kosong atau tidak valid.")
    if not out_srt.is_file() or out_srt.stat().st_size == 0 or cue_count <= 0:
        raise RuntimeError(f"Validasi gagal: {out_srt} kosong atau tidak memiliki cue.")

    duration = probe_duration(out_mp3)
    print(f"=== DONE | Episode {args.episode} | Duration: {duration:.3f}s | SRT Cues: {cue_count} ===")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
