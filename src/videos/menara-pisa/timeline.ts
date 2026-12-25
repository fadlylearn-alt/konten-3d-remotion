import { VIDEO60_DURATION_FRAMES } from '../../data/video_60.subtitles';

export const VIDEO60_FPS = 30;
export const VIDEO60_TOTAL_FRAMES = VIDEO60_DURATION_FRAMES; // ceil((69.73 + 0.5) * 30) = 2107 frames

/* Sinkronisasi 5 babak terhadap public/audio/video_60.srt (30fps):
 *
 * SCENE 1 — HOOK OUTDOOR PENUH (f 0 – 390 | 0.00s – 13.00s)
 *   Cue  1- 2 ( 0.00 -  2.70s | f    0 -   81): "Dibangun sejak tahun 1173,"
 *   Cue  3- 5 ( 3.02 -  7.04s | f   91 -  211): "Menara Miring Pisa sudah miring parah sejak lantai ketiganya baru naik."
 *   Cue  6- 7 ( 7.22 -  9.72s | f  217 -  292): "Anehnya, hampir 8 setengah abad berlalu,"
 *   Cue  8- 9 (10.24 - 12.62s | f  307 -  379): "menara marmer raksasa ini nggak pernah ambruk!"
 *
 * SCENE 2 — CUTAWAY BAWAH TANAH (GEOTEKNIK) (f 390 – 688 | 13.00s – 22.94s)
 *   Cue 10-11 (13.00 - 15.08s | f  390 -  452): "Biang keroknya ada di bawah tanah."
 *   Cue 12-13 (15.38 - 17.88s | f  461 -  536): "Menara setinggi 56 meter ini berdiri"
 *   Cue 14-16 (17.88 - 20.72s | f  536 -  622): "di atas tanah lempung lunak bekas rawa dengan fondasi"
 *   Cue 17-18 (20.72 - 22.58s | f  622 -  677): "dangkal cuma sedalam 3 meter."
 *
 * SCENE 3 — JEDA 100 TAHUN & KRISIS 1990 (f 688 – 1236 | 22.94s – 41.20s)
 *   Cue 19-22 (22.94 - 28.10s | f  688 -  843): "Uniknya, pembangunan menara ini sempat terhenti hampir 100 tahun karena perang."
 *   Cue 23-24 (28.10 - 30.86s | f  843 -  926): "Jeda panjang itulah yang justru menyelamatkannya,"
 *   Cue 25-27 (31.14 - 34.52s | f  934 - 1036): "karena tanah lunak di bawahnya sempat memadat perlahan."
 *   Cue 28    (34.66 - 36.46s | f 1040 - 1094): "Tapi pada tahun 1990,"
 *   Cue 29-31 (37.46 - 40.76s | f 1124 - 1223): "kemiringannya tembus 5,5 derajat dan nyaris roboh."
 *
 * SCENE 4 — OPERASI PENYELAMATAN GEOTEKNIK (f 1236 – 1602 | 41.20s – 53.40s)
 *   Cue 32-33 (41.20 - 44.06s | f 1236 - 1322): "Para insinyur geoteknik pun melakukan operasi super berani:"
 *   Cue 34-35 (44.52 - 46.70s | f 1336 - 1401): "menaruh pemberat timah di sisi yang lebih tinggi,"
 *   Cue 36-38 (47.00 - 50.04s | f 1410 - 1501): "lalu menyedot sedikit demi sedikit tanah di bawah sisi utara"
 *   Cue 39-40 (50.52 - 53.14s | f 1516 - 1594): "agar menara tertarik balik oleh gravitasi."
 *
 * SCENE 5 — HASIL & CLOSING GOLDEN HOUR (f 1602 – 2107 | 53.40s – 70.23s)
 *   Cue 41-42 (53.40 - 57.06s | f 1602 - 1712): "Hasilnya menara kembali tegak sekitar 45 sentimeter,"
 *   Cue 43-45 (57.06 - 61.74s | f 1712 - 1852): "aman sampai 200 tahun ke depan, tanpa menghilangkan daya tarik miringnya."
 *   Cue 46-49 (61.90 - 66.38s | f 1857 - 1991): "Kalau menurutmu, menara ini lebih keren tetap miring atau diluruskan sekalian?"
 *   Cue 50-51 (66.58 - 68.86s | f 1997 - 2066): "Tulis di komentar, dan follow Dikit Lagi Engineer!"
 */

export const V60_SCENES = {
  S1_HOOK: { start: 0, end: 390 },
  S2_CUTAWAY: { start: 390, end: 688 },
  S3_PAUSE_CRISIS: { start: 688, end: 1236 },
  S4_RESCUE: { start: 1236, end: 1602 },
  S5_CLOSING: { start: 1602, end: VIDEO60_TOTAL_FRAMES },
} as const;

