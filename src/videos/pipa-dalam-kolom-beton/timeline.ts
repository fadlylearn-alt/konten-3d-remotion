import { VIDEO55_DURATION_FRAMES } from '../../data/video_55.subtitles';

export const VIDEO55_FPS = 30;
export const VIDEO55_TOTAL_FRAMES = VIDEO55_DURATION_FRAMES; // ceil((58.677 + 0.5) * 30) = 1776 frames

/* Sinkronisasi 4 babak terhadap public/audio/video_55.srt (30fps):
 *
 * SCENE 1 — HOOK (f 0 – 433 | 0.00s – 14.43s)
 *   Cue 1-6   ( 0.00 -  6.52s | f   0 - 196): Sudut rumah & kolom beton dibobok, pipa PVC 3 inci ditanam di tengah kolom
 *   Cue 7-8   ( 6.84 -  8.92s | f 205 - 268): "Stop sekarang juga, itu jebakan maut!" -> Badge BAHAYA STRUKTUR!
 *   Cue 9-13  ( 9.10 - 14.02s | f 273 - 421): Panah beban atap & lantai dua turun menumpu pada kolom struktur
 *
 * SCENE 2 — X-RAY PENAMPANG & SIMULASI PATAH (f 433 – 1042 | 14.43s – 34.73s)
 *   Cue 14-16 (14.46 - 17.52s | f 434 - 526): Zoom potongan horizontal penampang kolom, pipa 3 inci di inti kolom
 *   Cue 17-18 (17.70 - 20.64s | f 531 - 619): Luas beton efektif menyusut tipis
 *   Cue 19-21 (20.94 - 23.64s | f 628 - 709): Cincin besi begel terputus & terbuka
 *   Cue 22-26 (23.94 - 30.74s | f 718 - 922): Beban berlebih + guncangan gempa ringan
 *   Cue 27-29 (31.02 - 34.54s | f 931 -1036): Retak diagonal & patah getas persis di jalur pipa
 *
 * SCENE 3 — SOLUSI BENAR (f 1042 – 1480 | 34.73s – 49.33s)
 *   Cue 30-33 (34.84 - 39.56s | f 1045 -1187): Kolom kembali utuh 100%, pipa keluar dari kolom
 *   Cue 34-37 (39.94 - 44.96s | f 1198 -1349): Pipa menempel di luar berklem + ditutup boks shaft gipsum terpisah
 *   Cue 38-40 (45.14 - 49.12s | f 1354 -1474): Opsi dinding bata biasa non-struktur terpisah dari kolom
 *
 * SCENE 4 — CLOSING (f 1480 – 1776 | 49.33s – 59.20s)
 *   Cue 41-49 (49.42 - 58.44s | f 1483 -1753): Orbit perbandingan ❌ TANAM DI KOLOM vs ✅ SHAFT TERPISAH + CTA bersih
 */
export const V55_SCENES = {
  S1_HOOK: { start: 0, end: 433 },
  S2_XRAY_BREAK: { start: 433, end: 1042 },
  S3_SOLUTION: { start: 1042, end: 1480 },
  S4_CLOSING: { start: 1480, end: VIDEO55_TOTAL_FRAMES },
} as const;

export const V55_CUES = {
  // Scene 1: Hook
  S1_IMPACT: 2,
  S1_CHIP_START: 24,          // "membobok tiang beton kolom"
  S1_PIPE_IN: 76,             // "menanam pipa paralon air hujan"
  S1_PIPE_POP_SFX: 84,
  S1_CONDUIT_IN: 118,         // "atau pipa listrik"
  S1_STOP_BADGE: 205,         // "Stop sekarang juga, itu jebakan maut!"
  S1_STOP_BOOM_SFX: 206,
  S1_LOAD_SHOW: 273,          // "Secara struktur, kolom beton adalah tulang punggung..."
  S1_LOAD_END: 425,

  // Scene 2: X-Ray Penampang & Simulasi Patah
  S2_PIPE_INSERT: 448,        // "Saat pipa ukuran tiga inci dimasukkan ke tengah kolom,"
  S2_SHRINK_START: 531,       // "luas penampang beton efektif langsung menyusut drastis,"
  S2_SHRINK_BADGE: 531,
  S2_STIRRUP_CUT: 628,        // "bahkan bisa memutus ikatan besi begel di dalamnya."
  S2_STIRRUP_CRACK_SFX: 632,
  S2_LOAD_PHASE: 718,         // "Akibatnya, begitu ada beban berlebih"
  S2_QUAKE_START: 797,        // "atau guncangan gempa ringan,"
  S2_BREAK_SNAP: 931,         // "melainkan langsung patah getas persis di jalur pipa tersebut."
  S2_BREAK_CRACK_SFX: 931,
  S2_BREAK_IMPACT_SFX: 943,

  // Scene 3: Solusi Benar
  S3_BAN_BADGE: 1045,         // "Standar teknik sipil melarang keras..."
  S3_PIPE_MOVE_OUT: 1120,     // pipa ditarik keluar dari kolom
  S3_PIPE_CLAMP_IN: 1198,     // "Jalur pipa wajib lewat shaft khusus, menempel di luar"
  S3_CLAMP_POP_SFX: 1206,
  S3_GYPSUM_START: 1280,      // "lalu ditutup boks gipsum,"
  S3_GYPSUM_CLOSE: 1326,
  S3_SHAFT_BADGE: 1198,
  S3_SHAFT_POP_SFX: 1300,
  S3_BRICK_OPTION: 1354,      // "atau ditanam di dinding bata biasa yang bukan penopang beban."

  // Scene 4: Closing
  S4_COMPARE_BADGES: 1488,
  S4_CTA_POP: 1590,           // "Tulis pengalamanmu di komentar, dan follow Dikit Lagi Engineer"
} as const;
