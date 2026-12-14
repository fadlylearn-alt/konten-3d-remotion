import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CaptionChunk } from '../../data/video_29.subtitles';

export const Video29HeaderOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 150, mass: 0.75 } });

  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        top: 110,
        width: 940,
        height: 170,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '12px 22px',
        boxSizing: 'border-box',
        borderRadius: 18,
        backgroundColor: 'rgba(15, 23, 42, 0.88)',
        border: '3px solid rgba(250, 204, 21, 0.88)',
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
          padding: '3px 12px',
          borderRadius: 6,
          backgroundColor: '#38BDF8',
          color: '#0F172A',
          fontSize: 16,
          fontWeight: 900,
          letterSpacing: 1.5,
          marginBottom: 7,
        }}
      >
        DIKIT LAGI ENGINEER // 3D
      </div>

      <div style={{ fontSize: 33, fontWeight: 900, color: '#F8FAFC', lineHeight: 1.1, letterSpacing: 0.4 }}>
        JALAN DI ATAS RAWA
      </div>

      <div
        style={{
          alignSelf: 'flex-start',
          marginTop: 4,
          padding: '3px 11px',
          borderRadius: 6,
          backgroundColor: '#FACC15',
          color: '#0F172A',
          fontSize: 31,
          fontWeight: 900,
          lineHeight: 1.08,
          letterSpacing: 0.4,
        }}
      >
        KOK TIDAK AMBLES?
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

const TONE_STYLES: Record<StatusPillProps['tone'], { bg: string; border: string; text: string }> = {
  blue: { bg: 'rgba(15,23,42,0.9)', border: '#38BDF8', text: '#E0F2FE' },
  red: { bg: 'rgba(69,10,10,0.92)', border: '#EF4444', text: '#FEE2E2' },
  green: { bg: 'rgba(6,78,59,0.92)', border: '#10B981', text: '#D1FAE5' },
  amber: { bg: 'rgba(28,25,23,0.9)', border: '#FACC15', text: '#FEF08A' },
};

export const SceneStatusPill: React.FC<StatusPillProps> = ({ label, tone, x, y, startFrame = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame) return null;

  const s = spring({ frame: frame - startFrame, fps, config: { damping: 14, stiffness: 185, mass: 0.7 } });
  const palette = TONE_STYLES[tone];

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${s})`,
        padding: '11px 22px',
        borderRadius: 14,
        backgroundColor: palette.bg,
        border: `3px solid ${palette.border}`,
        color: palette.text,
        fontSize: 26,
        fontWeight: 900,
        letterSpacing: 0.6,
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

/** Kartu label teknis (safe-zone visual, bawah area 3D, di atas subtitle). */
export const TechLabelCard: React.FC<{
  title: string;
  subtitle?: string;
  x?: number;
  y?: number;
  startFrame?: number;
  tone?: 'amber' | 'green';
}> = ({ title, subtitle, x = 540, y = 1235, startFrame = 0, tone = 'amber' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame) return null;

  const s = spring({ frame: frame - startFrame, fps, config: { damping: 15, stiffness: 160, mass: 0.7 } });
  const border = tone === 'amber' ? '#FACC15' : '#10B981';
  const accent = tone === 'amber' ? '#FACC15' : '#34D399';

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${s})`,
        minWidth: 520,
        maxWidth: 860,
        padding: '12px 26px',
        borderRadius: 16,
        backgroundColor: 'rgba(15,23,42,0.9)',
        border: `3px solid ${border}`,
        boxShadow: '0 10px 26px rgba(0,0,0,0.5)',
        textAlign: 'center',
        pointerEvents: 'none',
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      <div style={{ fontSize: 30, fontWeight: 900, color: accent, letterSpacing: 0.8, lineHeight: 1.15 }}>{title}</div>
      {subtitle ? (
        <div style={{ fontSize: 21, fontWeight: 700, color: '#E2E8F0', marginTop: 4, letterSpacing: 0.4 }}>{subtitle}</div>
      ) : null}
    </div>
  );
};

export const CaptionsOverlay: React.FC<{ subtitles: readonly CaptionChunk[] }> = ({ subtitles }) => {
  const frame = useCurrentFrame();
  const currentSec = frame / 30;

  const active = subtitles.find((seg) => currentSec >= seg.startSec && currentSec < seg.endSec);
  if (!active || active.tokens.length === 0) return null;

  const startFrame = Math.round(active.startSec * 30);
  const localF = Math.max(0, frame - startFrame);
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
          backgroundColor: 'rgba(15, 23, 42, 0.78)',
          padding: '18px 28px',
          borderRadius: 18,
          border: '2px solid rgba(255,255,255,0.18)',
          textAlign: 'center',
          maxWidth: 830,
          lineHeight: 1.24,
          fontFamily: "'Arial Black', 'Impact', Inter, system-ui, sans-serif",
          fontWeight: 900,
          fontSize: 43,
          textShadow:
            '3px 3px 0 #000000, -2px -2px 0 #000000, 2px -2px 0 #000000, -2px 2px 0 #000000',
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
