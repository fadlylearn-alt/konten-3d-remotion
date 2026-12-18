import { VIDEO43_DURATION_FRAMES } from '../../data/video_43.subtitles';

export const VIDEO43_FPS = 30;
export const VIDEO43_TOTAL_FRAMES = VIDEO43_DURATION_FRAMES; // 1854 (60.0s + 1.8s buffer)

/* Batas scene sinkron dengan public/audio/video_43.srt (30fps):
 * Cue 1-2   0.100 -  8.788  (f    0 -  264) : Hook — paku polos melorot & tembok gompal
 * Cue 3-4   8.788 - 20.070  (f  264 -  602) : Split-screen — PAKU POLOS vs FISCHER + SEKRUP
 * Cue 5    20.070 - 26.874  (f  602 -  806) : Langkah 1/4 — pori mikro bata ringan AAC
 * Cue 6    26.874 - 34.999  (f  806 - 1050) : Langkah 2/4 — paku polos dihantam, pori remuk, paku lepas
 * Cue 7    34.999 - 42.045  (f 1050 - 1261) : Langkah 3/4 — bor presisi + selongsong Fischer masuk rata
 * Cue 8    42.045 - 49.772  (f 1261 - 1493) : Langkah 4/4 — sekrup baja mekarkan 4 sayap fischer (terkunci)
 * Cue 9    49.772 - 54.465  (f 1493 - 1634) : Hasil — rak dinding terpasang kokoh di Hebel
 * Cue 10-11 54.465 - 59.968 + 1.8s (f 1634 - 1854) : Affiliate Product Showcase CTA Screen
 */
export const V43_SCENES = {
  S1_HOOK: { start: 0, end: 264 },
  S2_COMPARE: { start: 264, end: 602 },
  S3_PORI: { start: 602, end: 806 },
  S4_LONGGAR: { start: 806, end: 1050 },
  S5_FISCHER: { start: 1050, end: 1261 },
  S6_KUNCI: { start: 1261, end: 1493 },
  S7_RESULT: { start: 1493, end: VIDEO43_TOTAL_FRAMES },
} as const;

export const V43_CUES = {
  S1_CALLOUT: 70,
  S2_SOLUSI: 486,
  S3_CARD: 632,
  S4_PILL: 952,
  S5_CALLOUT: 1090,
  S6_PILL: 1390,
  S7_TAG: 1510,
  CTA_START: 1634,
  END: VIDEO43_TOTAL_FRAMES,
} as const;

/** Tahap stepper 1..4 (aktif di Scene 3–6). */
export const V43_STEP_AT = {
  1: V43_SCENES.S3_PORI.start,
  2: V43_SCENES.S4_LONGGAR.start,
  3: V43_SCENES.S5_FISCHER.start,
  4: V43_SCENES.S6_KUNCI.start,
} as const;

export const V43_STEP_END = V43_SCENES.S7_RESULT.start;

/** Kontrak geometri blok cutaway Hebel (satuan diorama). */
export const HEBEL_WORLD = {
  BLOCK_CENTER_Y: 1.55,
  BLOCK_W: 4.6,
  BLOCK_H: 3.0,
  FRONT_Z: 0.34,
  ANCHOR_X: 1.0,
} as const;
