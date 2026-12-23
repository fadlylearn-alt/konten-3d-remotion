import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_55.subtitles';
import {
  S1HookCornerColumn3D,
  S2XrayCrossSectionAndBreak3D,
  S3SolutionShaft3D,
  S4ComparisonOrbit3D,
} from './ColumnModels3D';
import {
  CleanCtaPill,
  DualCompareBadges,
  FloatingBadge,
  KaraokeSubtitleV2,
} from './OverlayUI';
import { getSkyTexture, V55_COLORS } from './textures';
import { V55_CUES, V55_SCENES, VIDEO55_FPS, VIDEO55_TOTAL_FRAMES } from './timeline';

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

export const Video55PipaDalamKolomBeton: React.FC = () => {
  const frame = useCurrentFrame();
  const skyTex = getSkyTexture();

  const inS1 = frame < V55_SCENES.S2_XRAY_BREAK.start;
  const inS2 = frame >= V55_SCENES.S2_XRAY_BREAK.start && frame < V55_SCENES.S3_SOLUTION.start;
  const inS3 = frame >= V55_SCENES.S3_SOLUTION.start && frame < V55_SCENES.S4_CLOSING.start;
  const inS4 = frame >= V55_SCENES.S4_CLOSING.start;

  /* ----------------- Koreografi Kamera Halus 4 Babak ----------------- */
  let camPos: Vec3 = [3.6, 3.6, 8.8];
  let lookAt: Vec3 = [0.0, 2.4, 0.0];
  let fov = 46;

  if (inS1) {
    // Hook: sudut rumah + kolom dibobok -> zoom sedikit ke pipa 3" -> pull up saat panah beban muncul
    const t = ease(frame, 0, V55_CUES.S1_STOP_BADGE);
    const t2 = ease(frame, V55_CUES.S1_STOP_BADGE, V55_SCENES.S2_XRAY_BREAK.start);
    const boomShake =
      frame >= V55_CUES.S1_STOP_BOOM_SFX && frame < V55_CUES.S1_STOP_BOOM_SFX + 14
        ? Math.sin(frame * 4.5) * 0.1 * (1 - (frame - V55_CUES.S1_STOP_BOOM_SFX) / 14)
        : 0;
    camPos = [
      lerp(lerp(3.8, 1.9, t), 2.8, t2) + boomShake,
      lerp(lerp(3.6, 2.9, t), 4.2, t2) + boomShake * 0.4,
      lerp(lerp(8.9, 6.9, t), 9.2, t2),
    ];
    lookAt = [lerp(-0.1, -0.25, t), lerp(2.6, 2.85, t2), -0.3];
    fov = lerp(46, 44, t);
  } else if (inS2) {
    if (frame < V55_CUES.S2_LOAD_PHASE - 10) {
      // Zoom top-down isometrik ke potongan horizontal penampang kolom
      const t = ease(frame, V55_SCENES.S2_XRAY_BREAK.start, V55_CUES.S2_STIRRUP_CUT + 20);
      camPos = [lerp(2.6, 1.9, t), lerp(5.8, 6.3, t), lerp(5.4, 3.85, t)];
      lookAt = [0.0, 1.45, 0.0];
      fov = lerp(45, 42, t);
    } else {
      // Kamera depan-miring menampilkan seluruh kolom X-Ray saat ditekan beban & patah getas
      const t = ease(frame, V55_CUES.S2_LOAD_PHASE - 10, V55_SCENES.S3_SOLUTION.start);
      const snapShake =
        frame >= V55_CUES.S2_BREAK_SNAP && frame < V55_CUES.S2_BREAK_SNAP + 18
          ? Math.sin(frame * 5.2) * 0.14 * (1 - (frame - V55_CUES.S2_BREAK_SNAP) / 18)
          : 0;
      const quakeCam =
        frame >= V55_CUES.S2_QUAKE_START && frame < V55_CUES.S2_BREAK_SNAP
          ? Math.sin(frame * 0.95) * 0.07
          : 0;
      camPos = [lerp(2.8, 1.8, t) + snapShake + quakeCam, lerp(3.4, 3.0, t) + snapShake * 0.4, lerp(9.2, 8.2, t)];
      lookAt = [0.0, 2.75, 0.0];
      fov = 45;
    }
  } else if (inS3) {
    // Solusi Benar: kolom utuh -> pipa keluar & diklem -> boks gipsum menutup -> geser dikit ke dinding bata
    const t = ease(frame, V55_SCENES.S3_SOLUTION.start, V55_CUES.S3_GYPSUM_CLOSE);
    const t2 = ease(frame, V55_CUES.S3_GYPSUM_CLOSE, V55_SCENES.S4_CLOSING.start);
    camPos = [
      lerp(lerp(-1.9, 1.6, t), 3.1, t2),
      lerp(lerp(3.2, 2.95, t), 2.9, t2),
      lerp(lerp(8.6, 7.6, t), 8.8, t2),
    ];
    lookAt = [lerp(lerp(-0.2, 0.35, t), 0.75, t2), 2.6, -0.2];
    fov = 45;
  } else if (inS4) {
    // Closing: Orbit halus side-by-side ❌ vs ✅
    const t = interpolate(frame, [V55_SCENES.S4_CLOSING.start, VIDEO55_TOTAL_FRAMES], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.quad),
    });
    const angle = lerp(-0.34, 0.34, t);
    const radius = lerp(10.6, 9.5, t);
    camPos = [Math.sin(angle) * radius, lerp(3.6, 3.1, t), Math.cos(angle) * radius];
    lookAt = [0.0, 2.65, 0.0];
    fov = 45;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: V55_COLORS.skyMid }}>
      {/* VO Utama (Volume 1.0) */}
      <Audio src={staticFile(AUDIO_SRC)} volume={1.0} />

      {/* BGM Pulse Halus (0.09, fade out mulus 14 frame terakhir) */}
      <Audio
        src={staticFile('audio/sfx_v2/bgm_pulse.mp3')}
        loop
        volume={(f) => {
          const endFade = interpolate(f, [VIDEO55_TOTAL_FRAMES - 14, VIDEO55_TOTAL_FRAMES], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return 0.09 * endFade;
        }}
      />

      {/* Scene 1 SFX */}
      <Sequence from={V55_CUES.S1_IMPACT} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V55_CUES.S1_PIPE_POP_SFX} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V55_CUES.S1_STOP_BOOM_SFX} durationInFrames={18}>
        <Audio src={staticFile('audio/sfx_v2/vine_boom.mp3')} volume={0.45} />
      </Sequence>

      {/* Scene 2 SFX */}
      <Sequence from={V55_SCENES.S2_XRAY_BREAK.start} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V55_CUES.S2_STIRRUP_CRACK_SFX} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.44} />
      </Sequence>
      <Sequence from={V55_CUES.S2_BREAK_CRACK_SFX} durationInFrames={18}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.52} />
      </Sequence>
      <Sequence from={V55_CUES.S2_BREAK_IMPACT_SFX} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.48} />
      </Sequence>

      {/* Scene 3 SFX */}
      <Sequence from={V55_SCENES.S3_SOLUTION.start} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V55_CUES.S3_CLAMP_POP_SFX} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V55_CUES.S3_SHAFT_POP_SFX} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>

      {/* Scene 4 SFX */}
      <Sequence from={V55_SCENES.S4_CLOSING.start} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.36} />
      </Sequence>
      <Sequence from={V55_CUES.S4_CTA_POP} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>

      {/* Kanvas 3D Studio Terang-Modern Bersih (9:16) */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [3.8, 3.6, 8.9], fov: 46, near: 0.1, far: 250 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[V55_COLORS.skyMid]} />
        <fog attach="fog" args={[V55_COLORS.fog, 24, 72]} />

        {/* Latar studio terang gradien */}
        <mesh position={[0, 4.5, -26]}>
          <planeGeometry args={[86, 86]} />
          <meshBasicMaterial map={skyTex} />
        </mesh>

        {/* 3-Point Lighting + Bayangan Lembut */}
        <hemisphereLight args={['#FFFFFF', '#94A3B8', 1.32]} />
        <directionalLight
          position={[-6, 16, 11]}
          intensity={1.78}
          color="#FFFFFF"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={1}
          shadow-camera-far={52}
          shadow-camera-left={-11}
          shadow-camera-right={11}
          shadow-camera-top={11}
          shadow-camera-bottom={-11}
          shadow-bias={-0.0005}
        />
        <directionalLight position={[10, 8, -6]} intensity={0.82} color="#E0F2FE" />
        <directionalLight position={[0, 10, -10]} intensity={0.58} color="#FEF3C7" />

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

        {inS1 && <S1HookCornerColumn3D frame={frame} />}
        {inS2 && <S2XrayCrossSectionAndBreak3D frame={frame} />}
        {inS3 && <S3SolutionShaft3D frame={frame} />}
        {inS4 && <S4ComparisonOrbit3D frame={frame} />}
      </ThreeCanvas>

      {/* Scene 1 Badges */}
      <FloatingBadge
        label="BAHAYA STRUKTUR!"
        tone="danger"
        startFrame={V55_CUES.S1_STOP_BADGE}
        endFrame={V55_SCENES.S2_XRAY_BREAK.start}
        y={216}
        fontSize={42}
        pulse
      />

      {/* Scene 2 Badges */}
      <FloatingBadge
        label="PENAMPANG MENYUSUT DRASTIS"
        tone="amber"
        startFrame={V55_CUES.S2_SHRINK_BADGE}
        endFrame={V55_CUES.S2_STIRRUP_CUT - 2}
        y={216}
        fontSize={34}
      />
      <FloatingBadge
        label="IKATAN BEGEL TERPUTUS! ⚠️"
        tone="danger"
        startFrame={V55_CUES.S2_STIRRUP_CUT}
        endFrame={V55_CUES.S2_BREAK_SNAP - 2}
        y={216}
        fontSize={36}
        pulse
      />
      <FloatingBadge
        label="PATAH GETAS DI JALUR PIPA! 💥"
        tone="danger"
        startFrame={V55_CUES.S2_BREAK_SNAP}
        endFrame={V55_SCENES.S3_SOLUTION.start}
        y={216}
        fontSize={35}
        pulse
      />

      {/* Scene 3 Badges */}
      <FloatingBadge
        label="DILARANG DI KOLOM / BALOK ❌"
        tone="slate"
        startFrame={V55_CUES.S3_BAN_BADGE}
        endFrame={V55_CUES.S3_SHAFT_BADGE - 2}
        y={216}
        fontSize={34}
      />
      <FloatingBadge
        label="LEWAT SHAFT / BOKS TERPISAH"
        tone="ok"
        startFrame={V55_CUES.S3_SHAFT_BADGE}
        endFrame={V55_CUES.S3_BRICK_OPTION - 2}
        y={216}
        fontSize={34}
      />
      <FloatingBadge
        label="ATAU DI DINDING BATA NON-STRUKTUR"
        tone="info"
        startFrame={V55_CUES.S3_BRICK_OPTION}
        endFrame={V55_SCENES.S4_CLOSING.start}
        y={216}
        fontSize={32}
      />

      {/* Scene 4 Comparison Badges + Clean CTA Pill (TANPA layar gelap!) */}
      <DualCompareBadges
        leftLabel="❌ TANAM DI KOLOM"
        rightLabel="✅ SHAFT TERPISAH"
        startFrame={V55_CUES.S4_COMPARE_BADGES}
        endFrame={VIDEO55_TOTAL_FRAMES}
        y={326}
      />
      <CleanCtaPill startFrame={V55_CUES.S4_CTA_POP} />

      {/* Subtitle Karaoke V2 (TANPA Kotak Hitam) */}
      <KaraokeSubtitleV2 subtitles={SUBTITLES} />
    </AbsoluteFill>
  );
};

export const VIDEO55_FPS_EXPORT = VIDEO55_FPS;
