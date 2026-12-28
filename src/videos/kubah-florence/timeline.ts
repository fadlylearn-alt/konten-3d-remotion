import { VIDEO63_DURATION_FRAMES } from '../../data/video_63.subtitles';

export const VIDEO63_FPS = 30;
export const VIDEO63_TOTAL_FRAMES = VIDEO63_DURATION_FRAMES; // ceil((65.759 + 0.5) * 30) = 1988 frames

/**
 * Sinkronisasi 5 scene terhadap public/audio/video_63.srt (30fps):
 *
 * SCENE 1 — HOOK OUTDOOR KATEDRAL FLORENCE BOLONG (f 0 – 336 | 0.00s – 11.22s)
 *   Cue  1- 5 ( 0.00 -  6.12s | f    0 -  184): "Selama lebih dari 100 tahun, katedral raksasa di Kota Florence, Italia, dibiarkan menganga tanpa atap,"
 *   Cue  6- 9 ( 6.34 - 10.86s | f  190 -  326): "karena nggak ada satu pun arsitek yang sanggup menutup lubang selebar 45 meter!"
 *
 * SCENE 2 — MASALAH PERANCAH KAYU MUSTAHIL (f 336 – 612 | 11.22s – 20.40s)
 *   Cue 10-15 (11.22 - 20.06s | f  336 -  602): "Masalahnya sederhana tapi mematikan: nggak ada cukup pohon di seluruh Italia untuk membuat perancah kayu penyangga setinggi gedung 20 lantai."
 *
 * SCENE 3 — BRUNELLESCHI & TRUE FRONT-OPEN CUTAWAY: KUBAH GANDA & RANTAI (f 612 – 1402 | 20.40s – 46.74s)
 *   Cue 16-24 (20.40 - 31.02s | f  612 -  930): "Lalu muncul Filippo Brunelleschi, seorang tukang emas yang bahkan bukan lulusan arsitektur, dengan ide gila: membangun kubah batu bata terbesar di dunia tanpa penyangga kayu sama sekali!"
 *   Cue 25-27 (31.32 - 34.30s | f  940 - 1029): "Rahasianya ada pada tiga trik teknik sipil jenius."
 *   Cue 28-31 (34.78 - 38.98s | f 1043 - 1169): "Pertama, ia membuat kubah ganda berongga supaya bobotnya jauh lebih ringan."
 *   Cue 32-38 (39.30 - 46.24s | f 1179 - 1387): "Kedua, ia menanam rantai batu dan balok kayu melingkar di dalam dinding kubah untuk menahan gaya dorong ke luar."
 *
 * SCENE 4 — CLOSE-UP POLA BATA TULANG IKAN / HERRINGBONE (f 1402 – 1701 | 46.74s – 56.70s)
 *   Cue 39-47 (46.74 - 56.70s | f 1402 - 1701): "Dan yang paling ajaib, setiap batu bata disusun memakai pola tulang ikan yang saling mengunci sendiri, sehingga bata nggak merosot jatuh ke dalam saat dipasang melengkung di ketinggian."
 *
 * SCENE 5 — CLOSING GOLDEN HOUR FLORENCE (f 1701 – 1988 | 56.70s – 66.27s)
 *   Cue 48-52 (56.70 - 62.42s | f 1701 - 1873): "Menurutmu, kenapa ide paling gila di dunia teknik justru sering datang dari orang di luar bidangnya?"
 *   Cue 53-54 (62.68 - 64.92s | f 1880 - 1948): "Tulis di komentar, dan follow Dikit Lagi Engineer!"
 */

export const V63_SCENES = {
  S1_HOOK: { start: 0, end: 336 },
  S2_SCAFFOLD_FAIL: { start: 336, end: 612 },
  S3_CUTAWAY_DOUBLE_DOME: { start: 612, end: 1402 },
  S4_HERRINGBONE: { start: 1402, end: 1701 },
  S5_CLOSING: { start: 1701, end: VIDEO63_TOTAL_FRAMES },
} as const;

