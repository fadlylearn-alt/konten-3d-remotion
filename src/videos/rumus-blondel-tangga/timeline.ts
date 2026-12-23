import { VIDEO56_DURATION_FRAMES } from '../../data/video_56.subtitles';

export const VIDEO56_FPS = 30;
export const VIDEO56_TOTAL_FRAMES = VIDEO56_DURATION_FRAMES; // ceil((59.559 + 0.5) * 30) = 1802 frames

/* Sinkronisasi 4 babak terhadap public/audio/video_56.srt (30fps):
 *
 * SCENE 1 — HOOK & MASALAH (f 0 – 746 | 0.00s – 24.88s)
 *   Cue  1- 5 ( 0.00 -  5.98s | f   0 - 179): "Pernah naik tangga rumah, baru beberapa langkah betis langsung pegal, atau ujung kaki mendadak kesandung?"
 *   Cue  6-10 ( 6.22 - 11.08s | f 187 - 332): "Itu bukan salah kakimu, tapi ukuran tangganya melanggar rumus emas teknik sipil!"
 *   Cue 11-13 (11.28 - 14.38s | f 338 - 431): "Otak manusia punya memori otot super sensitif saat melangkah."
 *   Cue 14-17 (14.76 - 18.74s | f 443 - 562): "Selisih tinggi anak tangga cuma 1 sentimeter saja sudah cukup bikin kaki tersandung."
 *   Cue 18-22 (19.00 - 24.88s | f 570 - 746): "Apalagi kalau kemiringannya terlalu curam di atas 45 derajat, beban lutut langsung melonjak drastis."
 *
 * SCENE 2 — TRANSFORMASI KE TANGGA IDEAL (f 746 – 1140 | 24.88s – 38.00s)
 *   Cue 23-26 (24.88 - 30.64s | f 746 - 919): "Standar tangga rumah yang nyaman punya sudut ideal 30 sampai 35 derajat."
 *   Cue 27-28 (30.64 - 34.28s | f 919 -1028): "Tinggi tanjakan idealnya 17 sampai 18 sentimeter,"
 *   Cue 29-30 (34.28 - 38.00s | f1028 -1140): "dengan lebar pijakan 28 sampai 30 sentimeter."
 *
 * SCENE 3 — RUMUS BLONDEL (f 1140 – 1503 | 38.00s – 50.10s)
 *   Cue 31    (38.00 - 39.74s | f1140 -1192): "Patokan cepatnya pakai rumus Blondel:"
 *   Cue 32-34 (40.06 - 44.28s | f1202 -1328): "2 kali tinggi tanjakan ditambah lebar pijakan hasilnya wajib"
 *   Cue 35    (44.28 - 46.76s | f1328 -1403): "60 sampai 65 sentimeter,"
 *   Cue 36-38 (46.76 - 50.10s | f1403 -1503): "dan harus seragam dari bawah sampai atas."
 *
 * SCENE 4 — CLOSING ORBIT (f 1503 – 1802 | 50.10s – 60.07s)
 *   Cue 38-42 (50.10 - 54.76s | f1503 -1643): "Coba cek tangga di rumahmu, pas naik enak atau malah sering bikin kesandung?"
 *   Cue 43-46 (55.02 - 59.42s | f1651 -1783): "Cerita di kolom komentar, dan follow Dikit Lagi Engineer buat ilmu bangunan tiap hari."
 */
export const V56_SCENES = {
  S1_HOOK: { start: 0, end: 746 },
  S2_IDEAL: { start: 746, end: 1140 },
  S3_BLONDEL: { start: 1140, end: 1503 },
  S4_CLOSING: { start: 1503, end: VIDEO56_TOTAL_FRAMES },
} as const;

export const V56_CUES = {
  // Scene 1: Hook & Masalah
  S1_STRIDE_START: 24,
  S1_FIRST_TRIP: 152,           // "mendadak kesandung?"
  S1_FIRST_IMPACT_SFX: 152,
  S1_BOOM_BADGE: 266,           // "melanggar rumus emas teknik sipil!"
  S1_BOOM_SFX: 266,
  S1_MUSCLE_MEM_START: 338,     // "Otak manusia punya memori otot super sensitif"
  S1_BUMP_FOCUS: 443,           // "Selisih tinggi anak tangga cuma 1 sentimeter"
  S1_SECOND_TRIP: 536,          // "bikin kaki tersandung"
  S1_SECOND_IMPACT_SFX: 536,
  S1_STEEP_FOCUS: 570,          // "Apalagi kalau kemiringannya terlalu curam di atas 45 derajat"
  S1_KNEE_LOAD: 682,            // "beban lutut langsung melonjak drastis"

  // Scene 2: Transformasi ke Tangga Ideal
  S2_WHOOSH_SFX: 746,
  S2_MORPH_START: 750,
  S2_MORPH_END: 858,            // selesai melandai ke 32.4° (rentang ideal 30°-35°)
  S2_ANGLE_BADGE: 816,          // "sudut ideal 30 sampai 35 derajat"
  S2_ANGLE_POP_SFX: 818,
  S2_RISER_DIM: 922,            // "Tinggi tanjakan idealnya 17 sampai 18 sentimeter"
  S2_RISER_POP_SFX: 924,
  S2_TREAD_DIM: 1030,           // "lebar pijakan 28 sampai 30 sentimeter"
  S2_TREAD_POP_SFX: 1032,

  // Scene 3: Rumus Blondel
  S3_WHOOSH_SFX: 1140,
  S3_CARD_IN: 1148,             // "Patokan cepatnya pakai rumus Blondel:"
  S3_NOSING_DRAW: 1168,         // garis hijau nosing line menyentuh ujung semua anak tangga
  S3_FORMULA_HIGHLIGHT: 1202,   // "2 kali tinggi tanjakan ditambah lebar pijakan"
  S3_RESULT_POP: 1328,          // "60 sampai 65 sentimeter"
  S3_RESULT_POP_SFX: 1330,
  S3_UNIFORM_SWEEP: 1403,       // "dan harus seragam dari bawah sampai atas"

  // Scene 4: Closing Orbit
  S4_WHOOSH_SFX: 1503,
  S4_WOOD_REVEAL: 1508,         // pijakan kayu ek & railing kaca-baja muncul mulus
  S4_BADGE_IN: 1518,            // SUDUT 30-35° · SERAGAM
  S4_CTA_POP: 1650,             // "Cerita di kolom komentar, dan follow Dikit Lagi Engineer"
  S4_CTA_POP_SFX: 1652,
} as const;
