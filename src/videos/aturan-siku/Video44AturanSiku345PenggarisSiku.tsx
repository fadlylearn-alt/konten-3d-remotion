import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_44.subtitles';
import { Compare44 } from './Compare44';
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
  Video44HeaderOverlay,
} from './OverlayUI';
import { getSkyTexture, V44_COLORS } from './textures';
import {
  V44_CUES,
  V44_SCENES,
  V44_STEP_AT,
  V44_STEP_END,
} from './timeline';
import { ProductTurntable44, World44 } from './World3D';

const FPS = 30;
const FOV = 46;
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

/** Proyeksi titik dunia -> piksel kanvas 1080x1920 untuk anchor callout & badge dimensi. */
function projectToScreen(point: Vec3, camPos: Vec3, lookAt: Vec3, fov: number): { x: number; y: number } {
  const cam = new THREE.PerspectiveCamera(fov, 1080 / 1920, 0.1, 400);
  cam.position.set(camPos[0], camPos[1], camPos[2]);
  cam.lookAt(lookAt[0], lookAt[1], lookAt[2]);
  cam.updateMatrixWorld(true);
  cam.updateProjectionMatrix();
  const v = new THREE.Vector3(point[0], point[1], point[2]).project(cam);
  return { x: (v.x * 0.5 + 0.5) * 1080, y: (-v.y * 0.5 + 0.5) * 1920 };
}

const safeBox = (anchor: { x: number; y: number }, width = 480, yOffset = 140) => ({
  x: Math.max(70, Math.min(1010 - width, anchor.x - width * 0.5)),
  y: Math.max(430, Math.min(1160, anchor.y + yOffset)),
});

