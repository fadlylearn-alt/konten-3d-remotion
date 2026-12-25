#!/usr/bin/env python3
"""Sync universal content captions & YouTube titles to the 4-column native Google Sheet via `gsheets` CLI.

Permanent sheet schema (`Database Konten - Dikit Lagi Engineer`, tab `Konten`):
- Column A: Tanggal (YYYY-MM-DD, WIB)
- Column B: Episode (e.g. 040, ep40, ..., ep60, L001, long01)
- Column C: Caption/Deskripsi (1 universal caption for IG/TikTok/YouTube + blank line + hashtags)
- Column D: Judul (untuk video youtube)

Ordering (ALWAYS enforced automatically via unified natural numeric sort):
- Priority 0 (Shorts): `ep<N>` OR plain digits `<N>` (e.g. 040, ep40, ep57, ep60) sorted numerically ascending.
  `040` and `ep40` share the same deduplication key so duplicate rows cannot be created.
- Priority 1 (Long-form): `long<N>` (or `L<N>`, e.g. long01, L001) sorted numerically ascending below Shorts.
- Priority 2 (Other): sorted alphabetically at the bottom.

Rules:
- Never hardcode Spreadsheet IDs, Folder IDs, URLs, emails, or tokens.
- Reads CONTENT_SHEET_ID ONLY from environment or local `.env` (gitignored).
- Always reads, sorts, clears, writes, and formats the full `A2:D` range so Column D NEVER shifts out of sync.
- Enforces `verticalAlignment = TOP`, `wrapStrategy = WRAP` on `A2:D`, and bold + soft blue frozen header on `A1:D1`.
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
HEADERS = [
    "Tanggal",
    "Episode",
    "Caption/Deskripsi",
    "Judul (untuk video youtube)",
]
WIB = timezone(timedelta(hours=7))

# Unified numeric matching: supports both "ep57" and "040", plus "long01" / "L001".
RE_SHORTS = re.compile(r"^(?:ep\s*)?0*(\d+)$", re.IGNORECASE)
RE_LONG = re.compile(r"^(?:long|l)\s*0*(\d+)$", re.IGNORECASE)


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


def _episode_identity_and_sort_key(episode: str) -> tuple[str, tuple[int, int, str]]:
    """Return (dedup_key, sort_key) for unified Shorts/Long-form ordering.

    - Shorts `040` and `ep40` both yield dedup_key `short:40` and sort_key `(0, 40, ...)`.
    - Long-form `long01` and `L001` both yield dedup_key `long:1` and sort_key `(1, 1, ...)`.
    - Others sort alphabetically at the bottom with Priority 2.
    """
    ep = episode.strip().lower()
    m_short = RE_SHORTS.match(ep)
    if m_short:
        num = int(m_short.group(1))
        return (f"short:{num}", (0, num, ep))
    m_long = RE_LONG.match(ep)
    if m_long:
        num = int(m_long.group(1))
        return (f"long:{num}", (1, num, ep))
    return (f"other:{ep}", (2, 0, ep))


def _episode_sort_key(episode: str) -> tuple[int, int, str]:
    return _episode_identity_and_sort_key(episode)[1]


def _read_data_rows(sheet_id: str) -> tuple[list[list[str]], int]:
    """Read `Konten!A2:D`, returning (raw_rows_normalized_to_4_cols, raw_row_count)."""
    out = _run_cli(["gsheets", "readonly", "read", sheet_id, f"{TAB_NAME}!A2:D", "--json"])
    raw_rows = _extract_rows(json.loads(out) if out.strip() else [])
    normalized: list[list[str]] = []
    for row in raw_rows:
        col_a = row[0] if len(row) >= 1 else ""
        col_b = row[1] if len(row) >= 2 else ""
        col_c = row[2] if len(row) >= 3 else ""
        col_d = row[3] if len(row) >= 4 else ""
        normalized.append([col_a, col_b, col_c, col_d])
    return normalized, len(raw_rows)


def _deduplicate_rows(raw_rows: list[list[str]]) -> tuple[dict[str, list[str]], list[list[str]]]:
    """Return (dedup_key -> latest 4-col row, non-empty rows with blank episode).

    Existing cell contents are preserved verbatim without modifying caption text.
    If duplicate numeric keys exist (e.g. `040` and `ep40`), preserves a non-empty Judul
    if the later occurrence left it blank.
    """
    by_ep: dict[str, list[str]] = {}
    no_ep: list[list[str]] = []
    for row in raw_rows:
        if not any(cell.strip() for cell in row):
            continue
        ep_raw = row[1].strip()
        if not ep_raw:
            no_ep.append(row)
            continue
        dedup_key, _ = _episode_identity_and_sort_key(ep_raw)
        if dedup_key in by_ep:
            prev = by_ep[dedup_key]
            # Keep existing non-empty Judul if newer duplicate row is empty
            merged_judul = row[3] if row[3].strip() else prev[3]
            by_ep[dedup_key] = [row[0] or prev[0], row[1], row[2] if row[2].strip() else prev[2], merged_judul]
        else:
            by_ep[dedup_key] = row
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
    """Guarantee header A1:D1 bold + soft blue + freeze row 1, and A2:D{end_row_num} TOP + WRAP."""
    fmt_end_row = max(end_row_num, 2)
    raw_requests = {
        "requests": [
            # Freeze header row 1
            {
                "updateSheetProperties": {
                    "properties": {
                        "sheetId": tab_sheet_id,
                        "gridProperties": {"frozenRowCount": 1},
                    },
                    "fields": "gridProperties.frozenRowCount",
                }
            },
            # Header A1:D1: bold, MIDDLE, WRAP, soft blue background
            {
                "repeatCell": {
                    "range": {
                        "sheetId": tab_sheet_id,
                        "startRowIndex": 0,
                        "endRowIndex": 1,
                        "startColumnIndex": 0,
                        "endColumnIndex": 4,
                    },
                    "cell": {
                        "userEnteredFormat": {
                            "horizontalAlignment": "CENTER",
                            "verticalAlignment": "MIDDLE",
                            "wrapStrategy": "WRAP",
                            "backgroundColor": {
                                "red": 0.859,
                                "green": 0.918,
                                "blue": 0.996,
                            },
                            "textFormat": {
                                "bold": True,
                                "foregroundColor": {
                                    "red": 0.059,
                                    "green": 0.090,
                                    "blue": 0.165,
                                },
                            },
                        }
                    },
                    "fields": (
                        "userEnteredFormat("
                        "horizontalAlignment,verticalAlignment,wrapStrategy,"
                        "backgroundColor,textFormat.bold,textFormat.foregroundColor)"
                    ),
                }
            },
            # Data columns A:B: CENTER, TOP, WRAP
            {
                "repeatCell": {
                    "range": {
                        "sheetId": tab_sheet_id,
                        "startRowIndex": 1,
                        "endRowIndex": fmt_end_row,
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
            # Data columns C:D: LEFT, TOP, WRAP
            {
                "repeatCell": {
                    "range": {
                        "sheetId": tab_sheet_id,
                        "startRowIndex": 1,
                        "endRowIndex": fmt_end_row,
                        "startColumnIndex": 2,
                        "endColumnIndex": 4,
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


def _write_rows_and_format(
    sheet_id: str,
    tab_sheet_id: int,
    sorted_rows: list[list[str]],
    raw_count: int,
) -> None:
    """Clear & write full A1:D range in one atomic batch, then apply A1:D formatting."""
    old_end_row = raw_count + 1
    new_end_row = len(sorted_rows) + 1
    clear_end_row = max(old_end_row, new_end_row, 2)

    batch_ops: list[dict[str, Any]] = [
        {
            "op": "write",
            "range": f"{TAB_NAME}!A1:D1",
            "data": [HEADERS],
            "value_input": "RAW",
        },
        {"op": "clear", "range": f"{TAB_NAME}!A2:D{clear_end_row}"},
    ]
    if sorted_rows:
        batch_ops.append(
            {
                "op": "write",
                "range": f"{TAB_NAME}!A2:D{new_end_row}",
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
            "Upsert dan auto-sort caption universal + Judul YouTube di tab 'Konten' "
            "(4 kolom: Tanggal, Episode, Caption/Deskripsi, Judul (untuk video youtube)) "
            "dengan format rata atas (TOP), WRAP, dan header biru lembut."
        )
    )
    parser.add_argument(
        "--sort-only",
        action="store_true",
        help="Urutkan ulang & deduplikasi tab 'Konten' (A2:D) tanpa mengubah isi caption/judul.",
    )
    parser.add_argument("--episode", help="Kode episode, mis. ep60, 040, atau long01")
    parser.add_argument(
        "--caption",
        default=None,
        help="1 caption universal (IG/TikTok/YouTube) beserta hashtag. Opsional saat update judul saja.",
    )
    parser.add_argument(
        "--judul",
        default=None,
        help="Judul video YouTube (Kolom D). Wajib untuk input episode baru; opsional saat update (mempertahankan judul lama).",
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
        if (args.caption is None or not args.caption.strip()) and (
            args.judul is None or not args.judul.strip()
        ):
            parser.error("Isi minimal --caption atau --judul kecuali menggunakan --sort-only.")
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
        target_key = ""
        target_ep_clean = ""
        if not args.sort_only:
            today_wib = datetime.now(WIB).strftime("%Y-%m-%d")
            target_ep_clean = args.episode.strip()
            target_key, _ = _episode_identity_and_sort_key(target_ep_clean)

            if target_key in by_ep:
                existing = by_ep[target_key]
                row_date = args.tanggal.strip() or existing[0].strip() or today_wib
                row_ep = existing[1].strip() if args.caption is None else target_ep_clean
                row_caption = (
                    _compose_caption(args.caption, args.hashtags)
                    if args.caption is not None and args.caption.strip()
                    else existing[2]
                )
                row_judul = (
                    args.judul.strip()
                    if args.judul is not None and args.judul.strip()
                    else existing[3]
                )
                by_ep[target_key] = [row_date, row_ep, row_caption, row_judul]
                action_label = "UPDATED"
            else:
                if args.caption is None or not args.caption.strip():
                    raise RuntimeError(
                        f"Episode baru '{target_ep_clean}' belum ada di tab '{TAB_NAME}', sehingga --caption wajib diisi."
                    )
                if args.judul is None or not args.judul.strip():
                    raise RuntimeError(
                        f"Episode baru '{target_ep_clean}' belum ada di tab '{TAB_NAME}', sehingga --judul wajib diisi."
                    )
                row_date = args.tanggal.strip() or today_wib
                final_caption = _compose_caption(args.caption, args.hashtags)
                by_ep[target_key] = [row_date, target_ep_clean, final_caption, args.judul.strip()]
                action_label = "APPENDED"

        sorted_rows = sorted(by_ep.values(), key=lambda r: _episode_sort_key(r[1]))
        sorted_rows.extend(no_ep)

        _write_rows_and_format(sheet_id, tab_sheet_id, sorted_rows, raw_count)

        if args.sort_only:
            removed_dups_or_blanks = raw_count - len(sorted_rows)
            print(
                f"[SORTED] {TAB_NAME} (A1:D): {len(sorted_rows)} baris data terurut natural "
                f"(bersih duplikat/kosong: {max(removed_dups_or_blanks, 0)}, TOP+WRAP)"
            )
        else:
            pos = next(
                (
                    i + 2
                    for i, r in enumerate(sorted_rows)
                    if _episode_identity_and_sort_key(r[1])[0] == target_key
                ),
                -1,
            )
            print(
                f"[{action_label}] {target_ep_clean} -> {TAB_NAME} baris {pos} (A:D) "
                f"(total {len(sorted_rows)} baris terurut natural, TOP+WRAP)"
            )
        return 0
    except Exception as exc:
        print(f"[ERROR] {_sanitize_error(str(exc), sheet_id)}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
