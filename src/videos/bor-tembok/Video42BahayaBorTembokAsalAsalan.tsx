import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_42.subtitles';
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
  Video42HeaderOverlay,
} from './OverlayUI';
import { V42_COLORS } from './textures';
import { V42_CUES, V42_SCENES, V42_STEP_AT, V42_STEP_END, WALL_WORLD } from './timeline';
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

const safeBox = (anchor: { x: number; y: number }, width = 460, yOffset = 140) => ({
  x: Math.max(70, Math.min(1010 - width, anchor.x - width * 0.5)),
  y: Math.max(410, Math.min(1150, anchor.y + yOffset)),
});

export const Video42BahayaBorTembokAsalAsalan: React.FC = () => {
  const frame = useCurrentFrame();

  const inS1 = frame < V42_SCENES.S1_HOOK.end;
  const inS2 = frame >= V42_SCENES.S2_COMPARE.start && frame < V42_SCENES.S2_COMPARE.end;
  const inS3 = frame >= V42_SCENES.S3_KABEL_AC.start && frame < V42_SCENES.S3_KABEL_AC.end;
  const inS4 = frame >= V42_SCENES.S4_PIPA_AIR.start && frame < V42_SCENES.S4_PIPA_AIR.end;
  const inS5 = frame >= V42_SCENES.S5_BESI_KOLOM.start && frame < V42_SCENES.S5_BESI_KOLOM.end;
  const inS6 = frame >= V42_SCENES.S6_SCANNER.start && frame < V42_SCENES.S6_SCANNER.end;
  const inS7 = frame >= V42_SCENES.S7_RESULT.start;
  const inMainWorld = !inS2;

  /* ----------------------------- Kamera ----------------------------- */
  let camPos: Vec3 = [3.4, 1.45, 9.8];
  let lookAt: Vec3 = [0.1, 0.25, -0.1];
  let fov = FOV;

  if (inS1) {
    const t = ease(frame, V42_CUES.S1_XRAY_SWEEP - 20, V42_SCENES.S1_HOOK.end - 18);
    camPos = [lerp(3.6, 0.8, t), lerp(1.5, 1.35, t), lerp(9.9, 8.8, t)];
    lookAt = [lerp(0.1, -0.1, t), lerp(0.25, 0.45, t), -0.1];
  } else if (inS2) {
    camPos = [0, 0.0, 13.6];
    lookAt = [0, 0.0, -0.4];
    fov = 50;
  } else if (inS3) {
    // Fokus jalur vertikal kabel AC 220V tepat di atas stop kontak (X = -1.85)
    const t = ease(frame, V42_SCENES.S3_KABEL_AC.start, V42_SCENES.S3_KABEL_AC.end);
    camPos = [lerp(-3.5, -2.55, t), lerp(1.45, 1.55, t), lerp(6.2, 5.2, t)];
    lookAt = [WALL_WORLD.CABLE_X, lerp(1.2, 1.45, t), 0.1];
  } else if (inS4) {
    // Fokus area dekat keramik & pipa air tanam bertekanan (X = +0.75 .. +2.1)
    const t = ease(frame, V42_SCENES.S4_PIPA_AIR.start, V42_SCENES.S4_PIPA_AIR.end);
    camPos = [lerp(2.0, 1.25, t), lerp(1.55, 1.38, t), lerp(6.0, 5.05, t)];
    lookAt = [lerp(1.3, 1.05, t), lerp(1.2, 1.32, t), 0.1];
  } else if (inS5) {
    // Fokus kolom praktis kanan berisi 4 besi tulangan + tarik mundur melihat garis ukur 3 meter
    const t = ease(frame, V42_SCENES.S5_BESI_KOLOM.start + 20, V42_SCENES.S5_BESI_KOLOM.end - 16);
    camPos = [lerp(4.4, 1.6, t), lerp(1.6, 1.55, t), lerp(6.4, 7.9, t)];
    lookAt = [lerp(2.5, 0.6, t), lerp(1.4, 1.45, t), 0.0];
  } else if (inS6) {
    // Mengikuti Wall Scanner 5-in-1 meluncur dari kabel AC (-1.85) ke zona aman (-0.60)
    const t = ease(frame, V42_CUES.S6_SCAN_RED + 15, V42_SCENES.S6_SCANNER.end - 22);
    camPos = [lerp(-1.6, -0.55, t), 1.72, lerp(5.2, 4.7, t)];
    lookAt = [lerp(-1.5, WALL_WORLD.SAFE_X, t), 1.62, 0.2];
  } else if (inS7) {
    // Pull-back wide cutaway memperlihatkan rak dinding terpasang rapi di zona aman
    const t = ease(frame, V42_SCENES.S7_RESULT.start, V42_CUES.CTA_START - 14);
    camPos = [lerp(-0.4, 2.5, t), lerp(1.55, 1.38, t), lerp(6.1, 10.2, t)];
    lookAt = [lerp(-0.45, 0.0, t), lerp(1.35, 0.22, t), -0.1];
  }

  /* --------------------------- State scene -------------------------- */
  const xrayMix = inS1
    ? ease(frame, V42_CUES.S1_XRAY_SWEEP, V42_CUES.S1_XRAY_SWEEP + 52)
    : inS3 || inS4 || inS5 || inS6
    ? 1
    : inS7
    ? 0.52
    : 0;

  const xraySweepProgress =
    inS1 && frame >= V42_CUES.S1_XRAY_SWEEP - 6 && frame <= V42_CUES.S1_XRAY_SWEEP + 58
      ? ease(frame, V42_CUES.S1_XRAY_SWEEP - 6, V42_CUES.S1_XRAY_SWEEP + 58)
      : null;

  const cableHighlight = inS3 ? ease(frame, V42_CUES.S3_PULSE_START, V42_CUES.S3_PULSE_START + 22) : 0;
  const pipeHighlight = inS4 ? ease(frame, V42_CUES.S4_FLOW_START, V42_CUES.S4_FLOW_START + 22) : 0;
  const columnHighlight = inS5 ? ease(frame, V42_CUES.S5_RULER_ANIM - 18, V42_CUES.S5_RULER_ANIM + 28) : 0;

  const scannerProgress = inS6
    ? ease(frame, V42_CUES.S6_SCAN_RED, V42_SCENES.S6_SCANNER.end - 26)
    : 0;
  const showScanner = inS6;

  // Mesin bor di Scene 1 / 3 / 4 / 5
  let drillState: { visible: boolean; position: Vec3; spark: number; waterSpray: number } = {
    visible: false,
    position: [0, 0, 2],
    spark: 0,
    waterSpray: 0,
  };

  if (inS1) {
    const approach = ease(frame, V42_CUES.S1_DRILL_APPROACH, V42_CUES.S1_XRAY_SWEEP - 6);
    const fadeBack = frame >= V42_CUES.S1_XRAY_SWEEP ? 1 - ease(frame, V42_CUES.S1_XRAY_SWEEP, V42_CUES.S1_XRAY_SWEEP + 28) : 1;
    drillState = {
      visible: fadeBack > 0.05,
      position: [-0.85, 1.75, lerp(1.45, 0.44, approach) + (1 - fadeBack) * 1.1],
      spark: 0,
      waterSpray: 0,
    };
  } else if (inS3) {
    const warn = ease(frame, V42_CUES.S3_DANGER_DRILL - 10, V42_CUES.S3_DANGER_DRILL + 22);
    drillState = {
      visible: true,
      position: [WALL_WORLD.CABLE_X + 0.05, 1.98, lerp(1.15, 0.41, warn)],
      spark: warn * 0.72,
      waterSpray: 0,
    };
  } else if (inS4) {
    const warn = ease(frame, V42_CUES.S4_DRILL_WARN - 12, V42_CUES.S4_DRILL_WARN + 20);
    drillState = {
      visible: true,
      position: [WALL_WORLD.PIPE_X, 1.72, lerp(1.12, 0.4, warn)],
      spark: 0,
      waterSpray: warn * 0.35,
    };
  } else if (inS5) {
    const hit = ease(frame, V42_CUES.S5_REBAR_HIGHLIGHT, V42_CUES.S5_REBAR_HIGHLIGHT + 26);
    drillState = {
      visible: true,
      position: [WALL_WORLD.COL_RIGHT_X - 0.14, 1.66, lerp(1.1, 0.38, hit)],
      spark: hit * 0.9,
      waterSpray: 0,
    };
  }

  // Scene 2 Split-Screen
  const topProgress = inS2 ? ease(frame, V42_CUES.S2_TOP_DRILL_HIT - 20, V42_CUES.S2_TOP_DRILL_HIT + 55) : 0;
  const botProgress = inS2 ? ease(frame, V42_CUES.S2_BOT_SCAN - 15, V42_CUES.S2_BOT_SCAN + 75) : 0;

  // Scene 7
  const shelfMount = inS7 ? ease(frame, V42_CUES.S7_SHELF_MOUNT - 14, V42_CUES.S7_SHELF_MOUNT + 24) : 0;
  const ctaMix = frame >= V42_CUES.CTA_START ? ease(frame, V42_CUES.CTA_START, V42_CUES.CTA_START + 16) : 0;

  /* ------------------------------ HUD ------------------------------- */
  const activeStep =
    frame >= V42_STEP_AT[4] && frame < V42_STEP_END
      ? 4
      : frame >= V42_STEP_AT[3] && frame < V42_STEP_END
      ? 3
      : frame >= V42_STEP_AT[2] && frame < V42_STEP_END
      ? 2
      : frame >= V42_STEP_AT[1] && frame < V42_STEP_END
      ? 1
      : 0;

  const s1Anchor = projectToScreen([-0.3, 1.55, 0.34], camPos, lookAt, fov);
  const s4Anchor = projectToScreen([WALL_WORLD.PIPE_X, 1.58, 0.25], camPos, lookAt, fov);
  const s5Anchor = projectToScreen([0.4, 2.78, 0.44], camPos, lookAt, fov);
  const currentScannerX =
    scannerProgress < 0.42
      ? lerp(-2.25, -1.78, scannerProgress / 0.42)
      : lerp(-1.78, WALL_WORLD.SAFE_X, Math.min(1, (scannerProgress - 0.42) / 0.38));
  const s6Anchor = projectToScreen([currentScannerX, 2.08, 0.45], camPos, lookAt, fov);

  return (
    <AbsoluteFill style={{ backgroundColor: V42_COLORS.skyMid }}>
      <Audio src={staticFile(AUDIO_SRC)} />

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [3.4, 1.45, 9.8], fov: FOV, near: 0.1, far: 300 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[V42_COLORS.skyMid]} />
        <fog attach="fog" args={[V42_COLORS.fog, 34, 96]} />

        {/* Pencahayaan 3-arah lembut + bayangan */}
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

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

        {inMainWorld ? (
          <World3D
            frame={frame}
            xrayMix={xrayMix}
            xraySweepProgress={xraySweepProgress}
            cableHighlight={cableHighlight}
            pipeHighlight={pipeHighlight}
            columnHighlight={columnHighlight}
            scannerProgress={scannerProgress}
            showScanner={showScanner}
            drillState={drillState}
            shelfMount={shelfMount}
            ctaMix={ctaMix}
            camPos={camPos}
            lookAt={lookAt}
          />
        ) : (
          <Compare3D frame={frame} topProgress={topProgress} botProgress={botProgress} />
        )}
      </ThreeCanvas>

      {/* Header Editorial (fade out mulus saat CTA Turntable muncul) */}
      <Video42HeaderOverlay fadeOutAt={V42_CUES.CTA_START} />

      {/* Scene 1 — Hook Dinding Polos Berubah X-Ray */}
      {inS1 && (
        <>
          <SceneTagPill
            x={540}
            y={316}
            label="DINDING POLOS VS ISI TERSEMBUNYI"
            tone="amber"
            startFrame={14}
            endFrame={V42_SCENES.S1_HOOK.end}
          />
          {frame >= V42_CUES.S1_CALLOUT && (
            <LeaderCallout
              fromX={s1Anchor.x}
              fromY={s1Anchor.y}
              boxX={safeBox(s1Anchor, 480, 155).x}
              boxY={safeBox(s1Anchor, 480, 155).y}
              width={480}
              title="ZONA TERSEMBUNYI"
              subtitle="3 jalur vital di balik plester"
              startFrame={V42_CUES.S1_CALLOUT}
            />
          )}
        </>
      )}

      {/* Scene 2 — Split-Screen: TEBAK-TEBAKAN vs PINDAI DULU */}
      {inS2 && (
        <>
          <SplitScreenBadges
            topTitle="TEBAK-TEBAKAN"
            topStatus="BOCOR & KORSLET!"
            bottomTitle="PINDAI DULU"
            bottomStatus="TITIK AMAN TERBACA"
            startFrame={V42_SCENES.S2_COMPARE.start}
            endFrame={V42_SCENES.S2_COMPARE.end}
          />
          <PunchPill
            x={540}
            y={1245}
            label="4 LANGKAH AMAN"
            tone="amber"
            startFrame={V42_CUES.S2_FOUR_STEPS}
            endFrame={V42_SCENES.S2_COMPARE.end}
          />
        </>
      )}

      {/* Stepper 4 Tahap Anti-Terpotong (Scene 3–6) */}
      <Stepper4Overlay activeStep={activeStep} />

      {/* Scene 3 — Langkah 1/4: Jalur Kabel Listrik 220V */}
      {inS3 && (
        <DataCard
          x={80}
          y={1115}
          title="ZONA KABEL AC 220V"
          value="JALUR TEGANGAN TINGGI"
          unit="Selalu lurus vertikal dari stop kontak"
          tone="danger"
          showWarningIcon
          startFrame={V42_CUES.S3_DATACARD}
        />
      )}

      {/* Scene 4 — Langkah 2/4: Jalur Pipa Air Bertekanan */}
      {inS4 && frame >= V42_CUES.S4_CALLOUT && (
        <LeaderCallout
          fromX={s4Anchor.x}
          fromY={s4Anchor.y}
          boxX={safeBox(s4Anchor, 480, 175).x}
          boxY={safeBox(s4Anchor, 480, 175).y}
          width={480}
          tone="danger"
          title="PIPA AIR TANAM"
          subtitle="Sekali bocor wajib bobok tembok"
          startFrame={V42_CUES.S4_CALLOUT}
        />
      )}

      {/* Scene 5 — Langkah 3/4: Kolom Praktis & Besi Tulangan */}
      {inS5 && (
        <>
          {frame >= V42_CUES.S5_CALLOUT && (
            <LeaderCallout
              fromX={s5Anchor.x}
              fromY={s5Anchor.y}
              boxX={safeBox(s5Anchor, 480, 145).x}
              boxY={Math.min(920, safeBox(s5Anchor, 480, 145).y)}
              width={480}
              tone="amber"
              title="JARAK KOLOM ±3 METER"
              subtitle="Rangka 4 besi baja tulangan + begel"
              startFrame={V42_CUES.S5_CALLOUT}
            />
          )}
          <PunchPill
            x={540}
            y={1210}
            label="KOLOM BETON BERTULANG!"
            tone="danger"
            startFrame={V42_CUES.S5_PUNCH}
            endFrame={V42_SCENES.S5_BESI_KOLOM.end}
          />
        </>
      )}

      {/* Scene 6 — Langkah 4/4: Pemindaian Presisi Wall Scanner 5-in-1 */}
      {inS6 && frame >= V42_CUES.S6_CALLOUT && (
        <LeaderCallout
          fromX={s6Anchor.x}
          fromY={s6Anchor.y}
          boxX={safeBox(s6Anchor, 510, 185).x}
          boxY={safeBox(s6Anchor, 510, 185).y}
          width={510}
          tone={scannerProgress >= 0.56 ? 'ok' : 'amber'}
          title="WALL SCANNER 5-IN-1"
          subtitle="Deteksi logam 60 mm · Kabel AC 51 mm"
          startFrame={V42_CUES.S6_CALLOUT}
        />
      )}

      {/* Scene 7A — Hasil Akhir */}
      {inS7 && frame < V42_CUES.CTA_START && (
        <SceneTagPill
          x={540}
          y={316}
          label="TITIK BOR 100% AMAN · BEBAS KORSLET & BOCOR"
          tone="ok"
          startFrame={V42_CUES.S7_SAFE_PILL}
          endFrame={V42_CUES.CTA_START}
        />
      )}

      {/* Karaoke Subtitle (WAJIB sembunyi penuh saat End Affiliate CTA muncul) */}
      <KaraokeSubtitle subtitles={SUBTITLES} hideAfterFrame={V42_CUES.CTA_START} />

      {/* Scene 7B — Affiliate Product Showcase CTA Screen (tanpa panah keranjang kiri bawah) */}
      {frame >= V42_CUES.CTA_START && <EndAffiliateCTAOverlay startFrame={V42_CUES.CTA_START} />}
    </AbsoluteFill>
  );
};

export const VIDEO42_FPS_EXPORT = FPS;
