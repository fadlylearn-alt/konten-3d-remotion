import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_33.subtitles';
import { Compare3D } from './Compare3D';
import { SeabedAndWater3D, SkyAndClouds3D } from './OceanWorld3D';
import {
  DataCard,
  EndCTAOverlay,
  KaraokeSubtitle,
  LeaderCallout,
  PunchPill,
  SceneTagPill,
  SplitScreenBadges,
  Stepper4Overlay,
  Video33HeaderOverlay,
} from './OverlayUI';
import { V33_COLORS } from './textures';
import { SEA, V33_CUES, V33_SCENES, V33_STEP_AT, V33_STEP_END } from './timeline';
import {
  DredgerVessel3D,
  SurfaceCargoShip3D,
  TunnelCars3D,
  TunnelSegment3D,
  TwinPontoonsAndCables3D,
} from './TunnelAndVessels3D';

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

export const Video33TerowonganBawahLaut: React.FC = () => {
  const frame = useCurrentFrame();

  const inS1 = frame < V33_SCENES.S1_HOOK.end;
  const inS2 = frame >= V33_SCENES.S2_COMPARE.start && frame < V33_SCENES.S2_COMPARE.end;
  const inS3 = frame >= V33_SCENES.S3_TRENCH.start && frame < V33_SCENES.S3_TRENCH.end;
  const inS4 = frame >= V33_SCENES.S4_FLOAT.start && frame < V33_SCENES.S4_FLOAT.end;
  const inS5 = frame >= V33_SCENES.S5_SINK.start && frame < V33_SCENES.S5_SINK.end;
  const inS6 = frame >= V33_SCENES.S6_GINA_LOCK.start && frame < V33_SCENES.S6_GINA_LOCK.end;
  const inS7 = frame >= V33_SCENES.S7_RESULT.start;
  const inMainWorld = !inS2;

  const placedY = SEA.TRENCH_FLOOR_Y + 0.28 + SEA.SEG_H / 2; // -2.895

  /* 1. Camera Choreography — calibrated so deep seabed fills bottom frame! */
  let camPos: Vec3 = [4.0, 2.5, 20.5];
  let lookAt: Vec3 = [0, -1.8, 0];
  let fov = 48;

  if (inS1) {
    const t = ease(frame, V33_CUES.S1_DIVE, V33_SCENES.S1_HOOK.end - 10);
    camPos = [lerp(5.5, 3.2, t), lerp(4.8, 1.2, t), lerp(21.5, 19.0, t)];
    lookAt = [0, lerp(-0.8, -2.5, t), 0];
  } else if (inS2) {
    camPos = [0, 3.6, 19.0];
    lookAt = [0, 2.0, 0];
    fov = 50;
  } else if (inS3) {
    // Angled cutaway focusing on dredger carving seabed trench & gravel bed
    const t = ease(frame, V33_SCENES.S3_TRENCH.start, V33_SCENES.S3_TRENCH.end - 10);
    camPos = [lerp(3.5, 2.2, t), lerp(2.2, 0.2, t), lerp(18.0, 16.5, t)];
    lookAt = [lerp(0, 1.0, t), lerp(-1.5, -2.8, t), 0];
  } else if (inS4) {
    // Ocean surface level tracking concrete box floating above trench towed by pontoons
    const t = ease(frame, V33_SCENES.S4_FLOAT.start, V33_SCENES.S4_FLOAT.end - 10);
    camPos = [lerp(4.5, 2.8, t), lerp(4.8, 3.8, t), lerp(15.5, 14.5, t)];
    lookAt = [lerp(3.8, 2.6, t), 1.8, 0];
  } else if (inS5) {
    // Track segment descending underwater from surface down into gravel trench
    const t = ease(frame, V33_CUES.S5_LOWER_DOWN, V33_SCENES.S5_SINK.end - 10);
    camPos = [lerp(2.8, 2.2, t), lerp(3.4, 0.5, t), lerp(14.5, 13.8, t)];
    lookAt = [2.6, lerp(1.2, -2.5, t), 0];
  } else if (inS6) {
    // Close-up of rubber Gina gasket joint at x=0 between Segment A and Segment B
    const t = ease(frame, V33_SCENES.S6_GINA_LOCK.start, V33_SCENES.S6_GINA_LOCK.end - 10);
    camPos = [lerp(1.4, 0.8, t), lerp(-1.2, -1.6, t), lerp(8.8, 7.8, t)];
    lookAt = [0.2, -2.9, 0];
  } else if (inS7) {
    // Wide pull-back showing completed armored tunnel & cars driving under the sea
    const t = ease(frame, V33_SCENES.S7_RESULT.start, V33_CUES.CTA_START);
    camPos = [lerp(2.5, 4.2, t), lerp(0.8, 2.4, t), lerp(15.5, 21.5, t)];
    lookAt = [0, lerp(-2.4, -1.6, t), 0];
  }

  /* 2. Seabed, Trench, Segments & Vessels State */
  let trenchProgress = 1;
  let gravelProgress = 1;
  let armorBackfillProgress = 0;
  let vacuumDrainProgress = 0;
  let pressureLockArrows = 0;

  let showFullCompletedTunnel = false;
  let showLeftSegA = false;
  let showRightSegB = false;
  let segBX = 2.75;
  let segBY = placedY;
  let segBFrontOpacity = 0.22;
  let segBAirGlow = 0;
  let segBBallastLevel = 0;
  let showBulkheads = false;
  let showGina = false;
  let ginaCompressed = 0;
  let showDredger = false;
  let dredgerX = -4.0;
  let dredgerArmAngle = -0.35;
  let showPontoons = false;
  let showPontoonCables = false;
  let showSurfaceCargo = false;
  let cargoX = -4.0;

  if (inS1) {
    showFullCompletedTunnel = true;
    armorBackfillProgress = 1;
    showSurfaceCargo = true;
    cargoX = -3.0 + ease(frame, 0, V33_SCENES.S1_HOOK.end) * 6.5;
  } else if (inS3) {
    trenchProgress = ease(frame, V33_CUES.S3_DREDGE_PASS, V33_CUES.S3_GRAVEL_BED);
    gravelProgress = ease(frame, V33_CUES.S3_GRAVEL_BED, V33_SCENES.S3_TRENCH.end - 10);
    showDredger = true;
    dredgerX = lerp(-6.5, 4.5, ease(frame, V33_CUES.S3_DREDGE_PASS, V33_SCENES.S3_TRENCH.end));
    dredgerArmAngle = -0.25 + Math.sin(frame * 0.25) * 0.14;
  } else if (inS4) {
    showLeftSegA = true;
    showRightSegB = true;
    showBulkheads = true;
    segBAirGlow = 1;
    segBFrontOpacity = 0.36;
    const towP = ease(frame, V33_CUES.S4_TOW_IN, V33_SCENES.S4_FLOAT.end - 10);
    segBX = lerp(7.8, 3.05, towP);
    segBY = SEA.SURFACE_Y - 0.15 + Math.sin(frame * 0.15) * 0.05;
    showPontoons = true;
  } else if (inS5) {
    showLeftSegA = true;
    showRightSegB = true;
    showBulkheads = true;
    segBFrontOpacity = 0.35;
    segBBallastLevel = ease(frame, V33_CUES.S5_BALLAST_FILL, V33_SCENES.S5_SINK.end - 25);
    const sinkP = ease(frame, V33_CUES.S5_LOWER_DOWN, V33_SCENES.S5_SINK.end - 12);
    segBX = 3.05;
    segBY = lerp(SEA.SURFACE_Y - 0.15, placedY, sinkP);
    showPontoons = true;
    showPontoonCables = true;
    showGina = true;
  } else if (inS6) {
    showLeftSegA = true;
    showRightSegB = true;
    showBulkheads = true;
    showGina = true;
    segBFrontOpacity = 0.25;
    segBY = placedY;
    vacuumDrainProgress = ease(frame, V33_CUES.S6_VACUUM_DRAIN, V33_CUES.S6_PRESSURE_SNAP);
    const snapP = ease(frame, V33_CUES.S6_PRESSURE_SNAP, V33_CUES.S6_PUNCH);
    segBX = lerp(3.05, 2.74, snapP);
    ginaCompressed = snapP;
    pressureLockArrows = snapP;
  } else if (inS7) {
    showFullCompletedTunnel = true;
    armorBackfillProgress = ease(frame, V33_CUES.S7_BACKFILL, V33_CUES.S7_PILL);
    showSurfaceCargo = true;
    cargoX = -4.5 + ease(frame, V33_SCENES.S7_RESULT.start, V33_CUES.CTA_START) * 8.5;
  }

  /* 3. Scene 2 Compare state */
  const leakProgress = inS2 ? ease(frame, V33_CUES.S2_LEAK_START, V33_CUES.S2_TUBE_FOCUS - 10) : 0;
  const tubeHighlight = inS2 ? ease(frame, V33_CUES.S2_TUBE_FOCUS, V33_SCENES.S2_COMPARE.end) : 0;

  /* 4. Stepper & Screen Projections */
  const activeStep =
    frame >= V33_STEP_AT[4] && frame < V33_STEP_END
      ? 4
      : frame >= V33_STEP_AT[3] && frame < V33_STEP_END
      ? 3
      : frame >= V33_STEP_AT[2] && frame < V33_STEP_END
      ? 2
      : frame >= V33_STEP_AT[1] && frame < V33_STEP_END
      ? 1
      : 0;

  const s1Anchor = projectToScreen([0, placedY, 1.2], camPos, lookAt, fov);
  const s3Anchor = projectToScreen([0.5, SEA.TRENCH_FLOOR_Y + 0.2, 0.5], camPos, lookAt, fov);
  const s5Anchor = projectToScreen([segBX, segBY, 1.0], camPos, lookAt, fov);

  return (
    <AbsoluteFill style={{ backgroundColor: V33_COLORS.skyMid }}>
      <Audio src={staticFile(AUDIO_SRC)} />

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [5.5, 4.8, 21.5], fov: 48, near: 0.2, far: 260 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[V33_COLORS.skyMid]} />
        <fog attach="fog" args={[V33_COLORS.fog, 44, 120]} />

        <hemisphereLight args={['#E0F2FE', '#475569', 0.92]} />
        <directionalLight
          position={[-10, 18, 14]}
          intensity={1.85}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={1}
          shadow-camera-far={65}
          shadow-camera-left={-18}
          shadow-camera-right={18}
          shadow-camera-top={16}
          shadow-camera-bottom={-14}
          shadow-bias={-0.0005}
        />
        <directionalLight position={[12, 8, -10]} intensity={0.55} color="#BAE6FD" />
        <directionalLight position={[0, 10, 16]} intensity={0.45} color="#FFFFFF" />

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

        <SkyAndClouds3D frame={frame} />

        {inMainWorld ? (
          <>
            <SeabedAndWater3D
              frame={frame}
              trenchProgress={trenchProgress}
              gravelProgress={gravelProgress}
              armorBackfillProgress={armorBackfillProgress}
              vacuumDrainProgress={vacuumDrainProgress}
              pressureLockArrows={pressureLockArrows}
            />

            {showFullCompletedTunnel && (
              <>
                <TunnelSegment3D x={-5.4} y={placedY} length={10.8} frontShellOpacity={0.14} />
                <TunnelSegment3D x={5.4} y={placedY} length={10.8} frontShellOpacity={0.14} />
                <TunnelCars3D frame={frame} tunnelY={placedY} />
              </>
            )}

            {showLeftSegA && (
              <TunnelSegment3D
                x={-2.85}
                y={placedY}
                length={SEA.SEG_LEN}
                frontShellOpacity={0.18}
                showEndBulkheads={showBulkheads}
              />
            )}

            {showRightSegB && (
              <TunnelSegment3D
                x={segBX}
                y={segBY}
                length={SEA.SEG_LEN}
                frontShellOpacity={segBFrontOpacity}
                showEndBulkheads={showBulkheads}
                airCoreGlow={segBAirGlow}
                ballastWaterLevel={segBBallastLevel}
                showGinaLeft={showGina}
                ginaCompressed={ginaCompressed}
              />
            )}

            {showDredger && <DredgerVessel3D x={dredgerX} armAngle={dredgerArmAngle} />}
            {showPontoons && (
              <TwinPontoonsAndCables3D x={segBX} segmentY={segBY} showCables={showPontoonCables} />
            )}
            {showSurfaceCargo && <SurfaceCargoShip3D x={cargoX} frame={frame} />}
          </>
        ) : (
          <Compare3D frame={frame} leakProgress={leakProgress} tubeHighlight={tubeHighlight} />
        )}
      </ThreeCanvas>

      {/* Header Editorial */}
      <Video33HeaderOverlay />

      {/* Scene 1 Hook Callout */}
      {inS1 && frame >= V33_CUES.S1_CALLOUT && (
        <LeaderCallout
          fromX={s1Anchor.x}
          fromY={s1Anchor.y}
          boxX={safeBox(s1Anchor).x}
          boxY={safeBox(s1Anchor).y}
          title="IMMERSED TUBE TUNNEL"
          subtitle="Terowongan rakit di dasar laut"
          startFrame={V33_CUES.S1_CALLOUT}
        />
      )}

      {/* Scene 2 Compare */}
      {inS2 && (
        <>
          <SplitScreenBadges
            topLabel="BOR DANGKAL"
            bottomLabel="TABUNG TENGGELAM"
            startFrame={V33_SCENES.S2_COMPARE.start}
            endFrame={V33_SCENES.S2_COMPARE.end}
          />
          <PunchPill
            x={540}
            y={640}
            label="RAWAN BOCOR!"
            tone="danger"
            startFrame={V33_CUES.S2_RAWAN_BOCOR}
            endFrame={V33_CUES.S2_TUBE_FOCUS}
          />
          <PunchPill
            x={540}
            y={1145}
            label="4 TAHAP PRESISI"
            tone="amber"
            startFrame={V33_CUES.S2_TUBE_FOCUS}
            endFrame={V33_SCENES.S2_COMPARE.end}
          />
        </>
      )}

      {/* Stepper Horizontal Anti-Terpotong (1. GALI PARIT · 2. APUNGKAN · 3. TENGGELAM · 4. KUNCI AIR) */}
      <Stepper4Overlay activeStep={activeStep} />

      {/* Scene 3 Callout */}
      {inS3 && frame >= V33_CUES.S3_CALLOUT && (
        <LeaderCallout
          fromX={s3Anchor.x}
          fromY={s3Anchor.y}
          boxX={safeBox(s3Anchor).x}
          boxY={safeBox(s3Anchor).y}
          title="PARIT & PONDASI KERIKIL"
          subtitle="Bantalan rata dasar laut"
          startFrame={V33_CUES.S3_CALLOUT}
        />
      )}

      {/* Scene 4 DataCard */}
      {inS4 && (
        <DataCard
          x={90}
          y={1140}
          title="SEGMEN BETON RAKSASA"
          value="SEKAT KEDAP UDARA"
          unit="Beton 50.000 ton bisa mengapung"
          startFrame={V33_CUES.S4_DATA_CARD}
        />
      )}

      {/* Scene 5 Callout */}
      {inS5 && frame >= V33_CUES.S5_CALLOUT && (
        <LeaderCallout
          fromX={s5Anchor.x}
          fromY={s5Anchor.y}
          boxX={safeBox(s5Anchor).x}
          boxY={safeBox(s5Anchor).y}
          title="TANGKI BALLAST"
          subtitle="Turun presisi tingkat milimeter"
          startFrame={V33_CUES.S5_CALLOUT}
        />
      )}

      {/* Scene 6 PunchPill */}
      {inS6 && (
        <PunchPill
          x={540}
          y={1185}
          label="KEDAP AIR 100%!"
          tone="ok"
          startFrame={V33_CUES.S6_PUNCH}
          endFrame={V33_SCENES.S6_GINA_LOCK.end}
        />
      )}

      {/* Scene 7 Result Pill */}
      {inS7 && (
        <SceneTagPill
          x={540}
          y={325}
          label="KEDAP AIR DITINDIH JUTAAN TON SAMUDRA"
          tone="ok"
          startFrame={V33_CUES.S7_PILL}
          endFrame={V33_CUES.CTA_START}
        />
      )}

      {/* Karaoke Subtitle (sembunyi total saat CTA_START) */}
      <KaraokeSubtitle subtitles={SUBTITLES} hiddenFromFrame={V33_CUES.CTA_START} />

      {/* End CTA Screen Bersih */}
      {frame >= V33_CUES.CTA_START && <EndCTAOverlay startFrame={V33_CUES.CTA_START} />}
    </AbsoluteFill>
  );
};
