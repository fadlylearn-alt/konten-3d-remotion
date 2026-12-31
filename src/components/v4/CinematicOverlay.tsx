import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { formatRollingCounter } from '../../utils/v4Realism';

/**
 * Overlay Sinematik V4 (0% beban WebGL — murni HTML/CSS Remotion).
 * Menyediakan:
 * 1. CSS vignette tipis 10–15%
 * 2. Subtle warm-highlight / cool-shadow color grading
 * 3. Watermark elegan tipis `@DikitLagiEngineer` di pojok aman
 * 4. Callout Arrow HUD untuk Action-First Hook 0–3 detik
 * 5. Split-Comparison Badge (Desain Asli Hijau vs Revisi Salah Merah)
 * 6. RollingCounterHUD + OrganicDebateCard
 */

export interface CinematicOverlayProps {
  children?: React.ReactNode;
  /** Kekuatan vignette tepi layar (default 0.13 = 13%, rentang V4: 0.10–0.15). */
  vignetteOpacity?: number;
  /** Aktifkan warm-highlight / cool-shadow grading super halus. */
  enableColorGrade?: boolean;
  /** Tampilkan watermark tipis `@DikitLagiEngineer`. */
  showWatermark?: boolean;
  watermarkText?: string;
  /** Posisi watermark aman untuk Shorts 9:16 maupun Long-form 16:9. */
  layout?: 'shorts' | 'longform';
}

