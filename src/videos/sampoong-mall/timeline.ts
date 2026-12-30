import { VIDEO75_DURATION_FRAMES } from '../../data/video_75.subtitles';

export const VIDEO75_FPS = 30;
export const VIDEO75_TOTAL_FRAMES = VIDEO75_DURATION_FRAMES; // ceil((89.629 + 0.5) * 30) = 2704 frames

/**
 * Sinkronisasi 5 scene utama terhadap public/audio/video_75.srt (30fps):
 *
 * SCENE 1 — HOOK: EKSTERIOR MAL SAMPOONG 5 LANTAI DI SEOUL (f 0 – 678 | 0.00s – 22.62s)
 *   Cue  1- 8 ( 0.00 - 10.50s | f    0 -  315): "Tahun 1995 di Seoul Korea Selatan, sebuah gedung pusat perbelanjaan 5 lantai tiba-tiba ambruk rata dengan tanah cuma dalam waktu 20 detik!"
 *   Cue  9-17 (10.70 - 22.24s | f  321 -  667): "Tragedi Mal Sampoong ini bukan disebabkan gempa bumi atau bom, melainkan pelajaran paling kelam dalam sejarah teknik sipil soal bahaya mengubah desain struktur demi mengejar keuntungan."
 *
 * SCENE 2 — PELANGGARAN 1 & 2: TAMBAH LANTAI 5 & PANGKAS KOLOM (f 678 – 1402 | 22.62s – 46.74s)
 *   Cue 18-20 (22.62 - 25.48s | f  678 -  764): "Semuanya berawal dari 3 pelanggaran fatal. Pertama,"
 *   Cue 21-25 (26.08 - 32.42s | f  782 -  973): "gedung yang awalnya dirancang 4 lantai untuk perkantoran dipaksa ditambah menjadi 5 lantai pusat perbelanjaan,"
 *   Cue 26-28 (32.58 - 36.14s | f  977 - 1084): "lengkap dengan lantai beton sistem pemanas yang super berat. Kedua,"
 *   Cue 29-33 (36.54 - 43.58s | f 1096 - 1307): "agar ruang toko dan eskalator lebih luas, ukuran kolom beton dipangkas dari 80 sentimeter menjadi 60 sentimeter."
 *   Cue 34-35 (43.96 - 46.52s | f 1319 - 1396): "Bahkan jumlah tulangan besinya dikurangi setengahnya!"
 *
 * SCENE 3 — PELANGGARAN 3: SERET 3 UNIT AC 45 TON DI ATAP (f 1402 – 1776 | 46.74s – 59.22s)
 *   Cue 36-40 (46.74 - 52.48s | f 1402 - 1574): "Puncaknya, saat 3 unit pendingin udara raksasa seberat 45 ton di atap harus dipindahkan,"
 *   Cue 41-45 (52.70 - 58.80s | f 1581 - 1764): "kontraktor tidak memakai crane, melainkan menyeretnya paksa di atas pelat atap hingga pelat beton retak parah!"
 *
 * SCENE 4 — HERO FISIKA: PUNCHING SHEAR & KERUNTUHAN BERANTAI (f 1776 – 2333 | 59.22s – 77.78s)
 *   Cue 46-52 (59.22 - 66.70s | f 1776 - 2001): "Karena struktur memakai pelat datar tanpa balok, beban ekstrem atap membuat ujung kolom menembus lurus pelat beton seperti paku menembus kardus."
 *   Cue 53-56 (67.04 - 71.80s | f 2011 - 2154): "Dalam teknik sipil, kegagalan mematikan ini disebut geser pons atau punching shear."
 *   Cue 57-60 (71.94 - 77.62s | f 2158 - 2329): "Begitu satu kolom jebol, seluruh lantai atas langsung menghantam lantai di bawahnya secara berantai."
 *
 * SCENE 5 — CLOSING: BLUEPRINT ETIKA TEKNIK SIPIL (f 2333 – 2704 | 77.78s – 90.13s)
 *   Cue 61-64 (77.78 - 82.64s | f 2333 - 2479): "Itulah kenapa aturan keselamatan struktur tidak pernah boleh ditawar demi uang."
 *   Cue 65-67 (82.90 - 86.40s | f 2487 - 2592): "Menurutmu, pengawasan proyek konstruksi sekarang sudah cukup ketat belum?"
 *   Cue 68-70 (86.40 - 89.42s | f 2592 - 2683): "Tulis di komentar, dan follow Dikit Lagi Engineer!"
 */

export const V75_SCENES = {
  S1_HOOK: { start: 0, end: 678 },
  S2_FLOOR5_AND_COL: { start: 678, end: 1402 },
  S2A_FLOOR5: { start: 678, end: 1096 },
  S2B_COLUMN: { start: 1096, end: 1402 },
  S3_ROOF_AC: { start: 1402, end: 1776 },
  S4_PUNCHING_AND_COLLAPSE: { start: 1776, end: 2333 },
  S4A_PUNCHING: { start: 1776, end: 2158 },
  S4B_COLLAPSE: { start: 2158, end: 2333 },
  S5_CLOSING: { start: 2333, end: VIDEO75_TOTAL_FRAMES },
} as const;

