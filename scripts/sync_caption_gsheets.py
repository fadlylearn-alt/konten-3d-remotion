#!/usr/bin/env python3
"""Sync universal content captions to the 3-column native Google Sheet via `gsheets` CLI.

Permanent sheet schema (`Database Konten - Dikit Lagi Engineer`, tab `Konten`):
- Column A: Tanggal (YYYY-MM-DD, WIB)
- Column B: Episode (e.g. long01, ep54, ep55, ep56)
- Column C: Caption (1 universal caption for IG/TikTok/YouTube + blank line + hashtags)

Rules:
- Never hardcode Spreadsheet IDs, Folder IDs, URLs, emails, or tokens.
- Reads CONTENT_SHEET_ID ONLY from environment or local `.env` (gitignored).
- Upserts by Column B (`Episode`).
- Always enforces `verticalAlignment = TOP` and `wrapStrategy = WRAP` on the written row.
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

TAB_NAME = "Konten"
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

    raise RuntimeError(
        "CONTENT_SHEET_ID tidak ditemukan di environment maupun file .env lokal."
    )


def _extract_rows(payload: Any) -> list[list[str]]:
    if isinstance(payload, list):
        return [[str(c) for c in row] if isinstance(row, list) else [str(row)] for row in payload]
    if isinstance(payload, dict):
        vals = payload.get("values") or payload.get("rows") or []
        if isinstance(vals, list):
            return [[str(c) for c in row] if isinstance(row, list) else [str(row)] for row in vals]
    return []


def _get_tab_sheet_id(spreadsheet_id: str, tab_name: str) -> int:
    out = _run_cli(["gsheets", "readonly", "info", spreadsheet_id, "--json"])
    info = json.loads(out) if out.strip() else {}
    for sheet in info.get("sheets", []):
        props = sheet.get("properties", {}) if isinstance(sheet, dict) else {}
        if props.get("title") == tab_name:
            return int(props.get("sheetId", 0))
    return 0


def _read_existing_episodes(sheet_id: str) -> tuple[dict[str, int], dict[int, str], int]:
    """Return (episode_lower -> 1-based row number, row number -> existing date, next row)."""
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
    next_row = max(len(rows) + 1, 2)
    return episode_map, date_map, next_row


def _execute_temp_json(cmd_prefix: list[str], payload: Any, prefix: str) -> None:
    tmp_path: Path | None = None
    try:
        with tempfile.NamedTemporaryFile(
            mode="w",
            suffix=".json",
            prefix=prefix,
            encoding="utf-8",
            delete=False,
        ) as tmp:
            json.dump(payload, tmp, ensure_ascii=False)
            tmp_path = Path(tmp.name)
        _run_cli([*cmd_prefix, "-f", str(tmp_path)])
    finally:
        if tmp_path is not None:
            tmp_path.unlink(missing_ok=True)


def _enforce_row_format(spreadsheet_id: str, tab_sheet_id: int, row_num: int) -> None:
    """Guarantee TOP vertical alignment, WRAP text, and standard horizontal alignment."""
    start_r = row_num - 1
    end_r = row_num
    raw_requests = {
        "requests": [
            {
                "repeatCell": {
                    "range": {
                        "sheetId": tab_sheet_id,
                        "startRowIndex": start_r,
                        "endRowIndex": end_r,
                        "startColumnIndex": 0,
                        "endColumnIndex": 2,
                    },
                    "cell": {
                        "userEnteredFormat": {
                            "horizontalAlignment": "CENTER",
                            "verticalAlignment": "TOP",
                            "wrapStrategy": "WRAP",
                        }
                    },
                    "fields": "userEnteredFormat(horizontalAlignment,verticalAlignment,wrapStrategy)",
                }
            },
            {
                "repeatCell": {
                    "range": {
                        "sheetId": tab_sheet_id,
                        "startRowIndex": start_r,
                        "endRowIndex": end_r,
                        "startColumnIndex": 2,
                        "endColumnIndex": 3,
                    },
                    "cell": {
                        "userEnteredFormat": {
                            "horizontalAlignment": "LEFT",
                            "verticalAlignment": "TOP",
                            "wrapStrategy": "WRAP",
                        }
                    },
                    "fields": "userEnteredFormat(horizontalAlignment,verticalAlignment,wrapStrategy)",
                }
            },
        ]
    }
    _execute_temp_json(
        ["gsheets", "mutate", "raw-batch", spreadsheet_id],
        raw_requests,
        "gsheets_fmt_",
    )


def _compose_caption(caption: str, hashtags: str | None) -> str:
    body = caption.strip()
    if hashtags and hashtags.strip():
        tags = hashtags.strip()
        if body:
            return f"{body}\n\n{tags}"
        return tags
    return body


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description=(
            "Upsert caption universal ke tab 'Konten' (3 kolom: Tanggal, Episode, Caption) "
            "dengan format rata atas (TOP) dan WRAP."
        )
    )
    parser.add_argument("--episode", required=True, help="Kode episode, mis. ep54 atau long01")
    parser.add_argument(
        "--caption",
        required=True,
        help="1 caption universal (IG/TikTok/YouTube) beserta hashtag di bawahnya.",
    )
    parser.add_argument(
        "--hashtags",
        default="",
        help="Opsional: hashtag yang otomatis digabung di ujung Caption dipisah 1 baris kosong.",
    )
    parser.add_argument(
        "--tanggal",
        default="",
        help="Opsional: tanggal format YYYY-MM-DD (default: hari ini WIB).",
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
        tab_sheet_id = _get_tab_sheet_id(sheet_id, TAB_NAME)
        episode_map, date_map, next_row = _read_existing_episodes(sheet_id)
        today_wib = datetime.now(WIB).strftime("%Y-%m-%d")
        episode_clean = args.episode.strip()
        ep_key = episode_clean.lower()
        final_caption = _compose_caption(args.caption, args.hashtags)

        existing_row = episode_map.get(ep_key)
        if existing_row is not None:
            row_num = existing_row
            row_date = args.tanggal.strip() or date_map.get(existing_row) or today_wib
            action = "UPDATED"
        else:
            row_num = next_row
            row_date = args.tanggal.strip() or today_wib
            action = "APPENDED"

        row_values = [row_date, episode_clean, final_caption]
        target_range = f"{TAB_NAME}!A{row_num}:C{row_num}"
        _execute_temp_json(
            ["gsheets", "mutate", "batch", sheet_id, "--value-input", "RAW"],
            [{"op": "write", "range": target_range, "data": [row_values], "value_input": "RAW"}],
            "gsheets_sync_",
        )
        _enforce_row_format(sheet_id, tab_sheet_id, row_num)
        print(f"[{action}] {episode_clean} -> {TAB_NAME} baris {row_num} ({row_date}, TOP+WRAP)")
        return 0
    except Exception as exc:
        print(f"[ERROR] {_sanitize_error(str(exc), sheet_id)}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
