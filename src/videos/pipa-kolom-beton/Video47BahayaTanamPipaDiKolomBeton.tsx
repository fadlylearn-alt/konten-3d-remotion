import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_47.subtitles';
import {
  CompareColumnsScene3D,
  CornerColumnScene3D,
  CrossSection20x20Scene3D,
  FractureSnapScene3D,
  ShaftSolutionScene3D,
  TwoStoryHouseCutaway3D,
} from './ColumnModels3D';
import { ComparisonOverlayV2, CrossSectionMetric, FloatingLabel, KaraokeSubtitleV2 } from './OverlayUI';
import { getSkyTexture, V47_COLORS } from './textures';
import { V47_CUES, V47_SCENES, VIDEO47_FPS, VIDEO47_TOTAL_FRAMES } from './timeline';

type Vec3 = [number, number, number];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const ease = (frame: number, from: number, to: number, a = 0, b = 1) =>
  interpolate(frame, [from, to], [a, b], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

const CameraRig3D: React.FC<{ camPos: Vec3; lookAt: Vec3; fov: number }> = ({ camPos, lookAt, fov }) => {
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

export const Video47BahayaTanamPipaDiKolomBeton: React.FC = () => {
  const frame = useCurrentFrame();
  const skyTex = getSkyTexture();

  const inS1 = frame < V47_SCENES.S2_ALASAN.start;
  const inS2 = frame >= V47_SCENES.S2_ALASAN.start && frame < V47_SCENES.S3_TULANG.start;
  const inS3 = frame >= V47_SCENES.S3_TULANG.start && frame < V47_SCENES.S4_PENAMPANG.start;
  const inS4 = frame >= V47_SCENES.S4_PENAMPANG.start && frame < V47_SCENES.S5_PATAH.start;
  const inS5 = frame >= V47_SCENES.S5_PATAH.start && frame < V47_SCENES.S6A_SOLUSI.start;
  const inS6A = frame >= V47_SCENES.S6A_SOLUSI.start && frame < V47_SCENES.S6B_COMPARE.start;
  const inS6B = frame >= V47_SCENES.S6B_COMPARE.start;

  /* ----------------- Kamera Dinamis Cepat (6 Adegan) ----------------- */
  let camPos: Vec3 = [3.2, 2.0, 7.8];
  let lookAt: Vec3 = [0.0, 0.85, 0.0];
  let fov = 46;

  if (inS1) {
    // Close-up dinamis kolom sudut X-ray + getaran halus saat retak menjalar
    const t = ease(frame, 0, V47_SCENES.S1_HOOK.end);
    const crackShake =
      frame >= V47_CUES.S1_CRACK && frame < V47_CUES.S1_CRACK + 30
        ? Math.sin(frame * 2.8) * 0.07 * (1 - (frame - V47_CUES.S1_CRACK) / 30)
        : 0;
    camPos = [lerp(3.5, 2.4, t) + crackShake, lerp(2.2, 1.35, t) + crackShake * 0.6, lerp(7.9, 6.9, t)];
    lookAt = [0.0, lerp(1.05, 0.75, t), 0.0];
  } else if (inS2) {
    // Whip pan cepat dari dinding cat putih rapi ke sudut kolom X-ray
    const panEnd = V47_SCENES.S2_ALASAN.start + 45;
    if (frame < panEnd) {
      const t = ease(frame, V47_SCENES.S2_ALASAN.start, panEnd);
      camPos = [lerp(-4.0, 3.3, t), lerp(1.4, 1.9, t), lerp(7.6, 8.1, t)];
      lookAt = [lerp(-1.8, -0.1, t), 0.85, 0.0];
    } else {
      const t = ease(frame, panEnd, V47_SCENES.S2_ALASAN.end);
      camPos = [lerp(3.3, 2.7, t), lerp(1.9, 1.5, t), lerp(8.1, 7.2, t)];
      lookAt = [-0.1, 0.8, 0.0];
    }
  } else if (inS3) {
    // Pull-back cutaway rumah 2 lantai penuh + panah beban emas
    const t = ease(frame, V47_SCENES.S3_TULANG.start, V47_SCENES.S3_TULANG.end);
    camPos = [lerp(4.4, 1.2, t), lerp(3.6, 2.9, t), lerp(14.5, 13.4, t)];
    lookAt = [0.0, 1.15, 0.0];
    fov = 48;
  } else if (inS4) {
    // Menukik ke potongan melintang horizontal (top-down cross-section 20x20 cm)
    const t = ease(frame, V47_SCENES.S4_PENAMPANG.start, V47_SCENES.S4_PENAMPANG.end);
    camPos = [lerp(0.6, -0.4, t), lerp(8.1, 7.3, t), lerp(2.6, 1.85, t)];
    lookAt = [0.0, 0.15, 0.0];
    fov = 46;
  } else if (inS5) {
    // Side cutaway simulasi kolom pecah terbelah
    const t = ease(frame, V47_SCENES.S5_PATAH.start, V47_SCENES.S5_PATAH.end);
    const snapShake =
      frame >= V47_CUES.S5_SNAP && frame < V47_CUES.S5_SNAP + 22
        ? Math.sin(frame * 3.1) * 0.11 * (1 - (frame - V47_CUES.S5_SNAP) / 22)
        : 0;
    camPos = [lerp(1.6, -0.8, t) + snapShake, lerp(1.75, 1.35, t), lerp(11.1, 10.4, t)];
    lookAt = [0.0, 0.75, 0.0];
  } else if (inS6A) {
    // Solusi: kolom utuh + shaft terpisah di samping luar kolom
    const t = ease(frame, V47_SCENES.S6A_SOLUSI.start, V47_SCENES.S6A_SOLUSI.end);
    camPos = [lerp(2.7, 1.5, t), lerp(1.75, 1.95, t), lerp(9.6, 8.9, t)];
    lookAt = [0.25, 0.8, 0.0];
  } else if (inS6B) {
    // Orbit pelan mengelilingi perbandingan 2 kolom
    const t = ease(frame, V47_SCENES.S6B_COMPARE.start, VIDEO47_TOTAL_FRAMES);
    const angle = lerp(-0.28, 0.3, t);
    const radius = 12.6;
    camPos = [Math.sin(angle) * radius + 0.15, lerp(1.85, 2.1, t), Math.cos(angle) * radius];
    lookAt = [0.2, 0.6, 0.0];
    fov = 48;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: V47_COLORS.skyMid }}>
      {/* VO Utama (Volume 1.0) */}
      <Audio src={staticFile(AUDIO_SRC)} volume={1.0} />

      {/* BGM Tech Pulse Tipis (Volume 0.11, loop, fade-out halus 0.4s terakhir) */}
      <Audio
        src={staticFile('audio/sfx_v2/bgm_pulse.mp3')}
        loop
        volume={(f) =>
          interpolate(f, [VIDEO47_TOTAL_FRAMES - 12, VIDEO47_TOTAL_FRAMES], [0.11, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        }
      />

      {/* SFX Impact (Hook detik 0 & Kolom patah Scene 5) */}
      <Sequence from={V47_CUES.S1_IMPACT} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.44} />
      </Sequence>
      <Sequence from={V47_CUES.S5_QUAKE_START} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.42} />
      </Sequence>

      {/* SFX Crack (Retak merah Scene 1 & Kolom pecah Scene 5) */}
      <Sequence from={V47_CUES.S1_CRACK} durationInFrames={18}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V47_CUES.S5_SNAP} durationInFrames={18}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.45} />
      </Sequence>

      {/* SFX Whoosh (Transisi cepat antar adegan) */}
      <Sequence from={V47_SCENES.S2_ALASAN.start} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.36} />
      </Sequence>
      <Sequence from={V47_SCENES.S3_TULANG.start} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.36} />
      </Sequence>
      <Sequence from={V47_SCENES.S4_PENAMPANG.start} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V47_SCENES.S6A_SOLUSI.start} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.36} />
      </Sequence>

      {/* SFX Pop (Munculnya badge/angka penting) */}
      <Sequence from={V47_CUES.S2_LABEL} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.35} />
      </Sequence>
      <Sequence from={V47_CUES.S3_LABEL} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.35} />
      </Sequence>
      <Sequence from={V47_CUES.S4_METRIC} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.4} />
      </Sequence>
      <Sequence from={V47_CUES.S6A_LABEL} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.36} />
      </Sequence>
      <Sequence from={V47_CUES.S6B_PILL} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.38} />
      </Sequence>

      {/* Kanvas 3D Full-Bleed 9:16 Terang & Bersih */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [3.2, 2.0, 7.8], fov: 46, near: 0.1, far: 300 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[V47_COLORS.skyMid]} />
        <fog attach="fog" args={[V47_COLORS.fog, 28, 72]} />

        {/* Latar studio/langit gradien terang (tidak aktif saat top-down Scene 4) */}
        {!inS4 && (
          <mesh position={[0, 1.5, -20]}>
            <planeGeometry args={[62, 62]} />
            <meshBasicMaterial map={skyTex} />
          </mesh>
        )}

        {/* 3-Point Lighting Tajam + Bayangan Lembut */}
        <hemisphereLight args={['#FFFFFF', '#94A3B8', 1.15]} />
        <directionalLight
          position={[-7, 15, 11]}
          intensity={1.75}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={1}
          shadow-camera-far={48}
          shadow-camera-left={-10}
          shadow-camera-right={10}
          shadow-camera-top={10}
          shadow-camera-bottom={-10}
          shadow-bias={-0.0005}
        />
        <directionalLight position={[10, 7, -6]} intensity={0.78} color="#E0F2FE" />
        <directionalLight position={[0, 9, -10]} intensity={0.62} color="#FEF3C7" />

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

        {(inS1 || inS2) && <CornerColumnScene3D frame={frame} />}
        {inS3 && <TwoStoryHouseCutaway3D frame={frame} />}
        {inS4 && <CrossSection20x20Scene3D frame={frame} />}
        {inS5 && <FractureSnapScene3D frame={frame} />}
        {inS6A && <ShaftSolutionScene3D frame={frame} />}
        {inS6B && <CompareColumnsScene3D frame={frame} />}
      </ThreeCanvas>

      {/* Label Minimalis V2 (Maks 1 per adegan, tanpa Header/Stepper/Affiliate) */}
      <FloatingLabel
        label="FATAL!"
        tone="danger"
        startFrame={V47_CUES.S1_BADGE}
        endFrame={V47_SCENES.S1_HOOK.end}
        y={235}
        fontSize={44}
      />

      <FloatingLabel
        label="RAPI DI LUAR · RAPUH DI DALAM"
        tone="amber"
        startFrame={V47_CUES.S2_LABEL}
        endFrame={V47_SCENES.S2_ALASAN.end}
        y={235}
        fontSize={34}
      />

      <FloatingLabel
        label="PENOPANG BEBAN UTAMA"
        tone="amber"
        startFrame={V47_CUES.S3_LABEL}
        endFrame={V47_SCENES.S3_TULANG.end}
        y={235}
        fontSize={36}
      />

      <CrossSectionMetric
        startFrame={V47_CUES.S4_METRIC}
        endFrame={V47_SCENES.S4_PENAMPANG.end}
      />

      <FloatingLabel
        label="PECAH DI JALUR PIPA"
        tone="danger"
        startFrame={V47_CUES.S5_LABEL}
        endFrame={V47_SCENES.S5_PATAH.end}
        y={235}
        fontSize={36}
      />

      <FloatingLabel
        label="KOLOM UTUH · SHAFT TERPISAH"
        tone="ok"
        startFrame={V47_CUES.S6A_LABEL}
        endFrame={V47_SCENES.S6A_SOLUSI.end}
        y={235}
        fontSize={34}
      />

      {inS6B && (
        <ComparisonOverlayV2
          startFrame={V47_SCENES.S6B_COMPARE.start}
          pillStartFrame={V47_CUES.S6B_PILL}
        />
      )}

      {/* Subtitle Karaoke V2 (TANPA Kotak Hitam, Teks Putih Tebal + Kata Aktif #FACC15) */}
      <KaraokeSubtitleV2 subtitles={SUBTITLES} />
    </AbsoluteFill>
  );
};

export const VIDEO47_FPS_EXPORT = VIDEO47_FPS;
