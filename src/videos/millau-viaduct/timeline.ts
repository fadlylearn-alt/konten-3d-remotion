import { VIDEO71_DURATION_FRAMES } from '../../data/video_71.subtitles';

export const VIDEO71_FPS = 30;
export const VIDEO71_TOTAL_FRAMES = VIDEO71_DURATION_FRAMES; // ceil((68.499 + 0.5) * 30) = 2070 frames

/**
 * Sinkronisasi 5 scene utama terhadap public/audio/video_71.srt (30fps):
 *
 * SCENE 1 — HOOK: MENEMBUS AWAN & MENARA EIFFEL (f 0 – 478 | 0.00s – 15.92s)
 *   Cue  1- 7 ( 0.00 -  7.44s | f    0 -  223): "Di Prancis selatan ada sebuah jembatan jalan tol setinggi 343 meter yang menembus awan, lebih tinggi dari Menara Eiffel!"
 *   Cue  8-12 ( 7.80 - 15.92s | f  234 -  478): "Pertanyaannya, bagaimana cara insinyur memasang dek jembatan baja seberat 36.000 ton sepanjang 2,46 kilometer"
 *
 * SCENE 2 — MASALAH JURANG, CRANE MUSTAHIL & PERAKITAN TEBING (f 478 – 948 | 15.92s – 31.60s)
 *   Cue 13-16 (16.34 - 20.52s | f  490 -  616): "di atas jurang setinggi itu? Jelas nggak ada crane yang sanggup mengangkatnya!"
 *   Cue 17-19 (20.90 - 23.84s | f  627 -  715): "Jawabannya adalah teknik peluncuran bertahap yang bikin melongo."
 *   Cue 20-25 (24.16 - 31.40s | f  725 -  942): "Alih-alih mengangkat balok dari bawah lembah, para insinyur merakit potongan dek baja di tanah datar di kedua ujung tebing."
 *
 * SCENE 3 — CLOSE-UP HERO: PENGGESER HIDROLIK (CUTAWAY) (f 948 – 1495 | 31.60s – 49.83s)
 *   Cue 26-28 (31.68 - 34.48s | f  950 - 1034): "Lalu di atas 7 pilar beton raksasa yang sudah berdiri,"
 *   Cue 29-31 (34.82 - 38.12s | f 1045 - 1144): "dipasang perangkat penggeser hidrolik berlapis teflon super licin."
 *   Cue 32-40 (38.34 - 49.68s | f 1150 - 1490): "Bagaikan mendorong penggaris raksasa melintasi puncak gedung, seluruh badan jembatan didorong meluncur maju perlahan sejauh 60 sentimeter setiap siklusnya dari arah utara dan selatan!"
 *
 * SCENE 4 — PERTEMUAN PRESISI DI TENGAH JURANG (f 1495 – 1786 | 49.83s – 59.53s)
 *   Cue 41-44 (50.10 - 54.10s | f 1503 - 1623): "Setelah berbulan-bulan didorong menembus angin lembah, kedua ujung jembatan"
 *   Cue 45-48 (54.32 - 59.10s | f 1630 - 1773): "akhirnya bertemu tepat di tengah jurang dengan selisih ketepatan cuma hitungan milimeter."
 *
 * SCENE 5 — CLOSING: GOLDEN HOUR + BLUEPRINT ACCENT (f 1786 – 2070 | 59.53s – 69.00s)
 *   Cue 49-53 (59.56 - 64.84s | f 1787 - 1945): "Kebayang nggak tegangnya detik-detik saat dua ujung jembatan itu akhirnya nyambung di atas awan?"
 *   Cue 54-55 (65.04 - 67.54s | f 1951 - 2026): "Tulis di komentar, dan follow Dikit Lagi Engineer!"
 */

export const V71_SCENES = {
  S1_HOOK: { start: 0, end: 478 },
  S2_VALLEY_YARD: { start: 478, end: 948 },
  S3_HYDRAULIC: { start: 948, end: 1495 },
  S4_CLOSURE: { start: 1495, end: 1786 },
  S5_CLOSING: { start: 1786, end: VIDEO71_TOTAL_FRAMES },
} as const;

export const V71_CUES = {
  // Scene 1: Hook — Menembus awan & Menara Eiffel
  S1_WHOOSH_SFX: 2,
  S1_TITLE_BADGE_IN: 10,        // "MILLAU VIADUCT · 343 M"
  S1_EIFFEL_IN: 120,            // Siluet Menara Eiffel muncul di samping jembatan
  S1_EIFFEL_OUT: 468,
  S1_WEIGHT_BADGE_IN: 318,      // "36.000 TON BAJA"
  S1_WEIGHT_WHOOSH_SFX: 320,

  // Scene 2: Masalah Jurang, Crane Mustahil & Area Perakitan Tebing
  S2_WHOOSH_SFX: 478,
  S2_CRANE_IN: 505,
  S2_CRANE_CROSS_IN: 556,       // Tepat di "nggak ada crane"
  S2_CRANE_BADGE_IN: 552,       // "CRANE MUSTAHIL"
  S2_CRANE_IMPACT_SFX: 560,
  S2_METHOD_BADGE_IN: 632,      // "TEKNIK PELUNCURAN BERTAHAP"
  S2_PAN_TO_YARD_START: 700,    // Kamera geser ke tanah datar ujung tebing utara
  S2_YARD_BADGE_IN: 734,        // "PERAKITAN DI TEBING DATAR"

  // Scene 3: Hero Close-Up Hydraulic Translator (True Front-Open Cutaway)
  S3_WHOOSH_SFX: 948,
  S3_CUTAWAY_START: 1015,
  S3_CUTAWAY_END: 1072,
  S3_PIER_BADGE_IN: 958,        // "7 PILAR BETON · PUNCAK P3"
  S3_HYD_BADGE_IN: 1052,        // "PENGGESER HIDROLIK + TEFLON"
  S3_CYCLE_START: 1140,         // 3 siklus penuh lift -> push -> lower -> retract
  S3_CYCLE_END: 1490,
  S3_STROKE_BADGE_IN: 1245,     // "+60 CM / SIKLUS"
  S3_PUSH1_POP_SFX: 1190,
  S3_PUSH2_POP_SFX: 1306,
  S3_PUSH3_POP_SFX: 1422,

  // Scene 4: Pertemuan Presisi di Tengah Jurang
  S4_WHOOSH_SFX: 1495,
  S4_LAUNCH_START: 1502,        // Kedua dek utara & selatan meluncur cepat mendekat
  S4_LAUNCH_LOCK: 1656,         // Tepat di "bertemu tepat di tengah jurang"
  S4_GLOW_START: 1654,
  S4_GLOW_END: 1780,
  S4_IMPACT_SFX: 1656,
  S4_LOCK_POP_SFX: 1672,
  S4_LOCK_BADGE_IN: 1652,       // "PRESISI MILIMETER · TERSAMBUNG!"

  // Scene 5: Closing Golden Hour + Blueprint Accent
  S5_WHOOSH_SFX: 1786,
  S5_GOLDEN_START: 1786,
  S5_GOLDEN_END: 1890,
  S5_BLUEPRINT_START: 1820,
  S5_BLUEPRINT_END: 1895,
  S5_FINAL_BADGE_IN: 1804,      // "INCREMENTAL LAUNCHING METHOD"
  S5_CTA_POP: 1978,             // "FOLLOW DIKIT LAGI ENGINEER!"
  S5_CTA_POP_SFX: 1980,
} as const;
