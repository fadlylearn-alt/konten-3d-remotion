import { VIDEO62_DURATION_FRAMES } from '../../data/video_62.subtitles';

export const VIDEO62_FPS = 30;
export const VIDEO62_TOTAL_FRAMES = VIDEO62_DURATION_FRAMES; // ceil((60.093 + 0.5) * 30) = 1818 frames

/**
 * Sinkronisasi 5 scene terhadap public/audio/video_62.srt (30fps):
 *
 * SCENE 1 — HOOK OUTDOOR PULAU BUATAN TELUK OSAKA (f 0 – 424 | 0.00s – 14.14s)
 *   Cue  1- 5 ( 0.00 -  5.32s | f    0 -  160): "Di Jepang, ada sebuah bandara internasional raksasa yang dibangun di tengah lautan,"
 *   Cue  6- 9 ( 5.52 - 11.16s | f  166 -  335): "tapi perlahan terus tenggelam ke dasar laut sejak hari pertama dibuka tahun 1994!"
 *   Cue 10-11 (11.56 - 13.92s | f  347 -  418): "Bandara Internasional Kansai di Teluk Osaka ini"
 *
 * SCENE 2 — TRUE FRONT-OPEN CUTAWAY DASAR LAUT (f 424 – 894 | 14.14s – 29.82s)
 *   Cue 12-15 (14.14 - 17.96s | f  424 -  539): "dibuat dengan menimbun pulau buatan di atas lapisan tanah lempung dasar laut"
 *   Cue 16-18 (17.96 - 21.80s | f  539 -  654): "setebal 20 meter yang super lunak seperti spons basah."
 *   Cue 19-20 (22.06 - 24.12s | f  662 -  724): "Akibat beban jutaan ton batu dan aspal,"
 *   Cue 21-25 (24.54 - 29.56s | f  736 -  887): "pulau ini sudah amblas lebih dari 11 meter, jauh melampaui hitungan awal para insinyur!"
 *
 * SCENE 3 — RISIKO PATAH TERMINAL -> ZOOM RUANG BAWAH TANAH (f 894 – 1283 | 29.82s – 42.78s)
 *   Cue 26-29 (29.82 - 34.58s | f  894 - 1037): "Lalu kenapa gedung terminalnya yang sepanjang 1,7 kilometer nggak patah jadi dua?"
 *   Cue 30-31 (34.88 - 37.04s | f 1046 - 1111): "Rahasianya ada di ruang bawah tanah."
 *   Cue 32-36 (37.28 - 42.48s | f 1118 - 1274): "Para insinyur Jepang memasang sistem dongkrak hidrolik di bawah sekitar 900 kolom penyangga gedung."
 *
 * SCENE 4 — ANIMASI DONGKRAK & SELIP PELAT BAJA (f 1283 – 1581 | 42.78s – 52.70s)
 *   Cue 37-38 (42.78 - 44.64s | f 1283 - 1339): "Setiap kali tanah turun tidak merata,"
 *   Cue 39-40 (45.08 - 47.18s | f 1352 - 1415): "teknisi langsung mendongkrak kolom yang melorot"
 *   Cue 41-42 (47.18 - 49.58s | f 1415 - 1487): "dan menyelipkan pelat baja tebal di bawahnya,"
 *   Cue 43-44 (49.94 - 52.34s | f 1498 - 1570): "agar lantai bandara tetap rata sempurna!"
 *
 * SCENE 5 — CLOSING GOLDEN HOUR ORBIT (f 1581 – 1818 | 52.70s – 60.60s)
 *   Cue 45-48 (52.70 - 56.08s | f 1581 - 1682): "Kira-kira di Indonesia cocok nggak dibangun bandara pulau buatan kayak gini?"
 *   Cue 49-51 (56.64 - 59.76s | f 1699 - 1793): "Tulis di komentar, dan follow Dikit Lagi Engineer!"
 */

export const V62_SCENES = {
  S1_HOOK: { start: 0, end: 424 },
  S2_CUTAWAY: { start: 424, end: 894 },
  S3_TERMINAL_BASEMENT: { start: 894, end: 1283 },
  S4_JACK_SHIM: { start: 1283, end: 1581 },
  S5_CLOSING: { start: 1581, end: VIDEO62_TOTAL_FRAMES },
} as const;

