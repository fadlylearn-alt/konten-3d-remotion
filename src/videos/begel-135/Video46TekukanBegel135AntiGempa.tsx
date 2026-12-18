import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_46.subtitles';
import { Compare46 } from './Compare46';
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
  Video46HeaderOverlay,
} from './OverlayUI';
import { getSkyTexture, V46_COLORS } from './textures';
import { V46_CUES, V46_SCENES, V46_STEP_AT, V46_STEP_END } from './timeline';
import { ProductTurntable46, World46 } from './World3D';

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

const clampSafe = (pt: { x: number; y: number }, minX = 180, maxX = 900, minY = 420, maxY = 1220) => ({
  x: Math.max(minX, Math.min(maxX, pt.x)),
  y: Math.max(minY, Math.min(maxY, pt.y)),
});

export const Video46TekukanBegel135AntiGempa: React.FC = () => {
  const frame = useCurrentFrame();
  const skyTex = getSkyTexture();

  const inS1 = frame < V46_SCENES.S1_HOOK.end;
  const inS2 = frame >= V46_SCENES.S2_COMPARE.start && frame < V46_SCENES.S2_COMPARE.end;
  const inS3 = frame >= V46_SCENES.S3_SELIMUT.start && frame < V46_SCENES.S3_SELIMUT.end;
  const inS4 = frame >= V46_SCENES.S4_BEGEL90.start && frame < V46_SCENES.S4_BEGEL90.end;
  const inS5 = frame >= V46_SCENES.S5_KUNCI135.start && frame < V46_SCENES.S5_KUNCI135.end;
  const inS6 = frame >= V46_SCENES.S6_ALAT_TEKUK.start && frame < V46_SCENES.S6_ALAT_TEKUK.end;
  const inS7 = frame >= V46_SCENES.S7_RESULT.start;
  const inCTA = frame >= V46_CUES.CTA_START;

  /* ----------------- Kamera (aksi/sudut berubah tiap ~2.5–3.5s) ----------------- */
  let camPos: Vec3 = [2.1, 4.0, 6.2];
  let lookAt: Vec3 = [0.0, 1.5, 0.0];
  let fov = FOV;

  if (inS1) {
    const midS1 = 105;
    if (frame < midS1) {
      const t = ease(frame, 0, midS1);
      camPos = [lerp(-2.2, 0.2, t), lerp(4.3, 3.6, t), lerp(6.9, 5.8, t)];
      lookAt = [0.0, lerp(1.4, 1.6, t), 0.0];
    } else {
      const t = ease(frame, midS1, V46_SCENES.S1_HOOK.end);
      camPos = [lerp(0.2, 2.1, t), lerp(3.6, 4.0, t), lerp(5.8, 6.2, t)];
      lookAt = [0.0, lerp(1.6, 1.55, t), 0.0];
    }
  } else if (inS2) {
    camPos = [0, 0, 13.7];
    lookAt = [0, 0, -0.4];
    fov = 50;
  } else if (inS3) {
    const midS3 = V46_SCENES.S3_SELIMUT.start + 103;
    if (frame < midS3) {
      const t = ease(frame, V46_SCENES.S3_SELIMUT.start, midS3);
      camPos = [lerp(-2.3, 0.1, t), lerp(3.9, 3.3, t), lerp(6.2, 5.4, t)];
      lookAt = [0.0, 1.4, 0.0];
    } else {
      const t = ease(frame, midS3, V46_SCENES.S3_SELIMUT.end);
      camPos = [lerp(0.1, 2.2, t), lerp(3.3, 3.8, t), lerp(5.4, 5.9, t)];
      lookAt = [0.0, 1.35, 0.0];
    }
  } else if (inS4) {
    const t1End = V46_SCENES.S4_BEGEL90.start + 94;
    const t2End = V46_SCENES.S4_BEGEL90.start + 184;
    if (frame < t1End) {
      const t = ease(frame, V46_SCENES.S4_BEGEL90.start, t1End);
      camPos = [lerp(-1.5, 0.0, t), lerp(4.6, 4.3, t), lerp(4.1, 3.4, t)];
      lookAt = [0.0, 1.9, 0.1];
    } else if (frame < t2End) {
      const t = ease(frame, t1End, t2End);
      camPos = [lerp(0.0, 1.8, t), lerp(4.3, 3.9, t), lerp(3.4, 3.7, t)];
      lookAt = [0.0, 1.85, 0.1];
    } else {
      const t = ease(frame, t2End, V46_SCENES.S4_BEGEL90.end);
      camPos = [lerp(1.8, 2.2, t), lerp(3.9, 3.3, t), lerp(3.7, 4.2, t)];
      lookAt = [0.0, 1.65, 0.0];
    }
  } else if (inS5) {
    const t1End = V46_SCENES.S5_KUNCI135.start + 93;
    const t2End = V46_SCENES.S5_KUNCI135.start + 188;
    if (frame < t1End) {
      const t = ease(frame, V46_SCENES.S5_KUNCI135.start, t1End);
      camPos = [lerp(1.6, 0.2, t), lerp(4.7, 4.35, t), lerp(3.9, 3.25, t)];
      lookAt = [0.0, 1.95, 0.1];
    } else if (frame < t2End) {
      const t = ease(frame, t1End, t2End);
      camPos = [lerp(0.2, -1.5, t), lerp(4.35, 4.1, t), lerp(3.25, 3.55, t)];
      lookAt = [0.0, 1.9, 0.1];
    } else {
      const t = ease(frame, t2End, V46_SCENES.S5_KUNCI135.end);
      camPos = [lerp(-1.5, -0.3, t), lerp(4.1, 3.7, t), lerp(3.55, 4.15, t)];
      lookAt = [0.0, 1.75, 0.0];
    }
  } else if (inS6) {
    const t1End = V46_SCENES.S6_ALAT_TEKUK.start + 92;
    const t2End = V46_SCENES.S6_ALAT_TEKUK.start + 187;
    if (frame < t1End) {
      const t = ease(frame, V46_SCENES.S6_ALAT_TEKUK.start, t1End);
      camPos = [lerp(-1.4, 0.2, t), lerp(4.2, 3.9, t), lerp(4.6, 3.9, t)];
      lookAt = [0.0, 1.45, 0.0];
    } else if (frame < t2End) {
      const t = ease(frame, t1End, t2End);
      camPos = [lerp(0.2, 1.6, t), lerp(3.9, 3.5, t), lerp(3.9, 3.75, t)];
      lookAt = [0.1, 1.45, -0.1];
    } else {
      const t = ease(frame, t2End, V46_SCENES.S6_ALAT_TEKUK.end);
      camPos = [lerp(1.6, -0.5, t), lerp(3.5, 3.7, t), lerp(3.75, 4.4, t)];
      lookAt = [-0.15, 1.45, 0.15];
    }
  } else if (inS7 && !inCTA) {
    const t = ease(frame, V46_SCENES.S7_RESULT.start, V46_CUES.CTA_START - 10);
    camPos = [lerp(2.4, -1.8, t), lerp(4.3, 4.9, t), lerp(6.9, 8.1, t)];
    lookAt = [0.0, 1.55, 0.0];
  } else if (inCTA) {
    camPos = [0, 1.65, 6.6];
    lookAt = [0, 1.5, 0];
    fov = 42;
  }

  /* --------------------------- State scene -------------------------- */
  const topProgress = inS2 ? ease(frame, V46_SCENES.S2_COMPARE.start + 14, V46_CUES.S2_SOLUSI - 12) : 0;
  const botProgress = inS2 ? ease(frame, V46_CUES.S2_SOLUSI - 25, V46_SCENES.S2_COMPARE.end - 18) : 0;

  const activeStep =
    frame >= V46_STEP_AT[4] && frame < V46_STEP_END
      ? 4
      : frame >= V46_STEP_AT[3] && frame < V46_STEP_END
      ? 3
      : frame >= V46_STEP_AT[2] && frame < V46_STEP_END
      ? 2
      : frame >= V46_STEP_AT[1] && frame < V46_STEP_END
      ? 1
      : 0;

  // Proyeksi anchor dunia -> layar (aman di safe-zone 9:16)
  const s1Badge90 = clampSafe(projectToScreen([-0.75, 2.85, 0.58], camPos, lookAt, fov), 170, 480, 420, 980);
  const s1Badge135 = clampSafe(projectToScreen([1.72, 2.85, 0.35], camPos, lookAt, fov), 580, 900, 420, 980);
  const s1CalloutAnchor = clampSafe(projectToScreen([1.35, 1.95, 0.45], camPos, lookAt, fov), 220, 880, 500, 1080);

  const s4Anchor = clampSafe(projectToScreen([0.62, 2.55, 0.62], camPos, lookAt, fov), 200, 880, 480, 1040);
  const s5Anchor = clampSafe(projectToScreen([0.35, 2.55, 0.35], camPos, lookAt, fov), 200, 880, 480, 1040);
  const s6Anchor = clampSafe(projectToScreen([0.0, 1.55, -0.15], camPos, lookAt, fov), 200, 880, 520, 1080);

  const canvasBg = inCTA ? '#0A0F16' : V46_COLORS.skyMid;
  const fogNear = inCTA ? 12 : 34;
  const fogFar = inCTA ? 65 : 96;

  return (
    <AbsoluteFill style={{ backgroundColor: V46_COLORS.skyMid }}>
      <Audio src={staticFile(AUDIO_SRC)} />

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [2.1, 4.0, 6.2], fov: FOV, near: 0.1, far: 300 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[canvasBg]} />
        <fog attach="fog" args={[inCTA ? '#0A0F16' : V46_COLORS.fog, fogNear, fogFar]} />

        {/* Latar gradasi studio untuk dunia cutaway (non-CTA, non-Compare) */}
        {!inCTA && !inS2 && (
          <mesh position={[0, 1.5, -18]}>
            <planeGeometry args={[56, 56]} />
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
        {inCTA && <directionalLight position={[3, 5, 6]} intensity={1.45} color="#FDE68A" />}

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

        {inCTA ? (
          <ProductTurntable46 frame={frame} />
        ) : inS2 ? (
          <Compare46 frame={frame} topProgress={topProgress} botProgress={botProgress} />
        ) : (
          <World46 frame={frame} />
        )}
      </ThreeCanvas>

      {/* Blur gelap halus di area bawah layar saat CTA muncul (menjaga turntable atas tetap tajam) */}
      {inCTA && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 940,
            width: 1080,
            height: 980,
            background: 'linear-gradient(180deg, rgba(10,15,22,0) 0%, rgba(10,15,22,0.58) 28%, rgba(10,15,22,0.88) 100%)',
            backdropFilter: 'blur(6px)',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Header editorial */}
      <Video46HeaderOverlay fadeOutAt={V46_CUES.CTA_START} />

      {/* Scene 1 — Hook (90° SALAH vs 135° STANDAR SNI) */}
      {inS1 && (
        <>
          <DimensionBadge
            x={s1Badge90.x}
            y={s1Badge90.y}
            label="90° (SALAH)"
            tone="danger"
            startFrame={V46_CUES.S1_BADGE_90}
          />
          <DimensionBadge
            x={s1Badge135.x}
            y={s1Badge135.y}
            label="135° (STANDAR SNI)"
            tone="ok"
            startFrame={V46_CUES.S1_BADGE_135}
          />
          {frame >= V46_CUES.S1_CALLOUT && (
            <LeaderCallout
              fromX={s1CalloutAnchor.x}
              fromY={s1CalloutAnchor.y}
              boxX={490}
              boxY={1130}
              width={520}
              tone="amber"
              title="KAIT BEGEL 135°"
              subtitle="Detail kecil penentu kolom tahan gempa"
              startFrame={V46_CUES.S1_CALLOUT}
            />
          )}
        </>
      )}

      {/* Scene 2 — Split-Screen */}
      {inS2 && (
        <>
          <SplitScreenBadges
            topTitle="TEKUKAN 90°"
            topStatus="KOLOM MELEDAK!"
            bottomTitle="TEKUKAN 135°"
            bottomStatus="INTI TERKUNCI"
            startFrame={V46_SCENES.S2_COMPARE.start}
            endFrame={V46_SCENES.S2_COMPARE.end}
          />
          <PunchPill
            x={540}
            y={1255}
            label="4 LANGKAH SNI"
            tone="amber"
            startFrame={V46_CUES.S2_SOLUSI}
            endFrame={V46_SCENES.S2_COMPARE.end}
          />
        </>
      )}

      {/* Stepper 4 tahap super pendek anti-elipsis (Scene 3–6) */}
      <Stepper4Overlay activeStep={activeStep} />

      {/* Scene 3 — Langkah 1: Selimut Beton Luar */}
      {inS3 && (
        <DataCard
          x={76}
          y={1105}
          title="SELIMUT BETON LUAR"
          value="Retak & Rontok"
          unit="Bagian pertama yang rontok saat gempa"
          tone="danger"
          showWarningIcon
          startFrame={V46_CUES.S3_CARD}
        />
      )}

      {/* Scene 4 — Langkah 2: Begel 90° Terbuka */}
      {inS4 && (
        <>
          <DimensionBadge
            x={s4Anchor.x + 120}
            y={s4Anchor.y - 30}
            label="90° LEPAS"
            tone="danger"
            startFrame={V46_CUES.S4_OPEN}
          />
          <PunchPill
            x={540}
            y={1220}
            label="KAIT TERBUKA!"
            tone="danger"
            startFrame={V46_CUES.S4_PILL}
            endFrame={V46_SCENES.S4_BEGEL90.end}
          />
        </>
      )}

      {/* Scene 5 — Langkah 3: Kunci 135° (SNI 2847) */}
      {inS5 && (
        <>
          <DimensionBadge
            x={s5Anchor.x + 130}
            y={s5Anchor.y - 30}
            label="135° MASUK INTI"
            tone="ok"
            startFrame={V46_CUES.S5_LOCK}
          />
          {frame >= V46_CUES.S5_CALLOUT && (
            <LeaderCallout
              fromX={s5Anchor.x}
              fromY={s5Anchor.y}
              boxX={76}
              boxY={1135}
              width={540}
              tone="ok"
              title="INTI TERKUNCI (SNI 2847)"
              subtitle="Tahan tekuk walau kulit beton rontok"
              startFrame={V46_CUES.S5_CALLOUT}
            />
          )}
        </>
      )}

      {/* Scene 6 — Langkah 4: Alat Tekuk Besi Begel */}
      {inS6 && (
        <>
          <DimensionBadge
            x={s6Anchor.x + 120}
            y={s6Anchor.y - 45}
            label="135° SERAGAM"
            tone="ok"
            startFrame={V46_CUES.S6_BEND_END - 20}
          />
          {frame >= V46_CUES.S6_CALLOUT && (
            <LeaderCallout
              fromX={s6Anchor.x}
              fromY={s6Anchor.y}
              boxX={76}
              boxY={1135}
              width={540}
              tone="amber"
              title="ALAT TEKUK BESI 4–12 MM"
              subtitle="Bentuk sudut 135° cepat & seragam"
              startFrame={V46_CUES.S6_CALLOUT}
            />
          )}
        </>
      )}

      {/* Scene 7A — Hasil */}
      {inS7 && !inCTA && (
        <SceneTagPill
          x={540}
          y={1235}
          label="KOLOM KOKOH TAHAN GEMPA · SNI 2847"
          tone="ok"
          startFrame={V46_CUES.S7_TAG}
          endFrame={V46_CUES.CTA_START}
        />
      )}

      {/* Karaoke subtitle — wajib sembunyi penuh saat End CTA muncul */}
      <KaraokeSubtitle subtitles={SUBTITLES} hideAfterFrame={V46_CUES.CTA_START} />

      {/* Scene 7B — Affiliate Product Showcase */}
      {inCTA && <EndAffiliateCTAOverlay startFrame={V46_CUES.CTA_START} />}
    </AbsoluteFill>
  );
};

export const VIDEO46_FPS_EXPORT = FPS;
