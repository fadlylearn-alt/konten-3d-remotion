import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_41.subtitles';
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
  Video41HeaderOverlay,
} from './OverlayUI';
import { V41_COLORS } from './textures';
import { V41_CUES, V41_SCENES, V41_STEP_AT, V41_STEP_END } from './timeline';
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

export const Video41RetakRambutVsRetakStruktur: React.FC = () => {
  const frame = useCurrentFrame();

  const inS1 = frame < V41_SCENES.S1_HOOK.end;
  const inS2 = frame >= V41_SCENES.S2_COMPARE.start && frame < V41_SCENES.S2_COMPARE.end;
  const inS3 = frame >= V41_SCENES.S3_RETAK_TIPIS.start && frame < V41_SCENES.S3_RETAK_TIPIS.end;
  const inS4 = frame >= V41_SCENES.S4_BAHAYA.start && frame < V41_SCENES.S4_BAHAYA.end;
  const inS5 = frame >= V41_SCENES.S5_CEK_LEBAR.start && frame < V41_SCENES.S5_CEK_LEBAR.end;
  const inS6 = frame >= V41_SCENES.S6_TAMBAL.start && frame < V41_SCENES.S6_TAMBAL.end;
  const inS7 = frame >= V41_SCENES.S7_RESULT.start;
  const inMainWorld = !inS2;

  /* ----------------------------- Kamera ----------------------------- */
  let camPos: Vec3 = [3.6, 1.4, 9.8];
  let lookAt: Vec3 = [0.0, 0.25, -0.15];
  let fov = FOV;

  if (inS1) {
    const t = ease(frame, V41_CUES.S1_CRACKS_APPEAR, V41_SCENES.S1_HOOK.end - 18);
    camPos = [lerp(4.4, 2.2, t), lerp(1.9, 1.35, t), lerp(10.6, 8.6, t)];
    lookAt = [lerp(0.1, -0.15, t), lerp(0.5, 0.55, t), -0.15];
  } else if (inS2) {
    camPos = [0, 0.0, 13.6];
    lookAt = [0, 0.0, -0.4];
    fov = 50;
  } else if (inS3) {
    // Side cutaway menyorot lapisan cat/plester dangkal di sisi kiri sementara bata utuh
    const t = ease(frame, V41_SCENES.S3_RETAK_TIPIS.start, V41_SCENES.S3_RETAK_TIPIS.end);
    camPos = [lerp(-4.6, -5.2, t), lerp(1.75, 1.5, t), lerp(5.4, 4.4, t)];
    lookAt = [lerp(-1.95, -2.15, t), lerp(1.25, 1.15, t), 0.05];
  } else if (inS4) {
    // Menyorot retak diagonal 45° dari depan lalu orbit memutar sisi kanan untuk melihat retakan tembus ke sisi belakang tembok
    const t = ease(frame, V41_SCENES.S4_BAHAYA.start + 35, V41_SCENES.S4_BAHAYA.end - 18);
    const orbitAngle = lerp(0.18, Math.PI * 0.78, t);
    const radius = lerp(7.1, 6.2, t);
    camPos = [1.2 + Math.sin(orbitAngle) * radius, lerp(1.55, 1.45, t), -0.15 + Math.cos(orbitAngle) * radius];
    lookAt = [1.25, lerp(0.95, 1.15, t), -0.18];
  } else if (inS5) {
    // Peringatan pada retak struktur: fokus depan-kanan melihat tambalan tipis retak kembali
    const t = ease(frame, V41_SCENES.S5_CEK_LEBAR.start, V41_SCENES.S5_CEK_LEBAR.end);
    camPos = [lerp(1.8, 1.4, t), lerp(1.35, 1.15, t), lerp(6.6, 5.8, t)];
    lookAt = [1.2, 0.95, -0.1];
  } else if (inS6) {
    // Close-up perbaikan retak rambut dengan Tube Krim Dempul + Kapi Perata
    const t = ease(frame, V41_SCENES.S6_TAMBAL.start, V41_SCENES.S6_TAMBAL.end);
    camPos = [lerp(-2.5, -1.65, t), lerp(1.75, 1.45, t), lerp(5.4, 4.5, t)];
    lookAt = [-1.85, 1.25, 0.15];
  } else if (inS7) {
    // Pull-back wide cutaway dinding bersih + hujan memantul (lalu CTA turntable)
    const t = ease(frame, V41_SCENES.S7_RESULT.start, V41_CUES.CTA_START - 12);
    camPos = [lerp(-1.2, 2.8, t), lerp(1.5, 1.35, t), lerp(7.2, 10.6, t)];
    lookAt = [lerp(-1.1, -0.1, t), lerp(1.0, 0.15, t), -0.15];
  }

  /* --------------------------- State scene -------------------------- */
  const hairlineCrack = inS1
    ? ease(frame, V41_CUES.S1_CRACKS_APPEAR - 10, V41_CUES.S1_CRACKS_APPEAR + 24)
    : inS3 || inS6
    ? 1
    : 0;

  const structCrack = inS1
    ? ease(frame, V41_CUES.S1_CRACKS_APPEAR - 6, V41_CUES.S1_CRACKS_APPEAR + 28)
    : inS4 || inS5
    ? 1
    : 0;

  const evapIntensity = inS3 ? ease(frame, V41_CUES.S3_EVAP - 12, V41_CUES.S3_EVAP + 22) : 0;

  const settlement = inS4
    ? ease(frame, V41_CUES.S4_SETTLE - 14, V41_CUES.S4_SETTLE + 28)
    : inS5
    ? 1 + ease(frame, V41_CUES.S5_RESPLIT - 10, V41_CUES.S5_RESPLIT + 18, 0, 0.25)
    : 0;

  const angleArc = inS4 ? ease(frame, V41_CUES.S4_ANGLE_ARC - 12, V41_CUES.S4_ANGLE_ARC + 24) : 0;

  const falsePatch = inS5 ? ease(frame, V41_CUES.S5_FALSE_PATCH - 10, V41_CUES.S5_FALSE_PATCH + 28) : 0;
  const resplit = inS5 ? ease(frame, V41_CUES.S5_RESPLIT - 8, V41_CUES.S5_RESPLIT + 32) : 0;

  const dustClean = inS6 ? ease(frame, V41_CUES.S6_DUST_CLEAN, V41_CUES.S6_TUBE_APPLY - 4) : 0;
  const tubeApply = inS6
    ? ease(frame, V41_CUES.S6_TUBE_APPLY, V41_CUES.S6_KAPI_SMOOTH - 6)
    : inS7
    ? 1
    : 0;
  const kapiSmooth = inS6
    ? ease(frame, V41_CUES.S6_KAPI_SMOOTH, V41_SCENES.S6_TAMBAL.end - 10)
    : inS7
    ? 1
    : 0;

  // Scene 2
  const topProgress = inS2 ? ease(frame, V41_CUES.S2_TOP_SAFE - 20, V41_CUES.S2_TOP_SAFE + 24) : 0;
  const botProgress = inS2 ? ease(frame, V41_CUES.S2_BOT_DANGER - 25, V41_CUES.S2_BOT_DANGER + 25) : 0;

  // Scene 7
  const rainIntensity = inS7
    ? ease(frame, V41_CUES.S7_RAIN_START, V41_CUES.S7_RAIN_START + 18) *
      (1 - ease(frame, V41_CUES.CTA_START - 14, V41_CUES.CTA_START))
    : 0;
  const ctaMix = frame >= V41_CUES.CTA_START ? ease(frame, V41_CUES.CTA_START, V41_CUES.CTA_START + 16) : 0;

  /* ------------------------------ HUD ------------------------------- */
  const activeStep =
    frame >= V41_STEP_AT[4] && frame < V41_STEP_END
      ? 4
      : frame >= V41_STEP_AT[3] && frame < V41_STEP_END
      ? 3
      : frame >= V41_STEP_AT[2] && frame < V41_STEP_END
      ? 2
      : frame >= V41_STEP_AT[1] && frame < V41_STEP_END
      ? 1
      : 0;

  const s1Anchor = projectToScreen([-0.2, 1.55, 0.3], camPos, lookAt, fov);
  const s4Anchor = projectToScreen([1.25, 1.45, 0.3], camPos, lookAt, fov);
  const s6Anchor = projectToScreen([-1.86, 1.65, 0.34], camPos, lookAt, fov);

  return (
    <AbsoluteFill style={{ backgroundColor: V41_COLORS.skyMid }}>
      <Audio src={staticFile(AUDIO_SRC)} />

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [3.6, 1.4, 9.8], fov: FOV, near: 0.1, far: 300 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[V41_COLORS.skyMid]} />
        <fog attach="fog" args={[V41_COLORS.fog, 32, 95]} />

        {/* Pencahayaan 3-arah + bayangan lembut */}
        <hemisphereLight args={['#F1F5F9', '#64748B', 0.98]} />
        <directionalLight
          position={[-7, 14, 11]}
          intensity={1.9}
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
            hairlineCrack={hairlineCrack}
            structCrack={structCrack}
            evapIntensity={evapIntensity}
            settlement={settlement}
            angleArc={angleArc}
            falsePatch={falsePatch}
            resplit={resplit}
            dustClean={dustClean}
            tubeApply={tubeApply}
            kapiSmooth={kapiSmooth}
            rainIntensity={rainIntensity}
            ctaMix={ctaMix}
            camPos={camPos}
            lookAt={lookAt}
          />
        ) : (
          <Compare3D frame={frame} topProgress={topProgress} botProgress={botProgress} />
        )}
      </ThreeCanvas>

      {/* Header Editorial (fade out mulus saat CTA Turntable muncul) */}
      <Video41HeaderOverlay fadeOutAt={V41_CUES.CTA_START} />

      {/* Scene 1 — Hook Dinding Retak */}
      {inS1 && (
        <>
          <SceneTagPill
            x={540}
            y={316}
            label="RETAK HALUS VS RETAK DIAGONAL"
            tone="amber"
            startFrame={14}
            endFrame={V41_SCENES.S1_HOOK.end}
          />
          {frame >= V41_CUES.S1_CALLOUT && (
            <LeaderCallout
              fromX={s1Anchor.x}
              fromY={s1Anchor.y}
              boxX={safeBox(s1Anchor, 480, 150).x}
              boxY={safeBox(s1Anchor, 480, 150).y}
              width={480}
              title="CEK JENIS RETAK!"
              subtitle="Beda penyebab, beda penanganan"
              startFrame={V41_CUES.S1_CALLOUT}
            />
          )}
        </>
      )}

      {/* Scene 2 — Split-Screen: RETAK RAMBUT vs RETAK STRUKTUR */}
      {inS2 && (
        <>
          <SplitScreenBadges
            topTitle="RETAK RAMBUT"
            topStatus="AMAN DITAMBAL"
            bottomTitle="RETAK STRUKTUR"
            bottomStatus="BAHAYA STRUKTUR!"
            startFrame={V41_SCENES.S2_COMPARE.start}
            endFrame={V41_SCENES.S2_COMPARE.end}
          />
          <PunchPill
            x={540}
            y={1245}
            label="4 LANGKAH TEKNIK SIPIL"
            tone="amber"
            startFrame={V41_CUES.S2_FOUR_STEPS}
            endFrame={V41_SCENES.S2_COMPARE.end}
          />
        </>
      )}

      {/* Stepper 4 Tahap Anti-Terpotong (Scene 3–6) */}
      <Stepper4Overlay activeStep={activeStep} />

      {/* Scene 3 — Langkah 1/4: Retak Rambut Plesteran (< 1 mm) */}
      {inS3 && (
        <DataCard
          x={80}
          y={1120}
          title="RETAK NON-STRUKTUR"
          value="LEBAR < 1 MM"
          unit="Hanya di plester · Bata di belakang utuh"
          tone="ok"
          startFrame={V41_CUES.S3_DATACARD}
        />
      )}

      {/* Scene 4 — Langkah 2/4: Retak Diagonal 45° (> 2 mm) */}
      {inS4 && frame >= V41_CUES.S4_CALLOUT && (
        <LeaderCallout
          fromX={s4Anchor.x}
          fromY={s4Anchor.y}
          boxX={safeBox(s4Anchor, 480, 175).x}
          boxY={safeBox(s4Anchor, 480, 175).y}
          width={480}
          tone="danger"
          title="RETAK STRUKTUR (45°)"
          subtitle="Lebar > 2 mm · Tembus dua sisi"
          startFrame={V41_CUES.S4_CALLOUT}
        />
      )}

      {/* Scene 5 — Langkah 3/4: Peringatan Jangan Asal Tutup Retak Struktur */}
      {inS5 && (
        <DataCard
          x={80}
          y={1115}
          title="PERINGATAN TEKNIK"
          value="WAJIB PERBAIKI PONDASI"
          unit="Bukan sekadar kosmetik cat"
          tone="danger"
          showWarningIcon
          startFrame={V41_CUES.S5_DATACARD}
        />
      )}

      {/* Scene 6 — Langkah 4/4: Tambal Retak Rambut dengan Krim Dempul Instan */}
      {inS6 && frame >= V41_CUES.S6_CALLOUT && (
        <LeaderCallout
          fromX={s6Anchor.x}
          fromY={s6Anchor.y}
          boxX={safeBox(s6Anchor, 500, 185).x}
          boxY={safeBox(s6Anchor, 500, 185).y}
          width={500}
          tone="ok"
          title="KRIM DEMPUL INSTAN"
          subtitle="Tutup celah · Anti-rembes · Cepat kering"
          startFrame={V41_CUES.S6_CALLOUT}
        />
      )}

      {/* Scene 7A — Hasil Akhir */}
      {inS7 && frame < V41_CUES.CTA_START && (
        <SceneTagPill
          x={540}
          y={316}
          label="RETAK TERTUTUP RAPI · AIR HUJAN TIDAK MEREMBES"
          tone="ok"
          startFrame={V41_CUES.S7_CLEAN_PILL}
          endFrame={V41_CUES.CTA_START}
        />
      )}

      {/* Karaoke Subtitle (WAJIB sembunyi penuh saat End Affiliate CTA muncul) */}
      <KaraokeSubtitle subtitles={SUBTITLES} hideAfterFrame={V41_CUES.CTA_START} />

      {/* Scene 7B — Affiliate Product Showcase CTA Screen (tanpa panah keranjang kiri bawah) */}
      {frame >= V41_CUES.CTA_START && <EndAffiliateCTAOverlay startFrame={V41_CUES.CTA_START} />}
    </AbsoluteFill>
  );
};

export const VIDEO41_FPS_EXPORT = FPS;
