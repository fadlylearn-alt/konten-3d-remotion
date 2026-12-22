import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_53.subtitles';
import {
  S1HookHouse3D,
  S2MemeBobok3D,
  S3TiltCrackCeiling3D,
  S4SideDeflection3D,
  S5XrayLoadPath3D,
  S6OrbitCompareHouse3D,
} from './HouseModels3D';
import {
  CleanCtaPill,
  DualCompareLabels,
  FloatingBadge,
  KaraokeSubtitleV2,
  MemeAutoMiringOverlay,
  MemeEstetikOverlay,
} from './OverlayUI';
import { getSkyTexture, V53_COLORS } from './textures';
import { V53_CUES, V53_SCENES, VIDEO53_FPS, VIDEO53_TOTAL_FRAMES } from './timeline';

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

export const Video53BobokKolomStrukturRuangTamu: React.FC = () => {
  const frame = useCurrentFrame();
  const skyTex = getSkyTexture();

  const inS1 = frame < V53_SCENES.S2_MEME_BOBOK.start;
  const inS2 = frame >= V53_SCENES.S2_MEME_BOBOK.start && frame < V53_SCENES.S3_TILT_CRACK.start;
  const inS3 = frame >= V53_SCENES.S3_TILT_CRACK.start && frame < V53_SCENES.S4_SAG_DOOR.start;
  const inS4 = frame >= V53_SCENES.S4_SAG_DOOR.start && frame < V53_SCENES.S5_XRAY_LOAD.start;
  const inS5 = frame >= V53_SCENES.S5_XRAY_LOAD.start && frame < V53_SCENES.S6_ORBIT_COMPARE.start;
  const inS6 = frame >= V53_SCENES.S6_ORBIT_COMPARE.start;

  const isMemeFreeze = frame >= V53_CUES.S2_MEME_SNAP && frame < V53_CUES.S2_FREEZE_END;

  /* ----------------- 6 Variasi Angle Kamera Kontras & Smooth ----------------- */
  let camPos: Vec3 = [6.8, 5.2, 11.4];
  let lookAt: Vec3 = [0.0, 2.2, 0.0];
  let fov = 46;

  if (inS1) {
    // Scene 1: Isometrik rumah 2 lantai mendekat halus ke 1 tiang tengah ruang tamu
    const t = ease(frame, 0, V53_SCENES.S2_MEME_BOBOK.start);
    const pulseShake =
      frame >= V53_CUES.S1_SAG_PULSE_START && frame < V53_CUES.S1_SAG_PULSE_START + 18
        ? Math.sin(frame * 4.5) * 0.1 * (1 - (frame - V53_CUES.S1_SAG_PULSE_START) / 18)
        : 0;
    camPos = [lerp(6.8, 4.4, t) + pulseShake, lerp(5.4, 3.6, t) + pulseShake * 0.5, lerp(11.6, 9.6, t)];
    lookAt = [0.0, lerp(2.4, 1.85, t), 0.1];
    fov = lerp(47, 43, t);
  } else if (inS2) {
    // Scene 2: Bobok tiang -> SNAP ZOOM-IN DRAMATIS + screen shake ~1.4s saat Meme #1
    if (frame < V53_CUES.S2_MEME_SNAP) {
      const t = ease(frame, V53_SCENES.S2_MEME_BOBOK.start, V53_CUES.S2_MEME_SNAP);
      camPos = [lerp(4.4, 2.2, t), lerp(3.6, 2.2, t), lerp(9.6, 7.6, t)];
      lookAt = [0.0, lerp(1.9, 1.45, t), 0.25];
      fov = 43;
    } else {
      const snapT = interpolate(frame, [V53_CUES.S2_MEME_SNAP, V53_CUES.S2_MEME_SNAP + 4], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      });
      const shakeDecay = Math.max(0, 1 - (frame - V53_CUES.S2_MEME_SNAP) / 26);
      const sx = Math.sin(frame * 4.6) * 0.1 * shakeDecay;
      const sy = Math.cos(frame * 5.0) * 0.07 * shakeDecay;
      camPos = [lerp(2.2, 0.9, snapT) + sx, lerp(2.2, 1.75, snapT) + sy, lerp(7.6, 5.8, snapT)];
      lookAt = [0.0, 1.55, 0.2];
      fov = lerp(43, 39, snapT);
    }
  } else if (inS3) {
    // Scene 3: Wide interior view -> dramatic tilt-up straight into cracking ceiling beam!
    if (frame < V53_CUES.S3_TILT_START) {
      const t = ease(frame, V53_SCENES.S3_TILT_CRACK.start, V53_CUES.S3_TILT_START);
      camPos = [lerp(-2.2, 0.8, t), lerp(1.95, 1.65, t), lerp(8.8, 7.6, t)];
      lookAt = [0.0, 1.55, 0.0];
      fov = 46;
    } else {
      const tiltT = ease(frame, V53_CUES.S3_TILT_START, V53_CUES.S3_CRACK_START + 10);
      const crackShake =
        frame >= V53_CUES.S3_CRACK_SFX && frame < V53_CUES.S3_CRACK_SFX + 16
          ? Math.sin(frame * 4.8) * 0.12 * (1 - (frame - V53_CUES.S3_CRACK_SFX) / 16)
          : 0;
      camPos = [lerp(0.8, 0.0, tiltT) + crackShake, lerp(1.65, 1.25, tiltT) + crackShake * 0.5, lerp(7.6, 6.2, tiltT)];
      lookAt = [0.0, lerp(1.55, 2.7, tiltT), 0.2];
      fov = lerp(46, 42, tiltT);
    }
  } else if (inS4) {
    // Scene 4: Side Elevation Cross-Section lurus menyorot lendutan, pintu macet & retak 45°
    const t = ease(frame, V53_SCENES.S4_SAG_DOOR.start, V53_SCENES.S5_XRAY_LOAD.start);
    const crackShake =
      frame >= V53_CUES.S4_CRACK_SFX && frame < V53_CUES.S4_CRACK_SFX + 14
        ? Math.sin(frame * 4.7) * 0.1 * (1 - (frame - V53_CUES.S4_CRACK_SFX) / 14)
        : 0;
    camPos = [lerp(1.4, -0.8, t) + crackShake, lerp(2.85, 2.65, t), lerp(10.6, 9.6, t)];
    lookAt = [0.0, 2.45, 0.0];
    fov = 44;
  } else if (inS5) {
    // Scene 5: X-Ray Structural Load Path 3/4 depan
    const t = ease(frame, V53_SCENES.S5_XRAY_LOAD.start, V53_SCENES.S6_ORBIT_COMPARE.start);
    camPos = [lerp(-4.6, 4.2, t), lerp(4.2, 3.6, t), lerp(10.4, 9.8, t)];
    lookAt = [0.0, 2.35, 0.0];
    fov = 45;
  } else if (inS6) {
    // Scene 6: Dynamic Orbit + zoom-in lembut membandingkan 2 cutaway berdampingan
    const t = interpolate(frame, [V53_SCENES.S6_ORBIT_COMPARE.start, VIDEO53_TOTAL_FRAMES], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.quad),
    });
    const angle = lerp(-0.34, 0.34, t);
    const radius = lerp(11.6, 9.8, t);
    camPos = [Math.sin(angle) * radius, lerp(3.9, 3.2, t), Math.cos(angle) * radius];
    lookAt = [0.0, 1.85, 0.0];
    fov = 45;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: V53_COLORS.skyMid }}>
      {/* VO Utama (Volume 1.0) */}
      <Audio src={staticFile(AUDIO_SRC)} volume={1.0} />

      {/* BGM Pulse Tipis (0.10, dip otomatis ke 0.02 saat Meme #1 Freeze-Frame) */}
      <Audio
        src={staticFile('audio/sfx_v2/bgm_pulse.mp3')}
        loop
        volume={(f) => {
          const memeDip = interpolate(
            f,
            [V53_CUES.S2_MEME_SNAP - 2, V53_CUES.S2_MEME_SNAP + 2, V53_CUES.S2_FREEZE_END - 4, V53_CUES.S2_FREEZE_END + 4],
            [0.10, 0.02, 0.02, 0.10],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          );
          const endFade = interpolate(f, [VIDEO53_TOTAL_FRAMES - 10, VIDEO53_TOTAL_FRAMES], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return memeDip * endFade;
        }}
      />

      {/* Scene 1 SFX: Impact frame 2 + Pop sorot kolom tengah */}
      <Sequence from={V53_CUES.S1_IMPACT} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.44} />
      </Sequence>
      <Sequence from={V53_CUES.S1_HIGHLIGHT_COL} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>

      {/* Scene 2 SFX: Crack saat dibobok + Vine Boom saat Freeze-Frame Meme #1 */}
      <Sequence from={V53_CUES.S2_CRACK_SFX} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.46} />
      </Sequence>
      <Sequence from={V53_CUES.S2_MEME_SNAP} durationInFrames={24}>
        <Audio src={staticFile('audio/sfx_v2/vine_boom.mp3')} volume={0.48} />
      </Sequence>

      {/* Scene 3 SFX: Whoosh + Impact + Crack plafon retak keras */}
      <Sequence from={V53_SCENES.S3_TILT_CRACK.start} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V53_CUES.S3_IMPACT} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.44} />
      </Sequence>
      <Sequence from={V53_CUES.S3_CRACK_SFX} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.46} />
      </Sequence>

      {/* Scene 4 SFX: Whoosh + Crack tembok terbelah */}
      <Sequence from={V53_SCENES.S4_SAG_DOOR.start} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V53_CUES.S4_CRACK_SFX} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.46} />
      </Sequence>

      {/* Scene 5 SFX: Whoosh + Pop beban & kolom hijau */}
      <Sequence from={V53_SCENES.S5_XRAY_LOAD.start} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V53_CUES.S5_OK_POP} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>

      {/* Scene 6 SFX: Whoosh + Pop pill CTA */}
      <Sequence from={V53_SCENES.S6_ORBIT_COMPARE.start} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V53_CUES.S6_CTA_POP} durationInFrames={10}>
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
          camera={{ position: [6.8, 5.4, 11.6], fov: 46, near: 0.1, far: 300 }}
          gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
        >
          <color attach="background" args={[V53_COLORS.skyMid]} />
          <fog attach="fog" args={[V53_COLORS.fog, 28, 76]} />

          {/* Latar studio terang gradien */}
          <mesh position={[0, 4.5, -24]}>
            <planeGeometry args={[84, 84]} />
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

          {inS1 && <S1HookHouse3D frame={frame} />}
          {inS2 && <S2MemeBobok3D frame={frame} />}
          {inS3 && <S3TiltCrackCeiling3D frame={frame} />}
          {inS4 && <S4SideDeflection3D frame={frame} />}
          {inS5 && <S5XrayLoadPath3D frame={frame} />}
          {inS6 && <S6OrbitCompareHouse3D frame={frame} />}
        </ThreeCanvas>
      </AbsoluteFill>

      {/* Scene 1: Label sorot tiang tengah */}
      <FloatingBadge
        label="TIANG DI TENGAH RUANGAN"
        tone="amber"
        startFrame={V53_CUES.S1_HIGHLIGHT_COL}
        endFrame={V53_SCENES.S2_MEME_BOBOK.start}
        y={215}
        fontSize={38}
        pulse
      />

      {/* Scene 2: Meme #1 Freeze-Frame Slam */}
      <MemeEstetikOverlay startFrame={V53_CUES.S2_MEME_SNAP} endFrame={V53_SCENES.S3_TILT_CRACK.start} />

      {/* Scene 3: Label Plafon Retak Keras */}
      <FloatingBadge
        label="PLAFON RETAK KERAS! ⚡"
        tone="danger"
        startFrame={V53_CUES.S3_LABEL_POP}
        endFrame={V53_SCENES.S4_SAG_DOOR.start}
        y={215}
        fontSize={42}
        pulse
      />

      {/* Scene 4: Badge Pintu Macet + Meme #2 Pop-up */}
      <MemeAutoMiringOverlay startFrame={V53_CUES.S4_MEME2_POP} endFrame={V53_SCENES.S5_XRAY_LOAD.start} />
      <FloatingBadge
        label="PINTU MACET!"
        tone="danger"
        startFrame={V53_CUES.S4_DOOR_JAM}
        endFrame={V53_CUES.S4_MEME2_POP}
        y={220}
        fontSize={42}
      />

      {/* Scene 5: Label Beban Tanpa Tumpuan -> Kolom Struktur Utama */}
      <FloatingBadge
        label="BEBAN TANPA TUMPUAN! ❌"
        tone="danger"
        startFrame={V53_CUES.S5_RED_POP}
        endFrame={V53_CUES.S5_RESTORE_COL}
        y={215}
        fontSize={38}
        pulse
      />
      <FloatingBadge
        label="KOLOM STRUKTUR UTAMA ✅"
        tone="ok"
        startFrame={V53_CUES.S5_OK_POP}
        endFrame={V53_SCENES.S6_ORBIT_COMPARE.start}
        y={215}
        fontSize={38}
      />

      {/* Scene 6: Dual label komparasi + Pill CTA bersih (TANPA layar gelap!) */}
      <DualCompareLabels
        leftLabel="ASAL BOBOK 💀"
        rightLabel="CEK STRUKTUR DULU ✅"
        leftTone="danger"
        rightTone="ok"
        startFrame={V53_SCENES.S6_ORBIT_COMPARE.start + 6}
        endFrame={VIDEO53_TOTAL_FRAMES}
        y={318}
        fontSize={29}
      />
      <CleanCtaPill startFrame={V53_CUES.S6_CTA_POP} />

      {/* Subtitle Karaoke V2 (TANPA Kotak Hitam, Flex columnGap: 20 rowGap: 10, Aktif #FACC15) */}
      <KaraokeSubtitleV2 subtitles={SUBTITLES} />
    </AbsoluteFill>
  );
};

export const VIDEO53_FPS_EXPORT = VIDEO53_FPS;
