import { VIDEO69_DURATION_FRAMES } from '../../data/video_69.subtitles';

export const VIDEO69_FPS = 30;
export const VIDEO69_TOTAL_FRAMES = VIDEO69_DURATION_FRAMES; // ceil((64.784 + 0.5) * 30) = 1959 frames

/**
 * Sinkronisasi 5 scene utama terhadap public/audio/video_69.srt (30fps):
 *
 * SCENE 1 — HOOK: INTERIOR MONUMENTAL "KUIL BAWAH TANAH" (f 0 – 289 | 0.00s – 9.62s)
 *   Cue  1- 8 ( 0.00 -  9.18s | f    0 -  275): "50 meter di bawah jalanan padat kota Tokyo, tersembunyi ruangan beton raksasa mirip kuil kuno yang sebenarnya adalah senjata rahasia Jepang melawan banjir besar!"
 *
 * SCENE 2 — TRUE FRONT-OPEN CUTAWAY: TOKYO -> 5 SUMUR 70 M & TEROWONGAN 6,3 KM (f 289 – 903 | 9.62s – 30.10s)
 *   Cue  9-14 ( 9.62 - 16.66s | f  289 -  500): "Sistem raksasa ini punya 5 sumur silinder raksasa sedalam 70 meter, yang cukup luas untuk menelan Patung Liberty,"
 *   Cue 15-18 (16.98 - 22.42s | f  509 -  673): "lalu dihubungkan terowongan sepanjang 6,3 kilometer menuju satu tangki penampung raksasa."
 *   Cue 19-25 (22.76 - 29.78s | f  683 -  893): "Saat hujan badai membuat sungai-sungai kecil meluap, air bah langsung disedot masuk ke sumur dan dialirkan ke ruangan bawah tanah ini."
 *
 * SCENE 3 — HERO SCENE: FISIKA 59 PILAR × 500 TON vs GAYA APUNG (UPLIFT) (f 903 – 1445 | 30.10s – 48.18s)
 *   Cue 26-31 (30.10 - 37.64s | f  903 - 1129): "Uniknya, ruangan ini ditopang 59 pilar beton masif yang beratnya 500 ton per pilar! Kenapa harus seberat itu?"
 *   Cue 32-34 (37.98 - 40.14s | f 1139 - 1204): "Bukan cuma buat menahan berat tanah di atasnya,"
 *   Cue 35-41 (40.54 - 47.86s | f 1216 - 1436): "tapi juga untuk melawan gaya apung air tanah dari bawah, agar tangki beton kosong ini tidak terdorong mengambang naik seperti perahu!"
 *
 * SCENE 4 — 4 POMPA TURBIN MESIN JET -> SUNGAI EDO (f 1445 – 1692 | 48.18s – 56.40s)
 *   Cue 42-48 (48.18 - 56.16s | f 1445 - 1685): "Begitu penuh, 4 pompa turbin bertenaga mesin jet langsung memompa hingga 200 ton air per detik keluar menuju Sungai Edo."
 *
 * SCENE 5 — CLOSING: BLUEPRINT + ORBIT MONUMENTAL (f 1692 – 1959 | 56.40s – 65.30s)
 *   Cue 49-56 (56.40 - 64.76s | f 1692 - 1943): "Kira-kira kalau sistem kayak gini dibangun di kota langganan banjir Indonesia, bakal ampuh nggak? Tulis di komentar, dan follow Dikit Lagi Engineer!"
 */

export const V69_SCENES = {
  S1_HOOK: { start: 0, end: 289 },
  S2_CUTAWAY: { start: 289, end: 903 },
  S3_UPLIFT: { start: 903, end: 1445 },
  S4_PUMPS: { start: 1445, end: 1692 },
  S5_CLOSING: { start: 1692, end: VIDEO69_TOTAL_FRAMES },
} as const;

export const V69_CUES = {
  // Scene 1: Hook Interior Monumental Kuil Bawah Tanah
  S1_WHOOSH_SFX: 2,
  S1_BADGE1_IN: 6,           // "G-CANS TOKYO · -50 METER"
  S1_BADGE2_IN: 122,         // "KUIL ANTI-BANJIR"
  S1_WHOOSH2_SFX: 124,

  // Scene 2: Cutaway Tokyo -> 5 Sumur 70 M & Terowongan 6,3 KM
  S2_WHOOSH_SFX: 290,
  S2_SILO_BADGE_IN: 294,     // "5 SUMUR SILO · DALAM 70 M"
  S2_LIBERTY_START: 416,     // Siluet Patung Liberty muncul di Sumur #2
  S2_LIBERTY_END: 514,
  S2_LIBERTY_POP_SFX: 428,
  S2_TUNNEL_BADGE_IN: 509,   // "TEROWONGAN 6,3 KM -> TANGKI"
  S2_TUNNEL_WHOOSH_SFX: 510,
  S2_FLOOD_START: 680,       // Hujan badai & sungai meluap -> disedot masuk sumur!
  S2_FLOOD_FULL: 750,
  S2_FLOOD_WHOOSH_SFX: 684,
  S2_FLOOD_BADGE_IN: 686,

  // Scene 3: Fisika 59 Pilar × 500 Ton vs Gaya Apung (Uplift)
  S3_WHOOSH_SFX: 904,
  S3_PILLAR_BADGE_IN: 908,   // "59 PILAR BETON × 500 TON"
  S3_WEIGHT_POP_SFX: 1034,   // "500 ton per pilar!"
  S3_UPLIFT_START: 1210,     // Air tanah mendorong ke ATAS -> tangki kosong goyang naik
  S3_UPLIFT_END: 1255,
  S3_UPLIFT_WHOOSH_SFX: 1216,
  S3_UPLIFT_POP_SFX: 1222,
  S3_UPLIFT_BADGE_IN: 1216,  // "GAYA APUNG AIR TANAH (UPLIFT)"
  S3_BALLAST_START: 1335,    // 59 Pilar × 500 ton menekan ke BAWAH mengunci stabil!
  S3_BALLAST_END: 1378,
  S3_BALLAST_IMPACT_SFX: 1342,
  S3_BALLAST_BADGE_IN: 1338, // "BEBAN PENYEIMBANG + PENOPANG ATAP"

  // Scene 4: 4 Pompa Turbin Mesin Jet -> Sungai Edo
  S4_WHOOSH_SFX: 1446,
  S4_PUMP_BADGE_IN: 1450,    // "4 POMPA TURBIN MESIN JET"
  S4_RATE_BADGE_IN: 1558,    // "200 TON AIR / DETIK"
  S4_RATE_POP_SFX: 1586,
  S4_EDO_PILL_IN: 1638,      // "-> SUNGAI EDO"

  // Scene 5: Closing Blueprint + Orbit Monumental
  S5_WHOOSH_SFX: 1694,
  S5_BLUEPRINT_START: 1696,
  S5_BLUEPRINT_END: 1756,
  S5_BADGE_IN: 1698,         // "REKAYASA DRAINASE BAWAH TANAH"
  S5_CTA_POP: 1876,          // "FOLLOW DIKIT LAGI ENGINEER!"
  S5_CTA_POP_SFX: 1878,
} as const;
