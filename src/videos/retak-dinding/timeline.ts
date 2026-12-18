import { VIDEO41_DURATION_FRAMES } from '../../data/video_41.subtitles';

export const VIDEO41_FPS = 30;
export const VIDEO41_TOTAL_FRAMES = VIDEO41_DURATION_FRAMES; // 1860

/* Batas scene sinkron dengan public/audio/video_41.srt (30fps):
 * Cue 1-2   0.100 -  8.047  (f    0 -  241) : Hook — Tembok muncul garis retak (retak rambut vs retak diagonal)
 * Cue 3-4   8.047 - 18.445  (f  241 -  553) : Split-screen — Retak Plesteran vs Retak Struktur + 4 langkah
 * Cue 5    18.445 - 25.659  (f  553 -  770) : Langkah 1/4 — Retak rambut tipis (< 1 mm) hanya di plesteran
 * Cue 6    25.659 - 34.931  (f  770 - 1048) : Langkah 2/4 — Retak miring 45° (> 2 mm) tembus dua sisi & penurunan pondasi
 * Cue 7    34.931 - 41.886  (f 1048 - 1257) : Langkah 3/4 — Peringatan: retak struktur dilarang asal tutup dempul
 * Cue 8    41.886 - 49.965  (f 1257 - 1499) : Langkah 4/4 — Bersihkan celah, oles krim dempul instan & ratakan pakai kapi
 * Cue 9    49.965 - 54.581  (f 1499 - 1637) : Hasil akhir — Retak tertutup rapi, air hujan memantul tanpa merembes
 * Cue 10-11 54.581 - 60.138 + 1.8s (f 1637 - 1860) : Affiliate Product Showcase CTA Screen
 */
export const V41_SCENES = {
  S1_HOOK: { start: 0, end: 241 },
  S2_COMPARE: { start: 241, end: 553 },
  S3_RETAK_TIPIS: { start: 553, end: 770 },
  S4_BAHAYA: { start: 770, end: 1048 },
  S5_CEK_LEBAR: { start: 1048, end: 1257 },
  S6_TAMBAL: { start: 1257, end: 1499 },
  S7_RESULT: { start: 1499, end: VIDEO41_TOTAL_FRAMES },
} as const;

export const V41_CUES = {
  // Scene 1
  S1_CRACKS_APPEAR: 18,
  S1_CALLOUT: 82,

  // Scene 2
  S2_TOP_SAFE: 285,
  S2_BOT_DANGER: 365,
  S2_FOUR_STEPS: 432,

  // Scene 3 (Langkah 1: Retak Tipis < 1 mm)
  S3_EVAP: 575,
  S3_DATACARD: 620,

  // Scene 4 (Langkah 2: Bahaya Retak 45° > 2 mm)
  S4_SETTLE: 792,
  S4_ANGLE_ARC: 855,
  S4_CALLOUT: 895,

  // Scene 5 (Langkah 3: Cek Lebar / Jangan Asal Tutup Dempul)
  S5_FALSE_PATCH: 1070,
  S5_RESPLIT: 1125,
  S5_DATACARD: 1140,

  // Scene 6 (Langkah 4: Tambal dengan Krim Dempul + Kapi)
  S6_DUST_CLEAN: 1272,
  S6_TUBE_APPLY: 1320,
  S6_KAPI_SMOOTH: 1405,
  S6_CALLOUT: 1355,

  // Scene 7 (Hasil + End Affiliate CTA)
  S7_RAIN_START: 1506,
  S7_CLEAN_PILL: 1532,
  CTA_START: 1637,
  END: VIDEO41_TOTAL_FRAMES,
} as const;

/** Tahap stepper 1..4 (aktif di Scene 3–6). */
export const V41_STEP_AT = {
  1: V41_SCENES.S3_RETAK_TIPIS.start,
  2: V41_SCENES.S4_BAHAYA.start,
  3: V41_SCENES.S5_CEK_LEBAR.start,
  4: V41_SCENES.S6_TAMBAL.start,
} as const;

export const V41_STEP_END = V41_SCENES.S7_RESULT.start;

/**
 * Kontrak Geometri Dunia Dinding Cutaway Teknik Sipil (satuan meter skala diorama):
 * - Lebar X: -3.8 .. +3.8 (total 7.6)
 * - Kedalaman Z: -1.35 (belakang) .. +0.35 (depan cutaway)
 * - Tinggi Y:
 *   - Lapisan tanah dasar mendalam: -4.2 .. -1.45 (mengisi penuh frame bawah!)
 *   - Balok pondasi sloof beton bertulang: -1.45 .. -0.35
 *   - Badan dinding bata merah + kolom praktis sudut: -0.35 .. +3.45
 *   - Balok ring atas (ring balk): +3.45 .. +3.95
 *   - Lapisan cutaway berundak pada Z+ (muka depan) memperlihatkan:
 *     Cat putih pudar -> Acian halus -> Plesteran semen abu kasar -> Pasangan bata merah & spesi -> Kolom praktis beton bertulang
 */
export const WALL_WORLD = {
  X_MIN: -3.8,
  X_MAX: 3.8,
  SOIL_BOTTOM_Y: -4.2,
  SLOOF_BOTTOM_Y: -1.45,
  SLOOF_TOP_Y: -0.35,
  WALL_TOP_Y: 3.45,
  RING_TOP_Y: 3.92,
  COL_RIGHT_X: 3.25,
  COL_LEFT_X: -3.25,
} as const;
