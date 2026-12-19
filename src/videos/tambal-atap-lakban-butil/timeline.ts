import { VIDEO49_DURATION_FRAMES } from '../../data/video_49.subtitles';

export const VIDEO49_FPS = 30;
export const VIDEO49_TOTAL_FRAMES = VIDEO49_DURATION_FRAMES; // 1081 frames (35.232s + 0.8s tail)

/* Sinkronisasi 6 adegan dinamis dengan public/audio/video_49.srt (30fps):
 * Cue 1-2 :  0.100 -  5.970s (f   0 - 179) : Scene 1 — Hook Isometrik Cutaway + Meme #1 "KOLAM RENANG INDOOR 🪣💀" (f 155)
 * Cue 3   :  5.970 - 10.492s (f 179 - 315) : Scene 2 — Low-Angle 3/4 + Meme #2 "YANG PENTING TEBAL BOS ✅" -> semen lepas
 * Cue 4-5 : 10.492 - 19.166s (f 315 - 575) : Scene 3 — Macro Cross-Section Muai-Susut (Panas -> Hujan -> Retak & Bocor)
 * Cue 6   : 19.166 - 22.633s (f 575 - 679) : Scene 4 — Top-Down Angled Peel & Stick Lakban Aluminium Foil Butyl
 * Cue 7   : 22.633 - 29.532s (f 679 - 886) : Scene 5 — Side Elevation Macro 2 Lapisan (Foil 120°C + Butil Elastis + Tes Hujan)
 * Cue 8-9 : 29.532 - 36.032s (f 886 -1081) : Scene 6 — Dynamic Orbit Turntable + Bright Floating Affiliate Card (+0.8s tail)
 */
export const V49_SCENES = {
  S1_HOOK: { start: 0, end: 179 },
  S2_MEME_SEMEN: { start: 179, end: 315 },
  S3_THERMAL_MACRO: { start: 315, end: 575 },
  S4_PEEL_STICK: { start: 575, end: 679 },
  S5_TWO_LAYERS_RAIN: { start: 679, end: 886 },
  S6_AFFILIATE_ORBIT: { start: 886, end: VIDEO49_TOTAL_FRAMES },
} as const;

export const V49_CUES = {
  // Scene 1: Hook + Meme #1 ("kolam renang" = 5.178s -> frame 155)
  S1_IMPACT: 2,
  S1_DRIP_1: 24,
  S1_DRIP_2: 70,
  S1_DRIP_3: 114,
  S1_MEME_SNAP: 155,

  // Scene 2: Low-Angle 3/4 + Meme #2 ("YANG PENTING TEBAL BOS") + semen lepas
  S2_MEME_STICKER: 195,
  S2_SEMEN_POP_OFF: 248, // "padahal ini musuh alami..."

  // Scene 3: Macro Cross-Section (Panas Siang -> Hujan Dingin -> Retak & Bocor)
  S3_HEAT_START: 318, // "Saat siang bolong, atap logam memuai"
  S3_RAIN_START: 388, // "lalu menyusut pas hujan dingin" (12.908s)
  S3_CRACK_SNAP: 498, // "jadi langsung retak dan air bocor lagi" (16.6s)
  S3_LEAK_DRIP: 545,

  // Scene 4: Top-Down Peel & Stick
  S4_CLEAN_END: 596,
  S4_ROLL_START: 596,
  S4_ROLL_END: 668,
  S4_BADGE_POP: 625,

  // Scene 5: Side Elevation Macro 2 Lapisan + Tes Hujan
  S5_HEAT_REFLECT_START: 685,
  S5_FOIL_BADGE: 710, // "memantulkan panas sampai 120°C"
  S5_ELASTIC_START: 768, // "sedangkan lem karet butilnya elastis..."
  S5_RAIN_TEST_START: 812,
  S5_SAFE_BADGE: 836, // "KEDAP AIR 100% ✅"

  // Scene 6: Dynamic Orbit + Bright Floating Affiliate Card
  S6_CARD_ENTER: 886,
  S6_CTA_POP: 966, // "Komen kata LAKBAN" (32.191s)
} as const;
