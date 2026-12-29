import { VIDEO70_DURATION_FRAMES } from '../../data/video_70.subtitles';

export const VIDEO70_FPS = 30;
export const VIDEO70_TOTAL_FRAMES = VIDEO70_DURATION_FRAMES; // ceil((71.634 + 0.5) * 30) = 2165 frames

/**
 * Sinkronisasi 5 scene utama terhadap public/audio/video_70.srt (30fps):
 *
 * SCENE 1 — HOOK OUTDOOR MEGAH FALKIRK WHEEL (f 0 – 553 | 0.00s – 18.42s)
 *   Cue  1- 6 ( 0.00 -  7.44s | f    0 -  223): "Bagaimana cara mengangkat kapal besi beserta ratusan ton air setinggi 24 meter, atau setara gedung 8 lantai,"
 *   Cue  7- 9 ( 7.88 - 11.66s | f  236 -  350): "tapi cuma menghabiskan listrik setara menyalakan 8 teko air panas?"
 *   Cue 10-15 (11.92 - 18.00s | f  358 -  540): "Kenalan dengan Falkirk Wheel di Skotlandia, satu-satunya lift kapal berputar di dunia yang dibuka tahun 2002!"
 *
 * SCENE 2 — 11 PINTU AIR -> MASUK KAPAL & PUTAR 180° (f 553 – 1149 | 18.42s – 38.30s)
 *   Cue 16-22 (18.42 - 26.96s | f  553 -  809): "Sebelum lift ini ada, kapal yang mau berpindah antara dua kanal berbeda ketinggian harus melewati 11 pintu air yang memakan waktu hampir seharian penuh."
 *   Cue 23-25 (26.96 - 30.26s | f  809 -  908): "Kini kapal cukup masuk ke salah satu bak air raksasa,"
 *   Cue 26-31 (30.68 - 37.94s | f  920 - 1138): "lalu kincir baja ini berputar 180 derajat cuma dalam 4 menit dengan daya 1,5 kilowatt-jam saja!"
 *
 * SCENE 3 — TRUE FRONT-OPEN CUTAWAY: HUKUM ARCHIMEDES (f 1149 – 1682 | 38.30s – 56.08s)
 *   Cue 32-35 (38.30 - 43.18s | f 1149 - 1295): "Rahasia super hematnya bukan di motor listrik raksasa, melainkan Hukum Archimedes!"
 *   Cue 36-41 (43.86 - 49.92s | f 1316 - 1498): "Setiap kali kapal masuk ke dalam bak, kapal mendorong keluar air dengan berat yang persis sama dengan berat kapalnya sendiri."
 *   Cue 42-46 (50.36 - 56.08s | f 1511 - 1682): "Artinya, ada kapal ataupun kosong, berat sisi kiri dan kanan selalu seimbang sempurna!"
 *
 * SCENE 4 — CLOSE-UP MEKANISME RODA GIGI PLANET (f 1682 – 1934 | 56.08s – 64.48s)
 *   Cue 47-48 (56.08 - 58.70s | f 1682 - 1761): "Motor kecil di tengah tinggal memutar porosnya,"
 *   Cue 49-53 (58.96 - 64.48s | f 1769 - 1934): "sementara sistem roda gigi planet menjaga kedua bak tetap datar agar kapal tidak tumpah."
 *
 * SCENE 5 — CLOSING GOLDEN HOUR + BLUEPRINT ACCENT (f 1934 – 2165 | 64.48s – 72.17s)
 *   Cue 54-58 (64.78 - 68.26s | f 1943 - 2048): "Menurutmu, ini trik fisika paling elegan di dunia teknik sipil nggak?"
 *   Cue 59-61 (68.72 - 71.60s | f 2062 - 2148): "Tulis di komentar, dan follow Dikit Lagi Engineer!"
 */

export const V70_SCENES = {
  S1_HOOK: { start: 0, end: 553 },
  S2_ENTRY_ROTATE: { start: 553, end: 1149 },
  S3_ARCHIMEDES: { start: 1149, end: 1682 },
  S4_GEARS: { start: 1682, end: 1934 },
  S5_CLOSING: { start: 1934, end: VIDEO70_TOTAL_FRAMES },
} as const;

