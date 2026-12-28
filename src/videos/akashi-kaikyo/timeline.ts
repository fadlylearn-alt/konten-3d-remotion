import { VIDEO65_DURATION_FRAMES } from '../../data/video_65.subtitles';

export const VIDEO65_FPS = 30;
export const VIDEO65_TOTAL_FRAMES = VIDEO65_DURATION_FRAMES; // ceil((63.483 + 0.5) * 30) = 1920 frames

/**
 * Sinkronisasi 5 scene utama terhadap public/audio/video_65.srt (30fps):
 *
 * SCENE 1 — HOOK: KONSTRUKSI DI ATAS SELAT AKASHI (f 0 – 350 | 0.00s – 11.68s)
 *   Cue  1- 4 ( 0.00 -  5.90s | f    0 -  177): "Tahun 1995, di tengah pembangunan jembatan gantung terpanjang di dunia di Jepang,"
 *   Cue  5- 9 ( 6.16 - 11.50s | f  185 -  345): "gempa besar Kobe bermagnitudo 6,9 tiba-tiba menghantam tepat di bawah selat!"
 *
 * SCENE 2 — TRUE FRONT-OPEN CUTAWAY: PATAHAN SESAR DASAR LAUT (f 350 – 815 | 11.68s – 27.16s)
 *   Cue 10-16 (11.68 - 20.22s | f  350 -  607): "Patahan bumi langsung menggeser dasar laut dan menarik salah satu menara baja raksasa setinggi 283 meter menjauh hampir 1 meter penuh!"
 *   Cue 17-22 (20.60 - 27.16s | f  618 -  815): "Secara hitungan biasa, pergeseran 1 meter pada bentang hampir 2 kilometer seharusnya langsung merobohkan struktur jembatan."
 *
 * SCENE 3 — KETAHANAN MENARA BAJA & PEREDAM INTERNAL (f 815 – 1234 | 27.16s – 41.14s)
 *   Cue 23-25 (27.16 - 31.54s | f  815 -  946): "Tapi Jembatan Akashi Kaikyo tetap berdiri tegak! Rahasianya,"
 *   Cue 26-29 (31.86 - 36.92s | f  956 - 1108): "menara bajanya dirancang super lentur dari baja berkekuatan tinggi dengan peredam getaran internal,"
 *   Cue 30-32 (37.24 - 40.88s | f 1117 - 1226): "serta fondasi beton raksasa yang mencengkeram kuat dasar laut."
 *
 * SCENE 4 — REVISI BENTANG 1.990 M -> 1.991 M (f 1234 – 1667 | 41.14s – 55.58s)
 *   Cue 33-37 (41.14 - 47.44s | f 1234 - 1423): "Karena saat itu rangka dek jalannya belum terpasang, para insinyur Jepang tinggal menghitung ulang struktur kabelnya,"
 *   Cue 38-40 (47.78 - 55.58s | f 1433 - 1667): "lalu memanjangkan desain bentang tengah jembatan dari 1.990 meter menjadi 1.991 meter!"
 *
 * SCENE 5 — CLOSING GOLDEN HOUR SELAT AKASHI (f 1667 – 1920 | 55.58s – 64.00s)
 *   Cue 41-44 (55.58 - 60.30s | f 1667 - 1809): "Kebayang nggak pusingnya revisi gambar kerja proyek sebesar itu dalam hitungan minggu?"
 *   Cue 45-47 (60.56 - 63.40s | f 1817 - 1902): "Tulis di komentar, dan follow Dikit Lagi Engineer!"
 */

export const V65_SCENES = {
  S1_HOOK: { start: 0, end: 350 },
  S2_CUTAWAY_FAULT: { start: 350, end: 815 },
  S3_TOWER_TMD: { start: 815, end: 1234 },
  S4_DECK_REVISION: { start: 1234, end: 1667 },
  S5_CLOSING: { start: 1667, end: VIDEO65_TOTAL_FRAMES },
} as const;

