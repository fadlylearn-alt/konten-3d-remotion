import { VIDEO67_DURATION_FRAMES } from '../../data/video_67.subtitles';

export const VIDEO67_FPS = 30;
export const VIDEO67_TOTAL_FRAMES = VIDEO67_DURATION_FRAMES; // ceil((71.100 + 0.5) * 30) = 2148 frames

/**
 * Sinkronisasi 4 scene utama terhadap public/audio/video_67.srt (30fps):
 *
 * SCENE 1 — HOOK: OUTDOOR SYDNEY HARBOUR + KELENGKUNGAN ACAK (f 0 – 730 | 0.00s – 24.34s)
 *   Cue  1- 4 ( 0.00 -  4.46s | f    0 -  134): "Saat desain atap layar raksasa Sydney Opera House diumumkan tahun 1957,"
 *   Cue  5- 9 ( 5.32 - 10.74s | f  160 -  322): "para insinyur struktur langsung pusing tujuh keliling. Bentuk lengkung bebasnya sempat dianggap mustahil dibangun!"
 *   Cue 10-18 (11.08 - 20.70s | f  332 -  621): "Masalah utamanya ada di geometri. Karena setiap cangkang layar punya kelengkungan yang beda-beda, setiap cetakan betonnya harus dibuat satu per satu lalu dibuang."
 *   Cue 19-21 (21.08 - 24.00s | f  632 -  720): "Biayanya bakal meledak dan konstruksinya macet bertahun-tahun!"
 *
 * SCENE 2 — SOLUSI GEOMETRI "IRISAN SATU BOLA" (f 730 – 1258 | 24.34s – 41.94s)
 *   Cue 22-25 (24.34 - 29.82s | f  730 -  895): "Lalu sang arsitek, Jørn Utzon, mendapat ide brilian dari sebutir jeruk yang dikupas."
 *   Cue 26-31 (30.04 - 36.60s | f  901 - 1098): "Bagaimana kalau seluruh atap layar yang bentuknya beda-beda itu sebenarnya diiris dari permukaan satu bola raksasa yang sama,"
 *   Cue 32-33 (37.16 - 39.06s | f 1115 - 1172): "dengan jari-jari 75 meter?"
 *   Cue 34-35 (39.38 - 41.66s | f 1181 - 1250): "Trik geometri ini langsung mengubah segalanya!"
 *
 * SCENE 3 — TRUE FRONT-OPEN CUTAWAY: RUSUK PRACETAK & KABEL PRATEGANG (f 1258 – 1846 | 41.94s – 61.54s)
 *   Cue 36-42 (41.94 - 52.40s | f 1258 - 1572): "Karena semua lengkungan punya kelengkungan yang seragam, insinyur bisa mencetak 2.194 segmen rusuk beton pracetak hanya dari beberapa cetakan yang dipakai berulang-ulang."
 *   Cue 43-50 (52.40 - 61.54s | f 1572 - 1846): "Segmen beton itu lalu diangkat dan dijahit rapat menggunakan 350 kilometer kabel baja prategang hingga membentuk cangkang ikonik yang kokoh sampai hari ini."
 *
 * SCENE 4 — CLOSING GOLDEN HOUR SYDNEY HARBOUR (f 1846 – 2148 | 61.54s – 71.60s)
 *   Cue 51-55 (61.86 - 67.12s | f 1856 - 2014): "Menurutmu, ini lebih keren arsiteknya yang visioner atau insinyur strukturnya yang nekat mewujudkan?"
 *   Cue 56-57 (67.50 - 69.96s | f 2025 - 2099): "Tulis di komentar, dan follow Dikit Lagi Engineer!"
 */

export const V67_SCENES = {
  S1_HOOK: { start: 0, end: 730 },
  S2_SPHERE: { start: 730, end: 1258 },
  S3_CUTAWAY_RIBS: { start: 1258, end: 1846 },
  S4_CLOSING_GOLD: { start: 1846, end: VIDEO67_TOTAL_FRAMES },
} as const;