export const V62_CUES = {
  // Scene 1: Hook Outdoor Pulau Buatan
  S1_WHOOSH_SFX: 2,
  S1_HERO_BADGE_IN: 8,         // "KANSAI · 1994"
  S1_SINK_START: 168,          // "tapi perlahan terus tenggelam..."
  S1_SINK_END: 342,
  S1_SINK_BADGE_IN: 170,       // "AMBLAS > 11 METER"
  S1_SINK_WHOOSH_SFX: 172,
  S1_BAY_BADGE_IN: 347,        // "TELUK OSAKA · JEPANG"

  // Scene 2: True Front-Open Cutaway Dasar Laut
  S2_WHOOSH_SFX: 424,
  S2_CUTAWAY_OPEN: 424,
  S2_CUTAWAY_FULL: 478,
  S2_FILL_LABEL_IN: 470,       // "TIMBUNAN BATU & ASPAL"
  S2_CLAY_LABEL_IN: 539,       // "LEMPUNG LUNAK 20 M"
  S2_CLAY_POP_SFX: 542,
  S2_COMPRESS_START: 575,      // lempung mulai memampat seperti spons basah + titik air biru
  S2_COMPRESS_END: 855,
  S2_WATER_DROP_SFX: 605,
  S2_LOAD_BADGE_IN: 662,       // "BEBAN JUTAAN TON"
  S2_SETTLE_BADGE_IN: 736,     // "AMBLAS > 11 METER"
  S2_SETTLE_BOOM_SFX: 742,
  S2_LIMIT_LINE_IN: 775,       // garis dashed "HITUNGAN AWAL"

  // Scene 3: Terminal 1,7 KM Risiko Patah -> Zoom Ruang Bawah Tanah
  S3_WHOOSH_SFX: 894,
  S3_TERMINAL_BADGE_IN: 904,   // "TERMINAL 1,7 KM"
  S3_STRESS_START: 940,        // garis tegang merah berdenyut "nggak patah jadi dua?"
  S3_STRESS_END: 1044,
  S3_BASEMENT_ENTER: 1046,     // "Rahasianya ada di ruang bawah tanah"
  S3_BASEMENT_FULL: 1110,
  S3_BASEMENT_WHOOSH_SFX: 1048,
  S3_JACK_BADGE_IN: 1138,      // "~900 KOLOM PENYANGGA"
  S3_JACK_POP_SFX: 1142,
  S3_JACK_SUB_IN: 1192,        // "SISTEM DONGKRAK HIDROLIK"

  // Scene 4: Close-Up Animasi Dongkrak & Selip Pelat Baja
  S4_WHOOSH_SFX: 1283,
  S4_ZOOM_START: 1283,
  S4_ZOOM_END: 1338,
  S4_DROP_START: 1290,         // kolom hero turun tidak merata (kuning/merah)
  S4_DROP_END: 1344,
  S4_DROP_BADGE_IN: 1295,      // "TURUN TIDAK MERATA"
  S4_LIFT_START: 1352,         // dongkrak hidrolik memanjang mengangkat kolom
  S4_LIFT_END: 1412,
  S4_LIFT_BADGE_IN: 1354,      // "DONGKRAK HIDROLIK"
  S4_LIFT_POP_SFX: 1356,
  S4_SHIM_START: 1420,         // pelat baja tebal meluncur masuk ke celah bawah
  S4_SHIM_END: 1478,
  S4_SHIM_BADGE_IN: 1422,      // "PELAT BAJA TEBAL"
  S4_SHIM_IMPACT_SFX: 1476,    // bunyi duduk mekanis pelat baja
  S4_RETRACT_START: 1480,      // dongkrak kembali turun, kolom bertumpu mantap di pelat baja
  S4_RETRACT_END: 1516,
  S4_LASER_START: 1498,        // garis level laser hijau memanjang lurus
  S4_LEVEL_BADGE_IN: 1502,     // "LANTAI RATA SEMPURNA"
  S4_LEVEL_POP_SFX: 1504,

  // Scene 5: Closing Golden Hour Orbit + Take Off
  S5_WHOOSH_SFX: 1581,
  S5_EXIT_END: 1645,
  S5_GOLDEN_START: 1586,
  S5_GOLDEN_END: 1710,
  S5_PLANE_TAKEOFF_START: 1588,
  S5_PLANE_TAKEOFF_END: 1810,
  S5_QUESTION_BADGE_IN: 1592,  // "COCOK DI INDONESIA?"
  S5_CTA_POP: 1700,            // "Tulis di komentar, dan follow Dikit Lagi Engineer!"
  S5_CTA_POP_SFX: 1702,
} as const;
