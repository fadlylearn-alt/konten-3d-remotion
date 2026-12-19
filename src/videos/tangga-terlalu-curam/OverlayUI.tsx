import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CaptionChunk } from '../../data/video_48.subtitles';

export type LabelTone = 'danger' | 'amber' | 'ok';

const TONE_STYLES: Record<LabelTone, { bg: string; border: string; text: string; glow: string }> = {
  danger: {
    bg: 'rgba(220, 38, 38, 0.94)',
    border: '#FCA5A5',
    text: '#FFFFFF',
    glow: '0 10px 28px rgba(220, 38, 38, 0.45)',
  },
  amber: {
    bg: 'rgba(15, 23, 42, 0.90)',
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
/* 1. Badge Minimalis V2 (Maks 1 per adegan, tanpa Header/Stepper)    */
/* ------------------------------------------------------------------ */
export const FloatingLabel: React.FC<{
  label: string;
  tone: LabelTone;
  startFrame: number;
  endFrame: number;
  y?: number;
  fontSize?: number;
  blink?: boolean;
}> = ({ label, tone, startFrame, endFrame, y = 210, fontSize = 38, blink = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;

  const enter = spring({ frame: frame - startFrame, fps, config: { damping: 13, stiffness: 220, mass: 0.55 } });
  const exit =
    frame >= endFrame - 5
      ? interpolate(frame, [endFrame - 5, endFrame], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : 1;
  const blinkAlpha = blink ? 0.72 + 0.28 * Math.sin((frame - startFrame) * 0.6) : 1;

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
        opacity: enter * exit * blinkAlpha,
        transform: `translateY(${(1 - enter) * -16}px) scale(${0.86 + enter * 0.14})`,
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
          letterSpacing: '0.03em',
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
/* 2. Meme #1 Freeze-Frame Slam: "AMAN BOS! ✅" + "POV: ILMU KIRA-KIRA"*/
/* ------------------------------------------------------------------ */
export const MemeAmanBosOverlay: React.FC<{
  startFrame: number;
  endFrame: number;
}> = ({ startFrame, endFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;

  const slam = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 10, stiffness: 280, mass: 0.6 },
  });
  const povEnter = spring({
    frame: Math.max(0, frame - (startFrame + 6)),
    fps,
    config: { damping: 13, stiffness: 220 },
  });
  const exit =
    frame >= endFrame - 5
      ? interpolate(frame, [endFrame - 5, endFrame], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : 1;

  const scale = interpolate(slam, [0, 1], [2.1, 1.0]);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        paddingTop: 290,
        pointerEvents: 'none',
        opacity: exit,
        fontFamily: "'Arial Black', 'Impact', 'Inter', system-ui, sans-serif",
      }}
    >
      {/* Stempel Miring Bergaya Meme */}
      <div
        style={{
          transform: `rotate(-7deg) scale(${scale})`,
          padding: '18px 42px',
          borderRadius: 20,
          backgroundColor: 'rgba(22, 163, 74, 0.96)',
          border: '6px solid #FFFFFF',
          boxShadow: '0 16px 36px rgba(0, 0, 0, 0.45), 0 0 0 6px #0F172A',
          color: '#FFFFFF',
          fontSize: 64,
          fontWeight: 900,
          letterSpacing: '0.02em',
          textShadow: '0 4px 0 #052E16',
          whiteSpace: 'nowrap',
        }}
      >
        “AMAN BOS! ✅”
      </div>

      {/* Sub-caption POV bersih */}
      <div
        style={{
          marginTop: 26,
          opacity: povEnter,
          transform: `translateY(${(1 - povEnter) * 18}px) scale(${0.9 + povEnter * 0.1})`,
          padding: '10px 26px',
          borderRadius: 999,
          backgroundColor: 'rgba(15, 23, 42, 0.92)',
          border: '2.5px solid #FACC15',
          color: '#FACC15',
          fontSize: 32,
          fontWeight: 900,
          letterSpacing: '0.04em',
          boxShadow: '0 10px 24px rgba(0,0,0,0.35)',
        }}
      >
        POV: ILMU KIRA-KIRA 💀
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 3. Meme #2 Pop-Up: "RIP TULANG EKOR 💀"                            */
/* ------------------------------------------------------------------ */
export const MemeSlipPopOverlay: React.FC<{
  startFrame: number;
  endFrame: number;
}> = ({ startFrame, endFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;

  const pop = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 11, stiffness: 260, mass: 0.55 },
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
        transform: `rotate(3deg) scale(${0.65 + pop * 0.35})`,
        fontFamily: "'Arial Black', 'Inter', system-ui, sans-serif",
      }}
    >
      <div
        style={{
          padding: '16px 36px',
          borderRadius: 18,
          backgroundColor: 'rgba(15, 23, 42, 0.94)',
          border: '4px solid #EF4444',
          color: '#FFFFFF',
          fontSize: 44,
          fontWeight: 900,
          boxShadow: '0 14px 30px rgba(220, 38, 38, 0.45)',
          whiteSpace: 'nowrap',
        }}
      >
        RIP TULANG EKOR 💀
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 4. Scene 4 Macro Rumus Blondel: 2t + l = 60–65 cm                  */
/* ------------------------------------------------------------------ */
export const FormulaCardOverlay: React.FC<{
  startFrame: number;
  dimTStart: number;
  dimLStart: number;
  endFrame: number;
}> = ({ startFrame, dimTStart, dimLStart, endFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;

  const enter = spring({ frame: frame - startFrame, fps, config: { damping: 13, stiffness: 200 } });
  const exit =
    frame >= endFrame - 5
      ? interpolate(frame, [endFrame - 5, endFrame], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : 1;

  const showT = frame >= dimTStart;
  const showL = frame >= dimLStart;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 195,
        width: 1080,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        pointerEvents: 'none',
        opacity: enter * exit,
        transform: `translateY(${(1 - enter) * -18}px) scale(${0.88 + enter * 0.12})`,
        fontFamily: "'Inter', system-ui, sans-serif",
      }}
    >
      {/* Kartu Rumus Minimalis Super Tajam */}
      <div
        style={{
          padding: '20px 42px',
          borderRadius: 24,
          backgroundColor: 'rgba(15, 23, 42, 0.93)',
          border: '3px solid #FACC15',
          boxShadow: '0 16px 36px rgba(15, 23, 42, 0.38)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <div
          style={{
            fontSize: 54,
            fontWeight: 900,
            color: '#FFFFFF',
            letterSpacing: '-0.01em',
            whiteSpace: 'nowrap',
          }}
        >
          <span style={{ color: '#22D3EE' }}>2t</span> + <span style={{ color: '#FBBF24' }}>l</span> ={' '}
          <span style={{ color: '#FACC15' }}>60–65 cm</span>
        </div>
        <div
          style={{
            fontSize: 22,
            fontWeight: 800,
            color: '#CBD5E1',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
          }}
        >
          RUMUS BLONDEL · STANDAR SIPIL
        </div>
      </div>

      {/* Legend Dimensi Cyan (t) & Amber (l) */}
      {(showT || showL) && (
        <div
          style={{
            marginTop: 16,
            display: 'flex',
            gap: 16,
          }}
        >
          {showT && (
            <div
              style={{
                padding: '8px 20px',
                borderRadius: 999,
                backgroundColor: 'rgba(6, 182, 212, 0.95)',
                border: '2px solid #CFFAFE',
                color: '#083344',
                fontSize: 26,
                fontWeight: 900,
              }}
            >
              t = TINGGI (RISER)
            </div>
          )}
          {showL && (
            <div
              style={{
                padding: '8px 20px',
                borderRadius: 999,
                backgroundColor: 'rgba(245, 158, 11, 0.95)',
                border: '2px solid #FEF3C7',
                color: '#451A03',
                fontSize: 26,
                fontWeight: 900,
              }}
            >
              l = LEBAR (PIJAKAN)
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 5. Scene 5 Ideal Spec Overlay: t=17 cm, l=28 cm, 35° + PAS ✅      */
/* ------------------------------------------------------------------ */
export const IdealSpecOverlay: React.FC<{
  startFrame: number;
  safeBadgeFrame: number;
  endFrame: number;
}> = ({ startFrame, safeBadgeFrame, endFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;

  const enter = spring({ frame: frame - startFrame, fps, config: { damping: 14, stiffness: 190 } });
  const exit =
    frame >= endFrame - 5
      ? interpolate(frame, [endFrame - 5, endFrame], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : 1;
  const showSafe = frame >= safeBadgeFrame;
  const safeAnim = showSafe ? spring({ frame: frame - safeBadgeFrame, fps, config: { damping: 12, stiffness: 220 } }) : 0;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 195,
        width: 1080,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 14,
        pointerEvents: 'none',
        opacity: enter * exit,
        fontFamily: "'Inter', system-ui, sans-serif",
      }}
    >
      <div
        style={{
          padding: '12px 30px',
          borderRadius: 999,
          backgroundColor: 'rgba(15, 23, 42, 0.90)',
          border: '3px solid #22C55E',
          color: '#FFFFFF',
          fontSize: 34,
          fontWeight: 900,
          boxShadow: '0 10px 26px rgba(15, 23, 42, 0.35)',
          whiteSpace: 'nowrap',
        }}
      >
        <span style={{ color: '#22D3EE' }}>t = 17 cm</span> · <span style={{ color: '#FBBF24' }}>l = 28 cm</span> ·{' '}
        <span style={{ color: '#4ADE80' }}>35°</span>
      </div>

      {showSafe && (
        <div
          style={{
            opacity: safeAnim,
            transform: `scale(${0.82 + safeAnim * 0.18})`,
            padding: '12px 32px',
            borderRadius: 999,
            backgroundColor: 'rgba(22, 163, 74, 0.95)',
            border: '3px solid #86EFAC',
            color: '#FFFFFF',
            fontSize: 36,
            fontWeight: 900,
            boxShadow: '0 10px 28px rgba(22, 163, 74, 0.45)',
            whiteSpace: 'nowrap',
          }}
        >
          PAS & NYAMAN ✅
        </div>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 6. Scene 6 Comparison Labels + Clean CTA Pill (TANPA Latar Gelap)  */
/* ------------------------------------------------------------------ */
export const ComparisonOverlayV2: React.FC<{
  startFrame: number;
  pillStartFrame: number;
}> = ({ startFrame, pillStartFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame) return null;

  const enterTags = spring({ frame: frame - startFrame, fps, config: { damping: 14, stiffness: 185 } });
  const showPill = frame >= pillStartFrame;
  const enterPill = showPill
    ? spring({ frame: frame - pillStartFrame, fps, config: { damping: 12, stiffness: 210 } })
    : 0;
  const pillPulse = showPill ? 1 + Math.sin((frame - pillStartFrame) * 0.22) * 0.025 : 1;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        fontFamily: "'Inter', system-ui, sans-serif",
      }}
    >
      {/* Pill CTA Bersih di Atas-Tengah (TANPA layar penutup gelap!) */}
      {showPill && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 195,
            width: 1080,
            display: 'flex',
            justifyContent: 'center',
            opacity: enterPill,
            transform: `translateY(${(1 - enterPill) * -18}px) scale(${(0.88 + enterPill * 0.12) * pillPulse})`,
          }}
        >
          <div
            style={{
              padding: '16px 36px',
              borderRadius: 999,
              backgroundColor: '#0F172A',
              border: '3px solid #FACC15',
              color: '#FFFFFF',
              fontSize: 36,
              fontWeight: 900,
              letterSpacing: '0.02em',
              boxShadow: '0 14px 32px rgba(15, 23, 42, 0.38)',
              whiteSpace: 'nowrap',
            }}
          >
            TANGGAMU YANG MANA? 👇 <span style={{ color: '#FACC15' }}>KOMEN!</span>
          </div>
        </div>
      )}

      {/* Badge Komparasi Kiri (Merah 60°) & Kanan (Hijau 35°) */}
      <div
        style={{
          position: 'absolute',
          left: 48,
          top: 375,
          width: 984,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          opacity: enterTags,
          transform: `translateY(${(1 - enterTags) * 14}px)`,
        }}
      >
        <div
          style={{
            padding: '12px 22px',
            borderRadius: 16,
            backgroundColor: 'rgba(220, 38, 38, 0.94)',
            border: '2.5px solid #FCA5A5',
            color: '#FFFFFF',
            fontSize: 26,
            fontWeight: 900,
            boxShadow: '0 10px 24px rgba(220, 38, 38, 0.35)',
            whiteSpace: 'nowrap',
          }}
        >
          TANGGA UJI NYALI 💀 (60°)
        </div>

        <div
          style={{
            padding: '12px 22px',
            borderRadius: 16,
            backgroundColor: 'rgba(22, 163, 74, 0.94)',
            border: '2.5px solid #86EFAC',
            color: '#FFFFFF',
            fontSize: 26,
            fontWeight: 900,
            boxShadow: '0 10px 24px rgba(22, 163, 74, 0.35)',
            whiteSpace: 'nowrap',
          }}
        >
          STANDAR SIPIL ✅ (35°)
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 7. Karaoke Subtitle V2 (FIX SPASI WAJIB: flexWrap + columnGap: 18) */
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
        top: 1365,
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
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'baseline',
          columnGap: 18,
          rowGap: 10,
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
                transformOrigin: 'center center',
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
