import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_58.subtitles';
import { StudioFloor, TacomaBridgeDiorama, WindTunnelCrossSection } from './TacomaModels3D';
import {
  CleanCtaPill,
  CrossSectionTag,
  FloatingBadge,
  KaraokeSubtitleV2,
  WindCompareBadges,
} from './OverlayUI';
import { getSkyTexture, V58_COLORS } from './textures';
import { V58_CUES, V58_SCENES, VIDEO58_FPS, VIDEO58_TOTAL_FRAMES } from './timeline';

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

export const Video58TacomaNarrows: React.FC = () => {
  const frame = useCurrentFrame();
  const skyTex = getSkyTexture();

  /* ---------------- Koreografi Kamera 5 Segmen (9:16) ---------------- */
  let camPos: Vec3 = [7.4, 4.4, 11.4];
  let lookAt: Vec3 = [0.0, 1.85, 0.0];
  let fov = 46;

  if (frame < V58_SCENES.S2_CROSS_SECTION.start) {
    // Scene 1: Diorama Jembatan Gantung Tacoma Narrows 1940
    const tOrbit = ease(frame, 0, V58_SCENES.S2_CROSS_SECTION.start);
    const tPush = ease(frame, V58_CUES.S1_TWIST_START, V58_CUES.S1_NO_STORM_BADGE_IN);
    const angle = lerp(0.48, -0.36, tOrbit);
    const radius = lerp(13.8, 10.6, tPush);
    camPos = [
      Math.sin(angle) * radius,
      lerp(4.6, 3.65, tPush),
      Math.cos(angle) * radius,
    ];
    lookAt = [0.0, lerp(1.78, 1.68, tPush), 0.0];
    fov = lerp(47, 45, tPush);
  } else if (frame < V58_SCENES.S3_COLLAPSE.start) {
    // Scene 2: Penampang H-Girder di dalam Terowongan Angin
    const tIn = ease(frame, V58_SCENES.S2_CROSS_SECTION.start, V58_CUES.S2_WIND_HIT_START);
    const tPull = ease(frame, V58_CUES.S2_WIND_HIT_START, V58_SCENES.S3_COLLAPSE.start);
    const angle = lerp(0.28, -0.06, tIn) + lerp(0, 0.08, tPull);
    const radius = lerp(7.8, 8.8, tPull);
    const flutterShake =
      frame >= V58_CUES.S2_FLUTTER_START
        ? Math.sin(frame * 2.1) * 0.045
        : 0;
    camPos = [
      Math.sin(angle) * radius + flutterShake,
      lerp(2.75, 2.55, tPull) + flutterShake * 0.5,
      Math.cos(angle) * radius,
    ];
    lookAt = [0.15, 2.0, 0.0];
    fov = 48;
  } else if (frame < V58_SCENES.S4_MODERN_TUNNEL.start) {
    // Scene 3: Klimaks Puntiran & Putusnya Kabel + Ambruknya Dek Tengah
    const t = ease(frame, V58_SCENES.S3_COLLAPSE.start, V58_SCENES.S4_MODERN_TUNNEL.start);
    const impactShake =
      frame >= V58_CUES.S3_SNAP_START && frame <= V58_CUES.S3_SPLASH_FRAME + 18
        ? Math.sin(frame * 4.5) * 0.14 * (1 - ease(frame, V58_CUES.S3_SPLASH_FRAME, V58_CUES.S3_SPLASH_FRAME + 20))
        : 0;
    const angle = lerp(0.58, 0.22, t);
    const radius = lerp(8.4, 9.6, t);
    camPos = [
      Math.sin(angle) * radius + impactShake,
      lerp(3.25, 2.75, t) + impactShake * 0.6,
      Math.cos(angle) * radius,
    ];
    lookAt = [0.0, lerp(1.85, 1.38, ease(frame, V58_CUES.S3_DROP_START, V58_CUES.S3_SPLASH_FRAME)), 0.0];
    fov = 47;
  } else if (frame < V58_SCENES.S5_CLOSING.start) {
    // Scene 4: Solusi Modern Aerodynamic Box & Truss Hollow Deck di Wind Tunnel
    const t = ease(frame, V58_SCENES.S4_MODERN_TUNNEL.start, V58_SCENES.S5_CLOSING.start);
    const angle = lerp(0.42, -0.18, t);
    const radius = lerp(9.0, 8.2, t);
    camPos = [
      Math.sin(angle) * radius,
      lerp(3.0, 2.6, t),
      Math.cos(angle) * radius,
    ];
    lookAt = [0.0, 1.92, -0.1];
    fov = 48;
  } else {
    // Scene 5: Orbit Elegan Jembatan Modern Stabil
    const t = interpolate(frame, [V58_SCENES.S5_CLOSING.start, VIDEO58_TOTAL_FRAMES], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.quad),
    });
    const angle = lerp(-0.56, 0.56, t);
    const radius = lerp(13.2, 11.4, t);
    camPos = [Math.sin(angle) * radius, lerp(4.5, 3.85, t), Math.cos(angle) * radius];
    lookAt = [0.0, 1.78, 0.0];
    fov = 46;
  }

  const showBridgeDiorama =
    frame < V58_SCENES.S2_CROSS_SECTION.start ||
    (frame >= V58_SCENES.S3_COLLAPSE.start && frame < V58_SCENES.S4_MODERN_TUNNEL.start) ||
    frame >= V58_SCENES.S5_CLOSING.start;

  const bridgeMode: 'hook' | 'collapse' | 'modern' =
    frame < V58_SCENES.S2_CROSS_SECTION.start
      ? 'hook'
      : frame < V58_SCENES.S4_MODERN_TUNNEL.start
        ? 'collapse'
        : 'modern';

  const tunnelMode: 'h-girder' | 'modern' = frame < V58_SCENES.S3_COLLAPSE.start ? 'h-girder' : 'modern';

  return (
    <AbsoluteFill style={{ backgroundColor: V58_COLORS.skyMid }}>
      {/* VO Utama (Volume 1.0) */}
      <Audio src={staticFile(AUDIO_SRC)} volume={1.0} />

      {/* BGM Pulse Halus (0.09, fade out 14 frame terakhir) */}
      <Audio
        src={staticFile('audio/sfx_v2/bgm_pulse.mp3')}
        loop
        volume={(f) => {
          const endFade = interpolate(f, [VIDEO58_TOTAL_FRAMES - 14, VIDEO58_TOTAL_FRAMES], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return 0.09 * endFade;
        }}
      />

      {/* Scene 1 SFX */}
      <Sequence from={V58_CUES.S1_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V58_CUES.S1_RUBBER_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.4} />
      </Sequence>
      <Sequence from={V58_CUES.S1_WIND_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>

      {/* Scene 2 SFX */}
      <Sequence from={V58_CUES.S2_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V58_CUES.S2_PLATE_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>
      <Sequence from={V58_CUES.S2_BOOM_SFX} durationInFrames={18}>
        <Audio src={staticFile('audio/sfx_v2/vine_boom.mp3')} volume={0.36} />
      </Sequence>

      {/* Scene 3 SFX (Klimaks Putus Kabel + Dek Jatuh ke Air) */}
      <Sequence from={V58_CUES.S3_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V58_CUES.S3_CRACK_SFX_1} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.5} />
      </Sequence>
      <Sequence from={V58_CUES.S3_CRACK_SFX_2} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.45} />
      </Sequence>
      <Sequence from={V58_CUES.S3_IMPACT_SFX} durationInFrames={22}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.56} />
      </Sequence>

      {/* Scene 4 SFX */}
      <Sequence from={V58_CUES.S4_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V58_CUES.S4_TRUSS_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>

      {/* Scene 5 SFX */}
      <Sequence from={V58_CUES.S5_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.36} />
      </Sequence>
      <Sequence from={V58_CUES.S5_CTA_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>

      {/* Kanvas 3D Studio Terang-Modern Bersih (9:16) */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [7.4, 4.4, 11.4], fov: 46, near: 0.1, far: 250 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[V58_COLORS.skyMid]} />
        <fog attach="fog" args={[V58_COLORS.fog, 28, 84]} />

        {/* Latar studio terang gradien */}
        <mesh position={[0, 5.2, -32]}>
          <planeGeometry args={[108, 108]} />
          <meshBasicMaterial map={skyTex} />
        </mesh>

        {/* 3-Point Lighting + Bayangan Lembut */}
        <hemisphereLight args={['#FFFFFF', '#94A3B8', 1.38]} />
        <directionalLight
          position={[-8, 17, 13]}
          intensity={1.76}
          color="#FFFFFF"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={1}
          shadow-camera-far={55}
          shadow-camera-left={-12}
          shadow-camera-right={12}
          shadow-camera-top={12}
          shadow-camera-bottom={-12}
          shadow-bias={-0.0005}
        />
        <directionalLight position={[11, 10, -7]} intensity={0.86} color="#E0F2FE" />
        <directionalLight position={[0, 9, -12]} intensity={0.56} color="#FEF3C7" />

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />
        <StudioFloor />

        {showBridgeDiorama ? (
          <TacomaBridgeDiorama frame={frame} mode={bridgeMode} />
        ) : (
          <WindTunnelCrossSection frame={frame} mode={tunnelMode} />
        )}
      </ThreeCanvas>

      {/* Scene 1 Floating Badges */}
      <FloatingBadge
        label="TACOMA NARROWS · 1940"
        tone="amber"
        startFrame={V58_CUES.S1_HERO_BADGE_IN}
        endFrame={V58_CUES.S1_RUBBER_BADGE_IN - 4}
        y={216}
        fontSize={36}
        pulse
      />
      <FloatingBadge
        label="MELINTIR SEPERTI PITA KARET"
        tone="danger"
        startFrame={V58_CUES.S1_RUBBER_BADGE_IN}
        endFrame={V58_CUES.S1_NO_STORM_BADGE_IN - 4}
        y={216}
        fontSize={33}
        pulse
      />
      <FloatingBadge
        label="TANPA BADAI TOPAN!"
        tone="info"
        startFrame={V58_CUES.S1_NO_STORM_BADGE_IN}
        endFrame={V58_CUES.S1_WIND_COMPARE_IN - 4}
        y={216}
        fontSize={35}
      />
      <WindCompareBadges
        startFrame={V58_CUES.S1_WIND_COMPARE_IN}
        endFrame={V58_SCENES.S2_CROSS_SECTION.start}
        y={216}
      />

      {/* Scene 2 Floating Badges (Wind Tunnel H-Girder) */}
      <FloatingBadge
        label="KESALAHAN DESAIN PENAMPANG"
        tone="slate"
        startFrame={V58_CUES.S2_DESIGN_BADGE_IN}
        endFrame={V58_CUES.S2_PLATE_HIGHLIGHT - 4}
        y={216}
        fontSize={33}
      />
      <CrossSectionTag
        label="SOLID PLATE GIRDER (PROFIL H)"
        sublabel="Dinding Pelat Baja Tertutup — Angin Tertahan"
        tone="danger"
        startFrame={V58_CUES.S2_PLATE_HIGHLIGHT}
        endFrame={V58_CUES.S2_FLUTTER_BADGE_IN - 4}
        y={216}
      />
      <FloatingBadge
        label="AEROELASTIC FLUTTER ⚠️"
        tone="danger"
        startFrame={V58_CUES.S2_FLUTTER_BADGE_IN}
        endFrame={V58_SCENES.S3_COLLAPSE.start}
        y={216}
        fontSize={34}
        pulse
      />

      {/* Scene 3 Floating Badges (Collapse Climax) */}
      <FloatingBadge
        label="TERPUNTIR & KABEL PUTUS!"
        tone="danger"
        startFrame={V58_CUES.S3_BADGE_IN}
        endFrame={V58_SCENES.S4_MODERN_TUNNEL.start}
        y={216}
        fontSize={35}
        pulse
      />

      {/* Scene 4 Floating Badges (Modern Wind Tunnel Solution) */}
      <FloatingBadge
        label="WAJIB UJI TEROWONGAN ANGIN"
        tone="info"
        startFrame={V58_CUES.S4_BADGE_IN}
        endFrame={V58_CUES.S4_TRUSS_BADGE_IN - 4}
        y={216}
        fontSize={33}
      />
      <CrossSectionTag
        label="TRUSS / AERODYNAMIC DECK ✅"
        sublabel="Aliran Angin Meluncur Mulus Tanpa Pusaran"
        tone="ok"
        startFrame={V58_CUES.S4_TRUSS_BADGE_IN}
        endFrame={V58_SCENES.S5_CLOSING.start}
        y={216}
      />

      {/* Scene 5 Closing Orbit */}
      <FloatingBadge
        label="DESAIN AERODINAMIS · STABIL ✅"
        tone="ok"
        startFrame={V58_CUES.S5_BADGE_IN}
        endFrame={VIDEO58_TOTAL_FRAMES}
        y={202}
        fontSize={34}
      />
      <CleanCtaPill startFrame={V58_CUES.S5_CTA_POP} />

      {/* Subtitle Karaoke V2 (TANPA Kotak Hitam) */}
      <KaraokeSubtitleV2 subtitles={SUBTITLES} />
    </AbsoluteFill>
  );
};

export const VIDEO58_FPS_EXPORT = VIDEO58_FPS;
