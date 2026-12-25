import { VIDEO61_DURATION_FRAMES } from '../../data/video_61.subtitles';

export const VIDEO61_FPS = 30;
export const VIDEO61_TOTAL_FRAMES = VIDEO61_DURATION_FRAMES; // ceil((59.188 + 0.5) * 30) = 1791 frames

/**
 * Sinkronisasi 5 scene terhadap public/audio/video_61.srt (30fps):
 *
 * SCENE 1 — HOOK OUTDOOR KANAL VENESIA (f 0 – 354 | 0.00s – 11.80s)
 *   Cue  1- 2 ( 0.00 -  3.22s | f    0 -   97): "Bagaimana mungkin sebuah kota penuh istana batu raksasa"
 *   Cue  3- 5 ( 3.62 -  7.00s | f  109 -  210): "seperti Venesia bisa berdiri lebih dari 1.500 tahun di"
 *   Cue  6- 7 ( 7.00 -  9.06s | f  210 -  272): "atas lautan lumpur tanpa tenggelam?"
 *   Cue  8- 9 ( 9.28 - 11.18s | f  278 -  335): "Rahasianya ternyata bukan beton modern,"
 *
 * SCENE 2 — TRUE FRONT-OPEN CUTAWAY BAWAH AIR (f 354 – 843 | 11.80s – 28.10s)
 *   Cue 10-12 (11.80 - 15.60s | f  354 -  468): "melainkan jutaan batang pohon yang ditancapkan terbalik di bawah air!"
 *   Cue 13-15 (15.86 - 18.46s | f  476 -  554): "Untuk menopang satu gereja besar di Venesia saja,"
 *   Cue 16-19 (19.00 - 23.22s | f  570 -  697): "para insinyur kuno menancapkan lebih dari 1 juta tiang pancang kayu alder"
 *   Cue 20-21 (23.22 - 25.34s | f  697 -  760): "rapat-rapat menembus lumpur lunak hingga"
 *   Cue 22-23 (25.34 - 27.88s | f  760 -  836): "mencapai lapisan lempung keras bernama caranto."
 *
 * SCENE 3 — SUSUNAN LAPISAN FONDASI (ZATTERONE & BATU ISTRIA) (f 843 – 1066 | 28.10s – 35.54s)
 *   Cue 24-26 (28.10 - 30.56s | f  843 -  917): "Di atasnya dipasang balok kayu mendatar"
 *   Cue 27-28 (31.04 - 32.96s | f  931 -  989): "dan lapisan batu Istria yang kedap air"
 *   Cue 29    (33.32 - 35.12s | f 1000 - 1054): "sebelum dinding bangunan dinaikkan."
 *
 * SCENE 4 — CLOSE-UP MINERALISASI / ANTI-LAPUK (f 1066 – 1529 | 35.54s – 50.96s)
 *   Cue 30-32 (35.54 - 37.74s | f 1066 - 1132): "Lalu kenapa kayunya nggak lapuk dimakan waktu?"
 *   Cue 33-35 (38.16 - 40.72s | f 1145 - 1222): "Di dalam lumpur bawah air yang nyaris tanpa oksigen,"
 *   Cue 36-37 (41.38 - 43.64s | f 1241 - 1309): "jamur dan bakteri pembusuk tidak bisa hidup."
 *   Cue 38-41 (43.90 - 48.92s | f 1317 - 1468): "Malah sebaliknya, aliran air laut kaya mineral perlahan meresap ke pori-pori kayu"
 *   Cue 42-43 (49.20 - 50.96s | f 1476 - 1529): "dan membuatnya mengeras sekuat batu!"
 *
 * SCENE 5 — CLOSING GOLDEN HOUR ORBIT (f 1529 – 1791 | 50.96s – 59.70s)
 *   Cue 44-47 (50.96 - 55.26s | f 1529 - 1658): "Menurutmu, teknik fondasi kuno ini lebih jenius dari beton modern nggak?"
 *   Cue 48-50 (55.83 - 59.01s | f 1675 - 1770): "Tulis di komentar, dan follow Dikit Lagi Engineer!"
 */

