import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_49.subtitles';
import {
  S1HookDiorama3D,
  S2MemeSemenScene3D,
  S3ThermalMacroScene3D,
  S4PeelStickScene3D,
  S5TwoLayersMacroScene3D,
  S6AffiliateOrbitScene3D,
} from './RoofTapeModels3D';
import {
  AffiliateFloatingCardV2,
  FloatingLabel,
  KaraokeSubtitleV2,
  MemeKolamRenangOverlay,
  MemeTebalBosOverlay,
} from './OverlayUI';
import { getSkyTexture, V49_COLORS } from './textures';
import { V49_CUES, V49_SCENES, VIDEO49_FPS, VIDEO49_TOTAL_FRAMES } from './timeline';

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

export const Video49TambalAtapBocorPakaiSemen: React.FC = () => {
  const frame = useCurrentFrame();
  const skyTex = getSkyTexture();

  const inS1 = frame < V49_SCENES.S2_MEME_SEMEN.start;
  const inS2 = frame >= V49_SCENES.S2_MEME_SEMEN.start && frame < V49_SCENES.S3_THERMAL_MACRO.start;
  const inS3 = frame >= V49_SCENES.S3_THERMAL_MACRO.start && frame < V49_SCENES.S4_PEEL_STICK.start;
  const inS4 = frame >= V49_SCENES.S4_PEEL_STICK.start && frame < V49_SCENES.S5_TWO_LAYERS_RAIN.start;
  const inS5 = frame >= V49_SCENES.S5_TWO_LAYERS_RAIN.start && frame < V49_SCENES.S6_AFFILIATE_ORBIT.start;
  const inS6 = frame >= V49_SCENES.S6_AFFILIATE_ORBIT.start;

  const isMemeFreeze = frame >= V49_CUES.S1_MEME_SNAP && frame < V49_SCENES.S2_MEME_SEMEN.start;
  const isS3Heat = inS3 && frame < V49_CUES.S3_RAIN_START;
  const isS3Rain = inS3 && frame >= V49_CUES.S3_RAIN_START;

  /* ----------------- 6 Variasi Angle Kamera Kontras & Smooth ----------------- */
  let camPos: Vec3 = [6.4, 4.6, 11.8];
  let lookAt: Vec3 = [0.0, 1.9, 0.0];
  let fov = 46;

  if (inS1) {
    // Scene 1: Isometrik Cutaway menyapu masuk, lalu SNAP ZOOM-IN ke ember meluap saat "kolam renang"
    if (frame < V49_CUES.S1_MEME_SNAP) {
      const t = ease(frame, 0, V49_CUES.S1_MEME_SNAP);
      camPos = [lerp(6.6, 5.2, t), lerp(4.8, 3.7, t), lerp(12.2, 10.2, t)];
      lookAt = [lerp(0.0, -0.15, t), lerp(2.05, 1.45, t), 0.0];
      fov = 46;
    } else {
      const snapT = interpolate(frame, [V49_CUES.S1_MEME_SNAP, V49_CUES.S1_MEME_SNAP + 4], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      });
      const shakeDecay = Math.max(0, 1 - (frame - V49_CUES.S1_MEME_SNAP) / 14);
      const sx = Math.sin(frame * 3.9) * 0.09 * shakeDecay;
      const sy = Math.cos(frame * 4.4) * 0.07 * shakeDecay;
      camPos = [lerp(5.2, 1.9, snapT) + sx, lerp(3.7, 2.25, snapT) + sy, lerp(10.2, 4.85, snapT)];
      lookAt = [lerp(-0.15, -0.35, snapT), lerp(1.45, 0.45, snapT), lerp(0.0, 0.25, snapT)];
      fov = lerp(46, 40, snapT);
    }
  } else if (inS2) {
    // Scene 2: Low-Angle 3/4 menyorot sambungan seng & pipa talang + recoil saat semen lepas
    const t = ease(frame, V49_SCENES.S2_MEME_SEMEN.start, V49_SCENES.S3_THERMAL_MACRO.start);
    const popShake =
      frame >= V49_CUES.S2_SEMEN_POP_OFF && frame < V49_CUES.S2_SEMEN_POP_OFF + 12
        ? Math.sin(frame * 3.6) * 0.08 * (1 - (frame - V49_CUES.S2_SEMEN_POP_OFF) / 12)
        : 0;
    camPos = [lerp(4.6, 3.1, t) + popShake, lerp(0.15, 0.6, t) + popShake * 0.5, lerp(8.6, 7.5, t)];
    lookAt = [lerp(0.95, 1.15, t), 0.78, 0.0];
    fov = 44;
  } else if (inS3) {
    // Scene 3: Macro Cross-Section Side Cutaway (muai-susut logam vs retak semen)
    const t = ease(frame, V49_SCENES.S3_THERMAL_MACRO.start, V49_SCENES.S4_PEEL_STICK.start);
    const crackShake =
      frame >= V49_CUES.S3_CRACK_SNAP && frame < V49_CUES.S3_CRACK_SNAP + 12
        ? Math.sin(frame * 4.1) * 0.07 * (1 - (frame - V49_CUES.S3_CRACK_SNAP) / 12)
        : 0;
    camPos = [lerp(0.35, -0.35, t) + crackShake, lerp(2.15, 1.65, t), lerp(9.2, 7.8, t)];
    lookAt = [0.0, 0.9, 0.0];
    fov = 40;
  } else if (inS4) {
    // Scene 4: Top-Down Angled Shot super bersih mengikuti gulungan lakban menutup celah
    const t = ease(frame, V49_SCENES.S4_PEEL_STICK.start, V49_SCENES.S5_TWO_LAYERS_RAIN.start);
    camPos = [lerp(-1.25, 1.15, t), lerp(8.2, 7.4, t), lerp(4.8, 4.3, t)];
    lookAt = [lerp(-0.2, 0.25, t), 0.4, 0.0];
    fov = 44;
  } else if (inS5) {
    // Scene 5: Side Elevation Macro Cutaway 2 lapisan cerdas + tes hujan
    const t = ease(frame, V49_SCENES.S5_TWO_LAYERS_RAIN.start, V49_SCENES.S6_AFFILIATE_ORBIT.start);
    camPos = [lerp(0.65, -0.55, t), lerp(1.95, 1.65, t), lerp(7.4, 7.1, t)];
    lookAt = [0.0, 0.95, 0.0];
    fov = 40;
  } else if (inS6) {
    // Scene 6: Dynamic Orbit + Zoom ke turntable produk di tengah-bawah agar bersih dari kartu produk atas & subtitle bawah
    const t = interpolate(frame, [V49_SCENES.S6_AFFILIATE_ORBIT.start, VIDEO49_TOTAL_FRAMES], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.quad),
    });
    const angle = lerp(-0.36, 0.42, t);
    const radius = lerp(7.6, 6.2, t);
    camPos = [Math.sin(angle) * radius, lerp(3.35, 2.85, t), Math.cos(angle) * radius];
    lookAt = [0.0, lerp(1.95, 1.8, t), 0.0];
    fov = 46;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: V49_COLORS.skyMid }}>
      {/* VO Utama (Volume 1.0) */}
      <Audio src={staticFile(AUDIO_SRC)} volume={1.0} />

      {/* BGM Pulse Tipis (0.10, dip ke 0.02 selama 0.8s saat Meme Freeze-Frame, fade-out 0.35s akhir) */}
      <Audio
        src={staticFile('audio/sfx_v2/bgm_pulse.mp3')}
        loop
        volume={(f) => {
          const memeDip = interpolate(
            f,
            [V49_CUES.S1_MEME_SNAP - 2, V49_CUES.S1_MEME_SNAP + 2, V49_CUES.S1_MEME_SNAP + 22, V49_CUES.S1_MEME_SNAP + 28],
            [0.10, 0.02, 0.02, 0.10],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          );
          const endFade = interpolate(f, [VIDEO49_TOTAL_FRAMES - 10, VIDEO49_TOTAL_FRAMES], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return memeDip * endFade;
        }}
      />

      {/* SFX Hook Impact (Frame 2) */}
      <Sequence from={V49_CUES.S1_IMPACT} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.44} />
      </Sequence>

      {/* SFX Water Drip ke Ember (Scene 1 & Scene 3 bocor) */}
      <Sequence from={V49_CUES.S1_DRIP_1} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/water_drip.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V49_CUES.S1_DRIP_2} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/water_drip.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V49_CUES.S1_DRIP_3} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/water_drip.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V49_CUES.S1_MEME_SNAP} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/water_drip.mp3')} volume={0.40} />
      </Sequence>
      <Sequence from={V49_CUES.S3_LEAK_DRIP} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/water_drip.mp3')} volume={0.40} />
      </Sequence>

      {/* SFX Meme #1: Vine Boom tepat saat "kolam renang" (f 155) */}
      <Sequence from={V49_CUES.S1_MEME_SNAP} durationInFrames={22}>
        <Audio src={staticFile('audio/sfx_v2/vine_boom.mp3')} volume={0.48} />
      </Sequence>

      {/* SFX Whoosh (Transisi antar scene) */}
      <Sequence from={V49_SCENES.S2_MEME_SEMEN.start} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V49_SCENES.S3_THERMAL_MACRO.start} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V49_SCENES.S4_PEEL_STICK.start} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V49_SCENES.S5_TWO_LAYERS_RAIN.start} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V49_SCENES.S6_AFFILIATE_ORBIT.start} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>

      {/* SFX Crack (Semen terlepas di Scene 2 & Retak pecah di Scene 3) */}
      <Sequence from={V49_CUES.S2_SEMEN_POP_OFF} durationInFrames={15}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.45} />
      </Sequence>
      <Sequence from={V49_CUES.S3_CRACK_SNAP} durationInFrames={15}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.46} />
      </Sequence>

      {/* SFX Pop (Lakban menempel, Foil 120°C, Kedap Air, CTA Card) */}
      <Sequence from={V49_CUES.S4_BADGE_POP} durationInFrames={8}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V49_CUES.S5_FOIL_BADGE} durationInFrames={8}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.40} />
      </Sequence>
      <Sequence from={V49_CUES.S5_SAFE_BADGE} durationInFrames={8}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V49_CUES.S6_CTA_POP} durationInFrames={8}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>

      {/* Kanvas 3D Full-Bleed 9:16 Terang & Bersih */}
      <AbsoluteFill
        style={{
          filter: isMemeFreeze ? 'grayscale(65%) contrast(1.18)' : 'none',
        }}
      >
        <ThreeCanvas
          width={1080}
          height={1920}
          shadows
          camera={{ position: [6.4, 4.6, 11.8], fov: 46, near: 0.1, far: 300 }}
          gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
        >
          <color attach="background" args={[V49_COLORS.skyMid]} />
          <fog attach="fog" args={[V49_COLORS.fog, 28, 76]} />

          {/* Latar studio terang gradien */}
          <mesh position={[0, 3.5, -24]}>
            <planeGeometry args={[76, 76]} />
            <meshBasicMaterial map={skyTex} />
          </mesh>

          {/* 3-Point Lighting Tajam + Bayangan Lembut (dinamis hangat/dingin di Scene 3) */}
          <hemisphereLight args={[isS3Heat ? '#FFF7ED' : '#FFFFFF', '#94A3B8', 1.25]} />
          <directionalLight
            position={[-7, 16, 12]}
            intensity={isS3Heat ? 1.95 : 1.75}
            color={isS3Heat ? '#FFEDD5' : isS3Rain ? '#DBEAFE' : '#FFFFFF'}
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
          <directionalLight position={[11, 8, -6]} intensity={0.82} color="#E0F2FE" />
          <directionalLight position={[0, 10, -10]} intensity={0.62} color="#FEF3C7" />

          <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

          {inS1 && <S1HookDiorama3D frame={frame} />}
          {inS2 && <S2MemeSemenScene3D frame={frame} />}
          {inS3 && <S3ThermalMacroScene3D frame={frame} />}
          {inS4 && <S4PeelStickScene3D frame={frame} />}
          {inS5 && <S5TwoLayersMacroScene3D frame={frame} />}
          {inS6 && <S6AffiliateOrbitScene3D frame={frame} />}
        </ThreeCanvas>
      </AbsoluteFill>

      {/* Scene 1 Meme #1 Slam: KOLAM RENANG INDOOR 🪣💀 */}
      <MemeKolamRenangOverlay startFrame={V49_CUES.S1_MEME_SNAP} endFrame={V49_SCENES.S2_MEME_SEMEN.start} />

      {/* Scene 2 Meme #2 Stiker Miring + Badge Lepas */}
      <MemeTebalBosOverlay startFrame={V49_CUES.S2_MEME_STICKER} endFrame={V49_CUES.S2_SEMEN_POP_OFF} />
      <FloatingLabel
        label="SEMEN LEPAS DARI LOGAM!"
        tone="danger"
        startFrame={V49_CUES.S2_SEMEN_POP_OFF}
        endFrame={V49_SCENES.S3_THERMAL_MACRO.start}
        y={210}
      />

      {/* Scene 3 Callouts Thermal Expansion */}
      <FloatingLabel
        label="PANAS SIANG ☀️ · LOGAM MEMUAI"
        tone="amber"
        startFrame={V49_CUES.S3_HEAT_START}
        endFrame={V49_CUES.S3_RAIN_START}
        y={195}
      />
      <FloatingLabel
        label="HUJAN DINGIN 🌧️ · MENYUSUT"
        tone="info"
        startFrame={V49_CUES.S3_RAIN_START}
        endFrame={V49_CUES.S3_CRACK_SNAP}
        y={195}
      />
      <FloatingLabel
        label="BEDA MUAI-SUSUT = RETAK!"
        tone="danger"
        startFrame={V49_CUES.S3_CRACK_SNAP}
        endFrame={V49_SCENES.S4_PEEL_STICK.start}
        y={195}
      />

      {/* Scene 4 Badge Peel & Stick */}
      <FloatingLabel
        label="TEMPEL INSTAN · RAPAT 100%"
        tone="ok"
        startFrame={V49_CUES.S4_BADGE_POP}
        endFrame={V49_SCENES.S5_TWO_LAYERS_RAIN.start}
        y={195}
      />

      {/* Scene 5 Badges 2 Lapisan & Tes Hujan */}
      <FloatingLabel
        label="ALUMINIUM FOIL · TAHAN 120°C"
        tone="amber"
        startFrame={V49_CUES.S5_FOIL_BADGE}
        endFrame={V49_CUES.S5_RAIN_TEST_START}
        y={195}
      />
      <FloatingLabel
        label="KEDAP AIR 100% ✅"
        tone="ok"
        startFrame={V49_CUES.S5_SAFE_BADGE}
        endFrame={V49_SCENES.S6_AFFILIATE_ORBIT.start}
        y={195}
      />

      {/* Scene 6 Bright Floating Affiliate Product Card (TANPA LAYAR GELAP!) */}
      {inS6 && (
        <AffiliateFloatingCardV2
          startFrame={V49_CUES.S6_CARD_ENTER}
          ctaPopFrame={V49_CUES.S6_CTA_POP}
        />
      )}

      {/* Subtitle Karaoke V2 (TANPA Kotak Hitam, Flex columnGap: 16 rowGap: 8, Aktif #FACC15) */}
      <KaraokeSubtitleV2 subtitles={SUBTITLES} />
    </AbsoluteFill>
  );
};

export const VIDEO49_FPS_EXPORT = VIDEO49_FPS;
