import { LONG01_FPS, LONG01_TAIL_FRAMES, LONG01_TITLE_CARD_FRAMES } from './shared';

/** Exact VO durations measured by ffprobe from normalized public/audio/longform/long01/chXX.mp3 */
export const LONG01_VO_SECONDS = {
  ch01: 63.878,
  ch02: 99.08,
  ch03: 107.416,
  ch04: 101.936,
  ch05: 96.107,
  ch06: 100.891,
  ch07: 81.107,
} as const;

export const LONG01_VO_OFFSETS = {
  ch01: 0,
  ch02: LONG01_TITLE_CARD_FRAMES,
  ch03: LONG01_TITLE_CARD_FRAMES,
  ch04: LONG01_TITLE_CARD_FRAMES,
  ch05: LONG01_TITLE_CARD_FRAMES,
  ch06: LONG01_TITLE_CARD_FRAMES,
  ch07: LONG01_TITLE_CARD_FRAMES,
} as const;

const calcFrames = (voSec: number, offset: number): number =>
  offset + Math.ceil(voSec * LONG01_FPS) + LONG01_TAIL_FRAMES;

export const LONG01_CH01_FRAMES = calcFrames(LONG01_VO_SECONDS.ch01, LONG01_VO_OFFSETS.ch01); // 1935
export const LONG01_CH02_FRAMES = calcFrames(LONG01_VO_SECONDS.ch02, LONG01_VO_OFFSETS.ch02); // 3066
export const LONG01_CH03_FRAMES = calcFrames(LONG01_VO_SECONDS.ch03, LONG01_VO_OFFSETS.ch03); // 3316
export const LONG01_CH04_FRAMES = calcFrames(LONG01_VO_SECONDS.ch04, LONG01_VO_OFFSETS.ch04); // 3152
export const LONG01_CH05_FRAMES = calcFrames(LONG01_VO_SECONDS.ch05, LONG01_VO_OFFSETS.ch05); // 2977
export const LONG01_CH06_FRAMES = calcFrames(LONG01_VO_SECONDS.ch06, LONG01_VO_OFFSETS.ch06); // 3120
export const LONG01_CH07_FRAMES = calcFrames(LONG01_VO_SECONDS.ch07, LONG01_VO_OFFSETS.ch07); // 2527

export const LONG01_FPS_EXPORT = LONG01_FPS;
