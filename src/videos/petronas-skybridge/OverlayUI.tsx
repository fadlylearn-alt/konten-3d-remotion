import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export type LabelTone = 'danger' | 'amber' | 'ok' | 'info' | 'slate' | 'steel' | 'blueprint';

export interface GenericCaptionWord {
  text: string;
  startSec: number;
  endSec: number;
}

export interface GenericCaptionChunk {
  startSec: number;
  endSec: number;
  text: string;
  tokens?: GenericCaptionWord[];
}

const TONE_STYLES: Record<LabelTone, { bg: string; border: string; text: string; glow: string }> = {
  danger: {
    bg: 'rgba(220, 38, 38, 0.97)',
    border: '#FCA5A5',
    text: '#FFFFFF',
    glow: '0 12px 32px rgba(220, 38, 38, 0.48)',
  },
  amber: {
    bg: 'rgba(217, 119, 6, 0.97)',
    border: '#FDE68A',
    text: '#FFFFFF',
    glow: '0 12px 28px rgba(217, 119, 6, 0.42)',
  },
  ok: {
    bg: 'rgba(5, 150, 105, 0.97)',
    border: '#A7F3D0',
    text: '#FFFFFF',
    glow: '0 12px 30px rgba(5, 150, 105, 0.44)',
  },
  info: {
    bg: 'rgba(3, 105, 161, 0.96)',
    border: '#BAE6FD',
    text: '#FFFFFF',
    glow: '0 12px 28px rgba(3, 105, 161, 0.42)',
  },
  blueprint: {
    bg: 'rgba(12, 74, 110, 0.96)',
    border: '#7DD3FC',
    text: '#F0F9FF',
    glow: '0 12px 30px rgba(14, 165, 233, 0.42)',
  },
  steel: {
    bg: 'rgba(30, 41, 59, 0.96)',
    border: '#CBD5E1',
    text: '#F8FAFC',
    glow: '0 12px 28px rgba(15, 23, 42, 0.46)',
  },
  slate: {
    bg: 'rgba(15, 23, 42, 0.94)',
    border: '#E2E8F0',
    text: '#F8FAFC',
    glow: '0 12px 28px rgba(15, 23, 42, 0.46)',
  },
};

