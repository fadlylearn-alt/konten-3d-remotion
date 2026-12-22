import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_52.subtitles';
import {
  S1HookMartabak3D,
  S2MemeThickJoint3D,
  S3XrayPoresSuction3D,
  S4CrumbleDetach3D,
  S5AssemblyMortar3D,
  S6OrbitCompare3D,
} from './HebelModels3D';
import {
  CleanCtaPill,
  DualCompareLabels,
  FloatingBadge,
  KaraokeSubtitleV2,
  MemeKueLapisOverlay,
  MemeTebalKuatOverlay,
} from './OverlayUI';
import { getSkyTexture, V52_COLORS } from './textures';
import { V52_CUES, V52_SCENES, VIDEO52_FPS, VIDEO52_TOTAL_FRAMES } from './timeline';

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

export const Video52HebelRasaMartabak: React.FC = () => {
  const frame = useCurrentFrame();
  const skyTex = getSkyTexture();

  const inS1 = frame < V52_SCENES.S2_MEME_THICK.start;
  const inS2 = frame >= V52_SCENES.S2_MEME_THICK.start && frame < V52_SCENES.S3_XRAY_PORES.start;
  const inS3 = frame >= V52_SCENES.S3_XRAY_PORES.start && frame < V52_SCENES.S4_CRUMBLE_DETACH.start;
  const inS4 = frame >= V52_SCENES.S4_CRUMBLE_DETACH.start && frame < V52_SCENES.S5_ASSEMBLY_MORTAR.start;
  const inS5 = frame >= V52_SCENES.S5_ASSEMBLY_MORTAR.start && frame < V52_SCENES.S6_ORBIT_COMPARE.start;
  const inS6 = frame >= V52_SCENES.S6_ORBIT_COMPARE.start;

  const isMemeFreeze = frame >= V52_CUES.S2_MEME_SNAP && frame < V52_CUES.S2_FREEZE_END;

  /* ----------------- 6 Variasi Angle Kamera Kontras & Smooth ----------------- */
  let camPos: Vec3 = [6.0, 4.4, 9.6];
  let lookAt: Vec3 = [0.0, 1.9, 0.0];
  let fov = 45;

  if (inS1) {
    // Scene 1: Isometrik 3/4 dinding hebel "martabak" + impact shake saat retak seribu
    const t = ease(frame, 0, V52_SCENES.S2_MEME_THICK.start);
    const crackShake =
      frame >= V52_CUES.S1_CRACK_SFX && frame < V52_CUES.S1_CRACK_SFX + 16
        ? Math.sin(frame * 4.7) * 0.11 * (1 - (frame - V52_CUES.S1_CRACK_SFX) / 16)
        : 0;
    camPos = [lerp(6.0, 4.2, t) + crackShake, lerp(4.5, 3.1, t) + crackShake * 0.5, lerp(10.0, 8.6, t)];
    lookAt = [0.0, lerp(2.0, 1.85, t), 0.0];
    fov = lerp(46, 42, t);
  } else if (inS2) {
    // Scene 2: Push ke sambungan tebal -> SNAP ZOOM-IN DRAMATIS + screen shake ~1.4s saat Meme #1
    if (frame < V52_CUES.S2_MEME_SNAP) {
      const t = ease(frame, V52_SCENES.S2_MEME_THICK.start, V52_CUES.S2_MEME_SNAP);
      camPos = [lerp(4.4, 2.2, t), lerp(3.4, 2.4, t), lerp(8.8, 7.2, t)];
      lookAt = [0.0, lerp(1.9, 1.48, t), 0.0];
      fov = 43;
    } else {
      const snapT = interpolate(frame, [V52_CUES.S2_MEME_SNAP, V52_CUES.S2_MEME_SNAP + 4], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      });
      const shakeDecay = Math.max(0, 1 - (frame - V52_CUES.S2_MEME_SNAP) / 26);
      const sx = Math.sin(frame * 4.6) * 0.1 * shakeDecay;
      const sy = Math.cos(frame * 5.0) * 0.07 * shakeDecay;
      camPos = [lerp(2.2, 0.75, snapT) + sx, lerp(2.4, 1.55, snapT) + sy, lerp(7.2, 4.6, snapT)];
      lookAt = [0.0, 1.38, 0.6];
      fov = lerp(43, 36, snapT);
    }
  } else if (inS3) {
    // Scene 3: Macro X-Ray Cross-Section lurus sejajar pori hebel menyedot air
    const t = ease(frame, V52_SCENES.S3_XRAY_PORES.start, V52_SCENES.S4_CRUMBLE_DETACH.start);
    camPos = [lerp(-1.2, 1.2, t), lerp(2.15, 2.08, t), lerp(8.0, 7.0, t)];
    lookAt = [0.0, 2.08, 0.0];
    fov = 40;
  } else if (inS4) {
    // Scene 4: Side-Angle Close-Up dramatis saat semen jadi pasir & blok atas copot miring
    const t = ease(frame, V52_SCENES.S4_CRUMBLE_DETACH.start, V52_SCENES.S5_ASSEMBLY_MORTAR.start);
    const detachShake =
      frame >= V52_CUES.S4_CRACK_SFX && frame < V52_CUES.S4_CRACK_SFX + 14
        ? Math.sin(frame * 4.8) * 0.12 * (1 - (frame - V52_CUES.S4_CRACK_SFX) / 14)
        : 0;
    camPos = [lerp(-4.8, -3.2, t) + detachShake, lerp(2.6, 2.25, t) + detachShake * 0.5, lerp(7.4, 6.8, t)];
    lookAt = [lerp(0.0, 0.25, t), 1.95, 0.0];
    fov = 42;
  } else if (inS5) {
    // Scene 5: Clean 3/4 Isometric Assembly mortar 3 mm + sapuan roskam bergigi
    const t = ease(frame, V52_SCENES.S5_ASSEMBLY_MORTAR.start, V52_SCENES.S6_ORBIT_COMPARE.start);
    camPos = [lerp(-5.2, 4.9, t), lerp(4.4, 3.8, t), lerp(8.4, 8.1, t)];
    lookAt = [0.0, 1.55, 0.0];
    fov = 44;
  } else if (inS6) {
    // Scene 6: Dynamic Orbit + zoom-in lembut membandingkan 2 dinding berdampingan
    const t = interpolate(frame, [V52_SCENES.S6_ORBIT_COMPARE.start, VIDEO52_TOTAL_FRAMES], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.quad),
    });
    const angle = lerp(-0.32, 0.34, t);
    const radius = lerp(11.0, 9.2, t);
    camPos = [Math.sin(angle) * radius, lerp(3.4, 2.8, t), Math.cos(angle) * radius];
    lookAt = [0.0, 1.48, 0.0];
    fov = 44;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: V52_COLORS.skyMid }}>
      {/* VO Utama (Volume 1.0) */}
      <Audio src={staticFile(AUDIO_SRC)} volume={1.0} />

      {/* BGM Pulse Tipis (0.10, dip otomatis ke 0.02 saat Meme #1 Freeze-Frame) */}
      <Audio
        src={staticFile('audio/sfx_v2/bgm_pulse.mp3')}
        loop
        volume={(f) => {
          const memeDip = interpolate(
            f,
            [V52_CUES.S2_MEME_SNAP - 2, V52_CUES.S2_MEME_SNAP + 2, V52_CUES.S2_FREEZE_END - 4, V52_CUES.S2_FREEZE_END + 4],
            [0.10, 0.02, 0.02, 0.10],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          );
          const endFade = interpolate(f, [VIDEO52_TOTAL_FRAMES - 10, VIDEO52_TOTAL_FRAMES], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return memeDip * endFade;
        }}
      />

      {/* Scene 1 SFX: Impact frame 2 + Crack saat retak seribu */}
      <Sequence from={V52_CUES.S1_IMPACT} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.44} />
      </Sequence>
      <Sequence from={V52_CUES.S1_CRACK_SFX} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.46} />
      </Sequence>

      {/* Scene 2 SFX: Whoosh + Vine Boom saat Freeze-Frame Meme #1 */}
      <Sequence from={V52_SCENES.S2_MEME_THICK.start} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V52_CUES.S2_MEME_SNAP} durationInFrames={24}>
        <Audio src={staticFile('audio/sfx_v2/vine_boom.mp3')} volume={0.48} />
      </Sequence>

      {/* Scene 3 SFX: Whoosh + Pop saat label sedot air muncul */}
      <Sequence from={V52_SCENES.S3_XRAY_PORES.start} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V52_CUES.S3_LABEL_POP} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>

      {/* Scene 4 SFX: Whoosh + Impact rontok jadi pasir + Crack blok atas copot */}
      <Sequence from={V52_SCENES.S4_CRUMBLE_DETACH.start} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V52_CUES.S4_IMPACT} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.44} />
      </Sequence>
      <Sequence from={V52_CUES.S4_CRACK_SFX} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.46} />
      </Sequence>

      {/* Scene 5 SFX: Whoosh + Pop mortar 3 mm + Pop roskam bergigi */}
      <Sequence from={V52_SCENES.S5_ASSEMBLY_MORTAR.start} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V52_CUES.S5_MORTAR_POP} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V52_CUES.S5_TROWEL_POP} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>

      {/* Scene 6 SFX: Whoosh + Pop pill CTA */}
      <Sequence from={V52_SCENES.S6_ORBIT_COMPARE.start} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V52_CUES.S6_CTA_POP} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>

      {/* Kanvas 3D Full-Bleed 9:16 Studio Terang-Modern & Bersih */}
      <AbsoluteFill
        style={{
          filter: isMemeFreeze ? 'grayscale(75%) contrast(1.18)' : 'none',
        }}
      >
        <ThreeCanvas
          width={1080}
          height={1920}
          shadows
          camera={{ position: [6.0, 4.5, 10.0], fov: 46, near: 0.1, far: 300 }}
          gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
        >
          <color attach="background" args={[V52_COLORS.skyMid]} />
          <fog attach="fog" args={[V52_COLORS.fog, 28, 76]} />

          {/* Latar studio terang gradien */}
          <mesh position={[0, 4.0, -24]}>
            <planeGeometry args={[80, 80]} />
            <meshBasicMaterial map={skyTex} />
          </mesh>

          {/* 3-Point Lighting Tajam + Bayangan Lembut */}
          <hemisphereLight args={['#FFFFFF', '#94A3B8', 1.28]} />
          <directionalLight
            position={[-7, 16, 12]}
            intensity={1.78}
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
          <directionalLight position={[11, 9, -6]} intensity={0.85} color="#E0F2FE" />
          <directionalLight position={[0, 11, -10]} intensity={0.62} color="#FEF3C7" />

          <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

          {inS1 && <S1HookMartabak3D frame={frame} />}
          {inS2 && <S2MemeThickJoint3D frame={frame} />}
          {inS3 && <S3XrayPoresSuction3D frame={frame} />}
          {inS4 && <S4CrumbleDetach3D frame={frame} />}
          {inS5 && <S5AssemblyMortar3D frame={frame} />}
          {inS6 && <S6OrbitCompare3D frame={frame} />}
        </ThreeCanvas>
      </AbsoluteFill>

      {/* Scene 1: Badge Merah Hook */}
      <FloatingBadge
        label="HEBEL RASA MARTABAK! 🥞"
        tone="danger"
        startFrame={6}
        endFrame={V52_SCENES.S2_MEME_THICK.start}
        y={215}
        fontSize={42}
        pulse
      />

      {/* Scene 2: Meme #1 Freeze-Frame Slam */}
      <MemeTebalKuatOverlay startFrame={V52_CUES.S2_MEME_SNAP} endFrame={V52_SCENES.S3_XRAY_PORES.start} />

      {/* Scene 3: Badge Sedot Air Super Cepat */}
      <FloatingBadge
        label="SEDOT AIR SUPER CEPAT!"
        tone="info"
        startFrame={V52_CUES.S3_LABEL_POP}
        endFrame={V52_SCENES.S4_CRUMBLE_DETACH.start}
        y={215}
        fontSize={40}
        pulse
      />

      {/* Scene 4: Meme #2 Pop-up */}
      <MemeKueLapisOverlay startFrame={V52_CUES.S4_MEME2_POP} endFrame={V52_SCENES.S5_ASSEMBLY_MORTAR.start} />

      {/* Scene 5: Step-up badges bersih sesuai tahap perakitan mortar 3 mm */}
      <FloatingBadge
        label="MORTAR KHUSUS 3 MM"
        tone="info"
        startFrame={V52_CUES.S5_MORTAR_POP}
        endFrame={V52_CUES.S5_TROWEL_START}
        y={215}
        fontSize={40}
      />
      <FloatingBadge
        label="ROSKAM BERGIGI"
        tone="amber"
        startFrame={V52_CUES.S5_TROWEL_START}
        endFrame={V52_CUES.S5_PRESS_START}
        y={215}
        fontSize={42}
      />
      <FloatingBadge
        label="TIPIS 3 MM · REKAT PENUH ✅"
        tone="ok"
        startFrame={V52_CUES.S5_PRESS_START}
        endFrame={V52_SCENES.S6_ORBIT_COMPARE.start}
        y={215}
        fontSize={38}
      />

      {/* Scene 6: Dual label komparasi + Pill CTA bersih (TANPA layar gelap!) */}
      <DualCompareLabels
        leftLabel="SEMEN BIASA 💀"
        rightLabel="MORTAR KHUSUS ✅"
        leftTone="danger"
        rightTone="ok"
        startFrame={V52_SCENES.S6_ORBIT_COMPARE.start + 6}
        endFrame={VIDEO52_TOTAL_FRAMES}
        y={318}
        fontSize={31}
      />
      <CleanCtaPill startFrame={V52_CUES.S6_CTA_POP} />

      {/* Subtitle Karaoke V2 (TANPA Kotak Hitam, Flex columnGap: 20 rowGap: 10, Aktif #FACC15) */}
      <KaraokeSubtitleV2 subtitles={SUBTITLES} />
    </AbsoluteFill>
  );
};

export const VIDEO52_FPS_EXPORT = VIDEO52_FPS;
