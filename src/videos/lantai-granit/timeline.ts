import { VIDEO38_DURATION_FRAMES } from '../../data/video_38.subtitles';

export const VIDEO38_FPS = 30;
export const VIDEO38_TOTAL_FRAMES = VIDEO38_DURATION_FRAMES; // 1689 (56.30s @ 30fps)

/* Batas scene mengikuti cue public/audio/video_38.srt (30fps):
 * Cue 1-2   0.100 -  8.693s  Scene 1: Hook lantai granit meledak (popping)
 * Cue 3-4   8.693 - 18.706s  Scene 2: Split-screen Adukan Totol vs Full Bed + Perata
 * Cue 5    18.706 - 24.693s  Scene 3: Langkah 1/4 — Rongga udara di bawah granit
 * Cue 6    24.693 - 30.534s  Scene 4: Langkah 2/4 — Pemuaian termal saling dorong
 * Cue 7    30.534 - 37.204s  Scene 5: Langkah 3/4 — Gaya tekan terjebak & popping ke atas
 * Cue 8    37.204 - 44.943s  Scene 6: Langkah 4/4 — Perekat bergerigi + alat perata keramik
 * Cue 9    44.943 - 49.172s  Scene 7A: Hasil akhir lantai mulus anti meledak
 * Cue 10-11 49.172 - 54.456s (+1.8s buffer -> 56.28s) Scene 7B: Affiliate Product Showcase CTA
 */
export const V38_SCENES = {
  S1_HOOK: { start: 0, end: 261 },
  S2_COMPARE: { start: 261, end: 561 },
  S3_VOID: { start: 561, end: 741 },
  S4_THERMAL: { start: 741, end: 916 },
  S5_POPPING: { start: 916, end: 1116 },
  S6_LEVELER: { start: 1116, end: 1348 },
  S7_RESULT: { start: 1348, end: VIDEO38_TOTAL_FRAMES },
} as const;

export const V38_CUES = {
  // Scene 1
  S1_BUCKLE: 58, // ~1.93s "tiba-tiba terangkat dan meledak sendiri"
  S1_POP_PEAK: 96, // ~3.20s puncak tenda segitiga & percikan debu
  S1_CALLOUT: 186, // ~6.20s "fenomena teknik sipil bernama popping"

  // Scene 2
  S2_BAD_MORTAR: 261, // 8.69s "Kalau pasang granit cuma memakai..."
  S2_BOMB: 392, // ~13.07s "lantai bakal menyimpan bom waktu"
  S2_GOOD_SIDE: 444, // 14.78s "Begini prosesnya terjadi..."
  S2_FOUR_STEPS: 512, // ~17.07s "...dalam 4 langkah"

  // Scene 3
  S3_XRAY: 582, // ~19.40s granit jadi semi-transparan menampakkan 5 totol semen
  S3_HOLLOW_GLOW: 636, // ~21.20s "menyisakan rongga udara kosong"
  S3_DATACARD: 660, // ~22.00s kartu data RONGGA UDARA (KOPONG)

  // Scene 4
  S4_HEAT_RISE: 768, // ~25.60s "saat suhu rumah naik"
  S4_EXPAND: 816, // ~27.20s "ikut memuai ke samping"
  S4_PUSH: 852, // ~28.40s "saling mendorong satu sama lain"

  // Scene 5
  S5_FORCE_TRAP: 942, // ~31.40s "gaya tekan yang terjebak"
  S5_DEFLECT_UP: 992, // ~33.07s "akhirnya melompat ke atas"
  S5_SNAP_BREAK: 1028, // ~34.27s "hingga granit terangkat dan pecah"

  // Scene 6
  S6_NOTCHED_SPREAD: 1126, // ~37.53s "pakai perekat penuh bergerigi"
  S6_TILES_DROP: 1178, // ~39.27s dua ubin granit turun (awal sedikit beda tinggi)
  S6_LEVELER_IN: 1212, // ~40.40s alat perata turun ke celah nat
  S6_PIN_TURN: 1236, // ~41.20s pin T berputar 90 derajat mengunci bawah ubin
  S6_NUT_LOCK: 1260, // ~42.00s mur hitam diputar turun -> rata 0 mm + garis laser hijau
  S6_CALLOUT: 1264, // ~42.13s LeaderCallout TILE LEVELING SYSTEM

  // Scene 7
  S7_GLOSS_SWEEP: 1364, // ~45.47s kilap cahaya menyapu lantai mulus
  CTA_START: 1475, // 49.17s "Mau link alat perata keramiknya? Komen kata PERATA..."
  END: VIDEO38_TOTAL_FRAMES,
} as const;

/** Tahap stepper 1..4 (0 = belum ada stepper). */
export const V38_STEP_AT = {
  1: V38_SCENES.S3_VOID.start,
  2: V38_SCENES.S4_THERMAL.start,
  3: V38_SCENES.S5_POPPING.start,
  4: V38_SCENES.S6_LEVELER.start,
} as const;

export const V38_STEP_END = V38_SCENES.S7_RESULT.start;

/* ------------------------------------------------------------------ */
/* Kontrak geometri dunia cutaway lantai (dipakai World3D & kamera)    */
/* ------------------------------------------------------------------ */
export const FLOOR_WORLD = {
  /** Lebar total diorama lantai: x -6.2 .. +6.2, kedalaman z -7.2 .. 0 (cutaway di z = 0) */
  X_MIN: -6.2,
  X_MAX: 6.2,
  Z_BACK: -7.2,
  Z_CUT: 0,

  /** Lapisan vertikal dalam agar mengisi bagian bawah frame 9:16 secara proporsional */
  SOIL_BOTTOM_Y: -5.4,
  SOIL_TOP_Y: -1.45,
  SLAB_BOTTOM_Y: -1.45,
  SLAB_TOP_Y: 0.0,
  MORTAR_TOP_Y: 0.22,
  TILE_THICKNESS: 0.22,
  TILE_TOP_Y: 0.44,

  /** Grid ubin granit besar 60x60 cm (4 kolom x 3 baris, terlihat jelas sisi potong depan di z = 0) */
  TILE_SIZE: 2.75,
  TILE_GAP_NORMAL: 0.07,
  TILE_GAP_TIGHT: 0.008,
} as const;
