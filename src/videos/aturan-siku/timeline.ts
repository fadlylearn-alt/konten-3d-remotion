import { VIDEO44_DURATION_FRAMES } from '../../data/video_44.subtitles';

export const VIDEO44_FPS = 30;
export const VIDEO44_TOTAL_FRAMES = VIDEO44_DURATION_FRAMES; // 2063 (66.96s + 1.8s buffer)

/* Batas scene sinkron dengan public/audio/video_44.srt (30fps):
 * Cue 1-2   0.100 -  8.561  (f    0 -  257) : Hook — nat awal rapi, ke ujung menceng tajam
 * Cue 3-4   8.561 - 20.229  (f  257 -  607) : Split-screen — KIRA-KIRA MATA vs KUNCI SIKU 90°
 * Cue 5    20.229 - 27.238  (f  607 -  817) : Langkah 1/4 — meleset 2° di awal -> ±21 cm di ujung
 * Cue 6    27.238 - 38.613  (f  817 - 1158) : Langkah 2/4 — aturan Pythagoras 3-4-5 pasti 90°
 * Cue 7    38.613 - 48.420  (f 1158 - 1453) : Langkah 3/4 — kunci tiap sudut dengan penggaris siku aluminium
 * Cue 8    48.420 - 55.852  (f 1453 - 1676) : Langkah 4/4 — barisan keramik sejajar rapi tanpa potongan segitiga
 * Cue 9    55.852 - 61.149  (f 1676 - 1834) : Hasil — ruangan mewah, presisi, hemat bahan
 * Cue 10-11 61.149 - 66.922 + 1.8s (f 1834 - 2063) : Affiliate Product Showcase CTA Screen
 */
export const V44_SCENES = {
  S1_HOOK: { start: 0, end: 257 },
  S2_COMPARE: { start: 257, end: 607 },
  S3_MIRING: { start: 607, end: 817 },
  S4_PYTHAGORAS: { start: 817, end: 1158 },
  S5_SIKU: { start: 1158, end: 1453 },
  S6_PRESISI: { start: 1453, end: 1676 },
  S7_RESULT: { start: 1676, end: VIDEO44_TOTAL_FRAMES },
} as const;

export const V44_CUES = {
  S1_CALLOUT: 82,
  S2_SOLUSI: 467,
  S3_CARD: 642,
  S4_LOCK: 1020,
  S4_CALLOUT: 880,
  S5_CALLOUT: 1215,
  S6_PILL: 1580,
  S7_TAG: 1694,
  CTA_START: 1834,
  END: VIDEO44_TOTAL_FRAMES,
} as const;

/** Tahap stepper 1..4 (aktif di Scene 3–6). */
export const V44_STEP_AT = {
  1: V44_SCENES.S3_MIRING.start,
  2: V44_SCENES.S4_PYTHAGORAS.start,
  3: V44_SCENES.S5_SIKU.start,
  4: V44_SCENES.S6_PRESISI.start,
} as const;

export const V44_STEP_END = V44_SCENES.S7_RESULT.start;

/** Kontrak dimensi blok cutaway ruangan lantai keramik (satuan diorama). */
export const ROOM_WORLD = {
  WIDTH: 7.4,
  DEPTH: 5.8,
  SOIL_H: 1.55,
  GRAVEL_H: 0.48,
  SLAB_H: 0.72,
  FLOOR_Y: 0.0,
  WALL_H: 2.35,
  WALL_T: 0.28,
} as const;
