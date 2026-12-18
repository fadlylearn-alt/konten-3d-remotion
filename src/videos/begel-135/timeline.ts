import { VIDEO46_DURATION_FRAMES } from '../../data/video_46.subtitles';

export const VIDEO46_FPS = 30;
export const VIDEO46_TOTAL_FRAMES = VIDEO46_DURATION_FRAMES; // 1903 (61.608s + 1.8s buffer)

/* Batas scene sinkron dengan public/audio/video_46.srt (30fps):
 * Cue 1     0.100 -  8.390  (f    0 -  250) : Hook — Penampang kolom cutaway 90° (salah) vs 135° (SNI)
 * Cue 2-3   8.340 - 17.502  (f  250 -  525) : Split-screen — TEKUKAN 90° vs TEKUKAN 135°
 * Cue 4    17.502 - 24.352  (f  525 -  731) : Langkah 1/4 — Selimut beton luar retak lalu rontok saat gempa
 * Cue 5    24.352 - 33.238  (f  731 -  997) : Langkah 2/4 — Kait begel 90° terbuka & besi utama buckling
 * Cue 6    33.238 - 42.443  (f  997 - 1273) : Langkah 3/4 — Kait begel 135° mengunci inti beton (SNI 2847)
 * Cue 7    42.443 - 51.840  (f 1273 - 1555) : Langkah 4/4 — Animasi alat tekuk besi begel membentuk sudut 135°
 * Cue 8    51.840 - 56.161  (f 1555 - 1685) : Hasil — Kolom rumah kokoh tahan guncangan gempa
 * Cue 9-10 56.161 - 61.581 + 1.8s (f 1685 - 1903) : Affiliate Product Showcase CTA Screen
 */
export const V46_SCENES = {
  S1_HOOK: { start: 0, end: 250 },
  S2_COMPARE: { start: 250, end: 525 },
  S3_SELIMUT: { start: 525, end: 731 },
  S4_BEGEL90: { start: 731, end: 997 },
  S5_KUNCI135: { start: 997, end: 1273 },
  S6_ALAT_TEKUK: { start: 1273, end: 1555 },
  S7_RESULT: { start: 1555, end: VIDEO46_TOTAL_FRAMES },
} as const;

export const V46_CUES = {
  S1_BADGE_90: 32,
  S1_BADGE_135: 98,
  S1_CALLOUT: 128,
  S2_SOLUSI: 405,
  S3_CRACK: 560,
  S3_CARD: 575,
  S4_OPEN: 778,
  S4_PILL: 840,
  S5_LOCK: 1055,
  S5_CALLOUT: 1075,
  S6_BEND_START: 1320,
  S6_BEND_END: 1460,
  S6_CALLOUT: 1365,
  S7_TAG: 1575,
  CTA_START: 1685,
  END: VIDEO46_TOTAL_FRAMES,
} as const;

/** Tahap stepper 1..4 (aktif di Scene 3–6). */
export const V46_STEP_AT = {
  1: V46_SCENES.S3_SELIMUT.start,
  2: V46_SCENES.S4_BEGEL90.start,
  3: V46_SCENES.S5_KUNCI135.start,
  4: V46_SCENES.S6_ALAT_TEKUK.start,
} as const;

export const V46_STEP_END = V46_SCENES.S7_RESULT.start;

/** Dimensi blok cutaway struktur kolom & pondasi bawah (satuan diorama). */
export const COLUMN_WORLD = {
  GROUND_W: 8.6,
  GROUND_D: 6.4,
  SOIL_H: 2.35,
  GRAVEL_H: 0.55,
  FOOTING_H: 0.78,
  FLOOR_Y: 0.0,
  COL_W: 1.56,
  COL_D: 1.56,
  COL_H: 3.9,
} as const;
