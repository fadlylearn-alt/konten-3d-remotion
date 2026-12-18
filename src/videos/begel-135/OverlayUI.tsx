import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CaptionChunk } from '../../data/video_46.subtitles';

/**
 * HUD & Overlay UI untuk Episode 46 (Tekukan Besi Begel 135° Anti-Gempa).
 * 3 Polesan Wajib:
 * 1. Stepper label super pendek anti-elipsis: 1. SELIMUT · 2. BEGEL 90° · 3. KUNCI 135° · 4. ALAT TEKUK
 * 2. Safe-zone 9:16 lega (margin kiri/kanan 70px, atas 96px, bawah aman dari UI YouTube/TikTok)
 * 3. Karaoke Subtitle sembunyi penuh saat End Affiliate CTA muncul, bebas typo, tanpa panah keranjang kiri bawah
 */

/* ------------------------------------------------------------------ */
/* 1. Header Editorial (Kiri atas + Kanan atas Badge)                 */
/* ------------------------------------------------------------------ */
export const Video46HeaderOverlay: React.FC<{ fadeOutAt?: number }> = ({ fadeOutAt = 99999 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 150, mass: 0.75 } });
  const exit =
    frame >= fadeOutAt
      ? interpolate(frame, [fadeOutAt, fadeOutAt + 8], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  if (exit <= 0.01) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        top: 96,
        width: 940,
        height: 150,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '12px 24px',
        boxSizing: 'border-box',
        borderRadius: 16,
        backgroundColor: 'rgba(11, 16, 23, 0.92)',
        border: '3px solid rgba(245, 158, 11, 0.85)',
        boxShadow: '0 10px 28px rgba(0,0,0,0.5)',
        transform: `translateY(${(1 - enter) * -16}px)`,
        opacity: enter * exit,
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
            fontSize: 24,
            fontWeight: 700,
            color: '#C3CBD8',
            letterSpacing: '0.11em',
            textTransform: 'uppercase',
          }}
        >
          TEKNIK SIPIL · STRUKTUR ANTI-GEMPA
        </div>

        <div
          style={{
            padding: '4px 12px',
            borderRadius: 6,
            border: '1px solid #C3CBD8',
            color: '#C3CBD8',
            fontSize: 21,
            fontWeight: 600,
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
          }}
        >
          ILUSTRASI 3D
        </div>
      </div>

      <div
        style={{
          fontSize: 38,
          fontWeight: 800,
          color: '#FFFFFF',
          lineHeight: 1.08,
          letterSpacing: '-0.01em',
          marginTop: 8,
          textTransform: 'uppercase',
          whiteSpace: 'nowrap',
        }}
      >
        WAJIB TEKUK BEGEL 135°!
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 2. Stepper 4 Tahap Super Pendek Anti-Elipsis (Scene 3–6)           */
/* ------------------------------------------------------------------ */
const STEPS = [
  { num: 1, pill: '1. SELIMUT', name: 'SELIMUT BETON LUAR RETAK & RONTOK' },
  { num: 2, pill: '2. BEGEL 90°', name: 'KAIT 90° TERBUKA & BESI BUCKLING' },
  { num: 3, pill: '3. KUNCI 135°', name: 'KAIT 135° MENGUNCI INTI (SNI 2847)' },
  { num: 4, pill: '4. ALAT TEKUK', name: 'ALAT TEKUK BEGEL 135° SERAGAM' },
] as const;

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
      <div
        style={{
          display: 'flex',
          gap: 12,
          height: 68,
          width: 940,
        }}
      >
        {STEPS.map((s) => {
          const isActive = s.num === activeStep;
          return (
            <div
              key={`step-${s.num}`}
              style={{
                flex: 1,
                height: 68,
                borderRadius: 999,
                backgroundColor: isActive ? '#F59E0B' : 'rgba(11,16,23,0.86)',
                border: isActive ? '2px solid #FBBF24' : '1px solid rgba(255,255,255,0.22)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0 10px',
                boxSizing: 'border-box',
                boxShadow: isActive ? '0 6px 20px rgba(245,158,11,0.35)' : 'none',
              }}
            >
              <div
                style={{
                  color: isActive ? '#111827' : '#FFFFFF',
                  fontSize: 20,
                  fontWeight: 800,
                  letterSpacing: '0.02em',
                  whiteSpace: 'nowrap',
                }}
              >
                {s.pill}
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 10,
          alignSelf: 'flex-start',
          padding: '5px 16px',
          borderRadius: 999,
          backgroundColor: 'rgba(11,16,23,0.84)',
          border: '1px solid rgba(245,158,11,0.38)',
          color: '#F59E0B',
          fontSize: 21,
          fontWeight: 800,
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
        }}
      >
        LANGKAH {activeStep}/4 · {activeObj ? activeObj.name : ''}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 3. Split-Screen Badges (Scene 2)                                   */
/* ------------------------------------------------------------------ */
export const SplitScreenBadges: React.FC<{
  topTitle: string;
  topStatus: string;
  bottomTitle: string;
  bottomStatus: string;
  startFrame: number;
  endFrame: number;
}> = ({ topTitle, topStatus, bottomTitle, bottomStatus, startFrame, endFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;

  const enter = spring({ frame: frame - startFrame, fps, config: { damping: 15, stiffness: 180 } });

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
          backgroundColor: 'rgba(255,255,255,0.48)',
        }}
      />

      {/* Baris Badge Panel Atas */}
      <div
        style={{
          position: 'absolute',
          left: 70,
          top: 292,
          width: 940,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            padding: '12px 24px',
            borderRadius: 12,
            backgroundColor: 'rgba(11,16,23,0.92)',
            border: '2px solid rgba(255,255,255,0.16)',
            borderLeft: '8px solid #EF4444',
            color: '#FFFFFF',
            fontSize: 28,
            fontWeight: 800,
            letterSpacing: '0.04em',
            boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
          }}
        >
          {topTitle}
        </div>
        <div
          style={{
            padding: '10px 22px',
            borderRadius: 999,
            backgroundColor: 'rgba(69, 10, 10, 0.94)',
            border: '2px solid #EF4444',
            color: '#FEE2E2',
            fontSize: 23,
            fontWeight: 800,
            letterSpacing: '0.05em',
            boxShadow: '0 8px 20px rgba(0,0,0,0.45)',
          }}
        >
          ⚠ {topStatus}
        </div>
      </div>

      {/* Baris Badge Panel Bawah */}
      <div
        style={{
          position: 'absolute',
          left: 70,
          top: 988,
          width: 940,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            padding: '12px 24px',
            borderRadius: 12,
            backgroundColor: 'rgba(11,16,23,0.92)',
            border: '2px solid rgba(255,255,255,0.16)',
            borderLeft: '8px solid #22C55E',
            color: '#FFFFFF',
            fontSize: 28,
            fontWeight: 800,
            letterSpacing: '0.04em',
            boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
          }}
        >
          {bottomTitle}
        </div>
        <div
          style={{
            padding: '10px 22px',
            borderRadius: 999,
            backgroundColor: 'rgba(6, 78, 59, 0.94)',
            border: '2px solid #22C55E',
            color: '#D1FAE5',
            fontSize: 23,
            fontWeight: 800,
            letterSpacing: '0.05em',
            boxShadow: '0 8px 20px rgba(0,0,0,0.45)',
          }}
        >
          ✓ {bottomStatus}
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 4. Leader Callout & Projected 3D Dimension Badge                   */
/* ------------------------------------------------------------------ */
export const LeaderCallout: React.FC<{
  fromX: number;
  fromY: number;
  boxX: number;
  boxY: number;
  title: string;
  subtitle?: string;
  startFrame: number;
  width?: number;
  tone?: 'amber' | 'danger' | 'ok';
}> = ({ fromX, fromY, boxX, boxY, title, subtitle, startFrame, width = 520, tone = 'ok' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame) return null;

  const localF = frame - startFrame;
  const lineProgress = interpolate(localF, [0, 10], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const boxAnim = spring({ frame: localF, fps, config: { damping: 15, stiffness: 170 } });
  const accent = tone === 'danger' ? '#EF4444' : tone === 'ok' ? '#22C55E' : '#F59E0B';

  const elbowX = boxX > fromX ? boxX : boxX + width;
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
      <svg style={{ position: 'absolute', width: '100%', height: '100%' }}>
        <polyline
          points={`${fromX},${fromY} ${lineEndX},${fromY} ${lineEndX},${lineEndY}`}
          fill="none"
          stroke={accent}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={fromX} cy={fromY} r={6} fill={accent} style={{ filter: `drop-shadow(0 0 8px ${accent})` }} />
      </svg>

      <div
        style={{
          position: 'absolute',
          left: boxX,
          top: boxY,
          width,
          padding: '14px 20px',
          borderRadius: 14,
          backgroundColor: 'rgba(8, 12, 18, 0.92)',
          border: `1.5px solid ${accent}`,
          boxShadow: '0 10px 28px rgba(0,0,0,0.6)',
          opacity: boxAnim,
          transform: `translateY(${(1 - boxAnim) * 8}px) scale(${0.92 + boxAnim * 0.08})`,
          boxSizing: 'border-box',
        }}
      >
        <div style={{ fontSize: 25, fontWeight: 800, color: '#FFFFFF', letterSpacing: '0.02em', textTransform: 'uppercase' }}>
          {title}
        </div>
        {subtitle && (
          <div style={{ fontSize: 20, fontWeight: 500, color: '#C3CBD8', marginTop: 4, lineHeight: 1.3 }}>
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
};

export const DimensionBadge: React.FC<{
  x: number;
  y: number;
  label: string;
  tone: 'cyan' | 'amber' | 'danger' | 'ok';
  startFrame: number;
  endFrame?: number;
}> = ({ x, y, label, tone, startFrame, endFrame = 99999 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;

  const anim = spring({ frame: frame - startFrame, fps, config: { damping: 14, stiffness: 200 } });
  const styles =
    tone === 'cyan'
      ? { bg: 'rgba(8, 47, 73, 0.94)', border: '#22D3EE', text: '#ECFEFF' }
      : tone === 'ok'
      ? { bg: 'rgba(6, 78, 59, 0.96)', border: '#22C55E', text: '#DCFCE7' }
      : tone === 'danger'
      ? { bg: 'rgba(69, 10, 10, 0.94)', border: '#EF4444', text: '#FEE2E2' }
      : { bg: 'rgba(69, 26, 3, 0.95)', border: '#F59E0B', text: '#FEF3C7' };

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${anim})`,
        padding: '7px 16px',
        borderRadius: 10,
        backgroundColor: styles.bg,
        border: `2px solid ${styles.border}`,
        color: styles.text,
        fontSize: 24,
        fontWeight: 900,
        letterSpacing: '0.03em',
        boxShadow: '0 6px 18px rgba(0,0,0,0.55)',
        whiteSpace: 'nowrap',
        pointerEvents: 'none',
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      {label}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 5. Data Card, Punch Pill & Scene Tag Pill                          */
/* ------------------------------------------------------------------ */
export const DataCard: React.FC<{
  x: number;
  y: number;
  title: string;
  value: string;
  unit?: string;
  tone?: 'amber' | 'danger' | 'ok';
  showWarningIcon?: boolean;
  startFrame: number;
}> = ({ x, y, title, value, unit, tone = 'amber', showWarningIcon = false, startFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame) return null;

  const anim = spring({ frame: frame - startFrame, fps, config: { damping: 15, stiffness: 160 } });
  const accent = tone === 'danger' ? '#EF4444' : tone === 'ok' ? '#22C55E' : '#F59E0B';

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        padding: '16px 24px',
        borderRadius: 16,
        backgroundColor: 'rgba(8, 12, 18, 0.92)',
        border: `1.5px solid ${accent}`,
        boxShadow: '0 10px 26px rgba(0,0,0,0.65)',
        pointerEvents: 'none',
        fontFamily: 'Inter, system-ui, sans-serif',
        opacity: anim,
        transform: `scale(${0.9 + anim * 0.1})`,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {showWarningIcon && (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 30,
              height: 30,
              borderRadius: 999,
              backgroundColor: accent,
              color: '#FFFFFF',
              fontSize: 19,
              fontWeight: 900,
            }}
          >
            !
          </span>
        )}
        <div style={{ fontSize: 21, fontWeight: 800, color: '#FFFFFF', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
          {title}
        </div>
      </div>
      <div style={{ fontSize: 34, fontWeight: 900, color: accent, marginTop: 6, letterSpacing: '-0.01em' }}>
        {value}
      </div>
      {unit && <div style={{ fontSize: 20, fontWeight: 600, color: '#E2E8F0', marginTop: 2 }}>{unit}</div>}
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
        padding: '14px 30px',
        borderRadius: 14,
        backgroundColor: bg,
        color: textC,
        fontSize: 38,
        fontWeight: 900,
        letterSpacing: '0.03em',
        boxShadow: '0 12px 32px rgba(0,0,0,0.65)',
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
      ? { bg: 'rgba(69,10,10,0.92)', border: '#EF4444', text: '#FEE2E2' }
      : tone === 'ok'
      ? { bg: 'rgba(6,78,59,0.92)', border: '#22C55E', text: '#D1FAE5' }
      : { bg: 'rgba(28,25,23,0.92)', border: '#F59E0B', text: '#FEF08A' };

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${anim})`,
        padding: '10px 24px',
        borderRadius: 12,
        backgroundColor: palette.bg,
        border: `2px solid ${palette.border}`,
        color: palette.text,
        fontSize: 23,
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
/* 6. Karaoke Subtitle (WAJIB sembunyi penuh saat End CTA muncul)      */
/* ------------------------------------------------------------------ */
export const KaraokeSubtitle: React.FC<{
  subtitles: readonly CaptionChunk[];
  hideAfterFrame: number;
}> = ({ subtitles, hideAfterFrame }) => {
  const frame = useCurrentFrame();
  if (frame >= hideAfterFrame) return null;

  const fadeOut =
    frame >= hideAfterFrame - 6
      ? interpolate(frame, [hideAfterFrame - 6, hideAfterFrame], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  if (fadeOut <= 0.01) return null;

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
        opacity: fadeOut,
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

/* ------------------------------------------------------------------ */
/* 7. End Affiliate Product Showcase CTA (Bersih, tanpa panah kiri)   */
/* ------------------------------------------------------------------ */
export const EndAffiliateCTAOverlay: React.FC<{ startFrame: number }> = ({ startFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame) return null;

  const localF = frame - startFrame;
  const anim = spring({ frame: localF, fps, config: { damping: 16, stiffness: 145 } });
  const pulse = 1 + Math.sin(localF * 0.16) * 0.024;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: 1080,
        height: 1920,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        alignItems: 'center',
        padding: '0 72px 170px 72px',
        boxSizing: 'border-box',
        pointerEvents: 'none',
        fontFamily: 'Inter, system-ui, sans-serif',
        opacity: anim,
      }}
    >
      {/* Kartu Produk Editorial Bersih di Bagian Bawah-Tengah (di bawah Turntable 3D Alat Tekuk Besi Begel) */}
      <div
        style={{
          width: '100%',
          maxWidth: 920,
          borderRadius: 28,
          backgroundColor: 'rgba(11, 16, 23, 0.94)',
          border: '2px solid rgba(245, 158, 11, 0.58)',
          boxShadow: '0 22px 60px rgba(0, 0, 0, 0.75)',
          padding: '40px 38px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          transform: `translateY(${(1 - anim) * 32}px) scale(${0.96 + anim * 0.04})`,
        }}
      >
        {/* Eyebrow Amber */}
        <div
          style={{
            padding: '7px 18px',
            borderRadius: 999,
            backgroundColor: 'rgba(245, 158, 11, 0.16)',
            border: '1px solid rgba(245, 158, 11, 0.5)',
            color: '#FBBF24',
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            marginBottom: 18,
          }}
        >
          REKOMENDASI PERKAKAS PROYEK
        </div>

        {/* Judul Kartu Tebal */}
        <div
          style={{
            fontSize: 38,
            fontWeight: 900,
            color: '#FFFFFF',
            textAlign: 'center',
            lineHeight: 1.15,
            letterSpacing: '-0.01em',
            textTransform: 'uppercase',
            marginBottom: 28,
          }}
        >
          ALAT TEKUK BESI BETON / BEGEL
        </div>

        {/* 3 Pill Keunggulan Rapi */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 12,
            marginBottom: 34,
          }}
        >
          {[
            'Kapasitas Besi 4–12 mm',
            'Presisi Sudut 90° & 135°',
            'Baja Tebal & Ringkas',
          ].map((feat, idx) => (
            <div
              key={`feat-${idx}`}
              style={{
                padding: '10px 20px',
                borderRadius: 999,
                backgroundColor: 'rgba(30, 41, 59, 0.94)',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                color: '#E2E8F0',
                fontSize: 21,
                fontWeight: 700,
                letterSpacing: '0.01em',
                whiteSpace: 'nowrap',
              }}
            >
              ✓ {feat}
            </div>
          ))}
        </div>

        {/* Kotak CTA Utama Amber Mencolok */}
        <div
          style={{
            transform: `scale(${pulse})`,
            width: '100%',
            maxWidth: 700,
            padding: '22px 36px',
            borderRadius: 20,
            backgroundColor: '#F59E0B',
            color: '#111827',
            fontSize: 38,
            fontWeight: 900,
            letterSpacing: '0.03em',
            textAlign: 'center',
            boxShadow: '0 14px 36px rgba(245, 158, 11, 0.45)',
            textTransform: 'uppercase',
            marginBottom: 18,
          }}
        >
          💬 KOMEN &quot;BEGEL&quot;
        </div>

        {/* Sub-CTA Pill Gelap */}
        <div
          style={{
            padding: '13px 28px',
            borderRadius: 999,
            backgroundColor: 'rgba(31, 41, 55, 0.95)',
            border: '1.5px solid rgba(255, 255, 255, 0.22)',
            color: '#F8FAFC',
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
          }}
        >
          🔗 ATAU CEK LINK DI BIO NO. 09
        </div>
      </div>
    </div>
  );
};
