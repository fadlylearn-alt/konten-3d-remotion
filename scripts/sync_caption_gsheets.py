#!/usr/bin/env python3
"""Sync content captions & metadata directly to a native Google Sheet via `gsheets` CLI.

Rules:
- Never hardcode Spreadsheet IDs, URLs, emails, or tokens in code or logs.
- Reads CONTENT_SHEET_ID from environment or local `.env` (gitignored).
- Falls back to looking up the sheet by exact title via `gsheets` / `gdrive` CLI.
- Performs upsert on tab `Konten` keyed by column B (`Episode`).
"""

from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

SHEET_TITLE = "Database Konten - Dikit Lagi Engineer"
TAB_NAME = "Konten"
HEADERS = [
    "Tanggal",
    "Episode",
    "Format",
    "Judul",
    "Caption TikTok",
    "Caption YouTube",
    "Hashtag / Tags",
    "Status",
]
WIB = timezone(timedelta(hours=7))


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


def _run_cli(cmd: list[str], retries: int = 3) -> str:
    exe = shutil.which(cmd[0])
    if not exe:
        raise RuntimeError(
            f"CLI '{cmd[0]}' tidak ditemukan di PATH. Pastikan plugin gsheets sudah terpasang."
        )
    full_cmd = [exe, *cmd[1:]]
    last_err = ""
    for attempt in range(1, retries + 1):
        proc = subprocess.run(
            full_cmd,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            check=False,
        )
        if proc.returncode == 0:
            return proc.stdout
        combined = f"{proc.stdout}\n{proc.stderr}".strip()
        last_err = combined
        is_rate_limit = (
            "RATE_LIMIT_EXCEEDED" in combined
            or "rateLimitExceeded" in combined
            or "Quota exceeded" in combined
        )
        if is_rate_limit and attempt < retries:
            time.sleep(5 * attempt)
            continue
        break
    raise RuntimeError(f"Perintah gagal: {cmd[0]} {' '.join(cmd[1:3])}\n{last_err[:500]}")


def _sanitize_error(message: str, sheet_id: str | None) -> str:
    if sheet_id:
        return message.replace(sheet_id, "[REDACTED_SHEET_ID]")
    return message


def _resolve_sheet_id() -> str:
    env_val = os.environ.get("CONTENT_SHEET_ID", "").strip()
    if env_val:
        return env_val

    dotenv_val = _load_dotenv_value("CONTENT_SHEET_ID", _repo_root() / ".env")
    if dotenv_val:
        return dotenv_val

    # Fallback lookup by exact sheet name via gsheets CLI
    try:
        out = _run_cli(["gsheets", "readonly", "list", SHEET_TITLE, "--json"])
        items = json.loads(out) if out.strip() else []
        if isinstance(items, dict):
            items = items.get("files") or items.get("spreadsheets") or []
        for item in items:
            if not isinstance(item, dict):
                continue
            name = (item.get("name") or item.get("title") or "").strip()
            sid = (item.get("id") or item.get("spreadsheetId") or "").strip()
            if name == SHEET_TITLE and sid:
                return sid
    except Exception:
        pass

    # Secondary fallback via gdrive CLI if available
    if shutil.which("gdrive"):
        out = _run_cli(
            ["gdrive", "readonly", "search", "--name-exact", SHEET_TITLE, "--json"]
        )
        items = json.loads(out) if out.strip() else []
        if isinstance(items, dict):
            items = items.get("files") or []
        for item in items:
            if not isinstance(item, dict):
                continue
            sid = (item.get("id") or "").strip()
            if sid:
                return sid

    raise RuntimeError(
        "CONTENT_SHEET_ID tidak ditemukan di environment/.env dan spreadsheet "
        f"'{SHEET_TITLE}' tidak ditemukan lewat gsheets/gdrive CLI."
    )


def _extract_rows(payload: Any) -> list[list[str]]:
    if isinstance(payload, list):
        return [[str(c) for c in row] if isinstance(row, list) else [str(row)] for row in payload]
    if isinstance(payload, dict):
        vals = payload.get("values") or payload.get("rows") or []
        if isinstance(vals, list):
            return [[str(c) for c in row] if isinstance(row, list) else [str(row)] for row in vals]
    return []


