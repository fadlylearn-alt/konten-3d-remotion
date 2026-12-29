import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_71.subtitles';
import { CLOSURE_X, DECK_BASE_Y, HERO_PIER_X } from './constants';
import { HydraulicTranslatorHero3D } from './HydraulicTranslatorHero3D';
import { MillauViaduct3D } from './MillauViaduct3D';
import { CleanCtaPill, FloatingBadge, KaraokeSubtitleV2, MetricPill, TechCalloutTag } from './OverlayUI';
import { TarnValleyEnvironment3D } from './TarnValleyEnvironment3D';
import { V71_COLORS } from './textures';
import { V71_CUES, V71_SCENES, VIDEO71_FPS, VIDEO71_TOTAL_FRAMES } from './timeline';

type Vec3 = [number, number, number];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (frame: number, from: number, to: number, a = 0, b = 1) =>
  interpolate(frame, [from, to], [a, b], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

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

export const Video71MillauViaduct: React.FC = () => {
  const frame = useCurrentFrame();

  /* ---------------- Parameter Animasi Struktur Millau Viaduct ---------------- */
  // Progress peluncuran dek utara & selatan (0 = belum meluncur / di tebing, 1 = tersambung di CLOSURE_X)
  let northLaunchT = 1.0;
  let southLaunchT = 1.0;
  let fullPylonsMix = 1.0;
  let noseOpacity = 0.0;
  let movingPylonsMix = 0.0;

  if (frame < V71_SCENES.S2_VALLEY_YARD.start) {
    // Scene 1: Jembatan utuh berdiri megah menembus awan
    northLaunchT = 1.0;
    southLaunchT = 1.0;
    fullPylonsMix = 1.0;
  } else if (frame < V71_SCENES.S3_HYDRAULIC.start) {
    // Scene 2: 7 pilar beton kosong berdiri dulu + dek baja mulai dirakit di kedua ujung tebing
    northLaunchT = ease(frame, V71_CUES.S2_PAN_TO_YARD_START, V71_SCENES.S3_HYDRAULIC.start, 0.0, 0.24);
    southLaunchT = ease(frame, V71_CUES.S2_PAN_TO_YARD_START, V71_SCENES.S3_HYDRAULIC.start, 0.0, 0.22);
    fullPylonsMix = 0.0;
    noseOpacity = ease(frame, V71_CUES.S2_PAN_TO_YARD_START, V71_CUES.S2_PAN_TO_YARD_START + 25);
  } else if (frame < V71_SCENES.S4_CLOSURE.start) {
    // Scene 3: Dek berada di atas puncak P3 untuk close-up hero penggeser hidrolik
    northLaunchT = 0.86;
    southLaunchT = 0.25;
    fullPylonsMix = 0.0;
    noseOpacity = 0.0;
  } else if (frame < V71_SCENES.S5_CLOSING.start) {
    // Scene 4: Kedua dek utara & selatan (dengan tiang kabel depan!) meluncur saling mendekat hingga LOCK di CLOSURE_X
    const tLaunch = ease(frame, V71_CUES.S4_LAUNCH_START, V71_CUES.S4_LAUNCH_LOCK, 0.44, 1.0);
    northLaunchT = tLaunch;
    southLaunchT = tLaunch;
    fullPylonsMix = 0.0;
    movingPylonsMix = 1.0;
    noseOpacity = 1.0 - ease(frame, V71_CUES.S4_LAUNCH_LOCK - 22, V71_CUES.S4_LAUNCH_LOCK);
  } else {
    // Scene 5 Closing: Jembatan tersambung sempurna + seluruh 7 tiang cable-stayed berkilau di golden hour
    northLaunchT = 1.0;
    southLaunchT = 1.0;
    fullPylonsMix = ease(frame, V71_SCENES.S5_CLOSING.start, V71_SCENES.S5_CLOSING.start + 35, 0.3, 1.0);
    movingPylonsMix = 1.0 - fullPylonsMix;
  }

  // Siluet perbandingan Menara Eiffel (Scene 1)
  const eiffelIn = ease(frame, V71_CUES.S1_EIFFEL_IN, V71_CUES.S1_EIFFEL_IN + 28);
  const eiffelOut = ease(frame, V71_CUES.S1_EIFFEL_OUT - 22, V71_CUES.S1_EIFFEL_OUT, 1, 0);
  const eiffelMix = frame < V71_CUES.S1_EIFFEL_OUT - 22 ? eiffelIn : eiffelOut;

  // Crane kecil di dasar lembah + tanda X merah (Scene 2)
  const craneIn = ease(frame, V71_CUES.S2_CRANE_IN, V71_CUES.S2_CRANE_IN + 22);
  const craneOut = ease(frame, V71_CUES.S2_PAN_TO_YARD_START, V71_CUES.S2_PAN_TO_YARD_START + 25, 1, 0);
  const craneMix = frame < V71_CUES.S2_PAN_TO_YARD_START ? craneIn : craneOut;
  const craneCrossMix =
    frame < V71_CUES.S2_PAN_TO_YARD_START
      ? ease(frame, V71_CUES.S2_CRANE_CROSS_IN, V71_CUES.S2_CRANE_CROSS_IN + 14)
      : craneOut;

  // Hero Close-Up Hydraulic Translator (Scene 3 — True Front-Open Cutaway)
  const heroIn = ease(frame, V71_SCENES.S3_HYDRAULIC.start, V71_SCENES.S3_HYDRAULIC.start + 26);
  const heroOut = ease(frame, V71_SCENES.S4_CLOSURE.start - 18, V71_SCENES.S4_CLOSURE.start, 1, 0);
  const heroCutawayMix = frame < V71_SCENES.S4_CLOSURE.start - 18 ? heroIn : heroOut;
  const hydPanelOpen = ease(frame, V71_CUES.S3_CUTAWAY_START, V71_CUES.S3_CUTAWAY_END);

  // 3 siklus penuh lift -> push (+60 cm) -> lower -> retract selama Scene 3
  const cycleSpanFrames = 116;
  const cycleRaw = Math.max(0, (frame - V71_CUES.S3_CYCLE_START) / cycleSpanFrames);
  const cyclePhase = frame >= V71_CUES.S3_CYCLE_START ? cycleRaw % 1 : 0;
  const stepIndex = Math.floor(cycleRaw);

  // Kilau garis laser hijau pertemuan presisi milimeter di tengah jurang (Scene 4)
  const glowIn = ease(frame, V71_CUES.S4_GLOW_START, V71_CUES.S4_GLOW_START + 18);
  const glowOut = ease(frame, V71_CUES.S4_GLOW_END - 22, V71_CUES.S4_GLOW_END, 1, 0);
  const closureGlowMix =
    frame >= V71_CUES.S4_GLOW_START && frame <= V71_CUES.S4_GLOW_END
      ? frame < V71_CUES.S4_GLOW_END - 22
        ? glowIn
        : glowOut
      : 0;

  // Golden hour & blueprint grid closing (Scene 5)
  const goldenMix = ease(frame, V71_CUES.S5_GOLDEN_START, V71_CUES.S5_GOLDEN_END);
  const blueprintMix = ease(frame, V71_CUES.S5_BLUEPRINT_START, V71_CUES.S5_BLUEPRINT_END);

  /* ---------------- Warna Fog & Pencahayaan Dinamis (Siang Sejuk -> Golden Hour) ---------------- */
  const fogColor = new THREE.Color(V71_COLORS.fogDay).lerp(new THREE.Color(V71_COLORS.fogGolden), goldenMix);
  const sunColor = new THREE.Color('#FFFBF2').lerp(new THREE.Color('#FFD08F'), goldenMix);
  const sunPos: Vec3 = [
    lerp(42, -38, goldenMix),
    lerp(56, 28, goldenMix),
    lerp(48, 36, goldenMix),
  ];

  /* ---------------- Koreografi Kamera 5 Scene (9:16 Frustum-Verified) ---------------- */
  let camPos: Vec3 = [-42, 22, 74];
  let lookAt: Vec3 = [-10, 22, 0];
  let fov = 56;

  if (frame < V71_SCENES.S2_VALLEY_YARD.start) {
    // Scene 1: Meluncur melewati lapisan awan tipis memperlihatkan Millau Viaduct + siluet Eiffel
    const t = ease(frame, 0, V71_SCENES.S2_VALLEY_YARD.start);
    camPos = [lerp(-42, -20, t), lerp(16.5, 25.5, t), lerp(82, 92, t)];
    lookAt = [lerp(-14, -10, t), lerp(23, 21, t), -6];
    fov = lerp(55, 58, t);
  } else if (frame < V71_CUES.S2_PAN_TO_YARD_START) {
    // Scene 2a: Profil lembah curam dengan 7 pilar beton kosong & crane mini di dasar jurang
    const t = ease(frame, V71_SCENES.S2_VALLEY_YARD.start, V71_CUES.S2_PAN_TO_YARD_START);
    camPos = [lerp(-18, -8, t), lerp(19, 13.5, t), lerp(76, 56, t)];
    lookAt = [-8, lerp(16, 11.5, t), 0];
    fov = 56;
  } else if (frame < V71_SCENES.S3_HYDRAULIC.start) {
    // Scene 2b: Geser ke daratan datar ujung tebing utara (area perakitan dek baja di atas rel kuning)
    const t = ease(frame, V71_CUES.S2_PAN_TO_YARD_START, V71_SCENES.S3_HYDRAULIC.start);
    camPos = [lerp(-8, -74, t), lerp(13.5, 36.5, t), lerp(56, 36, t)];
    lookAt = [lerp(-8, -72, t), lerp(11.5, DECK_BASE_Y + 0.5, t), 0];
    fov = lerp(56, 52, t);
  } else if (frame < V71_SCENES.S4_CLOSURE.start) {
    // Scene 3: Close-up Hero Hydraulic Translator di puncak pilar P3 (true front-open cutaway!)
    const tZoom = ease(frame, V71_SCENES.S3_HYDRAULIC.start, V71_CUES.S3_CUTAWAY_END + 10);
    const tDrift = ease(frame, V71_CUES.S3_CYCLE_START, V71_SCENES.S4_CLOSURE.start);
    camPos = [
      lerp(-24, HERO_PIER_X - 0.1, tZoom) + lerp(0, 0.55, tDrift),
      lerp(DECK_BASE_Y + 3.2, DECK_BASE_Y + 1.95, tZoom),
      lerp(28, 17.5, tZoom) + lerp(0, -1.4, tDrift),
    ];
    lookAt = [HERO_PIER_X + lerp(0, 0.25, tDrift), DECK_BASE_Y + 1.05, 0.5];
    fov = lerp(52, 50, tZoom);
  } else if (frame < V71_SCENES.S5_CLOSING.start) {
    // Scene 4: Tampak lebar dramatis dek utara & selatan meluncur mendekat hingga mengunci di CLOSURE_X!
    const t = ease(frame, V71_SCENES.S4_CLOSURE.start, V71_CUES.S4_LAUNCH_LOCK + 20);
    const tClose = ease(frame, V71_CUES.S4_LAUNCH_LOCK, V71_SCENES.S5_CLOSING.start);
    camPos = [
      lerp(CLOSURE_X - 18, CLOSURE_X + 6, t),
      lerp(33.5, 30.5, t) + lerp(0, -1.5, tClose),
      lerp(72, 48, t) + lerp(0, -8, tClose),
    ];
    lookAt = [CLOSURE_X, DECK_BASE_Y + 1.2, 0];
    fov = lerp(57, 52, t);
  } else {
    // Scene 5 Closing: Golden Hour orbit megah melintasi 7 menara cable-stayed di atas lautan awan
    const t = interpolate(frame, [V71_SCENES.S5_CLOSING.start, VIDEO71_TOTAL_FRAMES], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.quad),
    });
    const angle = lerp(-0.36, 0.36, t);
    const radius = lerp(74, 86, t);
    camPos = [CLOSURE_X + Math.sin(angle) * radius, lerp(31, 35, t), Math.cos(angle) * radius];
    lookAt = [CLOSURE_X, DECK_BASE_Y + 1.5, -2];
    fov = 56;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: V71_COLORS.fogDay }}>
      {/* VO Utama (Volume 1.0) */}
      <Audio src={staticFile(AUDIO_SRC)} volume={1.0} />

      {/* BGM Pulse Halus (fade out bersih 14 frame terakhir) */}
      <Audio
        src={staticFile('audio/sfx_v2/bgm_pulse.mp3')}
        loop
        volume={(f) => {
          const endFade = interpolate(f, [VIDEO71_TOTAL_FRAMES - 14, VIDEO71_TOTAL_FRAMES], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return 0.075 * endFade;
        }}
      />

      {/* Scene 1 SFX */}
      <Sequence from={V71_CUES.S1_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.40} />
      </Sequence>
      <Sequence from={V71_CUES.S1_WEIGHT_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>

      {/* Scene 2 SFX (Crane Mustahil + Perakitan Tebing) */}
      <Sequence from={V71_CUES.S2_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.40} />
      </Sequence>
      <Sequence from={V71_CUES.S2_CRANE_IMPACT_SFX} durationInFrames={18}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.46} />
      </Sequence>

      {/* Scene 3 SFX (Penggeser Hidrolik 3 Siklus) */}
      <Sequence from={V71_CUES.S3_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.40} />
      </Sequence>
      <Sequence from={V71_CUES.S3_PUSH1_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V71_CUES.S3_PUSH2_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V71_CUES.S3_PUSH3_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.38} />
      </Sequence>

      {/* Scene 4 SFX (Pertemuan Presisi Milimeter) */}
      <Sequence from={V71_CUES.S4_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V71_CUES.S4_IMPACT_SFX} durationInFrames={20}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.54} />
      </Sequence>
      <Sequence from={V71_CUES.S4_LOCK_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>

      {/* Scene 5 SFX (Closing Golden Hour + CTA) */}
      <Sequence from={V71_CUES.S5_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V71_CUES.S5_CTA_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.46} />
      </Sequence>

      {/* Kanvas 3D Millau Viaduct & Lembah Sungai Tarn (Ramah --gl=swangle) */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [-42, 16.5, 82], fov: 55, near: 0.2, far: 480 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[fogColor.getStyle()]} />
        <fog attach="fog" args={[fogColor.getStyle(), 92, 235]} />

        {/* Pencahayaan Matahari Prancis Selatan + Bayangan Tajam Ringan (1024x1024) */}
        <hemisphereLight
          args={[
            goldenMix > 0.3 ? '#FFD9A8' : '#DCEEFF',
            goldenMix > 0.3 ? '#6E5A44' : '#4E6B42',
            1.28,
          ]}
        />
        <directionalLight
          position={sunPos}
          intensity={1.92}
          color={sunColor.getStyle()}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={10}
          shadow-camera-far={220}
          shadow-camera-left={-78}
          shadow-camera-right={78}
          shadow-camera-top={55}
          shadow-camera-bottom={-25}
          shadow-bias={-0.0005}
        />
        {/* Rim/Fill light lembut agar potongan mekanis hidrolik & kabel putih terbaca tajam */}
        <directionalLight position={[-20, 32, 65]} intensity={0.72} color="#EFF6FF" />

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

        <TarnValleyEnvironment3D
          frame={frame}
          goldenMix={goldenMix}
          blueprintMix={blueprintMix}
          cloudOpacity={heroCutawayMix > 0.5 ? 0.25 : 1.0}
        />
        <MillauViaduct3D
          northLaunchT={northLaunchT}
          southLaunchT={southLaunchT}
          fullPylonsMix={fullPylonsMix}
          noseOpacity={noseOpacity}
          eiffelMix={eiffelMix}
          craneMix={craneMix}
          craneCrossMix={craneCrossMix}
          heroCutawayMix={heroCutawayMix}
          closureGlowMix={closureGlowMix}
          movingPylonsMix={movingPylonsMix}
        />
        <HydraulicTranslatorHero3D
          frame={frame}
          visibleMix={heroCutawayMix}
          cutawayMix={hydPanelOpen}
          cyclePhase={cyclePhase}
          stepIndex={stepIndex}
        />
      </ThreeCanvas>

      {/* ==================== SCENE 1: HOOK MILLAU VIADUCT ==================== */}
      <TechCalloutTag
        label="MILLAU VIADUCT · 343 M"
        sublabel="Lebih Tinggi dari Menara Eiffel (Prancis, 2004)"
        tone="info"
        startFrame={V71_CUES.S1_TITLE_BADGE_IN}
        endFrame={V71_CUES.S1_WEIGHT_BADGE_IN - 4}
      />
      <MetricPill
        label="MENARA EIFFEL · 324 M"
        tone="amber"
        startFrame={V71_CUES.S1_EIFFEL_IN + 12}
        endFrame={V71_CUES.S1_WEIGHT_BADGE_IN - 6}
        x={330}
        y={590}
        fontSize={21}
      />
      <TechCalloutTag
        label="36.000 TON BAJA"
        sublabel="Panjang 2,46 Kilometer di Atas Jurang Lembah Tarn"
        tone="amber"
        startFrame={V71_CUES.S1_WEIGHT_BADGE_IN}
        endFrame={V71_SCENES.S2_VALLEY_YARD.start}
      />

      {/* ==================== SCENE 2: CRANE MUSTAHIL & PERAKITAN TEBING ==================== */}
      <FloatingBadge
        label="CRANE MUSTAHIL!"
        tone="danger"
        startFrame={V71_CUES.S2_CRANE_BADGE_IN}
        endFrame={V71_CUES.S2_METHOD_BADGE_IN - 4}
        fontSize={36}
        pulse
      />
      <TechCalloutTag
        label="INCREMENTAL LAUNCHING"
        sublabel="Teknik Peluncuran Bertahap dari Kedua Ujung Tebing"
        tone="blueprint"
        startFrame={V71_CUES.S2_METHOD_BADGE_IN}
        endFrame={V71_CUES.S2_YARD_BADGE_IN - 4}
      />
      <TechCalloutTag
        label="AREA PERAKITAN DATAR"
        sublabel="Segmen Dek Baja Dirakit di Atas Rel Luncur Tebing"
        tone="steel"
        startFrame={V71_CUES.S2_YARD_BADGE_IN}
        endFrame={V71_SCENES.S3_HYDRAULIC.start}
      />

      {/* ==================== SCENE 3: HERO PENGGESER HIDROLIK ==================== */}
      <TechCalloutTag
        label="7 PILAR BETON · PUNCAK P3"
        sublabel="Tumpuan Bercabang-Y Tahan Angin Lembah"
        tone="info"
        startFrame={V71_CUES.S3_PIER_BADGE_IN}
        endFrame={V71_CUES.S3_HYD_BADGE_IN - 4}
      />
      <TechCalloutTag
        label="PENGGESER HIDROLIK + TEFLON"
        sublabel="Cutaway Silinder Pengangkat & Bantalan Geser PTFE"
        tone="amber"
        startFrame={V71_CUES.S3_HYD_BADGE_IN}
        endFrame={V71_CUES.S3_STROKE_BADGE_IN - 4}
      />
      <FloatingBadge
        label="+60 CM / SIKLUS"
        tone="ok"
        startFrame={V71_CUES.S3_STROKE_BADGE_IN}
        endFrame={V71_SCENES.S4_CLOSURE.start}
        fontSize={36}
        pulse
      />

      {/* ==================== SCENE 4: PERTEMUAN PRESISI MILIMETER ==================== */}
      <TechCalloutTag
        label="PELUNCURAN UTARA & SELATAN"
        sublabel="Kedua Ujung Dek Saling Mendekat di Tengah Jurang"
        tone="info"
        startFrame={V71_SCENES.S4_CLOSURE.start + 6}
        endFrame={V71_CUES.S4_LOCK_BADGE_IN - 4}
      />
      <TechCalloutTag
        label="PRESISI MILIMETER · TERSAMBUNG!"
        sublabel="Tepat Mengunci Rapat di Atas Awan Lembah Tarn"
        tone="ok"
        startFrame={V71_CUES.S4_LOCK_BADGE_IN}
        endFrame={V71_SCENES.S5_CLOSING.start}
        pulse
      />

      {/* ==================== SCENE 5: CLOSING GOLDEN HOUR ==================== */}
      <TechCalloutTag
        label="INCREMENTAL LAUNCHING METHOD"
        sublabel="Millau Viaduct · 36.000 Ton Baja · 343 Meter"
        tone="ok"
        startFrame={V71_CUES.S5_FINAL_BADGE_IN}
        endFrame={VIDEO71_TOTAL_FRAMES}
      />
      <CleanCtaPill startFrame={V71_CUES.S5_CTA_POP} />

      {/* Subtitle Karaoke Kontras Tinggi */}
      <KaraokeSubtitleV2 subtitles={SUBTITLES} />
    </AbsoluteFill>
  );
};

export const VIDEO71_FPS_EXPORT = VIDEO71_FPS;
