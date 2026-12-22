#!/usr/bin/env python3
"""Merge rendered 16:9 chapter MP4 parts, offset-merge SRT files, and generate YouTube chapters.txt.

Executed in GitHub Actions Job 2 (merge-final) using only Python stdlib + ffmpeg/ffprobe.
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
from pathlib import Path
from typing import Dict, List, Tuple

SRT_TS_RE = re.compile(
    r"^\s*(\d{2}):(\d{2}):(\d{2}),(\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2}),(\d{3})\s*$"
)


def probe_duration(media_path: Path) -> float:
    proc = subprocess.run(
        [
            "ffprobe",
            "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            str(media_path),
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    dur = float(proc.stdout.strip())
    if dur <= 0:
        raise RuntimeError(f"Durasi media tidak valid untuk {media_path}: {proc.stdout!r}")
    return dur


def parse_srt_ts(h: str, m: str, s: str, ms: str) -> float:
    return int(h) * 3600.0 + int(m) * 60.0 + int(s) + int(ms) / 1000.0


def format_srt_ts(seconds: float) -> str:
    ms_total = max(0, int(round(seconds * 1000.0)))
    hours, rem = divmod(ms_total, 3_600_000)
    minutes, rem = divmod(rem, 60_000)
    secs, millis = divmod(rem, 1000)
    return f"{hours:02d}:{minutes:02d}:{secs:02d},{millis:03d}"


def format_youtube_ts(seconds: float, use_hours: bool) -> str:
    total = max(0, int(seconds))
    hours, rem = divmod(total, 3600)
    minutes, secs = divmod(rem, 60)
    if use_hours:
        return f"{hours:02d}:{minutes:02d}:{secs:02d}"
    return f"{minutes:02d}:{secs:02d}"


def parse_srt_file(srt_path: Path) -> List[Tuple[float, float, str]]:
    raw = srt_path.read_text(encoding="utf-8-sig", errors="replace").replace("\r\n", "\n")
    blocks = [b.strip() for b in re.split(r"\n{2,}", raw) if b.strip()]
    cues: List[Tuple[float, float, str]] = []
    for block in blocks:
        lines = block.splitlines()
        if len(lines) < 2:
            continue
        ts_idx = 1 if SRT_TS_RE.match(lines[1]) else (0 if SRT_TS_RE.match(lines[0]) else -1)
        if ts_idx < 0:
            continue
        m = SRT_TS_RE.match(lines[ts_idx])
        if not m:
            continue
        start = parse_srt_ts(*m.groups()[0:4])
        end = parse_srt_ts(*m.groups()[4:8])
        text = "\n".join(lines[ts_idx + 1 :]).strip()
        if text:
            cues.append((start, max(start + 0.05, end), text))
    return cues


def load_chapter_titles(episode: str, count: int) -> Dict[int, str]:
    titles: Dict[int, str] = {}
    script_dir = Path("scripts/naskah_long") / episode

    # Optional chapters.json (list of strings OR {"01": "Title", ...})
    meta_json = script_dir / "chapters.json"
    if meta_json.is_file():
        data = json.loads(meta_json.read_text(encoding="utf-8"))
        if isinstance(data, list):
            for idx, item in enumerate(data, start=1):
                if isinstance(item, str) and item.strip():
                    titles[idx] = item.strip()
                elif isinstance(item, dict) and str(item.get("title", "")).strip():
                    titles[idx] = str(item["title"]).strip()
        elif isinstance(data, dict):
            for k, v in data.items():
                if str(k).isdigit() and str(v).strip():
                    titles[int(k)] = str(v).strip()

    # Fallback: optional "# Title" header on first line of chXX.txt
    for i in range(1, count + 1):
        if i in titles:
            continue
        txt = script_dir / f"ch{i:02d}.txt"
        if txt.is_file():
            first_line = txt.read_text(encoding="utf-8", errors="ignore").splitlines()
            if first_line and first_line[0].strip().startswith("#"):
                cand = first_line[0].strip().lstrip("#").strip()
                if cand:
                    titles[i] = cand
        if i not in titles:
            titles[i] = f"Bab {i:02d}"

    return titles


def concat_mp4_parts(parts: List[Path], output_mp4: Path, work_dir: Path) -> None:
    output_mp4.parent.mkdir(parents=True, exist_ok=True)
    concat_file = work_dir / "concat_list.txt"
    lines = [f"file '{p.resolve().as_posix()}'" for p in parts]
    concat_file.write_text("\n".join(lines) + "\n", encoding="utf-8")

    # Primary: instant lossless stream copy
    copy_cmd = [
        "ffmpeg", "-y",
        "-f", "concat",
        "-safe", "0",
        "-i", str(concat_file),
        "-c", "copy",
        "-movflags", "+faststart",
        str(output_mp4),
    ]
    print("[FFMPEG] Merging chapters with stream copy...")
    proc = subprocess.run(copy_cmd, capture_output=True, text=True)
    if proc.returncode == 0 and output_mp4.is_file() and output_mp4.stat().st_size > 1024:
        print(f"[FFMPEG] Lossless concat OK -> {output_mp4}")
        return

    print(f"[FFMPEG] Stream copy failed (exit {proc.returncode}), falling back to re-encode...")
    reencode_cmd = [
        "ffmpeg", "-y",
        "-f", "concat",
        "-safe", "0",
        "-i", str(concat_file),
        "-c:v", "libx264",
        "-preset", "fast",
        "-crf", "18",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-b:a", "192k",
        "-ar", "44100",
        "-movflags", "+faststart",
        str(output_mp4),
    ]
    proc2 = subprocess.run(reencode_cmd, capture_output=True, text=True)
    if proc2.returncode != 0 or not output_mp4.is_file() or output_mp4.stat().st_size <= 1024:
        raise RuntimeError(
            f"ffmpeg concat gagal (exit {proc2.returncode}):\n{proc2.stderr}"
        )
    print(f"[FFMPEG] Re-encode concat OK -> {output_mp4}")


def extract_part_index(part_path: Path) -> int:
    m = re.search(r"part_(\d+)\.mp4$", part_path.name)
    if not m:
        raise ValueError(f"Nama file part tidak sesuai pola part_XX.mp4: {part_path}")
    return int(m.group(1))


def main() -> int:
    parser = argparse.ArgumentParser(description="Merge longform chapter MP4s, SRTs, and YouTube chapters.")
    parser.add_argument("--episode", required=True, help="Slug episode (mis. long01)")
    parser.add_argument("--output-name", required=True, help="Base name file output final tanpa ekstensi")
    parser.add_argument("--parts-dir", default="parts", help="Direktori berisi part_XX.mp4")
    parser.add_argument("--out-dir", default="final", help="Direktori output final")
    args = parser.parse_args()

    parts_dir = Path(args.parts_dir)
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    part_files = sorted(parts_dir.glob("part_*.mp4"), key=extract_part_index)
    if not part_files:
        raise FileNotFoundError(f"Tidak menemukan file part_*.mp4 di {parts_dir}")

    print(f"=== Merge Longform Final | Episode '{args.episode}' | {len(part_files)} parts ===")
    output_mp4 = out_dir / f"{args.output_name}.mp4"
    output_srt = out_dir / f"{args.output_name}.srt"
    output_chapters = out_dir / f"{args.output_name}-chapters.txt"

    # Measure exact duration of each rendered chapter part BEFORE merge
    part_durations: List[Tuple[int, Path, float]] = []
    total_dur = 0.0
    for p in part_files:
        idx = extract_part_index(p)
        dur = probe_duration(p)
        part_durations.append((idx, p, dur))
        total_dur += dur
        print(f"  part_{idx:02d}.mp4 : {dur:8.3f}s")

    print(f"  TOTAL (sum) : {total_dur:8.3f}s")

    # 1. Concatenate MP4s
    concat_mp4_parts([p for _, p, _ in part_durations], output_mp4, out_dir)
    merged_dur = probe_duration(output_mp4)
    print(f"[MP4] Final duration: {merged_dur:.3f}s ({output_mp4.stat().st_size / (1024 * 1024):.2f} MB)")

    # 2. Merge SRTs with exact cumulative offsets + 3. Build YouTube chapters.txt
    titles = load_chapter_titles(args.episode, max(idx for idx, _, _ in part_durations))
    use_hours = total_dur >= 3600.0
    audio_dir = Path("public/audio/longform") / args.episode

    merged_cues: List[Tuple[float, float, str]] = []
    chapter_lines: List[str] = []
    offset = 0.0

    for pos, (idx, _, dur) in enumerate(part_durations):
        # YouTube requires the first chapter at 00:00
        ts_sec = 0.0 if pos == 0 else offset
        chapter_lines.append(f"{format_youtube_ts(ts_sec, use_hours)} {titles.get(idx, f'Bab {idx:02d}')}")

        srt_path = audio_dir / f"ch{idx:02d}.srt"
        if srt_path.is_file() and srt_path.stat().st_size > 0:
            cues = parse_srt_file(srt_path)
            print(f"[SRT] ch{idx:02d}.srt: +{offset:.3f}s offset ({len(cues)} cues)")
            for s, e, text in cues:
                ns = offset + s
                ne = min(offset + dur, offset + e)
                if ne <= ns:
                    ne = ns + 0.05
                merged_cues.append((ns, ne, text))
        else:
            print(f"[SRT] WARNING: {srt_path} tidak ditemukan/kosong; dilewati.")

        offset += dur

    # Enforce strict monotonic non-overlapping timestamps across chapter boundaries
    normalized_cues: List[Tuple[float, float, str]] = []
    for i, (s, e, text) in enumerate(merged_cues):
        if i > 0 and s < normalized_cues[-1][1]:
            s = normalized_cues[-1][1]
        if i < len(merged_cues) - 1:
            next_s = merged_cues[i + 1][0]
            if e > next_s:
                e = next_s
        if e <= s:
            e = s + 0.05
        normalized_cues.append((s, e, text))

    srt_lines: List[str] = []
    for cue_no, (s, e, text) in enumerate(normalized_cues, start=1):
        srt_lines.append(str(cue_no))
        srt_lines.append(f"{format_srt_ts(s)} --> {format_srt_ts(e)}")
        srt_lines.append(text)
        srt_lines.append("")

    output_srt.write_text("\n".join(srt_lines), encoding="utf-8")
    output_chapters.write_text("\n".join(chapter_lines) + "\n", encoding="utf-8")

    # Clean up temporary concat list inside out_dir so only the 3 final files are uploaded
    concat_file = out_dir / "concat_list.txt"
    if concat_file.is_file():
        concat_file.unlink()

    print(f"[DONE] MP4      : {output_mp4}")
    print(f"[DONE] SRT      : {output_srt} ({len(normalized_cues)} cues)")
    print(f"[DONE] Chapters : {output_chapters} ({len(chapter_lines)} chapters)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
