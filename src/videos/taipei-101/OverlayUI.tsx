import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CaptionChunk, SRT_END_SEC } from '../../data/video_76.subtitles';

export type V76Tone = 'danger' | 'amber' | 'ok' | 'info' | 'cyan';

const TONE_MAP: Record<V76Tone, { bg: string; border: string; glow: string }> = {
  danger: {
    bg: 'rgba(220, 38, 38, 0.96)',
    border: '#FCA5A5',
    glow: '0 12px 30px rgba(220, 38, 38, 0.48)',
  },
  amber: {
    bg: 'rgba(217, 119, 6, 0.96)',
    border: '#FDE68A',
    glow: '0 12px 28px rgba(217, 119, 6, 0.42)',
  },
  ok: {
    bg: 'rgba(5, 150, 105, 0.96)',
    border: '#A7F3D0',
    glow: '0 12px 28px rgba(5, 150, 105, 0.44)',
  },
  info: {
    bg: 'rgba(3, 105, 161, 0.96)',
    border: '#BAE6FD',
    glow: '0 12px 28px rgba(3, 105, 161, 0.42)',
  },
  cyan: {
    bg: 'rgba(8, 145, 178, 0.96)',
    border: '#A5F3FC',
    glow: '0 12px 28px rgba(8, 145, 178, 0.45)',
  },
};

/** Pill Badge Minimalis V4 (TANPA Header / Stepper permanen). */
export const V76Badge: React.FC<{
  label: string;
  sublabel?: string;
  tone: V76Tone;
  startFrame: number;
  endFrame: number;
  top?: number;
  pulse?: boolean;
}> = ({ label, sublabel, tone, startFrame, endFrame, top = 198, pulse = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;

  const enter = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 12, stiffness: 245, mass: 0.5 },
  });
  const exit =
    frame >= endFrame - 5
      ? interpolate(frame, [endFrame - 5, endFrame], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;
  const p = TONE_MAP[tone];
  const pulseScale = pulse ? 1 + Math.sin((frame - startFrame) * 0.3) * 0.03 : 1;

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
        transform: `translateY(${(1 - enter) * -14}px) scale(${(0.86 + enter * 0.14) * pulseScale})`,
        fontFamily: "'Arial Black', 'Inter', system-ui, sans-serif",
      }}
    >
      <div
        style={{
          backgroundColor: p.bg,
          border: `3.5px solid ${p.border}`,
          borderRadius: 18,
          padding: '12px 26px',
          color: '#FFFFFF',
          textAlign: 'center',
          boxShadow: p.glow,
          maxWidth: 960,
        }}
      >
        <div style={{ fontSize: 29, fontWeight: 900, letterSpacing: '0.02em' }}>{label}</div>
        {sublabel && (
          <div style={{ fontSize: 18, fontWeight: 700, opacity: 0.94, marginTop: 3 }}>{sublabel}</div>
        )}
      </div>
    </div>
  );
};

/** Split Debate Pill tajam untuk pemicu komentar organik (BUKAN outro follow!). */
export const SplitDebatePill: React.FC<{
  startFrame: number;
  endFrame: number;
  top?: number;
}> = ({ startFrame, endFrame, top = 318 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;

  const enter = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 12, stiffness: 240, mass: 0.48 },
  });
  const exit =
    frame >= endFrame - 4
      ? interpolate(frame, [endFrame - 4, endFrame], [1, 0], {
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
        alignItems: 'center',
        gap: 16,
        padding: '0 54px',
        pointerEvents: 'none',
        opacity: enter * exit,
        transform: `scale(${0.88 + enter * 0.12})`,
        fontFamily: "'Arial Black', 'Inter', system-ui, sans-serif",
      }}
    >
      <div
        style={{
          flex: 1,
          backgroundColor: 'rgba(5, 150, 105, 0.95)',
          border: '3.5px solid #A7F3D0',
          borderRadius: 16,
          padding: '12px 18px',
          textAlign: 'center',
          color: '#FFFFFF',
          fontSize: 25,
          fontWeight: 900,
          boxShadow: '0 10px 26px rgba(5, 150, 105, 0.4)',
        }}
      >
        TETAP KERJA
      </div>
      <div
        style={{
          fontSize: 22,
          fontWeight: 900,
          color: '#FACC15',
          textShadow: '0 3px 8px rgba(0,0,0,0.8)',
        }}
      >
        VS
      </div>
      <div
        style={{
          flex: 1,
          backgroundColor: 'rgba(220, 38, 38, 0.95)',
          border: '3.5px solid #FCA5A5',
          borderRadius: 16,
          padding: '12px 18px',
          textAlign: 'center',
          color: '#FFFFFF',
          fontSize: 25,
          fontWeight: 900,
          boxShadow: '0 10px 26px rgba(220, 38, 38, 0.42)',
        }}
      >
        LANGSUNG KABUR?
      </div>
    </div>
  );
};

/** Subtitle Karaoke V4 Kontras Tinggi (spasi flex bersih, aktif #FACC15 + scale 1.08). */
export const KaraokeSubtitleV4: React.FC<{
  subtitles: readonly CaptionChunk[];
}> = ({ subtitles }) => {
  const frame = useCurrentFrame();
  const currentSec = frame / 30;
  if (currentSec >= SRT_END_SEC + 0.12) return null;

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
        top: 1368,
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
