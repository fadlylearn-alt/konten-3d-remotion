import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CaptionChunk, SRT_END_SEC } from '../../data/video_52.subtitles';

export type LabelTone = 'danger' | 'amber' | 'ok' | 'info' | 'dark';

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
    bg: 'rgba(22, 163, 74, 0.96)',
    border: '#86EFAC',
    text: '#FFFFFF',
    glow: '0 12px 30px rgba(22, 163, 74, 0.42)',
  },
  info: {
    bg: 'rgba(2, 132, 199, 0.96)',
    border: '#BAE6FD',
    text: '#FFFFFF',
    glow: '0 12px 28px rgba(2, 132, 199, 0.42)',
  },
  dark: {
    bg: 'rgba(15, 23, 42, 0.94)',
    border: '#FACC15',
    text: '#FACC15',
    glow: '0 12px 28px rgba(15, 23, 42, 0.38)',
  },
};

/* ------------------------------------------------------------------ */
/* 1. Floating Badge Minimalis V2 (TANPA Header / Stepper permanen)   */
/* ------------------------------------------------------------------ */
export const FloatingBadge: React.FC<{
  label: string;
  tone: LabelTone;
  startFrame: number;
  endFrame: number;
  y?: number;
  fontSize?: number;
  pulse?: boolean;
}> = ({ label, tone, startFrame, endFrame, y = 215, fontSize = 40, pulse = false }) => {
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
  const pulseScale = pulse ? 1 + Math.sin((frame - startFrame) * 0.3) * 0.035 : 1;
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
        transform: `translateY(${(1 - enter) * -18}px) scale(${(0.82 + enter * 0.18) * pulseScale})`,
        fontFamily: "'Arial Black', 'Inter', system-ui, sans-serif",
      }}
    >
      <div
        style={{
          padding: '16px 36px',
          borderRadius: 999,
          backgroundColor: p.bg,
          border: `4px solid ${p.border}`,
          color: p.text,
          fontSize,
          fontWeight: 900,
          letterSpacing: '0.025em',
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
/* 2. Meme #1 Spring Slam: "TEBAL = KUAT BOS! 🤡"                     */
/*    + Sub-caption: "LOGIKA BATA MERAH DIPAKSA KE HEBEL 💀"          */
/* ------------------------------------------------------------------ */
export const MemeTebalKuatOverlay: React.FC<{
  startFrame: number;
  endFrame: number;
}> = ({ startFrame, endFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;

  const slam = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 9, stiffness: 300, mass: 0.55 },
  });
  const subPop = spring({
    frame: Math.max(0, frame - (startFrame + 6)),
    fps,
    config: { damping: 12, stiffness: 250, mass: 0.5 },
  });
  const exit =
    frame >= endFrame - 5
      ? interpolate(frame, [endFrame - 5, endFrame], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : 1;

  const scale = interpolate(slam, [0, 1], [2.2, 1.0]);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        paddingTop: 235,
        gap: 22,
        pointerEvents: 'none',
        opacity: exit,
        fontFamily: "'Arial Black', 'Impact', 'Inter', system-ui, sans-serif",
      }}
    >
      <div
        style={{
          transform: `rotate(-3.2deg) scale(${scale})`,
          padding: '20px 38px',
          borderRadius: 22,
          backgroundColor: 'rgba(220, 38, 38, 0.97)',
          border: '6px solid #FFFFFF',
          boxShadow: '0 18px 42px rgba(0, 0, 0, 0.44), 0 0 0 5px #0F172A',
          color: '#FFFFFF',
          fontSize: 48,
          fontWeight: 900,
          letterSpacing: '0.015em',
          textShadow: '0 4px 0 #7F1D1D',
          whiteSpace: 'nowrap',
        }}
      >
        “TEBAL = KUAT BOS! 🤡”
      </div>

      {frame >= startFrame + 5 && (
        <div
          style={{
            transform: `rotate(1.8deg) scale(${0.7 + subPop * 0.3})`,
            opacity: subPop,
            padding: '12px 26px',
            borderRadius: 16,
            backgroundColor: 'rgba(15, 23, 42, 0.95)',
            border: '4px solid #FACC15',
            color: '#FACC15',
            fontSize: 28,
            fontWeight: 900,
            letterSpacing: '0.025em',
            boxShadow: '0 12px 26px rgba(15, 23, 42, 0.45)',
            whiteSpace: 'nowrap',
          }}
        >
          LOGIKA BATA MERAH DIPAKSA KE HEBEL 💀
        </div>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 3. Meme #2 Pop-up: "TEMPELAN KUE LAPIS RAPUH! 📉"                  */
/* ------------------------------------------------------------------ */
export const MemeKueLapisOverlay: React.FC<{
  startFrame: number;
  endFrame: number;
}> = ({ startFrame, endFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;

  const pop = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 10, stiffness: 280, mass: 0.5 },
  });
  const exit =
    frame >= endFrame - 5
      ? interpolate(frame, [endFrame - 5, endFrame], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : 1;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 235,
        width: 1080,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        opacity: pop * exit,
        transform: `rotate(-2.4deg) scale(${0.65 + pop * 0.35})`,
        fontFamily: "'Arial Black', 'Inter', system-ui, sans-serif",
      }}
    >
      <div
        style={{
          padding: '16px 34px',
          borderRadius: 20,
          backgroundColor: 'rgba(15, 23, 42, 0.95)',
          border: '5px solid #FACC15',
          color: '#FFFFFF',
          fontSize: 38,
          fontWeight: 900,
          boxShadow: '0 16px 34px rgba(15, 23, 42, 0.42)',
          whiteSpace: 'nowrap',
        }}
      >
        TEMPELAN KUE LAPIS RAPUH! 📉
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 4. Dual Label Kiri / Kanan untuk Scene 6 (Orbit Komparasi)         */
/* ------------------------------------------------------------------ */
export const DualCompareLabels: React.FC<{
  leftLabel: string;
  rightLabel: string;
  leftTone: LabelTone;
  rightTone: LabelTone;
  startFrame: number;
  endFrame: number;
  y?: number;
  fontSize?: number;
}> = ({ leftLabel, rightLabel, leftTone, rightTone, startFrame, endFrame, y = 320, fontSize = 31 }) => {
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
      ? interpolate(frame, [endFrame - 5, endFrame], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : 1;

  const lStyle = TONE_STYLES[leftTone];
  const rStyle = TONE_STYLES[rightTone];

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: y,
        width: 1080,
        display: 'flex',
        justifyContent: 'space-around',
        paddingLeft: 44,
        paddingRight: 44,
        boxSizing: 'border-box',
        pointerEvents: 'none',
        opacity: enter * exit,
        transform: `translateY(${(1 - enter) * -14}px) scale(${0.86 + enter * 0.14})`,
        fontFamily: "'Arial Black', 'Inter', system-ui, sans-serif",
      }}
    >
      <div
        style={{
          padding: '12px 26px',
          borderRadius: 999,
          backgroundColor: lStyle.bg,
          border: `3.5px solid ${lStyle.border}`,
          color: lStyle.text,
          fontSize,
          fontWeight: 900,
          boxShadow: lStyle.glow,
          whiteSpace: 'nowrap',
        }}
      >
        {leftLabel}
      </div>
      <div
        style={{
          padding: '12px 26px',
          borderRadius: 999,
          backgroundColor: rStyle.bg,
          border: `3.5px solid ${rStyle.border}`,
          color: rStyle.text,
          fontSize,
          fontWeight: 900,
          boxShadow: rStyle.glow,
          whiteSpace: 'nowrap',
        }}
      >
        {rightLabel}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 5. Pill CTA Bersih Scene 6 (TANPA Layar Gelap / Affiliate Card)    */
