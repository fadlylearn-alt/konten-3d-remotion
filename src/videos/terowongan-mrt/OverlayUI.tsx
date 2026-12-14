import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CaptionChunk } from '../../data/video_30.subtitles';

/**
 * HUD & Overlay UI untuk Video 30 (Terowongan MRT / TBM)
 * Mengikuti standar desain civil-3d-diorama (references/design-system.md).
 * Kanvas 1080x1920, Safe-zone terjaga.
 */

/* ------------------------------------------------------------------ */
/* 1. Header Block (Kiri atas: Eyebrow + Judul + Kanan atas: Badge)   */
/* ------------------------------------------------------------------ */
export const Video30HeaderOverlay: React.FC = () => {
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
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            fontSize: 26,
            fontWeight: 600,
            color: '#C3CBD8',
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
          }}
        >
          TEKNIK SIPIL · TEROWONGAN BAWAH TANAH
        </div>

        <div
          style={{
            padding: '4px 12px',
            borderRadius: 6,
            border: '1px solid #C3CBD8',
            color: '#C3CBD8',
            fontSize: 22,
            fontWeight: 600,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
          }}
        >
          ILUSTRASI 3D
        </div>
      </div>

      <div
        style={{
          fontSize: 56,
          fontWeight: 800,
          color: '#FFFFFF',
          lineHeight: 1.06,
          letterSpacing: '-0.01em',
          marginTop: 6,
          textTransform: 'uppercase',
        }}
      >
        BOR MRT DI BAWAH KOTA
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 2. Stepper 4 Tahap (y 260..350)                                     */
/* ------------------------------------------------------------------ */
const STEPS = [
  { num: 1, label: 'BOR & TEKANAN' },
  { num: 2, label: 'KONVEYOR' },
  { num: 3, label: 'CINCIN BETON' },
  { num: 4, label: 'GROUTING' },
];