def _read_existing_episodes(sheet_id: str) -> tuple[dict[str, int], dict[int, str]]:
    """Return (episode_lower -> 1-based row number, row number -> existing date)."""
    out = _run_cli(["gsheets", "readonly", "read", sheet_id, f"{TAB_NAME}!A:B", "--json"])
    rows = _extract_rows(json.loads(out) if out.strip() else [])
    episode_map: dict[str, int] = {}
    date_map: dict[int, str] = {}
    for idx, row in enumerate(rows, start=1):
        if idx == 1:
            continue
        date_val = row[0].strip() if len(row) >= 1 else ""
        ep_val = row[1].strip() if len(row) >= 2 else ""
        if ep_val:
            episode_map[ep_val.lower()] = idx
            if date_val:
                date_map[idx] = date_val
    return episode_map, date_map


def _execute_batch(sheet_id: str, ops: list[dict[str, Any]]) -> None:
    tmp_path: Path | None = None
    try:
        with tempfile.NamedTemporaryFile(
            mode="w",
            suffix=".json",
            prefix="gsheets_sync_",
            encoding="utf-8",
            delete=False,
        ) as tmp:
            json.dump(ops, tmp, ensure_ascii=False)
            tmp_path = Path(tmp.name)
        _run_cli(
            [
                "gsheets",
                "mutate",
                "batch",
                sheet_id,
                "-f",
                str(tmp_path),
                "--value-input",
                "RAW",
            ]
        )
    finally:
        if tmp_path is not None:
            tmp_path.unlink(missing_ok=True)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Upsert metadata & caption episode ke tab 'Konten' di Google Sheets."
    )
    parser.add_argument("--episode", required=True, help="Kode episode, mis. ep54 atau long01")
    parser.add_argument(
        "--format",
        dest="content_format",
        required=True,
        choices=["Short", "Long-form"],
        help="Format konten: Short atau Long-form",
    )
    parser.add_argument("--judul", required=True, help="Judul video/konten")
    parser.add_argument("--caption-tiktok", required=True, help="Caption TikTok")
    parser.add_argument("--caption-youtube", required=True, help="Caption/deskripsi YouTube")
    parser.add_argument("--tags", required=True, help="Hashtag atau tags")
    parser.add_argument(
        "--status",
        default="Siap Upload",
        help="Status konten (default: Siap Upload)",
    )
    parser.add_argument(
        "--update-date",
        action="store_true",
        help="Perbarui kolom Tanggal ke hari ini (WIB) walau episode sudah ada.",
    )
    return parser.parse_args()


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    if hasattr(sys.stderr, "reconfigure"):
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")

    args = parse_args()
    sheet_id: str | None = None
    try:
        sheet_id = _resolve_sheet_id()
        episode_map, date_map = _read_existing_episodes(sheet_id)
        today_wib = datetime.now(WIB).strftime("%Y-%m-%d")
        ep_key = args.episode.strip().lower()

        existing_row = episode_map.get(ep_key)
        if existing_row is not None:
            row_date = today_wib if args.update_date else (date_map.get(existing_row) or today_wib)
            row_values = [
                row_date,
                args.episode.strip(),
                args.content_format,
                args.judul.strip(),
                args.caption_tiktok.strip(),
                args.caption_youtube.strip(),
                args.tags.strip(),
                args.status.strip(),
            ]
            target_range = f"{TAB_NAME}!A{existing_row}:H{existing_row}"
            _execute_batch(
                sheet_id,
                [{"op": "write", "range": target_range, "data": [row_values], "value_input": "RAW"}],
            )
            print(f"[UPDATED] {args.episode.strip()} ({args.content_format}) -> {TAB_NAME} baris {existing_row}")
        else:
            row_values = [
                today_wib,
                args.episode.strip(),
                args.content_format,
                args.judul.strip(),
                args.caption_tiktok.strip(),
                args.caption_youtube.strip(),
                args.tags.strip(),
                args.status.strip(),
            ]
            _execute_batch(
                sheet_id,
                [{"op": "append", "range": f"{TAB_NAME}!A:H", "data": [row_values], "value_input": "RAW"}],
            )
            print(f"[APPENDED] {args.episode.strip()} ({args.content_format}) -> {TAB_NAME} (tanggal WIB {today_wib})")
        return 0
    except Exception as exc:
        print(f"[ERROR] {_sanitize_error(str(exc), sheet_id)}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