export const Video44AturanSiku345PenggarisSiku: React.FC = () => {
  const frame = useCurrentFrame();
  const skyTex = getSkyTexture();

  const inS1 = frame < V44_SCENES.S1_HOOK.end;
  const inS2 = frame >= V44_SCENES.S2_COMPARE.start && frame < V44_SCENES.S2_COMPARE.end;
  const inS3 = frame >= V44_SCENES.S3_MIRING.start && frame < V44_SCENES.S3_MIRING.end;
  const inS4 = frame >= V44_SCENES.S4_PYTHAGORAS.start && frame < V44_SCENES.S4_PYTHAGORAS.end;
  const inS5 = frame >= V44_SCENES.S5_SIKU.start && frame < V44_SCENES.S5_SIKU.end;
  const inS6 = frame >= V44_SCENES.S6_PRESISI.start && frame < V44_SCENES.S6_PRESISI.end;
  const inS7 = frame >= V44_SCENES.S7_RESULT.start;
  const inCTA = frame >= V44_CUES.CTA_START;

  /* ----------------------------- Kamera ----------------------------- */
  let camPos: Vec3 = [2.4, 4.8, 6.8];
  let lookAt: Vec3 = [0.0, 0.9, -0.2];
  let fov = FOV;

  if (inS1) {
    // Mulai dari sisi nat awal yang rapi, lalu menggeser ke dinding ujung memperlihatkan potongan menceng
    const t = ease(frame, 20, V44_SCENES.S1_HOOK.end - 18);
    camPos = [lerp(-1.8, 2.7, t), lerp(5.1, 4.8, t), lerp(6.3, 6.5, t)];
    lookAt = [lerp(-1.1, 1.45, t), 0.95, lerp(-0.3, -0.15, t)];
  } else if (inS2) {
    camPos = [0, 0, 13.7];
    lookAt = [0, 0, -0.4];
    fov = 50;
  } else if (inS3) {
    const t = ease(frame, V44_SCENES.S3_MIRING.start, V44_SCENES.S3_MIRING.end);
    camPos = [lerp(-0.7, 1.2, t), lerp(6.8, 6.1, t), lerp(5.8, 5.4, t)];
    lookAt = [lerp(-0.2, 0.25, t), 0.9, -0.5];
  } else if (inS4) {
    const t = ease(frame, V44_SCENES.S4_PYTHAGORAS.start, V44_SCENES.S4_PYTHAGORAS.end);
    camPos = [lerp(0.4, -0.6, t), lerp(6.7, 5.8, t), lerp(6.2, 5.4, t)];
    lookAt = [lerp(-0.1, -0.45, t), 0.9, -0.55];
  } else if (inS5) {
    const t = ease(frame, V44_SCENES.S5_SIKU.start, V44_SCENES.S5_SIKU.end);
    camPos = [lerp(-3.2, -1.65, t), lerp(4.35, 3.7, t), lerp(3.85, 3.25, t)];
    lookAt = [lerp(-1.75, -1.5, t), 1.15, -1.25];
  } else if (inS6) {
    const t = ease(frame, V44_SCENES.S6_PRESISI.start, V44_SCENES.S6_PRESISI.end);
    camPos = [lerp(-1.3, 1.5, t), lerp(5.8, 5.3, t), lerp(6.4, 6.0, t)];
    lookAt = [0.0, 0.92, -0.2];
  } else if (inS7 && !inCTA) {
    const t = ease(frame, V44_SCENES.S7_RESULT.start, V44_CUES.CTA_START - 12);
    camPos = [lerp(2.7, -1.2, t), lerp(4.6, 4.9, t), lerp(6.8, 7.2, t)];
    lookAt = [0.0, 0.95, -0.2];
  } else if (inCTA) {
    camPos = [0, 1.65, 6.4];
    lookAt = [0, 1.55, 0];
    fov = 42;
  }

  /* --------------------------- State scene -------------------------- */
  const topProgress = inS2 ? ease(frame, V44_SCENES.S2_COMPARE.start + 14, V44_SCENES.S2_COMPARE.start + 115) : 0;
  const botProgress = inS2 ? ease(frame, V44_SCENES.S2_COMPARE.start + 150, V44_SCENES.S2_COMPARE.start + 265) : 0;

  const activeStep =
    frame >= V44_STEP_AT[4] && frame < V44_STEP_END
      ? 4
      : frame >= V44_STEP_AT[3] && frame < V44_STEP_END
      ? 3
      : frame >= V44_STEP_AT[2] && frame < V44_STEP_END
      ? 2
      : frame >= V44_STEP_AT[1] && frame < V44_STEP_END
      ? 1
      : 0;

  // Proyeksi anchor dunia -> layar
  const s1Anchor = projectToScreen([2.95, 1.25, -0.1], camPos, lookAt, fov);
  const s3DegAnchor = projectToScreen([-2.1, 1.26, -1.78], camPos, lookAt, fov);
  const s3GapAnchor = projectToScreen([3.15, 1.28, -1.65], camPos, lookAt, fov);
  const s4Leg3Anchor = projectToScreen([-2.45, 1.32, -0.5], camPos, lookAt, fov);
  const s4Leg4Anchor = projectToScreen([-0.3, 1.32, -2.25], camPos, lookAt, fov);
  const s4Hyp5Anchor = projectToScreen([-0.05, 1.32, -0.35], camPos, lookAt, fov);
  const s4LockAnchor = projectToScreen([-1.55, 1.35, -1.35], camPos, lookAt, fov);
  const s4CallAnchor = projectToScreen([-1.9, 1.25, -1.65], camPos, lookAt, fov);
  const s5Anchor = projectToScreen([-2.15, 1.3, -1.82], camPos, lookAt, fov);

  const canvasBg = inCTA ? '#0A0F16' : V44_COLORS.skyMid;
  const fogNear = inCTA ? 12 : 34;
  const fogFar = inCTA ? 65 : 96;

  return (
    <AbsoluteFill style={{ backgroundColor: V44_COLORS.skyMid }}>
      <Audio src={staticFile(AUDIO_SRC)} />

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [2.4, 4.8, 6.8], fov: FOV, near: 0.1, far: 300 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[canvasBg]} />
        <fog attach="fog" args={[inCTA ? '#0A0F16' : V44_COLORS.fog, fogNear, fogFar]} />

        {/* Latar gradasi studio untuk dunia cutaway (non-CTA, non-Compare) */}
        {!inCTA && !inS2 && (
          <mesh position={[0, 1.5, -18]}>
            <planeGeometry args={[54, 54]} />
            <meshBasicMaterial map={skyTex} />
          </mesh>
        )}

        {/* Pencahayaan 3-arah lembut + bayangan */}
        <hemisphereLight args={['#F8FAFC', '#64748B', 0.98]} />
        <directionalLight
          position={[-7, 15, 11]}
          intensity={1.82}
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
        <directionalLight position={[10, 6, -8]} intensity={0.68} color="#CBD5E1" />
        <directionalLight position={[0, 10, -10]} intensity={0.58} color="#FFFBEB" />
        {inCTA && <directionalLight position={[3, 5, 6]} intensity={1.35} color="#FDE68A" />}

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

        {inCTA ? (
          <ProductTurntable44 frame={frame} />
        ) : inS2 ? (
          <Compare44 frame={frame} topProgress={topProgress} botProgress={botProgress} />
        ) : (
          <World44 frame={frame} />
        )}
      </ThreeCanvas>

      {/* Header editorial */}
      <Video44HeaderOverlay fadeOutAt={V44_CUES.CTA_START} />

      {/* Scene 1 — Hook */}
      {inS1 && frame >= V44_CUES.S1_CALLOUT && (
        <LeaderCallout
          fromX={s1Anchor.x}
          fromY={s1Anchor.y}
          boxX={safeBox(s1Anchor, 480, 175).x}
          boxY={safeBox(s1Anchor, 480, 175).y}
          width={480}
          tone="danger"
          title="POTONGAN MENCENG!"
          subtitle="Akibat sudut awal tidak tepat 90°"
          startFrame={V44_CUES.S1_CALLOUT}
        />
      )}

      {/* Scene 2 — Split-Screen */}
      {inS2 && (
        <>
          <SplitScreenBadges
            topTitle="KIRA-KIRA MATA"
            topStatus="BOROS & MENCENG!"
            bottomTitle="KUNCI SIKU 90°"
            bottomStatus="SEJAJAR PRESISI"
            startFrame={V44_SCENES.S2_COMPARE.start}
            endFrame={V44_SCENES.S2_COMPARE.end}
          />
          <PunchPill
            x={540}
            y={1245}
            label="4 LANGKAH PRESISI"
            tone="amber"
            startFrame={V44_CUES.S2_SOLUSI}
            endFrame={V44_SCENES.S2_COMPARE.end}
          />
        </>
      )}

      {/* Stepper 4 tahap anti-terpotong (Scene 3–6) */}
      <Stepper4Overlay activeStep={activeStep} />

      {/* Scene 3 — Meleset 2° di awal -> melebar ±21 cm */}
      {inS3 && (
        <>
          <DimensionBadge
            x={s3DegAnchor.x}
            y={s3DegAnchor.y}
            label="MELESET 2°"
            tone="amber"
            startFrame={V44_SCENES.S3_MIRING.start + 28}
          />
          <DimensionBadge
            x={s3GapAnchor.x - 45}
            y={s3GapAnchor.y}
            label="±21 cm"
            tone="danger"
            startFrame={V44_SCENES.S3_MIRING.start + 70}
          />
          <DataCard
            x={80}
            y={1095}
            title="MELESET 2° DI AWAL"
            value="Melebar jadi ±21 cm"
            unit="Di ujung ruang 6 meter"
            tone="danger"
            showWarningIcon
            startFrame={V44_CUES.S3_CARD}
          />
        </>
      )}

      {/* Scene 4 — Aturan Pythagoras 3-4-5 */}
      {inS4 && (
        <>
          <DimensionBadge
            x={s4Leg3Anchor.x}
            y={s4Leg3Anchor.y}
            label="3 m"
            tone="cyan"
            startFrame={V44_SCENES.S4_PYTHAGORAS.start + 56}
          />
          <DimensionBadge
            x={s4Leg4Anchor.x}
            y={s4Leg4Anchor.y}
            label="4 m"
            tone="cyan"
            startFrame={V44_SCENES.S4_PYTHAGORAS.start + 112}
          />
          <DimensionBadge
            x={s4Hyp5Anchor.x}
            y={s4Hyp5Anchor.y}
            label="5 m"
            tone="amber"
            startFrame={V44_SCENES.S4_PYTHAGORAS.start + 170}
          />
          <DimensionBadge
            x={s4LockAnchor.x}
            y={s4LockAnchor.y}
            label="90° PAS!"
            tone="ok"
            startFrame={V44_CUES.S4_LOCK}
          />
          <LeaderCallout
            fromX={s4CallAnchor.x}
            fromY={s4CallAnchor.y}
            boxX={110}
            boxY={1125}
            width={520}
            tone="ok"
            title="ATURAN PYTHAGORAS 3-4-5"
            subtitle="3² + 4² = 5² · Pasti 90°"
            startFrame={V44_CUES.S4_CALLOUT}
          />
        </>
      )}

      {/* Scene 5 — Penggaris Siku Tukang Aluminium */}
      {inS5 && frame >= V44_CUES.S5_CALLOUT && (
        <LeaderCallout
          fromX={s5Anchor.x}
          fromY={s5Anchor.y}
          boxX={safeBox(s5Anchor, 510, 210).x}
          boxY={safeBox(s5Anchor, 510, 210).y}
          width={510}
          tone="amber"
          title="PENGGARIS SIKU ALUMINIUM"
          subtitle="Kunci sudut 90° & 45° presisi"
          startFrame={V44_CUES.S5_CALLOUT}
        />
      )}

      {/* Scene 6 — Barisan keramik lurus sempurna */}
      {inS6 && (
        <PunchPill
          x={540}
          y={1210}
          label="LURUS SEMPURNA!"
          tone="ok"
          startFrame={V44_CUES.S6_PILL}
          endFrame={V44_SCENES.S6_PRESISI.end}
        />
      )}

      {/* Scene 7A — Hasil */}
      {inS7 && !inCTA && (
        <SceneTagPill
          x={540}
          y={1235}
          label="LANTAI PRESISI · HEMAT BAHAN"
          tone="ok"
          startFrame={V44_CUES.S7_TAG}
          endFrame={V44_CUES.CTA_START}
        />
      )}

      {/* Karaoke subtitle — wajib sembunyi penuh saat End CTA muncul */}
      <KaraokeSubtitle subtitles={SUBTITLES} hideAfterFrame={V44_CUES.CTA_START} />

      {/* Scene 7B — Affiliate Product Showcase */}
      {inCTA && <EndAffiliateCTAOverlay startFrame={V44_CUES.CTA_START} />}
    </AbsoluteFill>
  );
};

export const VIDEO44_FPS_EXPORT = FPS;
