#!/usr/bin/env python3
"""Lightweight local importer for CapCut VO -> public/audio/video_<N>.mp3 + Auto-SRT Cloud.

Uses ONLY Python stdlib + ffmpeg/ffprobe + git + gh CLI (NO local AI / Whisper / PyTorch).
Never deletes the original VO file in Downloads.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path

WORKFLOW_NAME = "Generate SRT Cloud"
SUPPORTED_EXTS = {
    ".mp3", ".wav", ".m4a", ".aac", ".ogg", ".opus", ".flac",
    ".mp4", ".mov", ".mkv", ".webm", ".m4v", ".avi",
}


def run(cmd: list[str], check: bool = True, capture: bool = True) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        cmd,
        check=check,
        capture_output=capture,
        text=True,
        encoding="utf-8",
        errors="replace",
    )


def require_binary(name: str) -> str:
    path = shutil.which(name)
    if not path:
        raise RuntimeError(f"'{name}' tidak ditemukan di PATH.")
    return path


def probe_duration(audio_path: Path) -> float:
    ffprobe_bin = require_binary("ffprobe")
    proc = run(
        [
            ffprobe_bin,
            "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            str(audio_path),
        ]
    )
    dur = float(proc.stdout.strip())
    if dur <= 0:
        raise RuntimeError(f"Durasi tidak valid: {proc.stdout!r}")
    return dur


def parse_iso_utc(ts: str) -> datetime:
    return datetime.fromisoformat(ts.replace("Z", "+00:00"))


def find_source_in_downloads(episode: str) -> Path:
    user_profile = os.environ.get("USERPROFILE") or str(Path.home())
    downloads = Path(user_profile) / "Downloads"
    if not downloads.is_dir():
        raise FileNotFoundError(f"Folder Downloads tidak ditemukan: {downloads}")

    target_stem = f"vo-{episode}".lower()
    matches: list[Path] = []
    for p in downloads.iterdir():
        if not p.is_file():
            continue
        if p.stem.lower() == target_stem and p.suffix.lower() in SUPPORTED_EXTS:
            matches.append(p)

    if not matches:
        raise FileNotFoundError(
            f"Tidak menemukan file 'vo-{episode}.*' di {downloads}. "
            "Ekspor VO CapCut dengan nama vo-" + episode + ".mp3/.mp4/.wav/.m4a atau gunakan --source <path>."
        )

    matches.sort(key=lambda p: p.stat().st_mtime, reverse=True)
    return matches[0]


def detect_edge_trim(source: Path, total_dur: float, min_silence_sec: float = 0.4, pad_sec: float = 0.12) -> tuple[float | None, float | None]:
    """Detect ONLY long leading/trailing silence (>0.4s) using ffmpeg silencedetect.

    Keeps a generous safety pad (0.12s) so initial/final letters are NEVER clipped.
    """
    ffmpeg_bin = require_binary("ffmpeg")
    proc = run(
        [
            ffmpeg_bin,
            "-hide_banner",
            "-i", str(source),
            "-af", f"silencedetect=noise=-42dB:d={min_silence_sec:.2f}",
            "-f", "null",
            "-",
        ],
        check=False,
        capture=True,
    )
    stderr = proc.stderr or ""

    starts = [float(m) for m in re.findall(r"silence_start:\s*([0-9.]+)", stderr)]
    ends = [float(m) for m in re.findall(r"silence_end:\s*([0-9.]+)", stderr)]

    trim_start: float | None = None
    trim_end: float | None = None

    # Leading silence: starts near 0.0 and lasts > min_silence_sec
    if starts and starts[0] <= 0.05 and ends:
        lead_end = ends[0]
        if lead_end > min_silence_sec and lead_end < total_dur - 0.5:
            candidate = max(0.0, lead_end - pad_sec)
            if candidate > 0.05:
                trim_start = round(candidate, 3)

    # Trailing silence: last silence ends near total_dur (or open-ended at EOF)
    if starts:
        last_start = starts[-1]
        last_end = ends[-1] if len(ends) >= len(starts) else total_dur
        if last_end >= total_dur - 0.05 and (total_dur - last_start) > min_silence_sec:
            min_allowed = (trim_start or 0.0) + 0.5
            candidate = min(total_dur, last_start + pad_sec)
            if candidate > min_allowed and (total_dur - candidate) > 0.05:
                trim_end = round(candidate, 3)

    return trim_start, trim_end


def convert_to_mp3(source: Path, out_mp3: Path) -> tuple[float, float | None, float | None]:
    ffmpeg_bin = require_binary("ffmpeg")
    raw_dur = probe_duration(source)
    trim_start, trim_end = detect_edge_trim(source, raw_dur, min_silence_sec=0.4, pad_sec=0.12)

    out_mp3.parent.mkdir(parents=True, exist_ok=True)
    cmd = [ffmpeg_bin, "-y"]
    if trim_start is not None:
        cmd += ["-ss", f"{trim_start:.3f}"]
    if trim_end is not None:
        cmd += ["-to", f"{trim_end:.3f}"]
    cmd += [
        "-i", str(source),
        "-vn",
        "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
        "-ac", "1",
        "-ar", "44100",
        "-c:a", "libmp3lame",
        "-b:a", "128k",
        str(out_mp3),
    ]
    proc = run(cmd, check=False, capture=True)
    if proc.returncode != 0:
        raise RuntimeError(f"ffmpeg gagal mengonversi VO (exit {proc.returncode}):\n{proc.stderr}")

    if not out_mp3.is_file() or out_mp3.stat().st_size < 1024:
        raise RuntimeError(f"File MP3 hasil kosong atau tidak valid: {out_mp3}")

    out_dur = probe_duration(out_mp3)
    return out_dur, trim_start, trim_end


def sync_to_git(episode: str, out_mp3: Path, text_file: Path) -> None:
    targets = [str(out_mp3)]
    if text_file.is_file():
        targets.append(str(text_file))

    run(["git", "add", "--", *targets], capture=False)
    diff_cached = run(["git", "diff", "--cached", "--quiet"], check=False)
    if diff_cached.returncode != 0:
        run(
            ["git", "commit", "-m", f"audio: import CapCut VO video {episode}"],
            capture=False,
        )

    ahead_proc = run(["git", "rev-list", "--count", "origin/main..HEAD"], check=False)
    ahead_count = (
        int(ahead_proc.stdout.strip())
        if ahead_proc.returncode == 0 and ahead_proc.stdout.strip().isdigit()
        else 0
    )
    if ahead_count > 0:
        print(f"[GIT] Pushing {ahead_count} commit(s) to origin/main...")
        run(["git", "push", "origin", "main"], capture=False)
    else:
        print("[GIT] Branch main sudah sinkron dengan origin/main.")


def list_workflow_runs(limit: int = 10) -> list[dict]:
    proc = run(
        [
            "gh", "run", "list",
            f"--workflow={WORKFLOW_NAME}",
            "--limit", str(limit),
            "--json", "databaseId,status,conclusion,createdAt,headBranch,url,displayTitle",
        ]
    )
    return json.loads(proc.stdout or "[]")


def wait_for_run(triggered_after: datetime, existing_ids: set[int], poll_interval: int, timeout_sec: int) -> dict:
    run_info: dict | None = None
    find_deadline = time.monotonic() + 90

    print(f"[GH] Menunggu workflow '{WORKFLOW_NAME}' terdaftar...")
    while time.monotonic() < find_deadline:
        for item in list_workflow_runs(limit=10):
            rid = int(item["databaseId"])
            created = parse_iso_utc(item["createdAt"])
            if rid not in existing_ids and created >= triggered_after:
                run_info = item
                break
        if run_info:
            break
        time.sleep(3)

    if not run_info:
        raise RuntimeError(
            "Workflow sudah dipicu, tetapi run baru tidak terdeteksi dalam 90 detik. "
            f"Cek manual: gh run list --workflow=\"{WORKFLOW_NAME}\""
        )

    run_id = int(run_info["databaseId"])
    run_url = run_info.get("url", "")
    print(f"[GH] Monitoring run #{run_id}: {run_url}")

    deadline = time.monotonic() + timeout_sec
    last_status = None
    while time.monotonic() < deadline:
        proc = run(
            [
                "gh", "run", "view", str(run_id),
                "--json", "status,conclusion,url,displayTitle",
            ]
        )
        data = json.loads(proc.stdout)
        status = data.get("status", "unknown")
        conclusion = data.get("conclusion") or ""
        if status != last_status:
            print(f"[GH] Run #{run_id} status: {status}" + (f" ({conclusion})" if conclusion else ""))
            last_status = status

        if status == "completed":
            data["databaseId"] = run_id
            return data

        time.sleep(poll_interval)

    raise TimeoutError(f"Timeout menunggu run #{run_id} selesai ({timeout_sec}s). Cek: {run_url}")


def main() -> int:
    parser = argparse.ArgumentParser(description="Import CapCut VO from Downloads & generate SRT in Cloud.")
    parser.add_argument("--episode", required=True, help="Nomor episode (mis. 51)")
    parser.add_argument("--source", default=None, help="Path file sumber VO opsional (default: cari vo-<N>.* di Downloads)")
    parser.add_argument("--poll-interval", type=int, default=8, help="Interval polling status GH run (detik)")
    parser.add_argument("--timeout", type=int, default=600, help="Timeout maksimal polling (detik)")
    args = parser.parse_args()

    require_binary("ffmpeg")
    require_binary("ffprobe")
    require_binary("git")
    require_binary("gh")

    episode = str(args.episode).strip()
    source = Path(args.source).expanduser().resolve() if args.source else find_source_in_downloads(episode)
    if not source.is_file() or source.stat().st_size == 0:
        raise FileNotFoundError(f"File sumber VO tidak ditemukan atau kosong: {source}")

    out_mp3 = Path(f"public/audio/video_{episode}.mp3")
    out_srt = Path(f"public/audio/video_{episode}.srt")
    text_file = Path(f"scripts/naskah/video_{episode}.txt")

    raw_dur = probe_duration(source)
    print(f"=== Import CapCut VO | Episode {episode} ===")
    print(f"Source   : {source} ({source.stat().st_size / 1024.0:.1f} KB, {raw_dur:.3f}s)")

    out_dur, trim_start, trim_end = convert_to_mp3(source, out_mp3)
    print(
        f"[MP3] Saved {out_mp3} ({out_mp3.stat().st_size / 1024.0:.1f} KB, {out_dur:.3f}s) "
        f"| trim_start={trim_start} trim_end={trim_end}"
    )

    sync_to_git(episode, out_mp3, text_file)

    existing_ids = {int(r["databaseId"]) for r in list_workflow_runs(limit=10)}
    triggered_after = datetime.now(timezone.utc) - timedelta(seconds=10)

    print(f"[GH] Memicu workflow '{WORKFLOW_NAME}' untuk episode {episode}...")
    run(
        [
            "gh", "workflow", "run", WORKFLOW_NAME,
            "--ref", "main",
            "-f", f"episode_number={episode}",
        ],
        capture=False,
    )

    result = wait_for_run(
        triggered_after=triggered_after,
        existing_ids=existing_ids,
        poll_interval=max(5, args.poll_interval),
        timeout_sec=max(60, args.timeout),
    )

    if result.get("conclusion") != "success":
        rid = result.get("databaseId")
        url = result.get("url", "")
        raise RuntimeError(
            f"Workflow gagal dengan conclusion='{result.get('conclusion')}'.\n"
            f"URL: {url}\n"
            f"Cek log: gh run view {rid} --log-failed"
        )

    print("[GIT] Menarik SRT hasil Whisper cloud dari origin/main...")
    run(["git", "pull", "origin", "main"], capture=False)

    if not out_srt.is_file() or out_srt.stat().st_size == 0:
        raise RuntimeError(f"File SRT tidak ditemukan setelah git pull: {out_srt}")

    final_dur = probe_duration(out_mp3)
    print(
        f"[DONE] VO CapCut + Auto-SRT Cloud siap!\n"
        f"  MP3      : {out_mp3} ({out_mp3.stat().st_size / 1024.0:.1f} KB)\n"
        f"  SRT      : {out_srt} ({out_srt.stat().st_size} bytes)\n"
        f"  Duration : {final_dur:.3f}s\n"
        f"  Run URL  : {result.get('url', '')}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
