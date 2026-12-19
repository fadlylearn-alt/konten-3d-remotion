#!/usr/bin/env python3
"""Generate 100% royalty-free procedural SFX & ambient tech BGM into public/audio/sfx_v2/."""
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


def gen_impact():
    dur = 0.35
    n = int(SR * dur)
    out = []
    phase = 0.0
    rng = random.Random(4701)
    for i in range(n):
        t = i / SR
        freq = 125.0 * math.exp(-t * 14.0) + 38.0
        phase += 2.0 * math.pi * freq / SR
        env = math.exp(-t * 10.5) * min(1.0, t / 0.004)
        sub = math.sin(phase) * 0.85
        click = (rng.uniform(-1, 1) * math.exp(-t * 95.0)) * 0.35
        val = math.tanh((sub + click) * 1.35) * env * 0.88
        out.append(val)
    write_wav_and_mp3("impact", out)


def gen_crack():
    dur = 0.45
    n = int(SR * dur)
    out = [0.0] * n
    rng = random.Random(4702)
    # 3 crisp fracture bursts + gritty tail
    bursts = [(0.0, 1.0, 38.0), (0.065, 0.72, 32.0), (0.145, 0.48, 22.0)]
    prev = 0.0
    lp = 0.0
    for i in range(n):
        t = i / SR
        noise = rng.uniform(-1.0, 1.0)
        # simple high-pass + low-pass shaping
        hp = noise - 0.82 * prev
        prev = noise
        lp = lp * 0.55 + hp * 0.45

        env = 0.0
        for b_t, b_amp, b_dec in bursts:
            if t >= b_t:
                dt = t - b_t
                env += b_amp * math.exp(-dt * b_dec) * min(1.0, dt / 0.002)

        body = math.sin(2 * math.pi * (210 * math.exp(-t * 18) + 75) * t) * math.exp(-t * 24) * 0.35
        out[i] = math.tanh((lp * env * 1.45 + body) * 1.2) * 0.82
    write_wav_and_mp3("crack", out)


def gen_whoosh():
    dur = 0.25
    n = int(SR * dur)
    out = []
    rng = random.Random(4703)
    lp1 = 0.0
    lp2 = 0.0
    for i in range(n):
        t = i / SR
        u = t / dur
        # smooth bell envelope peaking at ~40%
        env = math.sin(math.pi * (u ** 0.75)) ** 1.6
        # sweep cutoff frequency from airy low to mid and back
        alpha = 0.08 + 0.28 * math.sin(math.pi * u)
        noise = rng.uniform(-1.0, 1.0)
        lp1 = lp1 + alpha * (noise - lp1)
        lp2 = lp2 + (alpha * 0.5) * (lp1 - lp2)
        band = lp1 - lp2
        out.append(band * env * 1.95)
    write_wav_and_mp3("whoosh", out)


def gen_pop():
    dur = 0.15
    n = int(SR * dur)
    out = []
    phase = 0.0
    for i in range(n):
        t = i / SR
        freq = 540.0 + 460.0 * (1.0 - math.exp(-t * 45.0))
        phase += 2.0 * math.pi * freq / SR
        env = math.exp(-t * 34.0) * min(1.0, t / 0.003)
        val = (math.sin(phase) * 0.75 + math.sin(phase * 2.0) * 0.18) * env
        out.append(val)
    write_wav_and_mp3("pop", out)


def gen_bgm_pulse():
    dur = 40.0
    n = int(SR * dur)
    bpm = 114.0
    beat_dur = 60.0 / bpm
    step_dur = beat_dur / 2.0  # 8th note pulse

    # Subtle modern tech progression (2 bars each): Cm -> Ab -> Eb -> Bb (Hz)
    chords = [
        (130.81, 155.56, 196.00, 233.08),  # Cm7
        (103.83, 155.56, 196.00, 261.63),  # Abmaj7
        (155.56, 196.00, 233.08, 311.13),  # Eb
        (116.54, 174.61, 233.08, 293.66),  # Bb
    ]
    bar_dur = beat_dur * 4.0

    out = []
    rng = random.Random(4705)
    lp_hat = 0.0
    for i in range(n):
        t = i / SR
        chord_idx = int(t / (bar_dur * 2.0)) % len(chords)
        root, third, fifth, seventh = chords[chord_idx]

        # Warm smooth pad
        pad = (
            0.38 * math.sin(2 * math.pi * root * t)
            + 0.22 * math.sin(2 * math.pi * fifth * t)
            + 0.16 * math.sin(2 * math.pi * third * t)
            + 0.12 * math.sin(2 * math.pi * seventh * t)
        )

        # Gentle 8th-note muted bass pulse
        step_t = t % step_dur
        step_num = int(t / step_dur) % 8
        pulse_amp = 0.34 if step_num in (0, 3, 6) else 0.18
        pulse_env = math.exp(-step_t * 13.0) * min(1.0, step_t / 0.005)
        bass = math.sin(2 * math.pi * (root * 0.5) * t) * pulse_env * pulse_amp

        # Soft kick on beats 1 & 3
        beat_t = t % (beat_dur * 2.0)
        kick_env = math.exp(-beat_t * 18.0) * min(1.0, beat_t / 0.003)
        kick = math.sin(2 * math.pi * (95.0 * math.exp(-beat_t * 22.0) + 45.0) * beat_t) * kick_env * 0.36

        # Ultra-soft tick on offbeat
        off_t = (t + step_dur) % beat_dur
        tick_env = math.exp(-off_t * 48.0)
        lp_hat = lp_hat * 0.65 + rng.uniform(-1, 1) * 0.35
        tick = lp_hat * tick_env * 0.08

        # Fade in 0.4s, fade out 0.5s
        master_env = min(1.0, t / 0.4) * min(1.0, (dur - t) / 0.5)
        out.append((pad * 0.32 + bass + kick + tick) * master_env)

    write_wav_and_mp3("bgm_pulse", out, bitrate="160k")


if __name__ == "__main__":
    gen_impact()
    gen_crack()
    gen_whoosh()
    gen_pop()
    gen_bgm_pulse()
