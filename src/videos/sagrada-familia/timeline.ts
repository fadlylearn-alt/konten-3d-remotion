import { VIDEO72_DURATION_FRAMES } from '../../data/video_72.subtitles';

export const VIDEO72_FPS = 30;
export const VIDEO72_TOTAL_FRAMES = VIDEO72_DURATION_FRAMES; // ceil((87.609 + 0.5) * 30) = 2644 frames

/**
 * Sinkronisasi 5 scene utama terhadap public/audio/video_72.srt (30fps):
 *
 * SCENE 1 — HOOK: INTERIOR HUTAN KOLOM SAGRADA FAMÍLIA (f 0 – 1034 | 0.00s – 34.48s)
 *   Cue  1- 4 ( 0.00 -  3.96s | f    0 -  119): "Dibangun lebih dari 140 tahun dan baru selesai di era modern,"
 *   Cue  5-12 ( 3.96 - 13.46s | f  119 -  404): "Katedral Sagrada Família di Spanyol punya langit-langit dan kolom bercabang seperti hutan batu yang bikin software komputer zaman sekarang pun kerja keras menghitungnya!"
 *   Cue 13-20 (13.46 - 23.92s | f  404 -  718): "Anehnya, sang arsitek Antoni Gaudí merancang seluruh hitungan struktur rumit ini di akhir abad 19, jauh sebelum komputer atau kalkulator digital ditemukan!"
 *   Cue 21-24 (23.92 - 28.90s | f  718 -  867): "Bagaimana caranya ia memastikan katedral setinggi gedung pencakar langit ini nggak ambruk?"
 *   Cue 25-27 (28.90 - 34.26s | f  867 - 1028): "Rahasianya adalah eksperimen fisika paling jenius dalam sejarah arsitektur: model rantai terbalik!"
 *
 * SCENE 2 — BENGKEL KERJA GAUDÍ: MODEL RANTAI TERBALIK & KURVA KATENARIA (f 1034 – 1638 | 34.48s – 54.60s)
 *   Cue 28-31 (34.48 - 39.56s | f 1034 - 1187): "Di bengkel kerjanya, Gaudí menggantung ratusan tali dan rantai ke langit-langit."
 *   Cue 32-36 (39.80 - 45.20s | f 1194 - 1356): "Lalu menempelkan kantong-kantong pasir mini yang beratnya disesuaikan dengan skala bobot atap batu asli."
 *   Cue 37-41 (45.54 - 51.60s | f 1366 - 1548): "Secara alami, gravitasi menarik rantai membentuk lengkungan sempurna yang disebut kurva katenaria,"
 *   Cue 42-43 (51.84 - 54.36s | f 1555 - 1631): "di mana seluruh beban murni berupa gaya tarik."
 *
 * SCENE 3 — HERO FISIKA: CERMIN & BALIK 180° (TARIK -> TEKAN MURNI) (f 1638 – 2034 | 54.60s – 67.80s)
 *   Cue 44-45 (54.60 - 56.90s | f 1638 - 1707): "Lalu Gaudí cukup meletakkan cermin di bawahnya"
 *   Cue 46-47 (56.90 - 61.36s | f 1707 - 1841): "dan membalik bentuknya 180 derajat! Secara fisika,"
 *   Cue 48-52 (61.92 - 67.64s | f 1858 - 2029): "kurva gaya tarik murni yang dibalik otomatis berubah menjadi lengkungan gaya tekan murni yang super kuat."
 *
 * SCENE 4 — TRANSFORMASI RANTAI -> KOLOM BATU MIRING CUTAWAY (f 2034 – 2350 | 67.80s – 78.34s)
 *   Cue 53-57 (67.80 - 73.08s | f 2034 - 2192): "Itulah kenapa kolom-kolom batu di Sagrada Família sengaja dibuat miring mengikuti garis beban alami,"
 *   Cue 58-61 (73.42 - 77.88s | f 2203 - 2336): "sehingga mampu menopang atap raksasa tanpa butuh dinding penopang tebal di luarnya."
 *
 * SCENE 5 — CLOSING: GOLDEN HOUR INTERIOR + BLUEPRINT ACCENT (f 2350 – 2644 | 78.34s – 88.13s)
 *   Cue 62-67 (78.34 - 84.34s | f 2350 - 2530): "Menurutmu, kejeniusan insinyur zaman dulu tanpa komputer ini masih bisa disaingi nggak sama teknologi sekarang?"
 *   Cue 68-70 (84.34 - 87.42s | f 2530 - 2623): "Tulis di komentar, dan follow Dikit Lagi Engineer!"
 */

