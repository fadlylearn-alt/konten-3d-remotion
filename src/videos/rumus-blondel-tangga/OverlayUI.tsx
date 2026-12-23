import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CaptionChunk, SRT_END_SEC } from '../../data/video_56.subtitles';

export type LabelTone = 'danger' | 'amber' | 'ok' | 'info' | 'slate';

const TONE_STYLES: Record<LabelTone, { bg: string; border: string; text: string; glow: string }> = {
  danger: {
    bg: 'rgba(220, 38, 38, 0.96)',
    border: '#FCA5A5',
    text: '#FFFFFF',
    glow: '0 12px 30px rgba(220, 38, 38, 0.4)',
  },
  amber: {
    bg: 'rgba(245, 158, 11, 0.96)',
    border: '#FEF08A',
    text: '#0F172A',
    glow: '0 12px 28px rgba(245, 158, 11, 0.36)',
  },
  ok: {
    bg: 'rgba(22, 163, 74, 0.96)',
    border: '#86EFAC',
    text: '#FFFFFF',
    glow: '0 12px 30px rgba(22, 163, 74, 0.38)',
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
}> = ({ label, tone, startFrame, endFrame, y = 216, fontSize = 36, pulse = false }) => {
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

/** 2. Dual Dimension Badges (Tinggi Tanjakan 17–18 cm & Lebar Pijakan 28–30 cm). */
export const DualDimensionBadges: React.FC<{
  riserStart: number;
  treadStart: number;
  endFrame: number;
  y?: number;
}> = ({ riserStart, treadStart, endFrame, y = 318 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < riserStart || frame >= endFrame) return null;

  const exit =
    frame >= endFrame - 5
      ? interpolate(frame, [endFrame - 5, endFrame], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : 1;
  const riserEnter = spring({
    frame: frame - riserStart,
    fps,
    config: { damping: 12, stiffness: 230, mass: 0.52 },
  });
  const treadEnter =
    frame >= treadStart
      ? spring({
          frame: frame - treadStart,
          fps,
          config: { damping: 12, stiffness: 230, mass: 0.52 },
        })
      : 0;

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
        opacity: exit,
        fontFamily: "'Arial Black', 'Inter', system-ui, sans-serif",
      }}
    >
      <div
        style={{
          padding: '13px 26px',
          borderRadius: 20,
          backgroundColor: 'rgba(2, 132, 199, 0.96)',
          border: '3.5px solid #BAE6FD',
          color: '#FFFFFF',
          boxShadow: '0 12px 26px rgba(2, 132, 199, 0.34)',
          transform: `scale(${0.82 + riserEnter * 0.18})`,
          opacity: riserEnter,
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: 19, opacity: 0.9, letterSpacing: '0.06em' }}>TINGGI TANJAKAN (T)</div>
        <div style={{ fontSize: 34, fontWeight: 900, lineHeight: 1.15 }}>17–18 cm</div>
      </div>

      {frame >= treadStart && (
        <div
          style={{
            padding: '13px 26px',
            borderRadius: 20,
            backgroundColor: 'rgba(245, 158, 11, 0.96)',
            border: '3.5px solid #FEF08A',
            color: '#0F172A',
            boxShadow: '0 12px 26px rgba(245, 158, 11, 0.32)',
            transform: `scale(${0.82 + treadEnter * 0.18})`,
            opacity: treadEnter,
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: 19, opacity: 0.85, letterSpacing: '0.06em' }}>LEBAR PIJAKAN (L)</div>
          <div style={{ fontSize: 34, fontWeight: 900, lineHeight: 1.15 }}>28–30 cm</div>
        </div>
      )}
    </div>
  );
};

/** 3. Kartu Infografis Bersih Rumus Blondel (Scene 3). */
export const BlondelFormulaCard: React.FC<{
  startFrame: number;
  highlightFrame: number;
  resultFrame: number;
  uniformFrame: number;
  endFrame: number;
}> = ({ startFrame, highlightFrame, resultFrame, uniformFrame, endFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;

  const enter = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 14, stiffness: 210, mass: 0.6 },
  });
  const exit =
    frame >= endFrame - 6
      ? interpolate(frame, [endFrame - 6, endFrame], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : 1;

  const resultPop =
    frame >= resultFrame
      ? spring({
          frame: frame - resultFrame,
          fps,
          config: { damping: 11, stiffness: 240, mass: 0.5 },
        })
      : 0;
  const formulaActive = frame >= highlightFrame;
  const uniformActive = frame >= uniformFrame;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 198,
        width: 1080,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        opacity: enter * exit,
        transform: `translateY(${(1 - enter) * -22}px) scale(${0.9 + enter * 0.1})`,
        fontFamily: "'Arial Black', 'Inter', system-ui, sans-serif",
      }}
    >
      <div
        style={{
          width: 920,
          borderRadius: 30,
          padding: '24px 30px 26px',
          backgroundColor: 'rgba(255, 255, 255, 0.94)',
          border: '4px solid #16A34A',
          boxShadow: '0 20px 48px rgba(15, 23, 42, 0.18)',
          boxSizing: 'border-box',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            display: 'inline-block',
            padding: '6px 20px',
            borderRadius: 999,
            backgroundColor: '#DCFCE7',
            color: '#15803D',
            fontSize: 22,
            letterSpacing: '0.08em',
            marginBottom: 14,
          }}
        >
          RUMUS BLONDEL • STANDAR EMAS
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 14,
            flexWrap: 'nowrap',
            fontSize: 40,
            fontWeight: 900,
            color: '#0F172A',
          }}
        >
          <span
            style={{
              padding: '8px 18px',
              borderRadius: 16,
              backgroundColor: formulaActive ? '#0284C9' : '#E2E8F0',
              color: formulaActive ? '#FFFFFF' : '#0F172A',
            }}
          >
            2 × Tinggi
          </span>
          <span style={{ color: '#475569' }}>+</span>
          <span
            style={{
              padding: '8px 18px',
              borderRadius: 16,
              backgroundColor: formulaActive ? '#F59E0B' : '#E2E8F0',
              color: '#0F172A',
            }}
          >
            Lebar
          </span>
          <span style={{ color: '#475569' }}>=</span>
          <span
            style={{
              padding: '8px 20px',
              borderRadius: 16,
              backgroundColor: frame >= resultFrame ? '#16A34A' : '#E2E8F0',
              color: frame >= resultFrame ? '#FFFFFF' : '#64748B',
              transform: `scale(${frame >= resultFrame ? 0.9 + resultPop * 0.14 : 1})`,
              display: 'inline-block',
            }}
          >
            60–65 cm
          </span>
        </div>

        <div
          style={{
            marginTop: 14,
            fontSize: 24,
            color: uniformActive ? '#15803D' : '#475569',
            letterSpacing: '0.03em',
          }}
        >
          {uniformActive ? '✅ WAJIB SERAGAM DARI BAWAH SAMPAI ATAS' : 'Garis lurus (nosing line) menyentuh semua ujung anak tangga'}
        </div>
      </div>
    </div>
  );
};

/** 4. Pill CTA Bersih Scene 4 (TANPA layar gelap). */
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
          fontSize: 31,
          fontWeight: 900,
          letterSpacing: '0.02em',
          boxShadow: '0 14px 32px rgba(15, 23, 42, 0.26)',
          whiteSpace: 'nowrap',
        }}
      >
        CERITA DI KOMEN & FOLLOW! 👇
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
