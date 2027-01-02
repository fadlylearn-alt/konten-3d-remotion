import { VIDEO77_DURATION_FRAMES } from '../../data/video_77.subtitles';

export const VIDEO77_FPS = 30;
export const VIDEO77_TOTAL_FRAMES = VIDEO77_DURATION_FRAMES; // 1887 frames (62.900s) — Seamless Loop Ketat (+0.100s tail)

/**
 * Sinkronisasi 6 Scene V4 Episode 77 — Gedung Walkie-Talkie London 2013 (20 Fenchurch Street)
 * terhadap public/audio/video_77.srt (30fps):
 *
 * S1 (f    0 –  225 |  0.00s –  7.50s): ACTION-FIRST HOOK ("Gedung pencakar langit ini pernah melelehkan...")
 * S2 (f  225 –  612 |  7.50s – 20.40s): WIDE EXTERIOR + ROLLING COUNTER ("Tahun 2013... 91°C... goreng telur & spion Jaguar!")
 * S3 (f  612 – 1230 | 20.40s – 41.00s): OPTICS DIAGRAM 3D CERMIN CEKUNG (Tension -> 0.4s Silence -> Bullet-Time 6x!)
 * S4 (f 1230 – 1404 | 41.00s – 46.80s): SPLIT COMPARISON ("sirip peneduh di desain awal sempat dipangkas...")
 * S5 (f 1404 – 1668 | 46.80s – 55.60s): SOLUTION RETROFIT KISI ALUMINIUM ("10 juta poundsterling... kisi aluminium permanen...")
 * S6 (f 1668 – 1887 | 55.60s – 62.90s): DEBAT KOMENTAR + SEAMLESS LOOP BRIDGE ("salah arsitek... pengembang... sampai-sampai")
 */

export const V77_SCENES = {
  S1_HOOK: { start: 0, end: 225 },
  S2_EXTERIOR: { start: 225, end: 612 },
  S3_OPTICS: { start: 612, end: 1230 },
  S4_SPLIT: { start: 1230, end: 1404 },
  S5_RETROFIT: { start: 1404, end: 1668 },
  S6_LOOP: { start: 1668, end: VIDEO77_TOTAL_FRAMES },
} as const;

export const V77_CUES = {
  // S1: Action-First Hook (Frame 0 langsung klimaks!)
  S1_WHOOSH_SFX: 0,
  S1_CREAK_SFX: 10,
  S1_CALLOUT_IN: 4,
  S1_CALLOUT_OUT: 148,
  S1_BADGE_2_IN: 152, // "LONDON · 2013"

  // S2: Wide Exterior Walkie-Talkie + Rolling Counter 91°C + Fried Egg / Jaguar Mirror
  S2_WHOOSH_SFX: 225,
  S2_COUNTER_START: 248,
  S2_COUNTER_END: 380,
  S2_TICK_SFX_1: 250,
  S2_EGG_BADGE_IN: 486,   // "TELUR GORENG & SPION MELELEH"
  S2_EGG_BADGE_OUT: 608,
  S2_TICK_SFX_2: 490,

  // S3: Hero Scene — Side-Profile Concave Mirror Optics Diagram
  S3_WHOOSH_SFX: 612,
  S3_CURVE_BADGE_IN: 660, // "FASAD SELATAN CEKUNG"
  S3_CURVE_BADGE_OUT: 825,
  S3_RAYS_START: 827,     // "Secara optik fisika..."
  S3_TENSION_START: 1020, // Heat builds yellow -> orange -> red
  S3_RISER_SFX: 1082,     // tension_riser.mp3 (2.00s -> ends at f 1142!)
  S3_SILENCE_START: 1142, // 0.4s BGM cut-to-silence (12 frames: 1142..1154)
  S3_IMPACT_FRAME: 1154,  // "6 kali lebih panas" -> sub_bass_impact + shake + Bullet-Time!
  S3_BULLET_START: 1154,
  S3_BULLET_END: 1222,
  S3_COUNTER_6X_IN: 1158, // "INTENSITAS 6x MATAHARI!"

  // S4: Split Comparison (Desain Awal vs Dipangkas Demi Biaya)
  S4_WHOOSH_SFX: 1230,
  S4_POP_SFX: 1238,
  S4_SPLIT_IN: 1236,
  S4_SPLIT_OUT: 1400,

  // S5: Retrofit Kisi Aluminium (£10 Juta)
  S5_WHOOSH_SFX: 1404,
  S5_LOUVRE_START: 1475,  // Kisi aluminium mulai meluncur masuk rapat!
  S5_LOUVRE_END: 1598,    // Terpasang 100% rapat di seluruh fasad
  S5_COST_BADGE_IN: 1456, // "£10 JUTA RETROFIT"
  S5_COST_BADGE_OUT: 1568,
  S5_POP_SAFE_SFX: 1598,
  S5_SAFE_BADGE_IN: 1596, // "SINAR TERPECAH · SUHU NORMAL"
  S5_SAFE_BADGE_OUT: 1664,

  // S6: Debat Komentar + Seamless Loop Bridge
  S6_WHOOSH_SFX: 1668,
  S6_DEBATE_IN: 1678,
  S6_DEBATE_OUT: 1838,
  S6_LOOP_BRIDGE_START: 1840, // 1.56s terakhir kembali presisi ke Frame 0!
} as const;
