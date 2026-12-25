import { VIDEO58_DURATION_FRAMES } from '../../data/video_58.subtitles';

export const VIDEO58_FPS = 30;
export const VIDEO58_TOTAL_FRAMES = VIDEO58_DURATION_FRAMES; // ceil((63.507 + 0.5) * 30) = 1921 frames

/* Sinkronisasi 4 babak terhadap public/audio/video_58.srt (30fps):
 *
 * SCENE 1 — HOOK DIORAMA TACOMA NARROWS 1940 (f 0 – 644 | 0.00s – 21.46s)
 *   Cue  1- 4 ( 0.00 -  5.66s | f   0 - 170): "Tahun 1940, sebuah jembatan gantung megah di Amerika Serikat mendadak bergelombang"
 *   Cue  5- 6 ( 5.66 -  7.38s | f 170 - 221): "dan melintir kayak pita karet,"
 *   Cue  7- 9 ( 7.66 - 10.98s | f 230 - 329): "lalu ambruk ke laut cuma 4 bulan setelah diresmikan! Anehnya,"
 *   Cue 10-12 (11.34 - 13.52s | f 340 - 406): "hari itu sama sekali nggak ada badai topan."
 *   Cue 13-14 (13.76 - 16.36s | f 413 - 491): "Angin cuma berembus 67 km/jam,"
 *   Cue 15-18 (16.62 - 21.24s | f 499 - 637): "padahal jembatan ini dirancang tahan angin sampai 190 km/jam."
 *
 * SCENE 2 — ANALISIS PENAMPANG WIND TUNNEL (H-PROFILE) (f 644 – 1163 | 21.46s – 38.78s)
 *   Cue 19-23 (21.46 - 26.86s | f 644 - 806): "Biang keroknya adalah kesalahan desain yang kini jadi pelajaran wajib di seluruh kampus teknik sipil."
 *   Cue 24-28 (27.14 - 33.10s | f 814 - 993): "Untuk menghemat biaya, dek jembatan dibuat super ramping memakai dinding pelat baja tertutup di sisi sampingnya."
 *   Cue 29-32 (33.36 - 38.30s | f 999 -1149): "Akibatnya, angin tidak bisa lewat dan memicu fenomena kepakan aerodinamis,"
 *
 * SCENE 3 — KLIMAKS AMBRUK / TORSIONAL COLLAPSE (f 1163 – 1352 | 38.78s – 45.08s)
 *   Cue 33-35 (38.78 - 42.30s | f1163 -1269): "di mana embusan angin terus memompa energi getaran hingga dek"
 *   Cue 36-37 (42.30 - 44.86s | f1269 -1346): "terpuntir liar dan kabel penggantungnya putus."
 *
 * SCENE 4 — SOLUSI MODERN (WIND TUNNEL AERODYNAMIC / TRUSS) (f 1352 – 1661 | 45.08s – 55.36s)
 *   Cue 38-42 (45.08 - 51.38s | f1352 -1541): "Sejak tragedi ini, seluruh jembatan bentang panjang modern wajib lolos uji terowongan angin dan memakai dek"
 *   Cue 43-45 (51.48 - 55.36s | f1544 -1661): "aerodinamis atau rangka berongga agar angin bebas melintas."
 *
 * SCENE 5 — CLOSING ORBIT JEMBATAN MODERN (f 1661 – 1921 | 55.36s – 64.03s)
 *   Cue 46-49 (55.36 - 58.76s | f1661 -1763): "Pernah bayangin berada di atas jembatan yang goyang sekencang itu?"
 *   Cue 50-52 (59.30 - 63.26s | f1779 -1898): "Tulis pendapatmu di komentar, dan follow Dikit Lagi Engineer!"
 */

export const V58_SCENES = {
  S1_HOOK: { start: 0, end: 644 },
  S2_CROSS_SECTION: { start: 644, end: 1163 },
  S3_COLLAPSE: { start: 1163, end: 1352 },
  S4_MODERN_TUNNEL: { start: 1352, end: 1661 },
  S5_CLOSING: { start: 1661, end: VIDEO58_TOTAL_FRAMES },
} as const;

export const V58_CUES = {
  // Scene 1: Hook Diorama Tacoma Narrows 1940
  S1_WHOOSH_SFX: 2,
  S1_HERO_BADGE_IN: 6,
  S1_WAVE_START: 108,          // mulai bergelombang naik-turun
  S1_TWIST_START: 168,         // mulai melintir torsional twist
  S1_RUBBER_BADGE_IN: 170,     // "melintir kayak pita karet"
  S1_RUBBER_POP_SFX: 172,
  S1_NO_STORM_BADGE_IN: 340,   // "nggak ada badai topan"
  S1_WIND_COMPARE_IN: 413,     // "Angin cuma berembus 67 km/jam"
  S1_WIND_POP_SFX: 415,
  S1_WIND_STREAM_START: 405,   // aliran angin ringan tampak melintas

  // Scene 2: Cross-Section Wind Tunnel (H-Profile Solid Plate Girder)
  S2_WHOOSH_SFX: 644,
  S2_DESIGN_BADGE_IN: 652,
  S2_PLATE_HIGHLIGHT: 814,     // "dinding pelat baja tertutup"
  S2_PLATE_POP_SFX: 840,
  S2_WIND_HIT_START: 999,      // "Akibatnya, angin tidak bisa lewat"
  S2_VORTEX_START: 1016,       // pusaran turbulensi merah atas & bawah
  S2_BOOM_SFX: 1020,
  S2_FLUTTER_START: 1068,      // "kepakan aerodinamis"
  S2_FLUTTER_BADGE_IN: 1072,

  // Scene 3: Klimaks Ambruk (Violent Twist -> Cable Snap -> Deck Fall)
  S3_WHOOSH_SFX: 1163,
  S3_BADGE_IN: 1170,
  S3_PUMP_START: 1163,         // energi getaran terus meningkat
  S3_CABLE_RED_START: 1252,    // kabel vertikal memerah & menegang
  S3_SNAP_START: 1270,         // kabel putus satu per satu
  S3_CRACK_SFX_1: 1272,
  S3_CRACK_SFX_2: 1288,
  S3_DROP_START: 1300,         // segmen dek tengah patah & jatuh ke laut
  S3_IMPACT_SFX: 1326,         // menghantam air
  S3_SPLASH_FRAME: 1326,

  // Scene 4: Solusi Modern (Aerodynamic Box & Hollow Truss Wind Tunnel)
  S4_WHOOSH_SFX: 1352,
  S4_BADGE_IN: 1360,
  S4_MODERN_SWEEP_IN: 1388,    // transisi bersih ke profil modern
  S4_SMOOTH_FLOW_START: 1412,  // garis angin hijau mulus melintas
  S4_TRUSS_BADGE_IN: 1540,     // "dek aerodinamis atau rangka berongga"
  S4_TRUSS_POP_SFX: 1542,

  // Scene 5: Closing Orbit Modern Bridge
  S5_WHOOSH_SFX: 1661,
  S5_BADGE_IN: 1668,
  S5_CTA_POP: 1779,            // "Tulis pendapatmu di komentar, dan follow Dikit Lagi Engineer!"
  S5_CTA_POP_SFX: 1781,
} as const;