export const V75_CUES = {
  // Scene 1: Exterior Sampoong Mall Seoul -> Semi-transparent flat-slab reveal
  S1_WHOOSH_SFX: 2,
  S1_TITLE_IN: 8,             // "MAL SAMPOONG · 1995"
  S1_XRAY_START: 260,
  S1_XRAY_END: 390,
  S1_BADGE_20S_IN: 264,       // "AMBRUK DALAM 20 DETIK"
  S1_BADGE_20S_SFX: 266,

  // Scene 2A: Violation 1 — 4 floors office -> 5 floors + radiant heating concrete slab
  S2A_WHOOSH_SFX: 678,
  S2A_FATAL3_IN: 682,         // "3 PELANGGARAN FATAL"
  S2A_ORIG4_IN: 782,          // "4 LANTAI (DESAIN ASLI)"
  S2A_FLOOR5_DROP_START: 868, // "dipaksa ditambah menjadi 5 lantai"
  S2A_FLOOR5_DROP_END: 952,
  S2A_FLOOR5_BADGE_IN: 874,   // "LANTAI 5 + BETON PEMANAS"
  S2A_FLOOR5_IMPACT_SFX: 950,
  S2A_HEAT_GLOW_START: 970,   // Heavy heated concrete screed glows warm orange

  // Scene 2B: Violation 2 — Column cutaway 80 cm -> 60 cm & 16 rebar -> 8 rebar
  S2B_WHOOSH_SFX: 1096,
  S2B_CUT_BADGE_IN: 1106,     // "PELANGGARAN 2 · PANGKAS KOLOM"
  S2B_SHRINK_START: 1184,     // "dipangkas dari 80 cm menjadi 60 cm"
  S2B_SHRINK_END: 1290,
  S2B_SIZE_BADGE_IN: 1186,    // "KOLOM 80 CM → 60 CM"
  S2B_SHRINK_POP_SFX: 1220,
  S2B_REBAR_CUT_START: 1318,  // "jumlah tulangan besinya dikurangi setengahnya"
  S2B_REBAR_CUT_END: 1378,
  S2B_REBAR_BADGE_IN: 1320,   // "16 BESI → 8 BESI!"
  S2B_REBAR_CRACK_SFX: 1330,

  // Scene 3: Violation 3 — 3 AC Chiller Units (45 ton) dragged on roof without crane
  S3_WHOOSH_SFX: 1402,
  S3_AC_BADGE_IN: 1412,       // "3 UNIT AC · TOTAL 45 TON"
  S3_DRAG_START: 1580,        // "menyeretnya paksa di atas pelat atap"
  S3_DRAG_END: 1756,
  S3_DRAG_BADGE_IN: 1582,     // "DISERET TANPA CRANE!"
  S3_CRACK_START: 1625,
  S3_CRACK_END: 1762,
  S3_CRACK_SFX_1: 1638,
  S3_CRACK_SFX_2: 1712,

  // Scene 4A: Hero Punching Shear Cutaway (Flat slab without beams!)
  S4A_WHOOSH_SFX: 1776,
  S4A_FLATSLAB_IN: 1784,      // "PELAT DATAR TANPA BALOK"
  S4A_CONE_START: 1852,       // 45° punching shear cone crack starts glowing red
  S4A_CONE_END: 1926,
  S4A_PUNCH_START: 1926,      // Slab plunges downward past column head like nail through cardboard!
  S4A_PUNCH_END: 2040,
  S4A_CRACK_SFX: 1898,
  S4A_IMPACT_SFX: 1978,
  S4A_HERO_BADGE_IN: 1960,    // "GESER PONS (PUNCHING SHEAR)"

  // Scene 4B: Controlled technical progressive collapse (pancake diagram floor 5 -> 1)
  S4B_WHOOSH_SFX: 2158,
  S4B_BADGE_IN: 2166,         // "KERUNTUHAN BERANTAI"
  S4B_COLLAPSE_START: 2178,
  S4B_COLLAPSE_END: 2318,
  S4B_IMPACT_SFX_1: 2212,
  S4B_IMPACT_SFX_2: 2258,
  S4B_IMPACT_SFX_3: 2298,

  // Scene 5: Closing Blueprint — Safe flat-slab with drop panel & full shear reinforcement
  S5_WHOOSH_SFX: 2333,
  S5_BLUEPRINT_START: 2333,
  S5_BLUEPRINT_END: 2392,
  S5_RULE_BADGE_IN: 2345,     // "KESELAMATAN STRUKTUR TIDAK BOLEH DITAWAR"
  S5_CHECK_START: 2410,
  S5_CHECK_END: 2462,
  S5_CHECK_POP_SFX: 2416,
  S5_CTA_POP: 2592,           // "FOLLOW DIKIT LAGI ENGINEER!"
  S5_CTA_SFX: 2594,
} as const;
