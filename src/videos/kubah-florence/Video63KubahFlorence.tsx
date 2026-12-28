import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_63.subtitles';
import { FlorenceCityLandscape, FlorenceSkyAndAtmosphere } from './FlorenceEnvironment3D';
import { FlorenceDuomo3D } from './FlorenceDuomo3D';
import {
  CleanCtaPill,
  DomeSidePill,
  FloatingBadge,
  KaraokeSubtitleV2,
  TechCalloutTag,
} from './OverlayUI';
import { V63_COLORS } from './textures';
import { V63_CUES, V63_SCENES, VIDEO63_FPS, VIDEO63_TOTAL_FRAMES } from './timeline';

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

export const Video63KubahFlorence: React.FC = () => {
  const frame = useCurrentFrame();

  /* ---------------- Parameter Animasi Terpadu ---------------- */
  const measureMix =
    frame < V63_SCENES.S2_SCAFFOLD_FAIL.start
      ? ease(frame, V63_CUES.S1_MEASURE_START, V63_CUES.S1_MEASURE_END)
      : ease(frame, V63_SCENES.S2_SCAFFOLD_FAIL.start, V63_SCENES.S2_SCAFFOLD_FAIL.start + 18, 1, 0);

  const scaffoldIn = ease(frame, V63_CUES.S2_SCAFFOLD_IN_START, V63_CUES.S2_SCAFFOLD_IN_END);
  const scaffoldOut = ease(frame, V63_CUES.S2_SCAFFOLD_FADE_START, V63_CUES.S2_SCAFFOLD_FADE_END, 1, 0);
  const scaffoldMix = scaffoldIn * scaffoldOut;
  const scaffoldRedMix = ease(frame, V63_CUES.S2_SCAFFOLD_RED_START, V63_CUES.S2_SCAFFOLD_RED_END);
  const crossRedMix =
    frame < V63_CUES.S2_SCAFFOLD_FADE_START
      ? ease(frame, V63_CUES.S2_SCAFFOLD_RED_START + 8, V63_CUES.S2_SCAFFOLD_RED_END)
      : ease(frame, V63_CUES.S2_SCAFFOLD_FADE_START, V63_CUES.S2_SCAFFOLD_FADE_END, 1, 0);

  // Buka/tutup True Front-Open Cutaway (Scene 3 & 4 terbuka penuh, Scene 5 menutup utuh)
  const cutawayOpen = ease(frame, V63_CUES.S3_CUTAWAY_OPEN, V63_CUES.S3_CUTAWAY_FULL);
  const cutawayClose = ease(frame, V63_CUES.S5_CLOSE_START, V63_CUES.S5_CLOSE_END, 1, 0);
  const cutawayMix = frame < V63_SCENES.S5_CLOSING.start ? cutawayOpen : cutawayClose;

  // Kemajuan pembangunan kubah ganda bata terakota (0 -> 0.88 di Scene 3 -> 1.0 utuh di Scene 5)
  const buildMain = ease(frame, V63_CUES.S3_DOME_BUILD_START, V63_CUES.S3_DOME_BUILD_END, 0, 0.88);
  const buildFinish = ease(frame, V63_CUES.S5_CLOSE_START, V63_CUES.S5_CLOSE_END, 0.88, 1.0);
  const domeBuildProgress = frame < V63_SCENES.S5_CLOSING.start ? buildMain : buildFinish;

  // Cincin pengikat batu & balok kayu berpendar emas
  const chainGlowMix = ease(frame, V63_CUES.S3_CHAIN_GLOW_START, V63_CUES.S3_CHAIN_GLOW_END);

  // Panah gaya dorong keluar -> hijau aman saat rantai mengunci
  const thrustVisible = frame >= V63_CUES.S3_THRUST_RED_IN && frame < V63_SCENES.S4_HERRINGBONE.start;
  const thrustSafeMix = ease(frame, V63_CUES.S3_THRUST_SAFE_START, V63_CUES.S3_THRUST_SAFE_END);

  // Patch 3D Hero Pola Bata Tulang Ikan / Herringbone (Scene 4 Close-Up)
  const herringboneVisible = frame >= V63_SCENES.S4_HERRINGBONE.start - 10 && frame < V63_SCENES.S5_CLOSING.start + 12;
  const herringboneProgress = ease(frame, V63_CUES.S4_BRICK_START, V63_CUES.S4_BRICK_END);

  // Lentera marmer & bola emas puncak (Scene 5)
  const lanternProgress = ease(frame, V63_CUES.S5_LANTERN_START, V63_CUES.S5_LANTERN_END);

  // Golden Hour senja Florence (Scene 5)
  const goldenMix = ease(frame, V63_CUES.S5_GOLDEN_START, V63_CUES.S5_GOLDEN_END);

  /* ---------------- Koreografi Kamera 5 Scene (Standar Visual V3 9:16) ---------------- */
  let camPos: Vec3 = [14.0, 14.5, 22.0];
  let lookAt: Vec3 = [-1.2, 6.2, 0.0];
  let fov = 50;

  if (frame < V63_SCENES.S2_SCAFFOLD_FAIL.start) {
    // Scene 1: Kamera udara meluncur di atas kota Florence menuju drum oktagonal yang bolong
    const t = ease(frame, 0, V63_SCENES.S2_SCAFFOLD_FAIL.start);
    const angle = lerp(0.58, 0.14, t);
    const radius = lerp(26.0, 15.8, t);
    camPos = [Math.sin(angle) * radius, lerp(16.8, 12.6, t), Math.cos(angle) * radius];
    lookAt = [lerp(-2.2, 0.0, t), lerp(5.4, 7.2, t), 0.0];
    fov = lerp(52, 48, t);
  } else if (frame < V63_SCENES.S3_CUTAWAY_DOUBLE_DOME.start) {
    // Scene 2: Sudut serong dramatis menyorot perancah kayu raksasa yang memerah + silang X
    const t = ease(frame, V63_SCENES.S2_SCAFFOLD_FAIL.start, V63_SCENES.S3_CUTAWAY_DOUBLE_DOME.start);
    camPos = [lerp(3.2, 1.4, t), lerp(12.2, 10.6, t), lerp(16.2, 15.6, t)];
    lookAt = [0.0, lerp(6.8, 5.8, t), 0.0];
    fov = lerp(48, 46, t);
  } else if (frame < V63_SCENES.S4_HERRINGBONE.start) {
    // Scene 3: True Front-Open Cutaway — Kubah ganda berongga & cincin pengikat emas
    const tEnter = ease(frame, V63_SCENES.S3_CUTAWAY_DOUBLE_DOME.start, V63_CUES.S3_CUTAWAY_FULL + 24);
    const tRing = ease(frame, V63_CUES.S3_CHAIN_BADGE_IN - 12, V63_SCENES.S4_HERRINGBONE.start);
    camPos = [
      lerp(1.4, -0.4, tEnter) + lerp(0, 1.2, tRing),
      lerp(10.6, 10.4, tEnter) + lerp(0, -0.4, tRing),
      lerp(15.6, 14.8, tEnter) + lerp(0, 0.6, tRing),
    ];
    lookAt = [0.0, lerp(5.8, 9.8, tEnter) + lerp(0, -0.35, tRing), -0.4];
    fov = lerp(46, 48, tEnter);
  } else if (frame < V63_SCENES.S5_CLOSING.start) {
    // Scene 4: Close-Up ke lengkungan dalam utara (-Z) tempat bata tulang ikan mengunci naik!
    const tZoom = ease(frame, V63_CUES.S4_ZOOM_START, V63_CUES.S4_ZOOM_END);
    const tTrack = ease(frame, V63_CUES.S4_BRICK_START, V63_CUES.S4_BRICK_END);
    camPos = [
      lerp(0.8, 0.2, tZoom) + lerp(0, -0.35, tTrack),
      lerp(10.0, 9.4, tZoom) + lerp(0, 1.4, tTrack),
      lerp(15.2, 6.2, tZoom) + lerp(0, -0.4, tTrack),
    ];
    lookAt = [0.0, lerp(9.45, 9.85, tZoom) + lerp(0, 1.3, tTrack), -2.4];
    fov = lerp(48, 44, tZoom);
  } else {
    // Scene 5: Golden Hour Orbit megah mengelilingi Kubah Duomo Florence yang utuh!
    const tOrbit = interpolate(frame, [V63_SCENES.S5_CLOSING.start, VIDEO63_TOTAL_FRAMES], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.quad),
    });
    const angle = lerp(-0.48, 0.56, tOrbit);
    const radius = lerp(21.5, 25.5, tOrbit);
    camPos = [Math.sin(angle) * radius, lerp(11.8, 15.2, tOrbit), Math.cos(angle) * radius];
    lookAt = [lerp(-0.8, -1.6, tOrbit), lerp(8.4, 9.6, tOrbit), 0.0];
    fov = 50;
  }

  // Warna langit, kabut cakrawala, dan pencahayaan siang Tuscany -> Golden Hour
  const fogColor = new THREE.Color(V63_COLORS.fogDay)
    .lerp(new THREE.Color(V63_COLORS.fogGold), goldenMix)
    .getStyle();
  const bgColor = new THREE.Color(V63_COLORS.skyDayMid)
    .lerp(new THREE.Color(V63_COLORS.skyGoldHorizon), goldenMix)
    .getStyle();
  const hemiSky = new THREE.Color('#CBE4FF').lerp(new THREE.Color('#FFD29A'), goldenMix).getStyle();
  const hemiGround = new THREE.Color('#6D7356').lerp(new THREE.Color('#704C38'), goldenMix).getStyle();
  const sunColor = new THREE.Color('#FFF8E7').lerp(new THREE.Color('#FFB164'), goldenMix).getStyle();

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor }}>
      {/* VO Utama (Volume 1.0) */}
      <Audio src={staticFile(AUDIO_SRC)} volume={1.0} />

      {/* BGM Pulse Halus (fade out bersih 14 frame terakhir) */}
      <Audio
        src={staticFile('audio/sfx_v2/bgm_pulse.mp3')}
        loop
        volume={(f) => {
          const endFade = interpolate(f, [VIDEO63_TOTAL_FRAMES - 14, VIDEO63_TOTAL_FRAMES], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return 0.08 * endFade;
        }}
      />

      {/* Scene 1 SFX */}
      <Sequence from={V63_CUES.S1_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V63_CUES.S1_MEASURE_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>

      {/* Scene 2 SFX (Perancah Mustahil) */}
      <Sequence from={V63_CUES.S2_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.4} />
      </Sequence>
      <Sequence from={V63_CUES.S2_CROSS_POP_SFX} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.44} />
      </Sequence>

      {/* Scene 3 SFX (Cutaway Kubah Ganda + Rantai Emas) */}
      <Sequence from={V63_CUES.S3_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V63_CUES.S3_DOUBLE_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V63_CUES.S3_CHAIN_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V63_CUES.S3_HOOP_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>

      {/* Scene 4 SFX (Pop ritmis saat bata tulang ikan mengunci!) */}
      <Sequence from={V63_CUES.S4_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.4} />
      </Sequence>
      {[V63_CUES.S4_POP_1, V63_CUES.S4_POP_2, V63_CUES.S4_POP_3, V63_CUES.S4_POP_4, V63_CUES.S4_POP_5].map(
        (sf, idx) => (
          <Sequence key={idx} from={sf} durationInFrames={10}>
            <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.34} />
          </Sequence>
        )
      )}

      {/* Scene 5 SFX (Closing Golden Hour + CTA) */}
      <Sequence from={V63_CUES.S5_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V63_CUES.S5_CTA_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>

      {/* Kanvas 3D Kota Florence & Duomo Brunelleschi (Ramah --gl=swangle) */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [14.0, 14.5, 22.0], fov: 50, near: 0.1, far: 300 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[bgColor]} />
        <fog attach="fog" args={[fogColor, 38, 146]} />

        {/* Lighting Tuscany Hangat -> Golden Hour */}
        <hemisphereLight args={[hemiSky, hemiGround, lerp(1.24, 0.94, goldenMix)]} />
        <directionalLight
          position={[lerp(20, -24, goldenMix), lerp(24, 10.5, goldenMix), lerp(18, 12, goldenMix)]}
          intensity={lerp(1.88, 2.08, goldenMix)}
          color={sunColor}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={2}
          shadow-camera-far={82}
          shadow-camera-left={-22}
          shadow-camera-right={22}
          shadow-camera-top={22}
          shadow-camera-bottom={-14}
          shadow-bias={-0.0005}
        />
        <directionalLight
          position={[-16, 12, 16]}
          intensity={lerp(0.68, 0.72, goldenMix)}
          color={goldenMix > 0.4 ? '#FDBA74' : '#E0F2FE'}
        />
        {/* Cahaya isi lembut di bagian depan cutaway supaya rongga kubah ganda & bata tulang ikan tajam */}
        <directionalLight position={[0, 10, 18]} intensity={cutawayMix * 0.62} color="#FFF4E0" />

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

        <FlorenceSkyAndAtmosphere frame={frame} goldenMix={goldenMix} />
        <FlorenceCityLandscape goldenMix={goldenMix} />
        <FlorenceDuomo3D
          frame={frame}
          measureMix={measureMix}
          scaffoldMix={scaffoldMix}
          scaffoldRedMix={scaffoldRedMix}
          crossRedMix={crossRedMix}
          cutawayMix={cutawayMix}
          domeBuildProgress={domeBuildProgress}
          chainGlowMix={chainGlowMix}
          thrustVisible={thrustVisible}
          thrustSafeMix={thrustSafeMix}
          herringboneVisible={herringboneVisible}
          herringboneProgress={herringboneProgress}
          lanternProgress={lanternProgress}
        />
      </ThreeCanvas>

      {/* ==================== SCENE 1: HOOK KATEDRAL BOLONG ==================== */}
      <FloatingBadge
        label="FLORENCE · ITALIA"
        tone="marble"
        startFrame={V63_CUES.S1_CITY_BADGE_IN}
        endFrame={V63_CUES.S1_MEASURE_BADGE_IN - 4}
        y={204}
        fontSize={34}
      />
      <TechCalloutTag
        label="DIAMETER 45 M · 100+ TAHUN BOLONG"
        sublabel="Santa Maria del Fiore Dibiarkan Tanpa Atap"
        tone="amber"
        startFrame={V63_CUES.S1_MEASURE_BADGE_IN}
        endFrame={V63_SCENES.S2_SCAFFOLD_FAIL.start}
        y={202}
        pulse
      />

      {/* ==================== SCENE 2: PERANCAH KAYU MUSTAHIL ==================== */}
      <FloatingBadge
        label="SETINGGI 20 LANTAI"
        tone="slate"
        startFrame={V63_CUES.S2_HEIGHT_BADGE_IN}
        endFrame={V63_CUES.S2_FAIL_BADGE_IN - 4}
        y={204}
        fontSize={33}
      />
      <TechCalloutTag
        label="PERANCAH KAYU MUSTAHIL"
        sublabel="Nggak Ada Cukup Pohon di Seluruh Italia"
        tone="danger"
        startFrame={V63_CUES.S2_FAIL_BADGE_IN}
        endFrame={V63_SCENES.S3_CUTAWAY_DOUBLE_DOME.start}
        y={202}
        pulse
      />

      {/* ==================== SCENE 3: KUBAH GANDA & RANTAI PENAHAN ==================== */}
      <TechCalloutTag
        label="FILIPPO BRUNELLESCHI"
        sublabel="Tukang Emas · Bukan Lulusan Arsitektur"
        tone="gold"
        startFrame={V63_CUES.S3_NAME_BADGE_IN}
        endFrame={V63_CUES.S3_TRICK_BADGE_IN - 4}
        y={204}
      />
      <FloatingBadge
        label="3 TRIK TEKNIK JENIUS"
        tone="info"
        startFrame={V63_CUES.S3_TRICK_BADGE_IN}
        endFrame={V63_CUES.S3_DOUBLE_BADGE_IN - 4}
        y={204}
        fontSize={34}
        pulse
      />
      <FloatingBadge
        label="KUBAH GANDA BERONGGA"
        tone="terracotta"
        startFrame={V63_CUES.S3_DOUBLE_BADGE_IN}
        endFrame={V63_CUES.S3_CHAIN_BADGE_IN - 4}
        y={204}
        fontSize={33}
        pulse
      />
      <DomeSidePill
        label="KUBAH DALAM (STRUKTUR)"
        tone="gold"
        startFrame={V63_CUES.S3_INNER_LABEL_IN}
        endFrame={V63_CUES.S3_CHAIN_BADGE_IN}
        x={34}
        y={745}
        side="left"
      />
      <DomeSidePill
        label="KUBAH LUAR (PELINDUNG)"
        tone="terracotta"
        startFrame={V63_CUES.S3_OUTER_LABEL_IN}
        endFrame={V63_CUES.S3_CHAIN_BADGE_IN}
        x={34}
        y={920}
        side="right"
      />

      <TechCalloutTag
        label="RANTAI BATU & BALOK KAYU"
        sublabel="Mengikat Keliling Dalam Dinding Kubah"
        tone="gold"
        startFrame={V63_CUES.S3_CHAIN_BADGE_IN}
        endFrame={V63_CUES.S3_HOOP_BADGE_IN - 4}
        y={202}
      />
      <FloatingBadge
        label="HOOP TENSION TERKENDALI"
        tone="ok"
        startFrame={V63_CUES.S3_HOOP_BADGE_IN}
        endFrame={V63_SCENES.S4_HERRINGBONE.start}
        y={204}
        fontSize={32}
        pulse
      />

      {/* ==================== SCENE 4: POLA BATA TULANG IKAN ==================== */}
      <TechCalloutTag
        label="POLA TULANG IKAN / HERRINGBONE"
        sublabel="Bata Vertikal Mengunci Deretan Horizontal"
        tone="terracotta"
        startFrame={V63_CUES.S4_BADGE_IN}
        endFrame={V63_CUES.S4_LOCK_BADGE_IN - 4}
        y={202}
        pulse
      />
      <FloatingBadge
        label="SALING MENGUNCI SENDIRI"
        tone="ok"
        startFrame={V63_CUES.S4_LOCK_BADGE_IN}
        endFrame={V63_SCENES.S5_CLOSING.start}
        y={204}
        fontSize={33}
        pulse
      />

      {/* ==================== SCENE 5: CLOSING GOLDEN HOUR ==================== */}
      <FloatingBadge
        label="IDE DARI LUAR BIDANG?"
        tone="amber"
        startFrame={V63_CUES.S5_QUESTION_BADGE_IN}
        endFrame={VIDEO63_TOTAL_FRAMES}
        y={202}
        fontSize={33}
      />
      <CleanCtaPill startFrame={V63_CUES.S5_CTA_POP} />

      {/* Subtitle Karaoke Kontras Tinggi (Outdoor-Ready) */}
      <KaraokeSubtitleV2 subtitles={SUBTITLES} />
    </AbsoluteFill>
  );
};

export const VIDEO63_FPS_EXPORT = VIDEO63_FPS;
