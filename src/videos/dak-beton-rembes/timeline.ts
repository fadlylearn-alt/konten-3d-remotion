import { VIDEO39_DURATION_FRAMES } from '../../data/video_39.subtitles';

export const VIDEO39_FPS = 30;
export const VIDEO39_TOTAL_FRAMES = VIDEO39_DURATION_FRAMES; // 1801 (60.03s @ 30fps)

/* Batas scene mengikuti cue public/audio/video_39.srt (30fps):
 * Cue 1-2   0.100 -  8.673s  Scene 1: Hook hujan turun & rembesan tembus plafon
 * Cue 3-4   8.673 - 18.593s  Scene 2: Split-screen Beton Polos vs Lapisan Membran
 * Cue 5    18.593 - 25.056s  Scene 3: Langkah 1/4 — Pori mikro sisa pengeringan beton
 * Cue 6    25.056 - 32.124s  Scene 4: Langkah 2/4 — Air tersedot lewat efek kapiler & retak rambut
 * Cue 7    32.124 - 39.340s  Scene 5: Langkah 3/4 — Cat menggelembung, jamur & karat besi
 * Cue 8    39.340 - 47.670s  Scene 6: Langkah 4/4 — Pelapisan waterproofing elastomer + serat fiber
 * Cue 9    47.670 - 52.490s  Scene 7A: Hasil akhir dak kedap air & dinding dalam kering bersih
 * Cue 10-11 52.490 - 58.195s (+1.8s buffer -> 60.03s) Scene 7B: Affiliate Product Showcase CTA
 */
export const V39_SCENES = {
  S1_HOOK: { start: 0, end: 260 },
  S2_COMPARE: { start: 260, end: 558 },
  S3_PORES: { start: 558, end: 752 },
  S4_CAPILLARY: { start: 752, end: 964 },
  S5_BLISTER: { start: 964, end: 1180 },
  S6_MEMBRANE: { start: 1180, end: 1430 },
  S7_RESULT: { start: 1430, end: VIDEO39_TOTAL_FRAMES },
} as const;

export const V39_CUES = {
  // Scene 1
  S1_DIVE: 48, // ~1.6s kamera menukik mulus ke penampang cutaway
  S1_SEEP_DRIP: 112, // ~3.7s air rembes menetes di plafon dalam & bercak lembap
  S1_CALLOUT: 185, // ~6.17s LeaderCallout REMBESAN KAPILER

  // Scene 2
  S2_BAD_SIDE: 260, // 8.67s Panel atas Beton Polos rembes
  S2_BAD_PEEL: 356, // ~11.87s badge REMBES & NGELUPAS!
  S2_GOOD_SIDE: 433, // 14.44s Panel bawah Lapisan Membran
  S2_FOUR_STEPS: 495, // ~16.50s pill amber 4 LANGKAH SOLUSI

  // Scene 3
  S3_XRAY: 574, // ~19.13s dak beton jadi semi-transparan matrix
  S3_EVAPORATE: 604, // ~20.13s uap putih naik saat beton mengering
  S3_PORE_GLOW: 636, // ~21.20s jaringan pori menyala redup
  S3_DATACARD: 646, // ~21.53s kartu data PORI MIKRO BETON

  // Scene 4
  S4_RAIN_CRACK: 772, // ~25.73s rintik hujan + retak rambut terbuka
  S4_CAPILLARY_FLOW: 815, // ~27.17s partikel air biru-cyan tersedot turun lewat pori
  S4_CALLOUT: 856, // ~28.53s LeaderCallout GAYA KAPILER

  // Scene 5
  S5_VAPOR_PUSH: 988, // ~32.93s panah tekanan uap air mendorong cat dari belakang
  S5_BLISTER_PEEL: 1024, // ~34.13s cat menggelembung & mengelupas
  S5_MOLD_RUST: 1068, // ~35.60s bercak jamur di dinding + karat besi tulangan
  S5_PUNCH: 1094, // ~36.47s PunchPill LEMBAP & BERJAMUR!

  // Scene 6
  S6_PRIMER_ROLL: 1192, // ~39.73s kuas rol mengoleskan lapisan primer menutup pori
  S6_FIBER_LAY: 1255, // ~41.83s jaring serat fiber putih membentang menutupi retak rambut
  S6_MEMBRANE_COAT: 1312, // ~43.73s lapisan akhir cat waterproofing elastomer terhampar + melentur
  S6_FLEX_TEST: 1364, // ~45.47s simulasi muai susut beton & pantulan hujan
  S6_CALLOUT: 1335, // ~44.50s LeaderCallout MEMBRAN ELASTOMER + FIBER

  // Scene 7
  S7_SKY_CLEAR: 1445, // ~48.17s langit berangsur cerah, hujan meluncur jatuh di dak
  CTA_START: 1575, // 52.50s "Mau link cat anti bocor plus serat fibernya?..."
  END: VIDEO39_TOTAL_FRAMES,
} as const;

/** Tahap stepper 1..4 (0 = belum ada stepper). */
export const V39_STEP_AT = {
  1: V39_SCENES.S3_PORES.start,
  2: V39_SCENES.S4_CAPILLARY.start,
  3: V39_SCENES.S5_BLISTER.start,
  4: V39_SCENES.S6_MEMBRANE.start,
} as const;

export const V39_STEP_END = V39_SCENES.S7_RESULT.start;

/* ------------------------------------------------------------------ */
/* Kontrak geometri diorama rumah 2 lapis (dipakai World3D & kamera)  */
/* ------------------------------------------------------------------ */
export const ROOF_WORLD = {
  /** Lebar total penampang sudut rumah: x -5.4 .. +5.4, kedalaman z -6.4 .. 0 (cutaway di z = 0) */
  X_MIN: -5.4,
  X_MAX: 5.4,
  Z_BACK: -6.4,
  Z_CUT: 0,

  /** Elevasi vertikal penuh agar mengisi frame bawah 9:16 secara proporsional */
  FOUNDATION_BOTTOM_Y: -5.2,
  GROUND_FLOOR_BOTTOM_Y: -3.7,
  GROUND_FLOOR_TOP_Y: -3.1,
  INTERIOR_FLOOR_Y: -3.02,

  /** Ruang dalam rumah (tinggi lega agar plafon, dinding dalam, & gelembung cat jelas) */
  CEILING_Y: 0.45,
  SLAB_BOTTOM_Y: 0.55,
  SLAB_TOP_Y: 1.55,
  SCREED_TOP_Y: 1.72,
  PARAPET_TOP_Y: 2.35,
} as const;
