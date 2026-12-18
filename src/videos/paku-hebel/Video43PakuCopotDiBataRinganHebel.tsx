import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_43.subtitles';
import { Compare43 } from './Compare43';
import {
  DataCard,
  EndAffiliateCTAOverlay,
  KaraokeSubtitle,
  LeaderCallout,
  PunchPill,
  SplitScreenBadges,
  Stepper4Overlay,
  Video43HeaderOverlay,
} from './OverlayUI';
import { V43_COLORS } from './textures';
import {
  V43_CUES,
  V43_SCENES,
  V43_STEP_AT,
  V43_STEP_END,
} from './timeline';
import { ProductTurntable43, World43 } from './World3D';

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

/** Proyeksi titik dunia -> piksel kanvas 1080x1920 untuk anchor leader callout. */
function projectToScreen(point: Vec3, camPos: Vec3, lookAt: Vec3, fov: number): { x: number; y: number } {
  const cam = new THREE.PerspectiveCamera(fov, 1080 / 1920, 0.1, 400);
  cam.position.set(camPos[0], camPos[1], camPos[2]);
  cam.lookAt(lookAt[0], lookAt[1], lookAt[2]);
  cam.updateMatrixWorld(true);
  cam.updateProjectionMatrix();
  const v = new THREE.Vector3(point[0], point[1], point[2]).project(cam);
  return { x: (v.x * 0.5 + 0.5) * 1080, y: (-v.y * 0.5 + 0.5) * 1920 };
}

const safeBox = (anchor: { x: number; y: number }, width = 480, yOffset = 150) => ({
  x: Math.max(70, Math.min(1010 - width, anchor.x - width * 0.5)),
  y: Math.max(430, Math.min(1150, anchor.y + yOffset)),
});

