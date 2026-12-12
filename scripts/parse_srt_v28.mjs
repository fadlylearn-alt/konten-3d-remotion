#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const SRT_PATH = path.resolve("public/audio/video_28.srt");
const TS_OUT = path.resolve("src/data/video_28.subtitles.ts");
const JSON_OUT = path.resolve("stories/tower-crane/captions/captions.json");

const AUDIO_DURATION_SEC = 47.112;
const FPS = 30;

const GLUE_WORDS = new Set([
  "di", "ke", "dari", "dan", "atau", "yang", "ini", "itu", "pada",
  "untuk", "dengan", "saat", "jika", "kalau", "karena", "sebagai", "agar",
  "tanpa", "oleh", "sebuah", "dalam", "sekitar", "setiap", "selalu", "jadi",
  "seperti", "akan", "lalu", "bisa", "lebih", "ke", "di", "ke",
]);

const KEY_WORDS = new Set([
  "TOWER", "CRANE", "MEMANJAT", "HELIKOPTER", "PONDASI", "BETON",
  "SANGKAR", "HIDROLIK", "BAUT", "DONGKRAK", "RUANG", "KOSONG",
  "TIANG", "BAJA", "BARU", "MENGUNCI", "RAPAT", "RATUSAN", "METER",
  "TURUN", "RAKSASA", "SENDIRI",
]);

function parseSrtTime(s) {
  const m = s.trim().match(/^(\d{2}):(\d{2}):(\d{2})[,.](\d{3})$/);
  if (!m) throw new Error(`Invalid SRT time: ${s}`);
  return +m[1] * 3600 + +m[2] * 60 + +m[3] + +m[4] / 1000;
}

// Replace longest phrases first without altering timestamps
function normalizeDisplaySpelling(text) {
  return text
    .replace(/\btawer kren\b/gi, "Tower Crane")
    .replace(/\bkren mobil\b/gi, "crane mobil")
    .replace(/\bkren\b/gi, "crane")
    .replace(/—/g, " — ");
}

function splitIntoChunks(words) {
  const cleanWords = words.filter((w) => w && w !== "—");
  const chunks = [];
  let i = 0;
  while (i < cleanWords.length) {
    const remaining = cleanWords.length - i;
    if (remaining <= 5) {
      chunks.push(cleanWords.slice(i));
      break;
    }
    let size = 4;
    for (let k = 3; k <= Math.min(5, remaining); k++) {
      if (/[.,?!]$/.test(cleanWords[i + k - 1])) {
        size = k;
        break;
      }
    }
    // Keep "Tower Crane" and "crane mobil" together
    if (i + size < cleanWords.length) {
      const lastW = cleanWords[i + size - 1].toLowerCase().replace(/[^a-z0-9]/g, "");
      const nextW = cleanWords[i + size].toLowerCase().replace(/[^a-z0-9]/g, "");
      if ((lastW === "tower" && nextW === "crane") || (lastW === "crane" && nextW === "mobil")) {
        size = size < 5 ? size + 1 : size - 1;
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

  const rawText = lines.slice(2).join(" ").replace(/\s+/g, " ").trim();
  const displayText = normalizeDisplaySpelling(rawText);
  const words = displayText.split(/\s+/);
  const chunks = splitIntoChunks(words);

  const totalChars = chunks.reduce((sum, c) => sum + c.join(" ").length, 0);
  let cursor = startSec;
  for (let ci = 0; ci < chunks.length; ci++) {
    const chunkWords = chunks[ci];
    const chunkText = chunkWords.join(" ");
    const frac = chunkText.length / Math.max(1, totalChars);
    const segEnd = ci === chunks.length - 1 ? endSec : +(cursor + (endSec - startSec) * frac).toFixed(3);
    const tokens = chunkWords.map((w) => w.toUpperCase());
    const keys = tokens.map((t) => {
      const clean = t.replace(/[^A-Z0-9]/g, "");
      return KEY_WORDS.has(clean) || clean.startsWith("RAPAT");
    });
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
  if (parsed[i].endSec > parsed[i + 1].startSec) {
    parsed[i].endSec = parsed[i + 1].startSec;
  }
}

const TOTAL_FRAMES = Math.ceil((maxSrtEndSec + 1.0) * FPS);

fs.mkdirSync(path.dirname(TS_OUT), { recursive: true });
fs.mkdirSync(path.dirname(JSON_OUT), { recursive: true });
fs.writeFileSync(JSON_OUT, JSON.stringify(parsed, null, 2), "utf8");

const tsBody = [
  "// Auto-generated from public/audio/video_28.srt via scripts/parse_srt_v28.mjs",
  "export interface CaptionChunk {",
  "  startSec: number;",
  "  endSec: number;",
  "  text: string;",
  "  tokens: string[];",
  "  keys: boolean[];",
  "}",
  "",
  "export const AUDIO_SRC = 'audio/video_28.mp3';",
  `export const SRT_END_SEC = ${maxSrtEndSec};`,
  `export const AUDIO_DURATION_SEC = ${AUDIO_DURATION_SEC};`,
  `export const VIDEO28_DURATION_FRAMES = ${TOTAL_FRAMES};`,
  "",
  `export const SUBTITLES: CaptionChunk[] = ${JSON.stringify(parsed, null, 2)};`,
  "",
].join("\n");

fs.writeFileSync(TS_OUT, tsBody, "utf8");
console.log(`Generated ${parsed.length} caption chunks (3-6 words) -> ${TS_OUT}`);
console.log(`SRT end: ${maxSrtEndSec}s | Total frames @ ${FPS}fps: ${TOTAL_FRAMES}`);
