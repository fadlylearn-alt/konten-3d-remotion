import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CaptionChunk } from '../../data/video_36.subtitles';

/* 1. Header Editorial (Safe-Zone Atas) */
export const Video36HeaderOverlay: React.FC = () => {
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
          TEKNIK SIPIL · REKAYASA HIDROLIKA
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
          fontSize: 42,
          fontWeight: 800,
          color: '#FFFFFF',
          lineHeight: 1.08,
          letterSpacing: '-0.01em',
          marginTop: 8,
          textTransform: 'uppercase',
          whiteSpace: 'nowrap',
        }}
      >
        RAHASIA BENDUNGAN LENGKUNG
      </div>
    </div>
  );
};

/* 2. Stepper Anti-Terpotong: 1. TEKANAN · 2. LENGKUNG · 3. TEBING · 4. MAKIN KUAT */
const STEPS = [
  { num: 1, label: 'TEKANAN' },
  { num: 2, label: 'LENGKUNG' },
  { num: 3, label: 'TEBING' },
  { num: 4, label: 'MAKIN KUAT' },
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
      <div style={{ display: 'flex', gap: 10, height: 68 }}>
        {STEPS.map((s) => {
          const isActive = s.num === activeStep;
          return (
            <div
              key={s.num}
              style={{
                flex: 1,
                height: 68,
                borderRadius: 999,
                backgroundColor: isActive ? '#F59E0B' : 'rgba(11,16,23,0.78)',
                border: '1px solid rgba(255,255,255,0.22)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0 8px',
                gap: 6,
                boxSizing: 'border-box',
              }}
            >
              <div
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 999,
                  backgroundColor: isActive ? '#111827' : 'rgba(255,255,255,0.16)',
                  color: isActive ? '#F59E0B' : '#FFFFFF',
                  fontSize: 16,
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
                  fontSize: 16,
                  fontWeight: 800,
                  letterSpacing: '0.01em',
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
          alignSelf: 'flex-start',
          padding: '4px 14px',
          borderRadius: 999,
          backgroundColor: 'rgba(11,16,23,0.72)',
          color: '#F59E0B',
          fontSize: 22,
          fontWeight: 800,
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
        }}
      >
        PRINSIP {activeStep}/4 · {activeObj ? activeObj.label : ''}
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
      <div style={{ position: 'absolute', left: 0, top: 960, width: 1080, height: 3, backgroundColor: 'rgba(255,255,255,0.4)' }} />
      <div
        style={{
          position: 'absolute',
          left: 70,
          top: 300,
          padding: '10px 22px',
          borderRadius: 12,
          backgroundColor: 'rgba(11,16,23,0.9)',
          border: '2px solid #EF4444',
          color: '#FFFFFF',
          fontSize: 26,
          fontWeight: 800,
          letterSpacing: '0.04em',
        }}
      >
        {topLabel}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 70,
          top: 995,
          padding: '10px 22px',
          borderRadius: 12,
          backgroundColor: 'rgba(11,16,23,0.9)',
          border: '2px solid #22C55E',
          color: '#FFFFFF',
          fontSize: 26,
          fontWeight: 800,
          letterSpacing: '0.04em',
        }}
      >
        {bottomLabel}
      </div>
    </div>
  );
};

