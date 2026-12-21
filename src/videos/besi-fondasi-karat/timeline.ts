import { VIDEO51_DURATION_FRAMES } from '../../data/video_51.subtitles';

export const VIDEO51_FPS = 30;
export const VIDEO51_TOTAL_FRAMES = VIDEO51_DURATION_FRAMES; // 1111 frames (36.529s + 0.5s tail)

/* Sinkronisasi 6 adegan dinamis dengan public/audio/video_51.srt (30fps):
 * Cue 1-3   :  0.000 -  6.380s (f   0 - 191) : Scene 1 — Hook Isometrik Galian Fondasi + Besi Jatuh ke Lumpur & Mulai Karat
 * Cue 4-5   :  6.380 -  9.520s (f 191 - 286) : Scene 2 — Coran Tutup Atas + Meme #1 Freeze-Frame "KETUTUP BETON AMAN BOS! ✅" (f 229)
 * Cue 6-7   :  9.520 - 14.580s (f 286 - 437) : Scene 3 — Low-Angle Macro X-Ray Air Tanah Meresap ke Besi Telanjang
 * Cue 8-10  : 14.580 - 22.180s (f 437 - 665) : Scene 4 — Macro Close-Up Karat Melar 4× Meledakkan Beton + Meme #2 "BOM WAKTU" (f 576)
 * Cue 11-12 : 22.180 - 30.180s (f 665 - 905) : Scene 5 — 3D Step-Up Assembly: Lantai Kerja 5 cm + 4 Tahu Beton + Besi Terbungkus Rapat
 * Cue 13-14 : 30.180 - 37.033s (f 905 -1111) : Scene 6 — Dynamic Orbit Komparasi Cepat + Pill CTA Bersih (+0.5s tail)
 */
export const V51_SCENES = {
  S1_HOOK: { start: 0, end: 191 },
  S2_MEME_COVER: { start: 191, end: 286 },
  S3_XRAY_SEEP: { start: 286, end: 437 },
  S4_RUST_SPALL: { start: 437, end: 665 },
  S5_ASSEMBLY: { start: 665, end: 905 },
  S6_ORBIT_COMPARE: { start: 905, end: VIDEO51_TOTAL_FRAMES },
} as const;

export const V51_CUES = {
  // Scene 1: Hook Isometrik Galian + Besi jatuh ke tanah becek
  S1_IMPACT: 2,
  S1_DROP_START: 10,
  S1_DROP_END: 32,
  S1_RUST_START: 132, // "tapi sedekah besi buat karat!"

  // Scene 2: Beton mulai menutupi + Meme #1 Freeze-Frame ("tenang bos" = 7.62s -> f229)
  S2_POUR_START: 193,
  S2_POUR_END: 230,
  S2_MEME_SNAP: 229,
  S2_FREEZE_END: 271, // ~1.4s freeze + desaturate + screen shake

  // Scene 3: Low-Angle Macro X-Ray air tanah meresap naik
  S3_SEEP_START: 311, // "air tanah langsung meresap masuk"
  S3_LABEL_POP: 334,

  // Scene 4: Macro Close-Up karat melar 4× + beton pecah spalling
  S4_RUST_START: 440, // "Begitu besi berkarat,"
  S4_EXPAND_START: 489, // "volumenya melar 4× lipat,"
  S4_IMPACT: 492,
  S4_CRACK_SNAP: 558, // "mendorong beton dari dalam sampai pecah!"
  S4_MEME2_POP: 576, // Pop-up meme singkat: "BOM WAKTU DI BAWAH RUMAH"

  // Scene 5: 3D Step-Up Assembly
  S5_LEAN_START: 695, // "lantai kerja 5 cm"
  S5_LEAN_POP: 702,
  S5_DECKING_START: 760, // "lalu ganjal pakai tahu beton"
  S5_DECKING_POP: 772,
  S5_REBAR_START: 792,
  S5_COVER_START: 824, // "biar besi terbungkus rapat."

  // Scene 6: Dynamic Orbit Komparasi Cepat + Pill CTA
  S6_CTA_POP: 1024, // "Komen di bawah, dan follow biar nggak boncos!"
} as const;
