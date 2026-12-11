import { VIDEO27_DURATION_FRAMES } from '../../data/video_27.subtitles';

export const VIDEO27_FPS = 30;
export const VIDEO27_TOTAL_FRAMES = VIDEO27_DURATION_FRAMES; // 1450

// Exact scene boundaries aligned to public/audio/video_27.srt cues (30fps):
// Cue 1-2 (0.100s - 10.763s): "Pernah heran kenapa bendungan ... mencegahnya jebol."
// Cue 3-4 (10.763s - 19.988s): "Bayangkan dinding bendungan dibuat datar ... langsung retak patah."
// Cue 5-6 (19.988s - 30.863s): "Sekarang balik bentuknya jadi melengkung ... ke kiri dan kanan."
// Cue 7-8 (30.863s - 40.604s): "Dorongan raksasa tersebut lalu dikunci ... rapat dan kokoh."
// Cue 9   (40.604s - 47.318s + 1s): "Makanya bendungan lengkung bisa dibuat ... tebing batu yang super keras."
export const V27_SCENES = {
  S1_HOOK: { start: 0, end: 323 },
  S2_FLAT_FAILURE: { start: 323, end: 600 },
  S3_ARCH_FORCE: { start: 600, end: 926 },
  S4_CLIFF_LOCK: { start: 926, end: 1218 },
  S5_THIN_COMPARE: { start: 1218, end: VIDEO27_TOTAL_FRAMES },
} as const;

export const V27_CUES = {
  S1_QUESTION_POP: 125,     // "bukan melengkung ke luar"
  S2_WATER_PUSH: 442,       // 14.718s "Tekanan air akan mendorong"
  S2_CRACK_START: 520,      // 17.33s "membuat beton tertarik"
  S2_SHATTER: 558,          // 18.60s "dan langsung retak patah."
  S3_ARCH_BUILT: 642,       // arch dam finished snapping into curve
  S3_FLOW_START: 733,       // 24.443s "Saat jutaan ton air mendorong dari depan"
  S3_TRANSFER_ARROWS: 825,  // 27.5s "berubah menjadi gaya tekan yang merambat..."
  S4_LOCK_GLOW: 960,        // 32.0s "lalu dikunci dan disalurkan"
  S4_WATER_RISE: 1085,      // 36.161s "Semakin tinggi air menekan"
  S5_THIN_MORPH: 1272,      // 42.4s "lebih tipis dan hemat beton"
  S5_THUMBS_UP: 1345,       // 44.8s "berdiri di lembah sempit..."
} as const;
