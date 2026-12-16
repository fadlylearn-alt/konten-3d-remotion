import { VIDEO35_DURATION_FRAMES } from '../../data/video_35.subtitles';

export const VIDEO35_FPS = 30;
export const VIDEO35_TOTAL_FRAMES = VIDEO35_DURATION_FRAMES; // 1647

/* Batas 7 scene eksak mengikuti public/audio/video_35.srt (30fps):
 * Cue 1     0.100 -  5.927 : Hook jembatan melayang tanpa perancah
 * Cue 2-3   5.877 - 18.377 : Split-screen perancah biasa vs kantilever seimbang
 * Cue 4    18.377 - 24.670 : Langkah 1 pilar utama sebagai poros tumpuan
 * Cue 5    24.670 - 31.477 : Langkah 2 pengecoran seimbang kiri & kanan
 * Cue 6    31.477 - 37.852 : Langkah 3 tarikan kabel baja post-tensioning
 * Cue 7    37.852 - 45.397 : Langkah 4 segmen pengunci di tengah jurang
 * Cue 8-9  45.397 - 53.367 + 1.5s : Hasil akhir & End CTA bersih
 */
export const V35_SCENES = {
  S1_HOOK: { start: 0, end: 178 },
  S2_COMPARE: { start: 178, end: 551 },
  S3_PIER: { start: 551, end: 740 },
  S4_BALANCE: { start: 740, end: 944 },
  S5_TENDONS: { start: 944, end: 1136 },
  S6_CLOSURE: { start: 1136, end: 1362 },
  S7_RESULT: { start: 1362, end: VIDEO35_TOTAL_FRAMES },
} as const;

export const V35_CUES = {
  S1_RULER: 42,             // garis ukur vertikal JURANG > 100 METER
  S1_CALLOUT: 75,           // BALANCED CANTILEVER / Dibangun menggantung tanpa perancah
  S2_COLLAPSE: 225,         // menara perancah ambruk disapu arus sungai
  S2_RAWAN_RUBUH: 288,      // RAWAN RUBUH!
  S2_CANTILEVER_FOCUS: 378, // 12.602s KANTILEVER SEIMBANG + 4 LANGKAH PRESISI
  S3_PIER_GLOW: 575,        // panah gaya vertikal turun dari kepala pilar ke fondasi
  S3_CALLOUT: 615,          // PILAR POROS UTAMA
  S4_SEGMENTS_GROW: 752,    // pasangan segmen 1..4 tumbuh seimbang kiri-kanan + form traveler
  S4_DATA_CARD: 818,        // BEBAN KIRI = BEBAN KANAN
  S5_XRAY_SHELL: 955,       // beton semi-transparan menampakkan tendon emas
  S5_CALLOUT: 1015,         // KABEL POST-TENSION
  S6_GAP_DROP: 1170,        // segmen pengunci masuk di tengah jurang
  S6_BOTTOM_LOCK: 1230,     // kabel kontinuitas bawah mengunci utuh
  S6_PUNCH: 1275,           // TERSAMBUNG UTUH!
  S7_PILL: 1405,            // MELAYANG RATUSAN METER DI ATAS JURANG
  CTA_START: 1516,          // 50.534s sembunyikan karaoke subtitle + End CTA bersih
  END: VIDEO35_TOTAL_FRAMES,
} as const;

export const V35_STEP_AT = {
  1: V35_SCENES.S3_PIER.start,
  2: V35_SCENES.S4_BALANCE.start,
  3: V35_SCENES.S5_TENDONS.start,
  4: V35_SCENES.S6_CLOSURE.start,
} as const;

export const V35_STEP_END = V35_SCENES.S7_RESULT.start;

export const BRIDGE = {
  X_MIN: -14.0,
  X_MAX: 14.0,
  PIER_L_X: -5.6,
  PIER_R_X: 5.6,
  DECK_Y: 4.8,        // elevasi jalan raya di atas jurang
  RIVER_Y: -5.6,      // muka air sungai di dasar jurang
  BOTTOM_Y: -11.2,    // potongan jurang dalam mengisi frame bawah penuh
  SEG_W: 1.15,
  SEG_COUNT: 4,       // 4 segmen per sisi pilar (5.6 - 4*1.15 = +-1.0..0.42 -> celah closure di tengah!)
} as const;
