#!/usr/bin/env node
/**
 * Video 48 — Tangga Rumah Terlalu Curam (FORMAT V2 VIRAL + SELINGAN MEME).
 * Convert public/audio/video_48.srt into src/data/video_48.subtitles.ts
 * Chunks of 2-4 words with WORD-LEVEL timing (proportional inside each SRT cue).
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const SRT_PATH = path.resolve("public/audio/video_48.srt");
const MP3_PATH = path.resolve("public/audio/video_48.mp3");
const TS_OUT = path.resolve("src/data/video_48.subtitles.ts");

const ffprobeOut = execFileSync(
  "ffprobe",
  ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", MP3_PATH],
  { encoding: "utf8" }
).trim();
const AUDIO_DURATION_SEC = Number(parseFloat(ffprobeOut).toFixed(3));
if (!Number.isFinite(AUDIO_DURATION_SEC) || AUDIO_DURATION_SEC <= 0) {
  throw new Error(`Invalid ffprobe duration: ${ffprobeOut}`);
}

const FPS = 30;
const TAIL_SEC = 0.5;

const GLUE_WORDS = new Set([
  "di", "ke", "dari", "dan", "atau", "yang", "ini", "itu", "pada",
  "untuk", "dengan", "saat", "jika", "kalau", "karena", "sebagai", "agar",
  "tanpa", "oleh", "sebuah", "dalam", "sekitar", "setiap", "selalu", "jadi",
  "seperti", "akan", "lalu", "bisa", "lebih", "justru", "hingga", "tapi",
  "ada", "melalui", "lewat", "sambil", "langsung", "tidak", "nggak", "seluruh",
  "makin", "kian", "apa", "lagi", "mau", "kita", "no", "serta", "pas", "tiap",
  "cuma", "bawah", "atas", "sampai", "pakai", "memakai", "dekat", "hanya", "secara",
  "walau", "supaya", "sehingga", "biar", "padahal", "demi", "masih", "wajib",
]);

function parseSrtTime(s) {
  const m = s.trim().match(/^(\d{2}):(\d{2}):(\d{2})[,.](\d{3})$/);
  if (!m) throw new Error(`Invalid SRT time: ${s}`);
  return +m[1] * 3600 + +m[2] * 60 + +m[3] + +m[4] / 1000;
}

/** Rapikan ejaan tampilan TANPA mengubah timestamp. */
function normalizeDisplaySpelling(text) {
  return text
    .replace(/\bempat puluh lima derajat\b/gi, "45°")
    .replace(/\bdua kali\b/gi, "2×")
    .replace(/\benam puluh sampai enam puluh lima senti\b/gi, "60–65 cm")
    .replace(/\btujuh belas senti\b/gi, "17 cm")
    .replace(/\bdua puluh delapan senti\b/gi, "28 cm")
    .replace(/\btiga puluh lima derajat\b/gi, "35°")
    .replace(/\bgak\b/gi, "nggak")
    .replace(/—/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function splitIntoChunks(words) {
  const clean = words.filter(Boolean);
  const chunks = [];
  let i = 0;
  while (i < clean.length) {
    const remaining = clean.length - i;
    if (remaining <= 4) {
      chunks.push(clean.slice(i));
      break;
    }
    let size = 3;
    for (let k = 2; k <= Math.min(4, remaining); k++) {
      const curLow = clean[i + k - 1].toLowerCase();
      if (/^(17|28|60–65|2×)$/.test(curLow)) continue;
      if (/[.,?!:]$/.test(clean[i + k - 1])) {
        size = k;
        break;
      }
    }
    if (i + size < clean.length) {
      const lastW = clean[i + size - 1].toLowerCase().replace(/[^a-z0-9°–×-]/g, "");
      const nextW = clean[i + size].toLowerCase().replace(/[^a-z0-9°–×-]/g, "");
      if (
        (/^(17|28|60–65)$/.test(lastW) && nextW.startsWith("cm")) ||
        (lastW === "2×" && nextW === "tinggi") ||
        (lastW === "panjat" && nextW === "tebing") ||
        (lastW === "aman" && nextW.startsWith("bos")) ||
        (lastW === "uji" && nextW.startsWith("nyali")) ||
        (lastW === "di" && (nextW === "atas" || nextW === "bawah" || nextW === "rumahmu"))
      ) {
        size = size < 4 ? size + 1 : size - 1;
      }
    }
    if (!/[.,?!:]$/.test(clean[i + size - 1])) {
      while (size > 2 && GLUE_WORDS.has(clean[i + size - 1].toLowerCase().replace(/[^a-z0-9]/g, ""))) {
        size--;
      }
    }
    if (remaining - size > 0 && remaining - size < 2) {
      size = Math.ceil(remaining / 2);
    }
    chunks.push(clean.slice(i, i + size));
    i += size;
  }
  return chunks;
}

const raw = fs.readFileSync(SRT_PATH, "utf8").trim();
const blocks = raw.split(/\r?\n\r?\n+/);
const chunksOut = [];
const cuesOut = [];
let maxSrtEndSec = 0;

for (const block of blocks) {
  const lines = block.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length < 3) continue;
  const [startStr, endStr] = lines[1].split("-->").map((x) => x.trim());
  const startSec = parseSrtTime(startStr);
  const endSec = parseSrtTime(endStr);
  if (endSec > maxSrtEndSec) maxSrtEndSec = endSec;

  const displayText = normalizeDisplaySpelling(lines.slice(2).join(" "));
  cuesOut.push({ startSec, endSec, text: displayText });

  const words = displayText.split(/\s+/).filter(Boolean);
  const chunks = splitIntoChunks(words);
  const totalChars = words.reduce((sum, w) => sum + w.length, 0);

  let cursor = startSec;
  for (let ci = 0; ci < chunks.length; ci++) {
    const chunkWords = chunks[ci];
    const chunkChars = chunkWords.reduce((sum, w) => sum + w.length, 0);
    const segEnd =
      ci === chunks.length - 1
        ? endSec
        : +(cursor + ((endSec - startSec) * chunkChars) / Math.max(1, totalChars)).toFixed(3);

    const tokens = [];
    let wCursor = cursor;
    for (let wi = 0; wi < chunkWords.length; wi++) {
      const w = chunkWords[wi];
      const wEnd =
        wi === chunkWords.length - 1
          ? segEnd
          : +(wCursor + ((segEnd - cursor) * w.length) / Math.max(1, chunkChars)).toFixed(3);
      tokens.push({ text: w.toUpperCase(), startSec: +wCursor.toFixed(3), endSec: +wEnd.toFixed(3) });
      wCursor = wEnd;
    }

    chunksOut.push({
      startSec: +cursor.toFixed(3),
      endSec: +segEnd.toFixed(3),
      text: chunkWords.join(" "),
      tokens,
    });
    cursor = segEnd;
  }
}

for (let i = 0; i < chunksOut.length - 1; i++) {
  if (chunksOut[i].endSec > chunksOut[i + 1].startSec) {
    chunksOut[i].endSec = chunksOut[i + 1].startSec;
    const t = chunksOut[i].tokens;
    if (t.length) t[t.length - 1].endSec = chunksOut[i].endSec;
  }
}

const TOTAL_FRAMES = Math.ceil((AUDIO_DURATION_SEC + TAIL_SEC) * FPS);

const tsBody = [
  "// Auto-generated from public/audio/video_48.srt via scripts/parse_srt_v48.mjs",
  "export interface CaptionWord {",
  "  text: string;",
  "  startSec: number;",
  "  endSec: number;",
  "}",
  "",
  "export interface CaptionChunk {",
  "  startSec: number;",
  "  endSec: number;",
  "  text: string;",
  "  tokens: CaptionWord[];",
  "}",
  "",
  "export interface SrtCue {",
  "  startSec: number;",
  "  endSec: number;",
  "  text: string;",
  "}",
  "",
  "export const AUDIO_SRC = 'audio/video_48.mp3';",
  `export const SRT_END_SEC = ${maxSrtEndSec};`,
  `export const AUDIO_DURATION_SEC = ${AUDIO_DURATION_SEC};`,
  `export const VIDEO48_DURATION_FRAMES = ${TOTAL_FRAMES};`,
  "",
  `export const SRT_CUES: SrtCue[] = ${JSON.stringify(cuesOut, null, 2)};`,
  "",
  `export const SUBTITLES: CaptionChunk[] = ${JSON.stringify(chunksOut, null, 2)};`,
  "",
].join("\n");

fs.mkdirSync(path.dirname(TS_OUT), { recursive: true });
fs.writeFileSync(TS_OUT, tsBody, "utf8");
console.log(`Generated ${chunksOut.length} karaoke caption chunks -> ${TS_OUT}`);
console.log(`Audio: ${AUDIO_DURATION_SEC}s | SRT end: ${maxSrtEndSec}s | Total frames @ ${FPS}fps: ${TOTAL_FRAMES}`);
