import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_35.subtitles';
import { CantileverBridge3D } from './CantileverBridge3D';
import { Compare3D } from './Compare3D';
import { GorgeWorld3D, SkyAndClouds3D } from './GorgeWorld3D';
import {
  DataCard,
  EndCTAOverlay,
  KaraokeSubtitle,
  LeaderCallout,
  PunchPill,
  SceneTagPill,
  SplitScreenBadges,
  Stepper4Overlay,
  Video35HeaderOverlay,
} from './OverlayUI';
import { V35_COLORS } from './textures';
import { BRIDGE, V35_CUES, V35_SCENES, V35_STEP_AT, V35_STEP_END } from './timeline';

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

export const Video35JembatanKantileverSeimbang: React.FC = () => {
  const frame = useCurrentFrame();

  const inS1 = frame < V35_SCENES.S1_HOOK.end;
  const inS2 = frame >= V35_SCENES.S2_COMPARE.start && frame < V35_SCENES.S2_COMPARE.end;
  const inS3 = frame >= V35_SCENES.S3_PIER.start && frame < V35_SCENES.S3_PIER.end;
  const inS4 = frame >= V35_SCENES.S4_BALANCE.start && frame < V35_SCENES.S4_BALANCE.end;
  const inS5 = frame >= V35_SCENES.S5_TENDONS.start && frame < V35_SCENES.S5_TENDONS.end;
  const inS6 = frame >= V35_SCENES.S6_CLOSURE.start && frame < V35_SCENES.S6_CLOSURE.end;
  const inS7 = frame >= V35_SCENES.S7_RESULT.start;
  const inMainWorld = !inS2;

  /* 1. Camera Choreography calibrated so deep V-gorge & river fill bottom frame */
  let camPos: Vec3 = [4.0, 2.0, 22.5];
  let lookAt: Vec3 = [0, -0.8, 0];
  let fov = 48;

  if (inS1) {
    const t = ease(frame, 0, V35_SCENES.S1_HOOK.end - 10);
    camPos = [lerp(5.5, 2.5, t), lerp(3.5, 1.5, t), lerp(23.5, 21.5, t)];
    lookAt = [0, lerp(-0.4, -1.2, t), 0];
  } else if (inS2) {
    camPos = [0, 3.6, 19.0];
    lookAt = [0, 2.0, 0];
    fov = 50;
  } else if (inS3) {
    // Low-to-high angled sweep climbing right pier shaft from canyon slope up to pier head
    const t = ease(frame, V35_SCENES.S3_PIER.start, V35_SCENES.S3_PIER.end - 10);
    camPos = [lerp(2.2, 3.4, t), lerp(-3.2, 2.4, t), lerp(11.8, 12.6, t)];
    lookAt = [BRIDGE.PIER_R_X - 0.5, lerp(-1.2, 2.2, t), 0];
  } else if (inS4) {
    // Side elevation centered on Right Pier showing symmetrical left/right segment balancing
    const t = ease(frame, V35_SCENES.S4_BALANCE.start, V35_SCENES.S4_BALANCE.end - 10);
    camPos = [lerp(5.6, 5.6, t), lerp(4.2, 3.2, t), lerp(14.5, 16.5, t)];
    lookAt = [BRIDGE.PIER_R_X, 3.5, 0];
  } else if (inS5) {
    // Close-up along top flange revealing glowing internal gold post-tension tendons
    const t = ease(frame, V35_SCENES.S5_TENDONS.start, V35_SCENES.S5_TENDONS.end - 10);
    camPos = [lerp(5.6, 2.8, t), lerp(4.8, 4.4, t), lerp(12.2, 10.6, t)];
    lookAt = [lerp(5.2, 4.2, t), 4.0, 0];
  } else if (inS6) {
    // Mid-span close-up at x = 0 showing closure segment snapping between both arms
    const t = ease(frame, V35_SCENES.S6_CLOSURE.start, V35_SCENES.S6_CLOSURE.end - 10);
    camPos = [lerp(0.8, 0.2, t), lerp(4.2, 3.5, t), lerp(9.5, 12.2, t)];
    lookAt = [0, 4.0, 0];
  } else if (inS7) {
    // Wide pull-back showing completed road high above deep river gorge
    const t = ease(frame, V35_SCENES.S7_RESULT.start, V35_CUES.CTA_START);
    camPos = [lerp(1.5, 4.5, t), lerp(3.8, 2.6, t), lerp(16.5, 24.5, t)];
    lookAt = [0, lerp(1.5, -0.6, t), 0];
  }

  /* 2. Bridge Construction & Physics State */
  let segmentsProgress = 4;
  let girderOpacity = 1;
  let showTravelers = false;
  let showPierForceArrows = false;
  let showTopTendons = false;
  let tendonPullActive = false;
  let closureDropProgress = 0;
  let bottomLockGlow = 0;
  let showCompletedRoadAndCars = false;

  if (inS1) {
    segmentsProgress = 3.2;
    showTravelers = true;
  } else if (inS3) {
    segmentsProgress = 0;
    showPierForceArrows = frame >= V35_CUES.S3_PIER_GLOW;
  } else if (inS4) {
    segmentsProgress = ease(frame, V35_CUES.S4_SEGMENTS_GROW, V35_SCENES.S4_BALANCE.end - 14) * 4;
    showTravelers = true;
  } else if (inS5) {
    segmentsProgress = 4;
    girderOpacity = ease(frame, V35_CUES.S5_XRAY_SHELL, V35_CUES.S5_XRAY_SHELL + 25, 1, 0.34);
    showTopTendons = true;
    tendonPullActive = true;
  } else if (inS6) {
    segmentsProgress = 4;
    closureDropProgress = ease(frame, V35_CUES.S6_GAP_DROP, V35_CUES.S6_BOTTOM_LOCK);
    bottomLockGlow = ease(frame, V35_CUES.S6_BOTTOM_LOCK, V35_CUES.S6_PUNCH + 15);
  } else if (inS7) {
    segmentsProgress = 4;
    closureDropProgress = 1;
    showCompletedRoadAndCars = true;
  }

  /* 3. Scene 2 Compare state */
  const collapseProgress = inS2 ? ease(frame, V35_CUES.S2_COLLAPSE, V35_CUES.S2_CANTILEVER_FOCUS - 12) : 0;
  const cantileverHighlight = inS2 ? ease(frame, V35_CUES.S2_CANTILEVER_FOCUS, V35_SCENES.S2_COMPARE.end) : 0;

  /* 4. Stepper & Leader Anchors */
  const activeStep =
    frame >= V35_STEP_AT[4] && frame < V35_STEP_END
      ? 4
      : frame >= V35_STEP_AT[3] && frame < V35_STEP_END
      ? 3
      : frame >= V35_STEP_AT[2] && frame < V35_STEP_END
      ? 2
      : frame >= V35_STEP_AT[1] && frame < V35_STEP_END
      ? 1
      : 0;

  const s1Anchor = projectToScreen([0, BRIDGE.DECK_Y - 0.5, 1.2], camPos, lookAt, fov);
  const s3Anchor = projectToScreen([BRIDGE.PIER_R_X, 0.8, 0.8], camPos, lookAt, fov);
  const s5Anchor = projectToScreen([BRIDGE.PIER_R_X - 1.5, BRIDGE.DECK_Y - 0.18, 0.8], camPos, lookAt, fov);

  return (
    <AbsoluteFill style={{ backgroundColor: V35_COLORS.skyMid }}>
      <Audio src={staticFile(AUDIO_SRC)} />

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [5.5, 3.5, 23.5], fov: 48, near: 0.2, far: 260 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[V35_COLORS.skyMid]} />
        <fog attach="fog" args={[V35_COLORS.fog, 46, 125]} />

        <hemisphereLight args={['#E0F2FE', '#5E4B3A', 0.92]} />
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
          shadow-camera-top={16}
          shadow-camera-bottom={-14}
          shadow-bias={-0.0005}
        />
        <directionalLight position={[12, 10, -10]} intensity={0.55} color="#FEF3C7" />
        <directionalLight position={[0, 10, 16]} intensity={0.45} color="#FFFFFF" />

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

        <SkyAndClouds3D frame={frame} />

        {inMainWorld ? (
          <>
            <GorgeWorld3D frame={frame} showDepthRuler={inS1 && frame >= V35_CUES.S1_RULER} />
            <CantileverBridge3D
              frame={frame}
              segmentsProgress={segmentsProgress}
              girderOpacity={girderOpacity}
              showTravelers={showTravelers}
              showPierForceArrows={showPierForceArrows}
              showTopTendons={showTopTendons}
              tendonPullActive={tendonPullActive}
              closureDropProgress={closureDropProgress}
              bottomLockGlow={bottomLockGlow}
              showCompletedRoadAndCars={showCompletedRoadAndCars}
            />
          </>
        ) : (
          <Compare3D
            frame={frame}
            collapseProgress={collapseProgress}
            cantileverHighlight={cantileverHighlight}
          />
        )}
      </ThreeCanvas>

      {/* Header Editorial */}
      <Video35HeaderOverlay />

      {/* Scene 1 Hook Callout & Depth Pill */}
      {inS1 && (
        <>
          {frame >= V35_CUES.S1_RULER && (
            <SceneTagPill
              x={540}
              y={325}
              label="JURANG > 100 METER · TANPA PERANCAH"
              tone="amber"
              startFrame={V35_CUES.S1_RULER}
              endFrame={V35_SCENES.S1_HOOK.end}
            />
          )}
          {frame >= V35_CUES.S1_CALLOUT && (
            <LeaderCallout
              fromX={s1Anchor.x}
              fromY={s1Anchor.y}
              boxX={safeBox(s1Anchor).x}
              boxY={safeBox(s1Anchor).y}
              title="BALANCED CANTILEVER"
              subtitle="Dibangun menggantung tanpa perancah"
              startFrame={V35_CUES.S1_CALLOUT}
            />
          )}
        </>
      )}

      {/* Scene 2 Compare */}
      {inS2 && (
        <>
          <SplitScreenBadges
            topLabel="PERANCAH BIASA"
            bottomLabel="KANTILEVER SEIMBANG"
            startFrame={V35_SCENES.S2_COMPARE.start}
            endFrame={V35_SCENES.S2_COMPARE.end}
          />
          <PunchPill
            x={540}
            y={640}
            label="RAWAN RUBUH!"
            tone="danger"
            startFrame={V35_CUES.S2_RAWAN_RUBUH}
            endFrame={V35_CUES.S2_CANTILEVER_FOCUS}
          />
          <PunchPill
            x={540}
            y={1145}
            label="4 LANGKAH PRESISI"
            tone="amber"
            startFrame={V35_CUES.S2_CANTILEVER_FOCUS}
            endFrame={V35_SCENES.S2_COMPARE.end}
          />
        </>
      )}

      {/* Stepper Horizontal Anti-Terpotong (1. PILAR · 2. SEIMBANG · 3. TARIK KABEL · 4. KUNCI) */}
      <Stepper4Overlay activeStep={activeStep} />

      {/* Scene 3 Callout */}
      {inS3 && frame >= V35_CUES.S3_CALLOUT && (
        <LeaderCallout
          fromX={s3Anchor.x}
          fromY={s3Anchor.y}
          boxX={Math.max(85, Math.min(540, s3Anchor.x - 240))}
          boxY={Math.max(410, Math.min(1150, s3Anchor.y - 220))}
          title="PILAR POROS UTAMA"
          subtitle="Menahan berat bentang kiri & kanan"
          startFrame={V35_CUES.S3_CALLOUT}
        />
      )}

      {/* Scene 4 DataCard */}
      {inS4 && (
        <DataCard
          x={90}
          y={1140}
          title="PRINSIP TIMBANGAN SEIMBANG"
          value="BEBAN KIRI = BEBAN KANAN"
          unit="Momen guling saling meniadakan"
          startFrame={V35_CUES.S4_DATA_CARD}
        />
      )}

      {/* Scene 5 Callout */}
      {inS5 && frame >= V35_CUES.S5_CALLOUT && (
        <LeaderCallout
          fromX={s5Anchor.x}
          fromY={s5Anchor.y}
          boxX={Math.max(85, Math.min(540, s5Anchor.x - 180))}
          boxY={Math.max(410, Math.min(1150, s5Anchor.y - 220))}
          title="KABEL POST-TENSION"
          subtitle="Menahan gaya tarik di sisi atas"
          startFrame={V35_CUES.S5_CALLOUT}
        />
      )}

      {/* Scene 6 PunchPill */}
      {inS6 && (
        <PunchPill
          x={540}
          y={1185}
          label="TERSAMBUNG UTUH!"
          tone="ok"
          startFrame={V35_CUES.S6_PUNCH}
          endFrame={V35_SCENES.S6_CLOSURE.end}
        />
      )}

      {/* Scene 7 Result Pill */}
      {inS7 && (
        <SceneTagPill
          x={540}
          y={325}
          label="MELAYANG RATUSAN METER DI ATAS JURANG"
          tone="ok"
          startFrame={V35_CUES.S7_PILL}
          endFrame={V35_CUES.CTA_START}
        />
      )}

      {/* Karaoke Subtitle (hilang total saat CTA_START) */}
      <KaraokeSubtitle subtitles={SUBTITLES} hiddenFromFrame={V35_CUES.CTA_START} />

      {/* End CTA Screen Bersih */}
      {frame >= V35_CUES.CTA_START && <EndCTAOverlay startFrame={V35_CUES.CTA_START} />}
    </AbsoluteFill>
  );
};
