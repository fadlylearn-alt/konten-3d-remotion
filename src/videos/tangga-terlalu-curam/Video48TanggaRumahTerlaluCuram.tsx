import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_48.subtitles';
import {
  CompareStairsOrbitScene3D,
  MacroFormulaScene3D,
  MorphStairScene3D,
  SideElevationSlipScene3D,
  SteepHouseDiorama3D,
} from './StairModels3D';
import {
  ComparisonOverlayV2,
  FloatingLabel,
  FormulaCardOverlay,
  IdealSpecOverlay,
  KaraokeSubtitleV2,
  MemeAmanBosOverlay,
  MemeSlipPopOverlay,
} from './OverlayUI';
import { getSkyTexture, V48_COLORS } from './textures';
import { V48_CUES, V48_SCENES, VIDEO48_FPS, VIDEO48_TOTAL_FRAMES } from './timeline';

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

export const Video48TanggaRumahTerlaluCuram: React.FC = () => {
  const frame = useCurrentFrame();
  const skyTex = getSkyTexture();

  const inS1 = frame < V48_SCENES.S2_MEME_AMAN.start;
  const inS2 = frame >= V48_SCENES.S2_MEME_AMAN.start && frame < V48_SCENES.S3_SIDE_SLIP.start;
  const inS3 = frame >= V48_SCENES.S3_SIDE_SLIP.start && frame < V48_SCENES.S4_RUMUS_MACRO.start;
  const inS4 = frame >= V48_SCENES.S4_RUMUS_MACRO.start && frame < V48_SCENES.S5_MORPH_IDEAL.start;
  const inS5 = frame >= V48_SCENES.S5_MORPH_IDEAL.start && frame < V48_SCENES.S6_COMPARE_ORBIT.start;
  const inS6 = frame >= V48_SCENES.S6_COMPARE_ORBIT.start;

  const isMemeFreeze = frame >= V48_CUES.S2_MEME_SNAP && frame < V48_SCENES.S3_SIDE_SLIP.start;

  /* ----------------- 6 Variasi Angle Kamera Kontras & Smooth ----------------- */
  let camPos: Vec3 = [5.8, 3.2, 13.8];
  let lookAt: Vec3 = [0.2, 2.8, 0.0];
  let fov = 48;

  if (inS1) {
    // Scene 1: Isometrik menyapu naik menyorot tangga super curam 60°
    const t = ease(frame, 0, V48_SCENES.S1_HOOK.end);
    camPos = [lerp(6.2, 4.1, t), lerp(3.0, 6.1, t), lerp(14.0, 12.2, t)];
    lookAt = [lerp(0.2, 0.4, t), lerp(2.7, 4.2, t), 0.0];
    fov = 48;
  } else if (inS2) {
    // Scene 2: Transisi singkat lalu SNAP ZOOM-IN dramatis + screen shake saat "AMAN BOS!"
    if (frame < V48_CUES.S2_MEME_SNAP) {
      const t = ease(frame, V48_SCENES.S2_MEME_AMAN.start, V48_CUES.S2_MEME_SNAP);
      camPos = [lerp(4.4, 4.8, t), lerp(5.4, 3.6, t), lerp(12.2, 11.4, t)];
      lookAt = [0.3, lerp(3.9, 3.2, t), 0.0];
      fov = 46;
    } else {
      const snapT = interpolate(frame, [V48_CUES.S2_MEME_SNAP, V48_CUES.S2_MEME_SNAP + 4], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      });
      const shakeDecay = Math.max(0, 1 - (frame - V48_CUES.S2_MEME_SNAP) / 16);
      const shakeX = Math.sin(frame * 3.8) * 0.11 * shakeDecay;
      const shakeY = Math.cos(frame * 4.5) * 0.08 * shakeDecay;
      camPos = [lerp(4.8, 2.5, snapT) + shakeX, lerp(3.6, 3.0, snapT) + shakeY, lerp(11.4, 6.9, snapT)];
      lookAt = [lerp(0.3, -0.25, snapT), lerp(3.2, 2.75, snapT), 0.2];
      fov = lerp(46, 41, snapT);
    }
  } else if (inS3) {
    // Scene 3: Side Elevation 90° datar + punch-in saat tumit melayang & mengikuti selip
    const punchT = ease(frame, V48_CUES.S3_HEEL_WARN - 12, V48_CUES.S3_SLIP_START);
    const slipFollowT = ease(frame, V48_CUES.S3_SLIP_START, V48_SCENES.S3_SIDE_SLIP.end);
    const bonkShake =
      frame >= V48_CUES.S3_SLIP_SFX + 6 && frame < V48_CUES.S3_SLIP_SFX + 18
        ? Math.sin(frame * 3.4) * 0.07 * (1 - (frame - (V48_CUES.S3_SLIP_SFX + 6)) / 12)
        : 0;
    camPos = [
      lerp(0.0, 0.25, punchT) - slipFollowT * 0.65 + bonkShake,
      lerp(4.3, 5.2, punchT) - slipFollowT * 1.45 + bonkShake * 0.6,
      lerp(15.6, 11.6, punchT) + slipFollowT * 1.4,
    ];
    lookAt = [lerp(0.0, 0.1, punchT) - slipFollowT * 0.65, lerp(4.1, 4.9, punchT) - slipFollowT * 1.6, 0.0];
    fov = 38;
  } else if (inS4) {
    // Scene 4: Macro Close-Up 3/4 ke 2 anak tangga potongan cross-section
    const t = ease(frame, V48_SCENES.S4_RUMUS_MACRO.start, V48_SCENES.S4_RUMUS_MACRO.end);
    camPos = [lerp(3.2, 1.85, t), lerp(3.45, 2.65, t), lerp(8.8, 7.9, t)];
    lookAt = [lerp(0.25, 0.3, t), 1.25, 0.25];
    fov = 44;
  } else if (inS5) {
    // Scene 5: Side-Angled 3/4 mengikuti transformasi morph 60° -> 35°
    const t = ease(frame, V48_SCENES.S5_MORPH_IDEAL.start, V48_SCENES.S5_MORPH_IDEAL.end);
    camPos = [lerp(1.7, 3.6, t), lerp(3.8, 3.4, t), lerp(12.6, 15.6, t)];
    lookAt = [lerp(-0.4, 0.75, t), lerp(2.8, 1.95, t), 0.0];
    fov = 46;
  } else if (inS6) {
    // Scene 6: Orbit & Zoom-In dinamis tanpa henti sampai frame akhir
    const t = interpolate(frame, [V48_SCENES.S6_COMPARE_ORBIT.start, VIDEO48_TOTAL_FRAMES], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.quad),
    });
    const angle = lerp(-0.34, 0.36, t);
    const radius = lerp(21.6, 17.8, t);
    camPos = [Math.sin(angle) * radius, lerp(4.8, 3.6, t), Math.cos(angle) * radius];
    lookAt = [0.0, lerp(1.9, 1.55, t), 0.0];
    fov = 50;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: V48_COLORS.skyMid }}>
      {/* VO Utama (Volume 1.0) */}
      <Audio src={staticFile(AUDIO_SRC)} volume={1.0} />

      {/* BGM Pulse Tipis (0.10, otomatis dip ke 0.02 selama 0.8s pas Meme Freeze-Frame, fade-out 0.35s akhir) */}
      <Audio
        src={staticFile('audio/sfx_v2/bgm_pulse.mp3')}
        loop
        volume={(f) => {
          const memeDip = interpolate(
            f,
            [V48_CUES.S2_MEME_SNAP - 2, V48_CUES.S2_MEME_SNAP + 2, V48_CUES.S2_MEME_SNAP + 22, V48_CUES.S2_MEME_SNAP + 28],
            [0.10, 0.02, 0.02, 0.10],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          );
          const endFade = interpolate(f, [VIDEO48_TOTAL_FRAMES - 10, VIDEO48_TOTAL_FRAMES], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return memeDip * endFade;
        }}
      />

      {/* SFX Impact (Hook Frame 2) */}
      <Sequence from={V48_CUES.S1_IMPACT} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.44} />
      </Sequence>

      {/* SFX Meme #1: Vine Boom tepat saat "AMAN BOS!" (f 147) */}
      <Sequence from={V48_CUES.S2_MEME_SNAP} durationInFrames={22}>
        <Audio src={staticFile('audio/sfx_v2/vine_boom.mp3')} volume={0.48} />
      </Sequence>

      {/* SFX Whoosh (Transisi antar scene cepat) */}
      <Sequence from={V48_SCENES.S3_SIDE_SLIP.start} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V48_SCENES.S4_RUMUS_MACRO.start} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V48_SCENES.S5_MORPH_IDEAL.start} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V48_SCENES.S6_COMPARE_ORBIT.start} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>

      {/* SFX Meme #2: Comic Slip saat sepatu tergelincir di pijakan sempit */}
      <Sequence from={V48_CUES.S3_SLIP_SFX} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/comic_slip.mp3')} volume={0.46} />
      </Sequence>

      {/* SFX Pop (Rumus Emas, Ideal 35° Pas, Pill CTA) */}
      <Sequence from={V48_CUES.S4_FORMULA_POP} durationInFrames={8}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.40} />
      </Sequence>
      <Sequence from={V48_CUES.S5_SAFE_BADGE} durationInFrames={8}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V48_CUES.S6_PILL} durationInFrames={8}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.40} />
      </Sequence>

      {/* Kanvas 3D Full-Bleed 9:16 Terang & Bersih (dengan filter desaturasi singkat saat Meme Freeze-Frame) */}
      <AbsoluteFill
        style={{
          filter: isMemeFreeze ? 'grayscale(75%) contrast(1.22)' : 'none',
        }}
      >
        <ThreeCanvas
          width={1080}
          height={1920}
          shadows
          camera={{ position: [5.8, 3.2, 13.8], fov: 48, near: 0.1, far: 300 }}
          gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
        >
          <color attach="background" args={[V48_COLORS.skyMid]} />
          <fog attach="fog" args={[V48_COLORS.fog, 32, 80]} />

          {/* Latar studio/langit gradien terang */}
          <mesh position={[0, 3.5, -24]}>
            <planeGeometry args={[76, 76]} />
            <meshBasicMaterial map={skyTex} />
          </mesh>

          {/* 3-Point Lighting Tajam + Bayangan Lembut */}
          <hemisphereLight args={['#FFFFFF', '#94A3B8', 1.2]} />
          <directionalLight
            position={[-7, 16, 12]}
            intensity={1.75}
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
          <directionalLight position={[11, 8, -6]} intensity={0.78} color="#E0F2FE" />
          <directionalLight position={[0, 10, -10]} intensity={0.58} color="#FEF3C7" />

          <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

          {(inS1 || inS2) && <SteepHouseDiorama3D frame={frame} />}
          {inS3 && <SideElevationSlipScene3D frame={frame} />}
          {inS4 && <MacroFormulaScene3D frame={frame} />}
          {inS5 && <MorphStairScene3D frame={frame} />}
          {inS6 && <CompareStairsOrbitScene3D frame={frame} />}
        </ThreeCanvas>
      </AbsoluteFill>

      {/* Scene 1 Badge Merah Atas */}
      <FloatingLabel
        label="TANGGA UJI NYALI! (60°)"
        tone="danger"
        startFrame={V48_CUES.S1_BADGE}
        endFrame={V48_SCENES.S1_HOOK.end}
        y={210}
        fontSize={38}
      />

      {/* Scene 2 Meme #1 Freeze-Frame Stamp & POV */}
      <MemeAmanBosOverlay
        startFrame={V48_CUES.S2_MEME_SNAP}
        endFrame={V48_SCENES.S3_SIDE_SLIP.start}
      />

      {/* Scene 3 Peringatan Tumit Melayang + Meme #2 RIP Tulang Ekor */}
      <FloatingLabel
        label="TUMIT MELAYANG! (>45°)"
        tone="danger"
        startFrame={V48_CUES.S3_HEEL_WARN}
        endFrame={V48_CUES.S3_SLIP_START}
        y={210}
        fontSize={36}
        blink
      />
      <MemeSlipPopOverlay
        startFrame={V48_CUES.S3_RIP_POP}
        endFrame={V48_SCENES.S4_RUMUS_MACRO.start}
      />

      {/* Scene 4 Kartu Rumus Blondel 2t + l = 60–65 cm */}
      <FormulaCardOverlay
        startFrame={V48_CUES.S4_FORMULA_POP}
        dimTStart={V48_CUES.S4_DIM_T_START}
        dimLStart={V48_CUES.S4_DIM_L_START}
        endFrame={V48_SCENES.S5_MORPH_IDEAL.start}
      />

      {/* Scene 5 Spec Ideal 35° + Centang Hijau */}
      <IdealSpecOverlay
        startFrame={V48_CUES.S5_MORPH_START}
        safeBadgeFrame={V48_CUES.S5_SAFE_BADGE}
        endFrame={V48_SCENES.S6_COMPARE_ORBIT.start}
      />

      {/* Scene 6 Komparasi + Meme Closing Pill (TANPA Latar Gelap) */}
      {inS6 && (
        <ComparisonOverlayV2
          startFrame={V48_SCENES.S6_COMPARE_ORBIT.start}
          pillStartFrame={V48_CUES.S6_PILL}
        />
      )}

      {/* Subtitle Karaoke V2 (TANPA Kotak Hitam, Flex Gap Rapi Anti-Nempel, Aktif #FACC15) */}
      <KaraokeSubtitleV2 subtitles={SUBTITLES} />
    </AbsoluteFill>
  );
};

export const VIDEO48_FPS_EXPORT = VIDEO48_FPS;
