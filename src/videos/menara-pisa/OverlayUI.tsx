import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CaptionChunk, SRT_END_SEC } from '../../data/video_60.subtitles';

export type LabelTone = 'danger' | 'amber' | 'ok' | 'info' | 'slate' | 'earth';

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
    glow: '0 12px 28px rgba(245, 158, 11, 0.4)',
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
    glow: '0 12px 28px rgba(2, 132, 199, 0.4)',
  },
  slate: {
    bg: 'rgba(15, 23, 42, 0.92)',
    border: '#CBD5E1',
    text: '#F8FAFC',
    glow: '0 12px 28px rgba(15, 23, 42, 0.42)',
  },
  earth: {
    bg: 'rgba(92, 61, 40, 0.94)',
    border: '#FCD34D',
    text: '#FEF3C7',
    glow: '0 12px 28px rgba(59, 40, 27, 0.48)',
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
}> = ({ label, tone, startFrame, endFrame, y = 210, fontSize = 35, pulse = false }) => {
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
  const pulseScale = pulse ? 1 + Math.sin((frame - startFrame) * 0.28) * 0.03 : 1;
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
          padding: '13px 32px',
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
}> = ({ label, sublabel, tone, startFrame, endFrame, y = 210, pulse = false }) => {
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

/** 3. Dual Badge Sudut Kemiringan (1990: 5,5° Kritis -> Penyelamatan: ~4° Aman). */
export const TiltCompareBadges: React.FC<{
  startFrame: number;
  endFrame: number;
  y?: number;
}> = ({ startFrame, endFrame, y = 208 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;

  const enter = spring({ frame: frame - startFrame, fps, config: { damping: 12, stiffness: 230, mass: 0.54 } });
  const exit =
    frame >= endFrame - 5
      ? interpolate(frame, [endFrame - 5, endFrame], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : 1;
  const pulse = 1 + Math.sin((frame - startFrame) * 0.28) * 0.03;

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
          padding: '11px 24px',
          borderRadius: 20,
          backgroundColor: 'rgba(220, 38, 38, 0.94)',
          border: '3.5px solid #FCA5A5',
          color: '#FFFFFF',
          boxShadow: '0 10px 24px rgba(220, 38, 38, 0.38)',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: 17, opacity: 0.92, letterSpacing: '0.05em' }}>TAHUN 1990</div>
        <div style={{ fontSize: 31, fontWeight: 900, lineHeight: 1.2 }}>5,5° ⚠️</div>
      </div>

      <div
        style={{
          padding: '11px 24px',
          borderRadius: 20,
          backgroundColor: 'rgba(16, 185, 129, 0.96)',
          border: '3.5px solid #A7F3D0',
          color: '#FFFFFF',
          boxShadow: '0 12px 28px rgba(16, 185, 129, 0.42)',
          textAlign: 'center',
          transform: `scale(${pulse})`,
        }}
      >
        <div style={{ fontSize: 17, opacity: 0.94, letterSpacing: '0.05em' }}>TEGAK +45 CM</div>
        <div style={{ fontSize: 31, fontWeight: 900, lineHeight: 1.2 }}>~4° AMAN ✅</div>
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
        top: 304,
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
          boxShadow: '0 14px 32px rgba(15, 23, 42, 0.34)',
          whiteSpace: 'nowrap',
        }}
      >
        FOLLOW DIKIT LAGI ENGINEER! 👇
      </div>
    </div>
  );
};

/** 5. Karaoke Subtitle V2 Outdoor-Ready (spasi flex bersih, aktif #FACC15 + scale 1.08, backdrop pill tipis semi-transparan agar kontras tinggi terhadap langit & rumput). */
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
          padding: '10px 26px',
          borderRadius: 28,
          backgroundColor: 'rgba(9, 13, 22, 0.28)',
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
