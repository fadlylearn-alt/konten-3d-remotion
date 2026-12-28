import { VIDEO68_DURATION_FRAMES } from '../../data/video_68.subtitles';

export const VIDEO68_FPS = 30;
export const VIDEO68_TOTAL_FRAMES = VIDEO68_DURATION_FRAMES; // ceil((82.361 + 0.5) * 30) = 2486 frames

/**
 * Sinkronisasi 5 scene utama terhadap public/audio/video_68.srt (30fps):
 *
 * SCENE 1 — HOOK: ATRIUM HOTEL & DUA JEMBATAN LANGIT (f 0 – 484 | 0.00s – 16.14s)
 *   Cue  1- 8 ( 0.00 -  9.86s | f    0 -  296): "Tahun 1981 di Amerika Serikat, dua jembatan langit gantung di dalam lobi Hotel Hyatt Regency mendadak runtuh saat pesta dansa berlangsung."
 *   Cue  9-12 (10.36 - 15.84s | f  311 -  475): "Penyebabnya bukan gempa atau material palsu, melainkan satu revisi kecil di gambar kerja!"
 *
 * SCENE 2 — TRUE FRONT-OPEN CUTAWAY: DESAIN ASLI 1 BATANG MENERUS (f 484 – 996 | 16.14s – 33.20s)
 *   Cue 13-20 (16.14 - 23.74s | f  484 -  712): "Pada desain awal insinyur struktur, jembatan lantai 4 dan lantai 2 digantung ke atap memakai satu batang besi panjang yang menerus."
 *   Cue 21-28 (24.10 - 32.96s | f  723 -  989): "Dengan desain ini, mur penahan di bawah balok lantai 4 cuma menanggung berat lantai 4 saja, sementara lantai 2 ditahan mur terpisah di bawahnya."
 *
 * SCENE 3 — REVISI LAPANGAN: 2 BATANG TERPISAH & BEBAN 200% (f 996 – 1804 | 33.20s – 60.14s)
 *   Cue 29-32 (33.20 - 38.82s | f  996 - 1165): "Tapi karena batang panjang dianggap ribet dipasang di lapangan, kontraktor mengusulkan revisi sederhana:"
 *   Cue 33-38 (39.54 - 46.84s | f 1186 - 1405): "menggantinya jadi dua batang besi terpisah, di mana jembatan lantai 2 ikut digantung langsung ke balok lantai 4. Kelihatannya sepele,"
 *   Cue 39-40 (47.28 - 49.62s | f 1418 - 1489): "tapi secara fisika ini fatal!"
 *   Cue 41-49 (50.04 - 60.14s | f 1501 - 1804): "Mur penahan di lantai 4 mendadak harus menanggung beban lantai 4 ditambah seluruh beban lantai 2 sekaligus, alias naik 2 kali lipat menjadi 200 persen!"
 *
 * SCENE 4 — SIMULASI MEKANIS KEGAGALAN PULL-THROUGH (f 1804 – 1990 | 60.14s – 66.32s)
 *   Cue 50-53 (60.14 - 66.04s | f 1804 - 1981): "Saat lobi dipadati tamu, mur baja itu tak sanggup menahan beban ganda lalu jebol menembus balok."
 *
 * SCENE 5 — CLOSING: ATURAN EMAS TEKNIK SIPIL (f 1990 – 2486 | 66.32s – 82.86s)
 *   Cue 54-60 (66.32 - 75.56s | f 1990 - 2267): "Sejak tragedi ini, dunia teknik sipil mengunci satu aturan emas: revisi sekecil apa pun di lapangan wajib dihitung ulang resmi oleh insinyur struktur."
 *   Cue 61-66 (75.96 - 82.06s | f 2279 - 2462): "Pernah nemu kasus tukang ubah desain tanpa izin di proyek? Tulis di komentar, dan follow Dikit Lagi Engineer!"
 */

export const V68_SCENES = {
  S1_HOOK: { start: 0, end: 484 },
  S2_ORIGINAL: { start: 484, end: 996 },
  S3_REVISION: { start: 996, end: 1804 },
  S4_FAILURE: { start: 1804, end: 1990 },
  S5_CLOSING: { start: 1990, end: VIDEO68_TOTAL_FRAMES },
} as const;

export const V68_CUES = {
  // Scene 1: Hook Atrium & Dua Jembatan Langit
  S1_WHOOSH_SFX: 2,
  S1_TITLE_BADGE_IN: 8,         // "HYATT REGENCY · 1981"
  S1_FATAL_BADGE_IN: 310,       // "1 REVISI KECIL = FATAL"
  S1_FATAL_WHOOSH_SFX: 312,

  // Scene 2: True Front-Open Cutaway — Desain Asli (1 Batang Menerus — AMAN)
  S2_WHOOSH_SFX: 484,
  S2_CUTAWAY_START: 492,
  S2_CUTAWAY_END: 542,
  S2_DESIGN_BADGE_IN: 500,      // "DESAIN ASLI · 1 BATANG MENERUS"
  S2_SAFE_ARROW_START: 718,
  S2_SAFE_ARROW_END: 758,
  S2_SAFE_POP_SFX: 726,
  S2_LOAD_BADGE_IN: 724,        // "BEBAN MUR = 1x (AMAN)"
  S2_L4_CALLOUT_IN: 745,        // "BEBAN 1x (LANTAI 4 SAJA)"
  S2_L2_CALLOUT_IN: 896,        // "BEBAN 1x (LANTAI 2)"

  // Scene 3: Revisi Lapangan (2 Batang Terpisah — BEBAN 200%)
  S3_WHOOSH_SFX: 1180,
  S3_SPLIT_START: 1180,         // Animasi potong 1 batang -> 2 batang terpisah
  S3_SPLIT_END: 1278,
  S3_REV_BADGE_IN: 1098,        // "REVISI: 2 BATANG TERPISAH"
  S3_FATAL_BADGE_IN: 1418,      // "SECARA FISIKA = FATAL!"
  S3_DANGER_ARROW_START: 1416,
  S3_DANGER_ARROW_END: 1468,
  S3_DANGER_WHOOSH_SFX: 1420,
  S3_DOUBLE_BADGE_IN: 1506,     // "BEBAN MUR NAIK 2x (200%)!"
  S3_DOUBLE_POP_SFX: 1732,      // Emphasis tepat di "200 persen!"

  // Scene 4: Simulasi Mekanis Pull-Through
  S4_FAIL_START: 1858,
  S4_FAIL_END: 1986,
  S4_FAIL_BADGE_IN: 1850,       // "PULL-THROUGH FAILURE"
  S4_CRACK_SFX: 1898,           // Pelat bawah balok kotak mulai melengkung terbuka
  S4_IMPACT_SFX: 1940,          // Mur jebol lepas menembus celah balok kotak

  // Scene 5: Closing Aturan Emas Teknik Sipil
  S5_RESET_START: 1990,
  S5_RESET_END: 2048,
  S5_WHOOSH_SFX: 1992,
  S5_BLUEPRINT_START: 2000,
  S5_BLUEPRINT_END: 2065,
  S5_RULE_BADGE_IN: 2048,       // "REVISI LAPANGAN = WAJIB HITUNG ULANG"
  S5_CHECK_START: 2110,
  S5_CHECK_END: 2158,
  S5_CHECK_POP_SFX: 2116,
  S5_CTA_POP: 2406,             // "FOLLOW DIKIT LAGI ENGINEER!"
  S5_CTA_POP_SFX: 2408,
} as const;
