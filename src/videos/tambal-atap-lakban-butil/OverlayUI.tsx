import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CaptionChunk, SRT_END_SEC } from '../../data/video_49.subtitles';

export type LabelTone = 'danger' | 'amber' | 'ok' | 'info';

const TONE_STYLES: Record<LabelTone, { bg: string; border: string; text: string; glow: string }> = {
  danger: {
    bg: 'rgba(220, 38, 38, 0.94)',
    border: '#FCA5A5',
    text: '#FFFFFF',
    glow: '0 10px 28px rgba(220, 38, 38, 0.45)',
  },
  amber: {
    bg: 'rgba(15, 23, 42, 0.92)',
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
  info: {
    bg: 'rgba(2, 132, 199, 0.94)',
    border: '#BAE6FD',
    text: '#FFFFFF',
    glow: '0 10px 28px rgba(2, 132, 199, 0.40)',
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
}> = ({ label, tone, startFrame, endFrame, y = 195, fontSize = 36 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;

  const enter = spring({ frame: frame - startFrame, fps, config: { damping: 13, stiffness: 220, mass: 0.55 } });
  const exit =
    frame >= endFrame - 5
      ? interpolate(frame, [endFrame - 5, endFrame], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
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
        transform: `translateY(${(1 - enter) * -16}px) scale(${0.86 + enter * 0.14})`,
        fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
      }}
    >
      <div
        style={{
          padding: '14px 34px',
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
/* 2. Meme #1 Spring Slam: "KOLAM RENANG INDOOR 🪣💀"                 */
/* ------------------------------------------------------------------ */
export const MemeKolamRenangOverlay: React.FC<{
  startFrame: number;
  endFrame: number;
}> = ({ startFrame, endFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;

  const slam = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 10, stiffness: 290, mass: 0.55 },
  });
  const exit =
    frame >= endFrame - 4
      ? interpolate(frame, [endFrame - 4, endFrame], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : 1;

  const scale = interpolate(slam, [0, 1], [2.15, 1.0]);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        paddingTop: 265,
        pointerEvents: 'none',
        opacity: exit,
        fontFamily: "'Arial Black', 'Impact', 'Inter', system-ui, sans-serif",
      }}
    >
      <div
        style={{
          transform: `rotate(-5deg) scale(${scale})`,
          padding: '18px 36px',
          borderRadius: 20,
          backgroundColor: 'rgba(15, 23, 42, 0.94)',
          border: '5px solid #38BDF8',
          boxShadow: '0 16px 38px rgba(2, 132, 199, 0.50), 0 0 0 5px #FFFFFF',
          color: '#FFFFFF',
          fontSize: 52,
          fontWeight: 900,
          letterSpacing: '0.02em',
          textShadow: '0 4px 0 #0284C7',
          whiteSpace: 'nowrap',
        }}
      >
        KOLAM RENANG INDOOR 🪣💀
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 3. Meme #2 Stiker Miring: "YANG PENTING TEBAL BOS ✅"              */
/* ------------------------------------------------------------------ */
export const MemeTebalBosOverlay: React.FC<{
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
        top: 225,
        width: 1080,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        opacity: pop * exit,
        transform: `rotate(-6deg) scale(${0.65 + pop * 0.35})`,
        fontFamily: "'Arial Black', 'Inter', system-ui, sans-serif",
      }}
    >
      <div
        style={{
          padding: '16px 34px',
          borderRadius: 18,
          backgroundColor: 'rgba(22, 163, 74, 0.95)',
          border: '4px solid #FFFFFF',
          color: '#FFFFFF',
          fontSize: 42,
          fontWeight: 900,
          boxShadow: '0 14px 30px rgba(0, 0, 0, 0.35)',
          whiteSpace: 'nowrap',
        }}
      >
        “YANG PENTING TEBAL BOS ✅”
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 4. Bright Floating Affiliate Product Card (TANPA LAYAR GELAP!)     */
/* Diposisikan di safe-zone atas agar bersih dari 3D roll & subtitle  */
/* ------------------------------------------------------------------ */
export const AffiliateFloatingCardV2: React.FC<{
  startFrame: number;
  ctaPopFrame: number;
}> = ({ startFrame, ctaPopFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame) return null;

  const enter = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 14, stiffness: 195, mass: 0.65 },
  });
  const showCtaPulse = frame >= ctaPopFrame;
  const ctaSpring = showCtaPulse
    ? spring({ frame: frame - ctaPopFrame, fps, config: { damping: 11, stiffness: 230 } })
    : 1;
  const ctaPulse = showCtaPulse ? 1 + Math.sin((frame - ctaPopFrame) * 0.24) * 0.025 : 1;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 130,
        width: 1080,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        opacity: enter,
        transform: `translateY(${(1 - enter) * -28}px) scale(${0.92 + enter * 0.08})`,
        fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
      }}
    >
      <div
        style={{
          width: 900,
          padding: '26px 34px',
          borderRadius: 28,
          backgroundColor: 'rgba(255, 255, 255, 0.96)',
          border: '3px solid #E2E8F0',
          boxShadow: '0 22px 48px rgba(15, 23, 42, 0.18), 0 4px 12px rgba(15, 23, 42, 0.08)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 16,
        }}
      >
        {/* Judul Produk */}
        <div
          style={{
            fontSize: 38,
            fontWeight: 900,
            color: '#0F172A',
            letterSpacing: '-0.01em',
            textAlign: 'center',
            whiteSpace: 'nowrap',
          }}
        >
          LAKBAN ALUMINIUM FOIL BUTYL
        </div>

        {/* 2 Pill Ringkas */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 14,
            flexWrap: 'wrap',
          }}
        >
          <div
            style={{
              padding: '8px 20px',
              borderRadius: 999,
              backgroundColor: '#FEF3C7',
              border: '2px solid #F59E0B',
              color: '#92400E',
              fontSize: 24,
              fontWeight: 800,
              whiteSpace: 'nowrap',
            }}
          >
            Tahan -40°C s/d 120°C
          </div>
          <div
            style={{
              padding: '8px 20px',
              borderRadius: 999,
              backgroundColor: '#DCFCE7',
              border: '2px solid #22C55E',
              color: '#166534',
              fontSize: 24,
              fontWeight: 800,
              whiteSpace: 'nowrap',
            }}
          >
            Elastis & Kedap Air
          </div>
        </div>

        {/* CTA Utama Amber */}
        <div
          style={{
            marginTop: 4,
            padding: '14px 40px',
            borderRadius: 999,
            backgroundColor: '#F59E0B',
            border: '3px solid #FEF08A',
            color: '#0F172A',
            fontSize: 34,
            fontWeight: 900,
            letterSpacing: '0.02em',
            boxShadow: '0 10px 24px rgba(245, 158, 11, 0.36)',
            transform: `scale(${ctaSpring * ctaPulse})`,
            whiteSpace: 'nowrap',
          }}
        >
          💬 KOMEN &ldquo;LAKBAN&rdquo;
        </div>

        {/* Sub-CTA */}
        <div
          style={{
            fontSize: 25,
            fontWeight: 800,
            color: '#334155',
            letterSpacing: '0.03em',
            whiteSpace: 'nowrap',
          }}
        >
          🔗 ATAU CEK LINK DI BIO NO. 10
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 5. Karaoke Subtitle V2 (FIX SPASI WAJIB: flexWrap + columnGap: 16) */
/* TANPA Kotak Hitam — Tersembunyi otomatis saat tail 0.8s akhir     */
/* ------------------------------------------------------------------ */
export const KaraokeSubtitleV2: React.FC<{
  subtitles: readonly CaptionChunk[];
}> = ({ subtitles }) => {
  const frame = useCurrentFrame();
  const currentSec = frame / 30;
  if (currentSec >= SRT_END_SEC) return null;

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
          columnGap: 16,
          rowGap: 8,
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
