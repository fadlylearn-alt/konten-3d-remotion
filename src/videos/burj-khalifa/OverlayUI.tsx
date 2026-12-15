import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CaptionChunk } from '../../data/video_32.subtitles';

/* 1. Header Editorial (Safe-Zone Atas) */
export const Video32HeaderOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 150, mass: 0.75 } });

  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        top: 100,
        width: 940,
        height: 150,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '12px 24px',
        boxSizing: 'border-box',
        borderRadius: 16,
        backgroundColor: 'rgba(11, 16, 23, 0.9)',
        border: '3px solid rgba(245, 158, 11, 0.85)',
        boxShadow: '0 10px 28px rgba(0,0,0,0.5)',
        transform: `translateY(${(1 - enter) * -16}px)`,
        opacity: enter,
        pointerEvents: 'none',
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <div
          style={{
            fontSize: 22,
            fontWeight: 700,
            color: '#C3CBD8',
            letterSpacing: '0.11em',
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
          }}
        >
          TEKNIK SIPIL · PONDASI PENCAKAR LANGIT
        </div>

        <div
          style={{
            padding: '4px 12px',
            borderRadius: 6,
            border: '1px solid #C3CBD8',
            color: '#C3CBD8',
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}
        >
          ILUSTRASI 3D
        </div>
      </div>

      <div
        style={{
          fontSize: 48,
          fontWeight: 800,
          color: '#FFFFFF',
          lineHeight: 1.08,
          letterSpacing: '-0.01em',
          marginTop: 8,
          textTransform: 'uppercase',
          whiteSpace: 'nowrap',
        }}
      >
        BURJ KHALIFA DI ATAS PASIR
      </div>
    </div>
  );
};

/* 2. Stepper Anti-Terpotong: Label singkat 1. BOR TIANG · 2. GESEKAN · 3. RAKIT · 4. SEBAR */
const STEPS = [
  { num: 1, label: 'BOR TIANG' },
  { num: 2, label: 'GESEKAN' },
  { num: 3, label: 'RAKIT' },
  { num: 4, label: 'SEBAR' },
];

export const Stepper4Overlay: React.FC<{ activeStep: number }> = ({ activeStep }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (activeStep <= 0) return null;

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 160, mass: 0.7 } });
  const activeObj = STEPS[activeStep - 1];

  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        top: 262,
        width: 940,
        display: 'flex',
        flexDirection: 'column',
        pointerEvents: 'none',
        fontFamily: 'Inter, system-ui, sans-serif',
        opacity: enter,
        transform: `translateY(${(1 - enter) * 10}px)`,
      }}
    >
      <div style={{ display: 'flex', gap: 12, height: 68 }}>
        {STEPS.map((s) => {
          const isActive = s.num === activeStep;
          return (
            <div
              key={s.num}
              style={{
                flex: 1,
                height: 68,
                borderRadius: 999,
                backgroundColor: isActive ? '#F59E0B' : 'rgba(11,16,23,0.75)',
                border: '1px solid rgba(255,255,255,0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0 12px',
                gap: 8,
                boxSizing: 'border-box',
              }}
            >
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 999,
                  backgroundColor: isActive ? '#111827' : 'rgba(255,255,255,0.16)',
                  color: isActive ? '#F59E0B' : '#FFFFFF',
                  fontSize: 18,
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {s.num}
              </div>
              <div
                style={{
                  color: isActive ? '#111827' : '#FFFFFF',
                  fontSize: 19,
                  fontWeight: 800,
                  letterSpacing: '0.02em',
                  whiteSpace: 'nowrap',
                }}
              >
                {s.label}
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 8,
          marginLeft: 12,
          color: '#F59E0B',
          fontSize: 24,
          fontWeight: 800,
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
          textShadow: '0 2px 8px rgba(0,0,0,0.85)',
        }}
      >
        LANGKAH {activeStep}/4 · {activeObj ? activeObj.label : ''}
      </div>
    </div>
  );
};

/* 3. Split-Screen Badges (Scene 2) */
export const SplitScreenBadges: React.FC<{
  topLabel: string;
  bottomLabel: string;
  startFrame: number;
  endFrame: number;
}> = ({ topLabel, bottomLabel, startFrame, endFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;
  const enter = spring({ frame: frame - startFrame, fps, config: { damping: 15, stiffness: 180 } });

  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, pointerEvents: 'none', opacity: enter, fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div style={{ position: 'absolute', left: 0, top: 960, width: 1080, height: 3, backgroundColor: 'rgba(255,255,255,0.35)' }} />
      <div
        style={{
          position: 'absolute',
          left: 70,
          top: 395,
          padding: '12px 24px',
          borderRadius: 12,
          backgroundColor: 'rgba(11,16,23,0.88)',
          borderLeft: '6px solid #EF4444',
          color: '#FFFFFF',
          fontSize: 30,
          fontWeight: 800,
          letterSpacing: '0.04em',
          boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
        }}
      >
        {topLabel}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 70,
          top: 990,
          padding: '12px 24px',
          borderRadius: 12,
          backgroundColor: 'rgba(11,16,23,0.88)',
          borderLeft: '6px solid #22C55E',
          color: '#FFFFFF',
          fontSize: 30,
          fontWeight: 800,
          letterSpacing: '0.04em',
          boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
        }}
      >
        {bottomLabel}
      </div>
    </div>
  );
};