export const Video43PakuCopotDiBataRinganHebel: React.FC = () => {
  const frame = useCurrentFrame();

  const inS1 = frame < V43_SCENES.S1_HOOK.end;
  const inS2 = frame >= V43_SCENES.S2_COMPARE.start && frame < V43_SCENES.S2_COMPARE.end;
  const inS3 = frame >= V43_SCENES.S3_PORI.start && frame < V43_SCENES.S3_PORI.end;
  const inS4 = frame >= V43_SCENES.S4_LONGGAR.start && frame < V43_SCENES.S4_LONGGAR.end;
  const inS5 = frame >= V43_SCENES.S5_FISCHER.start && frame < V43_SCENES.S5_FISCHER.end;
  const inS6 = frame >= V43_SCENES.S6_KUNCI.start && frame < V43_SCENES.S6_KUNCI.end;
  const inS7 = frame >= V43_SCENES.S7_RESULT.start;
  const inCTA = frame >= V43_CUES.CTA_START;

  /* ----------------------------- Kamera ----------------------------- */
  let camPos: Vec3 = [2.8, 2.1, 7.4];
  let lookAt: Vec3 = [0.0, 1.6, 0.2];
  let fov = FOV;

  if (inS1) {
    const t = ease(frame, 18, V43_SCENES.S1_HOOK.end - 16);
    camPos = [lerp(2.9, 2.0, t), lerp(2.25, 2.0, t), lerp(7.4, 6.2, t)];
    lookAt = [lerp(0.1, 0.0, t), lerp(1.62, 1.58, t), 0.18];
  } else if (inS2) {
    camPos = [0, 0, 13.7];
    lookAt = [0, 0, -0.4];
    fov = 50;
  } else if (inS3) {
    const t = ease(frame, V43_SCENES.S3_PORI.start, V43_SCENES.S3_PORI.end);
    camPos = [lerp(1.45, 0.75, t), lerp(1.82, 1.72, t), lerp(5.2, 4.5, t)];
    lookAt = [0, lerp(1.58, 1.6, t), 0.2];
  } else if (inS4) {
    const t = ease(frame, V43_SCENES.S4_LONGGAR.start, V43_SCENES.S4_LONGGAR.end);
    camPos = [lerp(2.3, 1.5, t), lerp(2.05, 1.9, t), lerp(6.2, 5.3, t)];
    lookAt = [0, 1.58, 0.25];
  } else if (inS5) {
    const t = ease(frame, V43_SCENES.S5_FISCHER.start, V43_SCENES.S5_FISCHER.end);
    camPos = [lerp(2.0, 1.15, t), lerp(1.95, 1.82, t), lerp(5.9, 5.0, t)];
    lookAt = [0, 1.56, 0.2];
  } else if (inS6) {
    const t = ease(frame, V43_SCENES.S6_KUNCI.start, V43_SCENES.S6_KUNCI.end);
    camPos = [lerp(1.8, 0.9, t), lerp(1.95, 1.8, t), lerp(5.8, 5.0, t)];
    lookAt = [0.05, 1.56, 0.25];
  } else if (inS7 && !inCTA) {
    const t = ease(frame, V43_SCENES.S7_RESULT.start, V43_CUES.CTA_START - 10);
    camPos = [lerp(2.9, 1.2, t), lerp(2.15, 1.8, t), lerp(8.2, 9.2, t)];
    lookAt = [0, lerp(1.62, 1.6, t), 0.25];
  } else if (inCTA) {
    camPos = [0, 1.5, 6.2];
    lookAt = [0, 1.5, 0];
    fov = 42;
  }

  /* --------------------------- State scene -------------------------- */
  const topProgress = inS2 ? ease(frame, V43_SCENES.S2_COMPARE.start + 16, V43_SCENES.S2_COMPARE.start + 96) : 0;
  const botProgress = inS2 ? ease(frame, V43_SCENES.S2_COMPARE.start + 176, V43_SCENES.S2_COMPARE.start + 276) : 0;

  const activeStep =
    frame >= V43_STEP_AT[4] && frame < V43_STEP_END
      ? 4
      : frame >= V43_STEP_AT[3] && frame < V43_STEP_END
      ? 3
      : frame >= V43_STEP_AT[2] && frame < V43_STEP_END
      ? 2
      : frame >= V43_STEP_AT[1] && frame < V43_STEP_END
      ? 1
      : 0;

  const s1Anchor = projectToScreen([0.12, 1.75, 0.78], camPos, lookAt, fov);
  const s5Anchor = projectToScreen([0.0, 1.69, 0.42], camPos, lookAt, fov);

  const canvasBg = inCTA ? '#0A0F16' : V43_COLORS.skyMid;
  const fogNear = inCTA ? 10 : 34;
  const fogFar = inCTA ? 60 : 96;

  return (
    <AbsoluteFill style={{ backgroundColor: V43_COLORS.skyMid }}>
      <Audio src={staticFile(AUDIO_SRC)} />

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [2.8, 2.1, 7.4], fov: FOV, near: 0.1, far: 300 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[canvasBg]} />
        <fog attach="fog" args={[inCTA ? '#0A0F16' : V43_COLORS.fog, fogNear, fogFar]} />

        {/* Pencahayaan 3 arah lembut + bayangan */}
        <hemisphereLight args={['#F8FAFC', '#64748B', 0.96]} />
        <directionalLight
          position={[-7, 14, 11]}
          intensity={1.85}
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
        {inCTA && <directionalLight position={[3, 5, 6]} intensity={1.25} color="#FDE68A" />}

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

        {inCTA ? (
          <ProductTurntable43 frame={frame} />
        ) : inS2 ? (
          <Compare43 frame={frame} topProgress={topProgress} botProgress={botProgress} />
        ) : (
          <World43 frame={frame} />
        )}
      </ThreeCanvas>

      {/* Header editorial */}
      <Video43HeaderOverlay fadeOutAt={V43_CUES.CTA_START} />

      {/* Scene 1 — Hook */}
      {inS1 && frame >= V43_CUES.S1_CALLOUT && (
        <LeaderCallout
          fromX={s1Anchor.x}
          fromY={s1Anchor.y}
          boxX={safeBox(s1Anchor, 480, 158).x}
          boxY={safeBox(s1Anchor, 480, 158).y}
          width={480}
          tone="danger"
          title="TEMBOK GOMPAL!"
          subtitle="Paku polos gagal mencengkeram Hebel"
          startFrame={V43_CUES.S1_CALLOUT}
        />
      )}

      {/* Scene 2 — Split-screen */}
      {inS2 && (
        <>
          <SplitScreenBadges
            topTitle="PAKU POLOS"
            topStatus="MUDAH COPOT!"
            bottomTitle="FISCHER + SEKRUP"
            bottomStatus="MEKAR MENGUNCI KUAT"
            startFrame={V43_SCENES.S2_COMPARE.start}
            endFrame={V43_SCENES.S2_COMPARE.end}
          />
          <PunchPill
            x={540}
            y={1245}
            label="4 LANGKAH SOLUSI"
            tone="amber"
            startFrame={V43_CUES.S2_SOLUSI}
            endFrame={V43_SCENES.S2_COMPARE.end}
          />
        </>
      )}

      {/* Stepper 4 tahap anti-terpotong (Scene 3–6) */}
      <Stepper4Overlay activeStep={activeStep} />

      {/* Scene 3 — pori mikro Hebel */}
      {inS3 && (
        <DataCard
          x={80}
          y={1080}
          title="BATA RINGAN (AAC / HEBEL)"
          value="Ringan & kedap panas"
          unit="Penuh pori udara"
          tone="amber"
          startFrame={V43_CUES.S3_CARD}
        />
      )}

      {/* Scene 4 — paku polos lepas */}
      {inS4 && (
        <PunchPill
          x={540}
          y={1210}
          label="NOL CENGKERAMAN!"
          tone="danger"
          startFrame={V43_CUES.S4_PILL}
          endFrame={V43_SCENES.S4_LONGGAR.end}
        />
      )}

      {/* Scene 5 — selongsong Fischer */}
      {inS5 && frame >= V43_CUES.S5_CALLOUT && (
        <LeaderCallout
          fromX={s5Anchor.x}
          fromY={s5Anchor.y}
          boxX={safeBox(s5Anchor, 500, 180).x}
          boxY={safeBox(s5Anchor, 500, 180).y}
          width={500}
          tone="amber"
          title="SELONGSONG FISCHER"
          subtitle="Sirip bergerigi cegah ikut berputar"
          startFrame={V43_CUES.S5_CALLOUT}
        />
      )}

      {/* Scene 6 — terkunci 4 sisi */}
      {inS6 && (
        <PunchPill
          x={540}
          y={1210}
          label="TERKUNCI 4 SISI!"
          tone="ok"
          startFrame={V43_CUES.S6_PILL}
          endFrame={V43_SCENES.S6_KUNCI.end}
        />
      )}

      {/* Karaoke subtitle — wajib sembunyi penuh saat End CTA muncul */}
      <KaraokeSubtitle subtitles={SUBTITLES} hideAfterFrame={V43_CUES.CTA_START} />

      {/* Scene 7B — Affiliate Product Showcase */}
      {inCTA && <EndAffiliateCTAOverlay startFrame={V43_CUES.CTA_START} />}
    </AbsoluteFill>
  );
};

export const VIDEO43_FPS_EXPORT = FPS;