export const V60_CUES = {
  // Scene 1: Hook Outdoor
  S1_WHOOSH_SFX: 2,
  S1_HERO_BADGE_IN: 8,         // "1173 · TINGGI 56 M"
  S1_TILT_BADGE_IN: 130,       // "miring parah sejak lantai ketiga"
  S1_TILT_POP_SFX: 132,
  S1_SURVIVE_BADGE_IN: 217,    // "8,5 ABAD NGGAK PERNAH AMBRUK"
  S1_SURVIVE_BOOM_SFX: 342,    // "nggak pernah ambruk!"

  // Scene 2: Cutaway Bawah Tanah
  S2_WHOOSH_SFX: 390,
  S2_CUTAWAY_OPEN: 394,        // mulai membuka penampang tanah depan
  S2_CUTAWAY_FULL: 446,
  S2_HEIGHT_BADGE_IN: 461,     // "56 M · FONDASI DANGKAL"
  S2_CLAY_BADGE_IN: 540,       // "TANAH LEMPUNG LUNAK"
  S2_CLAY_POP_SFX: 557,
  S2_FOUND_BADGE_IN: 622,      // "FONDASI CUMA 3 METER"
  S2_FOUND_POP_SFX: 625,

  // Scene 3: Jeda 100 Tahun & Krisis 1990
  S3_PAUSE_BADGE_IN: 695,      // "JEDA HAMPIR 100 TAHUN"
  S3_CONSOL_START: 845,        // tanah memadat perlahan
  S3_CONSOL_END: 1030,
  S3_CONSOL_BADGE_IN: 878,     // "KONSOLIDASI TANAH"
  S3_CONSOL_POP_SFX: 936,
  S3_YEAR_1990: 1040,          // lompat ke 1990
  S3_1990_WHOOSH_SFX: 1042,
  S3_CRISIS_TILT_START: 1048,  // sudut menembus 5,5°
  S3_CRISIS_TILT_END: 1180,
  S3_CRISIS_BADGE_IN: 1124,    // "5,5° — AMBANG ROBOH!"
  S3_CRISIS_CRACK_SFX: 1150,
  S3_GRAVITY_ARROW_IN: 1128,

  // Scene 4: Operasi Penyelamatan Geoteknik
  S4_WHOOSH_SFX: 1236,
  S4_OPS_BADGE_IN: 1242,       // "OPERASI GEOTEKNIK"
  S4_LEAD_DROP_START: 1336,    // pemberat timah turun menumpuk di sisi utara
  S4_LEAD_DROP_END: 1404,
  S4_LEAD_BADGE_IN: 1338,      // "PEMBERAT TIMAH (UTARA)"
  S4_LEAD_IMPACT_SFX: 1356,
  S4_DRILL_IN_START: 1410,     // pipa bor baja miring masuk bawah fondasi utara
  S4_DRILL_IN_END: 1456,
  S4_SUCTION_START: 1452,      // menyedot gumpalan kecil tanah utara
  S4_SUCTION_END: 1625,
  S4_SUCTION_BADGE_IN: 1416,   // "UNDER-EXCAVATION UTARA"
  S4_SUCTION_POP_SFX: 1420,
  S4_RIGHTING_START: 1475,     // menara mulai berotasi tegak kembali
  S4_RIGHTING_END: 1685,       // tepat di "tegak sekitar 45 sentimeter"

  // Scene 5: Hasil & Closing Golden Hour
  S5_WHOOSH_SFX: 1602,
  S5_CUTAWAY_CLOSE_START: 1660,// penampang tanah menutup mulus kembali ke rumput Piazza
  S5_CUTAWAY_CLOSE_END: 1735,
  S5_FIXED_BADGE_IN: 1612,     // "TEGAK +45 CM (~4°)"
  S5_FIXED_POP_SFX: 1642,
  S5_SAFE_GREEN_IN: 1680,      // busur derajat berubah hijau
  S5_SAFE_BADGE_IN: 1714,      // "AMAN 200+ TAHUN ✅"
  S5_SAFE_POP_SFX: 1716,
  S5_GOLDEN_START: 1660,       // langit & cahaya bertransisi ke Golden Hour
  S5_GOLDEN_END: 1850,
  S5_QUESTION_BADGE_IN: 1860,  // "MIRING ATAU LURUS SEKALIAN?"
  S5_CTA_POP: 1997,            // "Tulis di komentar, dan follow Dikit Lagi Engineer!"
  S5_CTA_POP_SFX: 1999,
} as const;
