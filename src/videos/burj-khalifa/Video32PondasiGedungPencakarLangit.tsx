import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_32.subtitles';
import { Compare3D } from './Compare3D';
import {
  BurjTower3D,
  DesertCutawayAndCity3D,
  Piles192Instanced3D,
  SkyAndWind3D,
  YRaftPlate3D,
} from './DesertAndTower3D';
import { ForceAndFriction3D } from './ForceAndFriction3D';
import {
  DataCard,
  EndCTAOverlay,
  KaraokeSubtitle,
  LeaderCallout,
  PunchPill,
  SceneTagPill,
  SplitScreenBadges,
  Stepper4Overlay,
  Video32HeaderOverlay,
} from './OverlayUI';
import { V32_COLORS } from './textures';
import { DESERT, V32_CUES, V32_SCENES, V32_STEP_AT, V32_STEP_END } from './timeline';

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

export const Video32PondasiGedungPencakarLangit: React.FC = () => {
  const frame = useCurrentFrame();

  const inS1 = frame < V32_SCENES.S1_HOOK.end;
  const inS2 = frame >= V32_SCENES.S2_COMPARE.start && frame < V32_SCENES.S2_COMPARE.end;
  const inS3 = frame >= V32_SCENES.S3_PILES.start && frame < V32_SCENES.S3_PILES.end;
  const inS4 = frame >= V32_SCENES.S4_FRICTION.start && frame < V32_SCENES.S4_FRICTION.end;
  const inS5 = frame >= V32_SCENES.S5_RAFT_Y.start && frame < V32_SCENES.S5_RAFT_Y.end;
  const inS6 = frame >= V32_SCENES.S6_SPREAD.start && frame < V32_SCENES.S6_SPREAD.end;
  const inS7 = frame >= V32_SCENES.S7_RESULT.start;
  const inMainWorld = !inS2;

  /* 1. Camera Choreography — calibrated so deep soil fills bottom frame cleanly! */
  let camPos: Vec3 = [5.5, 9.0, 21.5];
  let lookAt: Vec3 = [0, 3.2, 0];
  let fov = 48;

  if (inS1) {
    // Showcase 828m soaring spire, then dive smoothly down into desert cutaway beneath foundation
    if (frame < V32_CUES.S1_DIVE) {
      const t = ease(frame, 0, V32_CUES.S1_DIVE);
      camPos = [lerp(6.5, 5.2, t), lerp(8.5, 11.2, t), lerp(22.0, 23.5, t)];
      lookAt = [0, lerp(7.5, 6.2, t), 0];
    } else {
      const t = ease(frame, V32_CUES.S1_DIVE, V32_SCENES.S1_HOOK.end - 12);
      camPos = [lerp(5.2, 4.8, t), lerp(11.2, 1.5, t), lerp(23.5, 18.0, t)];
      lookAt = [0, lerp(6.2, -3.5, t), 0];
    }
  } else if (inS2) {
    camPos = [0, 3.6, 19.0];
    lookAt = [0, 2.0, 0];
    fov = 50;
  } else if (inS3) {
    // Angled underground cutaway showing 192 piles drilling 50m through sand layers
    const t = ease(frame, V32_SCENES.S3_PILES.start, V32_SCENES.S3_PILES.end - 10);
    camPos = [lerp(5.5, 3.8, t), lerp(-0.5, -1.8, t), lerp(14.5, 12.2, t)];
    lookAt = [0, lerp(-3.2, -3.8, t), 0];
  } else if (inS4) {
    // Tight close-up on foreground piles showing orange downward force vs cyan upward skin friction
    const t = ease(frame, V32_SCENES.S4_FRICTION.start, V32_SCENES.S4_FRICTION.end - 10);
    camPos = [lerp(3.8, 2.9, t), lerp(-1.8, -2.5, t), lerp(8.4, 7.2, t)];
    lookAt = [1.4, lerp(-3.5, -3.7, t), 0.75];
  } else if (inS5) {
    // Top-isometric cutaway directly under tower base showing Y-shaped concrete raft locking pile heads
    const t = ease(frame, V32_SCENES.S5_RAFT_Y.start, V32_SCENES.S5_RAFT_Y.end - 10);
    camPos = [lerp(4.2, 5.2, t), lerp(4.2, 5.4, t), lerp(9.2, 9.8, t)];
    lookAt = [0, -0.6, 0];
  } else if (inS6) {
    // Wide side cutaway showing uniform load distribution across Y-raft & all 192 piles
    const t = ease(frame, V32_SCENES.S6_SPREAD.start, V32_SCENES.S6_SPREAD.end - 10);
    camPos = [lerp(5.2, 4.4, t), lerp(2.2, 0.8, t), lerp(15.5, 16.5, t)];
    lookAt = [0, lerp(-1.8, -2.6, t), 0];
  } else if (inS7) {
    // Wide pull-back showcasing complete towering Burj Khalifa + deep piled-raft foundation in wind
    const t = ease(frame, V32_SCENES.S7_RESULT.start, V32_CUES.CTA_START);
    camPos = [lerp(4.4, 6.2, t), lerp(1.5, 5.8, t), lerp(16.5, 22.8, t)];
    lookAt = [0, lerp(-1.5, 1.8, t), 0];
  }

  /* 2. Foundation & Scene State */
  let drillProgress = 1;
  let raftDropY = 0;
  let raftGlow = 0;
  let frontSoilOpacity = 0.22;
  let showTower = true;

  if (inS1) {
    drillProgress = 1;
    frontSoilOpacity = 0.28;
  } else if (inS3) {
    // Staggered drill-down of 192 concrete piles
    drillProgress = ease(frame, V32_CUES.S3_DRILL_START, V32_SCENES.S3_PILES.end - 22);
    frontSoilOpacity = 0.16;
  } else if (inS4) {
    drillProgress = 1;
    frontSoilOpacity = 0.14;
  } else if (inS5) {
    // Hide tower briefly or keep transparent base? Raise raft down onto pile heads while tower fades in or sits above!
    showTower = false; // show unobstructed Y-shaped raft locking onto all 192 pile heads!
    raftDropY = ease(frame, V32_CUES.S5_RAFT_DROP, V32_CUES.S5_RAFT_DROP + 35, 3.2, 0);
    raftGlow = ease(frame, V32_CUES.S5_RAFT_DROP + 30, V32_SCENES.S5_RAFT_Y.end);
    frontSoilOpacity = 0.2;
  } else if (inS6) {
    drillProgress = 1;
    raftGlow = 0.7;
    frontSoilOpacity = 0.18;
  } else if (inS7) {
    drillProgress = 1;
    raftGlow = 0.55;
    frontSoilOpacity = 0.22;
  }

  /* 3. Scene 2 Compare state */
  const tiltProgress = inS2 ? ease(frame, V32_CUES.S2_TILT_START, V32_CUES.S2_RAFT_FOCUS - 12) : 0;
  const raftHighlight = inS2 ? ease(frame, V32_CUES.S2_RAFT_FOCUS, V32_SCENES.S2_COMPARE.end) : 0;

  /* 4. Stepper & Leader Anchors */
  const activeStep =
    frame >= V32_STEP_AT[4] && frame < V32_STEP_END
      ? 4
      : frame >= V32_STEP_AT[3] && frame < V32_STEP_END
      ? 3
      : frame >= V32_STEP_AT[2] && frame < V32_STEP_END
      ? 2
      : frame >= V32_STEP_AT[1] && frame < V32_STEP_END
      ? 1
      : 0;

  const s1SoilAnchor = projectToScreen([-3.5, -5.0, 2.0], camPos, lookAt, fov);
  const s1RulerAnchor = projectToScreen([3.3, 8.8, 1.0], camPos, lookAt, fov);
  const s4FrictionAnchor = projectToScreen([1.8, -3.5, 1.0], camPos, lookAt, fov);
  const s5RaftAnchor = projectToScreen([1.2, DESERT.PILE_TOP_Y + 0.2, 0.7], camPos, lookAt, fov);

  return (
    <AbsoluteFill style={{ backgroundColor: V32_COLORS.skyMid }}>
      <Audio src={staticFile(AUDIO_SRC)} />

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [6.5, 8.5, 22.0], fov: 48, near: 0.2, far: 260 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[V32_COLORS.skyMid]} />
        <fog attach="fog" args={[V32_COLORS.fog, 44, 120]} />

        <hemisphereLight args={['#E0F2FE', '#8C4B27', 0.92]} />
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

        <SkyAndWind3D frame={frame} showWindLines={inS7} />

        {inMainWorld ? (
          <>
            <DesertCutawayAndCity3D frontSoilOpacity={frontSoilOpacity} />
            <Piles192Instanced3D
              drillProgress={drillProgress}
              glowFriction={inS4 || inS6 || inS7}
            />
            <YRaftPlate3D yOffset={raftDropY} glowIntensity={raftGlow} />
            {showTower && (
              <BurjTower3D
                baseY={0}
                showRuler828={inS1 && frame >= V32_CUES.S1_RULER_828 && frame < V32_CUES.S1_DIVE + 30}
              />
            )}
            <ForceAndFriction3D
              frame={frame}
              showSkinFriction={inS4}
              upArrowsProgress={inS4 ? ease(frame, V32_CUES.S4_UP_ARROWS, V32_CUES.S4_UP_ARROWS + 25) : 0}
              showSpreadFlow={inS6 && frame >= V32_CUES.S6_FLOW_DOWN}
            />
          </>
        ) : (
          <Compare3D tiltProgress={tiltProgress} raftHighlight={raftHighlight} />
        )}
      </ThreeCanvas>

      {/* Header Editorial */}
      <Video32HeaderOverlay />

      {/* Scene 1 Hook Callouts */}
      {inS1 && (
        <>
          {frame >= V32_CUES.S1_RULER_828 && frame < V32_CUES.S1_DIVE && (
            <LeaderCallout
              fromX={s1RulerAnchor.x}
              fromY={s1RulerAnchor.y}
              boxX={Math.max(85, Math.min(540, s1RulerAnchor.x - 220))}
              boxY={Math.max(410, Math.min(950, s1RulerAnchor.y - 60))}
              title="TINGGI 828 METER"
              subtitle="Gedung tertinggi di dunia"
              startFrame={V32_CUES.S1_RULER_828}
            />
          )}
          {frame >= V32_CUES.S1_SOIL_CALLOUT && (
            <LeaderCallout
              fromX={s1SoilAnchor.x}
              fromY={s1SoilAnchor.y}
              boxX={safeBox(s1SoilAnchor).x}
              boxY={safeBox(s1SoilAnchor).y}
              title="TANAH PASIR GURUN"
              subtitle="Tanpa dasar batu keras"
              startFrame={V32_CUES.S1_SOIL_CALLOUT}
            />
          )}
        </>
      )}

      {/* Scene 2 Compare */}
      {inS2 && (
        <>
          <SplitScreenBadges
            topLabel="PONDASI BIASA"
            bottomLabel="PILED RAFT"
            startFrame={V32_SCENES.S2_COMPARE.start}
            endFrame={V32_SCENES.S2_COMPARE.end}
          />
          <PunchPill
            x={540}
            y={640}
            label="AMBLES & MIRING!"
            tone="danger"
            startFrame={V32_CUES.S2_AMBLES}
            endFrame={V32_CUES.S2_RAFT_FOCUS}
          />
          <PunchPill
            x={540}
            y={1145}
            label="4 TAHAP PRESISI"
            tone="amber"
            startFrame={V32_CUES.S2_RAFT_FOCUS}
            endFrame={V32_SCENES.S2_COMPARE.end}
          />
        </>
      )}

      {/* Stepper Horizontal Anti-Terpotong (1. BOR TIANG · 2. GESEKAN · 3. RAKIT · 4. SEBAR) */}
      <Stepper4Overlay activeStep={activeStep} />

      {/* Scene 3 DataCard */}
      {inS3 && (
        <DataCard
          x={90}
          y={1140}
          title="PONDASI TIANG BOR"
          value="192 TIANG BOR"
          unit="Kedalaman 50 m · Diameter 1,5 m"
          startFrame={V32_CUES.S3_DATA_CARD}
        />
      )}

      {/* Scene 4 Callout */}
      {inS4 && frame >= V32_CUES.S4_CALLOUT && (
        <LeaderCallout
          fromX={s4FrictionAnchor.x}
          fromY={s4FrictionAnchor.y}
          boxX={safeBox(s4FrictionAnchor).x}
          boxY={safeBox(s4FrictionAnchor).y}
          title="SKIN FRICTION"
          subtitle="Cengkeraman gesekan sepanjang dinding tiang"
          startFrame={V32_CUES.S4_CALLOUT}
        />
      )}

      {/* Scene 5 Callout */}
      {inS5 && frame >= V32_CUES.S5_CALLOUT && (
        <LeaderCallout
          fromX={s5RaftAnchor.x}
          fromY={s5RaftAnchor.y}
          boxX={safeBox(s5RaftAnchor).x}
          boxY={safeBox(s5RaftAnchor).y}
          title="PELAT RAKIT (RAFT)"
          subtitle="Tebal 3,7 m · Bentuk huruf Y"
          startFrame={V32_CUES.S5_CALLOUT}
        />
      )}

      {/* Scene 6 PunchPill */}
      {inS6 && (
        <PunchPill
          x={540}
          y={1185}
          label="BEBAN TERBAGI MERATA!"
          tone="ok"
          startFrame={V32_CUES.S6_PUNCH}
          endFrame={V32_SCENES.S6_SPREAD.end}
        />
      )}

      {/* Scene 7 Result Pill */}
      {inS7 && (
        <SceneTagPill
          x={540}
          y={325}
          label="TEGAK DI ATAS PASIR TANPA BATU KERAS"
          tone="ok"
          startFrame={V32_CUES.S7_WIND_PILL}
          endFrame={V32_CUES.CTA_START}
        />
      )}

      {/* Karaoke Subtitle (sembunyi total saat CTA_START) */}
      <KaraokeSubtitle subtitles={SUBTITLES} hiddenFromFrame={V32_CUES.CTA_START} />

      {/* End CTA Screen Bersih */}
      {frame >= V32_CUES.CTA_START && <EndCTAOverlay startFrame={V32_CUES.CTA_START} />}
    </AbsoluteFill>
  );
};