/* 4. Leader Callout, Data Card, Volume Compare Card, Punch Pill, Scene Tag Pill */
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

  const progress = spring({ frame: frame - startFrame, fps, config: { damping: 16, stiffness: 170 } });
  const boxAnim = spring({ frame: Math.max(0, frame - startFrame - 5), fps, config: { damping: 14, stiffness: 180 } });

  const endX = boxX + 200;
  const endY = boxY + 42;
  const curX = fromX + (endX - fromX) * progress;
  const curY = fromY + (endY - fromY) * progress;

  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, pointerEvents: 'none', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={fromX} y1={fromY} x2={curX} y2={curY} stroke="#F59E0B" strokeWidth={4} strokeLinecap="round" />
        <circle cx={fromX} cy={fromY} r={10} fill="#F59E0B" stroke="#111827" strokeWidth={3} />
      </svg>
      <div
        style={{
          position: 'absolute',
          left: boxX,
          top: boxY,
          transformOrigin: 'left top',
          transform: `scale(${boxAnim})`,
          padding: '12px 20px',
          borderRadius: 12,
          backgroundColor: 'rgba(11,16,23,0.9)',
          border: '2px solid #F59E0B',
          boxShadow: '0 8px 24px rgba(0,0,0,0.55)',
          maxWidth: 480,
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
      <div style={{ color: '#38BDF8', fontSize: 30, fontWeight: 900, marginTop: 2 }}>{value}</div>
      <div style={{ color: '#F8FAFC', fontSize: 19, fontWeight: 600, marginTop: 2 }}>{unit}</div>
    </div>
  );
};

export const VolumeCompareCard: React.FC<{
  x: number;
  y: number;
  startFrame: number;
}> = ({ x, y, startFrame }) => {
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
        width: 900,
        transform: `scale(${anim})`,
        padding: '16px 24px',
        borderRadius: 16,
        backgroundColor: 'rgba(11,16,23,0.92)',
        border: '2px solid rgba(245,158,11,0.85)',
        boxShadow: '0 10px 28px rgba(0,0,0,0.55)',
        pointerEvents: 'none',
        fontFamily: 'Inter, system-ui, sans-serif',
        boxSizing: 'border-box',
      }}
    >
      <div style={{ color: '#94A3B8', fontSize: 18, fontWeight: 800, letterSpacing: '0.06em', marginBottom: 10 }}>
        PERBANDINGAN VOLUME BETON
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 10 }}>
        <div style={{ width: 250, color: '#E2E8F0', fontSize: 20, fontWeight: 700 }}>BENDUNGAN GRAVITASI</div>
        <div style={{ flex: 1, height: 22, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
          <div style={{ width: '100%', height: '100%', backgroundColor: '#94A3B8' }} />
        </div>
        <div style={{ width: 70, color: '#E2E8F0', fontSize: 20, fontWeight: 800, textAlign: 'right' }}>100%</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ width: 250, color: '#F59E0B', fontSize: 20, fontWeight: 800 }}>BENDUNGAN LENGKUNG</div>
        <div style={{ flex: 1, height: 22, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
          <div style={{ width: '30%', height: '100%', backgroundColor: '#22C55E' }} />
        </div>
        <div style={{ width: 70, color: '#22C55E', fontSize: 20, fontWeight: 900, textAlign: 'right' }}>30%</div>
      </div>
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

/* 5. Karaoke Subtitle (hilang total saat CTA_START agar tidak ada bayangan teks di belakang CTA) */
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

/* 6. End CTA Screen (100% bebas typo & tanpa sisa teks subtitle di belakangnya) */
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
        backgroundColor: 'rgba(5, 8, 12, 0.82)',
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
          fontSize: 48,
          fontWeight: 800,
          color: '#FFFFFF',
          textAlign: 'center',
          lineHeight: 1.15,
          marginBottom: 42,
          textTransform: 'uppercase',
          textShadow: '0 4px 16px rgba(0,0,0,0.8)',
        }}
      >
        REKAYASA BENDUNGAN APA LAGI YANG MAU KITA BEDAH?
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
          'LUBANG SALURAN PENELAN AIR',
          'PEMBANGKIT LISTRIK TENAGA AIR',
          'TANGGUL LAUT RAKSASA BELANDA',
          'BETON ANTI RETAK OTOMATIS',
        ].map((topic, i) => (
          <div
            key={i}
            style={{
              padding: '16px 24px',
              borderRadius: 14,
              backgroundColor: 'rgba(31, 41, 55, 0.9)',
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