/** 1. Floating Badge Minimalis V3.5 (matching ep68 benchmark). */
export const FloatingBadge: React.FC<{
  label: string;
  tone: LabelTone;
  startFrame: number;
  endFrame: number;
  y?: number;
  fontSize?: number;
  pulse?: boolean;
}> = ({ label, tone, startFrame, endFrame, y = 204, fontSize = 33, pulse = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;

  const enter = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 12, stiffness: 240, mass: 0.52 },
  });
  const exit =
    frame >= endFrame - 5
      ? interpolate(frame, [endFrame - 5, endFrame], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : 1;
  const pulseScale = pulse ? 1 + Math.sin((frame - startFrame) * 0.3) * 0.032 : 1;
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
        transform: `translateY(${(1 - enter) * -16}px) scale(${(0.84 + enter * 0.16) * pulseScale})`,
        fontFamily: "'Arial Black', 'Inter', system-ui, sans-serif",
      }}
    >
      <div
        style={{
          padding: '13px 30px',
          borderRadius: 999,
          backgroundColor: p.bg,
          border: `4px solid ${p.border}`,
          color: p.text,
          fontSize,
          fontWeight: 900,
          letterSpacing: '0.02em',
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

/** 2. Two-line technical callout pill (matching ep68 benchmark). */
export const TechCalloutTag: React.FC<{
  label: string;
  sublabel?: string;
  tone: LabelTone;
  startFrame: number;
  endFrame: number;
  y?: number;
  pulse?: boolean;
}> = ({ label, sublabel, tone, startFrame, endFrame, y = 200, pulse = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;

  const enter = spring({ frame: frame - startFrame, fps, config: { damping: 12, stiffness: 230, mass: 0.52 } });
  const exit =
    frame >= endFrame - 5
      ? interpolate(frame, [endFrame - 5, endFrame], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : 1;
  const pulseScale = pulse ? 1 + Math.sin((frame - startFrame) * 0.28) * 0.026 : 1;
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
        transform: `scale(${(0.86 + enter * 0.14) * pulseScale})`,
        fontFamily: "'Arial Black', 'Inter', system-ui, sans-serif",
      }}
    >
      <div
        style={{
          padding: '12px 28px',
          borderRadius: 18,
          backgroundColor: p.bg,
          border: `3.5px solid ${p.border}`,
          color: p.text,
          textAlign: 'center',
          boxShadow: p.glow,
          maxWidth: 960,
        }}
      >
        <div style={{ fontSize: 28, fontWeight: 900, letterSpacing: '0.02em' }}>{label}</div>
        {sublabel && <div style={{ fontSize: 18, opacity: 0.94, marginTop: 3, fontWeight: 700 }}>{sublabel}</div>}
      </div>
    </div>
  );
};

/** 3. Mini callout meter pill placed freely on screen (e.g. ±30 CM scale indicator). */
export const MeterPill: React.FC<{
  label: string;
  tone: LabelTone;
  startFrame: number;
  endFrame: number;
  x: number;
  y: number;
  fontSize?: number;
  pulse?: boolean;
}> = ({ label, tone, startFrame, endFrame, x, y, fontSize = 23, pulse = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;

  const enter = spring({ frame: frame - startFrame, fps, config: { damping: 12, stiffness: 260, mass: 0.45 } });
  const exit =
    frame >= endFrame - 5
      ? interpolate(frame, [endFrame - 5, endFrame], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : 1;
  const pulseScale = pulse ? 1 + Math.sin((frame - startFrame) * 0.34) * 0.04 : 1;
  const p = TONE_STYLES[tone];

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${(0.8 + enter * 0.2) * pulseScale})`,
        opacity: enter * exit,
        pointerEvents: 'none',
        fontFamily: "'Arial Black', 'Inter', system-ui, sans-serif",
      }}
    >
      <div
        style={{
          padding: '9px 20px',
          borderRadius: 14,
          backgroundColor: p.bg,
          border: `3px solid ${p.border}`,
          color: p.text,
          fontSize,
          fontWeight: 900,
          letterSpacing: '0.02em',
          boxShadow: p.glow,
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </div>
    </div>
  );
};

/** 4. Clean closing CTA pill (no dark overlay screen). */
export const CleanCtaPill: React.FC<{ startFrame: number }> = ({ startFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame) return null;

  const pop = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 11, stiffness: 250, mass: 0.52 },
  });
  const pulse = 1 + Math.sin((frame - startFrame) * 0.25) * 0.028;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 320,
        width: 1080,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        opacity: pop,
        transform: `translateY(${(1 - pop) * -16}px) scale(${(0.84 + pop * 0.16) * pulse})`,
        fontFamily: "'Arial Black', 'Inter', system-ui, sans-serif",
      }}
    >
      <div
        style={{
          padding: '15px 34px',
          borderRadius: 999,
          backgroundColor: '#FACC15',
          border: '5px solid #0F172A',
          color: '#0F172A',
          fontSize: 30,
          fontWeight: 900,
          letterSpacing: '0.02em',
          boxShadow: '0 14px 32px rgba(15, 23, 42, 0.36)',
          whiteSpace: 'nowrap',
        }}
      >
        FOLLOW DIKIT LAGI ENGINEER!
      </div>
    </div>
  );
};

/** 5. High-contrast Karaoke Subtitle V3.5 (matching ep68 benchmark). */
export const KaraokeSubtitleV2: React.FC<{
  subtitles: readonly GenericCaptionChunk[];
  srtEndSec: number;
}> = ({ subtitles, srtEndSec }) => {
  const frame = useCurrentFrame();
  const currentSec = frame / 30;
  if (currentSec >= srtEndSec + 0.15) return null;

  const active = subtitles.find((seg) => currentSec >= seg.startSec && currentSec < seg.endSec);
  if (!active) return null;

  const rawWords = active.text.trim().split(/\s+/).filter(Boolean);
  if (rawWords.length === 0) return null;

  const spanSec = Math.max(0.08, active.endSec - active.startSec);
  const wordTiming = rawWords.map((w, idx) => {
    const tok = active.tokens && active.tokens.length === rawWords.length ? active.tokens[idx] : undefined;
    const display = tok?.text ?? w.toUpperCase();
    const startSec = tok ? tok.startSec : active.startSec + (spanSec * idx) / rawWords.length;
    const endSec = tok ? tok.endSec : active.startSec + (spanSec * (idx + 1)) / rawWords.length;
    return { text: display.trim(), startSec, endSec };
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: 48,
        top: 1365,
        width: 984,
        height: 220,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          columnGap: 20,
          rowGap: 10,
          maxWidth: 960,
          padding: '10px 26px',
          borderRadius: 28,
          backgroundColor: 'rgba(9, 13, 22, 0.40)',
          lineHeight: 1.24,
          fontFamily: "'Arial Black', 'Impact', 'Inter', system-ui, sans-serif",
          fontWeight: 900,
          fontSize: 54,
          letterSpacing: '0.015em',
        }}
      >
        {wordTiming.map((word, idx) => {
          const isCurrentWord = currentSec >= word.startSec && currentSec <= word.endSec;
          return (
            <span
              key={`${idx}-${word.text}`}
              style={{
                display: 'inline-block',
                padding: '0 4px',
                color: isCurrentWord ? '#FACC15' : '#FFFFFF',
                transform: isCurrentWord ? 'scale(1.08)' : 'scale(1.0)',
                transformOrigin: 'center center',
                WebkitTextStroke: '3.5px #090D16',
                paintOrder: 'stroke fill',
                textShadow:
                  '0 5px 0 #090D16, 4px 4px 0 #090D16, -4px -4px 0 #090D16, 4px -4px 0 #090D16, -4px 4px 0 #090D16, 0 12px 24px rgba(0, 0, 0, 0.58)',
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
