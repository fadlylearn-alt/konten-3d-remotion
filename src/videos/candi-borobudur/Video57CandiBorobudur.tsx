import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_57.subtitles';
import {
  BorobudurDiorama,
  ExplodedJointAssembly,
  JaladwaraDrainageCutaway,
  SeismicDampingSimulation,
  StudioFloor,
} from './BorobudurModels3D';
import {
  CleanCtaPill,
  DualCompareBadges,
  FloatingBadge,
  JointLegendPill,
  KaraokeSubtitleV2,
} from './OverlayUI';
import { getSkyTexture, V57_COLORS } from './textures';
import { V57_CUES, V57_SCENES, VIDEO57_FPS, VIDEO57_TOTAL_FRAMES } from './timeline';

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

export const Video57CandiBorobudur: React.FC = () => {
  const frame = useCurrentFrame();
  const skyTex = getSkyTexture();

  /* ---------------- Koreografi Kamera 5 Segmen (9:16) ---------------- */
  let camPos: Vec3 = [5.8, 4.9, 9.2];
  let lookAt: Vec3 = [0.0, 1.35, 0.0];
  let fov = 46;

  if (frame < V57_SCENES.S2_JOINTS.start) {
    // Scene 1: Diorama Borobudur utuh + push-in elegan menuju teras batu
    const tOrbit = ease(frame, 0, V57_SCENES.S2_JOINTS.start);
    const tPush = ease(frame, V57_CUES.S1_MILLION_BADGE_IN, V57_SCENES.S2_JOINTS.start);
    const angle = lerp(0.56, 0.96, tOrbit);
    const radius = lerp(10.8, 7.6, tPush);
    const shake =
      frame >= V57_CUES.S1_QUAKE_START && frame <= V57_CUES.S1_QUAKE_END
        ? Math.sin(frame * 3.8) * 0.09
        : 0;

    camPos = [
      Math.sin(angle) * radius + shake,
      lerp(5.1, 3.6, tPush) + shake * 0.4,
      Math.cos(angle) * radius,
    ];
    lookAt = [0.0, lerp(1.38, 1.12, tPush), 0.0];
    fov = lerp(47, 45, tPush);
  } else if (frame < V57_SCENES.S3_QUAKE.start) {
    // Scene 2: Zoom ke 4 balok andesit exploded view (ekor burung & purus-lubang)
    const tIn = ease(frame, V57_SCENES.S2_JOINTS.start, V57_CUES.S2_DOVETAIL_FOCUS + 12);
    const tMortise = ease(frame, V57_CUES.S2_MORTISE_FOCUS, V57_CUES.S2_LOCK_TENON_END);
    const angle = lerp(-0.34, 0.30, tMortise);
    const radius = lerp(7.2, 6.2, tIn);
    camPos = [
      Math.sin(angle) * radius,
      lerp(3.95, 3.35, tIn),
      Math.cos(angle) * radius,
    ];
    lookAt = [0.0, 1.48, 0.0];
    fov = 46;
  } else if (frame < V57_SCENES.S4_DRAINAGE.start) {
    // Scene 3: Simulasi redam gempa -> mundur sedikit saat beton pembanding masuk
    const tSplit = ease(frame, V57_CUES.S3_COMPARE_IN - 6, V57_CUES.S3_COMPARE_IN + 30);
    const shake =
      frame >= V57_CUES.S3_WAVE_START && frame < V57_CUES.S3_CRACK_START + 25
        ? Math.sin(frame * 4.4) * 0.075
        : 0;
    camPos = [
      lerp(0.65, 0.25, tSplit) + shake,
      lerp(2.75, 2.95, tSplit) + shake * 0.3,
      lerp(7.2, 8.6, tSplit),
    ];
    lookAt = [0.0, 1.48, 0.0];
    fov = 47;
  } else if (frame < V57_SCENES.S5_CLOSING.start) {
    // Scene 4: X-Ray Drainase Jaladwara (sudut depan-samping agar potongan & semburan parabola jelas)
    const t = ease(frame, V57_SCENES.S4_DRAINAGE.start, V57_SCENES.S5_CLOSING.start);
    const angle = lerp(-0.18, 0.24, t);
    const radius = lerp(8.4, 7.6, t);
    camPos = [
      Math.sin(angle) * radius + 0.15,
      lerp(3.15, 2.95, t),
      Math.cos(angle) * radius,
    ];
    lookAt = [0.1, 1.75, 0.2];
    fov = 48;
  } else {
    // Scene 5: Orbit elegan mengelilingi kembali diorama Candi Borobudur utuh
    const t = interpolate(frame, [V57_SCENES.S5_CLOSING.start, VIDEO57_TOTAL_FRAMES], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.quad),
    });
    const angle = lerp(-0.62, 0.68, t);
    const radius = lerp(10.8, 9.8, t);
    camPos = [Math.sin(angle) * radius, lerp(4.85, 4.35, t), Math.cos(angle) * radius];
    lookAt = [0.0, 1.38, 0.0];
    fov = 46;
  }

  const isBorobudurHero = frame < V57_SCENES.S2_JOINTS.start || frame >= V57_SCENES.S5_CLOSING.start;
  const isJoints = frame >= V57_SCENES.S2_JOINTS.start && frame < V57_SCENES.S3_QUAKE.start;
  const isQuake = frame >= V57_SCENES.S3_QUAKE.start && frame < V57_SCENES.S4_DRAINAGE.start;
  const isDrainage = frame >= V57_SCENES.S4_DRAINAGE.start && frame < V57_SCENES.S5_CLOSING.start;

  return (
    <AbsoluteFill style={{ backgroundColor: V57_COLORS.skyMid }}>
      {/* VO Utama (Volume 1.0) */}
      <Audio src={staticFile(AUDIO_SRC)} volume={1.0} />

      {/* BGM Pulse Halus (0.09, fade out 14 frame terakhir) */}
      <Audio
        src={staticFile('audio/sfx_v2/bgm_pulse.mp3')}
        loop
        volume={(f) => {
          const endFade = interpolate(f, [VIDEO57_TOTAL_FRAMES - 14, VIDEO57_TOTAL_FRAMES], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return 0.09 * endFade;
        }}
      />

      {/* Scene 1 SFX */}
      <Sequence from={V57_CUES.S1_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V57_CUES.S1_NO_CEMENT_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V57_CUES.S1_MILLION_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>

      {/* Scene 2 SFX */}
      <Sequence from={V57_CUES.S2_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.4} />
      </Sequence>
      <Sequence from={V57_CUES.S2_DOVETAIL_POP_SFX} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V57_CUES.S2_MORTISE_POP_SFX} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V57_CUES.S2_LOCK_DOVETAIL_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.48} />
      </Sequence>
      <Sequence from={V57_CUES.S2_LOCK_TENON_SFX} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.42} />
      </Sequence>

      {/* Scene 3 SFX */}
      <Sequence from={V57_CUES.S3_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.4} />
      </Sequence>
      <Sequence from={V57_CUES.S3_BOOM_SFX} durationInFrames={18}>
        <Audio src={staticFile('audio/sfx_v2/vine_boom.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V57_CUES.S3_CRACK_SFX} durationInFrames={18}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.48} />
      </Sequence>

      {/* Scene 4 SFX */}
      <Sequence from={V57_CUES.S4_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.4} />
      </Sequence>
      <Sequence from={V57_CUES.S4_JALADWARA_POP_SFX} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V57_CUES.S4_SPOUT_WATER_SFX} durationInFrames={22}>
        <Audio src={staticFile('audio/sfx_v2/water_drip.mp3')} volume={0.44} />
      </Sequence>
      <Sequence from={V57_CUES.S4_DRY_CORE_POP_SFX} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>

      {/* Scene 5 SFX */}
      <Sequence from={V57_CUES.S5_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.36} />
      </Sequence>
      <Sequence from={V57_CUES.S5_CTA_POP_SFX} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>

      {/* Kanvas 3D Studio Terang-Modern Bersih (9:16) */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [5.8, 4.9, 9.2], fov: 46, near: 0.1, far: 250 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[V57_COLORS.skyMid]} />
        <fog attach="fog" args={[V57_COLORS.fog, 24, 72]} />

        {/* Latar studio terang gradien */}
        <mesh position={[0, 4.5, -26]}>
          <planeGeometry args={[90, 90]} />
          <meshBasicMaterial map={skyTex} />
        </mesh>

        {/* 3-Point Lighting + Bayangan Lembut */}
        <hemisphereLight args={['#FFFFFF', '#94A3B8', 1.35]} />
        <directionalLight
          position={[-7, 16, 12]}
          intensity={1.78}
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
        <directionalLight position={[10, 9, -6]} intensity={0.85} color="#E0F2FE" />
        <directionalLight position={[0, 9, -10]} intensity={0.58} color="#FEF3C7" />

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />
        <StudioFloor />

        {isBorobudurHero && (
          <BorobudurDiorama frame={frame} showRainAndQuake={frame < V57_SCENES.S2_JOINTS.start} />
        )}
        {isJoints && <ExplodedJointAssembly frame={frame} />}
        {isQuake && <SeismicDampingSimulation frame={frame} />}
        {isDrainage && <JaladwaraDrainageCutaway frame={frame} />}
      </ThreeCanvas>

      {/* Scene 1 Floating Badges */}
      <FloatingBadge
        label="1.200+ TAHUN · 0% SEMEN"
        tone="amber"
        startFrame={V57_CUES.S1_HERO_BADGE_IN}
        endFrame={V57_CUES.S1_MILLION_BADGE_IN - 4}
        y={216}
        fontSize={36}
        pulse
      />
      <FloatingBadge
        label="±2 JUTA BALOK ANDESIT"
        tone="slate"
        startFrame={V57_CUES.S1_MILLION_BADGE_IN}
        endFrame={V57_SCENES.S2_JOINTS.start}
        y={216}
        fontSize={35}
      />

      {/* Scene 2 Floating Badges */}
      <FloatingBadge
        label="TEKNIK DINASTI SYAILENDRA"
        tone="slate"
        startFrame={V57_CUES.S2_SYAILENDRA_BADGE}
        endFrame={V57_CUES.S2_LOCKED_BADGE - 4}
        y={216}
        fontSize={34}
      />
      <JointLegendPill
        dovetailStart={V57_CUES.S2_DOVETAIL_FOCUS}
        mortiseStart={V57_CUES.S2_MORTISE_FOCUS}
        endFrame={V57_SCENES.S3_QUAKE.start}
        y={312}
      />
      <FloatingBadge
        label="TERKUNCI RAPAT · PUZZLE 3D ✅"
        tone="ok"
        startFrame={V57_CUES.S2_LOCKED_BADGE}
        endFrame={V57_SCENES.S3_QUAKE.start}
        y={216}
        fontSize={34}
      />

      {/* Scene 3 Floating Badges */}
      <FloatingBadge
        label="REDAM GETARAN · GERAK MIKRO"
        tone="ok"
        startFrame={V57_CUES.S3_DAMP_BADGE_IN}
        endFrame={V57_CUES.S3_COMPARE_IN - 4}
        y={216}
        fontSize={34}
        pulse
      />
      <DualCompareBadges
        startFrame={V57_CUES.S3_COMPARE_IN}
        endFrame={V57_SCENES.S4_DRAINAGE.start}
        y={216}
      />

      {/* Scene 4 Floating Badges */}
      <FloatingBadge
        label="X-RAY DRAINASE TERSEMBUNYI"
        tone="info"
        startFrame={V57_CUES.S4_XRAY_BADGE_IN}
        endFrame={V57_CUES.S4_JALADWARA_BADGE_IN - 4}
        y={216}
        fontSize={34}
      />
      <FloatingBadge
        label="PANCURAN BATU JALADWARA 💧"
        tone="info"
        startFrame={V57_CUES.S4_JALADWARA_BADGE_IN}
        endFrame={V57_CUES.S4_DRY_CORE_BADGE_IN - 4}
        y={216}
        fontSize={34}
        pulse
      />
      <FloatingBadge
        label="INTI TANAH KERING & STABIL ✅"
        tone="ok"
        startFrame={V57_CUES.S4_DRY_CORE_BADGE_IN}
        endFrame={V57_SCENES.S5_CLOSING.start}
        y={216}
        fontSize={33}
      />

      {/* Scene 5 Closing Orbit */}
      <FloatingBadge
        label="1.200+ TAHUN · 0% SEMEN ✅"
        tone="ok"
        startFrame={V57_CUES.S5_BADGE_IN}
        endFrame={VIDEO57_TOTAL_FRAMES}
        y={202}
        fontSize={36}
      />
      <CleanCtaPill startFrame={V57_CUES.S5_CTA_POP} />

      {/* Subtitle Karaoke V2 (TANPA Kotak Hitam) */}
      <KaraokeSubtitleV2 subtitles={SUBTITLES} />
    </AbsoluteFill>
  );
};

export const VIDEO57_FPS_EXPORT = VIDEO57_FPS;
