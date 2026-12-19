#!/usr/bin/env python3
"""Generate clean royalty-free water drip into plastic bucket SFX (~0.35s) at public/audio/sfx_v2/water_drip.mp3."""
import math
import os
import random
import struct
import subprocess
import wave

SR = 44100
OUT_DIR = os.path.join("public", "audio", "sfx_v2")


def gen_water_drip():
    dur = 0.35
    n = int(SR * dur)
    out = []
    rng = random.Random(4901)

    # Clear "plip" frequency upward sweep (characteristic droplet bubble resonance)
    # plus subtle plastic bucket resonance tail
    phase1 = 0.0
    phase2 = 0.0
    for i in range(n):
        t = i / SR
        # Primary water droplet resonance: starts ~580 Hz, rises rapidly to ~1380 Hz
        f1 = 580.0 + 800.0 * (1.0 - math.exp(-t * 38.0))
        phase1 += 2.0 * math.pi * f1 / SR
        env1 = math.exp(-t * 22.0) * min(1.0, t / 0.003)

        # Plastic bucket body hollow resonance (~260 Hz)
        f2 = 255.0 + 35.0 * math.exp(-t * 18.0)
        phase2 += 2.0 * math.pi * f2 / SR
        env2 = math.exp(-t * 14.0) * min(1.0, t / 0.004)

        # Tiny water splash micro-noise at impact
        splash = rng.uniform(-1.0, 1.0) * math.exp(-t * 85.0) * 0.16

        # Second mini ripple echo at 0.14s
        echo = 0.0
        if t >= 0.14:
            dt = t - 0.14
            fe = 820.0 + 420.0 * (1.0 - math.exp(-dt * 42.0))
            echo = math.sin(2.0 * math.pi * fe * dt) * math.exp(-dt * 32.0) * 0.25

        sample = (math.sin(phase1) * env1 * 0.72 + math.sin(phase2) * env2 * 0.32 + splash + echo)
        out.append(math.tanh(sample * 1.15) * 0.88)

    os.makedirs(OUT_DIR, exist_ok=True)
    wav_path = os.path.join(OUT_DIR, "water_drip.wav")
    mp3_path = os.path.join(OUT_DIR, "water_drip.mp3")
    with wave.open(wav_path, "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        frames = bytearray()
        for s in out:
            clamped = max(-0.98, min(0.98, s))
            frames += struct.pack("<h", int(clamped * 32767))
        wf.writeframes(frames)

    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", wav_path, "-codec:a", "libmp3lame", "-b:a", "192k", mp3_path],
        check=True,
    )
    os.remove(wav_path)
    print(f"Generated {mp3_path} ({dur:.2f}s)")


if __name__ == "__main__":
    gen_water_drip()