export const CinematicOverlay: React.FC<CinematicOverlayProps> = ({
  children,
  vignetteOpacity = 0.13,
  enableColorGrade = true,
  showWatermark = true,
  watermarkText = '@DikitLagiEngineer',
  layout = 'shorts',
}) => {
  const safeVig = Math.max(0.08, Math.min(0.18, vignetteOpacity));

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      {/* Subtle warm-highlight / cool-shadow color grading (0% WebGL) */}
      {enableColorGrade && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(155deg, rgba(255, 232, 198, 0.06) 0%, rgba(0, 0, 0, 0) 46%, rgba(30, 58, 95, 0.075) 100%)',
            mixBlendMode: 'soft-light',
          }}
        />
      )}

      {/* CSS Vignette tipis 10–15% */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 58%, rgba(8, 12, 20, ${safeVig}) 100%)`,
        }}
      />

      {children}

      {/* Watermark tipis elegan di pojok aman (menggantikan CTA lisan penutup) */}
      {showWatermark && (
        <div
          style={{
            position: 'absolute',
            right: layout === 'shorts' ? 40 : 36,
            top: layout === 'shorts' ? 88 : 28,
            fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
            fontSize: layout === 'shorts' ? 22 : 18,
            fontWeight: 700,
            letterSpacing: '0.03em',
            color: 'rgba(248, 250, 252, 0.56)',
            textShadow: '0 2px 6px rgba(9, 13, 22, 0.65)',
          }}
        >
          {watermarkText}
        </div>
      )}
    </div>
  );
};

/* ========================================================================== */
/* CALLOUT ARROW HUD (ACTION-FIRST HOOK 0–3 DETIK)                            */
/* ========================================================================== */

export interface CalloutArrowHUDProps {
  /** 2–3 kata besar pemecah scroll. */
  label: string;
  sublabel?: string;
  /** Posisi kotak label (px). */
  x: number;
  y: number;
  /** Titik ujung panah menunjuk anomali visual (px). */
  targetX: number;
  targetY: number;
  startFrame: number;
  endFrame: number;
  tone?: 'danger' | 'amber' | 'ok' | 'info';
  pulse?: boolean;
}

const CALLOUT_TONES = {
  danger: { bg: 'rgba(220, 38, 38, 0.96)', border: '#FCA5A5', stroke: '#EF4444' },
  amber: { bg: 'rgba(217, 119, 6, 0.96)', border: '#FDE68A', stroke: '#F59E0B' },
  ok: { bg: 'rgba(5, 150, 105, 0.96)', border: '#A7F3D0', stroke: '#10B981' },
  info: { bg: 'rgba(3, 105, 161, 0.96)', border: '#BAE6FD', stroke: '#38BDF8' },
} as const;

export const CalloutArrowHUD: React.FC<CalloutArrowHUDProps> = ({
  label,
  sublabel,
  x,
  y,
  targetX,
  targetY,
  startFrame,
  endFrame,
  tone = 'danger',
  pulse = true,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;

  const enter = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 12, stiffness: 260, mass: 0.48 },
  });
  const exit =
    frame >= endFrame - 5
      ? interpolate(frame, [endFrame - 5, endFrame], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;
  const p = CALLOUT_TONES[tone];
  const pulseScale = pulse ? 1 + Math.sin((frame - startFrame) * 0.34) * 0.03 : 1;

  // Titik pangkal garis panah mengarah dari label ke target
  const dx = targetX - x;
  const dy = targetY - y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const headSize = 18;
  const tipX = targetX;
  const tipY = targetY;
  const leftX = tipX - ux * headSize - uy * (headSize * 0.58);
  const leftY = tipY - uy * headSize + ux * (headSize * 0.58);
  const rightX = tipX - ux * headSize + uy * (headSize * 0.58);
  const rightY = tipY - uy * headSize - ux * (headSize * 0.58);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        opacity: enter * exit,
      }}
    >
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: 'absolute', inset: 0 }}
      >
        <line
          x1={x}
          y1={y}
          x2={tipX}
          y2={tipY}
          stroke="#090D16"
          strokeWidth={11}
          strokeLinecap="round"
        />
        <line
          x1={x}
          y1={y}
          x2={tipX}
          y2={tipY}
          stroke={p.stroke}
          strokeWidth={6}
          strokeLinecap="round"
        />
        <polygon
          points={`${tipX},${tipY} ${leftX},${leftY} ${rightX},${rightY}`}
          fill={p.stroke}
          stroke="#090D16"
          strokeWidth={3}
          strokeLinejoin="round"
        />
        <circle cx={tipX} cy={tipY} r={10 + (pulse ? Math.sin((frame - startFrame) * 0.36) * 3 : 0)} fill="none" stroke={p.border} strokeWidth={3} />
      </svg>

      <div
        style={{
          position: 'absolute',
          left: x,
          top: y,
          transform: `translate(-50%, -50%) scale(${(0.84 + enter * 0.16) * pulseScale})`,
          backgroundColor: p.bg,
          border: `4px solid ${p.border}`,
          borderRadius: 18,
          padding: '12px 24px',
          color: '#FFFFFF',
          textAlign: 'center',
          fontFamily: "'Arial Black', 'Inter', system-ui, sans-serif",
          boxShadow: '0 14px 32px rgba(9, 13, 22, 0.45)',
          whiteSpace: 'nowrap',
        }}
      >
        <div style={{ fontSize: 32, fontWeight: 900, letterSpacing: '0.02em' }}>{label}</div>
        {sublabel && (
          <div style={{ fontSize: 18, fontWeight: 700, opacity: 0.94, marginTop: 2 }}>{sublabel}</div>
        )}
      </div>
    </div>
  );
};

/* ========================================================================== */
/* SPLIT-COMPARISON BADGE (DESAIN ASLI HIJAU VS REVISI SALAH MERAH)           */
/* ========================================================================== */

export interface SplitComparisonBadgeProps {
  originalTitle?: string;
  originalValue: string;
  flawedTitle?: string;
  flawedValue: string;
  startFrame: number;
  endFrame: number;
  top?: number;
}

export const SplitComparisonBadge: React.FC<SplitComparisonBadgeProps> = ({
  originalTitle = 'DESAIN ASLI',
  originalValue,
  flawedTitle = 'REVISI SALAH',
  flawedValue,
  startFrame,
  endFrame,
  top = 210,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;

  const enter = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 13, stiffness: 220, mass: 0.55 },
  });
  const exit =
    frame >= endFrame - 5
      ? interpolate(frame, [endFrame - 5, endFrame], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'stretch',
        gap: 14,
        padding: '0 40px',
        pointerEvents: 'none',
        opacity: enter * exit,
        transform: `translateY(${(1 - enter) * -18}px) scale(${0.9 + enter * 0.1})`,
        fontFamily: "'Arial Black', 'Inter', system-ui, sans-serif",
      }}
    >
      {/* Desain Asli (Hijau Aman) */}
      <div
        style={{
          flex: 1,
          maxWidth: 460,
          backgroundColor: 'rgba(5, 150, 105, 0.94)',
          border: '3.5px solid #A7F3D0',
          borderRadius: 18,
          padding: '12px 20px',
          color: '#FFFFFF',
          textAlign: 'center',
          boxShadow: '0 10px 26px rgba(5, 150, 105, 0.36)',
        }}
      >
        <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: '0.06em', opacity: 0.92 }}>
          ✓ {originalTitle}
        </div>
        <div style={{ fontSize: 28, fontWeight: 900, marginTop: 4 }}>{originalValue}</div>
      </div>

      {/* Revisi Salah (Merah Bahaya) */}
      <div
        style={{
          flex: 1,
          maxWidth: 460,
          backgroundColor: 'rgba(220, 38, 38, 0.95)',
          border: '3.5px solid #FCA5A5',
          borderRadius: 18,
          padding: '12px 20px',
          color: '#FFFFFF',
          textAlign: 'center',
          boxShadow: '0 10px 26px rgba(220, 38, 38, 0.42)',
        }}
      >
        <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: '0.06em', opacity: 0.92 }}>
          ✕ {flawedTitle}
        </div>
        <div style={{ fontSize: 28, fontWeight: 900, marginTop: 4 }}>{flawedValue}</div>
      </div>
    </div>
  );
};

/* ========================================================================== */
/* ROLLING COUNTER HUD (DENGAN KONVERSI SKALA MANUSIA)                        */
/* ========================================================================== */

export interface RollingCounterHUDProps {
  label?: string;
  startFrame: number;
  endFrame: number;
  countStartFrame?: number;
  countEndFrame?: number;
  fromVal: number;
  toVal: number;
  unit: string;
  comparePerUnit?: number;
  compareUnitLabel?: string;
  tone?: 'danger' | 'amber' | 'ok' | 'info';
  top?: number;
}

export const RollingCounterHUD: React.FC<RollingCounterHUDProps> = ({
  label,
  startFrame,
  endFrame,
  countStartFrame = startFrame,
  countEndFrame = Math.min(endFrame, startFrame + 36),
  fromVal,
  toVal,
  unit,
  comparePerUnit,
  compareUnitLabel,
  tone = 'amber',
  top = 340,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;

  const enter = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 14, stiffness: 240, mass: 0.5 },
  });
  const exit =
    frame >= endFrame - 5
      ? interpolate(frame, [endFrame - 5, endFrame], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;
  const p = CALLOUT_TONES[tone];

  const text = formatRollingCounter(frame, countStartFrame, countEndFrame, fromVal, toVal, {
    suffix: unit,
    comparePerUnit,
    compareUnitLabel,
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        opacity: enter * exit,
        transform: `scale(${0.86 + enter * 0.14})`,
        fontFamily: "'Arial Black', 'Inter', system-ui, sans-serif",
      }}
    >
      <div
        style={{
          backgroundColor: 'rgba(9, 13, 22, 0.86)',
          border: `3.5px solid ${p.border}`,
          borderRadius: 16,
          padding: '10px 24px',
          textAlign: 'center',
          boxShadow: '0 12px 28px rgba(0, 0, 0, 0.42)',
        }}
      >
        {label && (
          <div style={{ fontSize: 15, fontWeight: 800, color: p.border, letterSpacing: '0.06em' }}>
            {label}
          </div>
        )}
        <div style={{ fontSize: 30, fontWeight: 900, color: '#FFFFFF', marginTop: label ? 2 : 0 }}>
          {text}
        </div>
      </div>
    </div>
  );
};
