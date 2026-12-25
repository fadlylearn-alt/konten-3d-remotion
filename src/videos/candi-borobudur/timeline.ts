import { VIDEO57_DURATION_FRAMES } from '../../data/video_57.subtitles';

export const VIDEO57_FPS = 30;
export const VIDEO57_TOTAL_FRAMES = VIDEO57_DURATION_FRAMES; // ceil((59.048 + 0.5) * 30) = 1787 frames

/* Sinkronisasi 4 babak terhadap public/audio/video_57.srt (30fps):
 *
 * SCENE 1 — HOOK DIORAMA BOROBUDUR (f 0 – 437 | 0.00s – 14.58s)
 *   Cue  1- 5 ( 0.00 -  4.70s | f   0 - 141): "Lebih dari 1.200 tahun berdiri di bawah hujan tropis dan puluhan gempa besar di Jawa,"
 *   Cue  6- 8 ( 5.00 -  8.48s | f 150 - 254): "tapi Candi Borobudur tetap kokoh tanpa setetes pun semen!"
 *   Cue  9-13 ( 8.76 - 14.34s | f 263 - 430): "Kok bisa sekitar 2 juta balok batu andesit raksasa nggak ambruk cuma ditumpuk begitu saja?"
 *
 * SCENE 2 — EXPLODED VIEW SAMBUNGAN PENGUNCI (f 437 – 886 | 14.58s – 29.52s)
 *   Cue 14-16 (14.58 - 18.08s | f 437 - 542): "Rahasianya ada pada jeniusnya teknik konstruksi Dinasti Syailendra."
 *   Cue 17-21 (18.50 - 24.16s | f 555 - 725): "Setiap balok batu tidak disusun rata, melainkan dipahat dengan sistem pengunci mekanis ekor burung"
 *   Cue 22-23 (24.16 - 26.56s | f 725 - 797): "dan sambungan purus lubang yang saling"
 *   Cue 24-25 (26.56 - 29.52s | f 797 - 886): "mencengkeram persis kayak kepingan puzzle tiga dimensi."
 *
 * SCENE 3 — SIMULASI REDAM GEMPA (f 886 – 1164 | 29.52s – 38.80s)
 *   Cue 26-30 (29.52 - 35.10s | f 886 -1053): "Saat gempa mengguncang, sambungan tanpa semen ini justru memberi ruang gerak mikro untuk meredam"
 *   Cue 31-32 (35.34 - 38.46s | f1060 -1154): "getaran tanpa retak kaku seperti tembok beton modern."
 *
 * SCENE 4 — X-RAY DRAINASE JALADWARA & CLOSING ORBIT (f 1164 – 1787 | 38.80s – 59.56s)
 *   Cue 33-36 (38.80 - 44.28s | f1164 -1328): "Bukan cuma itu, di balik dinding candi tersembunyi sistem drainase super cerdas lewat"
 *   Cue 37-40 (44.54 - 49.50s | f1336 -1485): "ratusan pancuran batu jaladwara yang langsung membuang air hujan supaya bukit"
 *   Cue 41-42 (49.50 - 51.06s | f1485 -1532): "tanah di dalamnya tidak longsor."
 *   Cue 43-46 (51.32 - 55.82s | f1540 -1675): "Menurutmu bangunan kuno mana lagi yang teknik sipilnya paling bikin geleng-geleng kepala?"
 *   Cue 47-49 (56.14 - 58.84s | f1684 -1765): "Tulis di kolom komentar, dan follow Dikit Lagi Engineer!"
 */

export const V57_SCENES = {
  S1_HOOK: { start: 0, end: 437 },
  S2_JOINTS: { start: 437, end: 886 },
  S3_QUAKE: { start: 886, end: 1164 },
  S4_DRAINAGE: { start: 1164, end: 1540 },
  S5_CLOSING: { start: 1540, end: VIDEO57_TOTAL_FRAMES },
} as const;

export const V57_CUES = {
  // Scene 1: Hook Diorama Borobudur
  S1_WHOOSH_SFX: 2,
  S1_HERO_BADGE_IN: 8,
  S1_RAIN_START: 42,
  S1_RAIN_END: 185,
  S1_QUAKE_START: 92,
  S1_QUAKE_END: 162,
  S1_NO_CEMENT_POP: 188,
  S1_NO_CEMENT_SFX: 188,
  S1_MILLION_BADGE_IN: 263,
  S1_MILLION_SFX: 263,

  // Scene 2: Exploded View Ekor Burung & Purus-Lubang
  S2_WHOOSH_SFX: 437,
  S2_SYAILENDRA_BADGE: 445,
  S2_DOVETAIL_FOCUS: 632,       // "sistem pengunci mekanis ekor burung"
  S2_DOVETAIL_POP_SFX: 634,
  S2_MORTISE_FOCUS: 725,        // "dan sambungan purus lubang"
  S2_MORTISE_POP_SFX: 727,
  S2_LOCK_START: 794,           // mulai meluncur mengunci
  S2_LOCK_DOVETAIL_END: 832,    // kiri-kanan mengunci
  S2_LOCK_DOVETAIL_SFX: 830,
  S2_LOCK_TENON_END: 866,       // atas-bawah mengunci masuk lubang
  S2_LOCK_TENON_SFX: 864,
  S2_LOCKED_BADGE: 830,

  // Scene 3: Simulasi Redam Gempa
  S3_WHOOSH_SFX: 886,
  S3_WAVE_START: 892,
  S3_BOOM_SFX: 896,
  S3_DAMP_GLOW_START: 940,      // berpendar hijau REDAM GETARAN
  S3_DAMP_BADGE_IN: 920,
  S3_COMPARE_IN: 1054,          // muncul perbandingan blok beton modern kaku
  S3_CRACK_START: 1084,         // retak diagonal pada beton kaku
  S3_CRACK_SFX: 1084,

  // Scene 4: X-Ray Drainase Jaladwara
  S4_WHOOSH_SFX: 1164,
  S4_XRAY_BADGE_IN: 1178,
  S4_RAIN_START: 1210,
  S4_CHANNEL_FLOW_START: 1255,
  S4_JALADWARA_BADGE_IN: 1336,  // "ratusan pancuran batu jaladwara"
  S4_JALADWARA_POP_SFX: 1338,
  S4_SPOUT_WATER_SFX: 1352,
  S4_DRY_CORE_BADGE_IN: 1478,   // "bukit tanah di dalamnya tidak longsor"
  S4_DRY_CORE_POP_SFX: 1480,

  // Scene 5: Closing Orbit Diorama Utuh
  S5_WHOOSH_SFX: 1540,
  S5_BADGE_IN: 1548,
  S5_CTA_POP: 1684,             // "Tulis di kolom komentar, dan follow Dikit Lagi Engineer!"
  S5_CTA_POP_SFX: 1686,
} as const;
