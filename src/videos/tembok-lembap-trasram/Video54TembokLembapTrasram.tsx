import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_54.subtitles';
import {
  S1HookWall3D,
  S2CapillaryXray3D,
  S3SolutionTrasram3D,
  S4ClosingCleanWall3D,
} from './WallModels3D';
import {
  CleanCtaPill,
  DualSpecBadges,
  FloatingBadge,
  KaraokeSubtitleV2,
} from './OverlayUI';
import { getSkyTexture, V54_COLORS } from './textures';
import { V54_CUES, V54_SCENES, VIDEO54_FPS, VIDEO54_TOTAL_FRAMES } from './timeline';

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

export const Video54TembokLembapTrasram: React.FC = () => {
  const frame = useCurrentFrame();
  const skyTex = getSkyTexture();

  const inS1 = frame < V54_SCENES.S2_CAPILLARY_XRAY.start;
  const inS2 = frame >= V54_SCENES.S2_CAPILLARY_XRAY.start && frame < V54_SCENES.S3_SOLUTION.start;
  const inS3 = frame >= V54_SCENES.S3_SOLUTION.start && frame < V54_SCENES.S4_CLOSING.start;
  const inS4 = frame >= V54_SCENES.S4_CLOSING.start;

  /* ----------------- Koreografi Kamera Halus 4 Babak ----------------- */
  let camPos: Vec3 = [3.6, 3.1, 8.8];
  let lookAt: Vec3 = [0.0, 2.0, 0.0];
  let fov = 45;

  if (inS1) {
    // Scene 1: Dinding rumah bersih -> mendekat ke area bawah yang lembap & rontok -> sedikit shake saat rontok
    const t = ease(frame, 0, V54_CUES.S1_NOT_PAINT_BADGE);
    const t2 = ease(frame, V54_CUES.S1_NOT_PAINT_BADGE, V54_SCENES.S2_CAPILLARY_XRAY.start);
    const shake =
      frame >= V54_CUES.S1_PEEL_CRACK_SFX && frame < V54_CUES.S1_PEEL_CRACK_SFX + 14
        ? Math.sin(frame * 4.6) * 0.08 * (1 - (frame - V54_CUES.S1_PEEL_CRACK_SFX) / 14)
        : 0;
    camPos = [
      lerp(lerp(3.2, 1.4, t), -1.8, t2) + shake,
      lerp(lerp(3.0, 1.9, t), 1.65, t2) + shake * 0.4,
      lerp(lerp(8.6, 6.4, t), 5.6, t2),
    ];
    lookAt = [0.0, lerp(lerp(2.1, 1.35, t), 1.25, t2), -0.35];
    fov = lerp(46, 42, t);
  } else if (inS2) {
    // Scene 2: X-Ray cutaway dari depan -> zoom pori mikro -> glide ke kanan saat garam mendorong cat keluar
    if (frame < V54_CUES.S2_SALT_PHASE) {
      const t = ease(frame, V54_SCENES.S2_CAPILLARY_XRAY.start, V54_CUES.S2_SALT_PHASE);
      camPos = [lerp(2.8, 0.6, t), lerp(2.8, 2.25, t), lerp(8.4, 6.4, t)];
      lookAt = [0.0, lerp(2.1, 2.15, t), 0.3];
      fov = lerp(45, 42, t);
    } else {
      const t = ease(frame, V54_CUES.S2_SALT_PHASE, V54_SCENES.S3_SOLUTION.start);
      const popShake =
        frame >= V54_CUES.S2_BLISTER_CRACK_SFX && frame < V54_CUES.S2_BLISTER_CRACK_SFX + 14
          ? Math.sin(frame * 4.8) * 0.09 * (1 - (frame - V54_CUES.S2_BLISTER_CRACK_SFX) / 14)
          : 0;
      camPos = [lerp(2.2, 4.4, t) + popShake, lerp(2.4, 2.35, t), lerp(6.8, 5.4, t)];
      lookAt = [lerp(0.2, 0.72, t), 2.25, 0.15];
      fov = lerp(42, 40, t);
    }
  } else if (inS3) {
    // Scene 3: Trasram 1:2 (30-50 cm) dengan ruler 3D -> geser halus ke tahap renovasi waterproofing semen
    if (frame < V54_CUES.S3_RENOV_START) {
      const t = ease(frame, V54_SCENES.S3_SOLUTION.start, V54_CUES.S3_RENOV_START);
      camPos = [lerp(-2.2, 1.4, t), lerp(2.7, 2.2, t), lerp(8.2, 6.8, t)];
      lookAt = [lerp(-0.1, -0.25, t), lerp(2.05, 1.85, t), 0.2];
      fov = 44;
    } else {
      const t = ease(frame, V54_CUES.S3_RENOV_START, V54_SCENES.S4_CLOSING.start);
      camPos = [lerp(2.6, -1.2, t), lerp(2.5, 2.2, t), lerp(7.8, 6.8, t)];
      lookAt = [0.0, 2.0, 0.2];
      fov = 44;
    }
  } else if (inS4) {
    // Scene 4: Orbit lembut mengelilingi dinding bersih & cutaway lapisan trasram + waterproofing
    const t = interpolate(frame, [V54_SCENES.S4_CLOSING.start, VIDEO54_TOTAL_FRAMES], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.quad),
    });
    const angle = lerp(-0.42, 0.42, t);
    const radius = lerp(8.6, 7.6, t);
    camPos = [Math.sin(angle) * radius, lerp(2.9, 2.5, t), Math.cos(angle) * radius];
    lookAt = [0.0, 2.05, 0.0];
    fov = 44;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: V54_COLORS.skyMid }}>
      {/* VO Utama (Volume 1.0) */}
      <Audio src={staticFile(AUDIO_SRC)} volume={1.0} />

      {/* BGM Pulse Halus (0.09, fade out mulus 12 frame terakhir) */}
      <Audio
        src={staticFile('audio/sfx_v2/bgm_pulse.mp3')}
        loop
        volume={(f) => {
          const endFade = interpolate(f, [VIDEO54_TOTAL_FRAMES - 14, VIDEO54_TOTAL_FRAMES], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return 0.09 * endFade;
        }}
      />

      {/* Scene 1 SFX */}
      <Sequence from={V54_CUES.S1_IMPACT} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.36} />
      </Sequence>
      <Sequence from={V54_CUES.S1_PEEL_CRACK_SFX} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.46} />
      </Sequence>
      <Sequence from={V54_CUES.S1_PEEL_POP_SFX} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V54_CUES.S1_CAP_POP_SFX} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>

      {/* Scene 2 SFX */}
      <Sequence from={V54_SCENES.S2_CAPILLARY_XRAY.start} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V54_CUES.S2_WATER_DRIP_SFX} durationInFrames={22}>
        <Audio src={staticFile('audio/sfx_v2/water_drip.mp3')} volume={0.4} />
      </Sequence>
      <Sequence from={V54_CUES.S2_BLISTER_CRACK_SFX} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.48} />
      </Sequence>
      <Sequence from={V54_CUES.S2_BLISTER_IMPACT_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.42} />
      </Sequence>

      {/* Scene 3 SFX */}
      <Sequence from={V54_SCENES.S3_SOLUTION.start} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V54_CUES.S3_TRASRAM_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>
      <Sequence from={V54_CUES.S3_STRIP_CRACK_SFX} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.4} />
      </Sequence>
      <Sequence from={V54_CUES.S3_WP_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>

      {/* Scene 4 SFX */}
      <Sequence from={V54_SCENES.S4_CLOSING.start} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.36} />
      </Sequence>
      <Sequence from={V54_CUES.S4_CTA_POP} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>

      {/* Kanvas 3D Full-Bleed 9:16 Studio Terang-Modern Bersih */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [3.2, 3.0, 8.6], fov: 46, near: 0.1, far: 250 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[V54_COLORS.skyMid]} />
        <fog attach="fog" args={[V54_COLORS.fog, 24, 70]} />

        {/* Latar studio terang gradien */}
        <mesh position={[0, 4.5, -24]}>
          <planeGeometry args={[84, 84]} />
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
        <directionalLight position={[10, 8, -6]} intensity={0.82} color="#E0F2FE" />
        <directionalLight position={[0, 10, -10]} intensity={0.58} color="#FEF3C7" />

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

        {inS1 && <S1HookWall3D frame={frame} />}
        {inS2 && <S2CapillaryXray3D frame={frame} />}
        {inS3 && <S3SolutionTrasram3D frame={frame} />}
        {inS4 && <S4ClosingCleanWall3D frame={frame} />}
      </ThreeCanvas>

      {/* Scene 1 Badges */}
      <FloatingBadge
        label="BUKAN SALAH MEREK CAT!"
        tone="amber"
        startFrame={V54_CUES.S1_NOT_PAINT_BADGE}
        endFrame={V54_CUES.S1_CAP_BADGE - 2}
        y={220}
        fontSize={36}
      />
      <FloatingBadge
        label="EFEK KAPILARITAS! ⚠️"
        tone="danger"
        startFrame={V54_CUES.S1_CAP_BADGE}
        endFrame={V54_SCENES.S2_CAPILLARY_XRAY.start}
        y={220}
        fontSize={40}
        pulse
      />

      {/* Scene 2 Badges */}
      <FloatingBadge
        label="PORI MIKRO = TISU KERING"
        tone="info"
        startFrame={V54_CUES.S2_TISU_BADGE}
        endFrame={V54_CUES.S2_SOIL_WARN - 2}
        y={218}
        fontSize={35}
      />
      <FloatingBadge
        label="TANPA PENGHALANG KEDAP AIR ❌"
        tone="danger"
        startFrame={V54_CUES.S2_SOIL_WARN}
        endFrame={V54_CUES.S2_SALT_PHASE - 2}
        y={218}
        fontSize={33}
        pulse
      />
      <FloatingBadge
        label="KRISTAL GARAM DORONG CAT! 💥"
        tone="danger"
        startFrame={V54_CUES.S2_PRESSURE_ARROWS}
        endFrame={V54_SCENES.S3_SOLUTION.start}
        y={218}
        fontSize={34}
        pulse
      />

      {/* Scene 3 Badges */}
      <FloatingBadge
        label="TRASRAM 1:2 (KEDAP AIR) ✅"
        tone="slate"
        startFrame={V54_CUES.S3_TRASRAM_BADGE}
        endFrame={V54_CUES.S3_RULER_IN - 2}
        y={218}
        fontSize={35}
      />
      <FloatingBadge
        label="TINGGI 30–50 CM DARI LANTAI"
        tone="ok"
        startFrame={V54_CUES.S3_RULER_IN}
        endFrame={V54_CUES.S3_RENOV_START - 2}
        y={218}
        fontSize={34}
      />
      <FloatingBadge
        label="KUPAS PLESTER LAMA"
        tone="amber"
        startFrame={V54_CUES.S3_STRIP_START}
        endFrame={V54_CUES.S3_WP_BADGE - 2}
        y={218}
        fontSize={36}
      />
      <FloatingBadge
        label="WATERPROOFING SEMEN ✅"
        tone="info"
        startFrame={V54_CUES.S3_WP_BADGE}
        endFrame={V54_SCENES.S4_CLOSING.start}
        y={218}
        fontSize={36}
      />

      {/* Scene 4 Dual Spec Badges + Clean CTA Pill (TANPA layar gelap!) */}
      <DualSpecBadges
        leftLabel="TRASRAM 30–50 CM"
        rightLabel="WATERPROOFING SEMEN"
        startFrame={V54_CUES.S4_BADGES_IN}
        endFrame={VIDEO54_TOTAL_FRAMES}
        y={324}
      />
      <CleanCtaPill startFrame={V54_CUES.S4_CTA_POP} />

      {/* Subtitle Karaoke V2 (TANPA Kotak Hitam) */}
      <KaraokeSubtitleV2 subtitles={SUBTITLES} />
    </AbsoluteFill>
  );
};

export const VIDEO54_FPS_EXPORT = VIDEO54_FPS;