export const V65_CUES = {
  // Scene 1: Hook Konstruksi di Atas Selat & Gempa Kobe
  S1_WHOOSH_SFX: 2,
  S1_TITLE_BADGE_IN: 8,         // "AKASHI KAIKYO · 1995"
  S1_QUAKE_START: 182,          // langit menggelap dramatis + gelombang seismik merah
  S1_QUAKE_BADGE_IN: 186,       // "GEMPA KOBE 1995 · M 6,9"
  S1_QUAKE_CRACK_SFX: 188,
  S1_QUAKE_IMPACT_1: 215,
  S1_QUAKE_IMPACT_2: 278,

  // Scene 2: True Front-Open Cutaway — Patahan Sesar Dasar Laut
  S2_WHOOSH_SFX: 350,
  S2_CUTAWAY_OPEN_START: 350,
  S2_CUTAWAY_OPEN_END: 396,
  S2_FAULT_GLOW_START: 372,     // garis retakan patahan tektonik menyala merah
  S2_FAULT_CRACK_SFX: 378,
  S2_SLIDE_START: 405,          // lempeng selatan + caisson + menara bergeser menjauh
  S2_SLIDE_END: 548,
  S2_SHIFT_IMPACT_SFX: 505,
  S2_TOWER_BADGE_IN: 455,       // "MENARA 283 M"
  S2_SHIFT_BADGE_IN: 530,       // "BERGESER +1 METER!"
  S2_SHIFT_POP_SFX: 532,
  S2_SPAN_RISK_BADGE_IN: 640,   // "BENTANG ~2 KM · +1 M"

  // Scene 3: Ketahanan Menara Baja & Peredam Getaran Internal (TMD)
  S3_WHOOSH_SFX: 815,
  S3_STANDING_BADGE_IN: 826,    // "TETAP BERDIRI TEGAK!"
  S3_TMD_OPEN_START: 942,       // cutaway batang menara membuka peredam getaran internal
  S3_TMD_OPEN_END: 990,
  S3_TMD_POP_SFX: 954,
  S3_TMD_BADGE_IN: 956,         // "BAJA LENTUR + PEREDAM"
  S3_GREEN_STABLE_START: 1030,  // struktur berubah hijau stabil
  S3_GREEN_STABLE_END: 1105,
  S3_STABLE_POP_SFX: 1068,
  S3_CAISSON_BADGE_IN: 1122,    // "FONDASI CAISSON BETON"

  // Scene 4: Revisi Bentang 1.990 M -> 1.991 M
  S4_WHOOSH_SFX: 1234,
  S4_CUTAWAY_CLOSE_START: 1234,
  S4_CUTAWAY_CLOSE_END: 1286,
  S4_HANGERS_IN_START: 1295,    // kabel penggantung vertikal turun dari kabel utama
  S4_HANGERS_IN_END: 1385,
  S4_CABLE_BADGE_IN: 1345,      // "HITUNG ULANG KABEL"
  S4_DECK_IN_START: 1410,       // segmen dek rangka baja meluncur naik dari kedua menara
  S4_DECK_IN_END: 1555,
  S4_CLOSURE_DROP_START: 1550,  // segmen penyambung tengah berpendar biru-emas (+1 M)
  S4_CLOSURE_DROP_END: 1618,
  S4_CLOSURE_POP_SFX: 1590,
  S4_REVISION_BADGE_IN: 1495,   // "1.990 M → 1.991 M (+1 M)"
  S4_DECK_PULSE_1: 1440,
  S4_DECK_PULSE_2: 1495,
  S4_DECK_PULSE_3: 1545,

  // Scene 5: Closing Golden Hour Selat Akashi
  S5_WHOOSH_SFX: 1667,
  S5_GOLD_SKY_START: 1630,
  S5_GOLD_SKY_END: 1755,
  S5_QUESTION_BADGE_IN: 1682,   // "REVISI PROYEK RAKSASA?"
  S5_CTA_POP: 1818,             // "FOLLOW DIKIT LAGI ENGINEER! 👇"
  S5_CTA_POP_SFX: 1820,
} as const;