/* 4. Leader Callout, DataCard, PunchPill, SceneTagPill */
export const LeaderCallout: React.FC<{
  fromX: number;
  fromY: number;
  boxX: number;
  boxY: number;
  title: string;
  subtitle?: string;
  startFrame: number;
}> = ({ fromX, fromY, boxX, boxY, title, subtitle, startFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame) return null;

  const localF = frame - startFrame;
  const lineP = interpolate(localF, [0, 10], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const boxAnim = spring({ frame: localF, fps, config: { damping: 15, stiffness: 170 } });
  const targetX = boxX + 200;
  const targetY = boxY + 35;

  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, pointerEvents: 'none', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line
          x1={fromX}
          y1={fromY}
          x2={fromX + (targetX - fromX) * lineP}
          y2={fromY + (targetY - fromY) * lineP}
          stroke="#F59E0B"
          strokeWidth={4}
          strokeLinecap="round"
        />
        <circle cx={fromX} cy={fromY} r={8} fill="#F59E0B" />
      </svg>
      <div
        style={{
          position: 'absolute',
          left: boxX,
          top: boxY,
          transform: `scale(${boxAnim})`,
          padding: '12px 20px',
          borderRadius: 12,
          backgroundColor: 'rgba(11,16,23,0.9)',
          border: '2px solid #F59E0B',
          boxShadow: '0 8px 24px rgba(0,0,0,0.55)',
          maxWidth: 450,
        }}
      >
        <div style={{ color: '#F59E0B', fontSize: 23, fontWeight: 800, letterSpacing: '0.03em' }}>{title}</div>
        {subtitle && <div style={{ color: '#E2E8F0', fontSize: 20, fontWeight: 600, marginTop: 3 }}>{subtitle}</div>}
      </div>
    </div>
  );
};

export const DataCard: React.FC<{
  x: number;
  y: number;
  title: string;
  value: string;
  unit: string;
  startFrame: number;
}> = ({ x, y, title, value, unit, startFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame) return null;
  const anim = spring({ frame: frame - startFrame, fps, config: { damping: 15, stiffness: 170 } });

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `scale(${anim})`,
        padding: '14px 22px',
        borderRadius: 14,
        backgroundColor: 'rgba(11,16,23,0.9)',
        border: '2px solid rgba(56,189,248,0.85)',
        boxShadow: '0 8px 24px rgba(0,0,0,0.55)',
        pointerEvents: 'none',
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      <div style={{ color: '#94A3B8', fontSize: 18, fontWeight: 700, letterSpacing: '0.05em' }}>{title}</div>
      <div style={{ color: '#38BDF8', fontSize: 32, fontWeight: 900, marginTop: 2 }}>{value}</div>
      <div style={{ color: '#F8FAFC', fontSize: 19, fontWeight: 600, marginTop: 2 }}>{unit}</div>
    </div>
  );
};

