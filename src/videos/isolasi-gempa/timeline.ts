import { VIDEO34_DURATION_FRAMES } from '../../data/video_34.subtitles';

export const VIDEO34_FPS = 30;
export const VIDEO34_TOTAL_FRAMES = VIDEO34_DURATION_FRAMES; // 1686

/* Batas 7 scene eksak mengikuti public/audio/video_34.srt (30fps):
 * Cue 1-2   0.100 -  8.947 : Hook gedung tenang di atas tanah berguncang
 * Cue 3-4   8.947 - 21.274 : Split-screen pondasi kaku vs isolasi dasar
 * Cue 5    21.275 - 27.568 : Langkah 1 parit celah seismik
 * Cue 6    27.568 - 34.488 : Langkah 2 bantalan karet & pelat baja berlapis
 * Cue 7    34.488 - 40.556 : Langkah 3 inti timbal penyerap energi panas
 * Cue 8    40.556 - 47.284 : Langkah 4 simulasi penuh saat gempa datang
 * Cue 9-10 47.284 - 54.672 + 1.5s : Hasil akhir & End CTA bersih
 */
export const V34_SCENES = {
  S1_HOOK: { start: 0, end: 268 },
  S2_COMPARE: { start: 268, end: 638 },
  S3_MOAT: { start: 638, end: 827 },
  S4_BEARING_LAYERS: { start: 827, end: 1035 },
  S5_LEAD_CORE: { start: 1035, end: 1217 },
  S6_FULL_SIM: { start: 1217, end: 1419 },
  S7_RESULT: { start: 1419, end: VIDEO34_TOTAL_FRAMES },
} as const;

export const V34_CUES = {
  S1_QUAKE_ON: 32,          // tanah bawah mulai bergeser ke kiri-kanan
  S1_CALLOUT: 145,          // BASE ISOLATION / Gedung terpisah dari tanah
  S2_CRACK_START: 315,      // gedung kaku melengkung & retak merah
  S2_STRUKTUR_PATAH: 382,   // STRUKTUR PATAH!
  S2_ISOLATED_FOCUS: 469,   // 15.625s ISOLASI DASAR + 4 LANGKAH CERDAS
  S3_MOAT_ZOOM: 650,        // close-up parit celah kosong
  S3_CALLOUT: 710,          // PARIT SEISMIK / Ruang bebas geser 50-80 cm
  S4_EXPLODE: 845,          // 1 silinder bantalan dibelah + lapis karet-baja memisah
  S4_DATA_CARD: 912,        // KARET + PELAT BAJA
  S5_HEAT_GLOW: 1055,       // inti timbal bergeser & berpendar panas amber
  S5_CALLOUT: 1102,         // INTI TIMBAL (LEAD CORE)
  S6_EXTREME_QUAKE: 1228,   // tanah berguncang ekstrem sementara bantalan melentur
  S6_PUNCH: 1338,           // GETARAN TURUN 80%!
  S7_SETTLE: 1425,          // getaran mereda & bantalan kembali ke tengah
  S7_PILL: 1460,            // LANTAI ATAS TETAP TENANG & AMAN
  CTA_START: 1551,          // 51.704s sembunyikan karaoke subtitle + End CTA bersih
  END: VIDEO34_TOTAL_FRAMES,
} as const;

export const V34_STEP_AT = {
  1: V34_SCENES.S3_MOAT.start,
  2: V34_SCENES.S4_BEARING_LAYERS.start,
  3: V34_SCENES.S5_LEAD_CORE.start,
  4: V34_SCENES.S6_FULL_SIM.start,
} as const;

export const V34_STEP_END = V34_SCENES.S7_RESULT.start;

export const QUAKE = {
  X_MIN: -12.0,
  X_MAX: 12.0,
  GROUND_Y: 0.0,
  CHAMBER_FLOOR_Y: -2.2,
  BEARING_BASE_Y: -1.9,
  BEARING_TOP_Y: -0.4,
  SOIL_BOTTOM_Y: -10.8, // cutaway dalam mengisi frame bawah penuh
  MOAT_INNER_X: 3.45,
  MOAT_OUTER_X: 4.35,
} as const;
