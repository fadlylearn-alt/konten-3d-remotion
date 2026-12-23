import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_56.subtitles';
import {
  BlondelFormulaCard,
  CleanCtaPill,
  DualDimensionBadges,
  FloatingBadge,
  KaraokeSubtitleV2,
} from './OverlayUI';
import { BlondelStairHero3D } from './StairModels3D';
import { getSkyTexture, V56_COLORS } from './textures';
import { V56_CUES, V56_SCENES, VIDEO56_FPS, VIDEO56_TOTAL_FRAMES } from './timeline';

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

export const Video56RumusBlondelTangga: React.FC = () => {
  const frame = useCurrentFrame();
  const skyTex = getSkyTexture();

  /* ----------------- Koreografi Kamera Halus 4 Babak (9:16) ----------------- */
  let camPos: Vec3 = [1.4, 2.55, 9.9];
  let lookAt: Vec3 = [0.0, 1.95, 0.0];
  let fov = 49;

  if (frame < V56_SCENES.S2_IDEAL.start) {
    // Scene 1: Tampak samping-isometrik tegas menampilkan tangga curam (>45°) + benjolan +1 cm
    const t1 = ease(frame, 0, V56_CUES.S1_FIRST_TRIP);
    const t2 = ease(frame, V56_CUES.S1_BUMP_FOCUS, V56_CUES.S1_SECOND_TRIP + 16);
    const t3 = ease(frame, V56_CUES.S1_STEEP_FOCUS, V56_SCENES.S2_IDEAL.start);

    const shake1 =
      frame >= V56_CUES.S1_FIRST_TRIP && frame < V56_CUES.S1_FIRST_TRIP + 14
        ? Math.sin(frame * 4.8) * 0.11 * (1 - (frame - V56_CUES.S1_FIRST_TRIP) / 14)
        : 0;
    const shake2 =
      frame >= V56_CUES.S1_SECOND_TRIP && frame < V56_CUES.S1_SECOND_TRIP + 14
        ? Math.sin(frame * 5.0) * 0.1 * (1 - (frame - V56_CUES.S1_SECOND_TRIP) / 14)
        : 0;

    camPos = [
      lerp(lerp(1.5, 0.85, t1), lerp(-0.3, 0.45, t3), t2) + shake1 + shake2,
      lerp(lerp(2.65, 2.35, t1), lerp(2.15, 2.45, t3), t2) + (shake1 + shake2) * 0.35,
      lerp(lerp(10.0, 8.85, t1), lerp(8.3, 9.75, t3), t2),
    ];
    lookAt = [0.0, lerp(1.98, 2.05, t3), 0.0];
    fov = lerp(49, 47, t2) + t3 * 2;
  } else if (frame < V56_SCENES.S3_BLONDEL.start) {
    // Scene 2: Mundur sedikit ke tampak samping bersih agar transformasi melandai 32.4° & garis dimensi terbaca jelas
    const t = ease(frame, V56_SCENES.S2_IDEAL.start, V56_CUES.S2_MORPH_END + 24);
    const tDim = ease(frame, V56_CUES.S2_RISER_DIM, V56_CUES.S2_TREAD_DIM + 24);
    camPos = [
      lerp(0.45, 0.3, t),
      lerp(2.45, 2.1, tDim),
      lerp(9.75, 10.65, t),
    ];
    lookAt = [0.0, lerp(2.05, 1.85, t), 0.0];
    fov = 49;
  } else if (frame < V56_SCENES.S4_CLOSING.start) {
    // Scene 3: Posisikan tangga di bagian tengah-bawah agar Kartu Rumus Blondel di atas super lega
    const t = ease(frame, V56_SCENES.S3_BLONDEL.start, V56_CUES.S3_UNIFORM_SWEEP + 40);
    camPos = [lerp(0.3, -0.35, t), lerp(2.1, 2.25, t), lerp(10.65, 10.85, t)];
    lookAt = [0.0, lerp(1.85, 2.02, t), 0.0];
    fov = 50;
  } else {
    // Scene 4: Orbit elegan memperlihatkan tangga beton-kayu modern & railing minimalis
    const t = interpolate(frame, [V56_SCENES.S4_CLOSING.start, VIDEO56_TOTAL_FRAMES], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.quad),
    });
    const angle = lerp(-0.42, 0.56, t);
    const radius = lerp(10.9, 9.8, t);
    camPos = [Math.sin(angle) * radius, lerp(2.85, 2.55, t), Math.cos(angle) * radius];
    lookAt = [0.0, 1.75, 0.0];
    fov = 49;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: V56_COLORS.skyMid }}>
      {/* VO Utama (Volume 1.0) */}
      <Audio src={staticFile(AUDIO_SRC)} volume={1.0} />

      {/* BGM Pulse Halus (0.09, fade out 14 frame terakhir) */}
      <Audio
        src={staticFile('audio/sfx_v2/bgm_pulse.mp3')}
        loop
        volume={(f) => {
          const endFade = interpolate(f, [VIDEO56_TOTAL_FRAMES - 14, VIDEO56_TOTAL_FRAMES], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return 0.09 * endFade;
        }}
      />

      {/* Scene 1 SFX */}
      <Sequence from={V56_CUES.S1_FIRST_IMPACT_SFX} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.48} />
      </Sequence>
      <Sequence from={V56_CUES.S1_BOOM_SFX} durationInFrames={18}>
        <Audio src={staticFile('audio/sfx_v2/vine_boom.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V56_CUES.S1_SECOND_IMPACT_SFX} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.44} />
      </Sequence>

      {/* Scene 2 SFX */}
      <Sequence from={V56_CUES.S2_WHOOSH_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V56_CUES.S2_ANGLE_POP_SFX} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V56_CUES.S2_RISER_POP_SFX} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>
      <Sequence from={V56_CUES.S2_TREAD_POP_SFX} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>

      {/* Scene 3 SFX */}
      <Sequence from={V56_CUES.S3_WHOOSH_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V56_CUES.S3_RESULT_POP_SFX} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.45} />
      </Sequence>

      {/* Scene 4 SFX */}
      <Sequence from={V56_CUES.S4_WHOOSH_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.36} />
      </Sequence>
      <Sequence from={V56_CUES.S4_CTA_POP_SFX} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>

      {/* Kanvas 3D Studio Terang-Modern Bersih (9:16) */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [1.5, 2.65, 10.0], fov: 49, near: 0.1, far: 250 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[V56_COLORS.skyMid]} />
        <fog attach="fog" args={[V56_COLORS.fog, 24, 72]} />

        {/* Latar studio terang gradien */}
        <mesh position={[0, 4.5, -26]}>
          <planeGeometry args={[86, 86]} />
          <meshBasicMaterial map={skyTex} />
        </mesh>

        {/* 3-Point Lighting + Bayangan Lembut */}
        <hemisphereLight args={['#FFFFFF', '#94A3B8', 1.32]} />
        <directionalLight
          position={[-6, 15, 11]}
          intensity={1.76}
          color="#FFFFFF"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={1}
          shadow-camera-far={50}
          shadow-camera-left={-10}
          shadow-camera-right={10}
          shadow-camera-top={10}
          shadow-camera-bottom={-10}
          shadow-bias={-0.0005}
        />
        <directionalLight position={[10, 8, -5]} intensity={0.82} color="#E0F2FE" />
        <directionalLight position={[0, 9, -9]} intensity={0.56} color="#FEF3C7" />

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />
        <BlondelStairHero3D frame={frame} />
      </ThreeCanvas>

      {/* Scene 1 Badges */}
      <FloatingBadge
        label="CURAM >45° • BIKIN KESANDUNG!"
        tone="danger"
        startFrame={V56_CUES.S1_FIRST_TRIP}
        endFrame={V56_CUES.S1_BUMP_FOCUS - 4}
        y={214}
        fontSize={34}
        pulse
      />
      <FloatingBadge
        label="SELISIH +1 CM = RAWAN TERSANDUNG ⚠️"
        tone="danger"
        startFrame={V56_CUES.S1_BUMP_FOCUS}
        endFrame={V56_CUES.S1_STEEP_FOCUS - 4}
        y={214}
        fontSize={32}
        pulse
      />
      <FloatingBadge
        label="SUDUT >45° • BEBAN LUTUT MELONJAK!"
        tone="danger"
        startFrame={V56_CUES.S1_STEEP_FOCUS}
        endFrame={V56_SCENES.S2_IDEAL.start}
        y={214}
        fontSize={32}
        pulse
      />

      {/* Scene 2 Badges + Dual Dimension Badges */}
      <FloatingBadge
        label="SUDUT IDEAL: 30°–35° ✅"
        tone="ok"
        startFrame={V56_CUES.S2_ANGLE_BADGE}
        endFrame={V56_SCENES.S3_BLONDEL.start}
        y={212}
        fontSize={36}
      />
      <DualDimensionBadges
        riserStart={V56_CUES.S2_RISER_DIM}
        treadStart={V56_CUES.S2_TREAD_DIM}
        endFrame={V56_SCENES.S3_BLONDEL.start}
        y={316}
      />

      {/* Scene 3: Kartu Infografis Rumus Blondel */}
      <BlondelFormulaCard
        startFrame={V56_CUES.S3_CARD_IN}
        highlightFrame={V56_CUES.S3_FORMULA_HIGHLIGHT}
        resultFrame={V56_CUES.S3_RESULT_POP}
        uniformFrame={V56_CUES.S3_UNIFORM_SWEEP}
        endFrame={V56_SCENES.S4_CLOSING.start}
      />

      {/* Scene 4: Badge Ringkas + CTA Bersih */}
      <FloatingBadge
        label="SUDUT 30–35° · SERAGAM"
        tone="ok"
        startFrame={V56_CUES.S4_BADGE_IN}
        endFrame={VIDEO56_TOTAL_FRAMES}
        y={202}
        fontSize={36}
      />
      <CleanCtaPill startFrame={V56_CUES.S4_CTA_POP} />

      {/* Subtitle Karaoke V2 (TANPA Kotak Hitam) */}
      <KaraokeSubtitleV2 subtitles={SUBTITLES} />
    </AbsoluteFill>
  );
};

export const VIDEO56_FPS_EXPORT = VIDEO56_FPS;