export const PunchPill: React.FC<{
  x: number;
  y: number;
  label: string;
  tone: 'danger' | 'amber' | 'ok';
  startFrame: number;
  endFrame: number;
}> = ({ x, y, label, tone, startFrame, endFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;
  const s = spring({ frame: frame - startFrame, fps, config: { damping: 12, stiffness: 210 } });
  const palette =
    tone === 'danger'
      ? { bg: '#991B1B', border: '#EF4444', text: '#FFFFFF' }
      : tone === 'ok'
      ? { bg: '#065F46', border: '#22C55E', text: '#ECFDF5' }
      : { bg: '#F59E0B', border: '#FEF08A', text: '#111827' };

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${s})`,
        padding: '14px 32px',
        borderRadius: 999,
        backgroundColor: palette.bg,
        border: `3px solid ${palette.border}`,
        color: palette.text,
        fontSize: 34,
        fontWeight: 900,
        letterSpacing: '0.04em',
        boxShadow: '0 10px 28px rgba(0,0,0,0.5)',
        whiteSpace: 'nowrap',
        pointerEvents: 'none',
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      {label}
    </div>
  );
};

export const SceneTagPill: React.FC<{
  x: number;
  y: number;
  label: string;
  tone: 'amber' | 'ok';
  startFrame: number;
  endFrame: number;
}> = ({ x, y, label, tone, startFrame, endFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;
  const s = spring({ frame: frame - startFrame, fps, config: { damping: 14, stiffness: 180 } });
  const border = tone === 'ok' ? '#22C55E' : '#F59E0B';
  const color = tone === 'ok' ? '#D1FAE5' : '#FEF08A';

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${s})`,
        padding: '12px 26px',
        borderRadius: 14,
        backgroundColor: 'rgba(11,16,23,0.9)',
        border: `3px solid ${border}`,
        color,
        fontSize: 27,
        fontWeight: 800,
        letterSpacing: '0.03em',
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

/* 5. Karaoke Subtitle (Sembunyi total saat CTA mulai agar End CTA bersih tanpa sisa blur!) */
export const KaraokeSubtitle: React.FC<{
  subtitles: readonly CaptionChunk[];
  hiddenFromFrame: number;
}> = ({ subtitles, hiddenFromFrame }) => {
  const frame = useCurrentFrame();
  if (frame >= hiddenFromFrame) return null;

  const currentSec = frame / 30;
  const active = subtitles.find((seg) => currentSec >= seg.startSec && currentSec < seg.endSec);
  if (!active || active.tokens.length === 0) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        top: 1420,
        width: 940,
        height: 200,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          backgroundColor: 'rgba(11, 16, 23, 0.84)',
          padding: '18px 28px',
          borderRadius: 18,
          border: '2px solid rgba(255,255,255,0.18)',
          textAlign: 'center',
          maxWidth: 900,
          lineHeight: 1.25,
          fontFamily: "'Arial Black', 'Impact', Inter, system-ui, sans-serif",
          fontWeight: 900,
          fontSize: 48,
          textShadow: '3px 3px 0 #000000, -2px -2px 0 #000000, 2px -2px 0 #000000, -2px 2px 0 #000000',
        }}
      >
        {active.tokens.map((word, idx) => {
          const isCurrentWord = currentSec >= word.startSec && currentSec <= word.endSec;
          return (
            <span
              key={`${idx}-${word.text}`}
              style={{
                display: 'inline-block',
                backgroundColor: isCurrentWord ? '#F59E0B' : 'transparent',
                color: isCurrentWord ? '#111827' : '#FFFFFF',
                borderRadius: 6,
                padding: isCurrentWord ? '2px 8px' : '2px 4px',
                margin: '0 4px',
              }}
            >
              {word.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/* 6. End CTA Screen (100% bebas typo & tanpa teks subtitle buram di belakang) */
export const EndCTAOverlay: React.FC<{ startFrame: number }> = ({ startFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame) return null;

  const anim = spring({ frame: frame - startFrame, fps, config: { damping: 16, stiffness: 140 } });
  const pulse = 1 + Math.sin((frame - startFrame) * 0.15) * 0.025;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: 1080,
        height: 1920,
        backgroundColor: 'rgba(5, 8, 12, 0.8)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 80px',
        boxSizing: 'border-box',
        pointerEvents: 'none',
        fontFamily: 'Inter, system-ui, sans-serif',
        opacity: anim,
      }}
    >
      <div
        style={{
          fontSize: 52,
          fontWeight: 800,
          color: '#FFFFFF',
          textAlign: 'center',
          lineHeight: 1.15,
          marginBottom: 44,
          textTransform: 'uppercase',
          textShadow: '0 4px 16px rgba(0,0,0,0.8)',
        }}
      >
        REKAYASA GEDUNG APA LAGI YANG MAU KITA BEDAH?
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          width: '100%',
          maxWidth: 780,
          marginBottom: 46,
        }}
      >
        {[
          'PEREDAM GEMPA TAIPEI 101',
          'GEDUNG MIRING ANTI ROBOH',
          'JEMBATAN KABEL RAKSASA',
          'TEROWONGAN BAWAH LAUT',
        ].map((topic, i) => (
          <div
            key={i}
            style={{
              padding: '16px 24px',
              borderRadius: 14,
              backgroundColor: 'rgba(31, 41, 55, 0.88)',
              border: '2px solid rgba(255, 255, 255, 0.16)',
              color: '#E2E8F0',
              fontSize: 26,
              fontWeight: 700,
              textAlign: 'center',
              letterSpacing: '0.04em',
            }}
          >
            {topic}
          </div>
        ))}
      </div>

      <div
        style={{
          transform: `scale(${pulse})`,
          padding: '20px 44px',
          borderRadius: 999,
          backgroundColor: '#F59E0B',
          color: '#111827',
          fontSize: 32,
          fontWeight: 900,
          letterSpacing: '0.04em',
          boxShadow: '0 12px 36px rgba(245,158,11,0.45)',
          textTransform: 'uppercase',
        }}
      >
        💬 TULIS DI KOMENTAR
      </div>
    </div>
  );
};
