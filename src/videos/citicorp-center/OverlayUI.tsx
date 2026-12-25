import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CaptionChunk, SRT_END_SEC } from '../../data/video_59.subtitles';

export type LabelTone = 'danger' | 'amber' | 'ok' | 'info' | 'slate' | 'night';

const TONE_STYLES: Record<LabelTone, { bg: string; border: string; text: string; glow: string }> = {
  danger: {
    bg: 'rgba(220, 38, 38, 0.96)',
    border: '#FCA5A5',
    text: '#FFFFFF',
    glow: '0 12px 30px rgba(220, 38, 38, 0.45)',
  },
  amber: {
    bg: 'rgba(245, 158, 11, 0.96)',
    border: '#FEF08A',
    text: '#0F172A',
    glow: '0 12px 28px rgba(245, 158, 11, 0.38)',
  },
  ok: {
    bg: 'rgba(16, 185, 129, 0.96)',
    border: '#A7F3D0',
    text: '#FFFFFF',
    glow: '0 12px 30px rgba(16, 185, 129, 0.42)',
  },
  info: {
    bg: 'rgba(2, 132, 199, 0.96)',
    border: '#BAE6FD',
    text: '#FFFFFF',
    glow: '0 12px 28px rgba(2, 132, 199, 0.38)',
  },
  slate: {
    bg: 'rgba(15, 23, 42, 0.94)',
    border: '#CBD5E1',
    text: '#F8FAFC',
    glow: '0 12px 28px rgba(15, 23, 42, 0.36)',
  },
  night: {
    bg: 'rgba(15, 23, 42, 0.92)',
    border: '#FACC15',
    text: '#FEF08A',
    glow: '0 12px 32px rgba(250, 204, 21, 0.32)',
  },
};

/** 1. Floating Badge Minimalis V2 (TANPA Header / Stepper permanen). */
export const FloatingBadge: React.FC<{
  label: string;
  tone: LabelTone;
  startFrame: number;
  endFrame: number;
  y?: number;
  fontSize?: number;
  pulse?: boolean;
}> = ({ label, tone, startFrame, endFrame, y = 216, fontSize = 35, pulse = false }) => {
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
  const pulseScale = pulse ? 1 + Math.sin((frame - startFrame) * 0.28) * 0.032 : 1;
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
          padding: '14px 34px',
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

/** 2. Tag Teknis Dua Baris (Judul + Subjudul singkat). */
export const TechCalloutTag: React.FC<{
  label: string;
  sublabel?: string;
  tone: LabelTone;
  startFrame: number;
  endFrame: number;
  y?: number;
  pulse?: boolean;
}> = ({ label, sublabel, tone, startFrame, endFrame, y = 216, pulse = false }) => {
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
        }}
      >
        <div style={{ fontSize: 28, fontWeight: 900, letterSpacing: '0.02em' }}>{label}</div>
        {sublabel && <div style={{ fontSize: 18, opacity: 0.94, marginTop: 3, fontWeight: 700 }}>{sublabel}</div>}
      </div>
    </div>
  );
};

/** 3. Dual Comparison Pills (Angin 90° Aman vs Angin 45° +40% Beban!). */
export const WindAngleCompareBadges: React.FC<{
  startFrame: number;
  endFrame: number;
  y?: number;
}> = ({ startFrame, endFrame, y = 212 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;

  const enter = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 12, stiffness: 230, mass: 0.54 },
  });
  const exit =
    frame >= endFrame - 5
      ? interpolate(frame, [endFrame - 5, endFrame], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : 1;
  const pulse = 1 + Math.sin((frame - startFrame) * 0.3) * 0.032;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: y,
        width: 1080,
        display: 'flex',
        justifyContent: 'center',
        gap: 20,
        pointerEvents: 'none',
        opacity: enter * exit,
        transform: `translateY(${(1 - enter) * -14}px) scale(${0.88 + enter * 0.12})`,
        fontFamily: "'Arial Black', 'Inter', system-ui, sans-serif",
      }}
    >
      <div
        style={{
          padding: '12px 26px',
          borderRadius: 20,
          backgroundColor: 'rgba(16, 185, 129, 0.95)',
          border: '3.5px solid #A7F3D0',
          color: '#FFFFFF',
          boxShadow: '0 12px 26px rgba(16, 185, 129, 0.36)',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: 18, opacity: 0.92, letterSpacing: '0.05em' }}>ANGIN 90°</div>
        <div style={{ fontSize: 32, fontWeight: 900, lineHeight: 1.2 }}>AMAN ✅</div>
      </div>

      <div
        style={{
          padding: '12px 26px',
          borderRadius: 20,
          backgroundColor: 'rgba(220, 38, 38, 0.96)',
          border: '3.5px solid #FCA5A5',
          color: '#FFFFFF',
          boxShadow: '0 12px 28px rgba(220, 38, 38, 0.45)',
          textAlign: 'center',
          transform: `scale(${pulse})`,
        }}
      >
        <div style={{ fontSize: 18, opacity: 0.94, letterSpacing: '0.05em' }}>ANGIN 45° DIAGONAL</div>
        <div style={{ fontSize: 32, fontWeight: 900, lineHeight: 1.2 }}>BEBAN +40%!</div>
      </div>
    </div>
  );
};

/** 4. Pill CTA Bersih Closing (TANPA layar gelap). */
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
        top: 306,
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
          padding: '16px 34px',
          borderRadius: 999,
          backgroundColor: '#FACC15',
          border: '5px solid #0F172A',
          color: '#0F172A',
          fontSize: 30,
          fontWeight: 900,
          letterSpacing: '0.02em',
          boxShadow: '0 14px 32px rgba(15, 23, 42, 0.26)',
          whiteSpace: 'nowrap',
        }}
      >
        FOLLOW DIKIT LAGI ENGINEER! 👇
      </div>
    </div>
  );
};

/** 5. Karaoke Subtitle V2 (TANPA kotak hitam, spasi flex bersih, aktif #FACC15 + scale 1.08). */
export const KaraokeSubtitleV2: React.FC<{
  subtitles: readonly CaptionChunk[];
}> = ({ subtitles }) => {
  const frame = useCurrentFrame();
  const currentSec = frame / 30;
  if (currentSec >= SRT_END_SEC + 0.15) return null;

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
                  '0 5px 0 #090D16, 4px 4px 0 #090D16, -4px -4px 0 #090D16, 4px -4px 0 #090D16, -4px 4px 0 #090D16, 0 12px 24px rgba(0, 0, 0, 0.55)',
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
