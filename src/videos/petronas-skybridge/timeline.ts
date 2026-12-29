import { VIDEO73_DURATION_FRAMES } from '../../data/video_73.subtitles';

export const VIDEO73_FPS = 30;
export const VIDEO73_TOTAL_FRAMES = VIDEO73_DURATION_FRAMES; // ceil((73.073 + 0.5) * 30) = 2208 frames

/**
 * Exact 5-scene synchronization against audited public/audio/video_73.srt (30 fps):
 *
 * SCENE 1 — HOOK: OUTDOOR MEGAH MENARA KEMBAR PETRONAS (f 0 – 530 | 0.00s – 17.68s)
 *   Cue  1- 5 ( 0.00 -  6.68s | f    0 -  200): "...Menara Kembar Petronas di Malaysia pada ketinggian 170 meter?"
 *   Cue  6- 9 ( 6.96 - 12.76s | f  209 -  383): "Ternyata jembatan di lantai 41 dan 42 ini sengaja nggak dibaut mati..."
 *   Cue 10-12 (13.08 - 17.48s | f  392 -  524): "Kenapa jembatan sepanjang 58 meter ini malah dibiarkan bisa bergeser?"
 *
 * SCENE 2 — GOYANGAN BERLAWANAN ARAH & BAHAYA SAMBUNGAN KAKU (f 530 – 1235 | 17.68s – 41.18s)
 *   Cue 13-24 (17.68 - 31.28s | f  530 -  938): "...embusan angin kencang membuat dua menara ... bergoyang ... saling mendekat, menjauh, berlawanan arah."
 *   Cue 25-34 (31.46 - 40.84s | f  944 - 1225): "Kalau jembatannya disambung kaku ... gaya tarik dan puntir ... merobek jembatan hingga patah..."
 *
 * SCENE 3 — HERO 1: TRUE FRONT-OPEN CUTAWAY BANTALAN BOLA (f 1235 – 1584 | 41.18s – 52.82s)
 *   Cue 35-36 (41.18 - 44.30s | f 1235 - 1329): "Solusi para insinyur strukturnya luar biasa presisi!"
 *   Cue 37-43 (44.80 - 52.56s | f 1344 - 1577): "...sepasang kaki baja miring dari lantai 29 ... bantalan bola raksasa tepat di bawah tengah jembatan."
 *
 * SCENE 4 — HERO 2: CLOSE-UP SAMBUNGAN GESER ±30 CM (f 1584 – 1938 | 52.82s – 64.62s)
 *   Cue 44-54 (52.82 - 64.32s | f 1584 - 1930): "...dipasang sambungan geser khusus ... meluncur keluar masuk hingga 30 sentimeter dengan mulus..."
 *
 * SCENE 5 — CLOSING: GOLDEN HOUR KLCC + BLUEPRINT ACCENT (f 1938 – 2208 | 64.62s – 73.60s)
 *   Cue 55-63 (64.62 - 72.76s | f 1938 - 2183): "Kalau kamu jalan ... berani nggak? Tulis di komentar, dan follow Dikit Lagi Engineer!"
 */

export const V73_SCENES = {
  S1_HOOK: { start: 0, end: 530 },
  S2_SWAY_DANGER: { start: 530, end: 1235 },
  S3_BEARING: { start: 1235, end: 1584 },
  S4_SLIDING: { start: 1584, end: 1938 },
  S5_CLOSING: { start: 1938, end: VIDEO73_TOTAL_FRAMES },
} as const;

export const V73_CUES = {
  // Scene 1: Outdoor Monumental Petronas Skybridge
  S1_WHOOSH_SFX: 2,
  S1_TITLE_IN: 8,            // "PETRONAS SKYBRIDGE · 170 M"
  S1_NO_BOLT_IN: 294,        // "TIDAK DIBAUT MATI!"
  S1_NO_BOLT_SFX: 296,
  S1_SPAN_IN: 396,           // "BENTANG 58 M · BISA BERGESER?"

  // Scene 2: Independent Wind Sway & Rigid Weld Fracture Simulation
  S2_WHOOSH_SFX: 530,
  S2_WIND_IN: 538,           // "GOYANG BERLAWANAN ARAH"
  S2_RIGID_START: 944,       // Rigid weld simulation turns red
  S2_RIGID_BADGE_IN: 948,    // "SAMBUNGAN KAKU = FATAL"
  S2_CRACK_START: 1138,      // Center fracture crack splits span
  S2_CRACK_END: 1218,
  S2_CRACK_BADGE_IN: 1140,   // "PATAH TERKOYAK!"
  S2_CRACK_SFX: 1142,
  S2_IMPACT_SFX: 1172,

  // Scene 3: Hero 1 — True Front-Open Cutaway Spherical Bearing
  S3_RESET_START: 1235,
  S3_RESET_END: 1280,
  S3_WHOOSH_SFX: 1238,
  S3_CUTAWAY_START: 1295,
  S3_CUTAWAY_END: 1358,
  S3_TITLE_IN: 1348,         // "BANTALAN BOLA RAKSASA"
  S3_HINGE_PILL_IN: 1486,    // "HINGE BEBAS ROTASI" (cue 41: "bantalan bola raksasa")
  S3_POP_SFX: 1488,

  // Scene 4: Hero 2 — True Front-Open Cutaway Sliding Expansion Joint (±30 cm)
  S4_WHOOSH_SFX: 1584,
  S4_TITLE_IN: 1594,         // "SAMBUNGAN GESER KHUSUS"
  S4_SLIDE_START: 1625,
  S4_CM_BADGE_IN: 1775,      // "GERAK GESER ±30 CM · AMAN 100%" (cue 51: "30 sentimeter")
  S4_POP_SFX: 1785,
  S4_RULER_PILL_IN: 1786,

  // Scene 5: Closing Golden Hour KLCC + Blueprint Accent
  S5_WHOOSH_SFX: 1938,
  S5_GOLDEN_START: 1938,
  S5_GOLDEN_END: 2020,
  S5_BLUEPRINT_START: 1965,
  S5_BLUEPRINT_END: 2045,
  S5_BADGE_IN: 1948,         // "STRUKTUR FLEKSIBEL ANTI-PATAH"
  S5_CTA_POP: 2124,          // "FOLLOW DIKIT LAGI ENGINEER!"
  S5_CTA_SFX: 2126,
} as const;
