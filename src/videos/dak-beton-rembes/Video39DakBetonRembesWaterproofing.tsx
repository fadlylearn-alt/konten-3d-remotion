import React, { useLayoutEffect, useMemo } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_39.subtitles';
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
  Video39HeaderOverlay,
} from './OverlayUI';
import { V39_COLORS } from './textures';
import { ROOF_WORLD, V39_CUES, V39_SCENES, V39_STEP_AT, V39_STEP_END } from './timeline';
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

/** Proyeksi titik dunia -> piksel kanvas 1080x1920 untuk anchor LeaderCallout. */
function projectToScreen(point: Vec3, camPos: Vec3, lookAt: Vec3, fov: number): { x: number; y: number } {
  const cam = new THREE.PerspectiveCamera(fov, 1080 / 1920, 0.1, 400);
  cam.position.set(camPos[0], camPos[1], camPos[2]);
  cam.lookAt(lookAt[0], lookAt[1], lookAt[2]);
  cam.updateMatrixWorld(true);
  cam.updateProjectionMatrix();
  const v = new THREE.Vector3(point[0], point[1], point[2]).project(cam);
  return { x: (v.x * 0.5 + 0.5) * 1080, y: (-v.y * 0.5 + 0.5) * 1920 };
}

const safeBox = (anchor: { x: number; y: number }, width = 440) => ({
  x: Math.max(70, Math.min(1010 - width, anchor.x - width * 0.5)),
  y: Math.max(410, Math.min(1150, anchor.y + 125)),
});

