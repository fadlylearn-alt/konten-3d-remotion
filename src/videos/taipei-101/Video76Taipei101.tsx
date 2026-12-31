import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import {
  CalloutArrowHUD,
  CinematicOverlay,
  RollingCounterHUD,
  SplitComparisonBadge,
  V4LightingRig,
} from '../../components/v4';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_76.subtitles';
import {
  getBulletTimeProgress,
  getCameraShakeOffset,
  getHandheldCameraOffset,
  getV4BgmVolume,
  V4_GL_CONFIG,
  V4_SFX_PATHS,
  Vec3,
} from '../../utils/v4Realism';
import { KaraokeSubtitleV4, SplitDebatePill, V76Badge } from './OverlayUI';
import { TaipeiEnvironment3D } from './TaipeiEnvironment3D';
import { TaipeiTower3D } from './TaipeiTower3D';
import { V76_COLORS } from './textures';
import { V76_CUES, V76_SCENES, VIDEO76_FPS, VIDEO76_TOTAL_FRAMES } from './timeline';
import { TunedMassDamper3D } from './TunedMassDamper3D';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (frame: number, from: number, to: number, a = 0, b = 1) =>
  interpolate(frame, [from, to], [a, b], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

const CameraRigV4: React.FC<{ camPos: Vec3; lookAt: Vec3; fov: number }> = ({
  camPos,
  lookAt,
  fov,
}) => {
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

/**
 * Episode 76 — Rahasia Bola Emas 660 Ton Taipei 101 (Tuned Mass Damper)
 * DEBUT PERDANA STANDAR V4: Cinematic Architectural Realism + Viral Retention Engine.
 */
export const Video76Taipei101: React.FC = () => {
  const frame = useCurrentFrame();

  /* ---------------- Stage Switching (Ringan untuk CPU Runner --gl=swangle) ---------------- */
  const inExterior = frame >= V76_SCENES.S3_EXTERIOR_SPLIT.start && frame < V76_SCENES.S4_CUTAWAY.start;
  const inAtrium = !inExterior;
  const inSplitCompare = frame >= V76_CUES.S3_SPLIT_START && frame < V76_SCENES.S4_CUTAWAY.start;

  /* ---------------- Seamless Loop Pose Frame 0 ---------------- */
  const frame0CamPos: Vec3 = [2.4, 5.9, 13.8];
  const frame0LookAt: Vec3 = [0, 5.2, 0];
  const frame0Fov = 52;
  const frame0SwingX = 1.15; // cos(0) * 1.15

  /* ---------------- Parameter Fisika & Bullet-Time Deterministik ---------------- */
  const effectiveFrame = getBulletTimeProgress(
    frame,
    V76_CUES.S5_BULLET_START,
    V76_CUES.S5_BULLET_END,
    0.05,
  );

  // Ayunan bola emas 660 ton (100% murni dari frame!)
  let swingX = 0;
  let atriumOffsetX = 0;
  let stress01 = 0;
  let safeGlow = 0;
  let forceArrowsMix = 0;
  let windIntensity = 1.05;

  if (frame < V76_SCENES.S2_SCALE.start) {
    // S1: Ayun liar diterpa topan di Frame 0!
    swingX = Math.cos(frame * 0.095) * 1.15;
    atriumOffsetX = -Math.cos(frame * 0.095) * 0.24;
    windIntensity = 1.35;
  } else if (frame < V76_SCENES.S3_EXTERIOR_SPLIT.start) {
    // S2: Ayunan lembut terkendali agar skala manusia & mobil terbaca tajam
    const settle = ease(frame, V76_SCENES.S2_SCALE.start, V76_SCENES.S2_SCALE.start + 35, 1, 0.35);
    swingX = Math.cos(frame * 0.07) * 0.85 * settle;
    windIntensity = 0.9;
  } else if (frame < V76_SCENES.S4_CUTAWAY.start) {
    // S3: Eksterior badai besar Taipei 101
    windIntensity = 1.6;
  } else if (frame < V76_SCENES.S5_CLIMAX.start) {
    // S4: Cutaway detail mekanis — bola berayun ritmis menunjukkan kompresi 8 piston & 8 kabel!
    swingX = Math.sin((frame - V76_SCENES.S4_CUTAWAY.start) * 0.085) * 0.92;
    windIntensity = 0.95;
  } else if (frame < V76_SCENES.S6_LOOP.start) {
    // S5: Tension Buildup -> 0.4s Silence -> Bullet-Time Counter-Swing!
    windIntensity = 1.8;
    if (frame < V76_CUES.S5_IMPACT_FRAME) {
      const tBuild = ease(frame, V76_SCENES.S5_CLIMAX.start, V76_CUES.S5_IMPACT_FRAME);
      stress01 = tBuild;
      atriumOffsetX = tBuild * 0.95 + Math.sin(frame * 1.8) * 0.05 * tBuild;
      swingX = lerp(0.15, -0.35, tBuild);
    } else {
      // Bullet-time 5% speed: menara terdorong ke kanan, bola 660 ton mendorong balik ke KIRI!
      const tSlow = ease(frame, V76_CUES.S5_IMPACT_FRAME, V76_CUES.S5_BULLET_END);
      const slowDrift = (effectiveFrame - V76_CUES.S5_IMPACT_FRAME) * 0.015;
      atriumOffsetX = lerp(0.95, 0.32, tSlow);
      swingX = -1.35 - Math.min(0.32, slowDrift);
      forceArrowsMix = ease(frame, V76_CUES.S5_IMPACT_FRAME, V76_CUES.S5_IMPACT_FRAME + 18) *
        (1 - ease(frame, V76_CUES.S5_BULLET_END - 14, V76_SCENES.S6_LOOP.start));
      stress01 = 1 - ease(frame, V76_CUES.S5_IMPACT_FRAME + 18, V76_CUES.S5_BULLET_END);
      safeGlow = ease(frame, V76_CUES.S5_IMPACT_FRAME + 30, V76_CUES.S5_BULLET_END);
    }
  } else {
    // S6: Rekor Topan 2015 (±100 cm) -> transisi Seamless Loop kembali persis ke frame0SwingX!
    const rawSwing = Math.sin((frame - V76_SCENES.S6_LOOP.start) * 0.085) * 1.42;
    const tLoop = ease(frame, V76_CUES.S6_LOOP_BRIDGE_START, VIDEO76_TOTAL_FRAMES);
    swingX = lerp(rawSwing, frame0SwingX, tLoop);
    atriumOffsetX = lerp(-rawSwing * 0.14, -0.24, tLoop);
    windIntensity = lerp(1.15, 1.35, tLoop);
  }

  /* ---------------- Koreografi Kamera V4 (Pattern Interrupt tiap 3–5s + Handheld + Shake) ---------------- */
  let camPos: Vec3 = [...frame0CamPos];
  let lookAt: Vec3 = [...frame0LookAt];
  let fov = frame0Fov;

  if (frame < V76_SCENES.S2_SCALE.start) {
    // S1: Dynamic inside-atrium hook (sudah bergerak dramatis sejak frame 0!)
    const t = ease(frame, 0, V76_SCENES.S2_SCALE.start);
    camPos = [lerp(2.4, -2.6, t), lerp(5.9, 6.2, t), lerp(13.8, 12.6, t)];
    lookAt = [lerp(0, 0.2, t), lerp(5.2, 5.4, t), 0];
    fov = lerp(52, 50, t);
  } else if (frame < V76_SCENES.S3_EXTERIOR_SPLIT.start) {
    // S2: Snap zoom-out ke observation gallery (manusia + mobil pembanding!)
    const t = ease(frame, V76_SCENES.S2_SCALE.start, V76_SCENES.S3_EXTERIOR_SPLIT.start);
    camPos = [lerp(0.6, 5.8, t), lerp(4.8, 5.5, t), lerp(15.2, 16.5, t)];
    lookAt = [0, lerp(3.4, 3.8, t), 1.4];
    fov = 54;
  } else if (frame < V76_SCENES.S4_CUTAWAY.start) {
    // S3: Wide exterior Taipei 101 -> Split Comparison (Merah vs Hijau)
    if (!inSplitCompare) {
      const t = ease(frame, V76_SCENES.S3_EXTERIOR_SPLIT.start, V76_CUES.S3_SPLIT_START);
      camPos = [lerp(18, 9, t), lerp(22, 26, t), lerp(58, 54, t)];
      lookAt = [0, lerp(22, 24, t), 0];
      fov = 56;
    } else {
      const t = ease(frame, V76_CUES.S3_SPLIT_START, V76_SCENES.S4_CUTAWAY.start);
      camPos = [lerp(0, -1.8, t), lerp(24, 25, t), lerp(60, 56, t)];
      lookAt = [0, 23.5, 0];
      fov = 56;
    }
  } else if (frame < V76_SCENES.S5_CLIMAX.start) {
    // S4: True front-open cutaway 3-angle pattern interrupt!
    if (frame < V76_CUES.S4_CABLES_IN) {
      // 41 lapis pelat baja emas
      const t = ease(frame, V76_SCENES.S4_CUTAWAY.start, V76_CUES.S4_CABLES_IN);
      camPos = [lerp(2.2, -1.5, t), lerp(5.4, 5.6, t), lerp(10.8, 9.8, t)];
      lookAt = [swingX * 0.5, 5.2, 0];
      fov = 50;
    } else if (frame < V76_CUES.S4_PISTONS_IN) {
      // 8 kabel baja raksasa di atas lantai 92
      const t = ease(frame, V76_CUES.S4_CABLES_IN, V76_CUES.S4_PISTONS_IN);
      camPos = [lerp(-2.2, 2.8, t), lerp(7.8, 8.6, t), lerp(11.6, 11.0, t)];
      lookAt = [0, 8.6, 0];
      fov = 52;
    } else {
      // Tukik tajam ke 8 piston hidrolik kolong lantai 87!
      const t = ease(frame, V76_CUES.S4_PISTONS_IN, V76_SCENES.S5_CLIMAX.start);
      camPos = [lerp(3.6, -2.6, t), lerp(2.6, 2.3, t), lerp(10.2, 9.5, t)];
      lookAt = [swingX * 0.35, 1.5, 0];
      fov = 50;
    }
  } else if (frame < V76_SCENES.S6_LOOP.start) {
    // S5: Tension -> Bullet-Time orbit 30° mengelilingi bola 660 ton!
    if (frame < V76_CUES.S5_IMPACT_FRAME) {
      const t = ease(frame, V76_SCENES.S5_CLIMAX.start, V76_CUES.S5_IMPACT_FRAME);
      camPos = [lerp(-1.8, -0.5, t), lerp(5.8, 5.6, t), lerp(15.2, 13.8, t)];
      lookAt = [atriumOffsetX * 0.4, 5.3, 0];
      fov = 52;
    } else {
      const tOrb = ease(frame, V76_CUES.S5_IMPACT_FRAME, V76_CUES.S5_BULLET_END);
      const angle = lerp(-0.26, 0.28, tOrb); // ~31° orbit dramatis!
      const dist = 13.4;
      camPos = [Math.sin(angle) * dist, lerp(5.6, 6.2, tOrb), Math.cos(angle) * dist];
      lookAt = [swingX * 0.35, 5.0, 0];
      fov = 50;
    }
  } else {
    // S6: Floor laser gauge (±100 cm) -> 1.5s terakhir kembali presisi ke Frame 0!
    const tGauge = ease(frame, V76_SCENES.S6_LOOP.start, V76_CUES.S6_DEBATE_IN);
    const gaugeCam: Vec3 = [lerp(3.2, -2.4, tGauge), lerp(4.8, 5.8, tGauge), lerp(12.2, 13.5, tGauge)];
    const gaugeLook: Vec3 = [0, lerp(1.8, 3.6, tGauge), 0];
    if (frame < V76_CUES.S6_LOOP_BRIDGE_START) {
      camPos = gaugeCam;
      lookAt = gaugeLook;
      fov = 52;
    } else {
      const tLoop = ease(frame, V76_CUES.S6_LOOP_BRIDGE_START, VIDEO76_TOTAL_FRAMES);
      camPos = [
        lerp(gaugeCam[0], frame0CamPos[0], tLoop),
        lerp(gaugeCam[1], frame0CamPos[1], tLoop),
        lerp(gaugeCam[2], frame0CamPos[2], tLoop),
      ];
      lookAt = [
        lerp(gaugeLook[0], frame0LookAt[0], tLoop),
        lerp(gaugeLook[1], frame0LookAt[1], tLoop),
        lerp(gaugeLook[2], frame0LookAt[2], tLoop),
      ];
      fov = lerp(52, frame0Fov, tLoop);
    }
  }

  // Handheld micro-drift halus (diredupkan ke 0 pada ujung loop agar frame terakhir = frame 0!)
  const driftFade =
    frame > V76_CUES.S6_LOOP_BRIDGE_START
      ? 1 - ease(frame, V76_CUES.S6_LOOP_BRIDGE_START, VIDEO76_TOTAL_FRAMES)
      : 1;
  const hh = getHandheldCameraOffset(frame, 0.09 * driftFade);
  const shake1 = getCameraShakeOffset(frame, 6, 12, 0.16);
  const shakeImpact = getCameraShakeOffset(frame, V76_CUES.S5_IMPACT_FRAME, 11, 0.34);

  const finalCamPos: Vec3 = [
    camPos[0] + hh[0] + shake1[0] + shakeImpact[0],
    camPos[1] + hh[1] + shake1[1] + shakeImpact[1],
    camPos[2] + hh[2] + shake1[2] + shakeImpact[2],
  ];

  // Gerak menara eksterior saat Split Comparison
  const exteriorSwayNoDamper = Math.sin(frame * 0.11) * 3.1 + 1.8;
  const exteriorSwayWithDamper = Math.sin(frame * 0.11) * 0.95 + 0.5;
  const singleExteriorSway = Math.sin(frame * 0.09) * 1.9 + 1.1;

  return (
    <AbsoluteFill style={{ backgroundColor: V76_COLORS.fogStorm }}>
      {/* VO Utama (Volume 1.0) */}
      <Audio src={staticFile(AUDIO_SRC)} volume={1.0} />

      {/* BGM Pulse V4 dengan Cut-to-Silence 0.4s tepat sebelum klimaks (tanpa fade-out panjang di ujung loop!) */}
      <Audio
        src={staticFile(V4_SFX_PATHS.bgmPulse)}
        loop
        volume={(f) =>
          getV4BgmVolume(f, VIDEO76_TOTAL_FRAMES, {
            baseVolume: 0.072,
            fadeInFrames: 0,
            fadeOutFrames: 0,
            silenceCues: [{ impactFrame: V76_CUES.S5_IMPACT_FRAME, silenceFrames: 12, recoverFrames: 14 }],
          })
        }
      />

      {/* ==================== AUDIO DESIGN SINEMATIK V4 ==================== */}
      {/* S1: Hook */}
      <Sequence from={V76_CUES.S1_WHOOSH_SFX} durationInFrames={12}>
        <Audio src={staticFile(V4_SFX_PATHS.whoosh)} volume={0.42} />
      </Sequence>
      <Sequence from={V76_CUES.S1_CREAK_SFX} durationInFrames={36}>
        <Audio src={staticFile(V4_SFX_PATHS.steelCreak)} volume={0.32} />
      </Sequence>

      {/* S2: Scale Anchor & Rolling Counter */}
      <Sequence from={V76_CUES.S2_WHOOSH_SFX} durationInFrames={12}>
        <Audio src={staticFile(V4_SFX_PATHS.whoosh)} volume={0.38} />
      </Sequence>
      <Sequence from={V76_CUES.S2_TICK_SFX_1} durationInFrames={6}>
        <Audio src={staticFile(V4_SFX_PATHS.uiTick)} volume={0.42} />
      </Sequence>
      <Sequence from={V76_CUES.S2_TICK_SFX_2} durationInFrames={6}>
        <Audio src={staticFile(V4_SFX_PATHS.uiTick)} volume={0.38} />
      </Sequence>

      {/* S3: Exterior & Split */}
      <Sequence from={V76_CUES.S3_WHOOSH_SFX} durationInFrames={12}>
        <Audio src={staticFile(V4_SFX_PATHS.whoosh)} volume={0.42} />
      </Sequence>
      <Sequence from={V76_CUES.S3_POP_SFX} durationInFrames={10}>
        <Audio src={staticFile(V4_SFX_PATHS.pop)} volume={0.4} />
      </Sequence>

      {/* S4: Cutaway Detail */}
      <Sequence from={V76_CUES.S4_WHOOSH_SFX} durationInFrames={12}>
        <Audio src={staticFile(V4_SFX_PATHS.whoosh)} volume={0.4} />
      </Sequence>
      <Sequence from={V76_CUES.S4_TICK_CABLES} durationInFrames={6}>
        <Audio src={staticFile(V4_SFX_PATHS.uiTick)} volume={0.4} />
      </Sequence>
      <Sequence from={V76_CUES.S4_TICK_PISTONS} durationInFrames={6}>
        <Audio src={staticFile(V4_SFX_PATHS.uiTick)} volume={0.42} />
      </Sequence>

      {/* S5: Tension Riser 2.0s -> 0.4s Silence -> Sub-Bass Impact + Steel Creak */}
      <Sequence from={V76_CUES.S5_WHOOSH_SFX} durationInFrames={12}>
        <Audio src={staticFile(V4_SFX_PATHS.whoosh)} volume={0.38} />
      </Sequence>
      <Sequence from={V76_CUES.S5_RISER_SFX} durationInFrames={60}>
        <Audio src={staticFile(V4_SFX_PATHS.tensionRiser)} volume={0.44} />
      </Sequence>
      <Sequence from={V76_CUES.S5_IMPACT_FRAME} durationInFrames={30}>
        <Audio src={staticFile(V4_SFX_PATHS.subBassImpact)} volume={0.62} />
      </Sequence>
      <Sequence from={V76_CUES.S5_IMPACT_FRAME + 6} durationInFrames={36}>
        <Audio src={staticFile(V4_SFX_PATHS.steelCreak)} volume={0.36} />
      </Sequence>

      {/* S6: Gauge Topan 2015 */}
      <Sequence from={V76_CUES.S6_WHOOSH_SFX} durationInFrames={12}>
        <Audio src={staticFile(V4_SFX_PATHS.whoosh)} volume={0.38} />
      </Sequence>
      <Sequence from={V76_CUES.S6_TICK_GAUGE} durationInFrames={6}>
        <Audio src={staticFile(V4_SFX_PATHS.uiTick)} volume={0.42} />
      </Sequence>

      {/* ==================== KANVAS 3D STANDAR V4 (--gl=swangle SAFE) ==================== */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: frame0CamPos, fov: frame0Fov, near: 0.1, far: 320 }}
        gl={V4_GL_CONFIG}
      >
        <color attach="background" args={[V76_COLORS.fogStorm]} />
        <fog attach="fog" args={[V76_COLORS.fogStorm, inExterior ? 46 : 36, inExterior ? 132 : 92]} />

        {/* V4LightingRig: ACESFilmic + MiniEnvMap (256x128) + low ambient + 1024x1024 sun shadow */}
        <V4LightingRig
          envPreset="overcast"
          envIntensity={0.86}
          exposure={1.08}
          ambientIntensity={0.3}
          hemiSkyColor="#BDD4EC"
          hemiGroundColor="#545A62"
          hemiIntensity={0.76}
          sunPosition={[22, 24, 22]}
          sunColor="#FFF2DC"
          sunIntensity={2.05}
          shadowBounds={inExterior ? 42 : 18}
        />

        <CameraRigV4 camPos={finalCamPos} lookAt={lookAt} fov={fov} />

        {/* Scene 3: Eksterior Taipei 101 + Split Comparison (Hijau vs Merah) */}
        <TaipeiEnvironment3D
          visible={inExterior}
          frame={frame}
          windIntensity={windIntensity}
        />
        {inExterior && !inSplitCompare && (
          <TaipeiTower3D
            visible
            position={[0, 0.2, 0]}
            topSwayX={singleExteriorSway}
            stress01={0.28}
            showMiniDamper
            miniDamperOffsetX={-singleExteriorSway * 0.22}
          />
        )}
        {inSplitCompare && (
          <>
            {/* Kiri: DENGAN DAMPER (Hijau Terkendali — selaras kartu kiri SplitComparisonBadge!) */}
            <TaipeiTower3D
              visible
              position={[-9.5, 0.2, 0]}
              scale={0.86}
              topSwayX={exteriorSwayWithDamper}
              safeTint={0.85}
              showMiniDamper
              miniDamperOffsetX={-exteriorSwayWithDamper * 0.55}
            />
            {/* Kanan: TANPA DAMPER (Merah Ekstrem — selaras kartu kanan SplitComparisonBadge!) */}
            <TaipeiTower3D
              visible
              position={[9.5, 0.2, 0]}
              scale={0.86}
              topSwayX={exteriorSwayNoDamper}
              stress01={0.92}
              showMiniDamper={false}
            />
          </>
        )}

        {/* Scene 1, 2, 4, 5, 6: Hero Tuned Mass Damper 660 Ton di Atrium Lantai 87–92 */}
        <TunedMassDamper3D
          visible={inAtrium}
          frame={effectiveFrame}
          swingX={swingX}
          atriumOffsetX={atriumOffsetX}
          showHumanAndCars={frame >= V76_SCENES.S2_SCALE.start && frame < V76_SCENES.S3_EXTERIOR_SPLIT.start}
          cutawayMode={frame >= V76_SCENES.S4_CUTAWAY.start && frame < V76_SCENES.S6_LOOP.start ? 1 : 0}
          stress01={stress01}
          safeGlow={safeGlow}
          showLaserGauge={frame >= V76_SCENES.S6_LOOP.start && frame < V76_CUES.S6_LOOP_BRIDGE_START}
          forceArrowsMix={forceArrowsMix}
          windIntensity={windIntensity}
        />
      </ThreeCanvas>

      {/* ==================== CINEMATIC OVERLAY V4 (0% BEBAN WEBGL) ==================== */}
      <CinematicOverlay
        vignetteOpacity={0.14}
        enableColorGrade
        showWatermark
        watermarkText="@DikitLagiEngineer"
        layout="shorts"
      >
        {/* S1: ACTION-FIRST CALLOUT ARROW */}
        <CalloutArrowHUD
          label="660 TON BERAYUN!"
          sublabel="Bola Baja Emas · Taipei 101"
          x={540}
          y={290}
          targetX={565}
          targetY={770}
          startFrame={V76_CUES.S1_CALLOUT_IN}
          endFrame={V76_CUES.S1_CALLOUT_OUT}
          tone="danger"
        />
        <V76Badge
          label="TAIPEI 101 · 508 M"
          sublabel="Menara Tertahan Topan Taiwan"
          tone="info"
          startFrame={V76_CUES.S1_BADGE_2_IN}
          endFrame={V76_SCENES.S2_SCALE.start}
        />

        {/* S2: HUMAN SCALE & ROLLING COUNTER */}
        <RollingCounterHUD
          label="BOBOT BANDUL RAKSASA"
          startFrame={V76_CUES.S2_COUNTER_START}
          endFrame={V76_CUES.S2_FLOOR_BADGE_IN - 4}
          countStartFrame={V76_CUES.S2_COUNTER_START}
          countEndFrame={V76_CUES.S2_COUNTER_END}
          fromVal={0}
          toVal={660}
          unit="TON"
          comparePerUnit={1.5}
          compareUnitLabel="MOBIL"
          tone="amber"
          top={225}
        />
        <V76Badge
          label="LANTAI 87–92 (380 M)"
          sublabel="Diameter Bola 5,5 Meter · Digantung Bebas"
          tone="info"
          startFrame={V76_CUES.S2_FLOOR_BADGE_IN}
          endFrame={V76_SCENES.S3_EXTERIOR_SPLIT.start}
        />

        {/* S3: WIDE EXTERIOR + SPLIT COMPARISON */}
        <V76Badge
          label="TOPAN 200 KM/JAM"
          sublabel="Beban Angin Ekstrem & Gempa Bumi Taiwan"
          tone="amber"
          startFrame={V76_CUES.S3_WIND_BADGE_IN}
          endFrame={V76_CUES.S3_SPLIT_START - 4}
        />
        <SplitComparisonBadge
          originalTitle="DENGAN DAMPER"
          originalValue="STABIL"
          flawedTitle="TANPA DAMPER"
          flawedValue="MELENGKUNG!"
          startFrame={V76_CUES.S3_SPLIT_START}
          endFrame={V76_CUES.S3_SPLIT_END}
          top={212}
        />

        {/* S4: DETAIL MEKANIS CUTAWAY */}
        <V76Badge
          label="41 LAPIS PELAT BAJA"
          sublabel="Pelat Baja Padat Berkilau Emas · 660 Ton"
          tone="amber"
          startFrame={V76_CUES.S4_PLATES_IN}
          endFrame={V76_CUES.S4_PLATES_OUT}
        />
        <V76Badge
          label="8 KABEL BAJA RAKSASA"
          sublabel="Digantung Bebas dari Rangka Lantai 92"
          tone="info"
          startFrame={V76_CUES.S4_CABLES_IN}
          endFrame={V76_CUES.S4_CABLES_OUT}
        />
        <V76Badge
          label="8 PISTON HIDROLIK"
          sublabel="Meredam Energi Kinetik di Kolong Lantai 87"
          tone="cyan"
          startFrame={V76_CUES.S4_PISTONS_IN}
          endFrame={V76_CUES.S4_PISTONS_OUT}
        />

        {/* S5: BULLET-TIME COUNTER-SWING */}
        <V76Badge
          label="INERSIA MELAWAN ANGIN"
          sublabel="Gedung ke Kanan → Bola 660 Ton ke Kiri!"
          tone="danger"
          startFrame={V76_CUES.S5_IMPACT_FRAME}
          endFrame={V76_SCENES.S6_LOOP.start}
          top={198}
          pulse
        />
        <RollingCounterHUD
          label="EFEK PEREDAM MASSA"
          startFrame={V76_CUES.S5_COUNTER_40_IN}
          endFrame={V76_SCENES.S6_LOOP.start}
          countStartFrame={V76_CUES.S5_COUNTER_40_IN}
          countEndFrame={V76_CUES.S5_COUNTER_40_END}
          fromVal={0}
          toVal={-40}
          unit="% GOYANGAN"
          tone="ok"
          top={326}
        />

        {/* S6: REKOR TOPAN 2015 + DEBAT KOMENTAR (TANPA OUTRO FOLLOW!) */}
        <V76Badge
          label="100 CM (1 METER) · TOPAN 2015"
          sublabel="Rekor Ayunan Terbesar Taipei 101"
          tone="cyan"
          startFrame={V76_CUES.S6_GAUGE_BADGE_IN}
          endFrame={V76_CUES.S6_DEBATE_OUT}
          top={198}
        />
        <SplitDebatePill
          startFrame={V76_CUES.S6_DEBATE_IN}
          endFrame={V76_CUES.S6_DEBATE_OUT}
          top={324}
        />

        {/* Subtitle Karaoke Kontras Tinggi V4 */}
        <KaraokeSubtitleV4 subtitles={SUBTITLES} />
      </CinematicOverlay>
    </AbsoluteFill>
  );
};

export const VIDEO76_FPS_EXPORT = VIDEO76_FPS;
