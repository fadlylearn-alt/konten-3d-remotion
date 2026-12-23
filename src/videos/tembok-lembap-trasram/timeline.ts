import { VIDEO54_DURATION_FRAMES } from '../../data/video_54.subtitles';

export const VIDEO54_FPS = 30;
export const VIDEO54_TOTAL_FRAMES = VIDEO54_DURATION_FRAMES; // ceil((61.533 + 0.5) * 30) = 1861 frames

/* Sinkronisasi 4 babak utama (dengan sub-transisi mulus) terhadap public/audio/video_54.srt (30fps):
 *
 * SCENE 1 — HOOK (f 0 – 409 | 0.00s – 13.63s)
 *   Cue 1-6   (0.00 -  7.14s | f   0 - 225): Dinding rapi -> lembap gelap -> jamur -> cat menggelembung & rontok
 *   Cue 7-11  (7.50 - 13.24s | f 225 - 409): "Jangan buru-buru salahin cat -> Efek kapilaritas!"
 *
 * SCENE 2 — X-RAY KAPILARITAS (f 409 – 1002 | 13.63s – 33.40s)
 *   Cue 12-23 (13.66 - 27.22s | f 409 - 826): Potongan bata di atas tanah basah, pori mikro vertikal, air + garam naik
 *   Cue 24-28 (27.56 - 33.16s | f 826 -1002): Garam mengering, tekanan dorong cat menggelembung & rontok
 *
 * SCENE 3 — SOLUSI TRASRAM & WATERPROOFING (f 1002 – 1566 | 33.40s – 52.20s)
 *   Cue 29-36 (33.42 - 44.78s | f 1002 -1351): Pasangan Trasram 1:2 setinggi 30-50 cm + ruler 3D + air memantul turun
 *   Cue 37-42 (45.04 - 52.22s | f 1351 -1566): Rumah jadi -> kupas plester -> waterproofing semen -> aci ulang bersih
 *
 * SCENE 4 — CLOSING (f 1566 – 1861 | 52.20s – 62.03s)
 *   Cue 43-50 (52.22 - 61.36s | f 1566 -1861): Orbit lembut dinding bersih + badge ringkas + CTA bersih (+0.5s tail)
 */
export const V54_SCENES = {
  S1_HOOK: { start: 0, end: 409 },
  S2_CAPILLARY_XRAY: { start: 409, end: 1002 },
  S3_SOLUTION: { start: 1002, end: 1566 },
  S4_CLOSING: { start: 1566, end: VIDEO54_TOTAL_FRAMES },
} as const;

export const V54_CUES = {
  // Scene 1: Hook
  S1_IMPACT: 2,
  S1_DAMP_START: 78,         // "tembok rumah langsung lembap,"
  S1_DAMP_END: 146,
  S1_MOLD_START: 132,        // "berjamur,"
  S1_MOLD_END: 192,
  S1_PEEL_START: 174,        // "dan catnya mengelupas kayak kerupuk?"
  S1_PEEL_CRACK_SFX: 180,
  S1_PEEL_POP_SFX: 198,
  S1_NOT_PAINT_BADGE: 228,   // "Jangan buru-buru menyalahkan merek catnya"
  S1_CAP_BADGE: 344,         // "biang keroknya adalah efek kapilaritas!"
  S1_CAP_POP_SFX: 346,

  // Scene 2: X-Ray Kapilaritas
  S2_PORES_ZOOM: 462,        // "punya jutaan pori mikro"
  S2_TISU_BADGE: 510,        // "persis kayak tisu kering."
  S2_SOIL_WARN: 575,         // "Kalau dasar tembok langsung bersentuhan dengan tanah lembap"
  S2_WATER_RISE_START: 660,  // "air tanah otomatis naik merambat ke atas"
  S2_WATER_DRIP_SFX: 705,
  S2_SALT_PHASE: 826,        // "Begitu garam itu mengering di permukaan,"
  S2_PRESSURE_ARROWS: 892,   // "tekanannya mendorong lapisan cat"
  S2_BLISTER_POP: 932,       // "sampai menggelembung dan rontok."
  S2_BLISTER_CRACK_SFX: 936,
  S2_BLISTER_IMPACT_SFX: 952,

  // Scene 3: Solusi Baru (Trasram 1:2) & Renovasi (Waterproofing Semen)
  S3_TRASRAM_IN: 1058,       // "membuat pasangan trasram,"
  S3_TRASRAM_POP_SFX: 1066,
  S3_TRASRAM_BADGE: 1116,    // "perbandingan 1:2"
  S3_RULER_IN: 1236,         // "setinggi 30-50 cm dari lantai."
  S3_BOUNCE_START: 1090,
  S3_RENOV_START: 1351,      // "Kalau rumah sudah terlanjur jadi,"
  S3_STRIP_START: 1412,      // "kupas plesteran bawahnya"
  S3_STRIP_CRACK_SFX: 1418,
  S3_WP_SWEEP_START: 1464,   // "lalu lapisi waterproofing berbahan semen"
  S3_WP_BADGE: 1468,
  S3_WP_POP_SFX: 1470,
  S3_ACIAN_START: 1524,      // "sebelum diaci ulang."

  // Scene 4: Closing
  S4_BADGES_IN: 1574,
  S4_CTA_POP: 1670,          // "Tulis di kolom komentar, dan follow Dikit Lagi Engineer"
} as const;
