import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_38.subtitles';
import { Compare3D } from './Compare3D';
import {
  DataCard,
  EndAffiliateCTAOverlay,
  KaraokeSubtitle,
  LeaderCallout,
  PunchPill,
  SceneTagPill,
  SplitScreenBadges,
  Stepper4Overlay,
  Video38HeaderOverlay,
} from './OverlayUI';
import { V38_COLORS } from './textures';
import { FLOOR_WORLD, V38_CUES, V38_SCENES, V38_STEP_AT, V38_STEP_END } from './timeline';
import { World3D } from './World3D';

const FPS = 30;
const FOV = 48;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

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

/** Proyeksi titik dunia -> piksel kanvas 1080x1920 untuk anchor LeaderCallout. */
function projectToScreen(point: Vec3, camPos: Vec3, lookAt: Vec3, fov: number): { x: number; y: number } {
  const cam = new THREE.PerspectiveCamera(fov, 1080 / 1920, 0.1, 400);
  cam.position.set(camPos[0], camPos[1], camPos[2]);
  cam.lookAt(lookAt[0], lookAt[1], lookAt[2]);
  cam.updateMatrixWorld(true);
  cam.updateProjectionMatrix();
  const v = new THREE.Vector3(point[0], point[1], point[2]).project(cam);
  return { x: (v.x * 0.5 + 0.5) * 1080, y: (-v.y * 0.5 + 0.5) * 1920 };
}

const safeBox = (anchor: { x: number; y: number }, width = 420) => ({
  x: Math.max(70, Math.min(1010 - width, anchor.x - width * 0.5)),
  y: Math.max(410, Math.min(1150, anchor.y + 130)),
});

