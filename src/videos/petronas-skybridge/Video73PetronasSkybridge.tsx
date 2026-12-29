import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SRT_END_SEC, SUBTITLES } from '../../data/video_73.subtitles';
import {
  BEARING_CENTER_Y,
  POCKET_FLOOR_Y,
  SKYBRIDGE_LEVEL41_Y,
  SLIDE_MAX_DX,
  SWAY_MAX_DX,
  SWAY_MAX_DZ,
} from './constants';
import { KualaLumpurEnvironment3D } from './KualaLumpurEnvironment3D';
import { CleanCtaPill, FloatingBadge, KaraokeSubtitleV2, MeterPill, TechCalloutTag } from './OverlayUI';
import { PetronasTowers3D } from './PetronasTowers3D';
import { SlidingJointHero3D } from './SlidingJointHero3D';
import { SphericalBearingHero3D } from './SphericalBearingHero3D';
import { V73_COLORS } from './textures';
import { V73_CUES, V73_SCENES, VIDEO73_FPS, VIDEO73_TOTAL_FRAMES } from './timeline';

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

export const Video73PetronasSkybridge: React.FC = () => {
  const frame = useCurrentFrame();

  /* ---------------- Environment Mood Transitions ---------------- */
  const goldenMix = ease(frame, V73_CUES.S5_GOLDEN_START, V73_CUES.S5_GOLDEN_END);
  const blueprintMix = ease(frame, V73_CUES.S5_BLUEPRINT_START, V73_CUES.S5_BLUEPRINT_END);

  const fogColor = new THREE.Color(V73_COLORS.fogDay)
    .lerp(new THREE.Color(V73_COLORS.fogGolden), goldenMix)
    .getStyle();

  /* ---------------- Structural Motion & Simulation Parameters ---------------- */
  // Wind streamlines active throughout Scene 2
  const windIn = ease(frame, V73_SCENES.S2_SWAY_DANGER.start, V73_SCENES.S2_SWAY_DANGER.start + 35);
  const windOut = ease(frame, V73_SCENES.S3_BEARING.start - 20, V73_SCENES.S3_BEARING.start + 15, 1, 0);
  const windMix = frame < V73_SCENES.S3_BEARING.start - 20 ? windIn : windOut;

  // Out-of-phase independent tower sway (dramatic yet realistic in Scene 2, gentle in Hero Scene 1)
  let t1Dx = 0;
  let t1Dz = 0;
  let t2Dx = 0;
  let t2Dz = 0;
  if (frame >= V73_SCENES.S2_SWAY_DANGER.start && frame < V73_SCENES.S3_BEARING.start) {
    const phase = (frame - V73_SCENES.S2_SWAY_DANGER.start) * 0.055;
    const amp = ease(frame, V73_SCENES.S2_SWAY_DANGER.start, V73_SCENES.S2_SWAY_DANGER.start + 45);
    t1Dx = Math.sin(phase) * SWAY_MAX_DX * amp;
    t2Dx = Math.sin(phase + Math.PI * 0.92) * SWAY_MAX_DX * amp;
    t1Dz = Math.cos(phase * 0.85) * SWAY_MAX_DZ * amp;
    t2Dz = -Math.cos(phase * 0.85) * SWAY_MAX_DZ * amp;
  } else if (frame >= V73_SCENES.S3_BEARING.start && frame < V73_SCENES.S4_SLIDING.start) {
    // Gentle opposing harmonic sway so spherical bearing visibly rotates smoothly!
    const phase = (frame - V73_SCENES.S3_BEARING.start) * 0.065;
    t1Dx = Math.sin(phase) * 0.34;
    t2Dx = -Math.sin(phase) * 0.34;
    t1Dz = Math.cos(phase * 0.7) * 0.28;
    t2Dz = -Math.cos(phase * 0.7) * 0.28;
  }

  // Rigid weld danger mode & fracture crack (Scene 2 second half, resets cleanly at Scene 3!)
  const rigidIn = ease(frame, V73_CUES.S2_RIGID_START, V73_CUES.S2_RIGID_START + 35);
  const rigidReset = ease(frame, V73_CUES.S3_RESET_START, V73_CUES.S3_RESET_END, 1, 0);
  const rigidModeMix = frame < V73_CUES.S3_RESET_START ? rigidIn : rigidReset;

  const crackIn = ease(frame, V73_CUES.S2_CRACK_START, V73_CUES.S2_CRACK_END);
  const crackReset = ease(frame, V73_CUES.S3_RESET_START, V73_CUES.S3_RESET_END, 1, 0);
  const crackMix = frame < V73_CUES.S3_RESET_START ? crackIn : crackReset;

  // Spherical bearing cutaway (Hero Scene 1)
  const bearingOpen = ease(frame, V73_CUES.S3_CUTAWAY_START, V73_CUES.S3_CUTAWAY_END);
  const bearingClose = ease(frame, V73_SCENES.S4_SLIDING.start - 18, V73_SCENES.S4_SLIDING.start + 15, 1, 0);
  const bearingCutawayMix = frame < V73_SCENES.S4_SLIDING.start - 18 ? bearingOpen : bearingClose;
  const bearingHighlightMix =
    frame >= V73_CUES.S3_HINGE_PILL_IN && frame < V73_SCENES.S4_SLIDING.start
      ? ease(frame, V73_CUES.S3_HINGE_PILL_IN, V73_CUES.S3_HINGE_PILL_IN + 20)
      : 0;

  // Bearing rotation angles respond organically to tower relative motion
  const relRotZ = (t2Dx - t1Dx) * 0.42;
  const relRotX = (t2Dz - t1Dz) * 0.36;

  // Sliding expansion joint cutaway (Hero Scene 2 — benchmark ep68!)
  const slidingVisibleMix =
    frame >= V73_SCENES.S4_SLIDING.start - 10 && frame < V73_SCENES.S5_CLOSING.start + 10
      ? Math.min(
          ease(frame, V73_SCENES.S4_SLIDING.start - 10, V73_SCENES.S4_SLIDING.start + 18),
          ease(frame, V73_SCENES.S5_CLOSING.start - 10, V73_SCENES.S5_CLOSING.start + 10, 1, 0)
        )
      : 0;

  const hidePocketFacade = frame >= V73_SCENES.S4_SLIDING.start + 6 && frame < V73_SCENES.S5_CLOSING.start - 4;

  // Smooth sinusoidal ±30 cm bridge gliding motion in Hero Scene 2
  const bridgeSlideX =
    frame >= V73_SCENES.S4_SLIDING.start && frame < V73_SCENES.S5_CLOSING.start
      ? Math.sin((frame - V73_CUES.S4_SLIDE_START) * 0.085) * SLIDE_MAX_DX
      : 0;

  /* ---------------- 5-Scene Vertical 9:16 Camera Choreography ---------------- */
  let camPos: Vec3 = [12, 22, 74];
  let lookAt: Vec3 = [0, 44, 0];
  let fov = 56;

  if (frame < V73_SCENES.S2_SWAY_DANGER.start) {
    // Scene 1: Sweeping low-angle hero climb revealing twin Rub el Hizb towers & Skybridge at 170 m
    const t = ease(frame, 0, V73_SCENES.S2_SWAY_DANGER.start);
    camPos = [lerp(13, -6, t), lerp(20, 41, t), lerp(76, 68, t)];
    lookAt = [0, lerp(45, 41.5, t), 0];
    fov = lerp(58, 54, t);
  } else if (frame < V73_SCENES.S3_BEARING.start) {
    // Scene 2: Wide clear frame showing both towers swaying out-of-phase + rigid fracture flash
    const tIn = ease(frame, V73_SCENES.S2_SWAY_DANGER.start, V73_SCENES.S2_SWAY_DANGER.start + 70);
    const tCrackZoom = ease(frame, V73_CUES.S2_RIGID_START, V73_CUES.S2_CRACK_END);
    camPos = [
      lerp(-6, 3.5, tIn) + lerp(0, -1.5, tCrackZoom),
      lerp(41, 42.5, tIn) + lerp(0, -1.0, tCrackZoom),
      lerp(68, 66, tIn) + lerp(0, -16, tCrackZoom),
    ];
    lookAt = [0, lerp(41.5, 41.0, tIn), 0];
    fov = lerp(54, 52, tCrackZoom);
  } else if (frame < V73_SCENES.S4_SLIDING.start) {
    // Scene 3: Crisp hero zoom directly onto central Spherical Bearing cutaway below Skybridge
    const tZoom = ease(frame, V73_SCENES.S3_BEARING.start, V73_CUES.S3_CUTAWAY_END + 20);
    const tDrift = ease(frame, V73_CUES.S3_CUTAWAY_END, V73_SCENES.S4_SLIDING.start);
    camPos = [
      lerp(2.0, 0.8, tZoom) + lerp(0, -1.4, tDrift),
      lerp(41.5, BEARING_CENTER_Y + 0.15, tZoom),
      lerp(50, 10.6, tZoom) + lerp(0, -0.8, tDrift),
    ];
    lookAt = [0, lerp(41.0, BEARING_CENTER_Y + 0.05, tZoom), 0];
    fov = lerp(52, 48, tZoom);
  } else if (frame < V73_SCENES.S5_CLOSING.start) {
    // Scene 4: Tight front-open cutaway close-up of Tower 1 Level 41 sliding expansion joint pocket!
    const tSlideCam = ease(frame, V73_SCENES.S4_SLIDING.start, V73_SCENES.S4_SLIDING.start + 34);
    const tDrift = ease(frame, V73_CUES.S4_SLIDE_START, V73_SCENES.S5_CLOSING.start);
    camPos = [
      lerp(-0.6, -9.15, tSlideCam) + lerp(0, -0.45, tDrift),
      lerp(BEARING_CENTER_Y + 0.15, POCKET_FLOOR_Y + 1.35, tSlideCam),
      lerp(9.8, 10.8, tSlideCam) + lerp(0, -0.4, tDrift),
    ];
    lookAt = [
      lerp(0, -9.42, tSlideCam),
      lerp(BEARING_CENTER_Y + 0.05, POCKET_FLOOR_Y + 1.05, tSlideCam),
      0,
    ];
    fov = lerp(48, 48, tSlideCam);
  } else {
    // Scene 5: Graceful golden-hour pull-back orbit showcasing the iconic Skybridge & Twin Spires
    const tOut = ease(frame, V73_SCENES.S5_CLOSING.start, V73_CUES.S5_GOLDEN_END + 30);
    const tOrbit = interpolate(
      frame,
      [V73_SCENES.S5_CLOSING.start, VIDEO73_TOTAL_FRAMES],
      [0, 1],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad) }
    );
    const angle = lerp(-0.26, 0.24, tOrbit);
    const radius = lerp(18, 72, tOut);
    camPos = [
      Math.sin(angle) * radius,
      lerp(POCKET_FLOOR_Y + 1.5, 44.0, tOut),
      Math.cos(angle) * radius,
    ];
    lookAt = [lerp(-9.4, 0, tOut), lerp(SKYBRIDGE_LEVEL41_Y, 44.0, tOut), 0];
    fov = lerp(48, 56, tOut);
  }

  return (
    <AbsoluteFill style={{ backgroundColor: fogColor }}>
      {/* Main Voiceover (volume 1.0) */}
      <Audio src={staticFile(AUDIO_SRC)} volume={1.0} />

      {/* Subtle BGM Pulse with smooth 14-frame outro fade */}
      <Audio
        src={staticFile('audio/sfx_v2/bgm_pulse.mp3')}
        loop
        volume={(f) => {
          const endFade = interpolate(f, [VIDEO73_TOTAL_FRAMES - 14, VIDEO73_TOTAL_FRAMES], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return 0.075 * endFade;
        }}
      />

      {/* Scene 1 SFX */}
      <Sequence from={V73_CUES.S1_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V73_CUES.S1_NO_BOLT_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>

      {/* Scene 2 SFX (Wind Sway + Rigid Fracture Crack/Impact) */}
      <Sequence from={V73_CUES.S2_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.40} />
      </Sequence>
      <Sequence from={V73_CUES.S2_CRACK_SFX} durationInFrames={18}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.56} />
      </Sequence>
      <Sequence from={V73_CUES.S2_IMPACT_SFX} durationInFrames={20}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.52} />
      </Sequence>

      {/* Scene 3 SFX (Spherical Bearing Cutaway) */}
      <Sequence from={V73_CUES.S3_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V73_CUES.S3_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.46} />
      </Sequence>

      {/* Scene 4 SFX (Sliding Expansion Joint ±30 CM) */}
      <Sequence from={V73_CUES.S4_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V73_CUES.S4_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.46} />
      </Sequence>

      {/* Scene 5 SFX (Golden Hour Closing + CTA) */}
      <Sequence from={V73_CUES.S5_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V73_CUES.S5_CTA_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.46} />
      </Sequence>

      {/* 3D Canvas — Petronas Twin Towers Kuala Lumpur (V3.5, friendly to --gl=swangle) */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [12, 22, 74], fov: 56, near: 0.2, far: 480 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[fogColor]} />
        <fog attach="fog" args={[fogColor, 95, 255]} />

        {/* Natural Daylight -> Golden Hour Key Lighting with crisp shadows */}
        <hemisphereLight
          args={[
            goldenMix > 0.35 ? '#FDE6C4' : '#E0F2FE',
            goldenMix > 0.35 ? '#7A5B47' : '#52735B',
            1.18,
          ]}
        />
        <directionalLight
          position={[44, 78, 52]}
          intensity={lerp(1.95, 2.25, goldenMix)}
          color={goldenMix > 0.35 ? '#FFD49A' : '#FFFDF5'}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={10}
          shadow-camera-far={200}
          shadow-camera-left={-36}
          shadow-camera-right={36}
          shadow-camera-top={95}
          shadow-camera-bottom={-10}
          shadow-bias={-0.0007}
        />
        {/* Crisp front fill light so stainless steel ribs & mechanical cutaways stay sharp */}
        <directionalLight position={[-30, 48, 42]} intensity={0.82} color="#EBF6FF" />

        {/* Local cutaway detail rim light for Spherical Bearing & Sliding Pocket */}
        <pointLight
          position={[0, BEARING_CENTER_Y + 0.5, 4.2]}
          intensity={bearingCutawayMix * 1.35}
          distance={12}
          color="#F0F9FF"
        />
        <pointLight
          position={[-9.5, POCKET_FLOOR_Y + 1.4, 4.6]}
          intensity={slidingVisibleMix * 1.45}
          distance={12}
          color="#E0F2FE"
        />

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

        <KualaLumpurEnvironment3D goldenMix={goldenMix} blueprintMix={blueprintMix} />

        <PetronasTowers3D
          frame={frame}
          goldenMix={goldenMix}
          windMix={windMix}
          t1Dx={t1Dx}
          t1Dz={t1Dz}
          t2Dx={t2Dx}
          t2Dz={t2Dz}
          rigidModeMix={rigidModeMix}
          crackMix={crackMix}
          bridgeSlideX={bridgeSlideX}
          hidePocketFacade={hidePocketFacade}
        />

        <SphericalBearingHero3D
          frame={frame}
          cutawayMix={bearingCutawayMix}
          rotZ={relRotZ}
          rotX={relRotX}
          highlightMix={bearingHighlightMix}
        />

        <SlidingJointHero3D
          frame={frame}
          visibleMix={slidingVisibleMix}
          slideX={bridgeSlideX}
        />
      </ThreeCanvas>

      {/* ==================== SCENE 1: HOOK OUTDOOR MEGAH ==================== */}
      <TechCalloutTag
        label="PETRONAS SKYBRIDGE · 170 M"
        sublabel="Lantai 41 & 42 · Kuala Lumpur, Malaysia"
        tone="info"
        startFrame={V73_CUES.S1_TITLE_IN}
        endFrame={V73_CUES.S1_NO_BOLT_IN - 4}
        y={200}
      />
      <FloatingBadge
        label="TIDAK DIBAUT MATI!"
        tone="danger"
        startFrame={V73_CUES.S1_NO_BOLT_IN}
        endFrame={V73_CUES.S1_SPAN_IN - 4}
        y={204}
        fontSize={34}
        pulse
      />
      <TechCalloutTag
        label="BENTANG 58 METER"
        sublabel="Sengaja Dibiarkan Bisa Bergeser Bebas"
        tone="amber"
        startFrame={V73_CUES.S1_SPAN_IN}
        endFrame={V73_SCENES.S2_SWAY_DANGER.start}
        y={200}
      />

      {/* ==================== SCENE 2: SWAY & BAHAYA SAMBUNGAN KAKU ==================== */}
      <TechCalloutTag
        label="GOYANG BERLAWANAN ARAH"
        sublabel="Angin Kencang Memicu Ayunan Tak Serempak"
        tone="amber"
        startFrame={V73_CUES.S2_WIND_IN}
        endFrame={V73_CUES.S2_RIGID_BADGE_IN - 4}
        y={200}
      />
      <TechCalloutTag
        label="SIMULASI: SAMBUNGAN KAKU"
        sublabel="Gaya Tarik & Puntir Menumpuk di Ujung Jembatan"
        tone="danger"
        startFrame={V73_CUES.S2_RIGID_BADGE_IN}
        endFrame={V73_CUES.S2_CRACK_BADGE_IN - 4}
        y={200}
        pulse
      />
      <FloatingBadge
        label="PATAH TERKOYAK!"
        tone="danger"
        startFrame={V73_CUES.S2_CRACK_BADGE_IN}
        endFrame={V73_SCENES.S3_BEARING.start}
        y={204}
        fontSize={36}
        pulse
      />

      {/* ==================== SCENE 3: HERO 1 — SPHERICAL BEARING ==================== */}
      <TechCalloutTag
        label="BANTALAN BOLA RAKSASA"
        sublabel="Pertemuan Kaki Baja Miring dari Lantai 29"
        tone="info"
        startFrame={V73_CUES.S3_TITLE_IN}
        endFrame={V73_SCENES.S4_SLIDING.start}
        y={198}
      />
      <MeterPill
        label="HINGE BEBAS ROTASI"
        tone="ok"
        startFrame={V73_CUES.S3_HINGE_PILL_IN}
        endFrame={V73_SCENES.S4_SLIDING.start}
        x={540}
        y={1210}
        fontSize={25}
      />

      {/* ==================== SCENE 4: HERO 2 — SLIDING EXPANSION JOINT ==================== */}
      <TechCalloutTag
        label="SAMBUNGAN GESER KHUSUS"
        sublabel="Bantalan Baja-Teflon di Kantong Lantai 41"
        tone="blueprint"
        startFrame={V73_CUES.S4_TITLE_IN}
        endFrame={V73_CUES.S4_CM_BADGE_IN - 4}
        y={198}
      />
      <TechCalloutTag
        label="GERAK GESER ±30 CM · AMAN 100%"
        sublabel="Meluncur Mulus Tanpa Terasa Pengunjung"
        tone="ok"
        startFrame={V73_CUES.S4_CM_BADGE_IN}
        endFrame={V73_SCENES.S5_CLOSING.start}
        y={198}
        pulse
      />
      <MeterPill
        label="-30 CM  ◄  0  ►  +30 CM"
        tone="ok"
        startFrame={V73_CUES.S4_RULER_PILL_IN}
        endFrame={V73_SCENES.S5_CLOSING.start}
        x={540}
        y={1210}
        fontSize={23}
      />

      {/* ==================== SCENE 5: CLOSING GOLDEN HOUR + BLUEPRINT ==================== */}
      <TechCalloutTag
        label="STRUKTUR FLEKSIBEL ANTI-PATAH"
        sublabel="Bantalan Bola + Sambungan Geser Presisi"
        tone="ok"
        startFrame={V73_CUES.S5_BADGE_IN}
        endFrame={VIDEO73_TOTAL_FRAMES}
        y={196}
      />
      <CleanCtaPill startFrame={V73_CUES.S5_CTA_POP} />

      {/* High-contrast Karaoke Subtitle (consistent ep68 style) */}
      <KaraokeSubtitleV2 subtitles={SUBTITLES} srtEndSec={SRT_END_SEC} />
    </AbsoluteFill>
  );
};

export const VIDEO73_FPS_EXPORT = VIDEO73_FPS;