export const Video39DakBetonRembesWaterproofing: React.FC = () => {
  const frame = useCurrentFrame();

  const inS1 = frame < V39_SCENES.S1_HOOK.end;
  const inS2 = frame >= V39_SCENES.S2_COMPARE.start && frame < V39_SCENES.S2_COMPARE.end;
  const inS3 = frame >= V39_SCENES.S3_PORES.start && frame < V39_SCENES.S3_PORES.end;
  const inS4 = frame >= V39_SCENES.S4_CAPILLARY.start && frame < V39_SCENES.S4_CAPILLARY.end;
  const inS5 = frame >= V39_SCENES.S5_BLISTER.start && frame < V39_SCENES.S5_BLISTER.end;
  const inS6 = frame >= V39_SCENES.S6_MEMBRANE.start && frame < V39_SCENES.S6_MEMBRANE.end;
  const inS7 = frame >= V39_SCENES.S7_RESULT.start;
  const inMainWorld = !inS2;

  /* ----------------------------- Kamera ----------------------------- */
  let camPos: Vec3 = [4.0, 2.2, 11.2];
  let lookAt: Vec3 = [0, -0.5, -2.0];
  let fov = FOV;

  if (inS1) {
    const t = ease(frame, V39_CUES.S1_DIVE, V39_SCENES.S1_HOOK.end - 18);
    camPos = [lerp(4.4, 3.1, t), lerp(4.1, 1.35, t), lerp(11.4, 8.6, t)];
    lookAt = [lerp(0, -0.4, t), lerp(0.1, -0.35, t), lerp(-2.2, -1.6, t)];
  } else if (inS2) {
    camPos = [0, 0.3, 13.8];
    lookAt = [0, 0.1, -1.2];
    fov = 49;
  } else if (inS3) {
    const t = ease(frame, V39_SCENES.S3_PORES.start, V39_SCENES.S3_PORES.end);
    camPos = [lerp(2.9, 1.85, t), lerp(2.45, 2.05, t), lerp(6.3, 5.4, t)];
    lookAt = [lerp(-0.5, -0.3, t), 1.05, -1.1];
  } else if (inS4) {
    const t = ease(frame, V39_SCENES.S4_CAPILLARY.start, V39_SCENES.S4_CAPILLARY.end);
    camPos = [lerp(2.3, 1.45, t), lerp(2.75, 1.55, t), lerp(6.6, 6.25, t)];
    lookAt = [-0.4, lerp(1.2, 0.52, t), -1.15];
  } else if (inS5) {
    const t = ease(frame, V39_SCENES.S5_BLISTER.start, V39_SCENES.S5_BLISTER.end);
    camPos = [lerp(2.65, 1.85, t), lerp(0.5, 0.25, t), lerp(5.7, 4.95, t)];
    lookAt = [lerp(-0.7, -0.5, t), -0.1, -2.75];
  } else if (inS6) {
    const t = ease(frame, V39_SCENES.S6_MEMBRANE.start, V39_SCENES.S6_MEMBRANE.end);
    camPos = [lerp(3.2, 1.9, t), lerp(3.7, 3.2, t), lerp(7.8, 7.0, t)];
    lookAt = [lerp(-0.3, 0.2, t), 1.65, -2.0];
  } else if (inS7) {
    const t = ease(frame, V39_SCENES.S7_RESULT.start, V39_CUES.CTA_START);
    camPos = [lerp(2.8, 4.3, t), lerp(2.5, 2.2, t), lerp(8.4, 11.4, t)];
    lookAt = [0, lerp(0.2, -0.65, t), -2.2];
  }

  /* --------------------------- State scene -------------------------- */
  const rainIntensity = inS1
    ? 0.95
    : inS4
    ? ease(frame, V39_CUES.S4_RAIN_CRACK - 10, V39_CUES.S4_RAIN_CRACK + 14) * 0.95
    : inS6
    ? ease(frame, V39_CUES.S6_FLEX_TEST - 12, V39_CUES.S6_FLEX_TEST + 16) * 0.9
    : inS7
    ? 0.85 * (1 - ease(frame, V39_CUES.CTA_START - 10, V39_CUES.CTA_START + 12) * 0.5)
    : 0;

  const seepageProgress = inS1
    ? ease(frame, V39_CUES.S1_SEEP_DRIP - 25, V39_CUES.S1_SEEP_DRIP + 25)
    : 0;

  const dampStainOpacity = inS1
    ? ease(frame, V39_CUES.S1_SEEP_DRIP, V39_CUES.S1_SEEP_DRIP + 45) * 0.78
    : inS4
    ? ease(frame, V39_CUES.S4_CAPILLARY_FLOW + 25, V39_SCENES.S4_CAPILLARY.end) * 0.55
    : inS5
    ? 0.65
    : 0;

  // Scene 2
  const badSeep = inS2 ? ease(frame, V39_CUES.S2_BAD_SIDE + 20, V39_CUES.S2_BAD_PEEL + 16) : 0;
  const goodFocus = inS2 ? ease(frame, V39_CUES.S2_GOOD_SIDE, V39_CUES.S2_FOUR_STEPS) : 0;

  // Scene 3
  const xrayAmount = inS3 ? ease(frame, V39_CUES.S3_XRAY, V39_CUES.S3_XRAY + 24) : 0;
  const evaporateProgress = inS3 ? ease(frame, V39_CUES.S3_EVAPORATE, V39_CUES.S3_EVAPORATE + 26) : 0;
  const poreGlow = inS3 ? ease(frame, V39_CUES.S3_PORE_GLOW, V39_CUES.S3_PORE_GLOW + 26) : 0;

  // Scene 4
  const hairlineCrack = inS4
    ? ease(frame, V39_CUES.S4_RAIN_CRACK, V39_CUES.S4_RAIN_CRACK + 24)
    : inS5
    ? 0.8
    : inS6
    ? 1 - ease(frame, V39_CUES.S6_FIBER_LAY, V39_CUES.S6_FIBER_LAY + 20)
    : 0;
  const capillaryFlow = inS4 ? ease(frame, V39_CUES.S4_CAPILLARY_FLOW, V39_CUES.S4_CAPILLARY_FLOW + 28) : 0;

  // Scene 5
  const vaporPush = inS5 ? ease(frame, V39_CUES.S5_VAPOR_PUSH, V39_CUES.S5_VAPOR_PUSH + 24) : 0;
  const blisterProgress = inS5 ? ease(frame, V39_CUES.S5_BLISTER_PEEL, V39_CUES.S5_MOLD_RUST + 18) : 0;
  const moldRustProgress = inS5 ? ease(frame, V39_CUES.S5_MOLD_RUST - 14, V39_CUES.S5_PUNCH + 12) : 0;

  // Scene 6 & 7
  const primerProgress = inS6
    ? ease(frame, V39_CUES.S6_PRIMER_ROLL, V39_CUES.S6_FIBER_LAY - 6)
    : inS7
    ? 1
    : 0;
  const fiberProgress = inS6
    ? ease(frame, V39_CUES.S6_FIBER_LAY, V39_CUES.S6_MEMBRANE_COAT - 6)
    : inS7
    ? 1
    : 0;
  const membraneProgress = inS6
    ? ease(frame, V39_CUES.S6_MEMBRANE_COAT, V39_CUES.S6_FLEX_TEST - 8)
    : inS7
    ? 1
    : 0;
  const flexTest = inS6 ? ease(frame, V39_CUES.S6_FLEX_TEST, V39_SCENES.S6_MEMBRANE.end) : 0;

  // Scene 7
  const skyClear = inS7 ? ease(frame, V39_CUES.S7_SKY_CLEAR, V39_CUES.CTA_START - 12) : 0;
  const ctaMix = frame >= V39_CUES.CTA_START ? ease(frame, V39_CUES.CTA_START, V39_CUES.CTA_START + 16) : 0;

  // Warna background & fog ikut bertransisi dari mendung hujan -> cerah sejuk
  const bgHex = useMemo(() => {
    const cStorm = new THREE.Color(V39_COLORS.skyStormMid);
    const cClear = new THREE.Color(V39_COLORS.skyClear);
    return '#' + cStorm.lerp(cClear, skyClear).getHexString();
  }, [skyClear]);

  const fogHex = useMemo(() => {
    const cStorm = new THREE.Color(V39_COLORS.fogStorm);
    const cClear = new THREE.Color(V39_COLORS.fogClear);
    return '#' + cStorm.lerp(cClear, skyClear).getHexString();
  }, [skyClear]);

  /* ------------------------------ HUD ------------------------------- */
  const activeStep =
    frame >= V39_STEP_AT[4] && frame < V39_STEP_END
      ? 4
      : frame >= V39_STEP_AT[3] && frame < V39_STEP_END
      ? 3
      : frame >= V39_STEP_AT[2] && frame < V39_STEP_END
      ? 2
      : frame >= V39_STEP_AT[1] && frame < V39_STEP_END
      ? 1
      : 0;

  const s1Anchor = projectToScreen([-0.4, ROOF_WORLD.CEILING_Y + 0.15, -0.5], camPos, lookAt, fov);
  const s4Anchor = projectToScreen([-0.4, ROOF_WORLD.SLAB_BOTTOM_Y + 0.55, -0.4], camPos, lookAt, fov);
  const s6Anchor = projectToScreen([0.2, ROOF_WORLD.SCREED_TOP_Y + 0.18, -1.4], camPos, lookAt, fov);

  return (
    <AbsoluteFill style={{ backgroundColor: bgHex }}>
      <Audio src={staticFile(AUDIO_SRC)} />

      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [4.0, 2.2, 11.2], fov: FOV, near: 0.1, far: 300 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[bgHex]} />
        <fog attach="fog" args={[fogHex, 30, 82]} />

        {/* Pencahayaan 3-arah + bayangan lembut (menghangat cerah saat solusi bekerja) */}
        <hemisphereLight
          args={[skyClear > 0.4 ? '#F0F9FF' : '#CBD5E1', '#475569', 0.9 + skyClear * 0.25]}
        />
        <directionalLight
          position={[-8, 14, 11]}
          intensity={1.75 + skyClear * 0.45}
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
        <directionalLight position={[0, 10, -10]} intensity={0.55} color="#FFFBEB" />

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

        {inMainWorld ? (
          <World3D
            frame={frame}
            rainIntensity={rainIntensity}
            seepageProgress={seepageProgress}
            dampStainOpacity={dampStainOpacity}
            xrayAmount={xrayAmount}
            evaporateProgress={evaporateProgress}
            poreGlow={poreGlow}
            hairlineCrack={hairlineCrack}
            capillaryFlow={capillaryFlow}
            vaporPush={vaporPush}
            blisterProgress={blisterProgress}
            moldRustProgress={moldRustProgress}
            primerProgress={primerProgress}
            fiberProgress={fiberProgress}
            membraneProgress={membraneProgress}
            flexTest={flexTest}
            skyClear={skyClear}
            ctaMix={ctaMix}
            camPos={camPos}
            lookAt={lookAt}
          />
        ) : (
          <Compare3D frame={frame} badSeep={badSeep} goodFocus={goodFocus} />
        )}
      </ThreeCanvas>

      {/* Header Editorial (fade out mulus saat CTA Turntable muncul) */}
      <Video39HeaderOverlay fadeOutAt={V39_CUES.CTA_START} />

      {/* Scene 1 — Hook Hujan & Rembesan */}
      {inS1 && (
        <>
          <SceneTagPill
            x={540}
            y={316}
            label="DIPLESTER & DICAT · TETAP REMBES SAAT HUJAN"
            tone="danger"
            startFrame={14}
            endFrame={V39_SCENES.S1_HOOK.end}
          />
          {frame >= V39_CUES.S1_CALLOUT && (
            <LeaderCallout
              fromX={s1Anchor.x}
              fromY={s1Anchor.y}
              boxX={safeBox(s1Anchor).x}
              boxY={safeBox(s1Anchor).y}
              title="REMBESAN KAPILER"
              subtitle="Beton keras bukan berarti kedap air"
              startFrame={V39_CUES.S1_CALLOUT}
            />
          )}
        </>
      )}

      {/* Scene 2 — Perbandingan Split-Screen */}
      {inS2 && (
        <>
          <SplitScreenBadges
            topLabel="BETON POLOS"
            bottomLabel="LAPISAN MEMBRAN"
            topTone="danger"
            bottomTone="ok"
            startFrame={V39_SCENES.S2_COMPARE.start}
            endFrame={V39_SCENES.S2_COMPARE.end}
          />
          <PunchPill
            x={540}
            y={640}
            label="REMBES & NGELUPAS!"
            tone="danger"
            startFrame={V39_CUES.S2_BAD_PEEL}
            endFrame={V39_CUES.S2_GOOD_SIDE}
          />
          <PunchPill
            x={540}
            y={1210}
            label="4 LANGKAH SOLUSI"
            tone="amber"
            startFrame={V39_CUES.S2_FOUR_STEPS}
            endFrame={V39_SCENES.S2_COMPARE.end}
          />
        </>
      )}

      {/* Stepper 4 Tahap Anti-Terpotong (Scene 3–6) */}
      <Stepper4Overlay activeStep={activeStep} />

      {/* Scene 3 — Pori Mikro Sisa Pengeringan Beton */}
      {inS3 && (
        <DataCard
          x={80}
          y={1100}
          title="PORI MIKRO BETON"
          value="TERHUBUNG"
          unit="Terbentuk saat air adukan menguap"
          tone="amber"
          startFrame={V39_CUES.S3_DATACARD}
        />
      )}

      {/* Scene 4 — Gaya Kapiler & Retak Rambut */}
      {inS4 && (
        <LeaderCallout
          fromX={s4Anchor.x}
          fromY={s4Anchor.y}
          boxX={safeBox(s4Anchor).x}
          boxY={safeBox(s4Anchor).y}
          title="GAYA KAPILER"
          subtitle="Air tersedot masuk lewat celah mikro"
          startFrame={V39_CUES.S4_CALLOUT}
        />
      )}

      {/* Scene 5 — Cat Menggelembung, Jamur & Karat Besi */}
      {inS5 && (
        <PunchPill
          x={540}
          y={1185}
          label="LEMBAP & BERJAMUR!"
          tone="danger"
          startFrame={V39_CUES.S5_PUNCH}
          endFrame={V39_SCENES.S5_BLISTER.end}
        />
      )}

      {/* Scene 6 — Membran Elastomer + Serat Fiber */}
      {inS6 && (
        <LeaderCallout
          fromX={s6Anchor.x}
          fromY={s6Anchor.y}
          boxX={safeBox(s6Anchor, 480).x}
          boxY={safeBox(s6Anchor, 480).y}
          width={480}
          title="MEMBRAN ELASTOMER + FIBER"
          subtitle="Tutup pori · Lentur anti retak"
          startFrame={V39_CUES.S6_CALLOUT}
        />
      )}

      {/* Scene 7A — Hasil Akhir */}
      {inS7 && frame < V39_CUES.CTA_START && (
        <SceneTagPill
          x={540}
          y={316}
          label="DAK KEDAP AIR · DINDING DALAM BERSIH"
          tone="ok"
          startFrame={V39_SCENES.S7_RESULT.start + 12}
          endFrame={V39_CUES.CTA_START}
        />
      )}

      {/* Karaoke Subtitle (Wajib disembunyikan total saat End Affiliate CTA muncul) */}
      <KaraokeSubtitle subtitles={SUBTITLES} hideAfterFrame={V39_CUES.CTA_START} />

      {/* Scene 7B — Affiliate Product Showcase CTA Screen */}
      {frame >= V39_CUES.CTA_START && <EndAffiliateCTAOverlay startFrame={V39_CUES.CTA_START} />}
    </AbsoluteFill>
  );
};

export const VIDEO39_FPS_EXPORT = FPS;
