import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_34.subtitles';
import { IsolationBearings3D, ModernBuilding3D } from './BearingAndBuilding3D';
import { Compare3D } from './Compare3D';
import {
  DataCard,
  EndCTAOverlay,
  KaraokeSubtitle,
  LeaderCallout,
  PunchPill,
  SceneTagPill,
  SplitScreenBadges,
  Stepper4Overlay,
  Video34HeaderOverlay,
} from './OverlayUI';
import { ShakingEarthCutaway3D, SkyAndClouds3D } from './QuakeWorld3D';
import { V34_COLORS } from './textures';
import { QUAKE, V34_CUES, V34_SCENES, V34_STEP_AT, V34_STEP_END } from './timeline';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (frame: number, from: number, to: number, a = 0, b = 1) =>
  interpolate(frame, [from, to], [a, b], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

type Vec3 = [number, number, number];

const CameraRig3D: React.FC<{ camPos: Vec3; lookAt: Vec3; fov: number }> = ({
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

function projectToScreen(point: Vec3, camPos: Vec3, lookAt: Vec3, fov: number) {
  const cam = new THREE.PerspectiveCamera(fov, 1080 / 1920, 0.1, 400);
  cam.position.set(camPos[0], camPos[1], camPos[2]);
  cam.lookAt(lookAt[0], lookAt[1], lookAt[2]);
  cam.updateMatrixWorld(true);
  cam.updateProjectionMatrix();
  const v = new THREE.Vector3(point[0], point[1], point[2]).project(cam);
  return { x: (v.x * 0.5 + 0.5) * 1080, y: (-v.y * 0.5 + 0.5) * 1920 };
}

const safeBox = (anchor: { x: number; y: number }) => ({
  x: Math.max(85, Math.min(540, anchor.x + 20)),
  y: Math.max(410, Math.min(1150, anchor.y - 220)),
});

export const Video34GedungAntiGempaIsolasi: React.FC = () => {
  const frame = useCurrentFrame();

  const inS1 = frame < V34_SCENES.S1_HOOK.end;
  const inS2 = frame >= V34_SCENES.S2_COMPARE.start && frame < V34_SCENES.S2_COMPARE.end;
  const inS3 = frame >= V34_SCENES.S3_MOAT.start && frame < V34_SCENES.S3_MOAT.end;
  const inS4 = frame >= V34_SCENES.S4_BEARING_LAYERS.start && frame < V34_SCENES.S4_BEARING_LAYERS.end;
  const inS5 = frame >= V34_SCENES.S5_LEAD_CORE.start && frame < V34_SCENES.S5_LEAD_CORE.end;
  const inS6 = frame >= V34_SCENES.S6_FULL_SIM.start && frame < V34_SCENES.S6_FULL_SIM.end;
  const inS7 = frame >= V34_SCENES.S7_RESULT.start;
  const inMainWorld = !inS2;

  /* 1. Camera Choreography — calibrated so deep soil fills bottom frame cleanly! */
  let camPos: Vec3 = [3.5, 4.5, 20.5];
  let lookAt: Vec3 = [0, 0.8, 0];
  let fov = 48;

  if (inS1) {
    const t = ease(frame, 0, V34_SCENES.S1_HOOK.end - 10);
    camPos = [lerp(4.5, 3.0, t), lerp(5.2, 2.2, t), lerp(21.5, 18.5, t)];
    lookAt = [0, lerp(1.5, -0.5, t), 0];
  } else if (inS2) {
    camPos = [0, 3.6, 19.0];
    lookAt = [0, 2.0, 0];
    fov = 50;
  } else if (inS3) {
    // Angled close-up of right seismic moat separating building base from street soil
    const t = ease(frame, V34_SCENES.S3_MOAT.start, V34_SCENES.S3_MOAT.end - 10);
    camPos = [lerp(5.8, 5.2, t), lerp(2.8, 1.4, t), lerp(8.5, 7.2, t)];
    lookAt = [3.8, -0.6, 0.4];
  } else if (inS4) {
    // Dive & zoom tightly onto cutaway Lead Rubber Bearing cylinder at center
    const t = ease(frame, V34_SCENES.S4_BEARING_LAYERS.start, V34_SCENES.S4_BEARING_LAYERS.end - 10);
    camPos = [lerp(2.2, 1.4, t), lerp(0.2, -0.9, t), lerp(6.8, 5.5, t)];
    lookAt = [0, -1.15, 1.15];
  } else if (inS5) {
    // Tight close-up on center lead core shearing & glowing warm amber
    const t = ease(frame, V34_SCENES.S5_LEAD_CORE.start, V34_SCENES.S5_LEAD_CORE.end - 10);
    camPos = [lerp(1.4, -0.6, t), lerp(-0.9, -1.0, t), lerp(5.5, 5.0, t)];
    lookAt = [0, -1.15, 1.15];
  } else if (inS6) {
    // Side cutaway full earthquake simulation showing bearings flexing dramatically while building stays calm
    const t = ease(frame, V34_SCENES.S6_FULL_SIM.start, V34_SCENES.S6_FULL_SIM.end - 10);
    camPos = [lerp(2.2, 3.2, t), lerp(0.8, 2.6, t), lerp(15.5, 18.8, t)];
    lookAt = [0, lerp(-0.8, 0.8, t), 0];
  } else if (inS7) {
    // Wide pull-back as tremors fade and building settles precisely to center
    const t = ease(frame, V34_SCENES.S7_RESULT.start, V34_CUES.CTA_START);
    camPos = [lerp(3.2, 4.5, t), lerp(2.6, 4.6, t), lerp(18.8, 21.8, t)];
    lookAt = [0, lerp(0.8, 1.2, t), 0];
  }

  /* 2. Earthquake Ground Shift vs Damped Isolated Building State */
  let groundShiftX = 0;
  let buildingShiftX = 0;
  let seismicWaveIntensity = 0;
  let explodeHero = 0;
  let leadHeatGlow = 0;
  let showHeatParticles = false;

  if (inS1 && frame >= V34_CUES.S1_QUAKE_ON) {
    const amp = ease(frame, V34_CUES.S1_QUAKE_ON, V34_CUES.S1_QUAKE_ON + 30) * 0.62;
    groundShiftX = Math.sin(frame * 0.42) * amp;
    buildingShiftX = groundShiftX * 0.14;
    seismicWaveIntensity = amp;
  } else if (inS3) {
    // Subtle sway demonstrating free moat travel without hitting walls
    groundShiftX = Math.sin(frame * 0.25) * 0.35;
    buildingShiftX = 0;
  } else if (inS4) {
    // Exploded view of rubber + steel layers in hero cylinder, then snaps back
    explodeHero = interpolate(
      frame,
      [V34_CUES.S4_EXPLODE, V34_CUES.S4_EXPLODE + 35, V34_SCENES.S4_BEARING_LAYERS.end - 35, V34_SCENES.S4_BEARING_LAYERS.end],
      [0, 1, 1, 0],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );
  } else if (inS5) {
    // Lead core shears left-right while glowing amber & radiating heat particles
    groundShiftX = Math.sin(frame * 0.35) * 0.48;
    buildingShiftX = groundShiftX * 0.1;
    leadHeatGlow = ease(frame, V34_CUES.S5_HEAT_GLOW, V34_CUES.S5_HEAT_GLOW + 30);
    showHeatParticles = frame >= V34_CUES.S5_HEAT_GLOW;
  } else if (inS6) {
    // Extreme earthquake oscillation while bearings flex & isolate 80%+ of vibration!
    const ramp = ease(frame, V34_CUES.S6_EXTREME_QUAKE, V34_CUES.S6_EXTREME_QUAKE + 24);
    groundShiftX = Math.sin(frame * 0.48) * 0.78 * ramp;
    buildingShiftX = groundShiftX * 0.12;
    seismicWaveIntensity = ramp;
    leadHeatGlow = 0.75;
  } else if (inS7) {
    // Smoothly decays back to 0 centered equilibrium
    const decay = 1 - ease(frame, V34_CUES.S7_SETTLE, V34_CUES.S7_PILL + 20);
    groundShiftX = Math.sin(frame * 0.48) * 0.65 * decay;
    buildingShiftX = groundShiftX * 0.12;
    seismicWaveIntensity = decay * 0.5;
  }

  /* 3. Scene 2 Compare state */
  const crackProgress = inS2 ? ease(frame, V34_CUES.S2_CRACK_START, V34_CUES.S2_ISOLATED_FOCUS - 10) : 0;
  const isolatedHighlight = inS2 ? ease(frame, V34_CUES.S2_ISOLATED_FOCUS, V34_SCENES.S2_COMPARE.end) : 0;

  /* 4. Stepper & Screen Projections */
  const activeStep =
    frame >= V34_STEP_AT[4] && frame < V34_STEP_END
      ? 4
      : frame >= V34_STEP_AT[3] && frame < V34_STEP_END
      ? 3
      : frame >= V34_STEP_AT[2] && frame < V34_STEP_END
      ? 2
      : frame >= V34_STEP_AT[1] && frame < V34_STEP_END
      ? 1
      : 0;

  const s1Anchor = projectToScreen([0, -1.15, 1.3], camPos, lookAt, fov);
  const s3Anchor = projectToScreen([3.9 + groundShiftX, 0.35, 1.75], camPos, lookAt, fov);
  const s5Anchor = projectToScreen([0, -1.15, 1.35], camPos, lookAt, fov);

  return (
    <AbsoluteFill style={{ backgroundColor: V34_COLORS.skyMid }}>
      <Audio src={staticFile(AUDIO_SRC)} />

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [4.5, 5.2, 21.5], fov: 48, near: 0.2, far: 260 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[V34_COLORS.skyMid]} />
        <fog attach="fog" args={[V34_COLORS.fog, 44, 120]} />

        <hemisphereLight args={['#E0F2FE', '#6B533E', 0.92]} />
        <directionalLight
          position={[-10, 20, 14]}
          intensity={1.85}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={1}
          shadow-camera-far={70}
          shadow-camera-left={-18}
          shadow-camera-right={18}
          shadow-camera-top={18}
          shadow-camera-bottom={-14}
          shadow-bias={-0.0005}
        />
        <directionalLight position={[12, 10, -10]} intensity={0.55} color="#FEF3C7" />
        <directionalLight position={[0, 10, 16]} intensity={0.45} color="#FFFFFF" />

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

        <SkyAndClouds3D frame={frame} />

        {inMainWorld ? (
          <>
            <ShakingEarthCutaway3D
              frame={frame}
              groundShiftX={groundShiftX}
              seismicWaveIntensity={seismicWaveIntensity}
              showMoatGapArrows={inS3}
            />
            <IsolationBearings3D
              frame={frame}
              bottomShiftX={groundShiftX}
              topShiftX={buildingShiftX}
              explodeHero={explodeHero}
              leadHeatGlow={leadHeatGlow}
              showHeatParticles={showHeatParticles}
            />
            <ModernBuilding3D shiftX={buildingShiftX} />
          </>
        ) : (
          <Compare3D frame={frame} crackProgress={crackProgress} isolatedHighlight={isolatedHighlight} />
        )}
      </ThreeCanvas>

      {/* Header Editorial */}
      <Video34HeaderOverlay />

      {/* Scene 1 Hook Callout */}
      {inS1 && frame >= V34_CUES.S1_CALLOUT && (
        <LeaderCallout
          fromX={s1Anchor.x}
          fromY={s1Anchor.y}
          boxX={safeBox(s1Anchor).x}
          boxY={safeBox(s1Anchor).y}
          title="BASE ISOLATION"
          subtitle="Gedung terpisah dari tanah"
          startFrame={V34_CUES.S1_CALLOUT}
        />
      )}

      {/* Scene 2 Compare */}
      {inS2 && (
        <>
          <SplitScreenBadges
            topLabel="PONDASI KAKU"
            bottomLabel="ISOLASI DASAR"
            startFrame={V34_SCENES.S2_COMPARE.start}
            endFrame={V34_SCENES.S2_COMPARE.end}
          />
          <PunchPill
            x={540}
            y={640}
            label="STRUKTUR PATAH!"
            tone="danger"
            startFrame={V34_CUES.S2_STRUKTUR_PATAH}
            endFrame={V34_CUES.S2_ISOLATED_FOCUS}
          />
          <PunchPill
            x={540}
            y={1145}
            label="4 LANGKAH CERDAS"
            tone="amber"
            startFrame={V34_CUES.S2_ISOLATED_FOCUS}
            endFrame={V34_SCENES.S2_COMPARE.end}
          />
        </>
      )}

      {/* Stepper Horizontal Anti-Terpotong (1. PARIT · 2. BANTALAN · 3. INTI TIMBAL · 4. REDAM) */}
      <Stepper4Overlay activeStep={activeStep} />

      {/* Scene 3 Callout */}
      {inS3 && frame >= V34_CUES.S3_CALLOUT && (
        <LeaderCallout
          fromX={s3Anchor.x}
          fromY={s3Anchor.y}
          boxX={Math.max(85, Math.min(520, s3Anchor.x - 280))}
          boxY={Math.max(410, Math.min(1150, s3Anchor.y - 240))}
          title="PARIT SEISMIK"
          subtitle="Ruang bebas geser 50–80 cm"
          startFrame={V34_CUES.S3_CALLOUT}
        />
      )}

      {/* Scene 4 DataCard */}
      {inS4 && (
        <DataCard
          x={90}
          y={1140}
          title="BANTALAN ELASTOMER"
          value="KARET + PELAT BAJA"
          unit="Kaku vertikal · Lentur horizontal"
          startFrame={V34_CUES.S4_DATA_CARD}
        />
      )}

      {/* Scene 5 Callout */}
      {inS5 && frame >= V34_CUES.S5_CALLOUT && (
        <LeaderCallout
          fromX={s5Anchor.x}
          fromY={s5Anchor.y}
          boxX={safeBox(s5Anchor).x}
          boxY={safeBox(s5Anchor).y}
          title="INTI TIMBAL (LEAD CORE)"
          subtitle="Ubah getaran jadi energi panas"
          startFrame={V34_CUES.S5_CALLOUT}
        />
      )}

      {/* Scene 6 PunchPill */}
      {inS6 && (
        <PunchPill
          x={540}
          y={1185}
          label="GETARAN TURUN 80%!"
          tone="ok"
          startFrame={V34_CUES.S6_PUNCH}
          endFrame={V34_SCENES.S6_FULL_SIM.end}
        />
      )}

      {/* Scene 7 Result Pill */}
      {inS7 && (
        <SceneTagPill
          x={540}
          y={325}
          label="LANTAI ATAS TETAP TENANG & AMAN"
          tone="ok"
          startFrame={V34_CUES.S7_PILL}
          endFrame={V34_CUES.CTA_START}
        />
      )}

      {/* Karaoke Subtitle (hilang total saat CTA_START) */}
      <KaraokeSubtitle subtitles={SUBTITLES} hiddenFromFrame={V34_CUES.CTA_START} />

      {/* End CTA Screen Bersih */}
      {frame >= V34_CUES.CTA_START && <EndCTAOverlay startFrame={V34_CUES.CTA_START} />}
    </AbsoluteFill>
  );
};
