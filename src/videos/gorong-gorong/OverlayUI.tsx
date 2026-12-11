import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CaptionChunk } from '../../data/video_26.subtitles';

export const Video26HeaderOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 150, mass: 0.75 },
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        top: 110,
        width: 940,
        height: 150,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '14px 24px',
        boxSizing: 'border-box',
        borderRadius: 18,
        backgroundColor: 'rgba(15, 23, 42, 0.88)',
        border: '3px solid rgba(250, 204, 21, 0.85)',
        boxShadow: '0 10px 28px rgba(0,0,0,0.45)',
        transform: `translateY(${(1 - enter) * -16}px)`,
        opacity: enter,
        pointerEvents: 'none',
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
      }}
    >
      <div
        style={{
          alignSelf: 'flex-start',
          padding: '4px 14px',
          borderRadius: 6,
          backgroundColor: '#38BDF8',
          color: '#0F172A',
          fontSize: 17,
          fontWeight: 900,
          letterSpacing: 1.5,
          marginBottom: 8,
        }}
      >
        DIKIT LAGI ENGINEER // 3D
      </div>

      <div
        style={{
          fontSize: 34,
          fontWeight: 900,
          color: '#F8FAFC',
          lineHeight: 1.12,
          letterSpacing: 0.4,
        }}
      >
        TUTUP GORONG-GORONG
      </div>

      <div
        style={{
          alignSelf: 'flex-start',
          marginTop: 4,
          padding: '4px 12px',
          borderRadius: 6,
          backgroundColor: '#FACC15',
          color: '#0F172A',
          fontSize: 35,
          fontWeight: 900,
          lineHeight: 1.1,
          letterSpacing: 0.5,
        }}
      >
        KENAPA SELALU BULAT?
      </div>
    </div>
  );
};

export interface StatusPillProps {
  label: string;
  tone: 'blue' | 'red' | 'green' | 'amber';
  x: number;
  y: number;
  startFrame?: number;
}

const TONE_STYLES: Record<
  StatusPillProps['tone'],
  { bg: string; border: string; text: string }
> = {
  blue: { bg: 'rgba(15,23,42,0.9)', border: '#38BDF8', text: '#E0F2FE' },
  red: { bg: 'rgba(69,10,10,0.92)', border: '#EF4444', text: '#FEE2E2' },
  green: { bg: 'rgba(6,78,59,0.92)', border: '#10B981', text: '#D1FAE5' },
  amber: { bg: 'rgba(28,25,23,0.9)', border: '#FACC15', text: '#FEF08A' },
};

export const SceneStatusPill: React.FC<StatusPillProps> = ({
  label,
  tone,
  x,
  y,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame) return null;

  const s = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 14, stiffness: 185, mass: 0.7 },
  });
  const palette = TONE_STYLES[tone];

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${s})`,
        padding: '12px 24px',
        borderRadius: 14,
        backgroundColor: palette.bg,
        border: `3px solid ${palette.border}`,
        color: palette.text,
        fontSize: 27,
        fontWeight: 900,
        letterSpacing: 0.7,
        boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
        whiteSpace: 'nowrap',
        pointerEvents: 'none',
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      {label}
    </div>
  );
};

/**
 * Word-synced captions overlay inspired by the `captions` skill:
 * Centered inside Safe-Zone y = 1420..1640, bold white UPPERCASE text with
 * yellow (#FACC15) keyword highlights, thick black outline/hard shadow, and 5-frame pop scale.
 */
export const CaptionsOverlay: React.FC<{ subtitles: readonly CaptionChunk[] }> = ({
  subtitles,
}) => {
  const frame = useCurrentFrame();
  const currentSec = frame / 30;

  const active = subtitles.find(
    (seg) => currentSec >= seg.startSec && currentSec < seg.endSec
  );
  if (!active || active.tokens.length === 0) return null;

  const startFrame = Math.round(active.startSec * 30);
  const localF = Math.max(0, frame - startFrame);
  // 5-frame pop curve from captions skill: 0.85 -> 1.06 -> 1.0
  const popScale = interpolate(localF, [0, 2, 5], [0.85, 1.06, 1.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: 90,
        top: 1420,
        width: 900,
        height: 220,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          transform: `scale(${popScale})`,
          backgroundColor: 'rgba(15, 23, 42, 0.76)',
          padding: '18px 28px',
          borderRadius: 18,
          border: '2px solid rgba(255,255,255,0.18)',
          textAlign: 'center',
          maxWidth: 820,
          lineHeight: 1.24,
          fontFamily: "'Arial Black', 'Impact', Inter, system-ui, sans-serif",
          fontWeight: 900,
          fontSize: 44,
          textShadow: '3px 3px 0 #000000, -2px -2px 0 #000000, 2px -2px 0 #000000, -2px 2px 0 #000000',
        }}
      >
        {active.tokens.map((word, idx) => (
          <span
            key={`${idx}-${word}`}
            style={{
              color: active.keys[idx] ? '#FACC15' : '#FFFFFF',
              marginRight: idx < active.tokens.length - 1 ? 12 : 0,
              display: 'inline-block',
            }}
          >
            {word}
          </span>
        ))}
      </div>
    </div>
  );
};
