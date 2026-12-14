import { VIDEO31_DURATION_FRAMES } from '../../data/video_31.subtitles';

export const VIDEO31_FPS = 30;
export const VIDEO31_TOTAL_FRAMES = VIDEO31_DURATION_FRAMES; // 1600

/* Batas 7 scene eksak mengikuti public/audio/video_31.srt (30fps):
 * Cue 1-2   0.100 -  8.663 : Hook tangga air 8 lantai & "Kok bisa?"
 * Cue 3-4   8.663 - 19.775 : Perbandingan aliran bebas vs sistem gravitasi
 * Cue 5    19.775 - 25.920 : Langkah 1 kapal masuk & gerbang V menutup
 * Cue 6    25.920 - 31.818 : Langkah 2 katup bawah tanah dibuka
 * Cue 7    31.818 - 38.477 : Langkah 3 air naik mengangkat kapal
 * Cue 8    38.477 - 43.965 : Langkah 4 gerbang depan terbuka & melaju ke puncak
 * Cue 9-10 43.965 - 51.799 + 1.5s : Hasil akhir & End CTA
 */
export const V31_SCENES = {
  S1_HOOK: { start: 0, end: 260 },
  S2_COMPARE: { start: 260, end: 593 },
  S3_GATE_CLOSE: { start: 593, end: 778 },
  S4_VALVE_FLOW: { start: 778, end: 955 },
  S5_WATER_RISE: { start: 955, end: 1154 },
  S6_ADVANCE_LOCK: { start: 1154, end: 1319 },
  S7_RESULT: { start: 1319, end: VIDEO31_TOTAL_FRAMES },
} as const;

export const V31_CUES = {
  S1_ELEVATION_LINE: 96,   // 3.2s: garis ukur 26m (8 lantai)
  S1_CALLOUT: 155,         // 5.16s: TERUSAN PANAMA / 0 Pompa · 0 Derek
  S2_SLOPE_FAIL: 275,      // kapal terseret turun di aliran bebas
  S2_MUSTAHIL: 328,        // "jelas mustahil"
  S2_GRAVITY_SWITCH: 419,  // 13.954s "Rahasianya adalah tangga air raksasa..."
  S3_SHIP_ENTER: 602,      // kapal meluncur masuk ke ruang 1
  S3_GATE_CLOSE: 678,      // gerbang V belakang menutup rapat
  S3_CALLOUT: 705,         // GERBANG BAJA V
  S4_CUTAWAY_FADE: 790,    // dinding depan tembus pandang
  S4_VALVE_OPEN: 822,      // katup saluran bawah tanah terbuka
  S4_CALLOUT: 855,         // SALURAN GRAVITASI
  S5_LIFT_START: 968,      // permukaan air ruang 1 naik ke ruang 2
  S5_DATA_CARD: 1020,      // GAYA APUNG ARCHIMEDES
  S6_FRONT_OPEN: 1164,     // gerbang B membuka
  S6_SAIL_CHAMBER2: 1192,  // kapal melaju ke ruang 2 -> naik ke danau puncak
  S6_PUNCH: 1268,          // NAIK 26 METER!
  S7_PILL: 1352,           // RATUSAN RIBU TON TERANGKAT TANPA POMPA
  CTA_START: 1469,         // 48.954s "Rekayasa air apa lagi yang mau kita bedah?"
  END: VIDEO31_TOTAL_FRAMES,
} as const;

export const V31_STEP_AT = {
  1: V31_SCENES.S3_GATE_CLOSE.start,
  2: V31_SCENES.S4_VALVE_FLOW.start,
  3: V31_SCENES.S5_WATER_RISE.start,
  4: V31_SCENES.S6_ADVANCE_LOCK.start,
} as const;

export const V31_STEP_END = V31_SCENES.S7_RESULT.start;

/* Kontrak Geometri Diorama Kanal Terusan Panama (1 unit ≈ skala diorama) */
export const CANAL = {
  X_MIN: -11.5,
  X_MAX: 13.5,
  GATE_A_X: -5.2,   // Laut <-> Ruang 1
  GATE_B_X: 0.6,    // Ruang 1 <-> Ruang 2
  GATE_C_X: 6.4,    // Ruang 2 <-> Danau Gatun
  CHAMBER1_MID_X: -2.3,
  CHAMBER2_MID_X: 3.5,
  LAKE_MID_X: 10.0,
  HALF_W: 1.6,      // lebar air kanal z: -1.6 .. +1.6
  WALL_BACK_Z: -2.7,
  WALL_FRONT_Z: 2.5,
  SEA_Y: 0.0,       // elevasi laut rendah
  MID_Y: 2.35,      // elevasi tingkat tengah
  HIGH_Y: 4.7,      // elevasi Danau Gatun (+4.7 ≈ 26 meter / 8 lantai)
  BED_LOW: -2.1,
  BED_MID: 0.25,
  BED_HIGH: 2.6,
  CULVERT_Y: -2.95, // terowongan saluran air bawah tanah
} as const;