export const V61_SCENES = {
  S1_HOOK: { start: 0, end: 354 },
  S2_CUTAWAY: { start: 354, end: 843 },
  S3_LAYERS: { start: 843, end: 1066 },
  S4_MINERAL: { start: 1066, end: 1529 },
  S5_CLOSING: { start: 1529, end: VIDEO61_TOTAL_FRAMES },
} as const;

export const V61_CUES = {
  // Scene 1: Hook Outdoor Kanal Venesia
  S1_WHOOSH_SFX: 2,
  S1_HERO_BADGE_IN: 8,         // "VENESIA · 1.500+ TAHUN"
  S1_MUD_BADGE_IN: 210,        // "DI ATAS LUMPUR"
  S1_MUD_POP_SFX: 212,
  S1_NOT_CONCRETE_IN: 278,     // "BUKAN BETON MODERN"
  S1_NOT_CONCRETE_SFX: 282,

  // Scene 2: True Front-Open Cutaway & Pemancangan Tiang Alder
  S2_WHOOSH_SFX: 354,
  S2_CUTAWAY_OPEN: 354,        // buka penampang air depan rata & mulus
  S2_CUTAWAY_FULL: 410,
  S2_PILES_WAVE_START: 420,    // gelombang awal tiang turun saat "jutaan batang pohon"
  S2_PILES_WAVE_END: 775,      // seluruh tiang rapat menancap penuh ke caranto
  S2_PILES_BADGE_IN: 575,      // "1 JUTA+ TIANG KAYU ALDER"
  S2_MUD_LABEL_IN: 697,        // "LUMPUR LUNAK"
  S2_CARANTO_LABEL_IN: 760,    // "LEMPUNG KERAS CARANTO"
  // SFX impact/pop ritmis pemancangan
  S2_IMPACT_1: 432,
  S2_POP_1: 492,
  S2_IMPACT_2: 586,
  S2_POP_2: 642,
  S2_IMPACT_3: 706,
  S2_CARANTO_HIT: 772,

  // Scene 3: Susunan Lapisan Fondasi (Zatterone -> Batu Istria -> Dinding)
  S3_WHOOSH_SFX: 843,
  S3_ZATTERONE_START: 845,     // balok kayu mendatar turun rapi
  S3_ZATTERONE_END: 912,
  S3_ZATTERONE_POP_SFX: 882,
  S3_ISTRIA_START: 926,        // blok batu Istria kedap air terpasang
  S3_ISTRIA_END: 992,
  S3_ISTRIA_POP_SFX: 960,
  S3_WALL_START: 995,          // dinding bata naik / menumpu mantap di atas batu Istria
  S3_WALL_END: 1054,
  S3_WALL_IMPACT_SFX: 1030,

  // Scene 4: Close-Up Mineralisasi (3 Tiang Hero di Lumpur Tanpa Oksigen)
  S4_WHOOSH_SFX: 1066,
  S4_ZOOM_START: 1066,
  S4_ZOOM_END: 1140,
  S4_OXYGEN_BADGE_IN: 1145,    // "0% OKSIGEN (ANAEROBIK)"
  S4_MICROBE_FADE_START: 1228, // jamur & bakteri memudar mati
  S4_MICROBE_FADE_END: 1308,
  S4_MICROBE_POP_SFX: 1244,
  S4_MINERAL_FLOW_START: 1320, // partikel mineral biru-perak meresap ke pori kayu
  S4_PETRIFY_START: 1365,      // warna kayu cokelat -> abu-abu keras seperti batu
  S4_PETRIFY_END: 1518,
  S4_STONE_BADGE_IN: 1474,     // "MENGERAS SEPERTI BATU"
  S4_STONE_POP_SFX: 1478,

  // Scene 5: Closing Golden Hour Orbit
  S5_WHOOSH_SFX: 1529,
  S5_CUTAWAY_CLOSE_START: 1536, // tutup kembali penampang ke laguna utuh
  S5_CUTAWAY_CLOSE_END: 1612,
  S5_GOLDEN_START: 1534,        // langit & cahaya beralih ke senja Golden Hour
  S5_GOLDEN_END: 1665,
  S5_QUESTION_BADGE_IN: 1545,   // "LEBIH JENIUS DARI BETON?"
  S5_CTA_POP: 1675,             // "Tulis di komentar, dan follow Dikit Lagi Engineer!"
  S5_CTA_POP_SFX: 1678,
} as const;
