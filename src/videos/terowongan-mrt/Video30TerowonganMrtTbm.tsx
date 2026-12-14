import React, { useLayoutEffect, useMemo } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_30.subtitles';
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
  Video30HeaderOverlay,
} from './OverlayUI';
import { Tbm3D } from './Tbm3D';
import { V30_COLORS } from './textures';
import { V30_CUES, V30_SCENES, V30_STEP_AT, V30_STEP_END, WORLD } from './timeline';
import {
  CityBlock3D,
  GroutLayer3D,
  MrtTrain3D,
  SkyAndClouds3D,
  SoilCutaway3D,
  TunnelLining3D,
} from './World3D';

const FPS = 30;
const FOV = 48;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const ease = (frame: number, from: number, to: number, a = 0, b = 1) =>
  interpolate(frame, [from, to], [a, b], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

type Vec3 = [number, number, number];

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

/** Proyeksi titik dunia -> piksel kanvas 1080x1920 (untuk anchor callout HUD). */
function projectToScreen(point: Vec3, camPos: Vec3, lookAt: Vec3, fov: number): { x: number; y: number } {
  const cam = new THREE.PerspectiveCamera(fov, 1080 / 1920, 0.1, 500);
  cam.position.set(camPos[0], camPos[1], camPos[2]);
  cam.lookAt(lookAt[0], lookAt[1], lookAt[2]);
  cam.updateMatrixWorld(true);
  cam.updateProjectionMatrix();
  const v = new THREE.Vector3(point[0], point[1], point[2]).project(cam);
  return { x: (v.x * 0.5 + 0.5) * 1080, y: (-v.y * 0.5 + 0.5) * 1920 };
}

const safeBox = (anchor: { x: number; y: number }) => ({
  x: Math.max(70, Math.min(600, anchor.x - 360)),
  y: Math.max(390, Math.min(1180, anchor.y + 120)),
});

export const Video30TerowonganMrtTbm: React.FC = () => {
  const frame = useCurrentFrame();

  const inS1 = frame < V30_SCENES.S1_HOOK.end;
  const inS2 = frame >= V30_SCENES.S2_COMPARE.start && frame < V30_SCENES.S2_COMPARE.end;
  const inS3 = frame >= V30_SCENES.S3_PRESSURE.start && frame < V30_SCENES.S3_PRESSURE.end;
  const inS4 = frame >= V30_SCENES.S4_CONVEYOR.start && frame < V30_SCENES.S4_CONVEYOR.end;
  const inS5 = frame >= V30_SCENES.S5_RINGS.start && frame < V30_SCENES.S5_RINGS.end;
  const inS6 = frame >= V30_SCENES.S6_GROUT.start && frame < V30_SCENES.S6_GROUT.end;
  const inS7 = frame >= V30_SCENES.S7_RESULT.start;
  const inMainWorld = !inS2;

  /* ----------------------------- Kamera ----------------------------- */
  let camPos: Vec3 = [6.5, 6.0, 13.5];
  let lookAt: Vec3 = [0, 1.0, -3];
  let fov = FOV;

  if (inS1) {
    const t = ease(frame, V30_CUES.S1_DIVE, V30_SCENES.S1_HOOK.end - 20);
    camPos = [lerp(5.5, 7.6, t), lerp(6.6, 1.4, t), lerp(13.0, 15.5, t)];
    lookAt = [lerp(0, 3.2, t), lerp(1.2, -3.3, t), lerp(-3, 0, t)];
  } else if (inS2) {
    camPos = [0, 3.6, 19];
    lookAt = [0, 2.0, 0];
    fov = 50;
  } else if (inS3) {
    const t = ease(frame, V30_SCENES.S3_PRESSURE.start, V30_SCENES.S3_PRESSURE.end);
    camPos = [lerp(12.6, 11.4, t), lerp(-1.0, -1.7, t), lerp(6.8, 5.4, t)];
    lookAt = [lerp(8.4, 8.8, t), -4.0, 0];
  } else if (inS4) {
    const t = ease(frame, V30_SCENES.S4_CONVEYOR.start, V30_SCENES.S4_CONVEYOR.end);
    camPos = [lerp(8.2, 6.6, t), lerp(-1.4, -1.8, t), lerp(8.0, 7.0, t)];
    lookAt = [lerp(5.6, 4.8, t), -4.0, 0];
  } else if (inS5) {
    const t = ease(frame, V30_SCENES.S5_RINGS.start, V30_SCENES.S5_RINGS.end);
    camPos = [lerp(3.4, 1.8, t), lerp(-1.2, -1.6, t), lerp(8.2, 7.2, t)];
    lookAt = [lerp(2.2, 1.6, t), -4.1, 0];
  } else if (inS6) {
    const t = ease(frame, V30_SCENES.S6_GROUT.start, V30_SCENES.S6_GROUT.end);
    camPos = [lerp(1.4, 0.2, t), lerp(-2.0, -2.4, t), lerp(5.6, 4.8, t)];
    lookAt = [lerp(0.6, 0.2, t), -3.5, 0];
  } else if (inS7) {
    const t = ease(frame, V30_SCENES.S7_RESULT.start, V30_CUES.CTA_START + 30);
    camPos = [lerp(6.0, 9.5, t), lerp(2.2, 5.2, t), lerp(14.0, 20.5, t)];
    lookAt = [lerp(1.0, 0, t), lerp(-2.4, -1.4, t), 0];
  }

  /* --------------------------- State scene -------------------------- */
  const cutterAngle = frame * (inS3 ? 0.42 : 0.24);
  const faceSparks = inS1 ? ease(frame, V30_CUES.S1_DIVE, V30_CUES.S1_DIVE + 40, 0.2, 0.8) : inS3 ? 1 : 0.5;

  const shellOpacity = inS4
    ? ease(frame, V30_SCENES.S4_CONVEYOR.start, V30_SCENES.S4_CONVEYOR.start + 28, 1, 0.25)
    : inS5
    ? ease(frame, V30_SCENES.S5_RINGS.start, V30_SCENES.S5_RINGS.start + 24, 0.25, 0.4)
    : 1;

  const screwAngle = frame * 0.4;
  const screwFlow = inS4 ? ease(frame, V30_CUES.S4_SUCK - 20, V30_CUES.S4_PIPE, 0, 1) : inS3 ? 0.25 : 0.4;

  const pressureArrows = inS3 ? ease(frame, V30_CUES.S3_PRESSURE, V30_CUES.S3_PRESSURE + 26) : 0;

  const erectorAngle = inS5
    ? ease(frame, V30_CUES.S5_ARM, V30_CUES.S5_KOKOH) * Math.PI * 2
    : frame * 0.02;
  const erectorReach = inS5 ? 0.5 + Math.sin(frame * 0.16) * 0.45 : 0;
  const erectorHasSegment = inS5;

  const ringProgress = inS5 ? ease(frame, V30_CUES.S5_RING, V30_CUES.S5_KOKOH) : 1;
  const builtRings = inS5 ? 8 : 10;

  const groutProgress = inS6 ? ease(frame, V30_CUES.S6_INJECT, V30_CUES.S6_HARDEN) : inS7 ? 1 : 0;
  const groutHardened = inS6 ? ease(frame, V30_CUES.S6_HARDEN, V30_SCENES.S6_GROUT.end) : inS7 ? 1 : 0;

  const trainX = inS7
    ? interpolate(frame, [V30_CUES.S7_TRAIN, V30_CUES.END], [-9.5, 0.5], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.quad),
      })
    : -9.5;

  const collapse = inS2 ? ease(frame, V30_CUES.S2_COLLAPSE, V30_CUES.S2_AMBLES) : 0;
  const tbmFocus = inS2 ? ease(frame, V30_CUES.S2_TBM_SIDE, V30_CUES.S2_FOUR_STEPS) : 0;

  /* ------------------------------ HUD ------------------------------- */
  const activeStep =
    frame >= V30_STEP_AT[4] && frame < V30_STEP_END
      ? 4
      : frame >= V30_STEP_AT[3] && frame < V30_STEP_END
      ? 3
      : frame >= V30_STEP_AT[2] && frame < V30_STEP_END
      ? 2
      : frame >= V30_STEP_AT[1] && frame < V30_STEP_END
      ? 1
      : 0;

  const anchors = useMemo(() => {
    const tbmBody: Vec3 = [(WORLD.TBM_X0 + WORLD.TBM_X1) / 2, WORLD.TUNNEL_Y + WORLD.TBM_R * 0.7, 0.4];
    return { tbmBody };
  }, []);

  const s1Anchor = projectToScreen(anchors.tbmBody, camPos, lookAt, fov);
  const s3Anchor = projectToScreen([WORLD.TBM_X1 - 0.1, WORLD.TUNNEL_Y + 0.5, 0.5], camPos, lookAt, fov);
  const s4Anchor = projectToScreen([5.4, WORLD.TUNNEL_Y + 0.35, 0.5], camPos, lookAt, fov);
  const s5Anchor = projectToScreen([WORLD.TBM_X0 + 0.5, WORLD.TUNNEL_Y + 0.3, 0.5], camPos, lookAt, fov);
  const s6Anchor = projectToScreen([WORLD.TBM_X0 - 0.9, WORLD.TUNNEL_Y + WORLD.RING_OUTER, 0.4], camPos, lookAt, fov);

  return (
    <AbsoluteFill style={{ backgroundColor: V30_COLORS.skyMid }}>
      <Audio src={staticFile(AUDIO_SRC)} />

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [6.5, 6.0, 13.5], fov: FOV, near: 0.1, far: 400 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[V30_COLORS.skyMid]} />
        <fog attach="fog" args={[V30_COLORS.fog, 42, 120]} />

        <hemisphereLight args={['#DCE3E6', '#6B5A45', 0.95]} />
        <directionalLight
          position={[-9, 16, 12]}
          intensity={2.0}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={1}
          shadow-camera-far={60}
          shadow-camera-left={-16}
          shadow-camera-right={16}
          shadow-camera-top={14}
          shadow-camera-bottom={-14}
          shadow-bias={-0.0005}
        />
        <directionalLight position={[12, 6, -10]} intensity={0.55} color="#BFD4E6" />
        <directionalLight position={[0, 12, -14]} intensity={0.6} color="#FFFFFF" />

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

        {inMainWorld ? (
          <>
            <SkyAndClouds3D frame={frame} />
            <CityBlock3D frame={frame} />
            <SoilCutaway3D />
            <TunnelLining3D builtRings={builtRings} ringProgress={ringProgress} />
            <GroutLayer3D progress={groutProgress} hardened={groutHardened} />
            <MrtTrain3D x={trainX} />
            <Tbm3D
              frame={frame}
              shellOpacity={shellOpacity}
              cutterAngle={cutterAngle}
              screwAngle={screwAngle}
              screwFlow={screwFlow}
              erectorAngle={erectorAngle}
              erectorReach={erectorReach}
              erectorHasSegment={erectorHasSegment}
              pressureArrows={pressureArrows}
              faceSparks={faceSparks}
            />
          </>
        ) : (
          <Compare3D frame={frame} collapse={collapse} tbmFocus={tbmFocus} />
        )}
      </ThreeCanvas>

      <Video30HeaderOverlay />

      {/* Scene 1 — hook */}
      {inS1 && (
        <>
          <SceneTagPill
            x={540}
            y={330}
            label="DIBOR TEPAT DI BAWAH GEDUNG & JALAN"
            tone="amber"
            startFrame={14}
            endFrame={V30_SCENES.S1_HOOK.end}
          />
          {frame >= V30_CUES.S1_TBM_LABEL && (
            <LeaderCallout
              fromX={s1Anchor.x}
              fromY={s1Anchor.y}
              boxX={safeBox(s1Anchor).x}
              boxY={safeBox(s1Anchor).y}
              title="TUNNEL BORING MACHINE"
              subtitle="Pabrik Terowongan Otomatis"
              startFrame={V30_CUES.S1_TBM_LABEL}
            />
          )}
        </>
      )}

      {/* Scene 2 — perbandingan */}
      {inS2 && (
        <>
          <SplitScreenBadges
            topLabel="GALIAN BIASA"
            bottomLabel="METODE TBM"
            topTone="danger"
            bottomTone="ok"
            startFrame={V30_SCENES.S2_COMPARE.start}
            endFrame={V30_SCENES.S2_COMPARE.end}
          />
          <PunchPill
            x={540}
            y={640}
            label="AMBLES!"
            tone="danger"
            startFrame={V30_CUES.S2_AMBLES}
            endFrame={V30_CUES.S2_TBM_SIDE}
          />
          <PunchPill
            x={540}
            y={1130}
            label="4 LANGKAH PRESISI"
            tone="amber"
            startFrame={V30_CUES.S2_FOUR_STEPS}
            endFrame={V30_SCENES.S2_COMPARE.end}
          />
        </>
      )}

      <Stepper4Overlay activeStep={activeStep} />

      {/* Scene 3 — tekanan muka galian */}
      {inS3 && (
        <>
          <LeaderCallout
            fromX={s3Anchor.x}
            fromY={s3Anchor.y}
            boxX={safeBox(s3Anchor).x}
            boxY={safeBox(s3Anchor).y}
            title="CUTTERHEAD"
            subtitle="Kepala bor raksasa"
            startFrame={V30_CUES.S3_CUTTER}
          />
          <DataCard
            x={90}
            y={1150}
            title="TEKANAN MESIN = TEKANAN TANAH"
            value="SETARA"
            unit="Tanah di atas tetap stabil"
            startFrame={V30_CUES.S3_EQUAL}
          />
        </>
      )}

      {/* Scene 4 — screw conveyor */}
      {inS4 && (
        <LeaderCallout
          fromX={s4Anchor.x}
          fromY={s4Anchor.y}
          boxX={safeBox(s4Anchor).x}
          boxY={safeBox(s4Anchor).y}
          title="SCREW CONVEYOR"
          subtitle="Buang tanah tanpa bocor tekanan"
          startFrame={V30_CUES.S4_PIPE}
        />
      )}

      {/* Scene 5 — cincin beton precast */}
      {inS5 && (
        <LeaderCallout
          fromX={s5Anchor.x}
          fromY={s5Anchor.y}
          boxX={safeBox(s5Anchor).x}
          boxY={safeBox(s5Anchor).y}
          title="BETON PRECAST"
          subtitle="Dinding permanen instan"
          startFrame={V30_CUES.S5_PRECAST}
        />
      )}

      {/* Scene 6 — grouting */}
      {inS6 && (
        <>
          <LeaderCallout
            fromX={s6Anchor.x}
            fromY={s6Anchor.y}
            boxX={safeBox(s6Anchor).x}
            boxY={safeBox(s6Anchor).y}
            title="CELAH GROUTING"
            subtitle="Diisi semen hingga mengeras"
            startFrame={V30_CUES.S6_GAP}
          />
          <PunchPill
            x={540}
            y={1230}
            label="TERKUNCI RAPAT!"
            tone="amber"
            startFrame={V30_CUES.S6_LOCKED}
            endFrame={V30_SCENES.S6_GROUT.end}
          />
        </>
      )}

      {/* Scene 7 — hasil */}
      {inS7 && (
        <SceneTagPill
          x={540}
          y={330}
          label="JALAN DI ATAS TETAP AMAN TANPA RETAK"
          tone="ok"
          startFrame={V30_CUES.S7_ROAD}
          endFrame={V30_CUES.CTA_START}
        />
      )}

      <KaraokeSubtitle subtitles={SUBTITLES} />

      {frame >= V30_CUES.CTA_START && <EndCTAOverlay startFrame={V30_CUES.CTA_START} />}
    </AbsoluteFill>
  );
};

export const VIDEO30_FPS_EXPORT = FPS;
