import React, { useLayoutEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

export type Vec3 = [number, number, number];

export const LONG01_FPS = 30;
export const LONG01_WIDTH = 1920;
export const LONG01_HEIGHT = 1080;
export const LONG01_SPLIT_WIDTH = 1152; // 60% of 1920
export const LONG01_TITLE_CARD_FRAMES = 75; // 2.5s @ 30fps
export const LONG01_TAIL_FRAMES = 18; // 0.6s clean breathing tail
export const LONG01_TOTAL_CHAPTERS = 7;

export const LONG01_CHAPTER_TITLES: readonly string[] = [
  'Intro & Peta 5 Kesalahan Fatal',
  'Kesalahan 1: Fondasi & Karat Besi',
  'Kesalahan 2: Kolom & Balok Struktur',
  'Kesalahan 3: Dinding Bata Ringan (Hebel)',
  'Kesalahan 4: Lantai Keramik & Granit Popping',
  'Kesalahan 5: Dak Beton & Atap Datar',
  'Checklist Ringkasan & Penutup',
];

export const LONG01_COLORS = {
  skyTop: '#CBE6FA',
  skyMid: '#EEF6FC',
  skyBottom: '#F8F5EF',
  fog: '#ECF4FB',
  studioBg: '#F1F5F9',
  studioGrid: 'rgba(100, 116, 139, 0.22)',

  wallCream: '#F4F1EA',
  wallWarm: '#E7E1D6',
  concrete: '#A3AEB9',
  concreteLight: '#CBD5E1',
  concreteDark: '#64748B',
  leanConcrete: '#BFC6CE',
  decking: '#DEDBD4',
  roofDark: '#334155',
  windowGlass: '#93C5FD',
  woodDoor: '#8B5A34',
  woodFrame: '#5C3A21',

  soilTop: '#6E4C32',
  soilDeep: '#4B3220',
  mudWet: '#362215',

  rebarSteel: '#52606D',
  rebarHighlight: '#94A3B8',
  rustBase: '#C2410C',
  rustBright: '#EA580C',
  rustDeep: '#7C2D12',

  hebel: '#EAEAE6',
  hebelPore: '#CBD5E1',
  mortarBad: '#9C8F7C',
  mortarGood: '#64748B',

  tileLight: '#E8EDF2',
  tileAccent: '#CBD5E1',
  tileGranite: '#D6D3D1',
  waterBlue: '#0EA5E9',
  waterLight: '#7DD3FC',

  brand: '#0284C7',
  brandDark: '#0369A1',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  amber: '#D97706',
  amberSoft: '#FEF3C7',
  success: '#059669',
  successSoft: '#D1FAE5',
  slate: '#0F172A',
  muted: '#475569',
} as const;

export const FONT_SANS = "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif";
export const FONT_MONO = "'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace";

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

export const ease = (frame: number, from: number, to: number, a = 0, b = 1): number =>
  interpolate(frame, [from, to], [a, b], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

export const easeOut = (frame: number, from: number, to: number, a = 0, b = 1): number =>
  interpolate(frame, [from, to], [a, b], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

export const easeBack = (frame: number, from: number, to: number, a = 0, b = 1): number =>
  interpolate(frame, [from, to], [a, b], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.back(1.4)),
  });

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const texCache = new Map<string, THREE.CanvasTexture>();

function makeTex(
  key: string,
  size: number,
  draw: (ctx: CanvasRenderingContext2D, s: number) => void,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const existing = texCache.get(key);
  if (existing) return existing;
  const clamped = Math.min(256, Math.max(64, size));
  const canvas = document.createElement('canvas');
  canvas.width = clamped;
  canvas.height = clamped;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, clamped);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 1;
  tex.generateMipmaps = true;
  texCache.set(key, tex);
  return tex;
}