export const V70_CUES = {
  // Scene 1: Hook Outdoor Falkirk Wheel
  S1_WHOOSH_SFX: 2,
  S1_HEIGHT_BADGE_IN: 96,       // "BEDA TINGGI 24 M (8 LANTAI)"
  S1_RULER_IN: 96,
  S1_RULER_OUT: 234,
  S1_KETTLE_BADGE_IN: 236,      // "LISTRIK = 8 TEKO AIR!"
  S1_KETTLE_POP_SFX: 242,
  S1_INTRO_BADGE_IN: 358,       // "FALKIRK WHEEL · SKOTLANDIA"

  // Scene 2: 11 Pintu Air -> Kapal Masuk & Kincir Berputar 180°
  S2_WHOOSH_SFX: 553,
  S2_OLD_BADGE_IN: 558,         // "DULU: 11 PINTU AIR"
  S2_BOAT_IN_START: 790,        // Kapal mulai meluncur ke dalam bak bawah
  S2_BOAT_IN_END: 896,
  S2_GATE_CLOSE_START: 890,     // Pintu air baja depan & belakang menutup rapat
  S2_GATE_CLOSE_END: 924,
  S2_ROTATE_BADGE_IN: 920,      // "4 MENIT · 1,5 kWh"
  S2_ROTATE_START: 924,
  S2_ROTATE_END: 1140,
  S2_MECH_WHOOSH_SFX: 932,

  // Scene 3: True Front-Open Cutaway — Prinsip Hukum Archimedes
  S3_WHOOSH_SFX: 1149,
  S3_TO_HORIZ_START: 1149,      // Kembali mulus ke posisi horizontal (90°) untuk perbandingan kiri vs kanan
  S3_TO_HORIZ_END: 1218,
  S3_ARCH_BADGE_IN: 1158,       // "HUKUM ARCHIMEDES"
  S3_CUTAWAY_START: 1185,
  S3_CUTAWAY_END: 1245,
  S3_SPILL_START: 1320,         // Animasi air terdorong keluar kanan saat kapal masuk
  S3_SPILL_END: 1485,
  S3_SPILL_BADGE_IN: 1330,      // "AIR TUMPAH = BERAT KAPAL"
  S3_BAL_BADGE_IN: 1510,        // "SISI KIRI = SISI KANAN (SEIMBANG 100%)"
  S3_BAL_POP_SFX: 1518,

  // Scene 4: Close-Up Mekanisme Roda Gigi Planet
  S4_WHOOSH_SFX: 1682,
  S4_GEAR_CUTAWAY_START: 1688,
  S4_GEAR_CUTAWAY_END: 1742,
  S4_GEAR_ROTATE_START: 1692,   // Lanjut putar 90° -> 180° sambil menampilkan 5 roda gigi bertautan
  S4_GEAR_ROTATE_END: 1930,
  S4_GEAR_BADGE_IN: 1696,       // "RODA GIGI PLANET (5 GEAR)"
  S4_FLAT_BADGE_IN: 1828,       // "BAK SELALU 0° DATAR"
  S4_FLAT_POP_SFX: 1834,

  // Scene 5: Closing Golden Hour Skotlandia + Blueprint Accent
  S5_WHOOSH_SFX: 1934,
  S5_GATE_OPEN_START: 1938,     // Gerbang belakang Caisson A terbuka rata dengan akuaduk atas
  S5_GATE_OPEN_END: 1966,
  S5_BOAT_EXIT_START: 1954,     // Kapal meluncur keluar melanjutkan pelayaran di kanal atas
  S5_BOAT_EXIT_END: 2152,
  S5_GOLDEN_START: 1934,
  S5_GOLDEN_END: 2020,
  S5_BLUEPRINT_START: 1944,
  S5_BLUEPRINT_END: 2010,
  S5_RULE_BADGE_IN: 1948,       // "HUKUM ARCHIMEDES + RODA GIGI PLANET"
  S5_CTA_POP: 2066,             // "FOLLOW DIKIT LAGI ENGINEER!"
  S5_CTA_POP_SFX: 2070,
} as const;
