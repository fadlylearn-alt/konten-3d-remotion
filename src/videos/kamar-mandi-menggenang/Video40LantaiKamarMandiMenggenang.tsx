import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_40.subtitles';
import { Compare3D } from './Compare3D';
import {
  DataCard,
  DimensionBadge,
  EndAffiliateCTAOverlay,
  KaraokeSubtitle,
  LeaderCallout,
  PunchPill,
  SceneTagPill,
  SplitScreenBadges,
  Stepper4Overlay,
  Video40HeaderOverlay,
} from './OverlayUI';
import { V40_COLORS } from './textures';
import { BATH_WORLD, V40_CUES, V40_SCENES, V40_STEP_AT, V40_STEP_END } from './timeline';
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

/** Proyeksi titik dunia -> piksel kanvas 1080x1920 untuk anchor HUD/LeaderCallout. */
function projectToScreen(point: Vec3, camPos: Vec3, lookAt: Vec3, fov: number): { x: number; y: number } {
  const cam = new THREE.PerspectiveCamera(fov, 1080 / 1920, 0.1, 400);
  cam.position.set(camPos[0], camPos[1], camPos[2]);
  cam.lookAt(lookAt[0], lookAt[1], lookAt[2]);
  cam.updateMatrixWorld(true);
  cam.updateProjectionMatrix();
  const v = new THREE.Vector3(point[0], point[1], point[2]).project(cam);
  return { x: (v.x * 0.5 + 0.5) * 1080, y: (-v.y * 0.5 + 0.5) * 1920 };
}

const safeBox = (anchor: { x: number; y: number }, width = 450, yOffset = 125) => ({
  x: Math.max(70, Math.min(1010 - width, anchor.x - width * 0.5)),
  y: Math.max(410, Math.min(1140, anchor.y + yOffset)),
});

