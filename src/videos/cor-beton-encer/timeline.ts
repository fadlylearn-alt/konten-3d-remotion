import { VIDEO50_DURATION_FRAMES } from '../../data/video_50.subtitles';

export const VIDEO50_FPS = 30;
export const VIDEO50_TOTAL_FRAMES = VIDEO50_DURATION_FRAMES; // 1109 frames (36.456s + 0.5s tail)

/* Sinkronisasi 6 adegan dinamis dengan public/audio/video_50.srt (30fps):
 * Cue 1-2  :  0.100 -  5.970s (f   0 - 179) : Scene 1 — Hook Isometrik Coran Encer + Buka Bekisting Keropos Wafer
 * Cue 3-4  :  5.970 - 11.494s (f 179 - 345) : Scene 2 — Selang Air Guyur + Meme #1 Freeze-Frame "AMAN BOS, CEPAT RATA! ✅" (f 278)
 * Cue 5-6  : 11.494 - 18.970s (f 345 - 569) : Scene 3 — Macro X-Ray Penguapan Air & Rongga + Meme #2 "BETON ATAU SPONS?" (f 528)
 * Cue 7    : 18.970 - 23.318s (f 569 - 700) : Scene 4 — Side Elevation Beban Tekan + Retak Bocor + "-40% KUAT TEKAN!" (f 616)
 * Cue 8    : 23.318 - 30.231s (f 700 - 907) : Scene 5 — Top-Down Slump Test (ENCER ❌ vs PAS FAS 0,5 ✅) + Kubus Padat Hijau
 * Cue 9-10 : 30.231 - 36.967s (f 907 -1109) : Scene 6 — Dynamic Orbit 2 Kubus Komparasi + Pill CTA Bersih (+0.5s tail)
 */
export const V50_SCENES = {
  S1_HOOK: { start: 0, end: 179 },
  S2_MEME_HOSE: { start: 179, end: 345 },
  S3_XRAY_EVAP: { start: 345, end: 569 },
  S4_LOAD_CRACK: { start: 569, end: 700 },
  S5_SLUMP_TEST: { start: 700, end: 907 },
  S6_ORBIT_COMPARE: { start: 907, end: VIDEO50_TOTAL_FRAMES },
} as const;

export const V50_CUES = {
  // Scene 1: Hook Isometrik Coran Encer -> Buka bekisting keropos wafer
  S1_IMPACT: 2,
  S1_POUR_END: 98,
  S1_STRIP_START: 102, // "Siap-siap dak rumahmu"
  S1_STRIP_END: 138,
  S1_CRACK_WAFER: 148, // "keropos kayak wafer!"

  // Scene 2: Selang air guyur adukan + Meme #1 Freeze-Frame ("Aman bos, cepat rata!" = 9.275s -> f278)
  S2_MEME_SNAP: 278,
  S2_FREEZE_END: 320, // ~1.4s screen shake + grayscale freeze

  // Scene 3: Macro X-Ray Cross-Section penguapan air -> rongga spons
  S3_SPREAD_END: 440,
  S3_EVAP_START: 446, // "Pas airnya menguap,"
  S3_MEME2_POP: 528, // "mirip spons cuci piring."

  // Scene 4: Side Elevation beban tekan -> lendut -> retak tembus bocor
  S4_LOAD_IMPACT: 590,
  S4_CRACK_SNAP: 616, // "anjlok sampai 40%"

  // Scene 5: Top-Down Slump Test + Kubus Padat FAS 0,5
  S5_CONE_LIFT_START: 718,
  S5_CONE_LIFT_END: 775,
  S5_BADGE_POP: 760,
  S5_CUBE_REVEAL: 812, // "adukan tetap pulen, padat, dan nggak berair."

  // Scene 6: Dynamic Orbit Komparasi Cepat + Pill CTA
  S6_CTA_POP: 1004, // "Komen di bawah, dan follow biar nggak boncos!"
} as const;
