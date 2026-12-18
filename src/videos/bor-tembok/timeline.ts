import { VIDEO42_DURATION_FRAMES } from '../../data/video_42.subtitles';

export const VIDEO42_FPS = 30;
export const VIDEO42_TOTAL_FRAMES = VIDEO42_DURATION_FRAMES; // 1919

/* Batas scene sinkron dengan public/audio/video_42.srt (30fps):
 * Cue 1-2   0.100 -  9.320  (f    0 -  280) : Hook — Dinding polos didekati bor, sapuan X-ray buka 3 jalur vital
 * Cue 3-4   9.320 - 20.854  (f  280 -  626) : Split-screen — Tebak-tebakan (bocor & korslet) vs Pindai dulu (4 langkah)
 * Cue 5    20.854 - 28.761  (f  626 -  863) : Langkah 1/4 — Kabel AC 220V vertikal lurus di atas stop kontak
 * Cue 6    28.761 - 36.102  (f  863 - 1083) : Langkah 2/4 — Pipa air bersih bertekanan di dekat kamar mandi & dapur
 * Cue 7    36.102 - 42.795  (f 1083 - 1284) : Langkah 3/4 — Kolom beton bertulang di sudut & tiap jarak 3 meter
 * Cue 8    42.795 - 51.545  (f 1284 - 1546) : Langkah 4/4 — Pemindaian presisi dengan Wall Scanner 5-in-1 (merah -> hijau)
 * Cue 9    51.545 - 56.386  (f 1546 - 1692) : Hasil akhir — Rak dinding terpasang rapi di zona aman 100%
 * Cue 10-11 56.386 - 62.136 + 1.8s (f 1692 - 1919) : Affiliate Product Showcase CTA Screen (Turntable Wall Scanner 5-in-1)
 */
export const V42_SCENES = {
  S1_HOOK: { start: 0, end: 280 },
  S2_COMPARE: { start: 280, end: 626 },
  S3_KABEL_AC: { start: 626, end: 863 },
  S4_PIPA_AIR: { start: 863, end: 1083 },
  S5_BESI_KOLOM: { start: 1083, end: 1284 },
  S6_SCANNER: { start: 1284, end: 1546 },
  S7_RESULT: { start: 1546, end: VIDEO42_TOTAL_FRAMES },
} as const;

export const V42_CUES = {
  // Scene 1
  S1_DRILL_APPROACH: 16,
  S1_XRAY_SWEEP: 108,
  S1_CALLOUT: 145,

  // Scene 2
  S2_TOP_DRILL_HIT: 325,
  S2_BOT_SCAN: 430,
  S2_FOUR_STEPS: 515,

  // Scene 3 (Langkah 1: Kabel AC 220V)
  S3_PULSE_START: 642,
  S3_DANGER_DRILL: 720,
  S3_DATACARD: 668,

  // Scene 4 (Langkah 2: Pipa Air Bertekanan)
  S4_FLOW_START: 875,
  S4_DRILL_WARN: 935,
  S4_CALLOUT: 920,

  // Scene 5 (Langkah 3: Besi Kolom Praktis 3m)
  S5_REBAR_HIGHLIGHT: 1100,
  S5_RULER_ANIM: 1135,
  S5_PUNCH: 1155,
  S5_CALLOUT: 1120,

  // Scene 6 (Langkah 4: Wall Scanner 5-in-1)
  S6_SCAN_RED: 1300,
  S6_SCAN_GREEN: 1418,
  S6_CALLOUT: 1345,

  // Scene 7 (Hasil + End Affiliate CTA)
  S7_SHELF_MOUNT: 1565,
  S7_SAFE_PILL: 1572,
  CTA_START: 1692,
  END: VIDEO42_TOTAL_FRAMES,
} as const;

/** Tahap stepper 1..4 (aktif di Scene 3–6). */
export const V42_STEP_AT = {
  1: V42_SCENES.S3_KABEL_AC.start,
  2: V42_SCENES.S4_PIPA_AIR.start,
  3: V42_SCENES.S5_BESI_KOLOM.start,
  4: V42_SCENES.S6_SCANNER.start,
} as const;

export const V42_STEP_END = V42_SCENES.S7_RESULT.start;

/**
 * Kontrak Geometri Dunia Cutaway Dinding Rumah Teknik Sipil:
 * - Lebar X: -3.8 .. +3.8 (total 7.6 m skala diorama)
 * - Zona Instalasi Terpisah Rapi:
 *   - Kolom Kiri           : X = -3.25
 *   - Jalur Kabel AC 220V  : X = -1.85 (lurus vertikal di atas stop kontak)
 *   - Zona Aman Bata       : X = -0.60 (lokasi scan hijau & pemasangan rak dinding)
 *   - Jalur Pipa Air PVC   : X = +0.75 (dekat keramik & keran kamar mandi/dapur di X = +2.15)
 *   - Kolom Kanan (Sudut)  : X = +3.15 (jarak ±3 meter antar kolom praktis)
 * - Tinggi Y:
 *   - Tanah & pondasi bawah: -4.20 .. -1.45 (mengisi penuh frame bawah)
 *   - Balok sloof beton    : -1.45 .. -0.35
 *   - Lantai keramik       : -0.35 .. -0.18
 *   - Badan dinding        : -0.18 .. +3.45
 *   - Balok ring atas      : +3.45 .. +3.90
 */
export const WALL_WORLD = {
  X_MIN: -3.8,
  X_MAX: 3.8,
  COL_LEFT_X: -3.25,
  CABLE_X: -1.85,
  SAFE_X: -0.6,
  PIPE_X: 0.75,
  FAUCET_X: 2.1,
  COL_RIGHT_X: 3.15,
  SOIL_BOTTOM_Y: -4.2,
  SLOOF_BOTTOM_Y: -1.45,
  SLOOF_TOP_Y: -0.35,
  FLOOR_TOP_Y: -0.18,
  WALL_TOP_Y: 3.45,
  RING_TOP_Y: 3.9,
} as const;
