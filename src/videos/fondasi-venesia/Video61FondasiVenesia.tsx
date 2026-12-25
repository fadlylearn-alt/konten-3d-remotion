import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_61.subtitles';
import {
  CleanCtaPill,
  FloatingBadge,
  KaraokeSubtitleV2,
  StrataSidePill,
  TechCalloutTag,
} from './OverlayUI';
import { VeniceLagoonAndTown, VeniceSkyAndAtmosphere } from './VeniceEnvironment3D';
import { VeniceBasilicaHero } from './VeniceFoundation3D';
import { V61_COLORS } from './textures';
import { V61_CUES, V61_SCENES, VIDEO61_FPS, VIDEO61_TOTAL_FRAMES } from './timeline';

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

export const Video61FondasiVenesia: React.FC = () => {
  const frame = useCurrentFrame();

  // Transisi buka/tutup True Front-Open Cutaway bawah air
  const cutawayOpen = ease(frame, V61_CUES.S2_CUTAWAY_OPEN, V61_CUES.S2_CUTAWAY_FULL);
  const cutawayClose = ease(frame, V61_CUES.S5_CUTAWAY_CLOSE_START, V61_CUES.S5_CUTAWAY_CLOSE_END, 1, 0);
  const cutawayMix = frame < V61_CUES.S5_CUTAWAY_CLOSE_START ? cutawayOpen : cutawayClose;

  // Transisi cahaya siang Mediterania -> Golden Hour senja di Scene 5
  const goldenMix = ease(frame, V61_CUES.S5_GOLDEN_START, V61_CUES.S5_GOLDEN_END);

  /* ---------------- Koreografi Kamera 5 Scene (Standar Visual V3 9:16) ---------------- */
  let camPos: Vec3 = [4.8, 2.35, 14.8];
  let lookAt: Vec3 = [0.2, 3.6, -2.0];
  let fov = 48;

  if (frame < V61_SCENES.S2_CUTAWAY.start) {
    // Scene 1: Hook Outdoor — meluncur rendah di atas kanal biru-toska menuju gereja kubah & deretan palazzo
    const t = ease(frame, 0, V61_SCENES.S2_CUTAWAY.start);
    const angle = lerp(0.32, -0.14, t);
    const radius = lerp(15.4, 12.6, t);
    camPos = [Math.sin(angle) * radius, lerp(2.6, 1.95, t), Math.cos(angle) * radius];
    lookAt = [lerp(0.5, 0.0, t), lerp(3.55, 3.1, t), -1.8];
    fov = lerp(49, 46, t);
  } else if (frame < V61_SCENES.S3_LAYERS.start) {
    // Scene 2: Menyelam ke True Front-Open Cutaway bawah air (tanpa halangan depan!)
    const tDive = ease(frame, V61_SCENES.S2_CUTAWAY.start, V61_CUES.S2_CUTAWAY_FULL + 32);
    const tTrack = ease(frame, V61_CUES.S2_PILES_WAVE_START + 40, V61_SCENES.S3_LAYERS.start);
    camPos = [
      lerp(-1.6, 0.25, tDive) + lerp(0, -0.35, tTrack),
      lerp(1.95, -1.85, tDive) + lerp(0, -0.65, tTrack),
      lerp(12.6, 11.4, tDive) + lerp(0, -0.7, tTrack),
    ];
    lookAt = [
      0.0,
      lerp(3.1, -1.85, tDive) + lerp(0, -0.55, tTrack),
      lerp(-1.8, -0.25, tDive),
    ];
    fov = 47;
  } else if (frame < V61_SCENES.S4_MINERAL.start) {
    // Scene 3: Naik tipis menyorot garis air — Zatterone, Batu Istria kedap air, dan naiknya dinding bata
    const t = ease(frame, V61_SCENES.S3_LAYERS.start, V61_CUES.S3_ISTRIA_END);
    const tEnd = ease(frame, V61_CUES.S3_ISTRIA_END, V61_SCENES.S4_MINERAL.start);
    camPos = [
      lerp(-0.1, 1.35, t) + lerp(0, -0.55, tEnd),
      lerp(-2.45, -0.15, t) + lerp(0, 0.45, tEnd),
      lerp(10.7, 9.5, t) + lerp(0, 0.65, tEnd),
    ];
    lookAt = [
      0.0,
      lerp(-2.4, -0.25, t) + lerp(0, 0.38, tEnd),
      lerp(-0.25, -0.18, t),
    ];
    fov = 46;
  } else if (frame < V61_SCENES.S5_CLOSING.start) {
    // Scene 4: Close-Up Mineralisasi 3 Tiang Hero di dalam lumpur bawah air tanpa oksigen
    const tZoom = ease(frame, V61_CUES.S4_ZOOM_START, V61_CUES.S4_ZOOM_END);
    const tDrift = ease(frame, V61_CUES.S4_ZOOM_END, V61_SCENES.S5_CLOSING.start);
    camPos = [
      lerp(0.8, 0.0, tZoom) + lerp(0, 0.22, tDrift),
      lerp(0.3, -2.72, tZoom) + lerp(0, -0.12, tDrift),
      lerp(10.1, 5.25, tZoom) + lerp(0, -0.38, tDrift),
    ];
    lookAt = [0.0, lerp(0.13, -2.8, tZoom), 0.16];
    fov = lerp(46, 44, tZoom);
  } else {
    // Scene 5: Naik kembali keluar dari air -> Orbit megah Golden Hour Venesia!
    const tLift = ease(frame, V61_SCENES.S5_CLOSING.start, V61_CUES.S5_CUTAWAY_CLOSE_END + 20);
    const tOrbit = interpolate(frame, [V61_SCENES.S5_CLOSING.start, VIDEO61_TOTAL_FRAMES], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.quad),
    });
    const angle = lerp(-0.22, 0.56, tOrbit);
    const radius = lerp(6.8, 15.6, tLift);
    camPos = [Math.sin(angle) * radius, lerp(-1.2, 4.4, tLift), Math.cos(angle) * radius];
    lookAt = [0.0, lerp(-1.6, 3.3, tLift), -1.8];
    fov = lerp(45, 49, tLift);
  }

  // Warna langit, kabut cakrawala, dan lighting (Mediterania cerah -> Golden Hour hangat)
  const fogColor = new THREE.Color(V61_COLORS.fogDay)
    .lerp(new THREE.Color(V61_COLORS.fogGold), goldenMix)
    .getStyle();
  const bgColor = new THREE.Color(V61_COLORS.skyDayMid)
    .lerp(new THREE.Color(V61_COLORS.skyGoldHorizon), goldenMix)
    .getStyle();
  const hemiSky = new THREE.Color('#BFE0FC').lerp(new THREE.Color('#FFD09A'), goldenMix).getStyle();
  const hemiGround = new THREE.Color('#1B687F').lerp(new THREE.Color('#6D4B3A'), goldenMix).getStyle();
  const sunColor = new THREE.Color('#FFF8E7').lerp(new THREE.Color('#FFB86C'), goldenMix).getStyle();

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor }}>
      {/* VO Utama (Volume 1.0) */}
      <Audio src={staticFile(AUDIO_SRC)} volume={1.0} />

      {/* BGM Pulse Halus (fade out bersih 14 frame terakhir) */}
      <Audio
        src={staticFile('audio/sfx_v2/bgm_pulse.mp3')}
        loop
        volume={(f) => {
          const endFade = interpolate(f, [VIDEO61_TOTAL_FRAMES - 14, VIDEO61_TOTAL_FRAMES], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return 0.08 * endFade;
        }}
      />

      {/* Scene 1 SFX */}
      <Sequence from={V61_CUES.S1_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V61_CUES.S1_MUD_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.36} />
      </Sequence>
      <Sequence from={V61_CUES.S1_NOT_CONCRETE_SFX} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/vine_boom.mp3')} volume={0.32} />
      </Sequence>

      {/* Scene 2 SFX (Cutaway + Pemancangan Ritmis Tiang Alder) */}
      <Sequence from={V61_CUES.S2_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V61_CUES.S2_IMPACT_1} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.34} />
      </Sequence>
      <Sequence from={V61_CUES.S2_POP_1} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.34} />
      </Sequence>
      <Sequence from={V61_CUES.S2_IMPACT_2} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V61_CUES.S2_POP_2} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.36} />
      </Sequence>
      <Sequence from={V61_CUES.S2_IMPACT_3} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V61_CUES.S2_CARANTO_HIT} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.44} />
      </Sequence>

      {/* Scene 3 SFX (Zatterone -> Batu Istria -> Dinding) */}
      <Sequence from={V61_CUES.S3_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V61_CUES.S3_ZATTERONE_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.4} />
      </Sequence>
      <Sequence from={V61_CUES.S3_ISTRIA_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V61_CUES.S3_WALL_IMPACT_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.36} />
      </Sequence>

      {/* Scene 4 SFX (Zoom Mineralisasi) */}
      <Sequence from={V61_CUES.S4_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.4} />
      </Sequence>
      <Sequence from={V61_CUES.S4_MICROBE_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.36} />
      </Sequence>
      <Sequence from={V61_CUES.S4_STONE_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>

      {/* Scene 5 SFX (Closing Golden Hour) */}
      <Sequence from={V61_CUES.S5_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V61_CUES.S5_CTA_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>

      {/* Kanvas 3D Outdoor Venesia Penuh (Ramah --gl=swangle: tanpa Reflector/Bloom/SSAO) */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [4.8, 2.35, 14.8], fov: 48, near: 0.1, far: 260 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[bgColor]} />
        <fog attach="fog" args={[fogColor, 26, 112]} />

        {/* 3-Point Outdoor Lighting (Cerlang Mediterania -> Senja Golden Hour) */}
        <hemisphereLight args={[hemiSky, hemiGround, lerp(1.22, 0.96, goldenMix)]} />
        <directionalLight
          position={[lerp(-12, -20, goldenMix), lerp(18, 9.0, goldenMix), lerp(14, 11, goldenMix)]}
          intensity={lerp(1.82, 2.02, goldenMix)}
          color={sunColor}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={2}
          shadow-camera-far={62}
          shadow-camera-left={-15}
          shadow-camera-right={15}
          shadow-camera-top={16}
          shadow-camera-bottom={-10}
          shadow-bias={-0.0005}
        />
        <directionalLight
          position={[14, 8, 12]}
          intensity={lerp(0.62, 0.7, goldenMix)}
          color={goldenMix > 0.4 ? '#FDBA74' : '#DCEEFF'}
        />
        <directionalLight position={[0, -5, 10]} intensity={cutawayMix * 0.55} color="#BAE6FD" />

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />
        <VeniceSkyAndAtmosphere frame={frame} goldenMix={goldenMix} />
        <VeniceLagoonAndTown frame={frame} cutawayMix={cutawayMix} goldenMix={goldenMix} />
        <VeniceBasilicaHero frame={frame} cutawayMix={cutawayMix} goldenMix={goldenMix} />
      </ThreeCanvas>

      {/* ==================== SCENE 1: HOOK OUTDOOR KANAL VENESIA ==================== */}
      <FloatingBadge
        label="VENESIA · 1.500+ TAHUN"
        tone="amber"
        startFrame={V61_CUES.S1_HERO_BADGE_IN}
        endFrame={V61_CUES.S1_MUD_BADGE_IN - 4}
        y={206}
        fontSize={35}
        pulse
      />
      <FloatingBadge
        label="DI ATAS LUMPUR"
        tone="earth"
        startFrame={V61_CUES.S1_MUD_BADGE_IN}
        endFrame={V61_CUES.S1_NOT_CONCRETE_IN - 4}
        y={206}
        fontSize={36}
        pulse
      />
      <TechCalloutTag
        label="BUKAN BETON MODERN!"
        sublabel="Fondasi Jutaan Batang Pohon di Bawah Air"
        tone="slate"
        startFrame={V61_CUES.S1_NOT_CONCRETE_IN}
        endFrame={V61_SCENES.S2_CUTAWAY.start}
        y={206}
      />

      {/* ==================== SCENE 2: CUTAWAY & PEMANCANGAN TIANG ALDER ==================== */}
      <FloatingBadge
        label="PENAMPANG BAWAH AIR"
        tone="sea"
        startFrame={V61_CUES.S2_CUTAWAY_OPEN + 14}
        endFrame={V61_CUES.S2_PILES_BADGE_IN - 4}
        y={206}
        fontSize={33}
      />
      <FloatingBadge
        label="1 JUTA+ TIANG KAYU ALDER"
        tone="amber"
        startFrame={V61_CUES.S2_PILES_BADGE_IN}
        endFrame={V61_CUES.S2_CARANTO_LABEL_IN - 4}
        y={204}
        fontSize={31}
        pulse
      />
      {/* Tag lapisan stratifikasi samping (maks 2 badge aktif bersamaan di layar) */}
      <StrataSidePill
        label="LUMPUR LUNAK"
        tone="earth"
        startFrame={V61_CUES.S2_MUD_LABEL_IN}
        endFrame={V61_SCENES.S3_LAYERS.start}
        x={44}
        y={840}
        side="right"
      />
      <StrataSidePill
        label="LEMPUNG KERAS CARANTO"
        tone="stone"
        startFrame={V61_CUES.S2_CARANTO_LABEL_IN}
        endFrame={V61_SCENES.S3_LAYERS.start}
        x={44}
        y={1145}
        side="left"
      />

      {/* ==================== SCENE 3: SUSUNAN LAPISAN FONDASI ==================== */}
      <TechCalloutTag
        label="BALOK KAYU ZATTERONE"
        sublabel="Platform Mendatar Pengikat Tiang Pancang"
        tone="earth"
        startFrame={V61_CUES.S3_ZATTERONE_START}
        endFrame={V61_CUES.S3_ISTRIA_START - 4}
        y={206}
      />
      <TechCalloutTag
        label="BATU ISTRIA (KEDAP AIR)"
        sublabel="Menahan Air Laut Naik ke Dinding Bata"
        tone="info"
        startFrame={V61_CUES.S3_ISTRIA_START}
        endFrame={V61_SCENES.S4_MINERAL.start}
        y={206}
        pulse
      />

      {/* ==================== SCENE 4: CLOSE-UP MINERALISASI ==================== */}
      <FloatingBadge
        label="KENAPA NGGAK LAPUK?"
        tone="amber"
        startFrame={V61_CUES.S4_ZOOM_START + 6}
        endFrame={V61_CUES.S4_OXYGEN_BADGE_IN - 4}
        y={206}
        fontSize={34}
      />
      <TechCalloutTag
        label="0% OKSIGEN (ANAEROBIK)"
        sublabel="Jamur & Bakteri Pembusuk Mati"
        tone="danger"
        startFrame={V61_CUES.S4_OXYGEN_BADGE_IN}
        endFrame={V61_CUES.S4_MINERAL_FLOW_START + 8}
        y={204}
        pulse
      />
      <TechCalloutTag
        label="MINERAL AIR LAUT MERESAP"
        sublabel="Masuk Perlahan ke Pori-Pori Kayu"
        tone="sea"
        startFrame={V61_CUES.S4_MINERAL_FLOW_START + 10}
        endFrame={V61_CUES.S4_STONE_BADGE_IN - 4}
        y={204}
      />
      <FloatingBadge
        label="MENGERAS SEPERTI BATU"
        tone="stone"
        startFrame={V61_CUES.S4_STONE_BADGE_IN}
        endFrame={V61_SCENES.S5_CLOSING.start}
        y={206}
        fontSize={34}
        pulse
      />

      {/* ==================== SCENE 5: CLOSING GOLDEN HOUR ORBIT ==================== */}
      <FloatingBadge
        label="LEBIH JENIUS DARI BETON?"
        tone="amber"
        startFrame={V61_CUES.S5_QUESTION_BADGE_IN}
        endFrame={VIDEO61_TOTAL_FRAMES}
        y={202}
        fontSize={33}
      />
      <CleanCtaPill startFrame={V61_CUES.S5_CTA_POP} />

      {/* Subtitle Karaoke Kontras Tinggi (Outdoor-Ready) */}
      <KaraokeSubtitleV2 subtitles={SUBTITLES} />
    </AbsoluteFill>
  );
};

export const VIDEO61_FPS_EXPORT = VIDEO61_FPS;
