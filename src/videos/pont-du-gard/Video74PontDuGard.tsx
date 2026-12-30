import React, { useLayoutEffect, useMemo } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SRT_END_SEC, SUBTITLES } from '../../data/video_74.subtitles';
import { ArchKeystoneCutaway3D } from './ArchKeystoneCutaway3D';
import { ChorobatesHero3D } from './ChorobatesHero3D';
import {
  ARCH_HERO_ORIGIN,
  CHORO_BEAM_Y,
  CHORO_ORIGIN,
  ELEV_ORIGIN,
  T3_SPECUS_TOP_Y,
} from './constants';
import { ElevationProfile3D } from './ElevationProfile3D';
import { GardonValleyEnvironment3D } from './GardonValleyEnvironment3D';
import { CleanCtaPill, FloatingBadge, KaraokeSubtitleV2, MeterPill, TechCalloutTag } from './OverlayUI';
import { PontDuGardAqueduct3D } from './PontDuGardAqueduct3D';
import { V74_COLORS } from './textures';
import { V74_CUES, V74_SCENES, VIDEO74_FPS, VIDEO74_TOTAL_FRAMES } from './timeline';

type Vec3 = [number, number, number];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (frame: number, from: number, to: number, a = 0, b = 1) =>
  interpolate(frame, [from, to], [a, b], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

const SunLightRig3D: React.FC<{ target: Vec3; goldenMix: number }> = ({ target, goldenMix }) => {
  const targetObj = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    targetObj.position.set(target[0], target[1], target[2]);
    targetObj.updateMatrixWorld();
  }, [target, targetObj]);
  return (
    <>
      <primitive object={targetObj} />
      <directionalLight
        target={targetObj}
        position={[target[0] + 34, target[1] + 44, target[2] + 38]}
        intensity={lerp(1.92, 2.24, goldenMix)}
        color={goldenMix > 0.3 ? '#FFD094' : '#FFFBF0'}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={5}
        shadow-camera-far={165}
        shadow-camera-left={-38}
        shadow-camera-right={38}
        shadow-camera-top={48}
        shadow-camera-bottom={-18}
        shadow-bias={-0.0007}
      />
      <directionalLight
        target={targetObj}
        position={[target[0] - 24, target[1] + 22, target[2] + 34]}
        intensity={0.78}
        color="#EBF5FF"
      />
    </>
  );
};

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

