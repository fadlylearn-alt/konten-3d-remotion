import { VIDEO36_DURATION_FRAMES } from '../../data/video_36.subtitles';

export const VIDEO36_FPS = 30;
export const VIDEO36_TOTAL_FRAMES = VIDEO36_DURATION_FRAMES; // 1673

/* Batas 7 scene eksak mengikuti public/audio/video_36.srt (30fps):
 * Cue 1     0.100 -  6.868 : Hook bendungan tipis melengkung menahan jutaan ton air
 * Cue 2-3   6.818 - 19.026 : Split-screen dinding lurus vs bendungan lengkung
 * Cue 4    19.026 - 25.193 : Prinsip 1 tekanan hidrostatis segitiga makin dalam makin besar
 * Cue 5    25.193 - 31.874 : Prinsip 2 lengkungan cembung ubah gaya bengkok jadi gaya tekan murni
 * Cue 6    31.874 - 38.670 : Prinsip 3 penyaluran gaya tekan ke abutment tebing batu ngarai
 * Cue 7    38.670 - 46.636 : Prinsip 4 efek jepit makin kokoh & hemat beton 70%
 * Cue 8-9  46.636 - 54.243 + 1.5s : Hasil akhir spillway & End CTA bersih (3.5s terakhir)
 */
export const V36_SCENES = {
  S1_HOOK: { start: 0, end: 206 },
  S2_COMPARE: { start: 206, end: 571 },
  S3_PRESSURE: { start: 571, end: 756 },
  S4_ARCH: { start: 756, end: 956 },
  S5_ABUTMENT: { start: 956, end: 1160 },
  S6_CLAMP: { start: 1160, end: 1399 },
  S7_RESULT: { start: 1399, end: VIDEO36_TOTAL_FRAMES },
} as const;

export const V36_CUES = {
  S1_PILL: 40,              // pill tinggi/volume waduk
  S1_CALLOUT: 82,           // ARCH DAM (BENDUNGAN LENGKUNG)
  S2_BOW_CRACK: 250,        // dinding lurus melendut + retak merah + air bocor
  S2_RETAK_JEBOL: 315,      // RETAK & JEBOL!
  S2_ARCH_FOCUS: 401,       // 13.375s DINDING LENGKUNG + 4 PRINSIP CERDAS
  S3_ARROWS: 590,           // segitiga panah tekanan hidrostatis
  S3_DATA_CARD: 642,        // TEKANAN HIDROSTATIS
  S4_ARCH_FLOW: 775,        // panah air berbelok jadi aliran tekan amber sepanjang busur
  S4_CALLOUT: 830,          // GAYA TEKAN MURNI
  S5_XRAY_CLIFF: 970,       // tebing granit semi-transparan + gaya masuk abutment
  S5_REACTION: 1015,        // panah reaksi gunung biru-hijau
  S5_CALLOUT: 1045,         // ABUTMENT TEBING BATU
  S6_CLAMP_SURGE: 1185,     // air naik + busur menjepit makin rapat
  S6_COMPARE_CARD: 1255,    // kartu perbandingan BENDUNGAN GRAVITASI vs LENGKUNG
  S6_PUNCH: 1310,           // HEMAT BETON 70%!
  S7_SPILLWAY: 1410,        // pintu pelimpah air mengalir ke sungai hilir
  S7_PILL: 1445,            // TAHAN LAUTAN AIR PULUHAN TAHUN
  CTA_START: 1568,          // 3.5 detik terakhir (1673 - 105): Karaoke Subtitle hilang total + End CTA
  END: VIDEO36_TOTAL_FRAMES,
} as const;

export const V36_STEP_AT = {
  1: V36_SCENES.S3_PRESSURE.start,
  2: V36_SCENES.S4_ARCH.start,
  3: V36_SCENES.S5_ABUTMENT.start,
  4: V36_SCENES.S6_CLAMP.start,
} as const;

export const V36_STEP_END = V36_SCENES.S7_RESULT.start;

/* Dimensi dunia 3D bendungan lengkung dalam ngarai V-gorge */
export const DAM = {
  BASE_Y: -3.6,       // dasar sungai & fondasi dasar bendungan
  CREST_Y: 5.4,       // puncak bendungan (tinggi total = 9.0 unit)
  WATER_Y: 4.5,       // elevasi muka air waduk hulu (z < 0)
  TAILWATER_Y: -3.15, // elevasi sungai hilir dangkal (z > 0)
  BOTTOM_Y: -10.8,    // potongan batuan dasar ngarai mengisi frame bawah penuh
  ARCH_RADIUS: 8.6,   // radius kelengkungan busur beton
  ARCH_CENTER_Z: 6.7, // pusat lingkaran di hilir (+Z) sehingga busur cembung ke hulu (-Z)
  HALF_ANGLE: 0.92,   // +-52.7 deg -> bentang X ~ +-6.85 bertemu tebing granit kiri-kanan
  SEGMENTS: 26,
} as const;
