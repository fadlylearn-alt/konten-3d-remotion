import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_31.subtitles';
import { CanalWorld3D, SkyAndClouds3D } from './CanalWorld3D';
import { CargoShip3D } from './CargoShip3D';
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
  Video31HeaderOverlay,
} from './OverlayUI';
import { V31_COLORS } from './textures';
import { CANAL, V31_CUES, V31_SCENES, V31_STEP_AT, V31_STEP_END } from './timeline';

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
  x: Math.max(70, Math.min(570, anchor.x - 160)),
  y: Math.max(410, Math.min(1150, anchor.y - 230)),
});

export const Video31TanggaAirTerusanPanama: React.FC = () => {
  const frame = useCurrentFrame();

  const inS1 = frame < V31_SCENES.S1_HOOK.end;
  const inS2 = frame >= V31_SCENES.S2_COMPARE.start && frame < V31_SCENES.S2_COMPARE.end;
  const inS3 = frame >= V31_SCENES.S3_GATE_CLOSE.start && frame < V31_SCENES.S3_GATE_CLOSE.end;
  const inS4 = frame >= V31_SCENES.S4_VALVE_FLOW.start && frame < V31_SCENES.S4_VALVE_FLOW.end;
  const inS5 = frame >= V31_SCENES.S5_WATER_RISE.start && frame < V31_SCENES.S5_WATER_RISE.end;
  const inS6 = frame >= V31_SCENES.S6_ADVANCE_LOCK.start && frame < V31_SCENES.S6_ADVANCE_LOCK.end;
  const inS7 = frame >= V31_SCENES.S7_RESULT.start;
  const inMainWorld = !inS2;

  /* 1. Camera Choreography across all 7 scenes (updates every 2.5-3.5s) */
  let camPos: Vec3 = [3.0, 9.5, 22.0];
  let lookAt: Vec3 = [0.8, 2.0, 0];
  let fov = 48;

  if (inS1) {
    // Wide isometric sweep highlighting low sea vs high Gatun Lake
    const t = ease(frame, 0, V31_SCENES.S1_HOOK.end - 15);
    camPos = [lerp(-7.5, 4.5, t), lerp(8.5, 10.5, t), lerp(21.5, 23.0, t)];
    lookAt = [lerp(-2.0, 1.2, t), lerp(1.5, 2.2, t), 0];
  } else if (inS2) {
    camPos = [0, 3.6, 19.0];
    lookAt = [0, 2.0, 0];
    fov = 50;
  } else if (inS3) {
    // Top-angled view onto Lock Chamber 1 & V-shaped steel gate closing behind ship
    const t = ease(frame, V31_SCENES.S3_GATE_CLOSE.start, V31_SCENES.S3_GATE_CLOSE.end - 10);
    camPos = [lerp(-6.2, -5.8, t), lerp(8.5, 6.8, t), lerp(10.5, 8.8, t)];
    lookAt = [lerp(-3.5, -4.6, t), 0.6, 0];
  } else if (inS4) {
    // Dive down to cutaway underground culvert & valve
    const t = ease(frame, V31_SCENES.S4_VALVE_FLOW.start, V31_SCENES.S4_VALVE_FLOW.end - 10);
    camPos = [lerp(-0.5, 0.5, t), lerp(-0.4, -1.0, t), lerp(11.8, 10.2, t)];
    lookAt = [lerp(-0.8, -1.2, t), -1.5, 0];
  } else if (inS5) {
    // Side cutaway level with rising water lifting cargo ship smoothly
    const t = ease(frame, V31_SCENES.S5_WATER_RISE.start, V31_SCENES.S5_WATER_RISE.end - 10);
    camPos = [lerp(-2.2, -1.8, t), lerp(1.6, 3.2, t), lerp(12.2, 11.4, t)];
    lookAt = [-2.0, lerp(0.8, 2.4, t), 0];
  } else if (inS6) {
    // Follow Gate B opening & ship sailing to Chamber 2 -> fast-forward up to Gatun Lake
    const t = ease(frame, V31_SCENES.S6_ADVANCE_LOCK.start, V31_SCENES.S6_ADVANCE_LOCK.end - 10);
    camPos = [lerp(-1.2, 7.2, t), lerp(4.8, 8.4, t), lerp(12.5, 16.5, t)];
    lookAt = [lerp(1.5, 6.2, t), lerp(2.5, 4.2, t), 0];
  } else if (inS7) {
    // Pull back wide cutaway showcasing complete Panama staircase + calm ship on high lake
    const t = ease(frame, V31_SCENES.S7_RESULT.start, V31_CUES.CTA_START);
    camPos = [lerp(6.0, 2.5, t), lerp(8.5, 10.5, t), lerp(18.5, 24.5, t)];
    lookAt = [lerp(5.0, 1.0, t), lerp(3.8, 2.2, t), 0];
  }

  /* 2. Canal Physics & Ship State */
  let chamber1WaterY: number = CANAL.SEA_Y;
  let chamber2WaterY: number = CANAL.MID_Y;
  let gateAOpen = 1;
  let gateBOpen = 0;
  let gateCOpen = 0;
  let highlightGateA = false;
  let frontWallOpacity = 1;
  let valveOpen = 0;
  let shipX = -8.2;
  let shipWaterY: number = CANAL.SEA_Y;

  if (inS1) {
    shipX = -8.2 + ease(frame, 0, V31_SCENES.S1_HOOK.end) * 1.2;
    shipWaterY = CANAL.SEA_Y;
    gateAOpen = 1;
  } else if (inS3) {
    // Ship enters Chamber 1, then Gate A swings closed in V shape
    const enterP = ease(frame, V31_CUES.S3_SHIP_ENTER, V31_CUES.S3_GATE_CLOSE);
    shipX = lerp(-7.2, CANAL.CHAMBER1_MID_X, enterP);
    shipWaterY = CANAL.SEA_Y;
    gateAOpen = 1 - ease(frame, V31_CUES.S3_GATE_CLOSE, V31_CUES.S3_GATE_CLOSE + 35);
    highlightGateA = frame >= V31_CUES.S3_GATE_CLOSE;
  } else if (inS4) {
    // Front wall becomes semi-transparent, valve opens, water begins bubbling into Chamber 1
    shipX = CANAL.CHAMBER1_MID_X;
    gateAOpen = 0;
    frontWallOpacity = ease(frame, V31_CUES.S4_CUTAWAY_FADE, V31_CUES.S4_CUTAWAY_FADE + 25, 1, 0.24);
    valveOpen = ease(frame, V31_CUES.S4_VALVE_OPEN, V31_CUES.S4_VALVE_OPEN + 24);
    const trickle = ease(frame, V31_CUES.S4_VALVE_OPEN + 15, V31_SCENES.S4_VALVE_FLOW.end);
    chamber1WaterY = lerp(CANAL.SEA_Y, 0.55, trickle);
    shipWaterY = chamber1WaterY;
  } else if (inS5) {
    // Chamber 1 water rises smoothly from 0.55 up to MID_Y (2.35), floating the cargo ship up!
    shipX = CANAL.CHAMBER1_MID_X;
    gateAOpen = 0;
    frontWallOpacity = ease(frame, V31_SCENES.S5_WATER_RISE.end - 30, V31_SCENES.S5_WATER_RISE.end, 0.24, 1);
    valveOpen = 1;
    const liftP = ease(frame, V31_CUES.S5_LIFT_START, V31_SCENES.S5_WATER_RISE.end - 12);
    chamber1WaterY = lerp(0.55, CANAL.MID_Y, liftP);
    shipWaterY = chamber1WaterY;
  } else if (inS6) {
    // Gate B opens -> ship sails into Chamber 2 -> Chamber 2 rises to HIGH_Y -> Gate C opens -> Gatun Lake!
    gateAOpen = 0;
    chamber1WaterY = CANAL.MID_Y;
    if (frame < V31_CUES.S6_SAIL_CHAMBER2 + 45) {
      gateBOpen = ease(frame, V31_CUES.S6_FRONT_OPEN, V31_CUES.S6_FRONT_OPEN + 22);
      const sail1 = ease(frame, V31_CUES.S6_SAIL_CHAMBER2, V31_CUES.S6_SAIL_CHAMBER2 + 45);
      shipX = lerp(CANAL.CHAMBER1_MID_X, CANAL.CHAMBER2_MID_X, sail1);
      shipWaterY = CANAL.MID_Y;
    } else {
      gateBOpen = 0;
      const lift2 = ease(frame, V31_CUES.S6_SAIL_CHAMBER2 + 45, V31_CUES.S6_PUNCH + 10);
      chamber2WaterY = lerp(CANAL.MID_Y, CANAL.HIGH_Y, lift2);
      gateCOpen = ease(frame, V31_CUES.S6_PUNCH - 5, V31_CUES.S6_PUNCH + 18);
      const sail2 = ease(frame, V31_CUES.S6_PUNCH + 8, V31_SCENES.S6_ADVANCE_LOCK.end);
      shipX = lerp(CANAL.CHAMBER2_MID_X, 9.2, sail2);
      shipWaterY = chamber2WaterY;
    }
  } else if (inS7) {
    chamber1WaterY = CANAL.MID_Y;
    chamber2WaterY = CANAL.HIGH_Y;
    gateCOpen = 1;
    shipX = 9.2 + ease(frame, V31_SCENES.S7_RESULT.start, V31_CUES.CTA_START) * 2.2;
    shipWaterY = CANAL.HIGH_Y;
  }

  /* 3. Scene 2 Compare state */
  const slopeFail = inS2 ? ease(frame, V31_CUES.S2_SLOPE_FAIL, V31_CUES.S2_GRAVITY_SWITCH - 10) : 0;
  const gravityHighlight = inS2 ? ease(frame, V31_CUES.S2_GRAVITY_SWITCH, V31_SCENES.S2_COMPARE.end) : 0;

  /* 4. Stepper & Screen Projections */
  const activeStep =
    frame >= V31_STEP_AT[4] && frame < V31_STEP_END
      ? 4
      : frame >= V31_STEP_AT[3] && frame < V31_STEP_END
      ? 3
      : frame >= V31_STEP_AT[2] && frame < V31_STEP_END
      ? 2
      : frame >= V31_STEP_AT[1] && frame < V31_STEP_END
      ? 1
      : 0;

  const s1Anchor = projectToScreen([-6.8, 2.5, 2.75], camPos, lookAt, fov);
  const s3Anchor = projectToScreen([CANAL.GATE_A_X + 0.5, 1.2, 0.2], camPos, lookAt, fov);
  const s4Anchor = projectToScreen([-1.5, CANAL.CULVERT_Y + 0.3, 0.5], camPos, lookAt, fov);

  return (
    <AbsoluteFill style={{ backgroundColor: V31_COLORS.skyMid }}>
      <Audio src={staticFile(AUDIO_SRC)} />

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [-7.5, 8.5, 21.5], fov: 48, near: 0.2, far: 250 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[V31_COLORS.skyMid]} />
        <fog attach="fog" args={[V31_COLORS.fog, 42, 115]} />

        <hemisphereLight args={['#E0F2FE', '#574331', 0.92]} />
        <directionalLight
          position={[-10, 18, 14]}
          intensity={1.9}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={1}
          shadow-camera-far={65}
          shadow-camera-left={-18}
          shadow-camera-right={18}
          shadow-camera-top={14}
          shadow-camera-bottom={-14}
          shadow-bias={-0.0005}
        />
        <directionalLight position={[12, 8, -10]} intensity={0.55} color="#BAE6FD" />
        <directionalLight position={[0, 12, 16]} intensity={0.45} color="#FFFFFF" />

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

        <SkyAndClouds3D frame={frame} />

        {inMainWorld ? (
          <>
            <CanalWorld3D
              frame={frame}
              chamber1WaterY={chamber1WaterY}
              chamber2WaterY={chamber2WaterY}
              gateAOpen={gateAOpen}
              gateBOpen={gateBOpen}
              gateCOpen={gateCOpen}
              highlightGateA={highlightGateA}
              frontWallOpacity={frontWallOpacity}
              valveOpen={valveOpen}
              showElevationRuler={inS1 && frame >= V31_CUES.S1_ELEVATION_LINE}
            />
            <CargoShip3D x={shipX} waterY={shipWaterY} frame={frame} />
          </>
        ) : (
          <Compare3D frame={frame} slopeFail={slopeFail} gravityHighlight={gravityHighlight} />
        )}
      </ThreeCanvas>

      {/* Header Editorial */}
      <Video31HeaderOverlay />

      {/* Scene 1 Hook Callouts */}
      {inS1 && (
        <>
          <SceneTagPill
            x={540}
            y={325}
            label="TERUSAN PANAMA · 0 POMPA · 0 DEREK"
            tone="amber"
            startFrame={V31_CUES.S1_CALLOUT}
            endFrame={V31_SCENES.S1_HOOK.end}
          />
          {frame >= V31_CUES.S1_ELEVATION_LINE && (
            <LeaderCallout
              fromX={s1Anchor.x}
              fromY={s1Anchor.y}
              boxX={safeBox(s1Anchor).x}
              boxY={safeBox(s1Anchor).y}
              title="NAIK ±26 METER"
              subtitle="Setara gedung 8 lantai"
              startFrame={V31_CUES.S1_ELEVATION_LINE}
            />
          )}
        </>
      )}

      {/* Scene 2 Compare */}
      {inS2 && (
        <>
          <SplitScreenBadges
            topLabel="ALIRAN BEBAS"
            bottomLabel="SISTEM KUNCI KANAL"
            startFrame={V31_SCENES.S2_COMPARE.start}
            endFrame={V31_SCENES.S2_COMPARE.end}
          />
          <PunchPill
            x={540}
            y={640}
            label="MUSTAHIL!"
            tone="danger"
            startFrame={V31_CUES.S2_MUSTAHIL}
            endFrame={V31_CUES.S2_GRAVITY_SWITCH}
          />
          <DataCard
            x={90}
            y={1140}
            title="TENAGA SISTEM KUNCI KANAL"
            value="100% GRAVITASI"
            unit="Sumber air: Danau Gatun"
            startFrame={V31_CUES.S2_GRAVITY_SWITCH}
          />
        </>
      )}

      {/* Stepper 4 Tahap (Scenes 3-6) */}
      <Stepper4Overlay activeStep={activeStep} />

      {/* Scene 3 Callout */}
      {inS3 && frame >= V31_CUES.S3_CALLOUT && (
        <LeaderCallout
          fromX={s3Anchor.x}
          fromY={s3Anchor.y}
          boxX={safeBox(s3Anchor).x}
          boxY={safeBox(s3Anchor).y}
          title="GERBANG BAJA V"
          subtitle="Makin ditekan air, makin rapat"
          startFrame={V31_CUES.S3_CALLOUT}
        />
      )}

      {/* Scene 4 Callout */}
      {inS4 && frame >= V31_CUES.S4_CALLOUT && (
        <LeaderCallout
          fromX={s4Anchor.x}
          fromY={s4Anchor.y}
          boxX={safeBox(s4Anchor).x}
          boxY={safeBox(s4Anchor).y}
          title="SALURAN GRAVITASI"
          subtitle="Air mengalir dari bawah tanpa ombak"
          startFrame={V31_CUES.S4_CALLOUT}
        />
      )}

      {/* Scene 5 DataCard */}
      {inS5 && (
        <DataCard
          x={90}
          y={1145}
          title="GAYA APUNG ARCHIMEDES"
          value="TERANGKAT MULUS"
          unit="Air mengangkat beban ratusan ribu ton"
          startFrame={V31_CUES.S5_DATA_CARD}
        />
      )}

      {/* Scene 6 PunchPill */}
      {inS6 && (
        <PunchPill
          x={540}
          y={1195}
          label="NAIK 26 METER!"
          tone="ok"
          startFrame={V31_CUES.S6_PUNCH}
          endFrame={V31_SCENES.S6_ADVANCE_LOCK.end}
        />
      )}

      {/* Scene 7 Result */}
      {inS7 && (
        <SceneTagPill
          x={540}
          y={325}
          label="BERMODAL BERAT AIR SENDIRI"
          tone="ok"
          startFrame={V31_CUES.S7_PILL}
          endFrame={V31_CUES.CTA_START}
        />
      )}

      {/* Karaoke Subtitle */}
      <KaraokeSubtitle subtitles={SUBTITLES} />

      {/* End CTA Overlay */}
      {frame >= V31_CUES.CTA_START && <EndCTAOverlay startFrame={V31_CUES.CTA_START} />}
    </AbsoluteFill>
  );
};
