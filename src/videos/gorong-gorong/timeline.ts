import { VIDEO26_DURATION_FRAMES } from '../../data/video_26.subtitles';

export const VIDEO26_FPS = 30;
export const VIDEO26_TOTAL_FRAMES = VIDEO26_DURATION_FRAMES; // 1421 frames (47.37s)

/**
 * Exact 5-scene breakpoints aligned to public/audio/video_26.srt timestamps (30fps).
 */
export const V26_SCENES = {
  /** 0.00s .. 10.83s: Orbit road approach, engineer points to round lid + holographic square lid */
  S1_HOOK: { start: 0, end: 325 },
  /** 10.83s .. 18.58s: 3/4 top-down on square opening, lift 100kg lid, compare S=60cm vs Diagonal=85cm */
  S2_SQUARE_MATH: { start: 325, end: 557 },
  /** 18.58s .. 26.59s: Heavy truck passes -> lid tilts 45deg along diagonal & plunges into dark pit */
  S3_SQUARE_FALL: { start: 557, end: 798 },
  /** 26.59s .. 37.07s: Circle with stepped lip -> rotated & tilted every angle, catches on rim */
  S4_CIRCLE_SAFE: { start: 798, end: 1112 },
  /** 37.07s .. 47.37s: Truck wheel load spreads 360deg green waves, then engineer rolls lid & thumbs up */
  S5_LOAD_AND_ROLL: { start: 1112, end: VIDEO26_TOTAL_FRAMES },
} as const;

export const V26_CUES = {
  SQUARE_DIAGONAL_BAR: 443, // ~14.78s ("Sisi diagonal lubang kotak selalu lebih panjang...")
  TRUCK_ARRIVES_S3: 575,    // ~19.17s ("miring sedikit saja saat dilewati truk berat")
  LID_PLUNGES_S3: 645,      // ~21.50s ("tutup itu bisa langsung jatuh meluncur masuk...")
  CIRCLE_TILT_START: 865,   // ~28.83s ("Diameter lingkaran selalu sama persis...")
  CIRCLE_SEAT_LOCK: 1055,   // ~35.17s ("mustahil jatuh ke dalam lubangnya sendiri")
  S5_ROLL_SPLIT: 1245,      // ~41.50s ("dan teknisi cukup menggelindingkannya...")
  S5_THUMBS_UP: 1350,       // ~45.00s closing thumbs up & checkmark
} as const;