export function getSkyTexture(): THREE.CanvasTexture {
  return makeTex('l01-sky', 256, (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, 0, s);
    g.addColorStop(0, LONG01_COLORS.skyTop);
    g.addColorStop(0.58, LONG01_COLORS.skyMid);
    g.addColorStop(1, LONG01_COLORS.skyBottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });
}

export function getStudioFloorTexture(): THREE.CanvasTexture {
  return makeTex(
    'l01-studio-floor',
    256,
    (ctx, s) => {
      ctx.fillStyle = '#F2F6FA';
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
      ctx.lineWidth = 2;
      for (let i = 0; i <= s; i += 64) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, s);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(s, i);
        ctx.stroke();
      }
    },
    10,
    10,
  );
}

export function getConcreteTexture(key = 'l01-concrete', base = '#A3AEB9'): THREE.CanvasTexture {
  return makeTex(key, 128, (ctx, s) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, s, s);
    const rnd = mulberry32(key.length * 919);
    for (let i = 0; i < 480; i++) {
      const dark = rnd() > 0.5;
      ctx.fillStyle = dark ? 'rgba(51,65,85,0.10)' : 'rgba(255,255,255,0.12)';
      ctx.fillRect(rnd() * s, rnd() * s, 2 + rnd() * 4, 2 + rnd() * 4);
    }
  });
}

