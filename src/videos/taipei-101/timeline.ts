import { VIDEO76_DURATION_FRAMES } from '../../data/video_76.subtitles';

export const VIDEO76_FPS = 30;
export const VIDEO76_TOTAL_FRAMES = VIDEO76_DURATION_FRAMES; // 1761 frames (58.700s) — Seamless Loop Ketat (+0.14s tail)

/**
 * Sinkronisasi 6 Scene V4 Episode 76 — Taipei 101 Tuned Mass Damper (660 Ton)
 * terhadap public/audio/video_76.srt (30fps):
 *
 * S1 (f    0 –  255 |  0.00s –  8.50s): ACTION-FIRST HOOK ("Bola baja emas 660 ton ini...")
 * S2 (f  255 –  508 |  8.50s – 16.93s): HUMAN SCALE ANCHOR ("Bobotnya setara 440 mobil...")
 * S3 (f  508 –  944 | 16.93s – 31.47s): WIDE EXTERIOR + SPLIT HIJAU VS MERAH ("Kenapa insinyur... 200 km/jam...")
 * S4 (f  944 – 1246 | 31.47s – 41.53s): TRUE FRONT-OPEN CUTAWAY ("41 lapis... 8 kabel... 8 piston...")
 * S5 (f 1246 – 1438 | 41.53s – 47.93s): TENSION -> 0.4s SILENCE -> BULLET-TIME ("angin mendorong... ke kiri!")
 * S6 (f 1438 – 1761 | 47.93s – 58.70s): TOPAN 2015 + DEBAT + SEAMLESS LOOP ("1 meter penuh... kabur begitu")
 */

export const V76_SCENES = {
  S1_HOOK: { start: 0, end: 255 },
  S2_SCALE: { start: 255, end: 508 },
  S3_EXTERIOR_SPLIT: { start: 508, end: 944 },
  S4_CUTAWAY: { start: 944, end: 1246 },
  S5_CLIMAX: { start: 1246, end: 1438 },
  S6_LOOP: { start: 1438, end: VIDEO76_TOTAL_FRAMES },
} as const;

export const V76_CUES = {
  // S1: Action-First Hook (Frame 0 langsung klimaks!)
  S1_WHOOSH_SFX: 0,
  S1_CREAK_SFX: 12,
  S1_CALLOUT_IN: 4,
  S1_CALLOUT_OUT: 148,
  S1_BADGE_2_IN: 152, // "TAIPEI 101 · 508 M"

  // S2: Human Scale Anchor & Rolling Counter (440 mobil)
  S2_WHOOSH_SFX: 255,
  S2_COUNTER_START: 268,
  S2_COUNTER_END: 340,
  S2_TICK_SFX_1: 270,
  S2_FLOOR_BADGE_IN: 386, // "LANTAI 87–92 (380 M)"
  S2_TICK_SFX_2: 388,

  // S3: Wide Exterior Taipei 101 + Split Comparison (Hijau vs Merah)
  S3_WHOOSH_SFX: 508,
  S3_WIND_BADGE_IN: 660, // "TOPAN 200 KM/JAM"
  S3_SPLIT_START: 740,   // Split Comparison: TANPA DAMPER vs DENGAN DAMPER
  S3_SPLIT_END: 940,
  S3_POP_SFX: 742,

  // S4: True Front-Open Cutaway (41 lapis -> 8 kabel -> 8 piston hidrolik)
  S4_WHOOSH_SFX: 944,
  S4_PLATES_IN: 954,      // "41 LAPIS PELAT BAJA"
  S4_PLATES_OUT: 1094,
  S4_CABLES_IN: 1098,     // "8 KABEL BAJA RAKSASA"
  S4_CABLES_OUT: 1166,
  S4_PISTONS_IN: 1170,    // "8 PISTON HIDROLIK"
  S4_PISTONS_OUT: 1244,
  S4_TICK_CABLES: 1100,
  S4_TICK_PISTONS: 1172,

  // S5: Tension Buildup -> 0.4s Cut-to-Silence -> Bullet-Time Impact
  S5_WHOOSH_SFX: 1246,
  S5_RISER_SFX: 1256,       // tension_riser.mp3 (2.00s -> ends at f 1316!)
  S5_SILENCE_START: 1316,   // 0.4s BGM cut-to-silence (12 frames: 1316..1328)
  S5_IMPACT_FRAME: 1328,    // Peak counter-swing + sub_bass_impact + camera shake!
  S5_BULLET_START: 1328,
  S5_BULLET_END: 1418,
  S5_COUNTER_40_IN: 1344,   // "GOYANGAN TURUN -40%"
  S5_COUNTER_40_END: 1400,

  // S6: Topan 2015 (1 Meter) + Debat Komentar + Seamless Loop Bridge
  S6_WHOOSH_SFX: 1438,
  S6_GAUGE_BADGE_IN: 1446,  // "100 CM (1 METER) · TOPAN 2015"
  S6_TICK_GAUGE: 1448,
  S6_DEBATE_IN: 1598,       // "TETAP KERJA vs LANGSUNG KABUR?"
  S6_DEBATE_OUT: 1712,
  S6_LOOP_BRIDGE_START: 1714, // 1.5s terakhir kembali presisi ke Frame 0!
} as const;
