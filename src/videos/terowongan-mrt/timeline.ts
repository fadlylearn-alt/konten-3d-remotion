import { VIDEO30_DURATION_FRAMES } from '../../data/video_30.subtitles';

export const VIDEO30_FPS = 30;
export const VIDEO30_TOTAL_FRAMES = VIDEO30_DURATION_FRAMES; // 1585

/* Batas scene mengikuti cue public/audio/video_30.srt (30fps):
 * Cue 1-2  0.100 -  9.843  hook kota + TBM
 * Cue 3-4  9.843 - 19.363  galian biasa vs TBM
 * Cue 5   19.363 - 26.227  langkah 1 tekanan muka galian
 * Cue 6   26.227 - 31.556  langkah 2 screw conveyor
 * Cue 7   31.556 - 37.590  langkah 3 cincin beton precast
 * Cue 8   37.590 - 43.104  langkah 4 grouting
 * Cue 9   43.104 - 48.340  hasil akhir
 * Cue 10  48.340 - 51.286  CTA
 */
export const V30_SCENES = {
  S1_HOOK: { start: 0, end: 295 },
  S2_COMPARE: { start: 295, end: 581 },
  S3_PRESSURE: { start: 581, end: 787 },
  S4_CONVEYOR: { start: 787, end: 947 },
  S5_RINGS: { start: 947, end: 1128 },
  S6_GROUT: { start: 1128, end: 1293 },
  S7_RESULT: { start: 1293, end: VIDEO30_TOTAL_FRAMES },
} as const;

export const V30_CUES = {
  S1_DIVE: 96, // 3.20s kamera mulai menukik ke bawah tanah
  S1_TBM_LABEL: 171, // 5.70s "Rahasianya ada pada pabrik berjalan raksasa"
  S1_TBM_NAME: 285, // 9.50s "bernama TBM."
  S2_BAD: 295, // 9.84s "Kalau memakai galian biasa"
  S2_COLLAPSE: 339, // 11.31s "tanah di atas kehilangan penopang"
  S2_AMBLES: 412, // 13.75s "langsung turun merusak bangunan"
  S2_TBM_SIDE: 451, // 15.03s "Sebaliknya, TBM bekerja otomatis"
  S2_FOUR_STEPS: 533, // 17.76s "empat langkah presisi"
  S3_STEP: 581, // 19.36s "Langkah pertama"
  S3_CUTTER: 608, // 20.25s "kepala bor raksasa berputar"
  S3_PRESSURE: 675, // 22.50s "sambil menjaga tekanan muka galian"
  S3_EQUAL: 728, // 24.27s "agar setara dengan tekanan tanah asli"
  S4_STEP: 787, // 26.23s "Langkah kedua"
  S4_SUCK: 841, // 28.05s "disedot keluar"
  S4_PIPE: 866, // 28.86s "lewat pipa ulir"
  S4_NOLEAK: 890, // 29.68s "tanpa mengurangi tekanan di depan"
  S5_STEP: 947, // 31.56s "Langkah ketiga"
  S5_ARM: 970, // 32.35s "lengan robot"
  S5_RING: 1013, // 33.75s "langsung menyusun cincin"
  S5_PRECAST: 1050, // 34.99s "beton precast"
  S5_KOKOH: 1117, // 37.25s "yang kokoh"
  S6_STEP: 1128, // 37.59s "Langkah keempat"
  S6_GAP: 1155, // 38.49s "celah kecil di luar cincin"
  S6_INJECT: 1194, // 39.81s "disuntik cairan semen"
  S6_HARDEN: 1254, // 41.79s "hingga mengeras"
  S6_LOCKED: 1268, // 42.27s "mengunci tanah"
  S7_START: 1293, // 43.10s "Hasilnya"
  S7_TRAIN: 1311, // 43.69s "terowongan melesat"
  S7_ROAD: 1365, // 45.50s "sementara jalan raya"
  S7_SAFE: 1421, // 47.37s "aman tanpa retak"
  CTA_START: 1450, // 48.34s "Struktur bawah tanah apa lagi"
  END: VIDEO30_TOTAL_FRAMES,
} as const;

/** Tahap stepper 1..4 (0 = belum ada stepper). */
export const V30_STEP_AT = {
  1: V30_SCENES.S3_PRESSURE.start,
  2: V30_SCENES.S4_CONVEYOR.start,
  3: V30_SCENES.S5_RINGS.start,
  4: V30_SCENES.S6_GROUT.start,
} as const;

export const V30_STEP_END = V30_SCENES.S7_RESULT.start;

/* ------------------------------------------------------------------ */
/* Kontrak geometri dunia (dipakai World3D, Tbm3D, dan kamera)         */
/* ------------------------------------------------------------------ */
export const WORLD = {
  /** Tanah: x -11..11, z -9..0 (bidang potong di z = 0), y -7..0 */
  X_MIN: -11,
  X_MAX: 11,
  Z_BACK: -9,
  Z_CUT: 0,
  GROUND_Y: 0,
  SOIL_BOTTOM_Y: -7,
  LAYER_TOP: -1.3, // topsoil 0 .. -1.3
  LAYER_MID: -3.4, // clay -1.3 .. -3.4, pasir -3.4 .. -7
  /** Sumbu terowongan (sejajar X) */
  TUNNEL_Y: -4.2,
  TUNNEL_Z: 0,
  RING_OUTER: 1.25,
  RING_INNER: 1.05,
  RING_WIDTH: 1.2,
  /** TBM: x 1.5 (ekor) .. 9.0 (muka), kepala bor di muka */
  TBM_X0: 1.5,
  TBM_X1: 9.0,
  TBM_R: 1.2,
  /** Tanah utuh di depan muka galian */
  FACE_X: 9.0,
} as const;