export const V67_CUES = {
  // Scene 1: Hook Outdoor Sydney Harbour + Red Warped Curves + Single-Use Molds
  S1_WHOOSH_SFX: 2,
  S1_TITLE_BADGE_IN: 10,        // "SYDNEY OPERA HOUSE · 1957"
  S1_WARP_IN_START: 220,        // garis kurva merah tak beraturan muncul
  S1_WARP_IN_END: 270,
  S1_WARP_WHOOSH_SFX: 224,
  S1_WARP_BADGE_IN: 228,        // "KELENGKUNGAN BEDA-BEDA"
  S1_MOLDS_IN_START: 455,       // cetakan beton beda-beda muncul di samping layar lalu memerah
  S1_MOLDS_IN_END: 520,
  S1_MOLDS_BADGE_IN: 486,       // "1 CETAKAN = 1 CANGKANG"
  S1_COST_BADGE_IN: 632,        // "BIAYA MELEDAK & MACET!"
  S1_COST_IMPACT_SFX: 636,

  // Scene 2: Hero Geometry — Satu Bola Raksasa R=75m & Irisan Kulit Jeruk
  S2_WHOOSH_SFX: 730,
  S2_SPHERE_IN_START: 730,      // bola raksasa semi-transparan naik di atas pelabuhan
  S2_SPHERE_IN_END: 790,
  S2_ORANGE_BADGE_IN: 750,      // "IDE JØRN UTZON · KULIT JERUK"
  S2_GRID_IN_START: 895,        // garis lintang-bujur bola menyala tegas
  S2_GRID_IN_END: 940,
  S2_SLICE_START: 990,          // potongan segitiga sferis teriris rapi keluar dari bola
  S2_SLICE_END: 1125,
  S2_SLICE_POP_1: 1005,
  S2_SLICE_POP_2: 1035,
  S2_SLICE_POP_3: 1065,
  S2_RADIUS_IN_START: 1082,     // panah radius glowing R = 75 m
  S2_RADIUS_IN_END: 1120,
  S2_RADIUS_BADGE_IN: 1072,     // "JARI-JARI 75 METER"
  S2_ASSEMBLE_START: 1110,      // potongan meluncur turun presisi membentuk atap layar!
  S2_ASSEMBLE_END: 1232,
  S2_ASSEMBLE_POP_SFX: 1218,
  S2_UNIFORM_BADGE_IN: 1182,    // "KELENGKUNGAN SERAGAM!"

  // Scene 3: True Front-Open Cutaway — 2.194 Segmen Rusuk Pracetak & 350 Km Kabel Prategang
  S3_WHOOSH_SFX: 1258,
  S3_CUTAWAY_IN_START: 1258,    // zoom & buka depan satu cangkang hero
  S3_CUTAWAY_IN_END: 1312,
  S3_RIBS_RISE_START: 1320,     // segmen rusuk beton pracetak meluncur naik membentuk lengkungan kipas
  S3_RIBS_RISE_END: 1520,
  S3_RIBS_POP_SFX: 1388,
  S3_RIBS_BADGE_IN: 1384,       // "2.194 SEGMEN PRACETAK"
  S3_CABLES_START: 1625,        // kabel baja prategang emas melesat menembus rusuk
  S3_CABLES_END: 1720,
  S3_CABLES_WHOOSH_SFX: 1628,
  S3_CABLES_BADGE_IN: 1630,     // "350 KM KABEL BAJA PRATEGANG"
  S3_LOCK_START: 1715,          // penarikan & penguncian rapat -> pendar hijau kokoh!
  S3_LOCK_END: 1785,
  S3_LOCK_IMPACT_SFX: 1756,
  S3_LOCK_BADGE_IN: 1750,       // "POST-TENSIONED LOCK"

  // Scene 4: Golden Hour Closing Sydney Harbour
  S4_SHELL_CLOSE_START: 1815,   // keramik putih berkilau menutup mulus kembali seluruh cangkang
  S4_SHELL_CLOSE_END: 1875,
  S4_WHOOSH_SFX: 1846,
  S4_GOLD_SKY_START: 1838,      // transisi pencahayaan ke Golden Hour Sydney Harbour
  S4_GOLD_SKY_END: 1965,
  S4_QUESTION_BADGE_IN: 1862,   // "ARSITEK VS INSINYUR?"
  S4_CTA_POP: 2056,             // "FOLLOW DIKIT LAGI ENGINEER! 👇"
  S4_CTA_POP_SFX: 2058,
} as const;
