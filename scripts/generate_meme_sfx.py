#!/usr/bin/env python3
"""Generate 100% royalty-free procedural comedy/meme SFX into public/audio/sfx_v2/."""
import math
import os
import random
import struct
import subprocess
import wave

SR = 44100
OUT_DIR = os.path.join("public", "audio", "sfx_v2")


def write_wav_and_mp3(name: str, samples: list[float], bitrate: str = "192k"):
    os.makedirs(OUT_DIR, exist_ok=True)
    wav_path = os.path.join(OUT_DIR, f"{name}.wav")
    mp3_path = os.path.join(OUT_DIR, f"{name}.mp3")

    with wave.open(wav_path, "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        frames = bytearray()
        for s in samples:
            clamped = max(-0.98, min(0.98, s))
            frames += struct.pack("<h", int(clamped * 32767))
        wf.writeframes(frames)

    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", wav_path, "-codec:a", "libmp3lame", "-b:a", bitrate, mp3_path],
        check=True,
    )
    os.remove(wav_path)
    print(f"Generated {mp3_path} ({len(samples)/SR:.2f}s)")


def gen_vine_boom():
    """Deep punchy sub-bass boom (~0.65s): drop 110Hz -> 38Hz with light saturation."""
    dur = 0.65
    n = int(SR * dur)
    out = []
    phase = 0.0
    rng = random.Random(4801)
    for i in range(n):
        t = i / SR
        freq = 38.0 + 72.0 * math.exp(-t * 16.0)
        phase += 2.0 * math.pi * freq / SR
        attack = min(1.0, t / 0.005)
        tail = math.exp(-t * 4.2) * (1.0 if t < 0.52 else max(0.0, (dur - t) / 0.13))
        sub = math.sin(phase) * 0.92 + math.sin(phase * 2.0) * 0.18
        punch = (rng.uniform(-1.0, 1.0) * math.exp(-t * 85.0)) * 0.35
        # Soft saturation for speaker-friendly sub presence on phones
        val = math.tanh((sub + punch) * 1.75) * attack * tail * 0.92
        out.append(val)
    write_wav_and_mp3("vine_boom", out)


def gen_comic_slip():
    """Fast downward slide-whistle + soft cartoon bonk (~0.45s)."""
    dur = 0.45
    n = int(SR * dur)
    out = []
    w_phase = 0.0
    b_phase = 0.0
    bonk_start = 0.27
    for i in range(n):
        t = i / SR
        val = 0.0

        # Part 1: Downward slide whistle (0.00s -> 0.29s)
        if t < 0.29:
            u = t / 0.29
            w_freq = 1480.0 * math.exp(-u * 1.55) + 8.0 * math.sin(2.0 * math.pi * 24.0 * t)
            w_phase += 2.0 * math.pi * w_freq / SR
            w_env = min(1.0, t / 0.012) * (1.0 if u < 0.82 else max(0.0, (1.0 - u) / 0.18))
            whistle = (math.sin(w_phase) * 0.78 + math.sin(w_phase * 2.0) * 0.14) * w_env * 0.72
            val += whistle

        # Part 2: Soft hollow bonk at landing (0.27s -> 0.45s)
        if t >= bonk_start:
            dt = t - bonk_start
            b_freq = 115.0 + 145.0 * math.exp(-dt * 28.0)
            b_phase += 2.0 * math.pi * b_freq / SR
            b_env = min(1.0, dt / 0.004) * math.exp(-dt * 19.0)
            bonk = (math.sin(b_phase) * 0.85 + math.sin(b_phase * 2.3) * 0.25) * b_env * 0.88
            val += bonk

        out.append(math.tanh(val * 1.15))
    write_wav_and_mp3("comic_slip", out)


if __name__ == "__main__":
    gen_vine_boom()
    gen_comic_slip()
