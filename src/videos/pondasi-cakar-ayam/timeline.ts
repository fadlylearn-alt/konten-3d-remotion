import { VIDEO29_DURATION_FRAMES } from '../../data/video_29.subtitles';

export const VIDEO29_FPS = 30;
export const VIDEO29_TOTAL_FRAMES = VIDEO29_DURATION_FRAMES; // 1385

// Batas scene mengikuti kalimat naskah pada public/audio/video_29.srt:
// Cue 1-2 (0.100s - 11.184s): hook landasan di atas rawa + penemuan cakar ayam
// Cue 3   (11.184s - 18.625s): masalah tanah lunak & mahalnya tiang pancang
// Cue 4   (18.625s - 27.102s): penemuan 1962 (pelat tipis + pipa beton)
// Cue 5   (27.102s - 36.613s): efek jepitan tanah (cakar)
// Cue 6   (36.613s - 45.090s + 1s): mengambang kokoh & mendunia
export const V29_SCENES = {
  S1_HOOK: { start: 0, end: 336 },
  S2_SOFT_SOIL: { start: 336, end: 559 },
  S3_INVENTION_1962: { start: 559, end: 813 },
  S4_CLAMP_EFFECT: { start: 813, end: 1098 },
  S5_FLOATING_WORLD: { start: 1098, end: VIDEO29_TOTAL_FRAMES },
} as const;

export const V29_CUES = {
  S1_QUESTION: 96, // 3.70s "di atas tanah rawa berlumpur"
  S1_ANSWER: 300, // 9.998s "pondasi cakar ayam."
  S1_PLANE_OFF: 250,
  S2_TILT: 352, // pelat mulai miring
  S2_SUNK: 432,
  S2_PILE_CROSS: 466, // 15.72s "sedangkan tiang pancang super..."
  S2_COST: 516, // 17.20s "...biayanya sangat mahal."
  S3_YEAR: 559, // 18.625s "Tahun 1962, Profesor Sediyatmo"
  S3_PLATE_LIFT: 662, // 22.07s pelat terangkat
  S3_PIPES: 723, // 24.11s "pipa-pipa beton vertikal berjarak rapat."
  S3_LABEL: 730,
  S4_FOCUS: 813,
  S4_PRESS: 903, // 30.07s "tanah di dalam dan luar pipa"
  S4_CLAMP: 943, // 31.41s "justru menjepit pipa beton"
  S4_GRIP: 1008, // 33.59s "daya cengkeram"
  S4_CLAW: 1047, // 34.88s "cakar ayam."
  S5_RING: 1105,
  S5_PLANE_TAKEOFF: 1232, // 41.06s "dan sistem ini dipakai"
  S5_THUMBS: 1312, // 43.5s "hingga puluhan negara di dunia."
} as const;
