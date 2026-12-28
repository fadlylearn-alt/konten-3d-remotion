import { VIDEO64_DURATION_FRAMES } from '../../data/video_64.subtitles';

export const VIDEO64_FPS = 30;
export const VIDEO64_TOTAL_FRAMES = VIDEO64_DURATION_FRAMES; // ceil((67.617 + 0.5) * 30) = 2044 frames

/**
 * Sinkronisasi 4 scene utama terhadap public/audio/video_64.srt (30fps):
 *
 * SCENE 1 — HOOK KOTA RAWA TERGENANG (f 0 – 409 | 0.00s – 13.64s)
 *   Cue  1- 6 ( 0.00 -  8.58s | f    0 -  257): "Tahun 1850-an, kota Chicago hampir mati karena wabah penyakit. Solusi para insinyur teknik sipilnya bukan memindahkan penduduk,"
 *   Cue  7-11 ( 8.86 - 13.36s | f  266 -  401): "melainkan mengangkat seluruh gedung satu kota naik sampai 3 meter ke udara!"
 *
 * SCENE 2 — TRUE FRONT-OPEN CUTAWAY: MASALAH GRAVITASI & SOLUSI PIPA (f 409 – 1198 | 13.64s – 39.92s)
 *   Cue 12-15 (13.64 - 18.62s | f  409 -  559): "Gara-garanya, Chicago dibangun di atas rawa datar yang hampir sejajar permukaan Danau Michigan."
 *   Cue 16-22 (18.98 - 27.32s | f  569 -  820): "Akibatnya, air kotor dan selokan nggak bisa mengalir karena nggak ada kemiringan gravitasi, sehingga jalanan terus tergenang lumpur busuk."
 *   Cue 23-25 (27.32 - 30.24s | f  820 -  907): "Insinyur Ellis Chesbrough pun punya rencana super nekat:"
 *   Cue 26-28 (30.58 - 33.92s | f  917 - 1018): "pasang dulu pipa saluran pembuangan modern di atas jalanan lama,"
 *   Cue 29-33 (34.30 - 39.66s | f 1029 - 1190): "lalu timbun seluruh jalan hingga naik sampai 3 meter, agar air bisa mengalir deras ke danau."
 *
 * SCENE 3 — AKSI RIBUAN DONGKRAK SEKRUP / HERO SCENE (f 1198 – 1798 | 39.92s – 59.92s)
 *   Cue 34-36 (39.92 - 43.04s | f 1198 - 1291): "Lalu bagaimana nasib gedung-gedung batu bata yang jadi tenggelam?"
 *   Cue 37-38 (43.52 - 45.42s | f 1306 - 1363): "Semuanya didongkrak naik utuh-utuh!"
 *   Cue 39-41 (45.62 - 48.78s | f 1369 - 1463): "Bahkan sebuah hotel mewah lima lantai seberat 22.000 ton"
 *   Cue 42-45 (49.04 - 54.30s | f 1471 - 1629): "diangkat perlahan menggunakan ribuan dongkrak sekrup yang diputar serentak oleh ratusan pekerja,"
 *   Cue 46-50 (54.30 - 59.92s | f 1629 - 1798): "sementara tamu di dalamnya tetap makan dan tidur tanpa sadar gedungnya sedang melayang naik!"
 *
 * SCENE 4 — FONDASI BARU & CLOSING CERAH MODERN (f 1798 – 2044 | 59.92s – 68.13s)
 *   Cue 50-54 (59.92 - 64.12s | f 1798 - 1924): "Menurutmu, proyek segila ini mungkin nggak dilakukan di kota rawan banjir zaman sekarang?"
 *   Cue 55-57 (64.44 - 67.32s | f 1933 - 2020): "Tulis di komentar, dan follow Dikit Lagi Engineer!"
 */

export const V64_SCENES = {
  S1_HOOK: { start: 0, end: 409 },
  S2_CUTAWAY_DRAINAGE: { start: 409, end: 1198 },
  S3_SCREW_JACKS_HERO: { start: 1198, end: 1798 },
  S4_CLOSING: { start: 1798, end: VIDEO64_TOTAL_FRAMES },
} as const;

