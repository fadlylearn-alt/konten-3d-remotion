#!/usr/bin/env python3
"""Sync universal content captions to the 3-column native Google Sheet via `gsheets` CLI.

Permanent sheet schema (`Database Konten - Dikit Lagi Engineer`, tab `Konten`):
- Column A: Tanggal (YYYY-MM-DD, WIB)
- Column B: Episode (e.g. ep40, ep41, ..., ep56, long01)
- Column C: Caption (1 universal caption for IG/TikTok/YouTube + blank line + hashtags)

Ordering (ALWAYS enforced automatically via natural numeric sort):
- Priority 0: Shorts `ep<number>` sorted numerically ascending (ep9 < ep40 < ep41 < ... < ep56)
- Priority 1: Long-form `long<number>` sorted numerically ascending (long01, long02, ...)
- Priority 2: Other formats sorted alphabetically at the bottom

Rules:
- Never hardcode Spreadsheet IDs, Folder IDs, URLs, emails, or tokens.
- Reads CONTENT_SHEET_ID ONLY from environment or local `.env` (gitignored).
- Deduplicates by Column B (`Episode`), keeping the latest row.
- Always enforces `verticalAlignment = TOP` and `wrapStrategy = WRAP` on all data rows.
"""

from __future__ import annotations

import argparse
import json
import os
import re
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
RE_EP = re.compile(r"^ep(\d+)$", re.IGNORECASE)
RE_LONG = re.compile(r"^long(\d+)$", re.IGNORECASE)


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


def _episode_sort_key(episode: str) -> tuple[int, int, str]:
    ep = episode.strip().lower()
    m_ep = RE_EP.match(ep)
    if m_ep:
        return (0, int(m_ep.group(1)), ep)
    m_long = RE_LONG.match(ep)
    if m_long:
        return (1, int(m_long.group(1)), ep)
    return (2, 0, ep)


def _read_data_rows(sheet_id: str) -> tuple[list[list[str]], int]:
    """Read `Konten!A2:C`, returning (raw_rows_normalized_to_3_cols, raw_row_count)."""
    out = _run_cli(["gsheets", "readonly", "read", sheet_id, f"{TAB_NAME}!A2:C", "--json"])
    raw_rows = _extract_rows(json.loads(out) if out.strip() else [])
    normalized: list[list[str]] = []
    for row in raw_rows:
        col_a = row[0] if len(row) >= 1 else ""
        col_b = row[1] if len(row) >= 2 else ""
        col_c = row[2] if len(row) >= 3 else ""
        normalized.append([col_a, col_b, col_c])
    return normalized, len(raw_rows)


def _deduplicate_rows(raw_rows: list[list[str]]) -> tuple[dict[str, list[str]], list[list[str]]]:
    """Return (episode_lower -> latest row, non-empty rows with blank episode).

    Existing cell contents are preserved verbatim without modifying caption text.
    """
    by_ep: dict[str, list[str]] = {}
    no_ep: list[list[str]] = []
    for row in raw_rows:
        if not any(cell.strip() for cell in row):
            continue
        ep_key = row[1].strip().lower()
        if not ep_key:
            no_ep.append(row)
        else:
            # Keeping latest/last occurrence if duplicate exists
            by_ep[ep_key] = row
    return by_ep, no_ep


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


def _enforce_range_format(spreadsheet_id: str, tab_sheet_id: int, end_row_num: int) -> None:
    """Guarantee TOP vertical alignment, WRAP text, and standard horizontal alignment on A2:C{end_row_num}."""
    if end_row_num < 2:
        return
    raw_requests = {
        "requests": [
            {
                "repeatCell": {
                    "range": {
                        "sheetId": tab_sheet_id,
                        "startRowIndex": 1,
                        "endRowIndex": end_row_num,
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
                        "startRowIndex": 1,
                        "endRowIndex": end_row_num,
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
            "Upsert dan auto-sort caption universal di tab 'Konten' "
            "(3 kolom: Tanggal, Episode, Caption) dengan format rata atas (TOP) dan WRAP."
        )
    )
    parser.add_argument(
        "--sort-only",
        action="store_true",
        help="Urutkan ulang & deduplikasi tab 'Konten' tanpa mengubah isi caption mana pun.",
    )
    parser.add_argument("--episode", help="Kode episode, mis. ep54 atau long01")
    parser.add_argument(
        "--caption",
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
    args = parser.parse_args()
    if not args.sort_only:
        if not args.episode or not args.episode.strip():
            parser.error("--episode wajib diisi kecuali menggunakan --sort-only.")
        if args.caption is None or not args.caption.strip():
            parser.error("--caption wajib diisi kecuali menggunakan --sort-only.")
    return args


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
        raw_rows, raw_count = _read_data_rows(sheet_id)
        by_ep, no_ep = _deduplicate_rows(raw_rows)

        action_label = "SORTED"
        target_ep_clean = ""
        if not args.sort_only:
            today_wib = datetime.now(WIB).strftime("%Y-%m-%d")
            target_ep_clean = args.episode.strip()
            ep_key = target_ep_clean.lower()
            final_caption = _compose_caption(args.caption, args.hashtags)
            if ep_key in by_ep:
                existing_date = by_ep[ep_key][0].strip()
                row_date = args.tanggal.strip() or existing_date or today_wib
                action_label = "UPDATED"
            else:
                row_date = args.tanggal.strip() or today_wib
                action_label = "APPENDED"
            by_ep[ep_key] = [row_date, target_ep_clean, final_caption]

        sorted_rows = sorted(by_ep.values(), key=lambda r: _episode_sort_key(r[1]))
        sorted_rows.extend(no_ep)

        old_end_row = raw_count + 1
        new_end_row = len(sorted_rows) + 1
        clear_end_row = max(old_end_row, new_end_row, 2)

        batch_ops: list[dict[str, Any]] = [
            {"op": "clear", "range": f"{TAB_NAME}!A2:C{clear_end_row}"}
        ]
        if sorted_rows:
            batch_ops.append(
                {
                    "op": "write",
                    "range": f"{TAB_NAME}!A2:C{new_end_row}",
                    "data": sorted_rows,
                    "value_input": "RAW",
                }
            )
        _execute_temp_json(
            ["gsheets", "mutate", "batch", sheet_id, "--value-input", "RAW"],
            batch_ops,
            "gsheets_sync_",
        )
        _enforce_range_format(sheet_id, tab_sheet_id, clear_end_row)

        if args.sort_only:
            removed_dups_or_blanks = raw_count - len(sorted_rows)
            print(
                f"[SORTED] {TAB_NAME}: {len(sorted_rows)} baris data terurut natural "
                f"(bersih duplikat/kosong: {max(removed_dups_or_blanks, 0)}, TOP+WRAP)"
            )
        else:
            pos = next(
                (i + 2 for i, r in enumerate(sorted_rows) if r[1].strip().lower() == target_ep_clean.lower()),
                -1,
            )
            print(
                f"[{action_label}] {target_ep_clean} -> {TAB_NAME} baris {pos} "
                f"(total {len(sorted_rows)} baris terurut natural, TOP+WRAP)"
            )
        return 0
    except Exception as exc:
        print(f"[ERROR] {_sanitize_error(str(exc), sheet_id)}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
