import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_51.subtitles';
import {
  S1HookExcavation3D,
  S2MemeCoverScene3D,
  S3XraySeepScene3D,
  S4RustSpallScene3D,
  S5AssemblyScene3D,
  S6OrbitCompareScene3D,
} from './FoundationModels3D';
import {
  CleanCtaPill,
  DualCompareLabels,
  FloatingBadge,
  KaraokeSubtitleV2,
  MemeBomWaktuOverlay,
  MemeKetutupBetonOverlay,
} from './OverlayUI';
import { getSkyTexture, V51_COLORS } from './textures';
import { V51_CUES, V51_SCENES, VIDEO51_FPS, VIDEO51_TOTAL_FRAMES } from './timeline';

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

export const Video51BesiFondasiNempelTanahKarat: React.FC = () => {
  const frame = useCurrentFrame();
  const skyTex = getSkyTexture();

  const inS1 = frame < V51_SCENES.S2_MEME_COVER.start;
  const inS2 = frame >= V51_SCENES.S2_MEME_COVER.start && frame < V51_SCENES.S3_XRAY_SEEP.start;
  const inS3 = frame >= V51_SCENES.S3_XRAY_SEEP.start && frame < V51_SCENES.S4_RUST_SPALL.start;
  const inS4 = frame >= V51_SCENES.S4_RUST_SPALL.start && frame < V51_SCENES.S5_ASSEMBLY.start;
  const inS5 = frame >= V51_SCENES.S5_ASSEMBLY.start && frame < V51_SCENES.S6_ORBIT_COMPARE.start;
  const inS6 = frame >= V51_SCENES.S6_ORBIT_COMPARE.start;

  const isMemeFreeze = frame >= V51_CUES.S2_MEME_SNAP && frame < V51_CUES.S2_FREEZE_END;

  /* ----------------- 6 Variasi Angle Kamera Kontras & Smooth ----------------- */
  let camPos: Vec3 = [6.6, 5.4, 10.6];
  let lookAt: Vec3 = [0.0, 1.35, 0.0];
  let fov = 46;

  if (inS1) {
    // Scene 1: Isometrik Galian menyapu halus mendekati besi yang menempel tanah becek
    const t = ease(frame, 0, V51_SCENES.S2_MEME_COVER.start);
    const impactShake =
      frame >= 26 && frame < 40
        ? Math.sin(frame * 4.5) * 0.09 * (1 - (frame - 26) / 14)
        : 0;
    camPos = [lerp(6.8, 4.9, t) + impactShake, lerp(5.7, 3.8, t) + impactShake * 0.5, lerp(10.8, 9.2, t)];
    lookAt = [0.0, lerp(1.65, 1.15, t), 0.0];
    fov = lerp(47, 43, t);
  } else if (inS2) {
    // Scene 2: Beton mulai menutupi -> SNAP ZOOM-IN DRAMATIS + screen shake halus ~1.4s di Meme #1
    if (frame < V51_CUES.S2_MEME_SNAP) {
      const t = ease(frame, V51_SCENES.S2_MEME_COVER.start, V51_CUES.S2_MEME_SNAP);
      camPos = [lerp(5.2, 2.2, t), lerp(4.2, 3.0, t), lerp(9.4, 8.2, t)];
      lookAt = [0.0, lerp(1.4, 1.1, t), 0.0];
      fov = 44;
    } else {
      const snapT = interpolate(frame, [V51_CUES.S2_MEME_SNAP, V51_CUES.S2_MEME_SNAP + 4], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      });
      const shakeDecay = Math.max(0, 1 - (frame - V51_CUES.S2_MEME_SNAP) / 26);
      const sx = Math.sin(frame * 4.6) * 0.1 * shakeDecay;
      const sy = Math.cos(frame * 5.0) * 0.07 * shakeDecay;
      camPos = [lerp(2.2, 0.9, snapT) + sx, lerp(3.0, 2.05, snapT) + sy, lerp(8.2, 5.4, snapT)];
      lookAt = [0.0, lerp(1.1, 1.05, snapT), 1.0];
      fov = lerp(44, 37, snapT);
    }
  } else if (inS3) {
    // Scene 3: Low-Angle Macro X-Ray sejajar batas tanah & beton
    const t = ease(frame, V51_SCENES.S3_XRAY_SEEP.start, V51_SCENES.S4_RUST_SPALL.start);
    camPos = [lerp(-1.6, 1.6, t), lerp(1.85, 2.15, t), lerp(8.6, 7.6, t)];
    lookAt = [0.0, 1.35, 0.0];
    fov = 41;
  } else if (inS4) {
    // Scene 4: Macro Close-Up potongan melintang 1 batang besi melar 4× meledakkan beton
    const t = ease(frame, V51_SCENES.S4_RUST_SPALL.start, V51_SCENES.S5_ASSEMBLY.start);
    const crackShake =
      frame >= V51_CUES.S4_CRACK_SNAP && frame < V51_CUES.S4_CRACK_SNAP + 16
        ? Math.sin(frame * 4.8) * 0.13 * (1 - (frame - V51_CUES.S4_CRACK_SNAP) / 16)
        : 0;
    camPos = [lerp(-0.4, 0.45, t) + crackShake, lerp(2.05, 1.75, t) + crackShake * 0.6, lerp(7.8, 6.7, t)];
    lookAt = [0.0, 1.8, 0.0];
    fov = 42;
  } else if (inS5) {
    // Scene 5: Clean 3/4 Isometric Assembly (Lantai Kerja 5 cm -> 4 Tahu Beton -> Besi -> Beton Pelindung)
    const t = ease(frame, V51_SCENES.S5_ASSEMBLY.start, V51_SCENES.S6_ORBIT_COMPARE.start);
    camPos = [lerp(-5.8, 5.4, t), lerp(5.4, 4.3, t), lerp(9.4, 8.9, t)];
    lookAt = [0.0, 1.45, 0.0];
    fov = 45;
  } else if (inS6) {
    // Scene 6: Dynamic Orbit + Zoom-in lembut mengelilingi 2 cutaway fondasi berdampingan (TANPA statis!)
    const t = interpolate(frame, [V51_SCENES.S6_ORBIT_COMPARE.start, VIDEO51_TOTAL_FRAMES], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.quad),
    });
    const angle = lerp(-0.34, 0.36, t);
    const radius = lerp(11.4, 9.6, t);
    camPos = [Math.sin(angle) * radius, lerp(3.9, 3.15, t), Math.cos(angle) * radius];
    lookAt = [0.0, 1.4, 0.0];
    fov = 45;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: V51_COLORS.skyMid }}>
      {/* VO Utama (Volume 1.0) */}
      <Audio src={staticFile(AUDIO_SRC)} volume={1.0} />

      {/* BGM Pulse Tipis (0.10, dip otomatis ke 0.02 selama 0.8s saat Meme Freeze-Frame) */}
      <Audio
        src={staticFile('audio/sfx_v2/bgm_pulse.mp3')}
        loop
        volume={(f) => {
          const memeDip = interpolate(
            f,
            [V51_CUES.S2_MEME_SNAP - 2, V51_CUES.S2_MEME_SNAP + 2, V51_CUES.S2_MEME_SNAP + 26, V51_CUES.S2_MEME_SNAP + 32],
            [0.10, 0.02, 0.02, 0.10],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          );
          const endFade = interpolate(f, [VIDEO51_TOTAL_FRAMES - 10, VIDEO51_TOTAL_FRAMES], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return memeDip * endFade;
        }}
      />

      {/* Scene 1 SFX: Impact frame 2 + impact kecil saat besi jatuh */}
      <Sequence from={V51_CUES.S1_IMPACT} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.44} />
      </Sequence>
      <Sequence from={28} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.38} />
      </Sequence>

      {/* Scene 2 SFX: Whoosh masuk + Vine Boom tepat di "tenang bos" */}
      <Sequence from={V51_SCENES.S2_MEME_COVER.start} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V51_CUES.S2_MEME_SNAP} durationInFrames={24}>
        <Audio src={staticFile('audio/sfx_v2/vine_boom.mp3')} volume={0.48} />
      </Sequence>

      {/* Scene 3 SFX: Whoosh + Pop label air tanah */}
      <Sequence from={V51_SCENES.S3_XRAY_SEEP.start} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V51_CUES.S3_LABEL_POP} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>

      {/* Scene 4 SFX: Whoosh + Impact melar 4× + Crack spalling pecah */}
      <Sequence from={V51_SCENES.S4_RUST_SPALL.start} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V51_CUES.S4_IMPACT} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.44} />
      </Sequence>
      <Sequence from={V51_CUES.S4_CRACK_SNAP} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.46} />
      </Sequence>

      {/* Scene 5 SFX: Whoosh + Pop lantai kerja + Pop tahu beton */}
      <Sequence from={V51_SCENES.S5_ASSEMBLY.start} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V51_CUES.S5_LEAN_POP} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V51_CUES.S5_DECKING_POP} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>

      {/* Scene 6 SFX: Whoosh + Pop pill CTA */}
      <Sequence from={V51_SCENES.S6_ORBIT_COMPARE.start} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V51_CUES.S6_CTA_POP} durationInFrames={10}>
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
          camera={{ position: [6.8, 5.7, 10.8], fov: 46, near: 0.1, far: 300 }}
          gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
        >
          <color attach="background" args={[V51_COLORS.skyMid]} />
          <fog attach="fog" args={[V51_COLORS.fog, 28, 76]} />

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

          {inS1 && <S1HookExcavation3D frame={frame} />}
          {inS2 && <S2MemeCoverScene3D frame={frame} />}
          {inS3 && <S3XraySeepScene3D frame={frame} />}
          {inS4 && <S4RustSpallScene3D frame={frame} />}
          {inS5 && <S5AssemblyScene3D frame={frame} />}
          {inS6 && <S6OrbitCompareScene3D frame={frame} />}
        </ThreeCanvas>
      </AbsoluteFill>

      {/* Scene 1: Badge Merah Hook */}
      <FloatingBadge
        label="SEDEKAH KE KARAT! 🦠"
        tone="danger"
        startFrame={6}
        endFrame={V51_SCENES.S2_MEME_COVER.start}
        y={215}
        fontSize={44}
        pulse
      />

      {/* Scene 2: Meme #1 Freeze-Frame Slam */}
      <MemeKetutupBetonOverlay startFrame={V51_CUES.S2_MEME_SNAP} endFrame={V51_SCENES.S3_XRAY_SEEP.start} />

      {/* Scene 3: Label Air Tanah Tembus Langsung */}
      <FloatingBadge
        label="AIR TANAH TEMBUS LANGSUNG!"
        tone="info"
        startFrame={V51_CUES.S3_LABEL_POP}
        endFrame={V51_SCENES.S4_RUST_SPALL.start}
        y={215}
        fontSize={38}
        pulse
      />

      {/* Scene 4: Badge "MELAR 4×!" + Meme #2 Pop-up */}
      <FloatingBadge
        label="MELAR 4×!"
        tone="danger"
        startFrame={V51_CUES.S4_IMPACT}
        endFrame={V51_SCENES.S5_ASSEMBLY.start}
        y={205}
        fontSize={54}
        pulse
      />
      <MemeBomWaktuOverlay startFrame={V51_CUES.S4_MEME2_POP} endFrame={V51_SCENES.S5_ASSEMBLY.start} />

      {/* Scene 5: Step-up badges bersih sesuai tahap perakitan */}
      <FloatingBadge
        label="LANTAI KERJA 5 CM"
        tone="info"
        startFrame={V51_CUES.S5_LEAN_START}
        endFrame={V51_CUES.S5_DECKING_START}
        y={215}
        fontSize={40}
      />
      <FloatingBadge
        label="TAHU BETON (DECKING)"
        tone="amber"
        startFrame={V51_CUES.S5_DECKING_START}
        endFrame={V51_CUES.S5_COVER_START}
        y={215}
        fontSize={38}
      />
      <FloatingBadge
        label="SELIMUT BETON AMAN ✅"
        tone="ok"
        startFrame={V51_CUES.S5_COVER_START}
        endFrame={V51_SCENES.S6_ORBIT_COMPARE.start}
        y={215}
        fontSize={40}
      />

      {/* Scene 6: Dual label komparasi + Pill CTA bersih (TANPA layar gelap!) */}
      <DualCompareLabels
        leftLabel="CIUM TANAH 💀"
        rightLabel="STANDAR SIPIL ✅"
        leftTone="danger"
        rightTone="ok"
        startFrame={V51_SCENES.S6_ORBIT_COMPARE.start + 6}
        endFrame={VIDEO51_TOTAL_FRAMES}
        y={318}
        fontSize={31}
      />
      <CleanCtaPill startFrame={V51_CUES.S6_CTA_POP} />

      {/* Subtitle Karaoke V2 (TANPA Kotak Hitam, Flex columnGap: 16 rowGap: 8, Aktif #FACC15) */}
      <KaraokeSubtitleV2 subtitles={SUBTITLES} />
    </AbsoluteFill>
  );
};

export const VIDEO51_FPS_EXPORT = VIDEO51_FPS;
