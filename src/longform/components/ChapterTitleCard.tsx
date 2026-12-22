import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export interface ChapterTitleCardProps {
  /** 1-based chapter index */
  chapterNumber: number;
  /** Total chapters in the episode */
  totalChapters: number;
  /** Main chapter title */
  title: string;
  /** Optional concise technical subtitle */
  subtitle?: string;
  /** Display duration in frames (default: 75 frames = 2.5s @ 30fps) */
  durationInFrames?: number;
  /** Brand accent color */
  accentColor?: string;
  /** Optional label prefix (default: "BAB") */
  prefix?: string;
}

const FONT_SANS = "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif";
const FONT_MONO = "'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace";

export const ChapterTitleCard: React.FC<ChapterTitleCardProps> = ({
  chapterNumber,
  totalChapters,
  title,
  subtitle,
  durationInFrames = 75,
  accentColor = '#0284C7',
  prefix = 'BAB',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame >= durationInFrames || frame < 0) {
    return null;
  }

  const fadeOutFrames = Math.min(14, Math.floor(durationInFrames * 0.22));
  const enterProgress = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 130, mass: 0.9 },
  });

  const exitOpacity = interpolate(
    frame,
    [durationInFrames - fadeOutFrames, durationInFrames],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const backdropOpacity = interpolate(
    frame,
    [0, 10, durationInFrames - fadeOutFrames, durationInFrames],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const translateY = interpolate(enterProgress, [0, 1], [34, 0]);
  const barScaleX = interpolate(enterProgress, [0, 1], [0, 1]);
  const paddedChapter = String(chapterNumber).padStart(2, '0');
  const paddedTotal = String(Math.max(1, totalChapters)).padStart(2, '0');
  const safeTotal = Math.max(1, totalChapters);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: `rgba(241, 245, 249, ${0.92 * backdropOpacity})`,
        backdropFilter: 'blur(12px)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'flex-start',
        padding: '0 128px',
        fontFamily: FONT_SANS,
        pointerEvents: 'none',
        zIndex: 40,
      }}
    >
      {/* Subtle architectural grid overlay */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.35 * backdropOpacity,
          backgroundImage:
            'linear-gradient(to right, rgba(15, 23, 42, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.06) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      {/* Main Card Content */}
      <div
        style={{
          position: 'relative',
          maxWidth: 1480,
          opacity: exitOpacity,
          transform: `translateY(${translateY}px)`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            marginBottom: 24,
          }}
        >
          <div
            style={{
              backgroundColor: accentColor,
              color: '#FFFFFF',
              fontFamily: FONT_MONO,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: '0.14em',
              padding: '8px 20px',
              borderRadius: 6,
            }}
          >
            {prefix} {paddedChapter} / {paddedTotal}
          </div>

          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 19,
              fontWeight: 600,
              color: '#475569',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            DIKIT LAGI ENGINEER
          </div>
        </div>

        <h1
          style={{
            margin: 0,
            fontSize: 78,
            lineHeight: 1.08,
            fontWeight: 800,
            color: '#0F172A',
            letterSpacing: '-0.025em',
          }}
        >
          {title}
        </h1>

        {subtitle ? (
          <p
            style={{
              margin: '20px 0 0 0',
              fontSize: 30,
              lineHeight: 1.35,
              fontWeight: 500,
              color: '#334155',
              maxWidth: 1200,
            }}
          >
            {subtitle}
          </p>
        ) : null}

        {/* Accent bar */}
        <div
          style={{
            marginTop: 34,
            width: 160,
            height: 6,
            borderRadius: 3,
            backgroundColor: accentColor,
            transformOrigin: 'left center',
            transform: `scaleX(${barScaleX})`,
          }}
        />

        {/* Chapter position indicator */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            marginTop: 32,
          }}
        >
          {Array.from({ length: safeTotal }).map((_, idx) => {
            const num = idx + 1;
            const isActive = num === chapterNumber;
            const isCompleted = num < chapterNumber;
            return (
              <div
                key={num}
                style={{
                  width: isActive ? 54 : 22,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: isActive
                    ? accentColor
                    : isCompleted
                      ? '#0F172A'
                      : 'rgba(15, 23, 42, 0.16)',
                  transition: 'none',
                }}
              />
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
