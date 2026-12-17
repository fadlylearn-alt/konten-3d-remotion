import { VIDEO40_DURATION_FRAMES } from '../../data/video_40.subtitles';

export const VIDEO40_FPS = 30;
export const VIDEO40_TOTAL_FRAMES = VIDEO40_DURATION_FRAMES; // 1935

/* Batas scene sinkron dengan public/audio/video_40.srt (30fps):
 * Cue 1-2   0.100 -  8.072  (f   3 -  242) : Hook air menggenang di sudut kamar mandi
 * Cue 3-4   8.072 - 19.479  (f 242 -  584) : Split-screen Datar 0° vs Slope 1–2% + 4 langkah
 * Cue 5    19.479 - 27.420  (f 584 -  823) : Langkah 1/4 — Lantai datar 0° & cekungan
 * Cue 6    27.420 - 34.420  (f 823 - 1033) : Langkah 2/4 — Nat lembap, lumut & rembesan ruang sebelah
 * Cue 7    34.420 - 44.011  (f1033 - 1320) : Langkah 3/4 — Standar slope 1–2% (1–2 cm per 1 m)
 * Cue 8    44.011 - 51.386  (f1320 - 1542) : Langkah 4/4 — Cek presisi pakai Waterpass Magnet Aluminium
 * Cue 9    51.386 - 56.715  (f1542 - 1701) : Hasil akhir — air tuntas mengalir, kamar mandi kering bersih
 * Cue 10-11 56.715 - 62.649 + 1.8s (f1701 - 1935) : Affiliate Product Showcase CTA Screen
 */
export const V40_SCENES = {
  S1_HOOK: { start: 0, end: 242 },
  S2_COMPARE: { start: 242, end: 584 },
  S3_CEKUNGAN: { start: 584, end: 823 },
  S4_LUMUT: { start: 823, end: 1033 },
  S5_SLOPE: { start: 1033, end: 1320 },
  S6_WATERPASS: { start: 1320, end: 1542 },
  S7_RESULT: { start: 1542, end: VIDEO40_TOTAL_FRAMES },
} as const;

export const V40_CUES = {
  // Scene 1
  S1_POUR: 14,
  S1_POOL: 68,
  S1_CALLOUT: 98,

  // Scene 2
  S2_FLAT_STUCK: 300,
  S2_SLOPE_SIDE: 456,
  S2_FOUR_STEPS: 515,

  // Scene 3 (Langkah 1: Cekungan)
  S3_REF_LINE: 610,
  S3_BOWL_POOL: 670,
  S3_DATACARD: 695,

  // Scene 4 (Langkah 2: Lumut & Rembes)
  S4_MOSS_GROW: 855,
  S4_SEEP_DOWN: 905,
  S4_DAMP_STAIN: 955,
  S4_PUNCH: 940,

  // Scene 5 (Langkah 3: Slope 1-2%)
  S5_TRIANGLE: 1070,
  S5_CALLOUT: 1110,
  S5_FLOW_ONE_WAY: 1165,

  // Scene 6 (Langkah 4: Waterpass Magnet Aluminium)
  S6_SCREED_LEVEL: 1335,
  S6_LEVEL_DROP: 1375,
  S6_VIAL_ZOOM: 1430,
  S6_CALLOUT: 1410,

  // Scene 7 (Hasil + End Affiliate CTA)
  S7_FLUSH: 1552,
  S7_CLEAN_PILL: 1580,
  CTA_START: 1701,
  END: VIDEO40_TOTAL_FRAMES,
} as const;

/** Tahap stepper 1..4 (aktif di Scene 3–6). */
export const V40_STEP_AT = {
  1: V40_SCENES.S3_CEKUNGAN.start,
  2: V40_SCENES.S4_LUMUT.start,
  3: V40_SCENES.S5_SLOPE.start,
  4: V40_SCENES.S6_WATERPASS.start,
} as const;

export const V40_STEP_END = V40_SCENES.S7_RESULT.start;

/**
 * Kontrak Geometri Dunia Kamar Mandi Cutaway (satuan meter skala diorama):
 * - Lebar X: -4.2 .. +4.2 (total 8.4)
 * - Kedalaman Z: -4.6 (belakang) .. 0.0 (bidang potong cutaway depan)
 * - Tinggi Y:
 *   - Blok bawah sub-slab / chasing pipa: -3.2 .. -1.45
 *   - Pelat lantai beton bertulang: -1.45 .. -0.25
 *   - Lapisan screed semen kemiringan: -0.25 .. +0.10 (kemiringan menuju drain di kanan)
 *   - Ubin keramik lantai: di atas screed (+0.10 .. +0.20)
 *   - Floor drain stainless: di kanan-depan (x = 2.65, z = -1.65)
 *   - Dinding keramik belakang (z = -4.6) & kiri (x = -4.2), plus ruang sebelah di luar x < -4.2 / kanan-belakang
 */
export const BATH_WORLD = {
  X_MIN: -4.2,
  X_MAX: 4.2,
  Z_BACK: -4.6,
  Z_CUT: 0.0,
  SUB_BOTTOM_Y: -3.2,
  SLAB_BOTTOM_Y: -1.45,
  SLAB_TOP_Y: -0.25,
  SCREED_BASE_Y: 0.08,
  DRAIN_X: 2.55,
  DRAIN_Z: -1.75,
  WALL_TOP_Y: 3.1,
} as const;
