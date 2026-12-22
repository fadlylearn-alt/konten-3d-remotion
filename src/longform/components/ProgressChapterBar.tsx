import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

export interface ProgressChapterBarProps {
  /** 1-based current chapter index */
  chapterIndex: number;
  /** Total chapters in the episode */
  totalChapters: number;
  /** Optional small chapter label rendered faintly above the active segment */
  chapterTitle?: string;
  /** Active progress fill color */
  accentColor?: string;
  /** Unfilled track color */
  trackColor?: string;
  /** Bar thickness in pixels (default: 6) */
  height?: number;
  /** Show subtle chapter index/title chip in bottom-right above bar */
  showLabel?: boolean;
}

const FONT_MONO = "'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace";

export const ProgressChapterBar: React.FC<ProgressChapterBarProps> = ({
  chapterIndex,
  totalChapters,
  chapterTitle,
  accentColor = '#0284C7',
  trackColor = 'rgba(15, 23, 42, 0.16)',
  height = 6,
  showLabel = true,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const safeTotal = Math.max(1, totalChapters);
  const safeIndex = Math.min(safeTotal, Math.max(1, chapterIndex));
  const chapterProgress = Math.min(
    1,
    Math.max(0, durationInFrames > 1 ? frame / (durationInFrames - 1) : 1),
  );

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: 'none',
        zIndex: 50,
      }}
    >
      {showLabel ? (
        <div
          style={{
            position: 'absolute',
            right: 28,
            bottom: height + 10,
            fontFamily: FONT_MONO,
            fontSize: 13,
            fontWeight: 600,
            letterSpacing: '0.06em',
            color: 'rgba(15, 23, 42, 0.72)',
            backgroundColor: 'rgba(255, 255, 255, 0.78)',
            backdropFilter: 'blur(6px)',
            padding: '4px 10px',
            borderRadius: 4,
            border: '1px solid rgba(15, 23, 42, 0.08)',
          }}
        >
          {String(safeIndex).padStart(2, '0')}/{String(safeTotal).padStart(2, '0')}
          {chapterTitle ? ` · ${chapterTitle}` : ''}
        </div>
      ) : null}

      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          width: '100%',
          height,
          gap: 3,
          backgroundColor: 'rgba(255, 255, 255, 0.5)',
        }}
      >
        {Array.from({ length: safeTotal }).map((_, idx) => {
          const num = idx + 1;
          const fillRatio =
            num < safeIndex ? 1 : num === safeIndex ? chapterProgress : 0;

          return (
            <div
              key={num}
              style={{
                flex: 1,
                height: '100%',
                backgroundColor: trackColor,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${(fillRatio * 100).toFixed(2)}%`,
                  height: '100%',
                  backgroundColor: accentColor,
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
