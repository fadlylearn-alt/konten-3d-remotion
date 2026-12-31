#!/usr/bin/env python3
"""Generate 100% royalty-free V4 cinematic retention SFX into public/audio/sfx_v2/.

Zero external Python dependencies (stdlib + ffmpeg only).
Generated files:
  - tension_riser.mp3   (2.00s): rising filtered noise + harmonic sweep + low pulse
  - sub_bass_impact.mp3 (0.95s): deep cinematic drop for post cut-to-silence hit
  - steel_creak.mp3     (1.20s): structural metallic groan / stress creak
  - ui_tick.mp3         (0.06s): soft crisp tick for rolling counters & callout pop-ins
"""
import math
import os
import random
import struct
import subprocess
import wave

SR = 44100
OUT_DIR = os.path.join("public", "audio", "sfx_v2")


def write_wav_and_mp3(name: str, samples: list[float], bitrate: str = "192k") -> None:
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
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            "-i",
            wav_path,
            "-codec:a",
            "libmp3lame",
            "-b:a",
            bitrate,
            mp3_path,
        ],
        check=True,
    )
    os.remove(wav_path)
    print(f"Generated {mp3_path} ({len(samples) / SR:.2f}s)")


def gen_tension_riser() -> None:
    """2.0s rising suspense sweep right before cut-to-silence climax."""
    dur = 2.0
    n = int(SR * dur)
    rng = random.Random(4801)
    out: list[float] = []
    phase1 = 0.0
    phase2 = 0.0
    lp = 0.0
    hp_prev = 0.0
    for i in range(n):
        t = i / SR
        u = t / dur
        curve = u ** 1.9

        # Rising minor-tension drone pair
        f1 = 55.0 + 185.0 * curve
        f2 = 82.4 + 278.0 * curve
        phase1 += 2.0 * math.pi * f1 / SR
        phase2 += 2.0 * math.pi * f2 / SR
        tone = 0.45 * math.sin(phase1) + 0.25 * math.sin(phase2)

        # Accelerating airy noise sweep
        raw = rng.uniform(-1.0, 1.0)
        hp = raw - 0.85 * hp_prev
        hp_prev = raw
        alpha = 0.04 + 0.42 * curve
        lp = lp + alpha * (hp - lp)

        # Subtle heartbeat-like rising pulse
        pulse_freq = 2.5 + 8.0 * u
        pulse = 0.72 + 0.28 * math.sin(2.0 * math.pi * pulse_freq * t)

        # Crisp release in last 30ms so cut-to-silence feels surgical
        tail = min(1.0, (dur - t) / 0.03)
        head = min(1.0, t / 0.08)
        env = head * tail * (0.14 + 0.86 * (u ** 1.5))

        val = math.tanh((tone * 0.65 + lp * 1.1) * pulse * 1.15) * env * 0.82
        out.append(val)
    write_wav_and_mp3("tension_riser", out)


def gen_sub_bass_impact() -> None:
    """0.95s deep cinematic sub-bass boom with restrained transient click."""
    dur = 0.95
    n = int(SR * dur)
    rng = random.Random(4802)
    out: list[float] = []
    phase = 0.0
    sub_phase = 0.0
    lp = 0.0
    for i in range(n):
        t = i / SR
        freq = 108.0 * math.exp(-t * 9.5) + 33.0
        phase += 2.0 * math.pi * freq / SR
        sub_phase += 2.0 * math.pi * (freq * 0.52 + 24.0) / SR

        env = math.exp(-t * 3.8) * min(1.0, t / 0.004)
        body = math.sin(phase) * 0.78 + math.sin(sub_phase) * 0.36

        noise = rng.uniform(-1.0, 1.0)
        lp = lp * 0.86 + noise * 0.14
        rumble = lp * math.exp(-t * 5.2) * 0.42
        transient = rng.uniform(-1.0, 1.0) * math.exp(-t * 110.0) * 0.28

        val = math.tanh((body + rumble + transient) * 1.4) * env * 0.9
        out.append(val)
    write_wav_and_mp3("sub_bass_impact", out)


def gen_steel_creak() -> None:
    """1.2s metallic structural strain / groan."""
    dur = 1.2
    n = int(SR * dur)
    rng = random.Random(4803)
    out: list[float] = []
    p1 = 0.0
    p2 = 0.0
    p3 = 0.0
    lp = 0.0
    for i in range(n):
        t = i / SR
        u = t / dur
        # Irregular slow stick-slip pitch bend
        wobble = math.sin(2.0 * math.pi * 6.5 * t) * 18.0 + math.sin(2.0 * math.pi * 17.0 * t) * 6.5
        base = 175.0 - 48.0 * u + wobble
        p1 += 2.0 * math.pi * base / SR
        p2 += 2.0 * math.pi * (base * 1.51) / SR
        p3 += 2.0 * math.pi * (base * 2.74) / SR

        metallic = 0.42 * math.sin(p1) + 0.32 * math.sin(p2) + 0.24 * math.sin(p3)
        # Gritty friction bursts
        mod = max(0.0, math.sin(2.0 * math.pi * (9.0 + 4.0 * u) * t) + 0.25)
        grit = rng.uniform(-1.0, 1.0)
        lp = lp * 0.72 + grit * 0.28

        env = math.sin(math.pi * (u ** 0.75)) ** 1.15
        val = math.tanh((metallic * mod * 0.9 + lp * 0.25) * 1.35) * env * 0.72
        out.append(val)
    write_wav_and_mp3("steel_creak", out)


def gen_ui_tick() -> None:
    """0.06s soft crisp tick for rolling counter updates & callout pops."""
    dur = 0.06
    n = int(SR * dur)
    rng = random.Random(4804)
    out: list[float] = []
    phase = 0.0
    for i in range(n):
        t = i / SR
        freq = 1280.0 - 420.0 * (t / dur)
        phase += 2.0 * math.pi * freq / SR
        env = math.exp(-t * 95.0) * min(1.0, t / 0.0015)
        click = rng.uniform(-1.0, 1.0) * math.exp(-t * 240.0) * 0.22
        val = (math.sin(phase) * 0.78 + click) * env * 0.65
        out.append(val)
    write_wav_and_mp3("ui_tick", out)


if __name__ == "__main__":
    gen_tension_riser()
    gen_sub_bass_impact()
    gen_steel_creak()
    gen_ui_tick()