export const Video38LantaiGranitMeledakPopping: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const inS1 = frame < V38_SCENES.S1_HOOK.end;
  const inS2 = frame >= V38_SCENES.S2_COMPARE.start && frame < V38_SCENES.S2_COMPARE.end;
  const inS3 = frame >= V38_SCENES.S3_VOID.start && frame < V38_SCENES.S3_VOID.end;
  const inS4 = frame >= V38_SCENES.S4_THERMAL.start && frame < V38_SCENES.S4_THERMAL.end;
  const inS5 = frame >= V38_SCENES.S5_POPPING.start && frame < V38_SCENES.S5_POPPING.end;
  const inS6 = frame >= V38_SCENES.S6_LEVELER.start && frame < V38_SCENES.S6_LEVELER.end;
  const inS7 = frame >= V38_SCENES.S7_RESULT.start;
  const inMainWorld = !inS2;

  /* ----------------------------- Kamera ----------------------------- */
  let camPos: Vec3 = [3.4, 2.5, 9.8];
  let lookAt: Vec3 = [0, -1.65, -2.0];
  let fov = FOV;

  if (inS1) {
    const t = ease(frame, 0, V38_SCENES.S1_HOOK.end - 15);
    camPos = [lerp(2.6, 3.6, t), lerp(1.5, 2.3, t), lerp(8.4, 9.4, t)];
    lookAt = [0, lerp(-1.35, -1.55, t), lerp(-1.6, -1.8, t)];
  } else if (inS2) {
    camPos = [0, 0.5, 13.6];
    lookAt = [0, -0.35, -1.2];
    fov = 49;
  } else if (inS3) {
    const t = ease(frame, V38_SCENES.S3_VOID.start, V38_SCENES.S3_VOID.end);
    camPos = [lerp(3.2, 2.2, t), lerp(4.6, 4.2, t), lerp(8.6, 7.9, t)];
    lookAt = [0, -0.9, -2.1];
  } else if (inS4) {
    const t = ease(frame, V38_SCENES.S4_THERMAL.start, V38_SCENES.S4_THERMAL.end);
    camPos = [lerp(3.8, 2.6, t), lerp(2.7, 2.2, t), lerp(8.4, 7.5, t)];
    lookAt = [0, -1.15, -1.6];
  } else if (inS5) {
    const t = ease(frame, V38_SCENES.S5_POPPING.start, V38_SCENES.S5_POPPING.end);
    camPos = [lerp(1.5, 0.85, t), lerp(1.35, 1.15, t), lerp(6.2, 5.5, t)];
    lookAt = [0, -0.75, -0.65];
  } else if (inS6) {
    const t = ease(frame, V38_SCENES.S6_LEVELER.start, V38_SCENES.S6_LEVELER.end);
    camPos = [lerp(2.1, 1.45, t), lerp(2.05, 1.72, t), lerp(6.1, 5.35, t)];
    lookAt = [0, -0.58, -0.85];
  } else if (inS7) {
    const t = ease(frame, V38_SCENES.S7_RESULT.start, V38_CUES.CTA_START);
    camPos = [lerp(2.4, 4.2, t), lerp(2.2, 3.1, t), lerp(7.6, 10.4, t)];
    lookAt = [0, lerp(-1.0, -1.5, t), -1.8];
  }

  /* --------------------------- State scene -------------------------- */
  const s1PopSpring =
    inS1 && frame >= V38_CUES.S1_BUCKLE
      ? spring({ frame: frame - V38_CUES.S1_BUCKLE, fps, config: { damping: 10, stiffness: 205, mass: 0.75 } })
      : 0;
  const s5PopSpring =
    inS5 && frame >= V38_CUES.S5_SNAP_BREAK
      ? spring({ frame: frame - V38_CUES.S5_SNAP_BREAK, fps, config: { damping: 10, stiffness: 210, mass: 0.75 } })
      : 0;
  const poppingAmount = inS1 ? s1PopSpring : inS5 ? s5PopSpring : 0;

  // Scene 2
  const badStress = inS2 ? ease(frame, V38_CUES.S2_BAD_MORTAR + 25, V38_CUES.S2_BOMB + 15) : 0;
  const goodFocus = inS2 ? ease(frame, V38_CUES.S2_GOOD_SIDE, V38_CUES.S2_FOUR_STEPS) : 0;

  // Scene 3
  const xrayAmount = inS3 ? ease(frame, V38_CUES.S3_XRAY, V38_CUES.S3_XRAY + 24) : 0;
  const voidGlow = inS3 ? ease(frame, V38_CUES.S3_HOLLOW_GLOW, V38_CUES.S3_HOLLOW_GLOW + 26) : 0;

  // Scene 4 & 5
  const thermalHeat = inS4 ? ease(frame, V38_CUES.S4_HEAT_RISE, V38_CUES.S4_EXPAND + 20) : inS5 ? 0.35 : 0;
  const horizontalForce = inS4
    ? ease(frame, V38_CUES.S4_PUSH - 12, V38_CUES.S4_PUSH + 22)
    : inS5
    ? ease(frame, V38_SCENES.S5_POPPING.start, V38_CUES.S5_DEFLECT_UP, 0.75, 1)
    : 0;
  const verticalForce = inS5 ? ease(frame, V38_CUES.S5_DEFLECT_UP, V38_CUES.S5_SNAP_BREAK + 12) : 0;

  // Scene 6
  const solutionMode = inS6 ? 1 : 0;
  const notchedProgress = inS6 ? ease(frame, V38_CUES.S6_NOTCHED_SPREAD, V38_CUES.S6_TILES_DROP) : 0;
  const tileDropProgress = inS6 ? ease(frame, V38_CUES.S6_TILES_DROP, V38_CUES.S6_LEVELER_IN) : 0;
  const levelerDropProgress = inS6 ? ease(frame, V38_CUES.S6_LEVELER_IN, V38_CUES.S6_PIN_TURN) : 0;
  const pinLockProgress = inS6 ? ease(frame, V38_CUES.S6_PIN_TURN, V38_CUES.S6_NUT_LOCK) : 0;
  const nutTightenProgress = inS6
    ? spring({
        frame: Math.max(0, frame - V38_CUES.S6_NUT_LOCK),
        fps,
        config: { damping: 14, stiffness: 170 },
      }) * (frame >= V38_CUES.S6_NUT_LOCK ? 1 : 0)
    : 0;
  const laserLevelProgress = inS6 ? ease(frame, V38_CUES.S6_NUT_LOCK + 18, V38_CUES.S6_NUT_LOCK + 42) : 0;

  // Scene 7
  const glossSweep = inS7 ? ease(frame, V38_CUES.S7_GLOSS_SWEEP, V38_CUES.CTA_START - 12) : 0;
  const ctaMix = frame >= V38_CUES.CTA_START ? ease(frame, V38_CUES.CTA_START, V38_CUES.CTA_START + 16) : 0;

  /* ------------------------------ HUD ------------------------------- */
  const activeStep =
    frame >= V38_STEP_AT[4] && frame < V38_STEP_END
      ? 4
      : frame >= V38_STEP_AT[3] && frame < V38_STEP_END
      ? 3
      : frame >= V38_STEP_AT[2] && frame < V38_STEP_END
      ? 2
      : frame >= V38_STEP_AT[1] && frame < V38_STEP_END
      ? 1
      : 0;

  const s1Anchor = projectToScreen([0, FLOOR_WORLD.TILE_TOP_Y + 0.55, -0.35], camPos, lookAt, fov);
  const s4Anchor = projectToScreen([0, FLOOR_WORLD.TILE_TOP_Y + 0.38, -0.35], camPos, lookAt, fov);
  const s6Anchor = projectToScreen([0, FLOOR_WORLD.TILE_TOP_Y + 0.85, -0.65], camPos, lookAt, fov);

  return (
    <AbsoluteFill style={{ backgroundColor: V38_COLORS.bgMid }}>
      <Audio src={staticFile(AUDIO_SRC)} />

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [3.4, 2.5, 9.8], fov: FOV, near: 0.1, far: 300 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[V38_COLORS.bgMid]} />
        <fog attach="fog" args={[V38_COLORS.fog, 28, 75]} />

        {/* Pencahayaan 3-arah + bayangan lembut */}
        <hemisphereLight args={['#EEF2F6', '#6B5A45', 0.92]} />
        <directionalLight
          position={[-7, 13, 10]}
          intensity={1.95}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={1}
          shadow-camera-far={45}
          shadow-camera-left={-10}
          shadow-camera-right={10}
          shadow-camera-top={10}
          shadow-camera-bottom={-10}
          shadow-bias={-0.0005}
        />
        <directionalLight position={[10, 6, -8]} intensity={0.62} color="#CBD5E1" />
        <directionalLight position={[0, 10, -10]} intensity={0.55} color="#FFFBEB" />

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

        {inMainWorld ? (
          <World3D
            frame={frame}
            poppingAmount={poppingAmount}
            xrayAmount={xrayAmount}
            voidGlow={voidGlow}
            thermalHeat={thermalHeat}
            horizontalForce={horizontalForce}
            verticalForce={verticalForce}
            solutionMode={solutionMode}
            notchedProgress={notchedProgress}
            tileDropProgress={tileDropProgress}
            levelerDropProgress={levelerDropProgress}
            pinLockProgress={pinLockProgress}
            nutTightenProgress={nutTightenProgress}
            laserLevelProgress={laserLevelProgress}
            glossSweep={glossSweep}
            ctaMix={ctaMix}
            camPos={camPos}
            lookAt={lookAt}
          />
        ) : (
          <Compare3D frame={frame} badStress={badStress} goodFocus={goodFocus} />
        )}
      </ThreeCanvas>

      {/* Header Editorial (fade out mulus saat CTA Turntable muncul) */}
      <Video38HeaderOverlay fadeOutAt={V38_CUES.CTA_START} />

      {/* Scene 1 — Hook Popping */}
      {inS1 && (
        <>
          <SceneTagPill
            x={540}
            y={316}
            label="LANTAI TERANGKAT & MELEDAK SENDIRI"
            tone="danger"
            startFrame={14}
            endFrame={V38_SCENES.S1_HOOK.end}
          />
          {frame >= V38_CUES.S1_CALLOUT && (
            <LeaderCallout
              fromX={s1Anchor.x}
              fromY={s1Anchor.y}
              boxX={safeBox(s1Anchor).x}
              boxY={safeBox(s1Anchor).y}
              title="FENOMENA POPPING"
              subtitle="Lantai terangkat & retak sendiri"
              startFrame={V38_CUES.S1_CALLOUT}
            />
          )}
        </>
      )}

      {/* Scene 2 — Perbandingan Split-Screen */}
      {inS2 && (
        <>
          <SplitScreenBadges
            topLabel="ADUKAN TOTOL"
            bottomLabel="FULL BED + PERATA"
            topTone="danger"
            bottomTone="ok"
            startFrame={V38_SCENES.S2_COMPARE.start}
            endFrame={V38_SCENES.S2_COMPARE.end}
          />
          <PunchPill
            x={540}
            y={640}
            label="BOM WAKTU!"
            tone="danger"
            startFrame={V38_CUES.S2_BOMB}
            endFrame={V38_CUES.S2_GOOD_SIDE}
          />
          <PunchPill
            x={540}
            y={1210}
            label="4 LANGKAH SOLUSI"
            tone="amber"
            startFrame={V38_CUES.S2_FOUR_STEPS}
            endFrame={V38_SCENES.S2_COMPARE.end}
          />
        </>
      )}

      {/* Stepper 4 Tahap (Scene 3–6, label pendek bebas terpotong) */}
      <Stepper4Overlay activeStep={activeStep} />

      {/* Scene 3 — Rongga Udara di Bawah Granit */}
      {inS3 && (
        <DataCard
          x={80}
          y={1100}
          title="RONGGA UDARA (KOPONG)"
          value="< 50%"
          unit="Area rekat < 50% · Mudah lepas"
          tone="danger"
          startFrame={V38_CUES.S3_DATACARD}
        />
      )}

      {/* Scene 4 — Pemuaian Termal */}
      {inS4 && (
        <LeaderCallout
          fromX={s4Anchor.x}
          fromY={s4Anchor.y}
          boxX={safeBox(s4Anchor).x}
          boxY={safeBox(s4Anchor).y}
          title="EKSPANSI TERMAL"
          subtitle="Ubin memuai saat suhu berubah"
          startFrame={V38_CUES.S4_EXPAND}
        />
      )}

      {/* Scene 5 — Gaya Tekan Melompat & Popping */}
      {inS5 && (
        <PunchPill
          x={540}
          y={1185}
          label="POPPING!"
          tone="danger"
          startFrame={V38_CUES.S5_SNAP_BREAK}
          endFrame={V38_SCENES.S5_POPPING.end}
        />
      )}

      {/* Scene 6 — Perekat Bergerigi + Alat Perata Keramik */}
      {inS6 && (
        <LeaderCallout
          fromX={s6Anchor.x}
          fromY={s6Anchor.y}
          boxX={safeBox(s6Anchor, 460).x}
          boxY={safeBox(s6Anchor, 460).y}
          width={460}
          title="TILE LEVELING SYSTEM"
          subtitle="Rata presisi 0 mm · Nat seragam 2 mm"
          startFrame={V38_CUES.S6_CALLOUT}
        />
      )}

      {/* Scene 7A — Hasil Akhir */}
      {inS7 && frame < V38_CUES.CTA_START && (
        <SceneTagPill
          x={540}
          y={316}
          label="LANTAI MULUS & AWET ANTI MELEDAK"
          tone="ok"
          startFrame={V38_SCENES.S7_RESULT.start + 12}
          endFrame={V38_CUES.CTA_START}
        />
      )}

      {/* Karaoke Subtitle (Wajib disembunyikan total saat End Affiliate CTA muncul) */}
      <KaraokeSubtitle subtitles={SUBTITLES} hideAfterFrame={V38_CUES.CTA_START} />

      {/* Scene 7B — Affiliate Product Showcase CTA Screen */}
      {frame >= V38_CUES.CTA_START && <EndAffiliateCTAOverlay startFrame={V38_CUES.CTA_START} />}
    </AbsoluteFill>
  );
};

export const VIDEO38_FPS_EXPORT = FPS;