export const Video74PontDuGard: React.FC = () => {
  const frame = useCurrentFrame();

  /* ---------------- Environment Mood Transitions ---------------- */
  const goldenMix = ease(frame, V74_CUES.S5_GOLDEN_START, V74_CUES.S5_GOLDEN_END);
  const blueprintMix = ease(frame, V74_CUES.S5_BLUEPRINT_START, V74_CUES.S5_BLUEPRINT_END);

  const fogColor = new THREE.Color(V74_COLORS.fogDay)
    .lerp(new THREE.Color(V74_COLORS.fogGolden), goldenMix)
    .getStyle();

  /* ---------------- Scene 2: Longitudinal Elevation Profile Parameters ---------------- */
  let slopeAngle = -0.055; // gentle ideal Roman slope
  let elevMode: 'ideal' | 'steep' | 'flat' = 'ideal';
  if (frame >= V74_CUES.S2_STEEP_START && frame < V74_CUES.S2_FLAT_START) {
    const tSteepIn = ease(frame, V74_CUES.S2_STEEP_START, V74_CUES.S2_STEEP_START + 26);
    const tSteepOut = ease(frame, V74_CUES.S2_STEEP_END - 16, V74_CUES.S2_STEEP_END + 10, 1, 0);
    const k = frame < V74_CUES.S2_STEEP_END - 16 ? tSteepIn : tSteepOut;
    slopeAngle = lerp(-0.055, -0.255, k);
    elevMode = k > 0.25 ? 'steep' : 'ideal';
  } else if (frame >= V74_CUES.S2_FLAT_START && frame < V74_SCENES.S3_CHOROBATES.start) {
    const tFlatIn = ease(frame, V74_CUES.S2_FLAT_START, V74_CUES.S2_FLAT_START + 24);
    const tFlatOut = ease(frame, V74_CUES.S2_FLAT_END - 10, V74_SCENES.S3_CHOROBATES.start, 1, 0);
    const k = frame < V74_CUES.S2_FLAT_END - 10 ? tFlatIn : tFlatOut;
    slopeAngle = lerp(-0.055, 0.0, k);
    elevMode = k > 0.25 ? 'flat' : 'ideal';
  }
  const dropLineMix = ease(frame, V74_CUES.S2_DROP_PILL_IN - 30, V74_CUES.S2_DROP_PILL_IN + 15);

  /* ---------------- Scene 3: Chorobates Surveying Bench Parameters ---------------- */
  const levelProgress = ease(frame, V74_CUES.S3_PLUMB_SETTLE_START, V74_CUES.S3_PLUMB_SETTLE_END);
  const choroTilt = (1 - levelProgress) * 0.085; // starts tilted ~5 deg, levels smoothly to 0!
  const localChoroFrame = Math.max(0, frame - V74_SCENES.S3_CHOROBATES.start);
  const bobSwing = Math.exp(-localChoroFrame * 0.011) * Math.sin(localChoroFrame * 0.14) * 0.14;
  const sightMix = ease(frame, V74_CUES.S3_SIGHT_BEAM_IN, V74_CUES.S3_SIGHT_BEAM_IN + 34);

  /* ---------------- Scene 4: 49 m Ruler + Keystone Dry-Stone Arch Cutaway ---------------- */
  const rulerMix =
    frame >= V74_CUES.S4_RULER_IN && frame < V74_CUES.S4_CUTAWAY_SWITCH
      ? ease(frame, V74_CUES.S4_RULER_IN, V74_CUES.S4_RULER_IN + 28)
      : 0;
  const assembleProgress = ease(frame, V74_CUES.S4_ASSEMBLE_START, V74_CUES.S4_ASSEMBLE_END);
  const keystoneProgress = ease(
    frame,
    V74_CUES.S4_KEYSTONE_DROP_START,
    V74_CUES.S4_KEYSTONE_LOCK_FRAME,
    0,
    1
  );
  const keystoneLocked = frame >= V74_CUES.S4_KEYSTONE_LOCK_FRAME;
  const forceArrowMix = ease(frame, V74_CUES.S4_FORCE_ARROWS_IN, V74_CUES.S4_FORCE_ARROWS_IN + 26);

  /* ---------------- 5-Scene Vertical 9:16 Camera Choreography ---------------- */
  let camPos: Vec3 = [14, 12, 62];
  let lookAt: Vec3 = [0, 15, 0];
  let fov = 56;
  let lightTarget: Vec3 = [0, 14, 0];

  if (frame < V74_SCENES.S2_ELEVATION.start) {
    // Scene 1: Low glide over Gardon River -> sweeps up to top specus water channel!
    const t = ease(frame, 0, V74_SCENES.S2_ELEVATION.start);
    const tClimb = ease(frame, 230, V74_SCENES.S2_ELEVATION.start);
    camPos = [
      lerp(15, -6, t) + lerp(0, 2, tClimb),
      lerp(4.2, 16.5, t) + lerp(0, 17.2, tClimb),
      lerp(56, 48, t) + lerp(0, -24, tClimb),
    ];
    lookAt = [
      0,
      lerp(14.5, 16.0, t) + lerp(0, T3_SPECUS_TOP_Y - 16.8, tClimb),
      0,
    ];
    fov = lerp(58, 52, tClimb);
    lightTarget = [0, 14, 0];
  } else if (frame < V74_SCENES.S3_CHOROBATES.start) {
    // Scene 2: Clean crisp orthographic-like front elevation diagram framing 50 km profile
    const tDrift = ease(frame, V74_SCENES.S2_ELEVATION.start, V74_SCENES.S3_CHOROBATES.start);
    camPos = [ELEV_ORIGIN[0] + lerp(-1.2, 1.2, tDrift), ELEV_ORIGIN[1] + 1.4, 34.5];
    lookAt = [ELEV_ORIGIN[0], ELEV_ORIGIN[1] + 0.6, ELEV_ORIGIN[2]];
    fov = 48;
    lightTarget = ELEV_ORIGIN;
  } else if (frame < V74_SCENES.S4_ARCH_KEYSTONE.start) {
    // Scene 3: Hero 1 — Close-up orbit across the Roman Chorobates wooden surveying bench
    const tMove = ease(frame, V74_SCENES.S3_CHOROBATES.start, V74_SCENES.S4_ARCH_KEYSTONE.start);
    const tZoom = ease(frame, V74_CUES.S3_WATERPASS_IN - 20, V74_CUES.S3_SIGHT_BEAM_IN + 30);
    camPos = [
      CHORO_ORIGIN[0] + lerp(-2.6, 2.2, tMove) + lerp(0, 1.2, tZoom),
      CHORO_ORIGIN[1] + CHORO_BEAM_Y + lerp(1.5, 0.75, tZoom),
      lerp(11.6, 13.8, tZoom),
    ];
    lookAt = [
      CHORO_ORIGIN[0] + lerp(0.0, 1.35, tZoom),
      CHORO_ORIGIN[1] + CHORO_BEAM_Y - 0.15,
      CHORO_ORIGIN[2],
    ];
    fov = lerp(52, 50, tZoom);
    lightTarget = CHORO_ORIGIN;
  } else if (frame < V74_CUES.S4_CUTAWAY_SWITCH) {
    // Scene 4 Beat 1: Monumental pass across the 3-tier Pont du Gard showing 49 m height ruler
    const t = ease(frame, V74_SCENES.S4_ARCH_KEYSTONE.start, V74_CUES.S4_CUTAWAY_SWITCH);
    camPos = [lerp(-18, 10, t), lerp(14, 18.5, t), lerp(52, 48, t)];
    lookAt = [0, 15.8, 0];
    fov = 54;
    lightTarget = [0, 14, 0];
  } else if (frame < V74_SCENES.S5_CLOSING.start) {
    // Scene 4 Beat 2: True Front-Open Cutaway Single Arch Keystone Assembly!
    const tKey = ease(frame, V74_CUES.S4_KEYSTONE_DROP_START - 20, V74_CUES.S4_KEYSTONE_LOCK_FRAME + 20);
    camPos = [
      ARCH_HERO_ORIGIN[0] + lerp(-1.2, 0.8, tKey),
      ARCH_HERO_ORIGIN[1] + lerp(4.0, 4.4, tKey),
      lerp(20.5, 19.2, tKey),
    ];
    lookAt = [ARCH_HERO_ORIGIN[0], ARCH_HERO_ORIGIN[1] + 4.15, ARCH_HERO_ORIGIN[2]];
    fov = 52;
    lightTarget = ARCH_HERO_ORIGIN;
  } else {
    // Scene 5: Graceful Mediterranean Golden Hour orbit across Gardon River + Blueprint backdrop
    const tOrbit = interpolate(
      frame,
      [V74_SCENES.S5_CLOSING.start, VIDEO74_TOTAL_FRAMES],
      [0, 1],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad) }
    );
    const angle = lerp(-0.30, 0.28, tOrbit);
    const radius = lerp(56, 62, tOrbit);
    camPos = [Math.sin(angle) * radius, lerp(15.5, 17.5, tOrbit), Math.cos(angle) * radius];
    lookAt = [0, 15.6, 0];
    fov = 55;
    lightTarget = [0, 14, 0];
  }

  return (
    <AbsoluteFill style={{ backgroundColor: fogColor }}>
      {/* VO Utama (Volume 1.0) */}
      <Audio src={staticFile(AUDIO_SRC)} volume={1.0} />

      {/* Subtle BGM Pulse with smooth 14-frame outro fade */}
      <Audio
        src={staticFile('audio/sfx_v2/bgm_pulse.mp3')}
        loop
        volume={(f) => {
          const endFade = interpolate(f, [VIDEO74_TOTAL_FRAMES - 14, VIDEO74_TOTAL_FRAMES], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return 0.075 * endFade;
        }}
      />

      {/* Scene 1 SFX */}
      <Sequence from={V74_CUES.S1_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V74_CUES.S1_NO_PUMP_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>

      {/* Scene 2 SFX */}
      <Sequence from={V74_CUES.S2_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.40} />
      </Sequence>
      <Sequence from={V74_CUES.S2_SLOPE_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.45} />
      </Sequence>

      {/* Scene 3 SFX (Chorobates) */}
      <Sequence from={V74_CUES.S3_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V74_CUES.S3_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.46} />
      </Sequence>

      {/* Scene 4 SFX (49 m Pass + Keystone Impact Lock!) */}
      <Sequence from={V74_CUES.S4_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V74_CUES.S4_IMPACT_SFX} durationInFrames={22}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.58} />
      </Sequence>

      {/* Scene 5 SFX (Golden Hour + CTA) */}
      <Sequence from={V74_CUES.S5_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V74_CUES.S5_CTA_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.46} />
      </Sequence>

      {/* 3D Canvas — Full Outdoor Mediterranean Valley + Hero Cutaways (V3.5, --gl=swangle safe) */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [15, 4.2, 56], fov: 56, near: 0.2, far: 480 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[fogColor]} />
        <fog attach="fog" args={[fogColor, 82, 230]} />

        {/* Mediterranean Daylight -> Golden Hour Key Lighting */}
        <hemisphereLight
          args={[
            goldenMix > 0.3 ? '#FDE4BA' : '#DDF0FF',
            goldenMix > 0.3 ? '#7D5B3E' : '#5E6E4A',
            1.15,
          ]}
        />
        <SunLightRig3D target={lightTarget} goldenMix={goldenMix} />

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

        {/* Main World: Gardon Valley + Monumental 3-Tier Pont du Gard Aqueduct */}
        <GardonValleyEnvironment3D
          frame={frame}
          goldenMix={goldenMix}
          blueprintMix={blueprintMix}
          skyCenterY={lightTarget[1]}
        />
        <PontDuGardAqueduct3D frame={frame} goldenMix={goldenMix} rulerMix={rulerMix} />

        {/* Scene 2 Station: Longitudinal Elevation Profile Cutaway */}
        {frame >= V74_SCENES.S2_ELEVATION.start - 5 && frame <= V74_SCENES.S3_CHOROBATES.start + 5 && (
          <ElevationProfile3D
            frame={frame}
            slopeAngle={slopeAngle}
            mode={elevMode}
            dropLineMix={dropLineMix}
          />
        )}

        {/* Scene 3 Station: Hero 1 — Realistic Roman Chorobates Bench */}
        {frame >= V74_SCENES.S3_CHOROBATES.start - 5 && frame <= V74_SCENES.S4_ARCH_KEYSTONE.start + 5 && (
          <ChorobatesHero3D
            frame={frame}
            tiltAngle={choroTilt}
            bobSwing={bobSwing}
            sightMix={sightMix}
          />
        )}

        {/* Scene 4 Beat 2 Station: Hero 2 — Dry-Stone Voussoir & Keystone Cutaway */}
        {frame >= V74_CUES.S4_CUTAWAY_SWITCH - 5 && frame <= V74_SCENES.S5_CLOSING.start + 5 && (
          <ArchKeystoneCutaway3D
            frame={frame}
            assembleProgress={assembleProgress}
            keystoneProgress={keystoneProgress}
            locked={keystoneLocked}
            forceArrowMix={forceArrowMix}
          />
        )}
      </ThreeCanvas>

      {/* ==================== SCENE 1: HOOK OUTDOOR MEGAH ==================== */}
      <TechCalloutTag
        label="PONT DU GARD · 2.000 TAHUN"
        sublabel="Saluran Air Romawi Menuju Kota Nîmes, Prancis"
        tone="info"
        startFrame={V74_CUES.S1_TITLE_IN}
        endFrame={V74_CUES.S1_NO_PUMP_IN - 4}
        y={200}
      />
      <FloatingBadge
        label="50 KM TANPA POMPA!"
        tone="ok"
        startFrame={V74_CUES.S1_NO_PUMP_IN}
        endFrame={V74_SCENES.S2_ELEVATION.start}
        y={204}
        fontSize={34}
        pulse
      />

      {/* ==================== SCENE 2: DIAGRAM ELEVASI 34 CM / 1 KM ==================== */}
      <TechCalloutTag
        label="KETEPATAN SURVEI 50 KM"
        sublabel="Total Penurunan Elevasi Cuma 17 Meter"
        tone="info"
        startFrame={V74_CUES.S2_SURVEY_IN}
        endFrame={V74_CUES.S2_SLOPE_IN - 4}
        y={200}
      />
      <MeterPill
        label="TURUN TOTAL 17 M"
        tone="ok"
        startFrame={V74_CUES.S2_DROP_PILL_IN}
        endFrame={V74_CUES.S2_STEEP_START - 4}
        x={540}
        y={1210}
        fontSize={24}
      />
      <TechCalloutTag
        label="34 CM / 1 KM (0,034%)"
        sublabel="Kemiringan Rata-Rata Super Presisi"
        tone="ok"
        startFrame={V74_CUES.S2_SLOPE_IN}
        endFrame={V74_CUES.S2_STEEP_START - 4}
        y={198}
        pulse
      />
      <TechCalloutTag
        label="TERLALU CURAM = EROSI!"
        sublabel="Arus Deras Menggerus Dinding Saluran"
        tone="danger"
        startFrame={V74_CUES.S2_STEEP_START}
        endFrame={V74_CUES.S2_FLAT_START - 4}
        y={198}
        pulse
      />
      <TechCalloutTag
        label="TERLALU DATAR = AIR MACET!"
        sublabel="Aliran Melambat & Berhenti Menggenang"
        tone="amber"
        startFrame={V74_CUES.S2_FLAT_START}
        endFrame={V74_SCENES.S3_CHOROBATES.start}
        y={198}
      />

      {/* ==================== SCENE 3: HERO 1 — CHOROBATES ==================== */}
      <TechCalloutTag
        label="ALAT UKUR CHOROBATES"
        sublabel="Meja Kayu Ek Sepanjang 6 Meter"
        tone="info"
        startFrame={V74_CUES.S3_TITLE_IN}
        endFrame={V74_CUES.S3_WATERPASS_IN - 4}
        y={198}
      />
      <TechCalloutTag
        label="WATERPASS KUNO ROMAWI"
        sublabel="Parit Air Tipis & 2 Bandul Unting-Unting"
        tone="ok"
        startFrame={V74_CUES.S3_WATERPASS_IN}
        endFrame={V74_SCENES.S4_ARCH_KEYSTONE.start}
        y={198}
      />
      <MeterPill
        label="SEIMBANG 0° · GARIS BIDIK LURUS"
        tone="ok"
        startFrame={V74_CUES.S3_SIGHT_BEAM_IN + 12}
        endFrame={V74_SCENES.S4_ARCH_KEYSTONE.start}
        x={540}
        y={1210}
        fontSize={22}
      />

      {/* ==================== SCENE 4: HERO 2 — 49 M & BATU KUNCI ==================== */}
      <TechCalloutTag
        label="PONT DU GARD · TINGGI 49 M"
        sublabel="Jembatan Lengkung 3 Tingkat di Sungai Gardon"
        tone="info"
        startFrame={V74_CUES.S4_HERO_BRIDGE_IN}
        endFrame={V74_CUES.S4_CUTAWAY_SWITCH - 2}
        y={198}
      />
      <MeterPill
        label="TINGGI 49 METER"
        tone="amber"
        startFrame={V74_CUES.S4_RULER_IN}
        endFrame={V74_CUES.S4_CUTAWAY_SWITCH - 2}
        x={760}
        y={740}
        fontSize={24}
      />
      <TechCalloutTag
        label="BALOK BATU 6 TON · 0% SEMEN"
        sublabel="Susunan Batu Baji (Voussoir) Kering Presisi"
        tone="amber"
        startFrame={V74_CUES.S4_VOUS_BADGE_IN}
        endFrame={V74_CUES.S4_KEYSTONE_BADGE_IN - 4}
        y={198}
      />
      <TechCalloutTag
        label="BATU KUNCI (KEYSTONE)"
        sublabel="Terkunci Gaya Tekan Murni!"
        tone="ok"
        startFrame={V74_CUES.S4_KEYSTONE_BADGE_IN}
        endFrame={V74_SCENES.S5_CLOSING.start}
        y={198}
        pulse
      />
      <MeterPill
        label="TERKUNCI GAYA TEKAN"
        tone="ok"
        startFrame={V74_CUES.S4_FORCE_ARROWS_IN}
        endFrame={V74_SCENES.S5_CLOSING.start}
        x={540}
        y={1210}
        fontSize={24}
      />

      {/* ==================== SCENE 5: CLOSING GOLDEN HOUR + BLUEPRINT ==================== */}
      <TechCalloutTag
        label="PRESISI SURVEI & GRAVITASI ROMAWI"
        sublabel="Berdiri Kokoh 2.000 Tahun Tanpa Semen"
        tone="ok"
        startFrame={V74_CUES.S5_BADGE_IN}
        endFrame={VIDEO74_TOTAL_FRAMES}
        y={196}
      />
      <CleanCtaPill startFrame={V74_CUES.S5_CTA_POP} />

      {/* High-contrast Karaoke Subtitle (consistent ep68 style) */}
      <KaraokeSubtitleV2 subtitles={SUBTITLES} srtEndSec={SRT_END_SEC} />
    </AbsoluteFill>
  );
};

export const VIDEO74_FPS_EXPORT = VIDEO74_FPS;
