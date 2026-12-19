import { VIDEO48_DURATION_FRAMES } from '../../data/video_48.subtitles';

export const VIDEO48_FPS = 30;
export const VIDEO48_TOTAL_FRAMES = VIDEO48_DURATION_FRAMES; // 992 frames (32.544s + 0.5s tail)

/* Sinkronisasi 6 adegan dinamis dengan public/audio/video_48.srt (30fps):
 * Cue 1 :  0.100 -  3.281s (f   0 -  97) : Scene 1 — Hook Isometrik Dramatis (tangga 60° ala panjat tebing)
 * Cue 2 :  3.231 -  6.753s (f  97 - 203) : Scene 2 — Selingan Meme #1: Freeze-frame "AMAN BOS! ✅" + vine_boom (f 147)
 * Cue 3 :  6.753 - 13.054s (f 203 - 392) : Scene 3 — Side Elevation + Selingan Meme #2: Tumit melayang + comic_slip (f 350)
 * Cue 4 : 13.054 - 19.891s (f 392 - 597) : Scene 4 — Macro Close-Up Cross-Section: Rumus Emas 2t + l = 60–65 cm
 * Cue 5 : 19.891 - 26.304s (f 597 - 789) : Scene 5 — 3D Morph Transformation: 60° -> Ideal 35° (t=17 cm, l=28 cm)
 * Cue 6-7:26.304 - 32.544s (f 789 - 992) : Scene 6 — Komparasi Cepat + Orbit Dinamis + Meme Closing Pill
 */
export const V48_SCENES = {
  S1_HOOK: { start: 0, end: 97 },
  S2_MEME_AMAN: { start: 97, end: 203 },
  S3_SIDE_SLIP: { start: 203, end: 392 },
  S4_RUMUS_MACRO: { start: 392, end: 597 },
  S5_MORPH_IDEAL: { start: 597, end: 789 },
  S6_COMPARE_ORBIT: { start: 789, end: VIDEO48_TOTAL_FRAMES },
} as const;

export const V48_CUES = {
  // Scene 1: Hook
  S1_IMPACT: 2,
  S1_BADGE: 10,

  // Scene 2: Meme Freeze-Frame "AMAN BOS!" (kata "aman bos" mulai di 4.912s -> frame 147)
  S2_MEME_SNAP: 147,
  S2_MEME_END: 196,

  // Scene 3: Side Elevation + Sneaker Slip
  S3_HEEL_WARN: 295, // "tumit melayang"
  S3_SLIP_START: 344, // sneaker mulai tergelincir
  S3_SLIP_SFX: 350, // comic_slip.mp3 tepat saat meluncur + bonk
  S3_RIP_POP: 356, // "RIP TULANG EKOR 💀"

  // Scene 4: Macro Rumus Emas
  S4_FORMULA_POP: 435, // "rumus emasnya"
  S4_DIM_T_START: 472, // "2× tinggi" (15.902s)
  S4_DIM_L_START: 518, // "lebar pijakan" (17.421s)

  // Scene 5: 3D Morph 60° -> 35°
  S5_MORPH_START: 605,
  S5_MORPH_END: 695,
  S5_SHOE_STEP: 680,
  S5_SAFE_BADGE: 695, // "PAS & NYAMAN ✅"

  // Scene 6: Komparasi Orbit + Closing Pill
  S6_PILL: 882, // "Komen di bawah" (29.525s)
} as const;
