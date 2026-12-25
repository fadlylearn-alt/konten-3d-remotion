import { VIDEO59_DURATION_FRAMES } from '../../data/video_59.subtitles';

export const VIDEO59_FPS = 30;
export const VIDEO59_TOTAL_FRAMES = VIDEO59_DURATION_FRAMES; // ceil((66.409 + 0.5) * 30) = 2008 frames

/* Sinkronisasi 4 babak terhadap public/audio/video_59.srt (30fps):
 *
 * SCENE 1 — HOOK & ARSITEKTUR UNIK CITICORP CENTER (f 0 – 752 | 0.00s – 25.08s)
 *   Cue  1- 4 ( 0.00 -  6.88s | f    0 -  206): "Tahun 1978 di tengah kota New York, sebuah gedung pencakar langit setinggi 279 meter"
 *   Cue  5- 8 ( 7.34 - 13.12s | f  220 -  394): "nyaris roboh menimpa Manhattan. Dan orang yang menyelamatkannya adalah pertanyaan tugas kuliah seorang mahasiswi!"
 *   Cue  9-11 (13.46 - 16.32s | f  404 -  490): "Gedung Citicorp Center punya desain arsitektur unik."
 *   Cue 12-13 (16.52 - 18.78s | f  496 -  563): "Karena ada gereja tua di salah satu sudut lahan,"
 *   Cue 14-18 (18.90 - 24.66s | f  567 -  740): "4 kolom penopang raksasanya sengaja dipasang di tengah tiap sisi gedung, bukan di keempat sudutnya."
 *
 * SCENE 2 — SIMULASI ANGIN 90° VS DIAGONAL 45° (f 752 – 1312 | 25.08s – 43.74s)
 *   Cue 19-24 (25.08 - 33.24s | f  752 -  997): "Saat mahasiswi teknik Diane Hartley menelepon kantor insinyurnya dan menanyakan ketahanan gedung terhadap angin miring 45 derajat,"
 *   Cue 25-26 (33.48 - 35.46s | f 1004 - 1064): "sang insinyur kepala langsung membeku."
 *   Cue 27-29 (35.76 - 39.22s | f 1073 - 1177): "Perhitungan awal ternyata cuma menguji angin tegak lurus,"
 *   Cue 30-32 (39.50 - 43.46s | f 1185 - 1304): "padahal angin diagonal meningkatkan beban rangka penopang hingga 40 persen."
 *
 * SCENE 3 — ZOOM SAMBUNGAN BAUT VS PENGUATAN PELAT LAS (f 1312 – 1770 | 43.74s – 59.00s)
 *   Cue 33-37 (43.74 - 48.78s | f 1312 - 1463): "Lebih parahnya lagi, sambungan las kuat di gambar kerja sempat diganti menjadi baut saat konstruksi."
 *   Cue 38    (49.12 - 50.94s | f 1474 - 1528): "Menyadari potensi bencana,"
 *   Cue 39-43 (51.24 - 56.64s | f 1537 - 1699): "tim insinyur langsung mengelas pelat baja penguat secara rahasia setiap malam selama tiga bulan,"
 *   Cue 44-45 (56.86 - 58.82s | f 1706 - 1765): "tepat sebelum badai besar menerjang New York."
 *
 * SCENE 4 — CLOSING ORBIT MEGAH (f 1770 – 2008 | 59.00s – 66.93s)
 *   Cue 46-48 (59.00 - 62.84s | f 1770 - 1885): "Kejujuran seorang insinyur di sini benar benar menyelamatkan ribuan nyawa."
 *   Cue 49-51 (63.14 - 66.22s | f 1894 - 1987): "Follow Dikit Lagi Engineer buat kisah teknik sipil dunia lainnya!"
 */

