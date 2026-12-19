import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CaptionChunk } from '../../data/video_47.subtitles';

export type LabelTone = 'danger' | 'amber' | 'ok';

const TONE_STYLES: Record<LabelTone, { bg: string; border: string; text: string; glow: string }> = {
  danger: {
    bg: 'rgba(220, 38, 38, 0.94)',
    border: '#FCA5A5',
    text: '#FFFFFF',
    glow: '0 10px 28px rgba(220, 38, 38, 0.45)',
  },
  amber: {
    bg: 'rgba(15, 23, 42, 0.88)',
    border: '#FACC15',
    text: '#FACC15',
    glow: '0 10px 26px rgba(15, 23, 42, 0.35)',
  },
  ok: {
    bg: 'rgba(22, 163, 74, 0.94)',
    border: '#86EFAC',
    text: '#FFFFFF',
    glow: '0 10px 28px rgba(22, 163, 74, 0.40)',
  },
};

/* ------------------------------------------------------------------ */
/* 1. Label Minimalis Melayang (Maks 1 per adegan, bersih tanpa tumpuk)*/
/* ------------------------------------------------------------------ */
export const FloatingLabel: React.FC<{
  label: string;
  tone: LabelTone;
  startFrame: number;
  endFrame: number;
  y?: number;
  fontSize?: number;
}> = ({ label, tone, startFrame, endFrame, y = 240, fontSize = 36 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;

  const enter = spring({ frame: frame - startFrame, fps, config: { damping: 14, stiffness: 210, mass: 0.6 } });
  const exit =
    frame >= endFrame - 6
      ? interpolate(frame, [endFrame - 6, endFrame], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : 1;

  const p = TONE_STYLES[tone];

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: y,
        width: 1080,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        opacity: enter * exit,
        transform: `translateY(${(1 - enter) * -18}px) scale(${0.86 + enter * 0.14})`,
        fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
      }}
    >
      <div
        style={{
          padding: '14px 32px',
          borderRadius: 999,
          backgroundColor: p.bg,
          border: `3px solid ${p.border}`,
          color: p.text,
          fontSize,
          fontWeight: 900,
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
          boxShadow: p.glow,
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 2. Metric Besar Scene 4 (-45% KUAT TEKAN)                          */
/* ------------------------------------------------------------------ */
export const CrossSectionMetric: React.FC<{
  startFrame: number;
  endFrame: number;
}> = ({ startFrame, endFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;

  const anim = spring({ frame: frame - startFrame, fps, config: { damping: 12, stiffness: 220, mass: 0.65 } });
  const exit =
    frame >= endFrame - 6
      ? interpolate(frame, [endFrame - 6, endFrame], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : 1;
  const pulse = 1 + Math.sin((frame - startFrame) * 0.25) * 0.025;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 225,
        width: 1080,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        pointerEvents: 'none',
        opacity: anim * exit,
        transform: `scale(${anim * pulse})`,
        fontFamily: "'Arial Black', 'Inter', system-ui, sans-serif",
      }}
    >
      <div
        style={{
          fontSize: 82,
          fontWeight: 900,
          color: '#EF4444',
          lineHeight: 1.0,
          letterSpacing: '-0.02em',
          WebkitTextStroke: '3px #FFFFFF',
          textShadow: '0 8px 24px rgba(220, 38, 38, 0.48), 0 4px 0 #7F1D1D',
        }}
      >
        -45% KUAT TEKAN
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 3. Scene 6B Comparison Tags + Debate Pill (Tanpa Latar Gelap)      */
/* ------------------------------------------------------------------ */
export const ComparisonOverlayV2: React.FC<{
  startFrame: number;
  pillStartFrame: number;
}> = ({ startFrame, pillStartFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame) return null;

  const enterTags = spring({ frame: frame - startFrame, fps, config: { damping: 14, stiffness: 180 } });
  const showPill = frame >= pillStartFrame;
  const enterPill = showPill
    ? spring({ frame: frame - pillStartFrame, fps, config: { damping: 13, stiffness: 200 } })
    : 0;
  const pillPulse = showPill ? 1 + Math.sin((frame - pillStartFrame) * 0.18) * 0.025 : 1;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        fontFamily: "'Inter', system-ui, sans-serif",
      }}
    >
      {/* Pill Tanya Ringkas di Atas-Tengah (TANPA latar gelap penutup) */}
      {showPill && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 205,
            width: 1080,
            display: 'flex',
            justifyContent: 'center',
            opacity: enterPill,
            transform: `translateY(${(1 - enterPill) * -20}px) scale(${(0.88 + enterPill * 0.12) * pillPulse})`,
          }}
        >
          <div
            style={{
              padding: '16px 34px',
              borderRadius: 999,
              backgroundColor: '#0F172A',
              border: '3px solid #FACC15',
              color: '#FFFFFF',
              fontSize: 36,
              fontWeight: 900,
              letterSpacing: '0.02em',
              boxShadow: '0 14px 32px rgba(15, 23, 42, 0.35)',
              whiteSpace: 'nowrap',
            }}
          >
            DI RUMAHMU GIMANA? 👇 <span style={{ color: '#FACC15' }}>KOMEN!</span>
          </div>
        </div>
      )}

      {/* Badge Singkat Kiri (Dicoret Merah) & Kanan (Centang Hijau) */}
      <div
        style={{
          position: 'absolute',
          left: 72,
          top: 410,
          width: 936,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          opacity: enterTags,
          transform: `translateY(${(1 - enterTags) * 14}px)`,
        }}
      >
        <div
          style={{
            padding: '10px 22px',
            borderRadius: 14,
            backgroundColor: 'rgba(220, 38, 38, 0.94)',
            border: '2px solid #FCA5A5',
            color: '#FFFFFF',
            fontSize: 28,
            fontWeight: 900,
            boxShadow: '0 8px 20px rgba(220, 38, 38, 0.35)',
            textDecoration: 'line-through',
            textDecorationThickness: '3px',
          }}
        >
          ✕ PIPA DI KOLOM
        </div>

        <div
          style={{
            padding: '10px 22px',
            borderRadius: 14,
            backgroundColor: 'rgba(22, 163, 74, 0.94)',
            border: '2px solid #86EFAC',
            color: '#FFFFFF',
            fontSize: 28,
            fontWeight: 900,
            boxShadow: '0 8px 20px rgba(22, 163, 74, 0.35)',
          }}
        >
          ✓ SHAFT TERPISAH
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 4. Karaoke Subtitle V2 (TANPA Kotak Hitam — Stroke Tebal + #FACC15) */
/* ------------------------------------------------------------------ */
export const KaraokeSubtitleV2: React.FC<{
  subtitles: readonly CaptionChunk[];
}> = ({ subtitles }) => {
  const frame = useCurrentFrame();
  const currentSec = frame / 30;
  const active = subtitles.find((seg) => currentSec >= seg.startSec && currentSec < seg.endSec);
  if (!active || !active.tokens || active.tokens.length === 0) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        top: 1360,
        width: 960,
        height: 220,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          textAlign: 'center',
          maxWidth: 920,
          lineHeight: 1.22,
          fontFamily: "'Arial Black', 'Impact', 'Inter', system-ui, sans-serif",
          fontWeight: 900,
          fontSize: 54,
          letterSpacing: '0.01em',
        }}
      >
        {active.tokens.map((word, idx) => {
          const isCurrentWord = currentSec >= word.startSec && currentSec <= word.endSec;
          return (
            <span
              key={`${idx}-${word.text}`}
              style={{
                display: 'inline-block',
                color: isCurrentWord ? '#FACC15' : '#FFFFFF',
                transform: isCurrentWord ? 'scale(1.08)' : 'scale(1.0)',
                margin: '0 9px',
                WebkitTextStroke: '3.5px #090D16',
                paintOrder: 'stroke fill',
                textShadow:
                  '0 5px 0 #090D16, 4px 4px 0 #090D16, -4px -4px 0 #090D16, 4px -4px 0 #090D16, -4px 4px 0 #090D16, 0 10px 22px rgba(0, 0, 0, 0.55)',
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