export const V64_CUES = {
  // Scene 1: Hook Kota Rawa Tergenang
  S1_WHOOSH_SFX: 2,
  S1_CITY_BADGE_IN: 8,          // "CHICAGO · 1850-AN"
  S1_ARROW_START: 292,          // panah elevasi emas +3m naik
  S1_ARROW_END: 356,
  S1_RAISE_BADGE_IN: 298,       // "DIANGKAT +3 METER"
  S1_ARROW_WHOOSH_SFX: 298,

  // Scene 2: True Front-Open Cutaway — Masalah Gravitasi & Solusi Pipa
  S2_WHOOSH_SFX: 409,
  S2_CUTAWAY_OPEN_START: 409,
  S2_CUTAWAY_OPEN_END: 458,
  S2_SLOPE_FAIL_IN: 590,        // garis merah datar + "KEMIRINGAN 0% · AIR MACET"
  S2_SLOPE_FAIL_BADGE_IN: 602,
  S2_SLOPE_FAIL_OUT: 820,

  // Solusi Ellis Chesbrough
  S2_ENGINEER_BADGE_IN: 824,    // "ELLIS CHESBROUGH"
  S2_PIPE_IN_START: 915,        // pipa beton miring muncul di atas jalan lama
  S2_PIPE_IN_END: 992,
  S2_PIPE_POP_SFX: 932,
  S2_FILL_START: 1028,          // timbunan tanah + jalan batu baru naik ke +3m
  S2_FILL_END: 1126,
  S2_DRAIN_BADGE_IN: 1122,      // "DRAINASE GRAVITASI"
  S2_DRAIN_POP_SFX: 1126,
  S2_WATER_FLOW_START: 1105,

  // Scene 3: Hero Scene — Hotel 5 Lantai & Ribuan Dongkrak Sekrup
  S3_WHOOSH_SFX: 1198,
  S3_JACKS_REVEAL_START: 1296,  // cutaway fondasi memperlihatkan barisan rapat dongkrak sekrup
  S3_JACKS_REVEAL_END: 1335,
  S3_HOTEL_LIFT_START: 1330,    // gedung hotel 5 lantai utuh naik rata mulus tanpa miring!
  S3_HOTEL_LIFT_END: 1748,
  S3_WEIGHT_BADGE_IN: 1418,     // "22.000 TON"
  S3_WEIGHT_POP_SFX: 1422,
  S3_JACK_BADGE_IN: 1510,       // "RIBUAN DONGKRAK SEKRUP"
  S3_JACK_POP_SFX: 1514,
  S3_STABLE_BADGE_IN: 1648,     // "NAIK MULUS · TAMU TETAP TENANG"

  // SFX ritmis mekanis halus saat dongkrak berputar serentak
  S3_MECH_PULSE_1: 1365,
  S3_MECH_PULSE_2: 1455,
  S3_MECH_PULSE_3: 1555,
  S3_MECH_PULSE_4: 1650,
  S3_MECH_PULSE_5: 1728,

  // Scene 4: Fondasi Baru & Closing Cerah Modern
  S4_WHOOSH_SFX: 1798,
  S4_FOUNDATION_START: 1796,    // dinding fondasi batu baru terbangun kokoh
  S4_FOUNDATION_END: 1852,
  S4_NEIGHBOR_RISE_START: 1798, // seluruh deretan gedung kota sejajar rata di elevasi baru
  S4_NEIGHBOR_RISE_END: 1862,
  S4_CUTAWAY_CLOSE_START: 1810, // tutup apron jalan depan rapi
  S4_CUTAWAY_CLOSE_END: 1865,
  S4_CLEAR_SKY_START: 1765,     // langit mendung berangsur sore cerah modern
  S4_CLEAR_SKY_END: 1925,
  S4_QUESTION_BADGE_IN: 1812,   // "BISA DI KOTA BANJIR SEKARANG?"
  S4_CTA_POP: 1938,             // "FOLLOW DIKIT LAGI ENGINEER! 👇"
  S4_CTA_POP_SFX: 1940,
} as const;