export function getSoilTexture(wet = false): THREE.CanvasTexture {
  return makeTex(wet ? 'l01-soil-wet' : 'l01-soil', 128, (ctx, s) => {
    ctx.fillStyle = wet ? '#3D2718' : '#6A4930';
    ctx.fillRect(0, 0, s, s);
    const rnd = mulberry32(wet ? 4401 : 4402);
    for (let y = 0; y < s; y += 10) {
      ctx.fillStyle = rnd() > 0.5 ? 'rgba(30,18,10,0.22)' : 'rgba(140,98,57,0.18)';
      ctx.fillRect(0, y, s, 4 + rnd() * 6);
    }
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = rnd() > 0.45 ? 'rgba(25,15,8,0.25)' : 'rgba(180,145,105,0.22)';
      ctx.beginPath();
      ctx.arc(rnd() * s, rnd() * s, 1 + rnd() * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function getRustTexture(): THREE.CanvasTexture {
  return makeTex('l01-rust', 128, (ctx, s) => {
    ctx.fillStyle = '#B45309';
    ctx.fillRect(0, 0, s, s);
    const rnd = mulberry32(7703);
    for (let i = 0; i < 320; i++) {
      const c = ['#7C2D12', '#C2410C', '#EA580C', '#9A3412'][Math.floor(rnd() * 4)];
      ctx.fillStyle = c;
      ctx.globalAlpha = 0.45 + rnd() * 0.4;
      ctx.beginPath();
      ctx.arc(rnd() * s, rnd() * s, 2 + rnd() * 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  });
}

export function getHebelTexture(): THREE.CanvasTexture {
  return makeTex('l01-hebel', 128, (ctx, s) => {
    ctx.fillStyle = '#ECECE8';
    ctx.fillRect(0, 0, s, s);
    const rnd = mulberry32(8801);
    for (let i = 0; i < 280; i++) {
      ctx.fillStyle = rnd() > 0.35 ? 'rgba(100,116,139,0.28)' : 'rgba(148,163,184,0.38)';
      ctx.beginPath();
      ctx.arc(rnd() * s, rnd() * s, 1 + rnd() * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function getGraniteTileTexture(): THREE.CanvasTexture {
  return makeTex(
    'l01-tile',
    128,
    (ctx, s) => {
      ctx.fillStyle = '#E6E9EE';
      ctx.fillRect(0, 0, s, s);
      const rnd = mulberry32(9905);
      for (let i = 0; i < 160; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(148,163,184,0.12)' : 'rgba(255,255,255,0.22)';
        ctx.fillRect(rnd() * s, rnd() * s, 2 + rnd() * 6, 1 + rnd() * 4);
      }
      ctx.strokeStyle = 'rgba(148,163,184,0.32)';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, s - 2, s - 2);
    },
    1,
    1,
  );
}

export function getMoldStainTexture(): THREE.CanvasTexture {
  return makeTex('l01-mold', 128, (ctx, s) => {
    ctx.fillStyle = '#EFECE6';
    ctx.fillRect(0, 0, s, s);
    const rnd = mulberry32(6610);
    for (let i = 0; i < 45; i++) {
      ctx.fillStyle = rnd() > 0.4 ? 'rgba(120,90,45,0.28)' : 'rgba(55,65,55,0.35)';
      ctx.beginPath();
      ctx.arc(s * 0.5 + (rnd() - 0.5) * 80, s * 0.5 + (rnd() - 0.5) * 80, 5 + rnd() * 18, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export const CameraRig3D: React.FC<{ camPos: Vec3; lookAt: Vec3; fov?: number }> = ({
  camPos,
  lookAt,
  fov = 40,
}) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    camera.position.set(camPos[0], camPos[1], camPos[2]);
    camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    if ((camera as THREE.PerspectiveCamera).isPerspectiveCamera) {
      (camera as THREE.PerspectiveCamera).fov = fov;
    }
    camera.updateProjectionMatrix();
  });
  return null;
};

/** Bright-modern architectural studio backdrop + 3-point lighting */
export const StudioLightsAndFloor: React.FC<{
  floorY?: number;
  skyPos?: Vec3;
  showFloor?: boolean;
}> = ({ floorY = 0, skyPos = [0, 8, -26], showFloor = true }) => {
  const skyTex = getSkyTexture();
  const floorTex = getStudioFloorTexture();

  return (
    <>
      <color attach="background" args={[LONG01_COLORS.fog]} />
      <fog attach="fog" args={[LONG01_COLORS.fog, 24, 62]} />

      <mesh position={skyPos}>
        <planeGeometry args={[96, 54]} />
        <meshBasicMaterial map={skyTex} depthWrite={false} />
      </mesh>

      {showFloor ? (
        <mesh position={[0, floorY, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[64, 64]} />
          <meshStandardMaterial
            map={floorTex}
            roughness={0.92}
            metalness={0.0}
            polygonOffset
            polygonOffsetFactor={1}
            polygonOffsetUnits={1}
          />
        </mesh>
      ) : null}

      {/* 3-Point Bright Architectural Lighting */}
      <hemisphereLight args={['#FFFFFF', '#94A3B8', 1.32]} />
      <directionalLight
        position={[-9, 16, 13]}
        intensity={1.65}
        color="#FFFFFF"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={50}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[12, 8, -6]} intensity={0.78} color="#E0F2FE" />
      <directionalLight position={[0, 10, -12]} intensity={0.55} color="#FEF3C7" />
    </>
  );
};

/** Clean 3D vector arrow pointing along a given axis/direction */
export const Arrow3D: React.FC<{
  position: Vec3;
  rotation?: Vec3;
  length?: number;
  radius?: number;
  color?: string;
  opacity?: number;
}> = ({
  position,
  rotation = [0, 0, 0],
  length = 1.2,
  radius = 0.06,
  color = LONG01_COLORS.danger,
  opacity = 1,
}) => {
  const headLen = Math.min(length * 0.36, 0.34);
  const shaftLen = Math.max(0.1, length - headLen);
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, -headLen * 0.5, 0]}>
        <cylinderGeometry args={[radius, radius, shaftLen, 10]} />
        <meshStandardMaterial color={color} transparent={opacity < 1} opacity={opacity} roughness={0.35} />
      </mesh>
      <mesh position={[0, shaftLen * 0.5, 0]}>
        <coneGeometry args={[radius * 2.5, headLen, 12]} />
        <meshStandardMaterial color={color} transparent={opacity < 1} opacity={opacity} roughness={0.35} />
      </mesh>
    </group>
  );
};

export interface SfxCue {
  name: 'whoosh' | 'pop' | 'crack' | 'impact' | 'water_drip';
  frame: number;
  volume?: number;
}

const LONG01_BGM_START_FROM: Record<number, number> = {
  1: 0,
  2: 450,  // 15s — steady pulse after title card
  3: 750,  // 25s
  4: 1050, // 35s
  5: 600,  // 20s
  6: 900,  // 30s
  7: 1200, // 40s
};

const BGM_BASE_VOL = 0.055;
const BGM_DUCK_VOL = 0.02;
const BGM_FADE_FRAMES = 30; // 1.0s @ 30fps

/**
 * Audio mixer compliant with long-form 16:9 standard:
 * - VO CapCut at volume 1.0 (starts at voStartFrame)
 * - Subtle looped BGM (bgm_longform.mp3) at 0.055 with 1s fade-in after ChapterTitleCard,
 *   1s fade-out at chapter end, staggered startFrom, and smooth ducking to 0.02 on crack/impact SFX
 * - Measured SFX from public/audio/sfx_v2/ at volume 0.32 - 0.40
 */
export const Long01AudioTrack: React.FC<{
  chapterNum: number;
  voStartFrame: number;
  sfx: SfxCue[];
  bgmStartFrom?: number;
}> = ({ chapterNum, voStartFrame, sfx, bgmStartFrom }) => {
  const { durationInFrames } = useVideoConfig();
  const ch = String(chapterNum).padStart(2, '0');
  const bgmLength = Math.max(1, durationInFrames - voStartFrame);
  const startFrom = bgmStartFrom ?? LONG01_BGM_START_FROM[chapterNum] ?? 450;

  // Local frames (relative to voStartFrame) where strong SFX hit -> duck BGM to 0.02
  const duckCenters = sfx
    .filter((item) => item.name === 'crack' || item.name === 'impact')
    .map((item) => item.frame - voStartFrame)
    .filter((f) => f >= 0 && f < bgmLength);

  const bgmVolume = (f: number): number => {
    const fadeIn = interpolate(f, [0, BGM_FADE_FRAMES], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const fadeOut = interpolate(
      f,
      [Math.max(0, bgmLength - BGM_FADE_FRAMES), bgmLength],
      [1, 0],
      {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      },
    );
    const envelope = Math.min(fadeIn, fadeOut);

    let targetVol = BGM_BASE_VOL;
    for (const c of duckCenters) {
      // Smooth duck: 4f dip down, ~22f hold at 0.02, 10f recovery (~1s total)
      if (f >= c - 4 && f <= c + 32) {
        const duckVol = interpolate(
          f,
          [c - 4, c + 1, c + 22, c + 32],
          [BGM_BASE_VOL, BGM_DUCK_VOL, BGM_DUCK_VOL, BGM_BASE_VOL],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
        );
        targetVol = Math.min(targetVol, duckVol);
      }
    }

    return targetVol * envelope;
  };

  return (
    <>
      <Sequence from={voStartFrame} durationInFrames={bgmLength} name={`BGM-ch${ch}`}>
        <Audio
          src={staticFile('audio/longform/bgm_longform.mp3')}
          loop
          startFrom={startFrom}
          volume={bgmVolume}
        />
      </Sequence>
      <Sequence from={voStartFrame} name={`VO-ch${ch}`}>
        <Audio src={staticFile(`audio/longform/long01/ch${ch}.mp3`)} volume={1.0} />
      </Sequence>
      {sfx.map((item, idx) => {
        const clampedVol = Math.max(0.32, Math.min(0.4, item.volume ?? 0.35));
        return (
          <Sequence key={`${item.name}-${item.frame}-${idx}`} from={Math.max(0, Math.round(item.frame))}>
            <Audio src={staticFile(`audio/sfx_v2/${item.name}.mp3`)} volume={clampedVol} />
          </Sequence>
        );
      })}
    </>
  );
};

/** 2D Infographic bullet card with animated entrance */
export const InfoPointCard: React.FC<{
  indexLabel: string;
  title: string;
  detail: string;
  badgeText?: string;
  tone?: 'info' | 'danger' | 'success' | 'warning';
  appearAt: number;
}> = ({ indexLabel, title, detail, badgeText, tone = 'info', appearAt }) => {
  const frame = useCurrentFrame();
  const t = easeOut(frame, appearAt, appearAt + 16, 0, 1);
  if (t <= 0.01) return null;

  const palette = {
    info: { bar: '#0284C7', bg: '#F0F9FF', chipBg: '#E0F2FE', chipText: '#0369A1' },
    danger: { bar: '#DC2626', bg: '#FEF2F2', chipBg: '#FEE2E2', chipText: '#B91C1C' },
    success: { bar: '#059669', bg: '#ECFDF5', chipBg: '#D1FAE5', chipText: '#047857' },
    warning: { bar: '#D97706', bg: '#FFFBEB', chipBg: '#FEF3C7', chipText: '#B45309' },
  }[tone];

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 18,
        padding: '16px 20px',
        borderRadius: 12,
        backgroundColor: palette.bg,
        border: `1px solid ${palette.bar}28`,
        borderLeft: `6px solid ${palette.bar}`,
        opacity: t,
        transform: `translateY(${(1 - t) * 18}px)`,
        boxShadow: '0 4px 14px rgba(15, 23, 42, 0.05)',
      }}
    >
      <div
        style={{
          minWidth: 44,
          height: 44,
          borderRadius: 10,
          backgroundColor: palette.bar,
          color: '#FFFFFF',
          fontFamily: FONT_MONO,
          fontSize: 19,
          fontWeight: 800,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        {indexLabel}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 22, fontWeight: 800, color: '#0F172A', letterSpacing: '-0.01em' }}>
            {title}
          </span>
          {badgeText ? (
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 13,
                fontWeight: 700,
                padding: '3px 9px',
                borderRadius: 5,
                backgroundColor: palette.chipBg,
                color: palette.chipText,
              }}
            >
              {badgeText}
            </span>
          ) : null}
        </div>
        <div style={{ fontSize: 17, color: '#334155', lineHeight: 1.35, marginTop: 4 }}>{detail}</div>
      </div>
    </div>
  );
};

/** 2D Big metric highlight tile */
export const InfoMetricTile: React.FC<{
  label: string;
  value: string;
  sublabel?: string;
  tone?: 'info' | 'danger' | 'success' | 'warning';
  appearAt: number;
}> = ({ label, value, sublabel, tone = 'info', appearAt }) => {
  const frame = useCurrentFrame();
  const t = easeBack(frame, appearAt, appearAt + 16, 0, 1);
  if (frame < appearAt) return null;

  const colors = {
    info: { main: '#0284C7', bg: '#E0F2FE' },
    danger: { main: '#DC2626', bg: '#FEE2E2' },
    success: { main: '#059669', bg: '#D1FAE5' },
    warning: { main: '#D97706', bg: '#FEF3C7' },
  }[tone];

  return (
    <div
      style={{
        padding: '18px 22px',
        borderRadius: 14,
        backgroundColor: colors.bg,
        border: `2px solid ${colors.main}33`,
        transform: `scale(${0.92 + t * 0.08})`,
        opacity: clamp01((frame - appearAt) / 8),
        flex: 1,
      }}
    >
      <div
        style={{
          fontFamily: FONT_MONO,
          fontSize: 13,
          fontWeight: 700,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: colors.main,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: 42,
          fontWeight: 900,
          color: '#0F172A',
          lineHeight: 1.05,
          marginTop: 6,
          letterSpacing: '-0.025em',
        }}
      >
        {value}
      </div>
      {sublabel ? (
        <div style={{ fontSize: 15, fontWeight: 600, color: '#334155', marginTop: 4 }}>{sublabel}</div>
      ) : null}
    </div>
  );
};
