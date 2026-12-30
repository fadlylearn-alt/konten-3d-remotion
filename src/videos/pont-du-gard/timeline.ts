import { VIDEO74_DURATION_FRAMES } from '../../data/video_74.subtitles';

export const VIDEO74_FPS = 30;
export const VIDEO74_TOTAL_FRAMES = VIDEO74_DURATION_FRAMES; // ceil((81.827 + 0.5) * 30) = 2470 frames

/**
 * Exact 5-scene synchronization against audited public/audio/video_74.srt (30 fps):
 *
 * SCENE 1 — HOOK: OUTDOOR MEGAH PONT DU GARD (f 0 – 458 | 0.00s – 15.26s)
 *   Cue  1- 4 ( 0.00 -  5.56s | f    0 -  167): "2.000 tahun lalu, jauh sebelum ada pompa listrik, laser ukur, atau satelit,"
 *   Cue  5-11 ( 5.80 - 14.94s | f  174 -  448): "insinyur Romawi berhasil mengalirkan jutaan liter air bersih setiap hari sejauh 50 kilometer ... Nîmes di Prancis!"
 *
 * SCENE 2 — DIAGRAM ELEVASI GRAVITASI 34 CM / 1 KM (f 458 – 1133 | 15.26s – 37.76s)
 *   Cue 12-14 (15.26 - 19.32s | f  458 -  580): "Bagian paling bikin geleng-geleng kepala adalah ketepatan surveinya."
 *   Cue 15-18 (19.76 - 26.18s | f  593 -  785): "Sepanjang 50 kilometer penuh, total penurunan ketinggian saluran ini cuma 17 meter!"
 *   Cue 19-21 (26.18 - 31.14s | f  785 -  934): "Artinya, kemiringannya rata-rata hanya 34 sentimeter untuk setiap 1 kilometer!"
 *   Cue 22-24 (31.50 - 34.32s | f  945 - 1030): "Kalau terlalu curam air bakal menggerus dinding saluran,"
 *   Cue 25-26 (34.96 - 37.52s | f 1049 - 1126): "kalau terlalu datar air langsung berhenti mengalir."
 *
 * SCENE 3 — HERO 1: CLOSE-UP ALAT UKUR CHOROBATES (f 1133 – 1622 | 37.76s – 54.08s)
 *   Cue 27-28 (37.76 - 40.72s | f 1133 - 1222): "Bagaimana cara mereka mengukur kemiringan setipis itu?"
 *   Cue 29-30 (41.02 - 44.08s | f 1231 - 1322): "Mereka memakai alat sederhana bernama Chorobates,"
 *   Cue 31-32 (44.60 - 46.38s | f 1338 - 1391): "yaitu meja kayu sepanjang 6 meter"
 *   Cue 33-36 (46.86 - 51.52s | f 1406 - 1546): "berisi parit air tipis di atasnya yang bekerja persis kayak waterpass raksasa,"
 *   Cue 37-38 (52.06 - 54.08s | f 1562 - 1622): "lengkap dengan bandul unting-unting."
 *
 * SCENE 4 — HERO 2: PONT DU GARD 49 M & CUTAWAY BATU KUNCI (f 1622 – 2185 | 54.08s – 72.84s)
 *   Cue 39-42 (54.08 - 59.22s | f 1622 - 1777): "Dan saat saluran harus menyeberangi lembah Sungai Gardon, mereka membangun Pont du Gard:"
 *   Cue 43-45 (59.22 - 62.52s | f 1777 - 1876): "jembatan lengkung 3 tingkat setinggi 49 meter"
 *   Cue 46-48 (62.52 - 66.42s | f 1876 - 1993): "yang disusun dari balok batu seberat 6 ton tanpa setetes pun semen!"
 *   Cue 49-53 (66.42 - 72.84s | f 1993 - 2185): "Setiap batu melengkung saling mengunci oleh beratnya sendiri lewat batu kunci di tengah puncak lengkungan."
 *
 * SCENE 5 — CLOSING: GOLDEN HOUR SUNGAI GARDON + BLUEPRINT (f 2185 – 2470 | 72.84s – 82.33s)
 *   Cue 54-58 (73.26 - 78.54s | f 2198 - 2356): "Menurutmu, insinyur survei zaman sekarang sanggup nggak kerja seteliti itu cuma modal meja kayu dan air?"
 *   Cue 59-61 (78.54 - 81.60s | f 2356 - 2448): "Tulis di komentar, dan follow Dikit Lagi Engineer!"
 */

