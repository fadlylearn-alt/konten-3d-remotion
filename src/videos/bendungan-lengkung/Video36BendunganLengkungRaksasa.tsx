import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_36.subtitles';
import { ArchDam3D } from './ArchDam3D';
import { CanyonWorld3D, SkyAndClouds3D } from './CanyonWorld3D';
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
  Video36HeaderOverlay,
  VolumeCompareCard,
} from './OverlayUI';
import { V36_COLORS } from './textures';
import { DAM, V36_CUES, V36_SCENES, V36_STEP_AT, V36_STEP_END } from './timeline';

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

export const Video36BendunganLengkungRaksasa: React.FC = () => {
  const frame = useCurrentFrame();

  const inS1 = frame < V36_SCENES.S1_HOOK.end;
  const inS2 = frame >= V36_SCENES.S2_COMPARE.start && frame < V36_SCENES.S2_COMPARE.end;
  const inS3 = frame >= V36_SCENES.S3_PRESSURE.start && frame < V36_SCENES.S3_PRESSURE.end;
  const inS4 = frame >= V36_SCENES.S4_ARCH.start && frame < V36_SCENES.S4_ARCH.end;
  const inS5 = frame >= V36_SCENES.S5_ABUTMENT.start && frame < V36_SCENES.S5_ABUTMENT.end;
  const inS6 = frame >= V36_SCENES.S6_CLAMP.start && frame < V36_SCENES.S6_CLAMP.end;
  const inS7 = frame >= V36_SCENES.S7_RESULT.start;
  const inMainWorld = !inS2;

  /* 1. Camera Choreography calibrated so V-gorge & granite bedrock fill bottom 9:16 portrait */
  let camPos: Vec3 = [6.5, 8.8, 18.2];
  let lookAt: Vec3 = [0, -0.4, -0.8];
  let fov = 48;

  if (inS1) {
    // High isometric orbiting smoothly around slender arch dam holding huge reservoir
    const t = ease(frame, 0, V36_SCENES.S1_HOOK.end - 10);
    camPos = [lerp(8.2, 4.2, t), lerp(9.4, 7.2, t), lerp(18.6, 17.5, t)];
    lookAt = [0, lerp(0.2, -0.4, t), -1.0];
  } else if (inS2) {
    // Top-angled stacked split-screen comparing straight vs curved wall
    camPos = [0, 9.6, 13.8];
    lookAt = [0, 0.9, -0.2];
    fov = 50;
  } else if (inS3) {
    // Side cutaway peering from upstream-right at dam section & hydrostatic triangle
    const t = ease(frame, V36_SCENES.S3_PRESSURE.start, V36_SCENES.S3_PRESSURE.end - 10);
    camPos = [lerp(12.2, 11.2, t), lerp(2.2, 1.4, t), lerp(-5.8, -5.0, t)];
    lookAt = [0, 0.4, -2.4];
  } else if (inS4) {
    // Top-down angled looking directly onto curved dam crest + incoming water + amber pulses
    const t = ease(frame, V36_SCENES.S4_ARCH.start, V36_SCENES.S4_ARCH.end - 10);
    camPos = [lerp(0.8, -0.6, t), lerp(13.8, 12.6, t), lerp(7.2, 5.8, t)];
    lookAt = [0, 2.2, -1.6];
  } else if (inS5) {
    // Pull-back with X-ray cliff abutments revealing force entering granite mountain walls
    const t = ease(frame, V36_SCENES.S5_ABUTMENT.start, V36_SCENES.S5_ABUTMENT.end - 10);
    camPos = [0, lerp(11.0, 9.6, t), lerp(15.2, 17.2, t)];
    lookAt = [0, 0.6, 0.0];
  } else if (inS6) {
    // Arch crest close-up showing clamping effect as water rises
    const t = ease(frame, V36_SCENES.S6_CLAMP.start, V36_SCENES.S6_CLAMP.end - 10);
    camPos = [lerp(3.8, 2.2, t), lerp(6.6, 5.4, t), lerp(11.8, 14.2, t)];
    lookAt = [0, lerp(1.6, 0.5, t), -0.5];
  } else if (inS7) {
    // Heroic pull-back showcasing completed arch dam & twin spillway cascades
    const t = ease(frame, V36_SCENES.S7_RESULT.start, V36_CUES.CTA_START);
    camPos = [lerp(3.5, 6.8, t), lerp(6.2, 7.8, t), lerp(16.2, 20.8, t)];
    lookAt = [0, lerp(0.4, -0.6, t), -0.8];
  }

  /* 2. Engineering Physics State */
  const sideCutawayMode = inS3;
  const abutmentOpacity = inS5
    ? ease(frame, V36_CUES.S5_XRAY_CLIFF, V36_CUES.S5_XRAY_CLIFF + 22, 1, 0.24)
    : 1;
  const waterLevelBoost = inS6
    ? ease(frame, V36_CUES.S6_CLAMP_SURGE, V36_CUES.S6_COMPARE_CARD, 0, 0.45)
    : 0;
  const showHydrostaticArrows = inS3 && frame >= V36_CUES.S3_ARROWS;
  const showArchCompression = inS4 && frame >= V36_CUES.S4_ARCH_FLOW;
  const showAbutmentReaction = inS5 && frame >= V36_CUES.S5_REACTION;
  const clampGlow = inS6 ? ease(frame, V36_CUES.S6_CLAMP_SURGE, V36_CUES.S6_CLAMP_SURGE + 25) : 0;
  const spillwayFlow = inS7 ? ease(frame, V36_CUES.S7_SPILLWAY, V36_CUES.S7_SPILLWAY + 30) : 0;

  /* 3. Scene 2 Split-Screen Compare state */
  const crackProgress = inS2 ? ease(frame, V36_CUES.S2_BOW_CRACK, V36_CUES.S2_ARCH_FOCUS - 14) : 0;
  const archHighlight = inS2 ? ease(frame, V36_CUES.S2_ARCH_FOCUS, V36_SCENES.S2_COMPARE.end) : 0;

  /* 4. Stepper & Screen-Projected Anchors */
  const activeStep =
    frame >= V36_STEP_AT[4] && frame < V36_STEP_END
      ? 4
      : frame >= V36_STEP_AT[3] && frame < V36_STEP_END
      ? 3
      : frame >= V36_STEP_AT[2] && frame < V36_STEP_END
      ? 2
      : frame >= V36_STEP_AT[1] && frame < V36_STEP_END
      ? 1
      : 0;

  const s1Anchor = projectToScreen([0, DAM.CREST_Y - 0.6, -1.8], camPos, lookAt, fov);
  const s4Anchor = projectToScreen([2.6, DAM.CREST_Y - 0.4, -1.3], camPos, lookAt, fov);
  const s5Anchor = projectToScreen([-6.8, 3.4, 1.4], camPos, lookAt, fov);

  return (
    <AbsoluteFill style={{ backgroundColor: V36_COLORS.skyMid }}>
      <Audio src={staticFile(AUDIO_SRC)} />

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [8.2, 9.4, 18.6], fov: 48, near: 0.2, far: 260 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[V36_COLORS.skyMid]} />
        <fog attach="fog" args={[V36_COLORS.fog, 48, 130]} />

        {/* 3-Point Lighting with Soft Shadows */}
        <hemisphereLight args={['#E0F2FE', '#57534E', 0.92]} />
        <directionalLight
          position={[-12, 22, 16]}
          intensity={1.85}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={1}
          shadow-camera-far={75}
          shadow-camera-left={-18}
          shadow-camera-right={18}
          shadow-camera-top={18}
          shadow-camera-bottom={-14}
          shadow-bias={-0.0005}
        />
        <directionalLight position={[14, 11, -10]} intensity={0.55} color="#FEF3C7" />
        <directionalLight position={[0, 10, 18]} intensity={0.45} color="#FFFFFF" />

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

        <SkyAndClouds3D frame={frame} />

        {inMainWorld ? (
          <>
            <CanyonWorld3D
              frame={frame}
              abutmentOpacity={abutmentOpacity}
              sideCutawayMode={sideCutawayMode}
              waterLevelBoost={waterLevelBoost}
            />
            <ArchDam3D
              frame={frame}
              cutRightHalf={sideCutawayMode}
              showHydrostaticArrows={showHydrostaticArrows}
              showArchCompression={showArchCompression}
              showAbutmentReaction={showAbutmentReaction}
              clampGlow={clampGlow}
              spillwayFlow={spillwayFlow}
              waterLevelBoost={waterLevelBoost}
            />
          </>
        ) : (
          <Compare3D
            frame={frame}
            crackProgress={crackProgress}
            archHighlight={archHighlight}
          />
        )}
      </ThreeCanvas>

      {/* Header Editorial */}
      <Video36HeaderOverlay />

      {/* Scene 1 Hook */}
      {inS1 && (
        <>
          <SceneTagPill
            x={540}
            y={325}
            label="TINGGI > 200 METER · HEMAT BETON"
            tone="amber"
            startFrame={V36_CUES.S1_PILL}
            endFrame={V36_SCENES.S1_HOOK.end}
          />
          {frame >= V36_CUES.S1_CALLOUT && (
            <LeaderCallout
              fromX={s1Anchor.x}
              fromY={s1Anchor.y}
              boxX={Math.max(85, Math.min(520, s1Anchor.x - 160))}
              boxY={Math.max(410, Math.min(1120, s1Anchor.y - 230))}
              title="ARCH DAM (BENDUNGAN LENGKUNG)"
              subtitle="Ramping tapi tahan ratusan juta ton air"
              startFrame={V36_CUES.S1_CALLOUT}
            />
          )}
        </>
      )}

      {/* Scene 2 Split-Screen Compare */}
      {inS2 && (
        <>
          <SplitScreenBadges
            topLabel="DINDING LURUS"
            bottomLabel="DINDING LENGKUNG"
            startFrame={V36_SCENES.S2_COMPARE.start}
            endFrame={V36_SCENES.S2_COMPARE.end}
          />
          <PunchPill
            x={540}
            y={640}
            label="RETAK & JEBOL!"
            tone="danger"
            startFrame={V36_CUES.S2_RETAK_JEBOL}
            endFrame={V36_CUES.S2_ARCH_FOCUS}
          />
          <PunchPill
            x={540}
            y={1145}
            label="4 PRINSIP CERDAS"
            tone="amber"
            startFrame={V36_CUES.S2_ARCH_FOCUS}
            endFrame={V36_SCENES.S2_COMPARE.end}
          />
        </>
      )}

      {/* Stepper Horizontal Anti-Terpotong (1. TEKANAN · 2. LENGKUNG · 3. TEBING · 4. MAKIN KUAT) */}
      <Stepper4Overlay activeStep={activeStep} />

      {/* Scene 3 DataCard */}
      {inS3 && (
        <DataCard
          x={90}
          y={1135}
          title="TEKANAN HIDROSTATIS"
          value="MAKIN DALAM, MAKIN EKSTREM"
          unit="Pola segitiga dorongan air ke dinding"
          startFrame={V36_CUES.S3_DATA_CARD}
        />
      )}

      {/* Scene 4 Callout */}
      {inS4 && frame >= V36_CUES.S4_CALLOUT && (
        <LeaderCallout
          fromX={s4Anchor.x}
          fromY={s4Anchor.y}
          boxX={Math.max(85, Math.min(500, s4Anchor.x - 190))}
          boxY={Math.max(430, Math.min(1100, s4Anchor.y - 230))}
          title="GAYA TEKAN MURNI"
          subtitle="Beton 10× lebih kuat ditekan daripada ditarik"
          startFrame={V36_CUES.S4_CALLOUT}
        />
      )}

      {/* Scene 5 Callout */}
      {inS5 && frame >= V36_CUES.S5_CALLOUT && (
        <LeaderCallout
          fromX={s5Anchor.x}
          fromY={s5Anchor.y}
          boxX={Math.max(85, Math.min(480, s5Anchor.x + 25))}
          boxY={Math.max(430, Math.min(1120, s5Anchor.y - 240))}
          title="ABUTMENT TEBING BATU"
          subtitle="Gunung ikut memikul beban air"
          startFrame={V36_CUES.S5_CALLOUT}
        />
      )}

      {/* Scene 6 Volume Comparison & PunchPill */}
      {inS6 && (
        <>
          <VolumeCompareCard x={90} y={1020} startFrame={V36_CUES.S6_COMPARE_CARD} />
          <PunchPill
            x={540}
            y={1280}
            label="HEMAT BETON 70%!"
            tone="ok"
            startFrame={V36_CUES.S6_PUNCH}
            endFrame={V36_SCENES.S6_CLAMP.end}
          />
        </>
      )}

      {/* Scene 7 Result Pill */}
      {inS7 && (
        <SceneTagPill
          x={540}
          y={325}
          label="TAHAN LAUTAN AIR PULUHAN TAHUN"
          tone="ok"
          startFrame={V36_CUES.S7_PILL}
          endFrame={V36_CUES.CTA_START}
        />
      )}

      {/* Karaoke Subtitle (hilang total saat CTA_START = 3.5 detik terakhir) */}
      <KaraokeSubtitle subtitles={SUBTITLES} hiddenFromFrame={V36_CUES.CTA_START} />

      {/* End CTA Screen Bersih */}
      {frame >= V36_CUES.CTA_START && <EndCTAOverlay startFrame={V36_CUES.CTA_START} />}
    </AbsoluteFill>
  );
};
