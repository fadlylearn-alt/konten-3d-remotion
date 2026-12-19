import { VIDEO47_DURATION_FRAMES } from '../../data/video_47.subtitles';

export const VIDEO47_FPS = 30;
export const VIDEO47_TOTAL_FRAMES = VIDEO47_DURATION_FRAMES; // 1358 (44.736s + 0.5s tail)

/* Sinkronisasi 6 adegan dinamis dengan public/audio/video_47.srt (30fps):
 * Cue 1     0.100 -  4.846  (f    0 -  144) : Scene 1 — Hook langsung konflik (X-ray kolom + retak merah + FATAL!)
 * Cue 2-3   4.796 - 11.688  (f  144 -  351) : Scene 2 — Alasan klasik (whip pan dinding rapi vs X-ray inti rapuh)
 * Cue 4    11.688 - 15.970  (f  351 -  479) : Scene 3 — Fungsi tulang punggung (cutaway 2 lantai + panah beban emas)
 * Cue 5    15.970 - 23.010  (f  479 -  690) : Scene 4 — Cross-section 20x20 cm + pipa 3" (-45% KUAT TEKAN + begel longgar)
 * Cue 6    23.010 - 28.500  (f  690 -  855) : Scene 5 — Gempa & beban berat -> kolom pecah terbelah di jalur pipa
 * Cue 7    28.500 - 35.163  (f  855 - 1055) : Scene 6A — Solusi benar: kolom utuh + shaft terpisah di luar kolom
 * Cue 8-10 35.163 - 44.709+ (f 1055 - 1358) : Scene 6B — Orbit perbandingan 2 kolom + pill tanya komentar
 */
export const V47_SCENES = {
  S1_HOOK: { start: 0, end: 144 },
  S2_ALASAN: { start: 144, end: 351 },
  S3_TULANG: { start: 351, end: 479 },
  S4_PENAMPANG: { start: 479, end: 690 },
  S5_PATAH: { start: 690, end: 855 },
  S6A_SOLUSI: { start: 855, end: 1055 },
  S6B_COMPARE: { start: 1055, end: VIDEO47_TOTAL_FRAMES },
} as const;

export const V47_CUES = {
  // Scene 1
  S1_IMPACT: 2,
  S1_CRACK: 45,
  S1_BADGE: 12,
  // Scene 2
  S2_XRAY_SWEEP_START: 195,
  S2_XRAY_SWEEP_END: 275,
  S2_LABEL: 269,
  // Scene 3
  S3_ARROWS_START: 365,
  S3_LABEL: 370,
  // Scene 4
  S4_PIPE_DROP_START: 495,
  S4_PIPE_DROP_END: 545,
  S4_METRIC: 545,
  S4_STIRRUP_LOOSEN: 590,
  // Scene 5
  S5_QUAKE_START: 696,
  S5_SNAP: 755,
  S5_LABEL: 762,
  // Scene 6A
  S6A_PIPE_MOVE_START: 880,
  S6A_PIPE_MOVE_END: 945,
  S6A_WALL_CLOSE_START: 945,
  S6A_WALL_CLOSE_END: 1005,
  S6A_LABEL: 915,
  // Scene 6B
  S6B_PILL: 1145,
} as const;
