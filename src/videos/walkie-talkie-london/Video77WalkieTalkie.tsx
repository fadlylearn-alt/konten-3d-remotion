import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {
  CalloutArrowHUD,
  CinematicOverlay,
  RollingCounterHUD,
  SplitComparisonBadge,
  V4LightingRig,
} from '../../components/v4';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_77.subtitles';
import {
  getBulletTimeProgress,
  getCameraShakeOffset,
  getHandheldCameraOffset,
  getV4BgmVolume,
  V4_GL_CONFIG,
  V4_SFX_PATHS,
  Vec3,
} from '../../utils/v4Realism';
import { JaguarSedan3D } from './JaguarSedan3D';
import { LondonEnvironment3D } from './LondonEnvironment3D';
import { OpticalRays3D } from './OpticalRays3D';
import { KaraokeSubtitleV4, SplitDebatePillV77, V77Badge } from './OverlayUI';
import { V77_COLORS } from './textures';
import { V77_CUES, V77_SCENES, VIDEO77_FPS, VIDEO77_TOTAL_FRAMES } from './timeline';
import { WalkieTalkieBuilding3D } from './WalkieTalkieBuilding3D';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (frame: number, from: number, to: number, a = 0, b = 1) =>
  interpolate(frame, [from, to], [a, b], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

const CameraRigV4: React.FC<{ camPos: Vec3; lookAt: Vec3; fov: number }> = ({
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

/**
 * Episode 77 — Gedung Walkie-Talkie London 2013: Efek Cermin Cekung Melelehkan Mobil
 * STANDAR V4: Cinematic Architectural Realism + Viral Retention Engine.
 * 100% Deterministik (anti-loncatan 6x Parallel Matrix).
 */
export const Video77WalkieTalkie: React.FC = () => {
  const frame = useCurrentFrame();

  /* ---------------- Seamless Loop Pose Frame 0 ---------------- */
  const frame0CamPos: Vec3 = [9.2, 2.7, 13.6];
  const frame0LookAt: Vec3 = [0.2, 1.4, -0.5];
  const frame0Fov = 54;

  /* ---------------- Deterministic Bullet-Time Remap ---------------- */
  const effectiveFrame = getBulletTimeProgress(
    frame,
    V77_CUES.S3_BULLET_START,
    V77_CUES.S3_BULLET_END,
    0.05,
  );

  /* ---------------- Scene Visual States ---------------- */
  const inOpticsProfile = frame >= V77_SCENES.S3_OPTICS.start && frame < V77_SCENES.S4_SPLIT.start;
  const inSplitEarly = frame >= V77_SCENES.S4_SPLIT.start && frame < V77_SCENES.S4_SPLIT.start + 86;
  const inSplitCut = frame >= V77_SCENES.S4_SPLIT.start + 86 && frame < V77_SCENES.S5_RETROFIT.start;

  let incomingOpacity = 0.72;
  let reflectedOpacity = 0.88;
  let heat01 = 0.85;
  let diffusion01 = 0;
  let spotOpacity = 0.92;
  let melt01 = 0.85;
  let smokeIntensity = 0.95;
  let louvreProgress = 0;
  let showEarlyFins = false;
  let highlightCurve01 = 0;
  let glareIntensity = 0.55;
  let dimSides = false;
  let rayMode: 'full3d' | 'profile' = 'full3d';

  if (frame < V77_SCENES.S2_EXTERIOR.start) {
    // S1: Action-First Hook — Frame 0 langsung klimaks sinar menyilaukan + spion Jaguar berasap!
    heat01 = 0.88 + Math.sin(frame * 0.16) * 0.08;
    melt01 = 0.88;
    smokeIntensity = 1.0;
    glareIntensity = 0.78;
  } else if (frame < V77_SCENES.S3_OPTICS.start) {
    // S2: Wide exterior Walkie-Talkie -> close-up goreng telur & spion Jaguar
    heat01 = ease(frame, V77_SCENES.S2_EXTERIOR.start, 420, 0.45, 0.95);
    melt01 = ease(frame, 360, 560, 0.25, 1.0);
    smokeIntensity = ease(frame, 340, 540, 0.4, 1.0);
    incomingOpacity = 0.65;
    reflectedOpacity = 0.78;
    glareIntensity = 0.6;
  } else if (frame < V77_SCENES.S4_SPLIT.start) {
    // S3: Hero Scene — Side-Profile Concave Mirror Optics Diagram
    rayMode = 'profile';
    dimSides = true;
    highlightCurve01 = ease(frame, V77_SCENES.S3_OPTICS.start + 10, V77_SCENES.S3_OPTICS.start + 45);
    const rayReveal = ease(frame, V77_CUES.S3_RAYS_START - 20, V77_CUES.S3_RAYS_START + 35);
    incomingOpacity = lerp(0.18, 0.96, rayReveal);
    reflectedOpacity = lerp(0.1, 0.98, rayReveal);
    spotOpacity = lerp(0.25, 1.0, rayReveal);

    if (frame < V77_CUES.S3_TENSION_START) {
      heat01 = 0.35;
      glareIntensity = 0.35;
      melt01 = 0.3;
      smokeIntensity = 0.3;
    } else if (frame < V77_CUES.S3_IMPACT_FRAME) {
      // Tension buildup: abu -> kuning -> oranye -> merah menyala
      const tBuild = ease(frame, V77_CUES.S3_TENSION_START, V77_CUES.S3_IMPACT_FRAME);
      heat01 = lerp(0.35, 1.0, tBuild);
      glareIntensity = lerp(0.35, 1.0, tBuild);
      melt01 = lerp(0.3, 1.0, tBuild);
      smokeIntensity = lerp(0.3, 1.0, tBuild);
    } else {
      // Bullet-time climax (6x intensity peak!)
      heat01 = 1.0;
      glareIntensity = 1.0;
      melt01 = 1.0;
      smokeIntensity = 1.0;
    }
  } else if (frame < V77_SCENES.S5_RETROFIT.start) {
    // S4: Split Comparison (Hijau Desain Awal vs Merah Dipangkas!)
    rayMode = 'full3d';
    if (inSplitEarly) {
      showEarlyFins = true;
      diffusion01 = 0.88;
      heat01 = 0.08;
      melt01 = 0;
      smokeIntensity = 0;
      spotOpacity = 0.25;
      glareIntensity = 0.08;
    } else if (inSplitCut) {
      showEarlyFins = false;
      diffusion01 = 0;
      heat01 = 0.98;
      melt01 = 0.95;
      smokeIntensity = 0.95;
      spotOpacity = 0.96;
      glareIntensity = 0.85;
    }
  } else if (frame < V77_SCENES.S6_LOOP.start) {
    // S5: Retrofit Kisi Aluminium (£10 Juta) — sinar terpecah aman & suhu normal!
    louvreProgress = ease(frame, V77_CUES.S5_LOUVRE_START, V77_CUES.S5_LOUVRE_END);
    diffusion01 = ease(frame, V77_CUES.S5_LOUVRE_START + 25, V77_CUES.S5_LOUVRE_END + 14);
    heat01 = lerp(0.9, 0.05, diffusion01);
    melt01 = lerp(0.75, 0.1, diffusion01);
    smokeIntensity = lerp(0.8, 0.0, diffusion01);
    glareIntensity = lerp(0.68, 0.06, diffusion01);
    spotOpacity = lerp(0.9, 0.32, diffusion01);
  } else {
    // S6: Debate + Seamless Loop Bridge back to exact Frame 0!
    const bridgeT = ease(frame, V77_CUES.S6_LOOP_BRIDGE_START, VIDEO77_TOTAL_FRAMES - 1);
    louvreProgress = bridgeT > 0.05 ? lerp(1, 0, bridgeT) : 1;
    diffusion01 = lerp(1, 0, bridgeT);
    heat01 = lerp(0.18, 0.88, bridgeT);
    melt01 = lerp(0.25, 0.88, bridgeT);
    smokeIntensity = lerp(0.1, 1.0, bridgeT);
    glareIntensity = lerp(0.12, 0.78, bridgeT);
    spotOpacity = lerp(0.35, 0.92, bridgeT);
  }

  /* ---------------- Camera Choreography (Pattern Interrupt Tiap 3–5 dtk!) ---------------- */
  let camPos: Vec3 = [...frame0CamPos];
  let lookAt: Vec3 = [...frame0LookAt];
  let fov = frame0Fov;

  if (frame < V77_SCENES.S2_EXTERIOR.start) {
    // S1: Dynamic low-angle action shot pushing slightly closer to the melting mirror
    const t = ease(frame, 0, V77_SCENES.S2_EXTERIOR.start);
    camPos = [lerp(9.2, 7.8, t), lerp(2.7, 2.3, t), lerp(13.6, 10.6, t)];
    lookAt = [lerp(0.2, 0.9, t), lerp(1.4, 1.5, t), lerp(-0.5, 0.0, t)];
    fov = lerp(54, 52, t);
  } else if (frame < 470) {
    // S2a: Snap zoom-out upward showing the full iconic Walkie-Talkie silhouette
    const t = ease(frame, V77_SCENES.S2_EXTERIOR.start, V77_SCENES.S2_EXTERIOR.start + 34);
    const orbit = ease(frame, V77_SCENES.S2_EXTERIOR.start + 34, 470);
    const baseCam: Vec3 = [lerp(22.0, 26.5, orbit), lerp(8.5, 11.2, orbit), lerp(44.0, 40.0, orbit)];
    camPos = [
      lerp(7.8, baseCam[0], t),
      lerp(2.3, baseCam[1], t),
      lerp(10.6, baseCam[2], t),
    ];
    lookAt = [lerp(0.9, -6.5, t), lerp(1.5, 13.8, t), 0.0];
    fov = lerp(52, 50, t);
  } else if (frame < V77_SCENES.S3_OPTICS.start) {
    // S2b: Close-up on sizzling fried egg & Jaguar drooping side mirror
    const t = ease(frame, 470, 505);
    const drift = ease(frame, 505, V77_SCENES.S3_OPTICS.start);
    camPos = [
      lerp(26.5, 7.6 - drift * 0.9, t),
      lerp(11.2, 2.15 + drift * 0.25, t),
      lerp(40.0, 6.4 - drift * 0.6, t),
    ];
    lookAt = [lerp(-6.5, 3.05, t), lerp(13.8, 0.85, t), lerp(0.0, 0.65, t)];
    fov = lerp(50, 48, t);
  } else if (frame < V77_CUES.S3_IMPACT_FRAME) {
    // S3a: Clean side-profile optics diagram — 100% of facade + all rays + Jaguar inside 9:16 safe zone!
    const t = ease(frame, V77_SCENES.S3_OPTICS.start, V77_SCENES.S3_OPTICS.start + 36);
    const push = ease(frame, V77_CUES.S3_TENSION_START, V77_CUES.S3_IMPACT_FRAME);
    camPos = [
      lerp(6.7, -3.4, t),
      lerp(2.4, lerp(10.6, 10.2, push), t),
      lerp(5.8, lerp(62.0, 58.0, push), t),
    ];
    lookAt = [
      lerp(3.05, -3.4, t),
      lerp(0.85, lerp(10.6, 10.2, push), t),
      0.0,
    ];
    fov = lerp(48, 52, t);
  } else if (frame < V77_SCENES.S4_SPLIT.start) {
    // S3b: Bullet-Time Climax! Orbit ~30° around glowing 6x focal hotspot on Jaguar & asphalt
    const tOrbit = ease(frame, V77_CUES.S3_IMPACT_FRAME, V77_CUES.S3_BULLET_END);
    const angle = lerp(0.0, 0.54, tOrbit); // ~31° orbit
    const dist = lerp(58.0, 14.5, ease(frame, V77_CUES.S3_IMPACT_FRAME, V77_CUES.S3_IMPACT_FRAME + 36));
    const targetX = lerp(-3.4, 1.8, ease(frame, V77_CUES.S3_IMPACT_FRAME, V77_CUES.S3_IMPACT_FRAME + 30));
    const targetY = lerp(10.2, 1.5, ease(frame, V77_CUES.S3_IMPACT_FRAME, V77_CUES.S3_IMPACT_FRAME + 30));
    camPos = [
      targetX + Math.sin(angle) * dist,
      lerp(10.2, 3.8, ease(frame, V77_CUES.S3_IMPACT_FRAME, V77_CUES.S3_IMPACT_FRAME + 30)),
      Math.cos(angle) * dist,
    ];
    lookAt = [targetX, targetY, 0.0];
    fov = 52;
  } else if (frame < V77_SCENES.S5_RETROFIT.start) {
    // S4: Split comparison — crisp angled 3/4 view showing facade fins vs stripped bare glass
    const t = ease(frame, V77_SCENES.S4_SPLIT.start, V77_SCENES.S4_SPLIT.start + 18);
    const sub = inSplitEarly
      ? ease(frame, V77_SCENES.S4_SPLIT.start, V77_SCENES.S4_SPLIT.start + 86)
      : ease(frame, V77_SCENES.S4_SPLIT.start + 86, V77_SCENES.S5_RETROFIT.start);
    camPos = [
      lerp(10.0, 19.5 - sub * 2.5, t),
      lerp(4.0, 12.6, t),
      lerp(14.0, 34.0 - sub * 3.0, t),
    ];
    lookAt = [-5.5, 13.8, 0.0];
    fov = 50;
  } else if (frame < V77_SCENES.S6_LOOP.start) {
    // S5: Snap close-up to curved glass facade as 24 aluminium brise-soleil louvres lock flush!
    const tIn = ease(frame, V77_SCENES.S5_RETROFIT.start, V77_SCENES.S5_RETROFIT.start + 28);
    const tOut = ease(frame, V77_CUES.S5_LOUVRE_END - 18, V77_SCENES.S6_LOOP.start);
    camPos = [
      lerp(17.0, lerp(11.8, 22.5, tOut), tIn),
      lerp(12.6, lerp(16.2, 11.4, tOut), tIn),
      lerp(31.0, lerp(21.5, 36.5, tOut), tIn),
    ];
    lookAt = [lerp(-5.5, lerp(-8.8, -5.2, tOut), tIn), lerp(13.8, lerp(16.0, 13.2, tOut), tIn), 0.0];
    fov = lerp(50, lerp(48, 52, tOut), tIn);
  } else {
    // S6: Debate wide framing -> seamless loop bridge gliding smoothly into exact Frame 0!
    const bridgeT = ease(frame, V77_CUES.S6_LOOP_BRIDGE_START, VIDEO77_TOTAL_FRAMES - 1);
    const debateCam: Vec3 = [18.5, 8.2, 30.0];
    const debateLook: Vec3 = [-4.0, 11.2, 0.0];
    camPos = [
      lerp(debateCam[0], frame0CamPos[0], bridgeT),
      lerp(debateCam[1], frame0CamPos[1], bridgeT),
      lerp(debateCam[2], frame0CamPos[2], bridgeT),
    ];
    lookAt = [
      lerp(debateLook[0], frame0LookAt[0], bridgeT),
      lerp(debateLook[1], frame0LookAt[1], bridgeT),
      0.0,
    ];
    fov = lerp(52, frame0Fov, bridgeT);
  }

  /* ---------------- Deterministic Handheld Micro-Drift + Camera Shake ---------------- */
  const bridgeFade =
    frame >= V77_CUES.S6_LOOP_BRIDGE_START
      ? 1 - ease(frame, V77_CUES.S6_LOOP_BRIDGE_START, VIDEO77_TOTAL_FRAMES - 1)
      : 1;
  const handheldAmp = frame === 0 ? 0 : 0.10 * bridgeFade;
  const hh = getHandheldCameraOffset(frame, handheldAmp, 11);
  // Camera shake 0.35s (11 frames) right at S3 bullet-time 6x impact!
  const shake = getCameraShakeOffset(frame, V77_CUES.S3_IMPACT_FRAME, 11, 0.38);
  const tensionJitter =
    frame >= V77_CUES.S3_TENSION_START && frame < V77_CUES.S3_IMPACT_FRAME
      ? Math.sin(frame * 1.9) *
        0.055 *
        ease(frame, V77_CUES.S3_TENSION_START, V77_CUES.S3_IMPACT_FRAME)
      : 0;

  const finalCamPos: Vec3 = [
    camPos[0] + hh[0] + shake[0] + tensionJitter,
    camPos[1] + hh[1] + shake[1],
    camPos[2] + hh[2] + shake[2],
  ];

  // BGM volume with 0.4s cut-to-silence strictly before 6x focal impact!
  const bgmVolume = getV4BgmVolume(frame, VIDEO77_TOTAL_FRAMES, {
    baseVolume: 0.06,
    fadeInFrames: 10,
    fadeOutFrames: 0, // Seamless Loop keeps BGM running right across loop seam
    silenceCues: [{ impactFrame: V77_CUES.S3_IMPACT_FRAME, silenceFrames: 12, recoverFrames: 10 }],
  });

  // Dynamic sky & fog tint (warmer golden glare during peak heat, crisp London blue after retrofit)
  const skyColor =
    diffusion01 > 0.6
      ? '#9CC0DF'
      : heat01 > 0.8 && inOpticsProfile
        ? '#8BA8C4'
        : V77_COLORS.skyLondon;
  const fogColor = diffusion01 > 0.6 ? '#D4E0EA' : V77_COLORS.fogLondon;

  return (
    <AbsoluteFill style={{ backgroundColor: skyColor }}>
      {/* ---------------- 3D SCENE (Standar V4, --gl=swangle safe) ---------------- */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows="percentage"
        gl={V4_GL_CONFIG}
        camera={{ fov: frame0Fov, near: 0.3, far: 360, position: frame0CamPos }}
      >
        <color attach="background" args={[skyColor]} />
        <fog attach="fog" args={[fogColor, 78, 225]} />

        <V4LightingRig
          envPreset={diffusion01 > 0.6 ? 'daylight' : 'golden'}
          envIntensity={0.78}
          exposure={1.06}
          ambientIntensity={0.29}
          hemiIntensity={0.74}
          sunPosition={[28, 24, 16]}
          sunIntensity={2.05}
          shadowBounds={34}
        />

        <CameraRigV4 camPos={finalCamPos} lookAt={lookAt} fov={fov} />

        {/* Infinite London Street Context (zero diorama base board!) */}
        <LondonEnvironment3D
          profileMode={inOpticsProfile}
          showFriedEgg={!inOpticsProfile || frame >= V77_CUES.S3_IMPACT_FRAME}
          heat01={heat01}
        />

        {/* Iconic 20 Fenchurch Street (Walkie-Talkie) Tower */}
        <WalkieTalkieBuilding3D
          louvreProgress={louvreProgress}
          showEarlyFins={showEarlyFins}
          highlightCurve01={highlightCurve01}
          glareIntensity={glareIntensity}
          dimSides={dimSides}
        />

        {/* Parked Dark Metallic Jaguar Sedan with Melting Side Mirror & Smoke */}
        <JaguarSedan3D
          position={[2.55, 0, 0]}
          rotationY={0}
          frame={effectiveFrame}
          melt01={melt01}
          smokeIntensity={smokeIntensity}
        />

        {/* Exact Parabolic Reflected Sunlight Rays & Glowing Hotspot */}
        <OpticalRays3D
          frame={effectiveFrame}
          mode={rayMode}
          incomingOpacity={incomingOpacity}
          reflectedOpacity={reflectedOpacity}
          heat01={heat01}
          diffusion01={diffusion01}
          spotOpacity={spotOpacity}
        />
      </ThreeCanvas>

      {/* ---------------- CINEMATIC OVERLAY V4 (0% WebGL) ---------------- */}
      <CinematicOverlay vignetteOpacity={0.13} enableColorGrade showWatermark layout="shorts">
        {/* S1: Action-First Hook Callout Arrow (Frame 0 anti-scroll!) */}
        <CalloutArrowHUD
          label="91°C DI TROTOAR!"
          sublabel="SPION JAGUAR MELELEH"
          x={475}
          y={485}
          targetX={628}
          targetY={1025}
          startFrame={V77_CUES.S1_CALLOUT_IN}
          endFrame={V77_CUES.S1_CALLOUT_OUT}
          tone="danger"
          pulse
        />

        <V77Badge
          label="LONDON · 2013"
          sublabel="20 FENCHURCH STREET (WALKIE-TALKIE)"
          tone="amber"
          startFrame={V77_CUES.S1_BADGE_2_IN}
          endFrame={V77_SCENES.S2_EXTERIOR.start - 4}
          top={205}
        />

        {/* S2: Rolling Counter 91°C */}
        <RollingCounterHUD
          label="SUHU TROTOAR MENDADAK TEMBUS"
          startFrame={V77_CUES.S2_COUNTER_START}
          endFrame={470}
          countStartFrame={V77_CUES.S2_COUNTER_START}
          countEndFrame={V77_CUES.S2_COUNTER_END}
          fromVal={24}
          toVal={91}
          unit="°C"
          tone="danger"
          top={228}
        />

        <V77Badge
          label="TELUR GORENG & SPION MELELEH"
          sublabel="PANTULAN MATAHARI LANGSUNG KE JALAN"
          tone="danger"
          startFrame={V77_CUES.S2_EGG_BADGE_IN}
          endFrame={V77_CUES.S2_EGG_BADGE_OUT}
          top={214}
          pulse
        />

        {/* S3: Side-Profile Optics Diagram Badges & 6x Rolling Counter */}
        <V77Badge
          label="FASAD SELATAN CEKUNG"
          sublabel="BERUBAH JADI CERMIN PEMFOKUS CAHAYA"
          tone="cyan"
          startFrame={V77_CUES.S3_CURVE_BADGE_IN}
          endFrame={V77_CUES.S3_CURVE_BADGE_OUT}
          top={208}
        />

        <V77Badge
          label="1 TITIK FOKUS SEMPIT"
          sublabel="RIBUAN PANEL KACA → 1 AREA JALANAN"
          tone="amber"
          startFrame={V77_CUES.S3_RAYS_START + 10}
          endFrame={V77_CUES.S3_IMPACT_FRAME - 6}
          top={208}
        />

        <RollingCounterHUD
          label="INTENSITAS PANAS DI TITIK FOKUS"
          startFrame={V77_CUES.S3_COUNTER_6X_IN}
          endFrame={V77_SCENES.S4_SPLIT.start - 4}
          countStartFrame={V77_CUES.S3_COUNTER_6X_IN}
          countEndFrame={V77_CUES.S3_COUNTER_6X_IN + 34}
          fromVal={1}
          toVal={6}
          unit="× MATAHARI!"
          tone="danger"
          top={226}
        />

        {/* S4: Split Comparison Badge (Desain Awal vs Dipangkas) */}
        <SplitComparisonBadge
          originalTitle="DESAIN AWAL"
          originalValue="ADA SIRIP PENEDUH"
          flawedTitle="DIPANGKAS BIAYA"
          flawedValue="KACA CEKUNG POLOS"
          startFrame={V77_CUES.S4_SPLIT_IN}
          endFrame={V77_CUES.S4_SPLIT_OUT}
          top={206}
        />

        {/* Subtle visual state indicator during S4 whip-switch */}
        {inSplitEarly && (
          <V77Badge
            label="SINAR TERSEBAR AMAN"
            tone="ok"
            startFrame={V77_SCENES.S4_SPLIT.start + 6}
            endFrame={V77_SCENES.S4_SPLIT.start + 84}
            top={346}
          />
        )}
        {inSplitCut && (
          <V77Badge
            label="JADI LASER RAKSASA!"
            tone="danger"
            startFrame={V77_SCENES.S4_SPLIT.start + 88}
            endFrame={V77_SCENES.S5_RETROFIT.start - 4}
            top={346}
            pulse
          />
        )}

        {/* S5: Retrofit Cost & Safe Result */}
        <V77Badge
          label="£10 JUTA RETROFIT"
          sublabel="KISI ALUMINIUM PERMANEN (BRISE-SOLEIL)"
          tone="info"
          startFrame={V77_CUES.S5_COST_BADGE_IN}
          endFrame={V77_CUES.S5_COST_BADGE_OUT}
          top={208}
        />

        <V77Badge
          label="SINAR TERPECAH · SUHU NORMAL"
          sublabel="MASALAH OPTIK TUNTAS PERMANEN"
          tone="ok"
          startFrame={V77_CUES.S5_SAFE_BADGE_IN}
          endFrame={V77_CUES.S5_SAFE_BADGE_OUT}
          top={208}
        />

        {/* S6: Organic Comment Debate Pill (NO verbal CTA outro!) */}
        <SplitDebatePillV77
          startFrame={V77_CUES.S6_DEBATE_IN}
          endFrame={V77_CUES.S6_DEBATE_OUT}
          top={228}
        />

        {/* Karaoke Subtitle Contras Tinggi V4 */}
        <KaraokeSubtitleV4 chunks={SUBTITLES} />
      </CinematicOverlay>

      {/* ---------------- AUDIO DESIGN SINEMATIK V4 ---------------- */}
      <Audio src={staticFile(AUDIO_SRC)} volume={1.0} />
      <Audio src={staticFile(V4_SFX_PATHS.bgmPulse)} volume={bgmVolume} loop />

      {/* S1 Hook */}
      <Sequence from={V77_CUES.S1_WHOOSH_SFX} durationInFrames={18}>
        <Audio src={staticFile(V4_SFX_PATHS.whoosh)} volume={0.32} />
      </Sequence>
      <Sequence from={V77_CUES.S1_CREAK_SFX} durationInFrames={36}>
        <Audio src={staticFile(V4_SFX_PATHS.steelCreak)} volume={0.22} />
      </Sequence>

      {/* S2 Wide Exterior + UI Tick */}
      <Sequence from={V77_CUES.S2_WHOOSH_SFX} durationInFrames={18}>
        <Audio src={staticFile(V4_SFX_PATHS.whoosh)} volume={0.28} />
      </Sequence>
      <Sequence from={V77_CUES.S2_TICK_SFX_1} durationInFrames={6}>
        <Audio src={staticFile(V4_SFX_PATHS.uiTick)} volume={0.34} />
      </Sequence>
      <Sequence from={V77_CUES.S2_TICK_SFX_2} durationInFrames={6}>
        <Audio src={staticFile(V4_SFX_PATHS.uiTick)} volume={0.34} />
      </Sequence>

      {/* S3 Optics Diagram + Tension Riser (2.00s) -> 0.4s Silence -> Sub-Bass Impact! */}
      <Sequence from={V77_CUES.S3_WHOOSH_SFX} durationInFrames={18}>
        <Audio src={staticFile(V4_SFX_PATHS.whoosh)} volume={0.3} />
      </Sequence>
      <Sequence from={V77_CUES.S3_RISER_SFX} durationInFrames={60}>
        <Audio src={staticFile(V4_SFX_PATHS.tensionRiser)} volume={0.38} />
      </Sequence>
      <Sequence from={V77_CUES.S3_IMPACT_FRAME} durationInFrames={32}>
        <Audio src={staticFile(V4_SFX_PATHS.subBassImpact)} volume={0.56} />
      </Sequence>
      <Sequence from={V77_CUES.S3_IMPACT_FRAME + 2} durationInFrames={32}>
        <Audio src={staticFile(V4_SFX_PATHS.steelCreak)} volume={0.24} />
      </Sequence>

      {/* S4 Split Comparison */}
      <Sequence from={V77_CUES.S4_WHOOSH_SFX} durationInFrames={18}>
        <Audio src={staticFile(V4_SFX_PATHS.whoosh)} volume={0.26} />
      </Sequence>
      <Sequence from={V77_CUES.S4_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile(V4_SFX_PATHS.pop)} volume={0.32} />
      </Sequence>
      <Sequence from={V77_SCENES.S4_SPLIT.start + 86} durationInFrames={18}>
        <Audio src={staticFile(V4_SFX_PATHS.whoosh)} volume={0.3} />
      </Sequence>

      {/* S5 Retrofit Aluminium Louvres */}
      <Sequence from={V77_CUES.S5_WHOOSH_SFX} durationInFrames={18}>
        <Audio src={staticFile(V4_SFX_PATHS.whoosh)} volume={0.28} />
      </Sequence>
      <Sequence from={V77_CUES.S5_LOUVRE_START} durationInFrames={36}>
        <Audio src={staticFile(V4_SFX_PATHS.steelCreak)} volume={0.26} />
      </Sequence>
      <Sequence from={V77_CUES.S5_POP_SAFE_SFX} durationInFrames={12}>
        <Audio src={staticFile(V4_SFX_PATHS.pop)} volume={0.36} />
      </Sequence>

      {/* S6 Debate Transition */}
      <Sequence from={V77_CUES.S6_WHOOSH_SFX} durationInFrames={18}>
        <Audio src={staticFile(V4_SFX_PATHS.whoosh)} volume={0.28} />
      </Sequence>
    </AbsoluteFill>
  );
};
