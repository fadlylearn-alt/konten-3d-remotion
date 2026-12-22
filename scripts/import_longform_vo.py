#!/usr/bin/env python3
"""Lightweight local importer for CapCut long-form chapter VO -> Auto-SRT Cloud.

Uses ONLY Python stdlib + ffmpeg/ffprobe + git + gh CLI (NO local AI / Whisper / PyTorch).
Never deletes or moves original files in %USERPROFILE%\\Downloads.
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

WORKFLOW_NAME = "Generate Longform SRT"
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
        raise RuntimeError(f"Durasi tidak valid untuk {audio_path}: {proc.stdout!r}")
    return dur


def format_duration(seconds: float) -> str:
    total = max(0, int(round(seconds)))
    hours, rem = divmod(total, 3600)
    minutes, secs = divmod(rem, 60)
    if hours > 0:
        return f"{hours:02d}:{minutes:02d}:{secs:02d}"
    return f"{minutes:02d}:{secs:02d}"


def parse_iso_utc(ts: str) -> datetime:
    return datetime.fromisoformat(ts.replace("Z", "+00:00"))


def get_downloads_dir(override: str | None = None) -> Path:
    if override:
        downloads = Path(override).expanduser().resolve()
    else:
        user_profile = os.environ.get("USERPROFILE") or str(Path.home())
        downloads = Path(user_profile) / "Downloads"
    if not downloads.is_dir():
        raise FileNotFoundError(f"Folder Downloads tidak ditemukan: {downloads}")
    return downloads


def find_file_by_stem(downloads: Path, target_stem: str) -> Path | None:
    target_lower = target_stem.lower()
    matches: list[Path] = []
    for p in downloads.iterdir():
        if not p.is_file():
            continue
        if p.stem.lower() == target_lower and p.suffix.lower() in SUPPORTED_EXTS:
            matches.append(p)
    if not matches:
        return None
    matches.sort(key=lambda p: p.stat().st_mtime, reverse=True)
    return matches[0]


def convert_audio_to_mp3(source: Path, out_mp3: Path, channels: int = 1) -> float:
    """Convert audio/video source to normalized MP3 without trimming leading/trailing letters."""
    ffmpeg_bin = require_binary("ffmpeg")
    out_mp3.parent.mkdir(parents=True, exist_ok=True)

    cmd = [
        ffmpeg_bin, "-y",
        "-i", str(source),
        "-vn",
        "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
        "-ac", str(channels),
        "-ar", "44100",
        "-c:a", "libmp3lame",
        "-b:a", "128k",
        str(out_mp3),
    ]
    proc = run(cmd, check=False, capture=True)
    if proc.returncode != 0:
        raise RuntimeError(f"ffmpeg gagal mengonversi {source} (exit {proc.returncode}):\n{proc.stderr}")

    if not out_mp3.is_file() or out_mp3.stat().st_size < 1024:
        raise RuntimeError(f"File MP3 hasil kosong atau tidak valid: {out_mp3}")

    return probe_duration(out_mp3)


def validate_slug(slug: str) -> str:
    clean = slug.strip()
    if not clean or not re.fullmatch(r"[A-Za-z0-9_-]+", clean):
        raise ValueError(f"Slug episode tidak valid: {slug!r} (gunakan huruf, angka, '-' atau '_').")
    return clean


def sync_to_git(episode: str, targets: list[Path]) -> None:
    existing_targets = [str(p) for p in targets if p.exists()]
    if not existing_targets:
        raise RuntimeError("Tidak ada file audio/naskah untuk di-commit.")

    run(["git", "add", "--", *existing_targets], capture=False)
    diff_cached = run(["git", "diff", "--cached", "--quiet"], check=False)
    if diff_cached.returncode != 0:
        run(
            ["git", "commit", "-m", f"audio(longform): import CapCut VO {episode}"],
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
    parser = argparse.ArgumentParser(
        description="Import long-form CapCut chapter VO from Downloads & generate SRT in GitHub Actions Cloud."
    )
    parser.add_argument("--episode", required=True, help="Slug episode (mis. long01)")
    parser.add_argument("--chapters", required=True, type=int, help="Jumlah bab (mis. 7)")
    parser.add_argument("--downloads-dir", default=None, help="Override folder sumber Downloads (opsional)")
    parser.add_argument("--poll-interval", type=int, default=10, help="Interval polling status GH run (detik)")
    parser.add_argument("--timeout", type=int, default=1200, help="Timeout maksimal polling (detik)")
    args = parser.parse_args()

    require_binary("ffmpeg")
    require_binary("ffprobe")
    require_binary("git")
    require_binary("gh")

    episode = validate_slug(args.episode)
    chapter_count = int(args.chapters)
    if chapter_count < 1:
        raise ValueError("--chapters harus >= 1.")

    downloads = get_downloads_dir(args.downloads_dir)
    audio_dir = Path("public/audio/longform") / episode
    script_dir = Path("scripts/naskah_long") / episode
    bgm_out = Path("public/audio/longform/bgm_longform.mp3")

    print(f"=== Import Longform VO | Episode '{episode}' ({chapter_count} bab) ===")
    print(f"Downloads : {downloads}")

    # 1. Locate all required chapter files first before converting
    chapter_sources: list[tuple[int, Path]] = []
    missing: list[str] = []
    for i in range(1, chapter_count + 1):
        stem = f"{episode}-ch{i:02d}"
        src = find_file_by_stem(downloads, stem)
        if src is None:
            missing.append(f"{stem}.*")
        else:
            chapter_sources.append((i, src))

    if missing:
        raise FileNotFoundError(
            f"File VO bab belum lengkap di {downloads}: {', '.join(missing)}\n"
            f"Ekspor setiap bab dari CapCut dengan nama {episode}-ch01.* s/d {episode}-ch{chapter_count:02d}.*"
        )

    # 2. Convert every chapter MP3 (44100 Hz, 128k, loudnorm, NO edge clipping)
    git_targets: list[Path] = []
    converted_mp3s: list[tuple[int, Path, float]] = []
    for i, src in chapter_sources:
        out_mp3 = audio_dir / f"ch{i:02d}.mp3"
        raw_dur = probe_duration(src)
        out_dur = convert_audio_to_mp3(src, out_mp3, channels=1)
        print(
            f"[MP3] ch{i:02d}: {src.name} ({raw_dur:.3f}s) -> {out_mp3} "
            f"({out_mp3.stat().st_size / 1024.0:.1f} KB, {out_dur:.3f}s)"
        )
        git_targets.append(out_mp3)
        converted_mp3s.append((i, out_mp3, out_dur))

    # 3. Optional BGM conversion if bgm-longform.* exists and bgm_longform.mp3 doesn't exist yet
    if not bgm_out.is_file():
        bgm_src = find_file_by_stem(downloads, "bgm-longform")
        if bgm_src is not None:
            bgm_dur = convert_audio_to_mp3(bgm_src, bgm_out, channels=2)
            print(
                f"[BGM] {bgm_src.name} -> {bgm_out} "
                f"({bgm_out.stat().st_size / 1024.0:.1f} KB, {bgm_dur:.3f}s)"
            )
            git_targets.append(bgm_out)
        else:
            print("[BGM] bgm-longform.* tidak ditemukan di Downloads (dilewati).")
    else:
        print(f"[BGM] Sudah tersedia: {bgm_out} (tidak ditimpa).")

    # Include chapter scripts if already written
    if script_dir.is_dir():
        git_targets.append(script_dir)

    # 4. Commit & push audio to main
    sync_to_git(episode, git_targets)

    # 5. Trigger Generate Longform SRT workflow and wait for completion
    existing_ids = {int(r["databaseId"]) for r in list_workflow_runs(limit=10)}
    triggered_after = datetime.now(timezone.utc) - timedelta(seconds=10)

    print(f"[GH] Memicu workflow '{WORKFLOW_NAME}' (episode_slug={episode}, chapter_count={chapter_count})...")
    run(
        [
            "gh", "workflow", "run", WORKFLOW_NAME,
            "--ref", "main",
            "-f", f"episode_slug={episode}",
            "-f", f"chapter_count={chapter_count}",
        ],
        capture=False,
    )

    result = wait_for_run(
        triggered_after=triggered_after,
        existing_ids=existing_ids,
        poll_interval=max(5, args.poll_interval),
        timeout_sec=max(120, args.timeout),
    )

    if result.get("conclusion") != "success":
        rid = result.get("databaseId")
        url = result.get("url", "")
        raise RuntimeError(
            f"Workflow gagal dengan conclusion='{result.get('conclusion')}'.\n"
            f"URL: {url}\n"
            f"Cek log: gh run view {rid} --log-failed"
        )

    # 6. Pull generated SRT files and report exact durations
    print("[GIT] Menarik SRT hasil Whisper cloud dari origin/main...")
    run(["git", "pull", "origin", "main"], capture=False)

    print(f"\n=== RINGKASAN DURASI | Episode '{episode}' ===")
    total_dur = 0.0
    missing_srts: list[str] = []
    for i, out_mp3, _ in converted_mp3s:
        out_srt = audio_dir / f"ch{i:02d}.srt"
        dur = probe_duration(out_mp3)
        total_dur += dur
        if not out_srt.is_file() or out_srt.stat().st_size == 0:
            missing_srts.append(str(out_srt))
            srt_status = "MISSING"
        else:
            srt_status = f"{out_srt.stat().st_size} bytes"
        print(f"  ch{i:02d} : {dur:8.3f}s ({format_duration(dur)}) | SRT: {srt_status}")

    print(f"  TOTAL: {total_dur:8.3f}s ({format_duration(total_dur)})")
    print(f"  Run  : {result.get('url', '')}")

    if missing_srts:
        raise RuntimeError(f"File SRT tidak ditemukan setelah git pull: {', '.join(missing_srts)}")

    print("\n[DONE] VO CapCut long-form + Auto-SRT Cloud siap digunakan!")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
