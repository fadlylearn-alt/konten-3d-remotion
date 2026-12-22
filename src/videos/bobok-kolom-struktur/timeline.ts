import { VIDEO53_DURATION_FRAMES } from '../../data/video_53.subtitles';

export const VIDEO53_FPS = 30;
export const VIDEO53_TOTAL_FRAMES = VIDEO53_DURATION_FRAMES; // exact ceil((40.217 + 0.5) * 30) = 1222 frames

/* Sinkronisasi 6 adegan dinamis dengan public/audio/video_53.srt hasil VO CapCut (30fps):
 * Cue 1-8   :  0.000 -  8.640s (f   0 - 267) : Scene 1 — Hook Isometrik Rumah 2 Lantai & Tiang Tengah
 * Cue 9-14  :  8.900 - 15.600s (f 267 - 468) : Scene 2 — Bobok Tiang + Meme #1 Freeze-Frame "YANG PENTING ESTETIK! ✨"
 * Cue 15-19 : 15.600 - 21.580s (f 468 - 656) : Scene 3 — Wide Interior -> Tilt-Up Plafon Retak Keras
 * Cue 20-22 : 21.860 - 26.400s (f 656 - 792) : Scene 4 — Side Cross-Section Melendut + Pintu Macet + Meme #2
 * Cue 23-25 : 26.400 - 30.640s (f 792 - 926) : Scene 5 — X-Ray Structural Load Path (Beban Tanpa Tumpuan -> Kolom Hijau)
 * Cue 26-33 : 30.880 - 39.860s (f 926 -1222) : Scene 6 — Dynamic Orbit Komparasi Cepat + Pill CTA (+0.5s tail)
 */
export const V53_SCENES = {
  S1_HOOK: { start: 0, end: 267 },
  S2_MEME_BOBOK: { start: 267, end: 468 },
  S3_TILT_CRACK: { start: 468, end: 656 },
  S4_SAG_DOOR: { start: 656, end: 792 },
  S5_XRAY_LOAD: { start: 792, end: 926 },
  S6_ORBIT_COMPARE: { start: 926, end: VIDEO53_TOTAL_FRAMES },
} as const;

export const V53_CUES = {
  // Scene 1
  S1_IMPACT: 2,
  S1_SAG_PULSE_START: 33, // "mendadak ambles"
  S1_HIGHLIGHT_COL: 177,  // "lihat satu tiang beton berdiri di tengah ruang tamu"

  // Scene 2: Bobok + Freeze-Frame Meme #1 (42 frames = 1.4s)
  S2_BOBOK_START: 358,    // "disuruh bobok rata"
  S2_CRACK_SFX: 362,
  S2_BOBOK_END: 382,
  S2_MEME_SNAP: 418,      // "biar estetik kayak di Pinterest!"
  S2_FREEZE_END: 460,

  // Scene 3: Wide interior -> sharp tilt-up to cracked ceiling beam
  S3_TILT_START: 530,     // "Tapi baru seminggu..."
  S3_CRACK_START: 588,    // "terdengar suara retak keras dari plafon!"
  S3_IMPACT: 590,
  S3_CRACK_SFX: 596,
  S3_LABEL_POP: 600,

  // Scene 4: Side Cross-Section + Meme #2
  S4_SAG_START: 658,      // "Lantai duanya melendut"
  S4_DOOR_JAM: 701,       // "pintu kamar macet semua"
  S4_MEME2_POP: 724,
  S4_CRACK_SFX: 755,      // "dan tembok terbelah."

  // Scene 5: X-Ray Load Path
  S5_RED_POP: 800,
  S5_RESTORE_COL: 864,    // shows restored safe structural column
  S5_OK_POP: 872,

  // Scene 6: Orbit compare + CTA pill
  S6_CTA_POP: 1107,       // "Komen di bawah, dan follow biar nggak boncos!"
} as const;
