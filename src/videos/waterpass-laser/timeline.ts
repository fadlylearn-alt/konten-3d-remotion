import { VIDEO45_DURATION_FRAMES } from '../../data/video_45.subtitles';

export const VIDEO45_FPS = 30;
export const VIDEO45_TOTAL_FRAMES = VIDEO45_DURATION_FRAMES; // 2000 (64.848s + 1.8s buffer)

/* Batas scene sinkron dengan public/audio/video_45.srt (30fps):
 * Cue 1     0.100 -  8.925  (f    0 -  267) : Hook — ruangan 3 dinding + laser 360° menyapu serentak
 * Cue 2-3   8.875 - 21.979  (f  267 -  659) : Split-screen — SELANG AIR MANUAL vs LASER 360° OTOMATIS
 * Cue 4    21.979 - 29.147  (f  659 -  874) : Langkah 1/4 — Pendulum gravitasi self-leveling ±3°
 * Cue 5    29.147 - 37.306  (f  874 - 1119) : Langkah 2/4 — Dioda laser hijau 12–16 line 360°
 * Cue 6    37.306 - 44.965  (f 1119 - 1349) : Langkah 3/4 — Persilangan garis siku 90° plafon & keramik
 * Cue 7    44.965 - 52.772  (f 1349 - 1583) : Langkah 4/4 — Alarm miring >3° & garis berkedip otomatis
 * Cue 8    52.772 - 58.363  (f 1583 - 1751) : Hasil — plafon, kusen, keramik lurus sempurna 2× cepat
 * Cue 9-10 58.363 - 64.820 + 1.8s (f 1751 - 2000) : Affiliate Product Showcase CTA Screen
 */
export const V45_SCENES = {
  S1_HOOK: { start: 0, end: 267 },
  S2_COMPARE: { start: 267, end: 659 },
  S3_PENDULUM: { start: 659, end: 874 },
  S4_LASER360: { start: 874, end: 1119 },
  S5_SIKU90: { start: 1119, end: 1349 },
  S6_ALARM: { start: 1349, end: 1583 },
  S7_RESULT: { start: 1583, end: VIDEO45_TOTAL_FRAMES },
} as const;

export const V45_CUES = {
  S1_CALLOUT: 76,
  S2_SOLUSI: 498,
  S3_CARD: 695,
  S4_CALLOUT: 920,
  S5_BADGE: 1175,
  S5_CALLOUT: 1195,
  S6_TILT_START: 1375,
  S6_RECOVER_START: 1500,
  S6_PILL: 1410,
  S7_TAG: 1605,
  CTA_START: 1751,
  END: VIDEO45_TOTAL_FRAMES,
} as const;

/** Tahap stepper 1..4 (aktif di Scene 3–6). */
export const V45_STEP_AT = {
  1: V45_SCENES.S3_PENDULUM.start,
  2: V45_SCENES.S4_LASER360.start,
  3: V45_SCENES.S5_SIKU90.start,
  4: V45_SCENES.S6_ALARM.start,
} as const;

export const V45_STEP_END = V45_SCENES.S7_RESULT.start;

/** Kontrak dimensi blok cutaway ruangan rumah (satuan diorama). */
export const ROOM_WORLD = {
  WIDTH: 7.6,
  DEPTH: 5.8,
  SOIL_H: 1.75,
  GRAVEL_H: 0.52,
  SLAB_H: 0.72,
  FLOOR_Y: 0.0,
  WALL_H: 2.75,
  WALL_T: 0.28,
  CEILING_Y: 2.68,
} as const;
