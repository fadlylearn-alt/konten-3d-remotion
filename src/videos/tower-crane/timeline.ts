import { VIDEO28_DURATION_FRAMES } from '../../data/video_28.subtitles';

export const VIDEO28_FPS = 30;
export const VIDEO28_TOTAL_FRAMES = VIDEO28_DURATION_FRAMES; // 1442

// Exact scene boundaries aligned to public/audio/video_28.srt cues (30fps):
// Cue 1-2 (0.100s - 10.090s): "Pernah bingung gimana caranya ... membangun badannya sendiri."
// Cue 3   (10.090s - 15.488s): "Awalnya, menara bagian bawah ... pondasi beton super kuat."
// Cue 4   (15.488s - 21.127s): "Rahasia memanjatnya ada di kotak baja ... sangkar hidrolik."
// Cue 5-6 (21.127s - 32.068s): "Saat gedung makin tinggi, baut pengunci ... di tengah sangkar."
// Cue 7-8 (32.068s - 47.056s + 1s): "Selanjutnya, kren itu sendiri mengangkat ... membalik langkah yang sama."
export const V28_SCENES = {
  S1_HOOK: { start: 0, end: 303 },
  S2_FOUNDATION_ASSEMBLY: { start: 303, end: 465 },
  S3_CLIMBING_CAGE: { start: 465, end: 634 },
  S4_HYDRAULIC_JACK: { start: 634, end: 962 },
  S5_INSERT_AND_REPEAT: { start: 962, end: VIDEO28_TOTAL_FRAMES },
} as const;

export const V28_CUES = {
  S1_HELI_START: 152,     // ~5.06s "Ternyata bukan diangkat helikopter"
  S1_HELI_END: 245,
  S2_STACK_SECOND: 375,   // Mobile crane places 2nd lower mast section
  S3_CAGE_FOCUS: 525,     // "bernama sangkar hidrolik."
  S4_BOLTS_UNLOCK: 695,   // 23.16s "baut pengunci antara kepala crane dan tiang utama dilepas."
  S4_JACK_EXTEND: 777,    // 25.899s "Lalu dongkrak hidrolik raksasa mendorong..."
  S5_LIFT_MAST: 962,      // 32.068s "Selanjutnya, crane itu sendiri mengangkat..."
  S5_SLIDE_IN: 1072,      // 35.73s "menyelipkannya masuk ke ruang kosong tadi"
  S5_BOLTS_LOCK: 1148,    // 38.26s "lalu mengunci bautnya rapat-rapat."
  S5_CLIMB_HIGHER: 1204,  // 40.13s "Proses ini diulang terus..."
  S5_THUMBS_UP: 1320,     // 44.0s "crane tinggal turun dengan cara membalik..."
} as const;
