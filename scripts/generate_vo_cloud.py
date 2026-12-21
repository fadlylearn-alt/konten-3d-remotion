#!/usr/bin/env python3
"""Lightweight local client to trigger Custom VO generation on GitHub Actions Cloud.

Uses ONLY Python standard library + gh CLI + git + ffprobe (no heavy local AI installs).
Optional --fallback-edge invokes local system edge-tts ONLY when explicitly requested.
"""

from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path

WORKFLOW_NAME = "Generate Custom VO"
DEFAULT_REF_AUDIO = Path("assets/voices/voice_template.wav")


def run(cmd: list[str], check: bool = True, capture: bool = True) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        cmd,
        check=check,
        capture_output=capture,
        text=True,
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


def run_fallback_edge(episode: str, text_file: Path, out_mp3: Path, out_srt: Path) -> int:
    print(f"[FALLBACK] Menjalankan edge-tts lokal darurat (id-ID-ArdiNeural, +15%) untuk episode {episode}...")
    out_mp3.parent.mkdir(parents=True, exist_ok=True)

    edge_cmd = shutil.which("edge-tts")
    if edge_cmd:
        cmd = [edge_cmd]
    else:
        cmd = [sys.executable, "-m", "edge_tts"]

    cmd += [
        "--voice", "id-ID-ArdiNeural",
        "--rate=+15%",
        "--file", str(text_file),
        "--write-media", str(out_mp3),
        "--write-subtitles", str(out_srt),
    ]
    proc = subprocess.run(cmd, text=True)
    if proc.returncode != 0:
        raise RuntimeError(f"edge-tts fallback gagal dengan exit code {proc.returncode}.")

    if not out_mp3.is_file() or out_mp3.stat().st_size == 0:
        raise RuntimeError(f"MP3 fallback kosong: {out_mp3}")
    if not out_srt.is_file() or out_srt.stat().st_size == 0:
        raise RuntimeError(f"SRT fallback kosong: {out_srt}")

    dur = probe_duration(out_mp3)
    print(f"[FALLBACK DONE] {out_mp3} ({dur:.3f}s) | {out_srt}")
    return 0


def sync_inputs_to_git(episode: str, text_file: Path, ref_audio: Path) -> None:
    targets = [str(text_file), str(ref_audio)]
    status_proc = run(["git", "status", "--porcelain", "--", *targets])
    dirty = status_proc.stdout.strip()

    if dirty:
        print(f"[GIT] Menemukan perubahan lokal pada input:\n{dirty}")
        run(["git", "add", "--", *targets], capture=False)
        diff_cached = run(["git", "diff", "--cached", "--quiet"], check=False)
        if diff_cached.returncode != 0:
            run(
                ["git", "commit", "-m", f"chore(vo): update script/voice template for video {episode}"],
                capture=False,
            )

    # Check if local branch main is ahead of origin/main
    ahead_proc = run(["git", "rev-list", "--count", "origin/main..HEAD"], check=False)
    ahead_count = int(ahead_proc.stdout.strip()) if ahead_proc.returncode == 0 and ahead_proc.stdout.strip().isdigit() else 0
    if ahead_count > 0:
        print(f"[GIT] Push {ahead_count} commit ke origin/main sebelum memicu workflow...")
        run(["git", "push", "origin", "main"], capture=False)
    else:
        print("[GIT] Input sudah sinkron dengan origin/main.")


def list_workflow_runs(limit: int = 5) -> list[dict]:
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

    print("[GH] Menunggu workflow run baru terdaftar di GitHub Actions...")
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
            "Cek manual dengan: gh run list --workflow=\"Generate Custom VO\""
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
    parser = argparse.ArgumentParser(description="Trigger Custom VO generation on GitHub Actions Cloud.")
    parser.add_argument("--episode", required=True, help="Nomor episode (mis. 50)")
    parser.add_argument("--exaggeration", default="0.70", help="Chatterbox exaggeration (default: 0.70)")
    parser.add_argument("--cfg-weight", default="0.30", help="Chatterbox cfg_weight (default: 0.30)")
    parser.add_argument(
        "--fallback-edge",
        action="store_true",
        help="Mode darurat: gunakan edge-tts lokal (id-ID-ArdiNeural, +15%%) tanpa GitHub Actions.",
    )
    parser.add_argument("--poll-interval", type=int, default=15, help="Interval polling status run (detik)")
    parser.add_argument("--timeout", type=int, default=2700, help="Timeout maksimal polling (detik, default 2700)")
    args = parser.parse_args()

    episode = str(args.episode).strip()
    text_file = Path(f"scripts/naskah/video_{episode}.txt")
    ref_audio = DEFAULT_REF_AUDIO
    out_mp3 = Path(f"public/audio/video_{episode}.mp3")
    out_srt = Path(f"public/audio/video_{episode}.srt")

    if not text_file.is_file() or text_file.stat().st_size == 0:
        raise FileNotFoundError(f"File naskah tidak ditemukan atau kosong: {text_file}")

    if args.fallback_edge:
        return run_fallback_edge(episode, text_file, out_mp3, out_srt)

    require_binary("git")
    require_binary("gh")
    require_binary("ffprobe")

    if not ref_audio.is_file() or ref_audio.stat().st_size == 0:
        raise FileNotFoundError(
            f"Master suara belum ada: {ref_audio}\n"
            "Konversi rekaman suara HP kamu dulu dengan:\n"
            "  python scripts/prepare_voice_template.py \"<path_rekaman.m4a>\""
        )

    sync_inputs_to_git(episode, text_file, ref_audio)

    existing_ids = {int(r["databaseId"]) for r in list_workflow_runs(limit=10)}
    triggered_after = datetime.now(timezone.utc) - timedelta(seconds=10)

    print(
        f"[GH] Memicu workflow '{WORKFLOW_NAME}' untuk episode {episode} "
        f"(exaggeration={args.exaggeration}, cfg_weight={args.cfg_weight})..."
    )
    run(
        [
            "gh", "workflow", "run", WORKFLOW_NAME,
            "--ref", "main",
            "-f", f"episode_number={episode}",
            "-f", f"exaggeration={args.exaggeration}",
            "-f", f"cfg_weight={args.cfg_weight}",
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
            f"Lihat log error: gh run view {rid} --log-failed"
        )

    print("[GIT] Menarik hasil audio & SRT dari origin/main...")
    run(["git", "pull", "origin", "main"], capture=False)

    if not out_mp3.is_file() or out_mp3.stat().st_size == 0:
        raise RuntimeError(f"File MP3 tidak ditemukan setelah git pull: {out_mp3}")
    if not out_srt.is_file() or out_srt.stat().st_size == 0:
        raise RuntimeError(f"File SRT tidak ditemukan setelah git pull: {out_srt}")

    duration = probe_duration(out_mp3)
    print(
        f"[DONE] Custom VO siap!\n"
        f"  MP3      : {out_mp3} ({out_mp3.stat().st_size / 1024.0:.1f} KB)\n"
        f"  SRT      : {out_srt} ({out_srt.stat().st_size} bytes)\n"
        f"  Duration : {duration:.3f}s"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
