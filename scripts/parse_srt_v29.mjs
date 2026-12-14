#!/usr/bin/env node
/**
 * Video 29 — Pondasi Cakar Ayam.
 * Convert public/audio/video_29.srt into src/data/video_29.subtitles.ts
 * Chunks of 3-6 words, timestamps derived proportionally inside each SRT cue
 * (timestamps of the cue itself are never changed).
 */
import fs from "node:fs";
import path from "node:path";

const SRT_PATH = path.resolve("public/audio/video_29.srt");
const TS_OUT = path.resolve("src/data/video_29.subtitles.ts");

const AUDIO_DURATION_SEC = 45.144;
const FPS = 30;

const GLUE_WORDS = new Set([
  "di", "ke", "dari", "dan", "atau", "yang", "ini", "itu", "pada",
  "untuk", "dengan", "saat", "jika", "kalau", "karena", "sebagai", "agar",
  "tanpa", "oleh", "sebuah", "dalam", "sekitar", "setiap", "selalu", "jadi",
  "seperti", "akan", "lalu", "bisa", "lebih", "justru", "hingga", "tapi",
]);

const KEY_WORDS = new Set([
  "PONDASI", "CAKAR", "AYAM", "BETON", "PIPA", "TANAH", "LUMPUR", "RAWA",
  "PELAT", "TIANG", "PANCANG", "1962", "SEDIYATMO", "MENGAMBANG", "KOKOH",
  "MENJEPIT", "CENGKERAM", "DUNIA", "SOEKARNO-HATTA", "AMBLES", "MIRING",
  "TENGGELAM", "MAHAL", "JENIUS", "PENEMUAN",
]);

function parseSrtTime(s) {
  const m = s.trim().match(/^(\d{2}):(\d{2}):(\d{2})[,.](\d{3})$/);
  if (!m) throw new Error(`Invalid SRT time: ${s}`);
  return +m[1] * 3600 + +m[2] * 60 + +m[3] + +m[4] / 1000;
}

/** Rapikan ejaan tampilan tanpa menyentuh timestamp. */
function normalizeDisplaySpelling(text) {
  return text
    .replace(/\bseribu sembilan ratus enam puluh dua\b/gi, "1962")
    .replace(/\bprofesor sediyatmo\b/gi, "Profesor Sediyatmo")
    .replace(/\bsoekarno-hatta\b/gi, "Soekarno-Hatta")
    .replace(/\s+/g, " ")
    .trim();
}

function splitIntoChunks(words) {
  const cleanWords = words.filter(Boolean);
  const chunks = [];
  let i = 0;
  while (i < cleanWords.length) {
    const remaining = cleanWords.length - i;
    if (remaining <= 5) {
      chunks.push(cleanWords.slice(i));
      break;
    }
    let size = 4;
    for (let k = 3; k <= Math.min(6, remaining); k++) {
      if (/[.,?!:]$/.test(cleanWords[i + k - 1])) {
        size = k;
        break;
      }
    }
    while (size > 3 && GLUE_WORDS.has(cleanWords[i + size - 1].toLowerCase().replace(/[^a-z0-9]/g, ""))) {
      size--;
    }
    if (remaining - size > 0 && remaining - size < 3) {
      size = Math.ceil(remaining / 2);
    }
    chunks.push(cleanWords.slice(i, i + size));
    i += size;
  }
  return chunks;
}

const raw = fs.readFileSync(SRT_PATH, "utf8").trim();
const blocks = raw.split(/\r?\n\r?\n+/);
const parsed = [];
let maxSrtEndSec = 0;

for (const block of blocks) {
  const lines = block.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length < 3) continue;
  const [startStr, endStr] = lines[1].split("-->").map((x) => x.trim());
  const startSec = parseSrtTime(startStr);
  const endSec = parseSrtTime(endStr);
  if (endSec > maxSrtEndSec) maxSrtEndSec = endSec;

  const displayText = normalizeDisplaySpelling(lines.slice(2).join(" "));
  const chunks = splitIntoChunks(displayText.split(/\s+/));

  const totalChars = chunks.reduce((sum, c) => sum + c.join(" ").length, 0);
  let cursor = startSec;
  for (let ci = 0; ci < chunks.length; ci++) {
    const chunkWords = chunks[ci];
    const chunkText = chunkWords.join(" ");
    const frac = chunkText.length / Math.max(1, totalChars);
    const segEnd = ci === chunks.length - 1 ? endSec : +(cursor + (endSec - startSec) * frac).toFixed(3);
    const tokens = chunkWords.map((w) => w.toUpperCase());
    const keys = tokens.map((t) => KEY_WORDS.has(t.replace(/[^A-Z0-9-]/g, "")));
    parsed.push({
      startSec: +cursor.toFixed(3),
      endSec: +segEnd.toFixed(3),
      text: chunkText,
      tokens,
      keys,
    });
    cursor = segEnd;
  }
}

for (let i = 0; i < parsed.length - 1; i++) {
  if (parsed[i].endSec > parsed[i + 1].startSec) parsed[i].endSec = parsed[i + 1].startSec;
}

const TOTAL_FRAMES = Math.ceil((AUDIO_DURATION_SEC + 1.0) * FPS);

const tsBody = [
  "// Auto-generated from public/audio/video_29.srt via scripts/parse_srt_v29.mjs",
  "export interface CaptionChunk {",
  "  startSec: number;",
  "  endSec: number;",
  "  text: string;",
  "  tokens: string[];",
  "  keys: boolean[];",
  "}",
  "",
  "export const AUDIO_SRC = 'audio/video_29.mp3';",
  `export const SRT_END_SEC = ${maxSrtEndSec};`,
  `export const AUDIO_DURATION_SEC = ${AUDIO_DURATION_SEC};`,
  `export const VIDEO29_DURATION_FRAMES = ${TOTAL_FRAMES};`,
  "",
  `export const SUBTITLES: CaptionChunk[] = ${JSON.stringify(parsed, null, 2)};`,
  "",
].join("\n");

fs.mkdirSync(path.dirname(TS_OUT), { recursive: true });
fs.writeFileSync(TS_OUT, tsBody, "utf8");

console.log(`Generated ${parsed.length} caption chunks (3-6 words) -> ${TS_OUT}`);
console.log(`SRT end: ${maxSrtEndSec}s | Audio: ${AUDIO_DURATION_SEC}s | Frames @${FPS}: ${TOTAL_FRAMES}`);