export const Stepper4Overlay: React.FC<{ activeStep: number }> = ({ activeStep }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (activeStep <= 0) return null;

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 160, mass: 0.7 } });
  const activeObj = STEPS[activeStep - 1];
  const itemW = (1000 - 3 * 14) / 4;

  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        top: 260,
        width: 940,
        height: 90,
        display: 'flex',
        flexDirection: 'column',
        pointerEvents: 'none',
        fontFamily: 'Inter, system-ui, sans-serif',
        opacity: enter,
        transform: `translateY(${(1 - enter) * 12}px)`,
      }}
    >
      <div
        style={{
          display: 'flex',
          gap: 14,
          height: 74,
        }}
      >
        {STEPS.map((s) => {
          const isActive = s.num === activeStep;
          return (
            <div
              key={`step-${s.num}`}
              style={{
                width: itemW,
                height: 74,
                borderRadius: 999,
                backgroundColor: isActive ? '#F59E0B' : 'rgba(11,16,23,0.65)',
                border: '1px solid rgba(255,255,255,0.18)',
                display: 'flex',
                alignItems: 'center',
                padding: '0 16px',
                gap: 10,
                boxSizing: 'border-box',
                transition: 'all 0.3s ease',
              }}
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 999,
                  backgroundColor: isActive ? '#111827' : 'rgba(255,255,255,0.15)',
                  color: isActive ? '#F59E0B' : '#FFFFFF',
                  fontSize: 20,
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {s.num}
              </div>
              <div
                style={{
                  color: isActive ? '#111827' : '#FFFFFF',
                  fontSize: 22,
                  fontWeight: 700,
                  letterSpacing: '0.02em',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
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
          marginTop: 6,
          marginLeft: 18,
          color: '#F59E0B',
          fontSize: 26,
          fontWeight: 700,
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
          textShadow: '0 2px 8px rgba(0,0,0,0.8)',
        }}
      >
        LANGKAH {activeStep}/4 · {activeObj ? activeObj.label : ''}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 3. Split-Screen Badges (Scene 2)                                   */
/* ------------------------------------------------------------------ */
export const SplitScreenBadges: React.FC<{
  topLabel: string;
  bottomLabel: string;
  topTone: 'danger' | 'ok';
  bottomTone: 'danger' | 'ok';
  startFrame: number;
  endFrame: number;
}> = ({ topLabel, bottomLabel, topTone, bottomTone, startFrame, endFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;

  const enter = spring({ frame: frame - startFrame, fps, config: { damping: 15, stiffness: 180 } });

  const topColor = topTone === 'danger' ? '#EF4444' : '#22C55E';
  const bottomColor = bottomTone === 'danger' ? '#EF4444' : '#22C55E';

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: 1080,
        height: 1920,
        pointerEvents: 'none',
        fontFamily: 'Inter, system-ui, sans-serif',
        opacity: enter,
      }}
    >
      {/* Garis pemisah tengah (y = 960) */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 960,
          width: 1080,
          height: 3,
          backgroundColor: 'rgba(255,255,255,0.3)',
        }}
      />

      {/* Badge panel atas */}
      <div
        style={{
          position: 'absolute',
          left: 70,
          top: 400,
          padding: '12px 24px',
          borderRadius: 12,
          backgroundColor: 'rgba(11,16,23,0.85)',
          borderLeft: `6px solid ${topColor}`,
          border: '2px solid rgba(255,255,255,0.15)',
          color: '#FFFFFF',
          fontSize: 32,
          fontWeight: 800,
          letterSpacing: '0.04em',
          boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
        }}
      >
        {topLabel}
      </div>

      {/* Badge panel bawah */}
      <div
        style={{
          position: 'absolute',
          left: 70,
          top: 990,
          padding: '12px 24px',
          borderRadius: 12,
          backgroundColor: 'rgba(11,16,23,0.85)',
          borderLeft: `6px solid ${bottomColor}`,
          border: '2px solid rgba(255,255,255,0.15)',
          color: '#FFFFFF',
          fontSize: 32,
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

/* ------------------------------------------------------------------ */
/* 4. Leader Callout                                                  */
/* ------------------------------------------------------------------ */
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
  const lineProgress = interpolate(localF, [0, 10], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const boxAnim = spring({ frame: localF, fps, config: { damping: 15, stiffness: 170 } });

  const elbowX = boxX > fromX ? boxX : boxX + 380;
  const lineEndX = fromX + (elbowX - fromX) * lineProgress;
  const lineEndY = fromY + (boxY - fromY) * lineProgress;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: 1080,
        height: 1920,
        pointerEvents: 'none',
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      {/* Garis leader SVG */}
      <svg style={{ position: 'absolute', width: '100%', height: '100%' }}>
        <polyline
          points={`${fromX},${fromY} ${lineEndX},${fromY} ${lineEndX},${lineEndY}`}
          fill="none"
          stroke="#F59E0B"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={fromX} cy={fromY} r={5} fill="#F59E0B" style={{ filter: 'drop-shadow(0 0 8px #F59E0B)' }} />
      </svg>

      {/* Kotak Callout */}
      <div
        style={{
          position: 'absolute',
          left: boxX,
          top: boxY,
          width: 380,
          padding: '14px 18px',
          borderRadius: 14,
          backgroundColor: 'rgba(8, 12, 18, 0.88)',
          border: '1px solid rgba(245, 158, 11, 0.35)',
          boxShadow: '0 10px 28px rgba(0,0,0,0.6)',
          opacity: boxAnim,
          transform: `translateY(${(1 - boxAnim) * 8}px) scale(${0.9 + boxAnim * 0.1})`,
        }}
      >
        <div style={{ fontSize: 27, fontWeight: 800, color: '#FFFFFF', letterSpacing: '0.02em', textTransform: 'uppercase' }}>
          {title}
        </div>
        {subtitle && (
          <div style={{ fontSize: 21, fontWeight: 500, color: '#C3CBD8', marginTop: 4, lineHeight: 1.25 }}>
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 5. Data Card & Punch Pill & Scene Tag Pill                         */
/* ------------------------------------------------------------------ */
export const DataCard: React.FC<{
  x: number;
  y: number;
  title: string;
  value: string;
  unit?: string;
  startFrame: number;
}> = ({ x, y, title, value, unit, startFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame) return null;

  const anim = spring({ frame: frame - startFrame, fps, config: { damping: 15, stiffness: 160 } });

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        padding: '16px 22px',
        borderRadius: 16,
        backgroundColor: 'rgba(8, 12, 18, 0.9)',
        border: '1px solid rgba(245, 158, 11, 0.4)',
        boxShadow: '0 10px 26px rgba(0,0,0,0.6)',
        pointerEvents: 'none',
        fontFamily: 'Inter, system-ui, sans-serif',
        opacity: anim,
        transform: `scale(${0.9 + anim * 0.1})`,
      }}
    >
      <div style={{ fontSize: 20, fontWeight: 700, color: '#C3CBD8', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
        {title}
      </div>
      <div style={{ fontSize: 44, fontWeight: 800, color: '#F59E0B', marginTop: 4, letterSpacing: '-0.01em' }}>
        {value}
      </div>
      {unit && <div style={{ fontSize: 19, fontWeight: 500, color: '#FFFFFF', marginTop: 2 }}>{unit}</div>}
    </div>
  );
};

export const PunchPill: React.FC<{
  x: number;
  y: number;
  label: string;
  tone: 'amber' | 'danger' | 'ok';
  startFrame: number;
  endFrame?: number;
}> = ({ x, y, label, tone, startFrame, endFrame = 99999 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;

  const anim = spring({ frame: frame - startFrame, fps, config: { damping: 12, stiffness: 200 } });
  const bg = tone === 'danger' ? '#EF4444' : tone === 'ok' ? '#22C55E' : '#F59E0B';
  const textC = tone === 'amber' ? '#111827' : '#FFFFFF';

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${anim})`,
        padding: '14px 28px',
        borderRadius: 14,
        backgroundColor: bg,
        color: textC,
        fontSize: 52,
        fontWeight: 800,
        letterSpacing: '0.02em',
        boxShadow: '0 12px 32px rgba(0,0,0,0.6)',
        whiteSpace: 'nowrap',
        pointerEvents: 'none',
        fontFamily: 'Inter, system-ui, sans-serif',
        textTransform: 'uppercase',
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
  tone: 'amber' | 'danger' | 'ok';
  startFrame: number;
  endFrame?: number;
}> = ({ x, y, label, tone, startFrame, endFrame = 99999 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;

  const anim = spring({ frame: frame - startFrame, fps, config: { damping: 15, stiffness: 180 } });
  const palette =
    tone === 'danger'
      ? { bg: 'rgba(69,10,10,0.9)', border: '#EF4444', text: '#FEE2E2' }
      : tone === 'ok'
      ? { bg: 'rgba(6,78,59,0.9)', border: '#22C55E', text: '#D1FAE5' }
      : { bg: 'rgba(28,25,23,0.9)', border: '#F59E0B', text: '#FEF08A' };

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${anim})`,
        padding: '10px 22px',
        borderRadius: 12,
        backgroundColor: palette.bg,
        border: `2px solid ${palette.border}`,
        color: palette.text,
        fontSize: 25,
        fontWeight: 800,
        letterSpacing: '0.04em',
        boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
        whiteSpace: 'nowrap',
        pointerEvents: 'none',
        fontFamily: 'Inter, system-ui, sans-serif',
        textTransform: 'uppercase',
      }}
    >
      {label}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 6. Karaoke Subtitle (y 1400..1620)                                  */
/* ------------------------------------------------------------------ */
export const KaraokeSubtitle: React.FC<{ subtitles: readonly CaptionChunk[] }> = ({ subtitles }) => {
  const frame = useCurrentFrame();
  const currentSec = frame / 30;

  const active = subtitles.find((seg) => currentSec >= seg.startSec && currentSec < seg.endSec);
  if (!active || !active.tokens || active.tokens.length === 0) return null;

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
          backgroundColor: 'rgba(11, 16, 23, 0.82)',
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
                transition: 'background-color 0.1s ease, color 0.1s ease',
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

/* ------------------------------------------------------------------ */
/* 7. End CTA Screen                                                  */
/* ------------------------------------------------------------------ */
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
        backgroundColor: 'rgba(5, 8, 12, 0.78)',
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
          fontSize: 54,
          fontWeight: 800,
          color: '#FFFFFF',
          textAlign: 'center',
          lineHeight: 1.15,
          marginBottom: 48,
          textTransform: 'uppercase',
          textShadow: '0 4px 16px rgba(0,0,0,0.8)',
        }}
      >
        Struktur bawah tanah apa lagi yang mau kita bedah?
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          width: '100%',
          maxWidth: 780,
          marginBottom: 48,
        }}
      >
        {['BENDUNGAN RAKSASA', 'PONDASI GEDUNG PENCAR LANGIT', 'TEROWONGAN BAWAH LAUT', 'STASIUN KERETA BAWAH TANAH'].map(
          (topic, i) => (
            <div
              key={`topic-${i}`}
              style={{
                padding: '16px 24px',
                borderRadius: 14,
                backgroundColor: 'rgba(31, 41, 55, 0.85)',
                border: '2px solid rgba(255, 255, 255, 0.15)',
                color: '#E2E8F0',
                fontSize: 26,
                fontWeight: 700,
                textAlign: 'center',
                letterSpacing: '0.04em',
              }}
            >
              {topic}
            </div>
          ),
        )}
      </div>

      <div
        style={{
          transform: `scale(${pulse})`,
          padding: '20px 42px',
          borderRadius: 999,
          backgroundColor: '#F59E0B',
          color: '#111827',
          fontSize: 32,
          fontWeight: 800,
          letterSpacing: '0.04em',
          boxShadow: '0 12px 36px rgba(245,158,11,0.45)',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          textTransform: 'uppercase',
        }}
      >
        💬 TULIS DI KOMENTAR
      </div>
    </div>
  );
};
