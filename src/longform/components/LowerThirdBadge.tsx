import React from 'react';
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export type LowerThirdVariant = 'info' | 'warning' | 'danger' | 'success';

export interface LowerThirdBadgeProps {
  /** Short technical label, e.g. "SELIMUT BETON MINIMUM" */
  label: string;
  /** Primary numeric/technical value, e.g. "40 mm — Zona Tanah" */
  value: string;
  /** Optional standard citation badge, e.g. "SNI 2847:2019" */
  code?: string;
  /** Visual semantic color variant */
  variant?: LowerThirdVariant;
  /** Local frame when badge appears (default: 0) */
  startFrame?: number;
  /** Total visible frames (default: 120 = 4s @ 30fps) */
  durationInFrames?: number;
}

const FONT_SANS = "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif";
const FONT_MONO = "'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace";

const VARIANT_COLORS: Record<LowerThirdVariant, { accent: string; chipBg: string; chipText: string }> = {
  info: { accent: '#0284C7', chipBg: '#E0F2FE', chipText: '#0369A1' },
  warning: { accent: '#D97706', chipBg: '#FEF3C7', chipText: '#B45309' },
  danger: { accent: '#DC2626', chipBg: '#FEE2E2', chipText: '#B91C1C' },
  success: { accent: '#059669', chipBg: '#D1FAE5', chipText: '#047857' },
};

export const LowerThirdBadge: React.FC<LowerThirdBadgeProps> = ({
  label,
  value,
  code,
  variant = 'info',
  startFrame = 0,
  durationInFrames = 120,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = frame - startFrame;
  if (localFrame < 0 || localFrame >= durationInFrames) {
    return null;
  }

  const exitFrames = Math.min(12, Math.floor(durationInFrames * 0.2));
  const enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 19, stiffness: 150, mass: 0.8 },
  });

  const exitOpacity = interpolate(
    localFrame,
    [durationInFrames - exitFrames, durationInFrames],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const translateX = interpolate(enter, [0, 1], [-48, 0]);
  const palette = VARIANT_COLORS[variant];

  return (
    <div
      style={{
        position: 'absolute',
        left: 48,
        bottom: 42,
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'stretch',
        backgroundColor: 'rgba(255, 255, 255, 0.94)',
        backdropFilter: 'blur(10px)',
        borderRadius: 10,
        boxShadow: '0 10px 30px rgba(15, 23, 42, 0.14)',
        border: '1px solid rgba(15, 23, 42, 0.08)',
        overflow: 'hidden',
        opacity: exitOpacity,
        transform: `translateX(${translateX}px)`,
        fontFamily: FONT_SANS,
        maxWidth: 820,
        pointerEvents: 'none',
        zIndex: 30,
      }}
    >
      {/* Left semantic accent stripe */}
      <div
        style={{
          width: 8,
          backgroundColor: palette.accent,
          flexShrink: 0,
        }}
      />

      <div
        style={{
          padding: '16px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: '#475569',
            }}
          >
            {label}
          </span>

          {code ? (
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 14,
                fontWeight: 700,
                letterSpacing: '0.04em',
                color: palette.chipText,
                backgroundColor: palette.chipBg,
                padding: '3px 10px',
                borderRadius: 4,
              }}
            >
              {code}
            </span>
          ) : null}
        </div>

        <div
          style={{
            fontSize: 30,
            lineHeight: 1.15,
            fontWeight: 800,
            color: '#0F172A',
            letterSpacing: '-0.015em',
          }}
        >
          {value}
        </div>
      </div>
    </div>
  );
};
