import { VIDEO66_DURATION_FRAMES } from '../../data/video_66.subtitles';

export const VIDEO66_FPS = 30;
export const VIDEO66_TOTAL_FRAMES = VIDEO66_DURATION_FRAMES; // ceil((68.708 + 0.5) * 30) = 2077 frames

/**
 * Sinkronisasi 4 scene utama terhadap public/audio/video_66.srt (30fps):
 *
 * SCENE 1 — HOOK: OUTDOOR BENDUNGAN HOOVER + X-RAY PIPA ES (f 0 – 427 | 0.00s – 14.24s)
 *   Cue  1- 9 ( 0.00 - 10.46s | f    0 -  314): "Tahukah kamu, di dalam tubuh Bendungan Hoover di Amerika Serikat tersembunyi hampir 950 kilometer pipa baja yang dulu dialiri air es, persis kayak kulkas raksasa!"
 *   Cue 10-12 (10.72 - 13.78s | f  322 -  413): "Kenapa sebuah bendungan beton harus didinginkan pakai es?"
 *
 * SCENE 2 — MASALAH PANAS HIDRASI BETON MASIF (f 427 – 1174 | 14.24s – 39.12s)
 *   Cue 13-17 (14.24 - 19.40s | f  427 -  582): "Saat semen dicampur air untuk mengeras, terjadi reaksi kimia hidrasi yang melepaskan panas ekstrem."
 *   Cue 18-21 (19.76 - 24.34s | f  593 -  730): "Untuk membangun Bendungan Hoover, dibutuhkan lebih dari 2,5 juta meter kubik beton."
 *   Cue 22-28 (24.60 - 32.22s | f  738 -  967): "Kalau dicor sekaligus menjadi satu blok raksasa, para insinyur menghitung bagian dalamnya butuh waktu 125 tahun untuk dingin!"
 *   Cue 29-34 (32.22 - 39.12s | f  967 - 1174): "Panas yang terperangkap itu bakal membuat beton menyusut tidak merata lalu retak dan hancur sebelum bendungan dipakai."
 *
 * SCENE 3 — TRUE FRONT-OPEN CUTAWAY: BLOK KOLOM & PIPA PENDINGIN ES (f 1174 – 1664 | 39.12s – 55.48s)
 *   Cue 35-39 (39.12 - 45.10s | f 1174 - 1353): "Solusinya super jenius: bendungan dicor terpisah menjadi ratusan blok kolom saling mengunci,"
 *   Cue 40-44 (45.10 - 51.20s | f 1353 - 1536): "lalu di tiap lapisannya ditanam jaringan pipa yang dialiri air es dari pabrik pendingin raksasa."
 *   Cue 45-47 (51.20 - 55.48s | f 1536 - 1664): "Hasilnya, beton dingin tuntas cuma dalam beberapa bulan,"
 *
 * SCENE 4 — INJEKSI GROUTING & CLOSING GOLDEN HOUR (f 1664 – 2077 | 55.48s – 69.23s)
 *   Cue 47-53 (55.48 - 61.88s | f 1664 - 1856): "lalu seluruh celah pipa dan antarblok disuntik cairan semen bertekanan tinggi, hingga menyatu sekuat batu gunung!"
 *   Cue 53-57 (62.34 - 65.32s | f 1870 - 1960): "Menurutmu, proyek beton raksasa apa lagi yang paling bikin kagum di dunia?"
 *   Cue 58-60 (65.76 - 68.42s | f 1973 - 2053): "Tulis di komentar, dan follow Dikit Lagi Engineer!"
 */

export const V66_SCENES = {
  S1_HOOK: { start: 0, end: 427 },
  S2_MONO_HEAT: { start: 427, end: 1174 },
  S3_CUTAWAY_COOL: { start: 1174, end: 1664 },
  S4_GROUT_CLOSING: { start: 1664, end: VIDEO66_TOTAL_FRAMES },
} as const;

export const V66_CUES = {
  // Scene 1: Hook Outdoor Bendungan Hoover & X-Ray Pipa Es
  S1_WHOOSH_SFX: 2,
  S1_HOOK_BADGE_IN: 10,         // "HOOVER DAM · 950 KM PIPA ES"
  S1_XRAY_IN_START: 112,        // dinding beton memudar X-ray sekilas memperlihatkan pipa biru es
  S1_XRAY_IN_END: 158,
  S1_XRAY_OUT_START: 295,
  S1_XRAY_OUT_END: 342,
  S1_XRAY_WHOOSH_SFX: 114,
  S1_QUESTION_BADGE_IN: 320,    // "KENAPA PAKAI AIR ES?"

  // Scene 2: Masalah Panas Hidrasi Beton Masif
  S2_WHOOSH_SFX: 427,
  S2_MONO_IN_START: 427,
  S2_MONO_IN_END: 472,
  S2_HEAT_START: 465,
  S2_HEAT_FULL: 545,
  S2_VOLUME_BADGE_IN: 590,      // "> 2,5 JUTA M³ BETON"
  S2_HEAT_BADGE_IN: 736,        // "PANAS HIDRASI · 125 TAHUN DINGIN"
  S2_HEAT_IMPACT_SFX: 740,
  S2_CRACK_START: 970,          // retakan termal gelap menjalar dari tengah blok beton
  S2_CRACK_END: 1085,
  S2_CRACK_SFX: 978,
  S2_CRACK_IMPACT_SFX: 1035,
  S2_CRACK_BADGE_IN: 980,       // "RETAK TERMAL!"

  // Scene 3: True Front-Open Cutaway — Blok Kolom & Pipa Pendingin Es
  S3_WHOOSH_SFX: 1174,
  S3_CUTAWAY_IN_START: 1174,
  S3_CUTAWAY_IN_END: 1222,
  S3_BLOCKS_BADGE_IN: 1190,     // "BLOK KOLOM SALING MENGUNCI"
  S3_POUR_START: 1265,          // pengecoran lapis demi lapis blok kolom hero
  S3_POUR_END: 1385,
  S3_PIPE_IN_START: 1358,       // gulungan pipa baja zig-zag terpasang
  S3_PIPE_IN_END: 1412,
  S3_COOL_START: 1422,          // aliran cahaya biru es meluncur melewati pipa
  S3_COOL_END: 1560,
  S3_ICE_BADGE_IN: 1430,        // "AIR ES DINGIN"
  S3_COOL_POP_SFX: 1434,
  S3_DONE_BADGE_IN: 1538,       // "DINGIN DALAM BULANAN"
  S3_DONE_POP_SFX: 1542,

  // Scene 4: Injeksi Grouting & Closing Golden Hour Black Canyon
  S4_WHOOSH_SFX: 1664,
  S4_GROUT_START: 1664,         // celah antarblok & pipa terisi semen bertekanan tinggi
  S4_GROUT_END: 1795,
  S4_GROUT_BADGE_IN: 1678,      // "GROUTING SEMEN BERTEKANAN"
  S4_GROUT_POP_SFX: 1798,
  S4_SHELL_CLOSE_START: 1785,   // seluruh blok menyatu padat utuh jadi Bendungan Hoover
  S4_SHELL_CLOSE_END: 1855,
  S4_GOLD_SKY_START: 1805,      // transisi Golden Hour Black Canyon
  S4_GOLD_SKY_END: 1925,
  S4_QUESTION_BADGE_IN: 1872,   // "PROYEK BETON TERBESAR?"
  S4_CTA_POP: 1974,             // "FOLLOW DIKIT LAGI ENGINEER! 👇"
  S4_CTA_POP_SFX: 1976,
} as const;