export const V72_SCENES = {
  S1_HOOK: { start: 0, end: 1034 },
  S2_WORKSHOP: { start: 1034, end: 1638 },
  S3_FLIP: { start: 1638, end: 2034 },
  S4_COLUMNS: { start: 2034, end: 2350 },
  S5_CLOSING: { start: 2350, end: VIDEO72_TOTAL_FRAMES },
} as const;

export const V72_CUES = {
  // Scene 1: Hook Interior Hutan Kolom Sagrada Família
  S1_WHOOSH_SFX: 2,
  S1_TITLE_BADGE_IN: 8,         // "SAGRADA FAMÍLIA · 140+ TAHUN"
  S1_NO_PC_BADGE_IN: 420,       // "DIRANCANG TANPA KOMPUTER"
  S1_NO_PC_WHOOSH_SFX: 422,
  S1_SECRET_BADGE_IN: 880,      // "MODEL RANTAI TERBALIK"
  S1_SECRET_POP_SFX: 990,

  // Scene 2: Bengkel Kerja Gaudí — Model Rantai Terbalik
  S2_WHOOSH_SFX: 1034,
  S2_BOARD_DROP_START: 1042,
  S2_BOARD_DROP_END: 1126,
  S2_BADGE_IN: 1052,            // "HANGING CHAIN MODEL"
  S2_SANDBAG_START: 1192,       // Kantong pasir mini terpasang ritmis
  S2_SANDBAG_END: 1335,
  S2_POP1_SFX: 1208,
  S2_POP2_SFX: 1254,
  S2_POP3_SFX: 1300,
  S2_SAG_START: 1356,           // Gravitasi menarik rantai jadi kurva katenaria penuh
  S2_SAG_END: 1478,
  S2_CATENARY_BADGE_IN: 1500,   // "KURVA KATENARIA (GAYA TARIK)"
  S2_TENSION_ARROW_START: 1510,
  S2_TENSION_ARROW_END: 1568,

  // Scene 3: Aksi Balik 180° — Tarik Murni -> Tekan Murni
  S3_WHOOSH_SFX: 1638,
  S3_MIRROR_START: 1642,        // Cermin kaca tipis muncul di bawah model rantai
  S3_MIRROR_END: 1705,
  S3_MIRROR_BADGE_IN: 1650,     // "CERMIN REFLEKSI 180°"
  S3_FLIP_START: 1712,          // Model rantai berotasi 180° tegak!
  S3_FLIP_END: 1836,
  S3_FLIP_WHOOSH_SFX: 1716,
  S3_COMP_ARROW_START: 1848,    // Panah berubah emas-hijau "GAYA TEKAN MURNI"
  S3_COMP_ARROW_END: 1910,
  S3_COMP_BADGE_IN: 1860,       // "GAYA TEKAN MURNI"
  S3_COMP_POP_SFX: 1945,

  // Scene 4: Transformasi Rantai -> Kolom Batu Miring + Cutaway
  S4_WHOOSH_SFX: 2034,
  S4_MORPH_START: 2036,
  S4_MORPH_END: 2116,
  S4_CUTAWAY_START: 2112,       // True front-open cutaway kolom kiri
  S4_CUTAWAY_END: 2178,
  S4_BADGE_IN: 2050,            // "BEBAN ALAMI = TANPA PENOPANG LUAR"
  S4_BUTTRESS_IN: 2212,         // Ghost buttress muncul sebentar lalu pudar
  S4_BUTTRESS_OUT: 2318,
  S4_POP_SFX: 2130,

  // Scene 5: Closing Golden Hour Interior + Blueprint Accent
  S5_WHOOSH_SFX: 2350,
  S5_GOLDEN_START: 2350,
  S5_GOLDEN_END: 2445,
  S5_BLUEPRINT_START: 2368,
  S5_BLUEPRINT_END: 2440,
  S5_FINAL_BADGE_IN: 2364,      // "FISIKA GRAVITASI = STRUKTUR SEMPURNA"
  S5_CTA_POP: 2562,             // "FOLLOW DIKIT LAGI ENGINEER!"
  S5_CTA_POP_SFX: 2564,
} as const;
