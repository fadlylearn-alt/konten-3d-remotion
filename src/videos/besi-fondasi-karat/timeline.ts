import { VIDEO51_DURATION_FRAMES } from '../../data/video_51.subtitles';

export const VIDEO51_FPS = 30;
export const VIDEO51_TOTAL_FRAMES = VIDEO51_DURATION_FRAMES; // exact ceil((36.409 + 0.5) * 30) = 1108 frames

/* Sinkronisasi 6 adegan dinamis dengan public/audio/video_51.srt hasil VO CapCut (30fps):
 * Cue 1-5   :  0.000 -  6.900s (f   0 - 214) : Scene 1 — Hook Isometrik Galian Fondasi + Besi Jatuh ke Lumpur & Mulai Karat
 * Cue 6-8   :  7.120 - 11.320s (f 214 - 354) : Scene 2 — Coran Tutup Atas + Meme #1 Freeze-Frame "KETUTUP BETON AMAN BOS! ✅" (f 262)
 * Cue 9-12  : 11.800 - 16.280s (f 354 - 494) : Scene 3 — Low-Angle Macro X-Ray Air Tanah Meresap ke Besi Telanjang
 * Cue 13-17 : 16.460 - 22.160s (f 494 - 674) : Scene 4 — Macro Close-Up Karat Melar 4× Meledakkan Beton + Meme #2 "BOM WAKTU" (f 618)
 * Cue 18-23 : 22.480 - 29.060s (f 674 - 872) : Scene 5 — 3D Step-Up Assembly: Lantai Kerja 5 cm + 4 Tahu Beton + Besi Terbungkus Rapat
 * Cue 24-29 : 29.060 - 36.170s (f 872 -1108) : Scene 6 — Dynamic Orbit Komparasi Cepat + Pill CTA Bersih (+0.5s tail)
 */
export const V51_SCENES = {
  S1_HOOK: { start: 0, end: 214 },
  S2_MEME_COVER: { start: 214, end: 354 },
  S3_XRAY_SEEP: { start: 354, end: 494 },
  S4_RUST_SPALL: { start: 494, end: 674 },
  S5_ASSEMBLY: { start: 674, end: 872 },
  S6_ORBIT_COMPARE: { start: 872, end: VIDEO51_TOTAL_FRAMES },
} as const;

export const V51_CUES = {
  // Scene 1: Hook Isometrik Galian + Besi jatuh ke tanah becek
  S1_IMPACT: 2,
  S1_DROP_START: 8,
  S1_DROP_END: 30,
  S1_RUST_START: 150, // "tapi sedekah besi buat karat!" (5.00s)

  // Scene 2: Beton mulai menutupi + Meme #1 Freeze-Frame ("tenang bos" = 8.72s -> f262)
  S2_POUR_START: 216,
  S2_POUR_END: 261,
  S2_MEME_SNAP: 262,
  S2_FREEZE_END: 304, // ~1.4s freeze + desaturate + screen shake

  // Scene 3: Low-Angle Macro X-Ray air tanah meresap naik
  S3_SEEP_START: 382, // "langsung meresap masuk" (~12.73s)
  S3_LABEL_POP: 396, // (~13.20s)

  // Scene 4: Macro Close-Up karat melar 4× + beton pecah spalling
  S4_RUST_START: 496, // "Begitu besi berkarat," (16.53s)
  S4_EXPAND_START: 537, // "volumenya melar 4×" (17.90s)
  S4_IMPACT: 540,
  S4_CRACK_SNAP: 591, // "mendorong beton dari dalam sampai pecah!" (19.70s)
  S4_MEME2_POP: 618, // Pop-up meme singkat: "BOM WAKTU DI BAWAH RUMAH" (20.60s)

  // Scene 5: 3D Step-Up Assembly
  S5_LEAN_START: 706, // "wajib kasih lantai kerja 5 cm," (23.54s)
  S5_LEAN_POP: 716,
  S5_DECKING_START: 776, // "lalu ganjal pakai tahu beton," (25.86s)
  S5_DECKING_POP: 794,
  S5_REBAR_START: 812,
  S5_COVER_START: 832, // "biar besi terbungkus rapat." (27.72s)

  // Scene 6: Dynamic Orbit Komparasi Cepat + Pill CTA
  S6_CTA_POP: 999, // "Komen di bawah, dan follow biar nggak boncos!" (33.31s)
} as const;
