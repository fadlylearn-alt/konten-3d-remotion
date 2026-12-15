import { VIDEO33_DURATION_FRAMES } from '../../data/video_33.subtitles';

export const VIDEO33_FPS = 30;
export const VIDEO33_TOTAL_FRAMES = VIDEO33_DURATION_FRAMES; // 1509

/* Batas 7 scene eksak mengikuti public/audio/video_33.srt (30fps):
 * Cue 1     0.100 -  5.302 : Hook terowongan di dasar laut
 * Cue 2-3   5.252 - 16.104 : Split-screen bor dangkal vs tabung tenggelam
 * Cue 4    16.104 - 21.965 : Langkah 1 kapal keruk gali parit & lapis kerikil
 * Cue 5    21.965 - 27.829 : Langkah 2 segmen beton ditarik mengapung
 * Cue 6    27.829 - 34.022 : Langkah 3 tangki pemberat diisi air & tenggelam presisi
 * Cue 7    34.022 - 40.886 : Langkah 4 air sambungan disedot, segel karet dikunci
 * Cue 8-9  40.886 - 48.752 + 1.5s : Hasil akhir & End CTA bersih
 */
export const V33_SCENES = {
  S1_HOOK: { start: 0, end: 159 },
  S2_COMPARE: { start: 159, end: 483 },
  S3_TRENCH: { start: 483, end: 659 },
  S4_FLOAT: { start: 659, end: 835 },
  S5_SINK: { start: 835, end: 1021 },
  S6_GINA_LOCK: { start: 1021, end: 1227 },
  S7_RESULT: { start: 1227, end: VIDEO33_TOTAL_FRAMES },
} as const;

export const V33_CUES = {
  S1_DIVE: 42,             // kamera menukik ke terowongan bercahaya di dasar laut
  S1_CALLOUT: 64,          // IMMERSED TUBE TUNNEL
  S2_LEAK_START: 185,      // terowongan bor dangkal retak & bocor
  S2_RAWAN_BOCOR: 226,     // RAWAN BOCOR!
  S2_TUBE_FOCUS: 332,      // 11.068s TABUNG TENGGELAM + 4 TAHAP PRESISI
  S3_DREDGE_PASS: 495,     // kapal keruk menggali parit
  S3_GRAVEL_BED: 572,      // 19.06s melapisinya dengan kerikil
  S3_CALLOUT: 585,         // PARIT & PONDASI KERIKIL
  S4_TOW_IN: 668,          // segmen beton tertutup mengapung ditarik kapal
  S4_DATA_CARD: 725,       // SEKAT KEDAP UDARA / Beton 50.000 ton
  S5_BALLAST_FILL: 845,    // air mengisi tangki ballast
  S5_LOWER_DOWN: 878,      // segmen diturunkan presisi ke parit kerikil
  S5_CALLOUT: 915,         // TANGKI BALLAST
  S6_VACUUM_DRAIN: 1035,   // air antara sambungan disedot habis
  S6_PRESSURE_SNAP: 1110,  // tekanan air laut mengunci segel karet
  S6_PUNCH: 1152,          // KEDAP AIR 100%!
  S7_BACKFILL: 1236,       // batu pelindung menimbun terowongan & mobil melaju
  S7_PILL: 1280,           // KEDAP AIR DITINDIH JUTAAN TON SAMUDRA
  CTA_START: 1382,         // 46.056s sembunyikan karaoke subtitle + End CTA bersih
  END: VIDEO33_TOTAL_FRAMES,
} as const;

export const V33_STEP_AT = {
  1: V33_SCENES.S3_TRENCH.start,
  2: V33_SCENES.S4_FLOAT.start,
  3: V33_SCENES.S5_SINK.start,
  4: V33_SCENES.S6_GINA_LOCK.start,
} as const;

export const V33_STEP_END = V33_SCENES.S7_RESULT.start;

/* Kontrak Geometri Samudra & Terowongan Bawah Laut */
export const SEA = {
  X_MIN: -12.0,
  X_MAX: 12.0,
  Z_BACK: -8.0,
  Z_CUT: 2.0,
  SURFACE_Y: 3.8,       // permukaan air laut
  SEABED_TOP_Y: -2.0,   // permukaan dasar laut berlumpur
  TRENCH_FLOOR_Y: -4.1, // dasar parit galian
  SEABED_BOTTOM_Y: -10.8, // dasar potongan dalam agar mengisi frame bawah penuh
  SEG_LEN: 5.4,
  SEG_H: 1.85,
  SEG_D: 2.5,
} as const;
