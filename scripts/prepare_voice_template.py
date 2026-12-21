#!/usr/bin/env python3
"""Prepare a clean permanent master voice template for Chatterbox-TTS cloning.

Uses ONLY Python standard library + ffmpeg/ffprobe (no heavy AI installs).
Output: mono, 24000 Hz, PCM 16-bit WAV, leading/trailing silence trimmed, loudnorm.
"""

from __future__ import annotations

import argparse
import os
import shutil
import subprocess
import sys
from pathlib import Path

DEFAULT_OUTPUT = Path("assets/voices/voice_template.wav")
SUPPORTED_EXTS = {".m4a", ".mp3", ".ogg", ".wav", ".aac", ".flac", ".opus", ".webm", ".mp4", ".mov", ".mkv"}


def require_binary(name: str) -> str:
    path = shutil.which(name)
    if not path:
        raise RuntimeError(f"'{name}' tidak ditemukan di PATH. Pastikan ffmpeg/ffprobe sudah terinstal.")
    return path


def probe_duration(ffprobe_bin: str, audio_path: Path) -> float:
    proc = subprocess.run(
        [
            ffprobe_bin,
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
    try:
        dur = float(raw)
    except ValueError as exc:
        raise RuntimeError(f"Gagal membaca durasi audio dari ffprobe: {raw!r}") from exc
    if dur <= 0:
        raise RuntimeError(f"Durasi audio tidak valid: {dur}")
    return dur


def convert_voice_template(
    input_path: Path,
    output_path: Path,
    silence_threshold_db: float = -45.0,
    silence_pad_sec: float = 0.08,
) -> float:
    ffmpeg_bin = require_binary("ffmpeg")
    ffprobe_bin = require_binary("ffprobe")

    if not input_path.is_file():
        raise FileNotFoundError(f"File input tidak ditemukan: {input_path}")

    ext = input_path.suffix.lower()
    if ext not in SUPPORTED_EXTS:
        print(
            f"[WARN] Ekstensi '{ext}' tidak termasuk daftar umum {sorted(SUPPORTED_EXTS)}. "
            "Tetap mencoba konversi via ffmpeg...",
            file=sys.stderr,
        )

    output_path.parent.mkdir(parents=True, exist_ok=True)
    tmp_output = output_path.with_suffix(".tmp.wav")

    # Trim leading & trailing silence via double silenceremove (forward + reversed),
    # then normalize loudness for consistent Chatterbox zero-shot cloning.
    af_chain = (
        f"silenceremove=start_periods=1:start_silence={silence_pad_sec}:"
        f"start_threshold={silence_threshold_db}dB,"
        "areverse,"
        f"silenceremove=start_periods=1:start_silence={silence_pad_sec}:"
        f"start_threshold={silence_threshold_db}dB,"
        "areverse,"
        "loudnorm=I=-16:TP=-1.5:LRA=11"
    )

    cmd = [
        ffmpeg_bin,
        "-y",
        "-i", str(input_path),
        "-vn",
        "-af", af_chain,
        "-ac", "1",
        "-ar", "24000",
        "-c:a", "pcm_s16le",
        str(tmp_output),
    ]

    try:
        proc = subprocess.run(cmd, capture_output=True, text=True)
        if proc.returncode != 0:
            raise RuntimeError(f"ffmpeg gagal (exit {proc.returncode}):\n{proc.stderr.strip()}")
        if not tmp_output.is_file() or tmp_output.stat().st_size == 0:
            raise RuntimeError("File output hasil konversi kosong.")

        duration = probe_duration(ffprobe_bin, tmp_output)
        os.replace(tmp_output, output_path)
    finally:
        if tmp_output.exists():
            tmp_output.unlink(missing_ok=True)

    return duration


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Konversi rekaman suara mentah HP menjadi master voice_template.wav (mono 24kHz PCM 16-bit)."
    )
    parser.add_argument(
        "input_pos",
        nargs="?",
        help="Path file rekaman mentah (.m4a/.mp3/.ogg/.wav)",
    )
    parser.add_argument(
        "-i", "--input",
        dest="input_opt",
        help="Path file rekaman mentah (.m4a/.mp3/.ogg/.wav)",
    )
    parser.add_argument(
        "-o", "--output",
        default=str(DEFAULT_OUTPUT),
        help=f"Path output master WAV (default: {DEFAULT_OUTPUT.as_posix()})",
    )
    parser.add_argument(
        "--threshold-db",
        type=float,
        default=-45.0,
        help="Ambang silence trim dalam dB (default: -45.0)",
    )
    parser.add_argument(
        "--pad-sec",
        type=float,
        default=0.08,
        help="Bantalan hening tipis di awal/akhir setelah trim dalam detik (default: 0.08)",
    )
    args = parser.parse_args()

    raw_input = args.input_opt or args.input_pos
    if not raw_input:
        parser.error("Harap masukkan path file rekaman sumber (contoh: python scripts/prepare_voice_template.py rekaman.m4a).")

    input_path = Path(raw_input).expanduser()
    output_path = Path(args.output)

    print(f"Input  : {input_path}")
    print(f"Output : {output_path}")

    duration = convert_voice_template(
        input_path=input_path,
        output_path=output_path,
        silence_threshold_db=args.threshold_db,
        silence_pad_sec=args.pad_sec,
    )

    size_kb = output_path.stat().st_size / 1024.0
    print(f"Sukses : {output_path} | mono | 24000 Hz | PCM 16-bit | {duration:.3f}s | {size_kb:.1f} KB")

    if duration < 4.5:
        print(
            "[WARN] Durasi < 4.5 detik. Rekomendasi optimal untuk Chatterbox zero-shot cloning: 6-12 detik suara jernih.",
            file=sys.stderr,
        )
    elif duration > 15.0:
        print(
            "[WARN] Durasi > 15 detik. Chatterbox akan memakai ~10 detik awal sebagai referensi utama; "
            "pastikan 10 detik pertama paling bersih dan ekspresif.",
            file=sys.stderr,
        )
    else:
        print("[OK] Durasi ideal untuk referensi suara permanen Chatterbox-TTS.")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