export const V63_CUES = {
  // Scene 1: Hook Outdoor Katedral Florence
  S1_WHOOSH_SFX: 2,
  S1_CITY_BADGE_IN: 8,         // "FLORENCE · ITALIA"
  S1_MEASURE_START: 196,       // garis ukur 45m menyala melintasi lubang drum
  S1_MEASURE_END: 248,
  S1_MEASURE_BADGE_IN: 198,    // "DIAMETER 45 M · 100+ TAHUN BOLONG"
  S1_MEASURE_WHOOSH_SFX: 200,

  // Scene 2: Perancah Kayu Mustahil
  S2_WHOOSH_SFX: 336,
  S2_SCAFFOLD_IN_START: 356,   // siluet kerangka kayu muncul transparan
  S2_SCAFFOLD_IN_END: 455,
  S2_HEIGHT_BADGE_IN: 472,     // "SETINGGI 20 LANTAI"
  S2_SCAFFOLD_RED_START: 505,  // memerah + silang merah
  S2_SCAFFOLD_RED_END: 565,
  S2_CROSS_POP_SFX: 518,
  S2_FAIL_BADGE_IN: 514,       // "PERANCAH KAYU MUSTAHIL"
  S2_SCAFFOLD_FADE_START: 575,
  S2_SCAFFOLD_FADE_END: 616,

  // Scene 3: Brunelleschi + True Front-Open Cutaway Kubah Ganda & Rantai Penahan
  S3_WHOOSH_SFX: 612,
  S3_CUTAWAY_OPEN: 614,        // buka potongan depan terbuka penuh
  S3_CUTAWAY_FULL: 678,
  S3_NAME_BADGE_IN: 618,       // "FILIPPO BRUNELLESCHI"
  S3_DOME_BUILD_START: 790,    // kubah ganda mulai naik lapis demi lapis tanpa penyangga
  S3_DOME_BUILD_END: 1125,
  S3_TRICK_BADGE_IN: 942,      // "3 TRIK TEKNIK JENIUS"
  S3_DOUBLE_BADGE_IN: 1043,    // "KUBAH GANDA BERONGGA"
  S3_DOUBLE_POP_SFX: 1045,
  S3_INNER_LABEL_IN: 1060,     // "KUBAH DALAM (STRUKTUR)"
  S3_OUTER_LABEL_IN: 1085,     // "KUBAH LUAR (PELINDUNG)"

  // Trik 2: Rantai Batu & Balok Kayu + Panah Hoop Tension
  S3_CHAIN_BADGE_IN: 1179,     // "RANTAI BATU & BALOK KAYU"
  S3_CHAIN_GLOW_START: 1192,
  S3_CHAIN_GLOW_END: 1275,
  S3_CHAIN_POP_SFX: 1194,
  S3_THRUST_RED_IN: 1265,      // panah merah gaya dorong keluar muncul
  S3_THRUST_SAFE_START: 1322,  // berubah hijau aman saat ditahan rantai!
  S3_THRUST_SAFE_END: 1368,
  S3_HOOP_BADGE_IN: 1300,      // "HOOP TENSION TERKENDALI"
  S3_HOOP_POP_SFX: 1326,

  // Scene 4: Close-Up Pola Bata Tulang Ikan (Herringbone)
  S4_WHOOSH_SFX: 1402,
  S4_ZOOM_START: 1402,
  S4_ZOOM_END: 1456,
  S4_BRICK_START: 1435,        // animasi bata tulang ikan tersusun naik tanpa cetakan bawah
  S4_BRICK_END: 1645,
  S4_BADGE_IN: 1445,           // "POLA TULANG IKAN / HERRINGBONE"
  S4_LOCK_BADGE_IN: 1555,      // "SALING MENGUNCI SENDIRI"
  // SFX pop ritmis saat bata mengunci baris demi baris
  S4_POP_1: 1458,
  S4_POP_2: 1495,
  S4_POP_3: 1532,
  S4_POP_4: 1570,
  S4_POP_5: 1608,

  // Scene 5: Closing Golden Hour Florence
  S5_WHOOSH_SFX: 1701,
  S5_CLOSE_START: 1701,        // tutup potongan cutaway & selesaikan kubah penuh
  S5_CLOSE_END: 1756,
  S5_LANTERN_START: 1712,      // lentera marmer puncak turun & terpasang utuh
  S5_LANTERN_END: 1775,
  S5_GOLDEN_START: 1706,
  S5_GOLDEN_END: 1835,
  S5_QUESTION_BADGE_IN: 1716,  // "IDE DARI LUAR BIDANG?"
  S5_CTA_POP: 1882,            // "Tulis di komentar, dan follow Dikit Lagi Engineer!"
  S5_CTA_POP_SFX: 1884,
} as const;
