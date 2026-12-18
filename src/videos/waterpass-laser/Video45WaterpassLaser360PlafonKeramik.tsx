import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_45.subtitles';
import { Compare45 } from './Compare45';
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
  Video45HeaderOverlay,
} from './OverlayUI';
import { getSkyTexture, V45_COLORS } from './textures';
import { V45_CUES, V45_SCENES, V45_STEP_AT, V45_STEP_END } from './timeline';
import { ProductTurntable45, World45 } from './World3D';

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

const safeBox = (anchor: { x: number; y: number }, width = 500, yOffset = 155) => ({
  x: Math.max(70, Math.min(1010 - width, anchor.x - width * 0.5)),
  y: Math.max(430, Math.min(1150, anchor.y + yOffset)),
});

export const Video45WaterpassLaser360PlafonKeramik: React.FC = () => {
  const frame = useCurrentFrame();
  const skyTex = getSkyTexture();

  const inS1 = frame < V45_SCENES.S1_HOOK.end;
  const inS2 = frame >= V45_SCENES.S2_COMPARE.start && frame < V45_SCENES.S2_COMPARE.end;
  const inS3 = frame >= V45_SCENES.S3_PENDULUM.start && frame < V45_SCENES.S3_PENDULUM.end;
  const inS4 = frame >= V45_SCENES.S4_LASER360.start && frame < V45_SCENES.S4_LASER360.end;
  const inS5 = frame >= V45_SCENES.S5_SIKU90.start && frame < V45_SCENES.S5_SIKU90.end;
  const inS6 = frame >= V45_SCENES.S6_ALARM.start && frame < V45_SCENES.S6_ALARM.end;
  const inS7 = frame >= V45_SCENES.S7_RESULT.start;
  const inCTA = frame >= V45_CUES.CTA_START;

  /* ----------------------------- Kamera (aksi/sudut berubah tiap ~2.5-3.5s) ----------------------------- */
  let camPos: Vec3 = [2.4, 4.6, 6.8];
  let lookAt: Vec3 = [0.0, 0.95, -0.2];
  let fov = FOV;

  if (inS1) {
    const midS1 = 132;
    if (frame < midS1) {
      const t = ease(frame, 0, midS1);
      camPos = [lerp(-2.7, 0.2, t), lerp(4.8, 4.3, t), lerp(7.5, 6.3, t)];
      lookAt = [lerp(-0.2, 0.0, t), lerp(0.85, 1.0, t), 0.0];
    } else {
      const t = ease(frame, midS1, V45_SCENES.S1_HOOK.end);
      camPos = [lerp(0.2, 2.8, t), lerp(4.3, 4.6, t), lerp(6.3, 6.9, t)];
      lookAt = [0.0, lerp(1.0, 1.05, t), lerp(0.0, -0.25, t)];
    }
  } else if (inS2) {
    camPos = [0, 0, 13.7];
    lookAt = [0, 0, -0.4];
    fov = 50;
  } else if (inS3) {
    const midS3 = V45_SCENES.S3_PENDULUM.start + 108;
    if (frame < midS3) {
      const t = ease(frame, V45_SCENES.S3_PENDULUM.start, midS3);
      camPos = [lerp(-1.15, 0.55, t), lerp(2.25, 1.95, t), lerp(3.2, 2.7, t)];
      lookAt = [0.0, 1.35, 0.0];
    } else {
      const t = ease(frame, midS3, V45_SCENES.S3_PENDULUM.end);
      camPos = [lerp(0.55, 1.25, t), lerp(1.95, 2.1, t), lerp(2.7, 3.25, t)];
      lookAt = [0.0, 1.4, 0.0];
    }
  } else if (inS4) {
    const midS4 = V45_SCENES.S4_LASER360.start + 120;
    if (frame < midS4) {
      const t = ease(frame, V45_SCENES.S4_LASER360.start, midS4);
      camPos = [lerp(-2.5, 0.4, t), lerp(4.5, 4.1, t), lerp(6.7, 6.0, t)];
      lookAt = [0.0, 1.15, -0.4];
    } else {
      const t = ease(frame, midS4, V45_SCENES.S4_LASER360.end);
      camPos = [lerp(0.4, 2.6, t), lerp(4.1, 4.65, t), lerp(6.0, 6.6, t)];
      lookAt = [0.0, 1.25, -0.4];
    }
  } else if (inS5) {
    const midS5 = V45_SCENES.S5_SIKU90.start + 115;
    if (frame < midS5) {
      const t = ease(frame, V45_SCENES.S5_SIKU90.start, midS5);
      camPos = [lerp(-0.9, 0.6, t), lerp(3.6, 3.2, t), lerp(5.4, 4.5, t)];
      lookAt = [lerp(1.2, 1.9, t), lerp(1.25, 1.4, t), -1.7];
    } else {
      const t = ease(frame, midS5, V45_SCENES.S5_SIKU90.end);
      camPos = [lerp(0.6, 1.25, t), lerp(3.2, 3.45, t), lerp(4.5, 5.1, t)];
      lookAt = [lerp(1.9, 1.6, t), 1.35, -1.55];
    }
  } else if (inS6) {
    const midS6 = V45_SCENES.S6_ALARM.start + 115;
    if (frame < midS6) {
      const t = ease(frame, V45_SCENES.S6_ALARM.start, midS6);
      camPos = [lerp(1.9, 0.0, t), lerp(3.1, 2.75, t), lerp(4.9, 4.4, t)];
      lookAt = [0.0, 1.1, 0.0];
    } else {
      const t = ease(frame, midS6, V45_SCENES.S6_ALARM.end);
      camPos = [lerp(0.0, -1.45, t), lerp(2.75, 3.0, t), lerp(4.4, 4.85, t)];
      lookAt = [0.0, 1.1, 0.0];
    }
  } else if (inS7 && !inCTA) {
    const t = ease(frame, V45_SCENES.S7_RESULT.start, V45_CUES.CTA_START - 12);
    camPos = [lerp(2.3, -1.5, t), lerp(4.3, 4.85, t), lerp(6.6, 7.6, t)];
    lookAt = [0.0, 1.05, -0.2];
  } else if (inCTA) {
    camPos = [0, 1.65, 6.4];
    lookAt = [0, 1.55, 0];
    fov = 42;
  }

  /* --------------------------- State scene -------------------------- */
  const topProgress = inS2 ? ease(frame, V45_SCENES.S2_COMPARE.start + 14, V45_SCENES.S2_COMPARE.start + 175) : 0;
  const botProgress = inS2 ? ease(frame, V45_CUES.S2_SOLUSI - 18, V45_SCENES.S2_COMPARE.end - 22) : 0;

  const activeStep =
    frame >= V45_STEP_AT[4] && frame < V45_STEP_END
      ? 4
      : frame >= V45_STEP_AT[3] && frame < V45_STEP_END
      ? 3
      : frame >= V45_STEP_AT[2] && frame < V45_STEP_END
      ? 2
      : frame >= V45_STEP_AT[1] && frame < V45_STEP_END
      ? 1
      : 0;

  // Proyeksi anchor dunia -> layar
  const s1Anchor = projectToScreen([0.0, 1.15, 0.1], camPos, lookAt, fov);
  const s3Anchor = projectToScreen([0.0, 1.38, 0.0], camPos, lookAt, fov);
  const s4Anchor = projectToScreen([0.0, 1.15, 0.05], camPos, lookAt, fov);
  const s5CrossAnchor = projectToScreen([2.1, 1.25, -2.58], camPos, lookAt, fov);
  const s6AlarmAnchor = projectToScreen([0.0, 1.55, 0.1], camPos, lookAt, fov);

  const canvasBg = inCTA ? '#0A0F16' : V45_COLORS.skyMid;
  const fogNear = inCTA ? 12 : 34;
  const fogFar = inCTA ? 65 : 96;

  return (
    <AbsoluteFill style={{ backgroundColor: V45_COLORS.skyMid }}>
      <Audio src={staticFile(AUDIO_SRC)} />

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [2.4, 4.6, 6.8], fov: FOV, near: 0.1, far: 300 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[canvasBg]} />
        <fog attach="fog" args={[inCTA ? '#0A0F16' : V45_COLORS.fog, fogNear, fogFar]} />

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
        {inCTA && <directionalLight position={[3, 5, 6]} intensity={1.4} color="#86EFAC" />}

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

        {inCTA ? (
          <ProductTurntable45 frame={frame} />
        ) : inS2 ? (
          <Compare45 frame={frame} topProgress={topProgress} botProgress={botProgress} />
        ) : (
          <World45 frame={frame} />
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
      <Video45HeaderOverlay fadeOutAt={V45_CUES.CTA_START} />

      {/* Scene 1 — Hook */}
      {inS1 && frame >= V45_CUES.S1_CALLOUT && (
        <LeaderCallout
          fromX={s1Anchor.x}
          fromY={s1Anchor.y}
          boxX={safeBox(s1Anchor, 510, 210).x}
          boxY={safeBox(s1Anchor, 510, 210).y}
          width={510}
          tone="ok"
          title="WATERPASS LASER 360°"
          subtitle="Ukur 1 ruangan sekaligus cukup 1 orang"
          startFrame={V45_CUES.S1_CALLOUT}
        />
      )}

      {/* Scene 2 — Split-Screen */}
      {inS2 && (
        <>
          <SplitScreenBadges
            topTitle="SELANG AIR MANUAL"
            topStatus="RAWAN MELESET!"
            bottomTitle="LASER 360° OTOMATIS"
            bottomStatus="4 LANGKAH PRESISI"
            startFrame={V45_SCENES.S2_COMPARE.start}
            endFrame={V45_SCENES.S2_COMPARE.end}
          />
          <PunchPill
            x={540}
            y={1245}
            label="4 LANGKAH PRESISI"
            tone="amber"
            startFrame={V45_CUES.S2_SOLUSI}
            endFrame={V45_SCENES.S2_COMPARE.end}
          />
        </>
      )}

      {/* Stepper 4 tahap anti-terpotong (Scene 3–6) */}
      <Stepper4Overlay activeStep={activeStep} />

      {/* Scene 3 — Pendulum self-leveling ±3° */}
      {inS3 && (
        <>
          <DimensionBadge
            x={s3Anchor.x + 150}
            y={s3Anchor.y - 40}
            label="±3° AUTO"
            tone="cyan"
            startFrame={V45_SCENES.S3_PENDULUM.start + 30}
          />
          <DataCard
            x={80}
            y={1095}
            title="SELF-LEVELING ±3°"
            value="Pendulum Gravitasi"
            unit="Ratakan otomatis tanpa atur manual"
            tone="ok"
            startFrame={V45_CUES.S3_CARD}
          />
        </>
      )}

      {/* Scene 4 — Dioda laser hijau 12-16 line */}
      {inS4 && frame >= V45_CUES.S4_CALLOUT && (
        <LeaderCallout
          fromX={s4Anchor.x}
          fromY={s4Anchor.y}
          boxX={safeBox(s4Anchor, 510, 215).x}
          boxY={safeBox(s4Anchor, 510, 215).y}
          width={510}
          tone="ok"
          title="SINAR HIJAU 12–16 LINE"
          subtitle="Terang & tajam hingga 30–45 meter"
          startFrame={V45_CUES.S4_CALLOUT}
        />
      )}

      {/* Scene 5 — Silang siku 90° */}
      {inS5 && (
        <>
          <DimensionBadge
            x={s5CrossAnchor.x}
            y={s5CrossAnchor.y}
            label="90° PAS"
            tone="ok"
            startFrame={V45_CUES.S5_BADGE}
          />
          {frame >= V45_CUES.S5_CALLOUT && (
            <LeaderCallout
              fromX={s5CrossAnchor.x}
              fromY={s5CrossAnchor.y}
              boxX={80}
              boxY={1125}
              width={510}
              tone="ok"
              title="SILANG SIKU 90°"
              subtitle="Panduan instan plafon & keramik"
              startFrame={V45_CUES.S5_CALLOUT}
            />
          )}
        </>
      )}

      {/* Scene 6 — Alarm miring >3° */}
      {inS6 && (
        <>
          <DimensionBadge
            x={s6AlarmAnchor.x + 165}
            y={s6AlarmAnchor.y - 35}
            label="MIRING >3°!"
            tone="danger"
            startFrame={V45_CUES.S6_TILT_START + 18}
            endFrame={V45_CUES.S6_RECOVER_START + 25}
          />
          <PunchPill
            x={540}
            y={1210}
            label="ANTI SALAH LEVEL!"
            tone="danger"
            startFrame={V45_CUES.S6_PILL}
            endFrame={V45_SCENES.S6_ALARM.end}
          />
        </>
      )}

      {/* Scene 7A — Hasil */}
      {inS7 && !inCTA && (
        <SceneTagPill
          x={540}
          y={1235}
          label="SELESAI 2× LEBIH CEPAT · AKURASI MILIMETER"
          tone="ok"
          startFrame={V45_CUES.S7_TAG}
          endFrame={V45_CUES.CTA_START}
        />
      )}

      {/* Karaoke subtitle — wajib sembunyi penuh saat End CTA muncul */}
      <KaraokeSubtitle subtitles={SUBTITLES} hideAfterFrame={V45_CUES.CTA_START} />

      {/* Scene 7B — Affiliate Product Showcase */}
      {inCTA && <EndAffiliateCTAOverlay startFrame={V45_CUES.CTA_START} />}
    </AbsoluteFill>
  );
};

export const VIDEO45_FPS_EXPORT = FPS;