export const V59_SCENES = {
  S1_HOOK_ARCH: { start: 0, end: 752 },
  S2_WIND_SIM: { start: 752, end: 1312 },
  S3_JOINT_WELD: { start: 1312, end: 1770 },
  S4_CLOSING: { start: 1770, end: VIDEO59_TOTAL_FRAMES },
} as const;

export const V59_CUES = {
  // Scene 1: Hook & Unique Architecture
  S1_WHOOSH_SFX: 2,
  S1_HERO_BADGE_IN: 6,
  S1_DANGER_BADGE_IN: 220,     // "nyaris roboh menimpa Manhattan"
  S1_DANGER_BOOM_SFX: 222,
  S1_STUDENT_BADGE_IN: 280,    // "pertanyaan tugas kuliah seorang mahasiswi"
  S1_STUDENT_POP_SFX: 282,
  S1_UNIQUE_START: 404,        // "Gedung Citicorp Center punya desain arsitektur unik"
  S1_CHURCH_FOCUS: 496,        // "Karena ada gereja tua di salah satu sudut lahan"
  S1_CHURCH_POP_SFX: 498,
  S1_STILTS_HIGHLIGHT: 567,    // "4 kolom penopang raksasanya dipasang di tengah tiap sisi"
  S1_STILTS_POP_SFX: 570,
  S1_CORNER_GHOSTS: 699,       // "bukan di keempat sudutnya"

  // Scene 2: Semi-transparent X-Ray Chevron & 90° vs 45° Wind
  S2_WHOOSH_SFX: 752,
  S2_XRAY_IN: 756,             // fasad berubah semi-transparan
  S2_DIANE_BADGE_IN: 758,      // "Diane Hartley menelepon"
  S2_Q45_BADGE_IN: 917,        // "angin miring 45 derajat"
  S2_FREEZE_BOOM_SFX: 1004,    // "sang insinyur kepala langsung membeku"
  S2_WIND90_START: 1073,       // panah angin tegak lurus 90° (hijau aman)
  S2_WIND90_BADGE_IN: 1076,
  S2_WIND90_POP_SFX: 1078,
  S2_WIND45_ROTATE: 1185,      // panah angin berputar ke diagonal 45°
  S2_WIND45_WHOOSH_SFX: 1187,
  S2_OVERLOAD_START: 1205,     // rangka chevron menyala merah menyengat
  S2_OVERLOAD_CRACK_SFX: 1208,
  S2_OVERLOAD_BADGE_IN: 1205,  // dual badge BEBAN +40%!

  // Scene 3: Zoom Joint — Bolted Danger -> Night Shift Gusset Welding
  S3_WHOOSH_SFX: 1312,
  S3_BOLT_BADGE_IN: 1320,
  S3_BOLT_SHAKE_START: 1380,   // "diganti menjadi baut saat konstruksi"
  S3_BOLT_CRACK_SFX: 1404,
  S3_NIGHT_TRANSITION: 1525,   // pencahayaan berganti biru malam dramatis
  S3_NIGHT_BADGE_IN: 1538,     // "mengelas pelat baja penguat secara rahasia"
  S3_GUSSET_SLIDE_START: 1546, // pelat baja penguat meluncur menutup baut
  S3_GUSSET_SLIDE_END: 1590,
  S3_WELD_START: 1592,         // titik las keemasan sepanjang tepi pelat
  S3_WELD_END: 1696,
  S3_WELD_POP_SFX: 1596,
  S3_REINFORCED_GREEN: 1698,   // indikator berubah solid hijau REINFORCED WELD
  S3_REINFORCED_BADGE_IN: 1700,
  S3_REINFORCED_POP_SFX: 1702,
  S3_STORM_START: 1708,        // badai besar menerjang New York

  // Scene 4: Closing Majestic Orbit
  S4_WHOOSH_SFX: 1770,
  S4_BADGE_IN: 1776,
  S4_CTA_POP: 1894,            // "Follow Dikit Lagi Engineer..."
  S4_CTA_POP_SFX: 1896,
} as const;
