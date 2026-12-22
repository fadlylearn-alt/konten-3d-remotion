import { VIDEO52_DURATION_FRAMES } from '../../data/video_52.subtitles';

export const VIDEO52_FPS = 30;
export const VIDEO52_TOTAL_FRAMES = VIDEO52_DURATION_FRAMES; // exact ceil((38.893 + 0.5) * 30) = 1182 frames

/* Sinkronisasi 6 adegan dinamis dengan public/audio/video_52.srt hasil VO CapCut (30fps):
 * Cue 1-6   :  0.000 -  6.760s (f   0 - 213) : Scene 1 — Hook Isometrik Dinding Hebel "Martabak" + Retak Seribu
 * Cue 7-9   :  7.100 - 10.900s (f 213 - 335) : Scene 2 — Meme #1 Freeze-Frame "TEBAL = KUAT BOS! 🤡" (f 285-327, 1.4s)
 * Cue 10-15 : 11.180 - 17.860s (f 335 - 543) : Scene 3 — Macro X-Ray Cross-Section: Pori Hebel Menyedot Air
 * Cue 16-20 : 18.100 - 24.360s (f 543 - 731) : Scene 4 — Side-Angle Close-Up: Semen Kering Jadi Pasir, Copot + Meme #2
 * Cue 21-26 : 24.360 - 32.040s (f 731 - 968) : Scene 5 — 3D Step-Up Assembly: Mortar 3 mm + Roskam Bergigi
 * Cue 27-33 : 32.280 - 38.860s (f 968 -1182) : Scene 6 — Dynamic Orbit Komparasi Cepat + Pill CTA Bersih (+0.5s tail)
 */
export const V52_SCENES = {
  S1_HOOK: { start: 0, end: 213 },
  S2_MEME_THICK: { start: 213, end: 335 },
  S3_XRAY_PORES: { start: 335, end: 543 },
  S4_CRUMBLE_DETACH: { start: 543, end: 731 },
  S5_ASSEMBLY_MORTAR: { start: 731, end: 968 },
  S6_ORBIT_COMPARE: { start: 968, end: VIDEO52_TOTAL_FRAMES },
} as const;

export const V52_CUES = {
  // Scene 1: Hook Isometrik Dinding Hebel "Martabak"
  S1_IMPACT: 2,
  S1_CRACK_START: 162, // "dinding rumahmu siap retak seribu!"
  S1_CRACK_SFX: 177,   // cue 6: 5.90s

  // Scene 2: Meme #1 Freeze-Frame ("makin kuat nempelnya" = 9.70s -> f291; snap di f285 selama 1.4s = 42 frames)
  S2_PUSH_START: 213,
  S2_MEME_SNAP: 285,
  S2_FREEZE_END: 327,

  // Scene 3: Macro X-Ray Cross-Section pori hebel menyedot air
  S3_PORES_FOCUS: 377,   // 12.58s "punya pori-pori"
  S3_SUCTION_START: 416, // 13.87s "super haus yang langsung"
  S3_LABEL_POP: 443,     // 14.76s "menyedot air dari semen biasa"

  // Scene 4: Close-Up + Meme #2 semen rapuh jadi pasir & tembok copot
  S4_DRY_START: 575,     // 19.18s "kering duluan"
  S4_CRUMBLE_START: 645, // 21.50s "rapuh kayak pasir"
  S4_IMPACT: 648,
  S4_MEME2_POP: 656,
  S4_DETACH_START: 689,  // 22.96s "dan tembok gampang copot!"
  S4_CRACK_SFX: 696,

  // Scene 5: 3D Step-Up Assembly mortar tipis 3 mm + roskam bergigi
  S5_MORTAR_START: 776,  // 25.86s "pakai mortar perekat khusus"
  S5_MORTAR_POP: 786,
  S5_TROWEL_START: 846,  // 28.20s "diratakan pakai roskam bergigi"
  S5_TROWEL_POP: 893,    // 29.78s
  S5_TROWEL_END: 916,
  S5_PRESS_START: 924,   // 30.80s "biar nempel penuh."
  S5_PRESS_END: 954,

  // Scene 6: Dynamic Orbit Komparasi Cepat + Pill CTA
  S6_CTA_POP: 1097,      // 36.58s "Komen di bawah, dan follow biar nggak boncos!"
} as const;
