import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_50.subtitles';
import {
  S1HookPourDiorama3D,
  S2MemeHoseScene3D,
  S3XrayEvapScene3D,
  S4SideLoadCrackScene3D,
  S5SlumpTestScene3D,
  S6OrbitCompareScene3D,
} from './ConcreteModels3D';
import {
  CleanCtaPill,
  DualCompareLabels,
  FloatingBadge,
  KaraokeSubtitleV2,
  MemeAmanBosOverlay,
  MemeSponsOverlay,
} from './OverlayUI';
import { getSkyTexture, V50_COLORS } from './textures';
import { V50_CUES, V50_SCENES, VIDEO50_FPS, VIDEO50_TOTAL_FRAMES } from './timeline';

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

export const Video50CorBetonEncerKuahSoto: React.FC = () => {
  const frame = useCurrentFrame();
  const skyTex = getSkyTexture();

  const inS1 = frame < V50_SCENES.S2_MEME_HOSE.start;
  const inS2 = frame >= V50_SCENES.S2_MEME_HOSE.start && frame < V50_SCENES.S3_XRAY_EVAP.start;
  const inS3 = frame >= V50_SCENES.S3_XRAY_EVAP.start && frame < V50_SCENES.S4_LOAD_CRACK.start;
  const inS4 = frame >= V50_SCENES.S4_LOAD_CRACK.start && frame < V50_SCENES.S5_SLUMP_TEST.start;
  const inS5 = frame >= V50_SCENES.S5_SLUMP_TEST.start && frame < V50_SCENES.S6_ORBIT_COMPARE.start;
  const inS6 = frame >= V50_SCENES.S6_ORBIT_COMPARE.start;

  const isMemeFreeze = frame >= V50_CUES.S2_MEME_SNAP && frame < V50_CUES.S2_FREEZE_END;

  /* ----------------- 6 Variasi Angle Kamera Kontras & Smooth ----------------- */
  let camPos: Vec3 = [6.6, 5.2, 10.6];
  let lookAt: Vec3 = [0.0, 1.5, 0.0];
  let fov = 46;

  if (inS1) {
    // Scene 1: Isometrik Cutaway menyapu halus ke sisi keropos saat papan bekisting dibuka
    const t = ease(frame, 0, V50_SCENES.S2_MEME_HOSE.start);
    const crackShake =
      frame >= V50_CUES.S1_CRACK_WAFER && frame < V50_CUES.S1_CRACK_WAFER + 12
        ? Math.sin(frame * 4.2) * 0.08 * (1 - (frame - V50_CUES.S1_CRACK_WAFER) / 12)
        : 0;
    camPos = [lerp(6.8, 5.0, t) + crackShake, lerp(5.4, 3.6, t) + crackShake * 0.4, lerp(11.0, 9.6, t)];
    lookAt = [lerp(-0.1, 0.15, t), lerp(1.65, 1.2, t), 0.0];
    fov = lerp(47, 44, t);
  } else if (inS2) {
    // Scene 2: Selang air guyur -> PUNCH-IN SNAP ZOOM DRAMATIS + screen shake di Meme #1
    if (frame < V50_CUES.S2_MEME_SNAP) {
      const t = ease(frame, V50_SCENES.S2_MEME_HOSE.start, V50_CUES.S2_MEME_SNAP);
      camPos = [lerp(-2.2, 1.8, t), lerp(4.6, 3.9, t), lerp(10.0, 8.8, t)];
      lookAt = [lerp(-0.2, 0.0, t), lerp(1.7, 1.5, t), 0.0];
      fov = 45;
    } else {
      const snapT = interpolate(frame, [V50_CUES.S2_MEME_SNAP, V50_CUES.S2_MEME_SNAP + 4], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      });
      const shakeDecay = Math.max(0, 1 - (frame - V50_CUES.S2_MEME_SNAP) / 22);
      const sx = Math.sin(frame * 4.5) * 0.11 * shakeDecay;
      const sy = Math.cos(frame * 4.9) * 0.08 * shakeDecay;
      camPos = [lerp(1.8, 0.65, snapT) + sx, lerp(3.9, 2.75, snapT) + sy, lerp(8.8, 5.1, snapT)];
      lookAt = [lerp(0.0, -0.25, snapT), lerp(1.5, 1.9, snapT), 0.0];
      fov = lerp(45, 38, snapT);
    }
  } else if (inS3) {
    // Scene 3: Macro X-Ray Cutaway menembus kubus beton saat air menguap jadi rongga
    const t = ease(frame, V50_SCENES.S3_XRAY_EVAP.start, V50_SCENES.S4_LOAD_CRACK.start);
    camPos = [lerp(-1.4, 1.5, t), lerp(2.85, 3.35, t), lerp(9.4, 8.6, t)];
    lookAt = [0.0, lerp(2.2, 2.45, t), 0.0];
    fov = 42;
  } else if (inS4) {
    // Scene 4: Side Elevation (tampak samping datar) beban tekan & retak tembus bocor
    const t = ease(frame, V50_SCENES.S4_LOAD_CRACK.start, V50_SCENES.S5_SLUMP_TEST.start);
    const loadShake =
      frame >= V50_CUES.S4_CRACK_SNAP && frame < V50_CUES.S4_CRACK_SNAP + 14
        ? Math.sin(frame * 4.6) * 0.1 * (1 - (frame - V50_CUES.S4_CRACK_SNAP) / 14)
        : 0;
    camPos = [lerp(-0.35, 0.45, t) + loadShake, lerp(2.55, 2.2, t) + loadShake * 0.5, lerp(11.4, 10.2, t)];
    lookAt = [0.0, 2.05, 0.0];
    fov = 42;
  } else if (inS5) {
    // Scene 5: Angled Top-Down Studio Shot untuk Slump Test (ENCER ❌ vs PAS FAS 0,5 ✅)
    const t = ease(frame, V50_SCENES.S5_SLUMP_TEST.start, V50_SCENES.S6_ORBIT_COMPARE.start);
    camPos = [lerp(-0.4, 0.55, t), lerp(7.8, 6.2, t), lerp(7.6, 8.2, t)];
    lookAt = [lerp(0.0, 0.35, t), 0.85, lerp(0.0, 0.35, t)];
    fov = 46;
  } else if (inS6) {
    // Scene 6: Dynamic Orbit + Zoom-in lembut mengelilingi 2 kubus komparasi (TANPA statis!)
    const t = interpolate(frame, [V50_SCENES.S6_ORBIT_COMPARE.start, VIDEO50_TOTAL_FRAMES], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.quad),
    });
    const angle = lerp(-0.34, 0.38, t);
    const radius = lerp(10.8, 8.9, t);
    camPos = [Math.sin(angle) * radius, lerp(3.65, 2.95, t), Math.cos(angle) * radius];
    lookAt = [0.0, 1.45, 0.0];
    fov = 45;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: V50_COLORS.skyMid }}>
      {/* VO Utama (Volume 1.0) */}
      <Audio src={staticFile(AUDIO_SRC)} volume={1.0} />

      {/* BGM Pulse Tipis (0.10, dip ke 0.02 selama 0.8s saat Meme Freeze-Frame, fade-out akhir) */}
      <Audio
        src={staticFile('audio/sfx_v2/bgm_pulse.mp3')}
        loop
        volume={(f) => {
          const memeDip = interpolate(
            f,
            [V50_CUES.S2_MEME_SNAP - 2, V50_CUES.S2_MEME_SNAP + 2, V50_CUES.S2_MEME_SNAP + 24, V50_CUES.S2_MEME_SNAP + 30],
            [0.10, 0.02, 0.02, 0.10],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          );
          const endFade = interpolate(f, [VIDEO50_TOTAL_FRAMES - 10, VIDEO50_TOTAL_FRAMES], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return memeDip * endFade;
        }}
      />

      {/* Scene 1 SFX: Impact (frame 2) + Crack saat "wafer" */}
      <Sequence from={V50_CUES.S1_IMPACT} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.44} />
      </Sequence>
      <Sequence from={V50_CUES.S1_CRACK_WAFER} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.46} />
      </Sequence>

      {/* Scene 2 SFX: Whoosh masuk + Vine Boom tepat di "Aman bos!" */}
      <Sequence from={V50_SCENES.S2_MEME_HOSE.start} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V50_CUES.S2_MEME_SNAP} durationInFrames={24}>
        <Audio src={staticFile('audio/sfx_v2/vine_boom.mp3')} volume={0.48} />
      </Sequence>

      {/* Scene 3 SFX: Whoosh masuk + Pop meme spons */}
      <Sequence from={V50_SCENES.S3_XRAY_EVAP.start} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V50_CUES.S3_MEME2_POP} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>

      {/* Scene 4 SFX: Whoosh + Impact beban + Crack retak bocor */}
      <Sequence from={V50_SCENES.S4_LOAD_CRACK.start} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V50_CUES.S4_LOAD_IMPACT} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.44} />
      </Sequence>
      <Sequence from={V50_CUES.S4_CRACK_SNAP} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.46} />
      </Sequence>

      {/* Scene 5 SFX: Whoosh + Pop saat kubus padat muncul */}
      <Sequence from={V50_SCENES.S5_SLUMP_TEST.start} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V50_CUES.S5_CUBE_REVEAL} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>

      {/* Scene 6 SFX: Whoosh + Pop CTA pill */}
      <Sequence from={V50_SCENES.S6_ORBIT_COMPARE.start} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V50_CUES.S6_CTA_POP} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>

      {/* Kanvas 3D Full-Bleed 9:16 Terang-Modern & Bersih */}
      <AbsoluteFill
        style={{
          filter: isMemeFreeze ? 'grayscale(75%) contrast(1.18)' : 'none',
        }}
      >
        <ThreeCanvas
          width={1080}
          height={1920}
          shadows
          camera={{ position: [6.8, 5.4, 11.0], fov: 46, near: 0.1, far: 300 }}
          gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
        >
          <color attach="background" args={[V50_COLORS.skyMid]} />
          <fog attach="fog" args={[V50_COLORS.fog, 28, 76]} />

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

          {inS1 && <S1HookPourDiorama3D frame={frame} />}
          {inS2 && <S2MemeHoseScene3D frame={frame} />}
          {inS3 && <S3XrayEvapScene3D frame={frame} />}
          {inS4 && <S4SideLoadCrackScene3D frame={frame} />}
          {inS5 && <S5SlumpTestScene3D frame={frame} />}
          {inS6 && <S6OrbitCompareScene3D frame={frame} />}
        </ThreeCanvas>
      </AbsoluteFill>

      {/* Scene 1: Badge Merah Hook */}
      <FloatingBadge
        label="CORAN KUAH SOTO! 🍲"
        tone="danger"
        startFrame={6}
        endFrame={V50_SCENES.S2_MEME_HOSE.start}
        y={215}
        fontSize={42}
        pulse
      />

      {/* Scene 2: Meme #1 Freeze-Frame Slam */}
      <MemeAmanBosOverlay startFrame={V50_CUES.S2_MEME_SNAP} endFrame={V50_SCENES.S3_XRAY_EVAP.start} />

      {/* Scene 3: Meme #2 Pop-up Spons Cuci Piring */}
      <MemeSponsOverlay startFrame={V50_CUES.S3_MEME2_POP} endFrame={V50_SCENES.S4_LOAD_CRACK.start} />

      {/* Scene 4: Angka Merah Besar "-40% KUAT TEKAN!" */}
      <FloatingBadge
        label="-40% KUAT TEKAN!"
        tone="danger"
        startFrame={V50_CUES.S4_CRACK_SNAP}
        endFrame={V50_SCENES.S5_SLUMP_TEST.start}
        y={215}
        fontSize={48}
        pulse
      />

      {/* Scene 5: Label Dual Slump Test + Label Standar FAS 0,5 */}
      <FloatingBadge
        label="RASIO AIR-SEMEN ±0,5 (PADAT)"
        tone="ok"
        startFrame={V50_CUES.S5_CUBE_REVEAL}
        endFrame={V50_SCENES.S6_ORBIT_COMPARE.start}
        y={195}
        fontSize={36}
      />
      <DualCompareLabels
        leftLabel="ENCER ❌"
        rightLabel="PAS · FAS 0,5 ✅"
        leftTone="danger"
        rightTone="ok"
        startFrame={V50_CUES.S5_BADGE_POP}
        endFrame={V50_SCENES.S6_ORBIT_COMPARE.start}
        y={318}
        fontSize={34}
      />

      {/* Scene 6: Label 2 Kubus + Pill CTA Bersih (TANPA Layar Gelap!) */}
      <DualCompareLabels
        leftLabel="VERSI KUAH SOTO 💀"
        rightLabel="STANDAR SIPIL ✅"
        leftTone="danger"
        rightTone="ok"
        startFrame={V50_SCENES.S6_ORBIT_COMPARE.start + 6}
        endFrame={VIDEO50_TOTAL_FRAMES}
        y={318}
        fontSize={30}
      />
      <CleanCtaPill startFrame={V50_CUES.S6_CTA_POP} />

      {/* Subtitle Karaoke V2 (TANPA Kotak Hitam, Flex columnGap: 16 rowGap: 8, Aktif #FACC15) */}
      <KaraokeSubtitleV2 subtitles={SUBTITLES} />
    </AbsoluteFill>
  );
};

export const VIDEO50_FPS_EXPORT = VIDEO50_FPS;