export const V74_SCENES = {
  S1_HOOK: { start: 0, end: 458 },
  S2_ELEVATION: { start: 458, end: 1133 },
  S3_CHOROBATES: { start: 1133, end: 1622 },
  S4_ARCH_KEYSTONE: { start: 1622, end: 2185 },
  S5_CLOSING: { start: 2185, end: VIDEO74_TOTAL_FRAMES },
} as const;

export const V74_CUES = {
  // Scene 1: Outdoor Monumental Pont du Gard
  S1_WHOOSH_SFX: 2,
  S1_TITLE_IN: 8,            // "PONT DU GARD · 2.000 TAHUN"
  S1_NO_PUMP_IN: 266,        // "50 KM TANPA POMPA"
  S1_NO_PUMP_SFX: 268,

  // Scene 2: Longitudinal Elevation Profile Cutaway (50 km -> 17 m -> 34 cm/km)
  S2_WHOOSH_SFX: 458,
  S2_SURVEY_IN: 466,         // "KETEPATAN SURVEI 50 KM"
  S2_DROP_PILL_IN: 660,      // "TURUN HANYA 17 M" (cue 18: "17 meter")
  S2_SLOPE_IN: 785,          // "34 CM / 1 KM (0,034%)"
  S2_SLOPE_POP_SFX: 787,
  S2_STEEP_START: 942,       // Too steep -> red erosion
  S2_STEEP_END: 1036,
  S2_FLAT_START: 1044,       // Too flat -> amber/red stalled water
  S2_FLAT_END: 1114,

  // Scene 3: Hero 1 — Realistic Chorobates Surveying Bench (6 m)
  S3_WHOOSH_SFX: 1133,
  S3_TITLE_IN: 1226,         // "ALAT UKUR CHOROBATES"
  S3_WATERPASS_IN: 1406,     // "WATERPASS KUNO ROMAWI"
  S3_POP_SFX: 1408,
  S3_PLUMB_SETTLE_START: 1240,
  S3_PLUMB_SETTLE_END: 1525,
  S3_SIGHT_BEAM_IN: 1435,    // Sight line shoots cleanly to leveling staff

  // Scene 4: Hero 2 — Pont du Gard 49 M & Cutaway Arch Keystone (6 ton, 0% semen)
  S4_WHOOSH_SFX: 1622,
  S4_HERO_BRIDGE_IN: 1630,   // "PONT DU GARD · TINGGI 49 M"
  S4_RULER_IN: 1755,         // 49 M vertical dimension line glows
  S4_CUTAWAY_SWITCH: 1872,   // Switch seamlessly to single Arch Keystone cutaway
  S4_VOUS_BADGE_IN: 1878,    // "BALOK BATU 6 TON · 0% SEMEN"
  S4_ASSEMBLE_START: 1888,   // Left & right voussoirs slide radially inward
  S4_ASSEMBLE_END: 2012,
  S4_KEYSTONE_DROP_START: 2016, // Hero keystone drops from top center!
  S4_KEYSTONE_LOCK_FRAME: 2078, // Impact lock moment!
  S4_KEYSTONE_BADGE_IN: 2022,   // "BATU KUNCI (KEYSTONE)"
  S4_IMPACT_SFX: 2078,
  S4_FORCE_ARROWS_IN: 2084,  // Golden compression force-flow arrows radiate downward

  // Scene 5: Closing Golden Hour Gardon River + Blueprint Accent
  S5_WHOOSH_SFX: 2185,
  S5_GOLDEN_START: 2185,
  S5_GOLDEN_END: 2265,
  S5_BLUEPRINT_START: 2210,
  S5_BLUEPRINT_END: 2285,
  S5_BADGE_IN: 2195,         // "PRESISI SURVEI & GRAVITASI ROMAWI"
  S5_CTA_POP: 2356,          // "FOLLOW DIKIT LAGI ENGINEER!"
  S5_CTA_SFX: 2358,
} as const;
