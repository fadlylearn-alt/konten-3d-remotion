import { VIDEO32_DURATION_FRAMES } from '../../data/video_32.subtitles';

export const VIDEO32_FPS = 30;
export const VIDEO32_TOTAL_FRAMES = VIDEO32_DURATION_FRAMES; // 1703

/* Batas 7 scene eksak mengikuti public/audio/video_32.srt (30fps):
 * Cue 1-2   0.100 - 10.604 : Hook menara 828m di atas pasir gurun
 * Cue 3-4  10.604 - 22.401 : Split-screen pondasi biasa vs pondasi rakit bertiang
 * Cue 5    22.401 - 28.420 : Langkah 1 pengeboran 192 tiang beton 50m
 * Cue 6    28.420 - 35.329 : Langkah 2 gaya gesek samping (skin friction)
 * Cue 7    35.329 - 41.354 : Langkah 3 pelat rakit beton Y
 * Cue 8    41.354 - 47.227 : Langkah 4 distribusi beban merata
 * Cue 9-10 47.227 - 55.231 + 1.5s : Hasil akhir & End CTA bersih
 */
export const V32_SCENES = {
  S1_HOOK: { start: 0, end: 318 },
  S2_COMPARE: { start: 318, end: 672 },
  S3_PILES: { start: 672, end: 853 },
  S4_FRICTION: { start: 853, end: 1060 },
  S5_RAFT_Y: { start: 1060, end: 1241 },
  S6_SPREAD: { start: 1241, end: 1417 },
  S7_RESULT: { start: 1417, end: VIDEO32_TOTAL_FRAMES },
} as const;

export const V32_CUES = {
  S1_RULER_828: 42,       // 1.4s garis ukur vertikal 828 meter
  S1_DIVE: 138,           // 4.6s kamera menukik ke penampang pasir gurun
  S1_SOIL_CALLOUT: 190,   // 6.3s TANAH PASIR GURUN / Tanpa dasar batu keras
  S2_TILT_START: 348,     // 11.6s menara biasa miring & ambles
  S2_AMBLES: 432,         // 14.4s AMBLES & MIRING!
  S2_RAFT_FOCUS: 527,     // 17.55s PILED RAFT + 4 TAHAP PRESISI
  S3_DRILL_START: 682,    // pengeboran 192 tiang bergelombang
  S3_DATA_CARD: 730,      // 192 TIANG BOR / 50m
  S4_UP_ARROWS: 928,      // 30.9s panah cyan skin friction di sisi tiang
  S4_CALLOUT: 955,        // SKIN FRICTION
  S5_RAFT_DROP: 1072,     // pelat rakit Y turun mengunci kepala tiang
  S5_CALLOUT: 1125,       // PELAT RAKIT (RAFT) / Tebal 3,7 m · Bentuk huruf Y
  S6_FLOW_DOWN: 1252,     // partikel beban menyebar rata ke sayap Y & tiang
  S6_PUNCH: 1338,         // BEBAN TERBAGI MERATA!
  S7_WIND_PILL: 1445,     // TEGAK DI ATAS PASIR TANPA BATU KERAS
  CTA_START: 1572,        // 52.40s sembunyikan karaoke subtitle + tampilkan End CTA
  END: VIDEO32_TOTAL_FRAMES,
} as const;

export const V32_STEP_AT = {
  1: V32_SCENES.S3_PILES.start,
  2: V32_SCENES.S4_FRICTION.start,
  3: V32_SCENES.S5_RAFT_Y.start,
  4: V32_SCENES.S6_SPREAD.start,
} as const;

export const V32_STEP_END = V32_SCENES.S7_RESULT.start;

/* Kontrak geometri diorama gurun & pondasi Burj Khalifa */
export const DESERT = {
  X_MIN: -11.5,
  X_MAX: 11.5,
  Z_BACK: -8.5,
  Z_CUT: 2.2,
  GROUND_Y: 0,
  SOIL_BOTTOM_Y: -11.5, // cutaway dalam agar mengisi frame bawah penuh
  PILE_TOP_Y: -0.55,
  PILE_LEN: 6.4,        // tembus pasir & kapur lunak, BERHENTI sebelum batu keras (y=-9.2)
  RAFT_THICKNESS: 0.72, // pelat rakit tebal (~3.7m-4m skala visual)
} as const;