/* ------------------------------------------------------------------ */
export const CleanCtaPill: React.FC<{
  startFrame: number;
}> = ({ startFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame) return null;

  const pop = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 11, stiffness: 250, mass: 0.52 },
  });
  const pulse = 1 + Math.sin((frame - startFrame) * 0.25) * 0.03;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 195,
        width: 1080,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        opacity: pop,
        transform: `translateY(${(1 - pop) * -18}px) scale(${(0.84 + pop * 0.16) * pulse})`,
        fontFamily: "'Arial Black', 'Inter', system-ui, sans-serif",
      }}
    >
      <div
        style={{
          padding: '18px 36px',
          borderRadius: 999,
          backgroundColor: '#FACC15',
          border: '5px solid #0F172A',
          color: '#0F172A',
          fontSize: 35,
          fontWeight: 900,
          letterSpacing: '0.02em',
          boxShadow: '0 14px 32px rgba(15, 23, 42, 0.28)',
          whiteSpace: 'nowrap',
        }}
      >
        DINDINGMU PAKAI YANG MANA? 👇 KOMEN!
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 6. Karaoke Subtitle V2 (FIX SPASI PERMANEN: split(/\s+/) +         */
/*    flexWrap + columnGap: 20, rowGap: 10, padding: '0 4px')         */
/*    TANPA Kotak Hitam — Aktif kuning #FACC15 + scale(1.08)          */
/* ------------------------------------------------------------------ */
export const KaraokeSubtitleV2: React.FC<{
  subtitles: readonly CaptionChunk[];
}> = ({ subtitles }) => {
  const frame = useCurrentFrame();
  const currentSec = frame / 30;
  if (currentSec >= SRT_END_SEC + 0.15) return null;

  const active = subtitles.find((seg) => currentSec >= seg.startSec && currentSec < seg.endSec);
  if (!active) return null;

  const rawWords = active.text
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (rawWords.length === 0) return null;

  const spanSec = Math.max(0.08, active.endSec - active.startSec);
  const wordTiming = rawWords.map((w, idx) => {
    const tok = active.tokens && active.tokens.length === rawWords.length ? active.tokens[idx] : undefined;
    const display = tok?.text ?? (/^(?:mm|cm)[.,?!:]*$/i.test(w) ? w.toLowerCase() : w.toUpperCase());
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
