#!/usr/bin/env python3
"""Download final GitHub Actions artifact to %TEMP% and deliver ONLY final output file(s) to FINAL_OUTPUT_DIR.

Rules:
- Public-repo safe: never hardcode usernames or absolute local paths.
- Reads FINAL_OUTPUT_DIR from environment or local `.env` (gitignored).
- Fallback dynamically locates an existing `Antigravity Project` folder under %USERPROFILE%
  without creating duplicates.
- Always downloads artifacts to a fresh folder in %TEMP%, moves ONLY final MP4
  (plus `.srt` and `-chapters.txt` when --longform is set) to FINAL_OUTPUT_DIR,
  verifies existence & non-zero size, then deletes all temp files/folders.
"""

from __future__ import annotations

import argparse
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path


def _repo_root() -> Path:
    return Path(__file__).resolve().parent.parent


def _load_dotenv_value(key: str, env_path: Path) -> str | None:
    if not env_path.is_file():
        return None
    for raw_line in env_path.read_text(encoding="utf-8-sig").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        if k.strip() == key:
            val = v.strip().strip('"').strip("'")
            return val or None
    return None


def resolve_output_dir() -> Path:
    raw = os.environ.get("FINAL_OUTPUT_DIR", "").strip()
    if not raw:
        raw = (_load_dotenv_value("FINAL_OUTPUT_DIR", _repo_root() / ".env") or "").strip()
    if raw:
        path = Path(os.path.expandvars(raw)).expanduser().resolve()
        if path.is_dir():
            return path
        raise FileNotFoundError(
            f"FINAL_OUTPUT_DIR tidak ditemukan sebagai folder: {path}"
        )

    # Dynamic fallback: search existing `Antigravity Project` under USERPROFILE (never create duplicates).
    home = Path(os.environ.get("USERPROFILE") or str(Path.home())).resolve()
    direct_candidates = [
        home / "Documents" / "Antigravity Project",
        home / "Antigravity Project",
        home / "Desktop" / "Antigravity Project",
        home / "OneDrive" / "Documents" / "Antigravity Project",
        home / "OneDrive" / "Desktop" / "Antigravity Project",
    ]
    for candidate in direct_candidates:
        if candidate.is_dir():
            return candidate.resolve()

    # Shallow recursive scan under Documents / OneDrive\Documents (depth <= 3)
    for root in (home / "Documents", home / "OneDrive" / "Documents"):
        if not root.is_dir():
            continue
        for match in root.rglob("Antigravity Project"):
            try:
                rel_parts = match.relative_to(root).parts
            except ValueError:
                continue
            if len(rel_parts) <= 3 and match.is_dir():
                return match.resolve()

    raise FileNotFoundError(
        "Folder 'Antigravity Project' tidak ditemukan. Set FINAL_OUTPUT_DIR di file .env lokal."
    )


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Download final GH Actions artifact via %TEMP% and move ONLY final output to Antigravity Project."
    )
    parser.add_argument("--run-id", required=True, help="GitHub Actions run ID")
    parser.add_argument("--artifact", required=True, help="Nama artifact final (mis. video70-falkirk-wheel-final)")
    parser.add_argument("--output-name", default=None, help="Opsional: nama dasar file MP4 tujuan (tanpa .mp4)")
    parser.add_argument("--repo", default=None, help="Opsional: owner/repo override untuk gh run download")
    parser.add_argument(
        "--longform",
        action="store_true",
        help="Mode long-form: pindahkan .mp4, .srt, dan -chapters.txt final.",
    )
    args = parser.parse_args()

    if not shutil.which("gh"):
        raise RuntimeError("CLI 'gh' tidak ditemukan di PATH.")

    dest_dir = resolve_output_dir()
    downloads_dir = (Path(os.environ.get("USERPROFILE") or str(Path.home())) / "Downloads").resolve()
    if dest_dir == downloads_dir:
        raise RuntimeError("DILARANG menjadikan folder Downloads sebagai tujuan output final MP4.")

    tmp_root = Path(tempfile.gettempdir()) / f"gh-render-{args.run_id}"
    if tmp_root.exists():
        shutil.rmtree(tmp_root, ignore_errors=True)
    tmp_root.mkdir(parents=True, exist_ok=True)

    try:
        cmd = ["gh", "run", "download", str(args.run_id), "-n", args.artifact, "-D", str(tmp_root)]
        if args.repo:
            cmd.extend(["--repo", args.repo])
        subprocess.run(cmd, check=True)

        allowed_suffixes = {".mp4"}
        if args.longform:
            allowed_suffixes.update({".srt", ".txt"})

        candidates = [
            p for p in tmp_root.rglob("*")
            if p.is_file() and p.suffix.lower() in allowed_suffixes
        ]
        if not candidates:
            raise FileNotFoundError(f"Tidak ditemukan file final ({sorted(allowed_suffixes)}) di {tmp_root}")

        mp4s = [p for p in candidates if p.suffix.lower() == ".mp4"]
        if len(mp4s) != 1 and not args.longform:
            raise RuntimeError(f"Diharapkan tepat 1 file MP4 final, ditemukan {len(mp4s)}: {[p.name for p in mp4s]}")

        moved: list[Path] = []
        for src in candidates:
            if args.longform:
                if src.suffix.lower() == ".txt" and not src.name.endswith("-chapters.txt"):
                    continue
                target_name = src.name
            else:
                target_name = f"{args.output_name.strip()}.mp4" if args.output_name else src.name

            dest_file = dest_dir / target_name
            shutil.move(str(src), str(dest_file))
            if not dest_file.is_file() or dest_file.stat().st_size == 0:
                raise RuntimeError(f"Verifikasi gagal setelah pindah: {dest_file}")
            moved.append(dest_file)

        print(f"[DELIVERED] Output dir: {dest_dir}")
        for f in moved:
            size_mb = f.stat().st_size / (1024 * 1024)
            print(f"  - {f.name} ({size_mb:.2f} MB, {f.stat().st_size} bytes)")
        return 0
    finally:
        shutil.rmtree(tmp_root, ignore_errors=True)
        if not tmp_root.exists():
            print(f"[CLEAN] Temp directory deleted: {tmp_root}")


if __name__ == "__main__":
    raise SystemExit(main())