export const Video40LantaiKamarMandiMenggenang: React.FC = () => {
  const frame = useCurrentFrame();

  const inS1 = frame < V40_SCENES.S1_HOOK.end;
  const inS2 = frame >= V40_SCENES.S2_COMPARE.start && frame < V40_SCENES.S2_COMPARE.end;
  const inS3 = frame >= V40_SCENES.S3_CEKUNGAN.start && frame < V40_SCENES.S3_CEKUNGAN.end;
  const inS4 = frame >= V40_SCENES.S4_LUMUT.start && frame < V40_SCENES.S4_LUMUT.end;
  const inS5 = frame >= V40_SCENES.S5_SLOPE.start && frame < V40_SCENES.S5_SLOPE.end;
  const inS6 = frame >= V40_SCENES.S6_WATERPASS.start && frame < V40_SCENES.S6_WATERPASS.end;
  const inS7 = frame >= V40_SCENES.S7_RESULT.start;
  const inMainWorld = !inS2;

  /* ----------------------------- Kamera ----------------------------- */
  let camPos: Vec3 = [4.8, 2.7, 10.6];
  let lookAt: Vec3 = [-0.2, -0.45, -1.7];
  let fov = FOV;

  if (inS1) {
    const t = ease(frame, V40_CUES.S1_POUR, V40_SCENES.S1_HOOK.end - 16);
    camPos = [lerp(5.2, 4.1, t), lerp(3.2, 2.0, t), lerp(11.2, 9.2, t)];
    lookAt = [lerp(-0.1, -0.55, t), lerp(-0.35, -0.45, t), lerp(-1.9, -1.65, t)];
  } else if (inS2) {
    camPos = [0, 0.0, 13.8];
    lookAt = [0, 0.0, -0.5];
    fov = 50;
  } else if (inS3) {
    const t = ease(frame, V40_SCENES.S3_CEKUNGAN.start, V40_SCENES.S3_CEKUNGAN.end);
    camPos = [lerp(0.4, -0.4, t), lerp(0.55, 0.35, t), lerp(7.8, 6.8, t)];
    lookAt = [lerp(-1.0, -1.2, t), -0.35, -0.6];
  } else if (inS4) {
    const t = ease(frame, V40_SCENES.S4_LUMUT.start, V40_SCENES.S4_LUMUT.end);
    camPos = [lerp(-1.9, -3.1, t), lerp(1.5, 0.85, t), lerp(6.0, 6.3, t)];
    lookAt = [lerp(-2.6, -3.35, t), lerp(0.1, 0.05, t), -1.8];
  } else if (inS5) {
    const t = ease(frame, V40_SCENES.S5_SLOPE.start, V40_SCENES.S5_SLOPE.end);
    camPos = [lerp(0.2, 0.7, t), lerp(0.6, 0.35, t), lerp(10.8, 9.8, t)];
    lookAt = [lerp(-0.1, 0.25, t), -0.45, -0.55];
  } else if (inS6) {
    const zoomT = ease(frame, V40_CUES.S6_VIAL_ZOOM - 18, V40_CUES.S6_VIAL_ZOOM + 36);
    camPos = [lerp(0.5, 0.14, zoomT), lerp(0.9, 0.56, zoomT), lerp(6.3, 2.35, zoomT)];
    lookAt = [0.1, lerp(0.2, 0.34, zoomT), -0.32];
  } else if (inS7) {
    const t = ease(frame, V40_SCENES.S7_RESULT.start, V40_CUES.CTA_START - 12);
    camPos = [lerp(2.5, 4.7, t), lerp(1.6, 2.4, t), lerp(8.2, 11.4, t)];
    lookAt = [lerp(0.5, 0.0, t), lerp(-0.35, -0.65, t), -1.65];
  }

  /* --------------------------- State scene -------------------------- */
  const showerIntensity = inS1
    ? 0.95
    : inS7
    ? 0.9 * (1 - ease(frame, V40_CUES.CTA_START - 18, V40_CUES.CTA_START))
    : 0;

  const poolLevel = inS1
    ? ease(frame, V40_CUES.S1_POOL - 25, V40_CUES.S1_POOL + 35, 0.35, 1.0)
    : inS3
    ? ease(frame, V40_CUES.S3_BOWL_POOL - 25, V40_CUES.S3_BOWL_POOL + 25, 0.45, 0.95)
    : inS4
    ? 0.92
    : 0;

  const concavityAmount = inS1 || inS3 || inS4 ? 1 : 0;

  const slopeTransition = inS5
    ? ease(frame, V40_SCENES.S5_SLOPE.start, V40_SCENES.S5_SLOPE.start + 22)
    : inS6 || inS7
    ? 1
    : 0;

  const refLineOpacity = inS3 ? ease(frame, V40_CUES.S3_REF_LINE - 12, V40_CUES.S3_REF_LINE + 14) : 0;

  const mossAmount = inS1
    ? ease(frame, V40_CUES.S1_POOL, V40_SCENES.S1_HOOK.end, 0.25, 0.55)
    : inS4
    ? ease(frame, V40_CUES.S4_MOSS_GROW - 20, V40_CUES.S4_MOSS_GROW + 25, 0.5, 1.0)
    : 0;

  const seepAmount = inS4 ? ease(frame, V40_CUES.S4_SEEP_DOWN - 15, V40_CUES.S4_SEEP_DOWN + 22) : 0;
  const dampWallStain = inS4 ? ease(frame, V40_CUES.S4_DAMP_STAIN - 20, V40_SCENES.S4_LUMUT.end) : 0;

  // Scene 2
  const flatStuck = inS2 ? ease(frame, V40_CUES.S2_FLAT_STUCK - 20, V40_CUES.S2_FLAT_STUCK + 25) : 0;
  const slopeFlow = inS2 ? ease(frame, V40_CUES.S2_SLOPE_SIDE, V40_SCENES.S2_COMPARE.end) : 0;

  // Scene 5
  const triangleMeasure = inS5 ? ease(frame, V40_CUES.S5_TRIANGLE - 12, V40_CUES.S5_TRIANGLE + 22) : 0;
  const oneWayFlow = inS5
    ? ease(frame, V40_CUES.S5_FLOW_ONE_WAY - 25, V40_CUES.S5_FLOW_ONE_WAY + 18, 0.35, 1.0)
    : inS7
    ? 1 - ease(frame, V40_CUES.CTA_START - 12, V40_CUES.CTA_START)
    : 0;

  // Scene 6
  const screedLevelSweep = inS6 ? ease(frame, V40_CUES.S6_SCREED_LEVEL, V40_CUES.S6_LEVEL_DROP - 4) : 0;
  const waterpassDrop = inS6 ? ease(frame, V40_CUES.S6_LEVEL_DROP, V40_CUES.S6_LEVEL_DROP + 24) : 0;
  const vialBubble = inS6
    ? ease(frame, V40_CUES.S6_VIAL_ZOOM - 8, V40_CUES.S6_VIAL_ZOOM + 30, 0, 0.42)
    : 0;
  const laserLine = inS6 ? ease(frame, V40_CUES.S6_VIAL_ZOOM + 8, V40_SCENES.S6_WATERPASS.end - 18) : 0;

  // Scene 7
  const pTrapFlow = inS5
    ? ease(frame, V40_CUES.S5_FLOW_ONE_WAY, V40_SCENES.S5_SLOPE.end, 0, 0.85)
    : inS7
    ? 1 - ease(frame, V40_CUES.CTA_START - 10, V40_CUES.CTA_START)
    : 0;
  const ctaMix = frame >= V40_CUES.CTA_START ? ease(frame, V40_CUES.CTA_START, V40_CUES.CTA_START + 16) : 0;

  /* ------------------------------ HUD ------------------------------- */
  const activeStep =
    frame >= V40_STEP_AT[4] && frame < V40_STEP_END
      ? 4
      : frame >= V40_STEP_AT[3] && frame < V40_STEP_END
      ? 3
      : frame >= V40_STEP_AT[2] && frame < V40_STEP_END
      ? 2
      : frame >= V40_STEP_AT[1] && frame < V40_STEP_END
      ? 1
      : 0;

  const s1Anchor = projectToScreen([-1.5, 0.25, -2.0], camPos, lookAt, fov);
  const s5Anchor = projectToScreen([0.4, 0.24, 0.09], camPos, lookAt, fov);
  const s5SpanAnchor = projectToScreen([-0.4, 0.62, 0.09], camPos, lookAt, fov);
  const s5DropAnchor = projectToScreen([BATH_WORLD.DRAIN_X, 0.36, 0.09], camPos, lookAt, fov);
  const s6Anchor = projectToScreen([0.1, 0.42, -0.32], camPos, lookAt, fov);

  return (
    <AbsoluteFill style={{ backgroundColor: V40_COLORS.skyMid }}>
      <Audio src={staticFile(AUDIO_SRC)} />

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [4.8, 2.7, 10.6], fov: FOV, near: 0.1, far: 300 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[V40_COLORS.skyMid]} />
        <fog attach="fog" args={[V40_COLORS.fog, 32, 95]} />

        {/* Pencahayaan 3-arah + bayangan lembut */}
        <hemisphereLight args={['#F1F5F9', '#64748B', 0.98]} />
        <directionalLight
          position={[-8, 15, 11]}
          intensity={1.95}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={1}
          shadow-camera-far={48}
          shadow-camera-left={-11}
          shadow-camera-right={11}
          shadow-camera-top={11}
          shadow-camera-bottom={-11}
          shadow-bias={-0.0005}
        />
        <directionalLight position={[10, 6, -8]} intensity={0.65} color="#CBD5E1" />
        <directionalLight position={[0, 10, -10]} intensity={0.6} color="#FFFBEB" />

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

        {inMainWorld ? (
          <World3D
            frame={frame}
            showerIntensity={showerIntensity}
            poolLevel={poolLevel}
            concavityAmount={concavityAmount}
            slopeTransition={slopeTransition}
            refLineOpacity={refLineOpacity}
            mossAmount={mossAmount}
            seepAmount={seepAmount}
            dampWallStain={dampWallStain}
            triangleMeasure={triangleMeasure}
            oneWayFlow={oneWayFlow}
            screedLevelSweep={screedLevelSweep}
            waterpassDrop={waterpassDrop}
            vialBubble={vialBubble}
            laserLine={laserLine}
            pTrapFlow={pTrapFlow}
            ctaMix={ctaMix}
            camPos={camPos}
            lookAt={lookAt}
          />
        ) : (
          <Compare3D frame={frame} flatStuck={flatStuck} slopeFlow={slopeFlow} />
        )}
      </ThreeCanvas>

      {/* Header Editorial (fade out mulus saat CTA Turntable muncul) */}
      <Video40HeaderOverlay fadeOutAt={V40_CUES.CTA_START} />

      {/* Scene 1 — Hook Air Menggenang di Sudut Kamar Mandi */}
      {inS1 && (
        <>
          <SceneTagPill
            x={540}
            y={316}
            label="SUDAH DIKERAMIK RAPI · TETAP MENGGENANG"
            tone="danger"
            startFrame={14}
            endFrame={V40_SCENES.S1_HOOK.end}
          />
          {frame >= V40_CUES.S1_CALLOUT && (
            <LeaderCallout
              fromX={s1Anchor.x}
              fromY={s1Anchor.y}
              boxX={safeBox(s1Anchor, 460).x}
              boxY={safeBox(s1Anchor, 460).y}
              width={460}
              title="GENANGAN SUDUT"
              subtitle="Air terjebak, lantai licin & berlumut"
              startFrame={V40_CUES.S1_CALLOUT}
            />
          )}
        </>
      )}

      {/* Scene 2 — Split-Screen Perbandingan: DATAR 0° vs SLOPE 1–2% */}
      {inS2 && (
        <>
          <SplitScreenBadges
            topLabel="DATAR 0°"
            bottomLabel="SLOPE 1–2%"
            topTone="danger"
            bottomTone="ok"
            startFrame={V40_SCENES.S2_COMPARE.start}
            endFrame={V40_SCENES.S2_COMPARE.end}
          />
          <PunchPill
            x={540}
            y={640}
            label="AIR TERJEBAK!"
            tone="danger"
            startFrame={V40_CUES.S2_FLAT_STUCK}
            endFrame={V40_CUES.S2_SLOPE_SIDE}
          />
          <PunchPill
            x={540}
            y={1210}
            label="4 LANGKAH SOLUSI"
            tone="amber"
            startFrame={V40_CUES.S2_FOUR_STEPS}
            endFrame={V40_SCENES.S2_COMPARE.end}
          />
        </>
      )}

      {/* Stepper 4 Tahap Anti-Terpotong (Scene 3–6) */}
      <Stepper4Overlay activeStep={activeStep} />

      {/* Scene 3 — Langkah 1/4: Lantai Datar 0° & Cekungan Tersembunyi */}
      {inS3 && (
        <DataCard
          x={80}
          y={1120}
          title="KEMIRINGAN 0° / CEKUNG"
          value="TERKUMPUL"
          unit="Tanpa gravitasi aliran, air berhenti"
          tone="danger"
          startFrame={V40_CUES.S3_DATACARD}
        />
      )}

      {/* Scene 4 — Langkah 2/4: Nat Lembap, Lumut & Rembesan */}
      {inS4 && (
        <PunchPill
          x={540}
          y={1195}
          label="LICIN & REMBES!"
          tone="danger"
          startFrame={V40_CUES.S4_PUNCH}
          endFrame={V40_SCENES.S4_LUMUT.end}
        />
      )}

      {/* Scene 5 — Langkah 3/4: Rumus Standar Kemiringan 1–2% */}
      {inS5 && (
        <>
          <DimensionBadge
            x={Math.max(220, Math.min(820, s5SpanAnchor.x))}
            y={Math.max(430, Math.min(880, s5SpanAnchor.y - 70))}
            label="JARAK: 100 cm (1 m)"
            accent="#FBBF24"
            startFrame={V40_CUES.S5_TRIANGLE + 6}
          />
          <DimensionBadge
            x={Math.max(260, Math.min(860, s5DropAnchor.x - 110))}
            y={Math.max(480, Math.min(960, s5DropAnchor.y - 10))}
            label="TURUN: 1 – 2 cm"
            accent="#22C55E"
            startFrame={V40_CUES.S5_TRIANGLE + 14}
          />
          <LeaderCallout
            fromX={s5Anchor.x}
            fromY={s5Anchor.y}
            boxX={safeBox(s5Anchor, 450, 175).x}
            boxY={safeBox(s5Anchor, 450, 175).y}
            width={450}
            title="STANDAR SLOPE 1–2%"
            subtitle="Turun 1–2 cm tiap 1 meter"
            startFrame={V40_CUES.S5_CALLOUT}
          />
        </>
      )}

      {/* Scene 6 — Langkah 4/4: Cek Presisi dengan Waterpass Magnet Aluminium */}
      {inS6 && (
        <LeaderCallout
          fromX={s6Anchor.x}
          fromY={s6Anchor.y}
          boxX={safeBox(s6Anchor, 490, 210).x}
          boxY={safeBox(s6Anchor, 490, 210).y}
          width={490}
          title="WATERPASS MAGNET ALUMINIUM"
          subtitle="Deteksi cekungan & kunci arah slope"
          startFrame={V40_CUES.S6_CALLOUT}
        />
      )}

      {/* Scene 7A — Hasil Akhir */}
      {inS7 && frame < V40_CUES.CTA_START && (
        <SceneTagPill
          x={540}
          y={316}
          label="AIR TUNTAS MENGALIR · LANTAI KERING BERSIH"
          tone="ok"
          startFrame={V40_CUES.S7_CLEAN_PILL}
          endFrame={V40_CUES.CTA_START}
        />
      )}

      {/* Karaoke Subtitle (WAJIB disembunyikan total saat End Affiliate CTA muncul) */}
      <KaraokeSubtitle subtitles={SUBTITLES} hideAfterFrame={V40_CUES.CTA_START} />

      {/* Scene 7B — Affiliate Product Showcase CTA Screen */}
      {frame >= V40_CUES.CTA_START && <EndAffiliateCTAOverlay startFrame={V40_CUES.CTA_START} />}
    </AbsoluteFill>
  );
};

export const VIDEO40_FPS_EXPORT = FPS;
