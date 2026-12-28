import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_67.subtitles';
import { SydneyHarbourEnvironment, SydneySkyAndAtmosphere } from './SydneyEnvironment3D';
import { SydneyOperaHouse3D } from './SydneyOperaHouse3D';
import { CleanCtaPill, FloatingBadge, KaraokeSubtitleV2, TechCalloutTag } from './OverlayUI';
import { V67_COLORS } from './textures';
import { V67_CUES, V67_SCENES, VIDEO67_FPS, VIDEO67_TOTAL_FRAMES } from './timeline';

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

export const Video67SydneyOperaHouse: React.FC = () => {
  const frame = useCurrentFrame();

  /* ---------------- Parameter Transisi Visual 4 Scene ---------------- */
  // Scene 1: Garis kurva merah kacau & cetakan satu pakai
  const warpIn = ease(frame, V67_CUES.S1_WARP_IN_START, V67_CUES.S1_WARP_IN_END);
  const warpOut = ease(frame, V67_SCENES.S2_SPHERE.start - 20, V67_SCENES.S2_SPHERE.start + 15, 1, 0);
  const warpMix = frame < V67_SCENES.S2_SPHERE.start - 20 ? warpIn : warpOut;

  const moldsIn = ease(frame, V67_CUES.S1_MOLDS_IN_START, V67_CUES.S1_MOLDS_IN_END);
  const moldsOut = ease(frame, V67_SCENES.S2_SPHERE.start - 15, V67_SCENES.S2_SPHERE.start + 15, 1, 0);
  const moldsMix = frame < V67_SCENES.S2_SPHERE.start - 15 ? moldsIn : moldsOut;

  // Scene 2: Bola raksasa R=75m, meridian grid, panah radius, & irisan kulit jeruk meluncur
  const sphereIn = ease(frame, V67_CUES.S2_SPHERE_IN_START, V67_CUES.S2_SPHERE_IN_END);
  const sphereOut = ease(frame, V67_CUES.S2_ASSEMBLE_END - 30, V67_SCENES.S3_CUTAWAY_RIBS.start + 12, 1, 0);
  const sphereMix = frame < V67_CUES.S2_ASSEMBLE_END - 30 ? sphereIn : sphereOut;

  const gridMix = ease(frame, V67_CUES.S2_GRID_IN_START, V67_CUES.S2_GRID_IN_END);
  const sliceT = ease(frame, V67_CUES.S2_SLICE_START, V67_CUES.S2_SLICE_END);
  const radiusMix = ease(frame, V67_CUES.S2_RADIUS_IN_START, V67_CUES.S2_RADIUS_IN_END);
  const assembleT = ease(frame, V67_CUES.S2_ASSEMBLE_START, V67_CUES.S2_ASSEMBLE_END);

  // Scene 3: True Front-Open Cutaway (rusuk beton pracetak + kabel prategang emas + kunci hijau)
  const cutawayOpen = ease(frame, V67_CUES.S3_CUTAWAY_IN_START, V67_CUES.S3_CUTAWAY_IN_END);
  const cutawayClose = ease(frame, V67_CUES.S4_SHELL_CLOSE_START, V67_CUES.S4_SHELL_CLOSE_END, 1, 0);
  const cutawayMix = frame < V67_CUES.S4_SHELL_CLOSE_START ? cutawayOpen : cutawayClose;

  const ribsRiseT = ease(frame, V67_CUES.S3_RIBS_RISE_START, V67_CUES.S3_RIBS_RISE_END);
  const cablesT = ease(frame, V67_CUES.S3_CABLES_START, V67_CUES.S3_CABLES_END);
  const lockT = ease(frame, V67_CUES.S3_LOCK_START, V67_CUES.S3_LOCK_END);

  // Opasitas cangkang utama Opera House:
  // - Scene 1: 100% solid
  // - Scene 2: memudar sementara saat irisan bola diperagakan lalu muncul penuh saat tersusun
  // - Scene 3: diredupkan tipis di belakang agar cutaway rusuk beton 100% fokus tanpa tertutup!
  // - Scene 4: kembali 100% berkilau saat Golden Hour
  let mainHouseOpacity = 1.0;
  if (frame >= V67_SCENES.S2_SPHERE.start && frame < V67_SCENES.S3_CUTAWAY_RIBS.start) {
    const fadeOut = ease(frame, V67_SCENES.S2_SPHERE.start, V67_CUES.S2_SPHERE_IN_END, 1, 0.14);
    const fadeIn = ease(frame, V67_CUES.S2_ASSEMBLE_START + 25, V67_CUES.S2_ASSEMBLE_END, 0.14, 1);
    mainHouseOpacity = frame < V67_CUES.S2_ASSEMBLE_START + 25 ? fadeOut : fadeIn;
  } else if (frame >= V67_SCENES.S3_CUTAWAY_RIBS.start && frame < V67_CUES.S4_SHELL_CLOSE_END) {
    const dim = ease(frame, V67_CUES.S3_CUTAWAY_IN_START, V67_CUES.S3_CUTAWAY_IN_END, 1, 0.18);
    const restore = ease(frame, V67_CUES.S4_SHELL_CLOSE_START, V67_CUES.S4_SHELL_CLOSE_END, 0.18, 1);
    mainHouseOpacity = frame < V67_CUES.S4_SHELL_CLOSE_START ? dim : restore;
  }

  // Transisi Golden Hour Sydney Harbour (Scene 4)
  const goldMix = ease(frame, V67_CUES.S4_GOLD_SKY_START, V67_CUES.S4_GOLD_SKY_END);

  /* ---------------- Koreografi Kamera 4 Scene (9:16 Frustum-Verified) ---------------- */
  let camPos: Vec3 = [18, 16, 52];
  let lookAt: Vec3 = [0, 6.2, -1.0];
  let fov = 56;

  if (frame < V67_SCENES.S2_SPHERE.start) {
    // Scene 1: Meluncur udara di atas perairan biru Sydney Harbour menuju Bennelong Point
    const t = ease(frame, 0, V67_SCENES.S2_SPHERE.start);
    camPos = [lerp(18.0, -14.5, t), lerp(16.5, 13.0, t), lerp(53.0, 44.0, t)];
    lookAt = [lerp(0.0, 0.4, t), lerp(6.2, 6.6, t), lerp(-1.5, 0.5, t)];
    fov = lerp(57, 54, t);
  } else if (frame < V67_SCENES.S3_CUTAWAY_RIBS.start) {
    // Scene 2: Mundur sedikit & mendongak heroik memperlihatkan bola raksasa R=75m + potongan meluncur ke podium
    const tIn = ease(frame, V67_SCENES.S2_SPHERE.start, V67_CUES.S2_SPHERE_IN_END + 24);
    const tTrack = ease(frame, V67_CUES.S2_ASSEMBLE_START, V67_CUES.S2_ASSEMBLE_END);
    camPos = [
      lerp(-14.5, 7.5, tIn) + lerp(0, -11.0, tTrack),
      lerp(13.0, 15.8, tIn) + lerp(0, -3.2, tTrack),
      lerp(44.0, 49.0, tIn) + lerp(0, -3.0, tTrack),
    ];
    lookAt = [0, lerp(6.6, 12.2, tIn) + lerp(0, -4.6, tTrack), lerp(0.5, 0.0, tIn)];
    fov = lerp(54, 56, tIn);
  } else if (frame < V67_SCENES.S4_CLOSING_GOLD.start) {
    // Scene 3: Zoom rapat ke True Front-Open Cutaway rusuk kipas beton pracetak + kabel emas prategang
    const tZoom = ease(frame, V67_SCENES.S3_CUTAWAY_RIBS.start, V67_CUES.S3_CUTAWAY_IN_END + 18);
    const tPan = ease(frame, V67_CUES.S3_CABLES_START - 20, V67_CUES.S3_LOCK_END);
    camPos = [
      lerp(-3.5, 2.2, tZoom) + lerp(0, -4.8, tPan),
      lerp(12.6, 8.8, tZoom) + lerp(0, 0.6, tPan),
      lerp(46.0, 29.0, tZoom) + lerp(0, 2.4, tPan),
    ];
    lookAt = [0, lerp(7.6, 7.0, tZoom), lerp(0.0, 4.2, tZoom)];
    fov = lerp(56, 52, tZoom);
  } else {
    // Scene 4: Mundur & mengorbit elegan mengelilingi Sydney Opera House saat Golden Hour!
    const tOrbit = interpolate(
      frame,
      [V67_SCENES.S4_CLOSING_GOLD.start, VIDEO67_TOTAL_FRAMES],
      [0, 1],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad) }
    );
    const orbitAngle = lerp(-0.18, 0.56, tOrbit);
    const orbitRadius = lerp(34.0, 54.0, tOrbit);
    camPos = [
      Math.sin(orbitAngle) * orbitRadius,
      lerp(10.5, 19.0, tOrbit),
      Math.cos(orbitAngle) * orbitRadius,
    ];
    lookAt = [0, lerp(6.8, 6.4, tOrbit), lerp(2.0, -3.5, tOrbit)];
    fov = lerp(52, 57, tOrbit);
  }

  const fogColor = new THREE.Color(V67_COLORS.fogDay)
    .lerp(new THREE.Color(V67_COLORS.fogGold), goldMix)
    .getStyle();
  const bgColor = new THREE.Color(V67_COLORS.skyDayHorizon)
    .lerp(new THREE.Color(V67_COLORS.skyGoldHorizon), goldMix)
    .getStyle();
  const hemiSky = new THREE.Color('#D4ECFF')
    .lerp(new THREE.Color('#FFD29E'), goldMix)
    .getStyle();
  const sunColor = new THREE.Color('#FFFBF0')
    .lerp(new THREE.Color('#FFAF61'), goldMix)
    .getStyle();

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor }}>
      {/* VO Utama (Volume 1.0) */}
      <Audio src={staticFile(AUDIO_SRC)} volume={1.0} />

      {/* BGM Pulse Halus (fade out bersih 14 frame terakhir) */}
      <Audio
        src={staticFile('audio/sfx_v2/bgm_pulse.mp3')}
        loop
        volume={(f) => {
          const endFade = interpolate(f, [VIDEO67_TOTAL_FRAMES - 14, VIDEO67_TOTAL_FRAMES], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return 0.08 * endFade;
        }}
      />

      {/* Scene 1 SFX */}
      <Sequence from={V67_CUES.S1_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V67_CUES.S1_WARP_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V67_CUES.S1_COST_IMPACT_SFX} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.42} />
      </Sequence>

      {/* Scene 2 SFX (Irisan Satu Bola & Pop Ritmis) */}
      <Sequence from={V67_CUES.S2_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V67_CUES.S2_SLICE_POP_1} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V67_CUES.S2_SLICE_POP_2} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.40} />
      </Sequence>
      <Sequence from={V67_CUES.S2_SLICE_POP_3} durationInFrames={10}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V67_CUES.S2_ASSEMBLE_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.45} />
      </Sequence>

      {/* Scene 3 SFX (Rusuk Pracetak & Kabel Baja Prategang) */}
      <Sequence from={V67_CUES.S3_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V67_CUES.S3_RIBS_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>
      <Sequence from={V67_CUES.S3_CABLES_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.44} />
      </Sequence>
      <Sequence from={V67_CUES.S3_LOCK_IMPACT_SFX} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.48} />
      </Sequence>

      {/* Scene 4 SFX (Closing Golden Hour + CTA) */}
      <Sequence from={V67_CUES.S4_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V67_CUES.S4_CTA_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.46} />
      </Sequence>

      {/* Kanvas 3D Sydney Harbour & Sydney Opera House (Ramah --gl=swangle) */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [18, 16.5, 53], fov: 57, near: 0.1, far: 440 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[bgColor]} />
        <fog attach="fog" args={[fogColor, 76, 215]} />

        <hemisphereLight args={[hemiSky, '#3D6E8C', 1.28]} />
        <directionalLight
          position={[lerp(28, -32, goldMix), lerp(34, 15, goldMix), 28]}
          intensity={1.9 + goldMix * 0.28}
          color={sunColor}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={2}
          shadow-camera-far={110}
          shadow-camera-left={-32}
          shadow-camera-right={32}
          shadow-camera-top={26}
          shadow-camera-bottom={-10}
          shadow-bias={-0.0005}
        />
        <directionalLight
          position={[-24, 16, 20]}
          intensity={0.68 + goldMix * 0.25}
          color={goldMix > 0.3 ? '#FDE68A' : '#CFE8FF'}
        />
        {/* Cahaya isi khusus potongan cutaway agar rusuk pracetak & kabel emas sangat tajam */}
        <directionalLight
          position={[0, 10, 32]}
          intensity={cutawayMix * 0.78}
          color="#FFF8E7"
        />

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

        <SydneySkyAndAtmosphere frame={frame} goldMix={goldMix} />
        <SydneyHarbourEnvironment frame={frame} goldMix={goldMix} />
        <SydneyOperaHouse3D
          frame={frame}
          warpMix={warpMix}
          moldsMix={moldsMix}
          sphereMix={sphereMix}
          gridMix={gridMix}
          sliceT={sliceT}
          radiusMix={radiusMix}
          assembleT={assembleT}
          mainHouseOpacity={mainHouseOpacity}
          cutawayMix={cutawayMix}
          ribsRiseT={ribsRiseT}
          cablesT={cablesT}
          lockT={lockT}
          goldMix={goldMix}
        />
      </ThreeCanvas>

      {/* ==================== SCENE 1: HOOK OUTDOOR SYDNEY HARBOUR ==================== */}
      <TechCalloutTag
        label="SYDNEY OPERA HOUSE · 1957"
        sublabel="Desain Atap Layar Ikonik di Bennelong Point"
        tone="info"
        startFrame={V67_CUES.S1_TITLE_BADGE_IN}
        endFrame={V67_CUES.S1_WARP_BADGE_IN - 4}
        y={202}
      />
      <TechCalloutTag
        label="KELENGKUNGAN BEDA-BEDA"
        sublabel="Sempat Dianggap Mustahil Dicetak!"
        tone="danger"
        startFrame={V67_CUES.S1_WARP_BADGE_IN}
        endFrame={V67_CUES.S1_MOLDS_BADGE_IN - 4}
        y={202}
        pulse
      />
      <TechCalloutTag
        label="1 CETAKAN = 1 CANGKANG"
        sublabel="Dibuat Satu per Satu Lalu Dibuang"
        tone="amber"
        startFrame={V67_CUES.S1_MOLDS_BADGE_IN}
        endFrame={V67_CUES.S1_COST_BADGE_IN - 4}
        y={202}
      />
      <FloatingBadge
        label="BIAYA MELEDAK & MACET!"
        tone="danger"
        startFrame={V67_CUES.S1_COST_BADGE_IN}
        endFrame={V67_SCENES.S2_SPHERE.start}
        y={204}
        fontSize={33}
        pulse
      />

      {/* ==================== SCENE 2: SOLUSI GEOMETRI "IRISAN SATU BOLA" ==================== */}
      <TechCalloutTag
        label="IDE JØRN UTZON · KULIT JERUK"
        sublabel="Diiris dari Permukaan Satu Bola Raksasa"
        tone="amber"
        startFrame={V67_CUES.S2_ORANGE_BADGE_IN}
        endFrame={V67_CUES.S2_RADIUS_BADGE_IN - 4}
        y={202}
      />
      <TechCalloutTag
        label="JARI-JARI 75 METER"
        sublabel="Semua Cangkang Punya Kelengkungan Sama!"
        tone="ice"
        startFrame={V67_CUES.S2_RADIUS_BADGE_IN}
        endFrame={V67_CUES.S2_UNIFORM_BADGE_IN - 4}
        y={202}
        pulse
      />
      <FloatingBadge
        label="KELENGKUNGAN SERAGAM!"
        tone="ok"
        startFrame={V67_CUES.S2_UNIFORM_BADGE_IN}
        endFrame={V67_SCENES.S3_CUTAWAY_RIBS.start}
        y={204}
        fontSize={32}
      />

      {/* ==================== SCENE 3: TRUE FRONT-OPEN CUTAWAY ==================== */}
      <TechCalloutTag
        label="2.194 SEGMEN PRACETAK"
        sublabel="Dicetak dari Beberapa Cetakan Berulang!"
        tone="steel"
        startFrame={V67_CUES.S3_RIBS_BADGE_IN}
        endFrame={V67_CUES.S3_CABLES_BADGE_IN - 4}
        y={202}
        pulse
      />
      <TechCalloutTag
        label="350 KM KABEL BAJA PRATEGANG"
        sublabel="Dijahit Rapat Menembus Rusuk Beton"
        tone="gold"
        startFrame={V67_CUES.S3_CABLES_BADGE_IN}
        endFrame={V67_CUES.S3_LOCK_BADGE_IN - 4}
        y={202}
        pulse
      />
      <TechCalloutTag
        label="POST-TENSIONED LOCK"
        sublabel="Cangkang Ikonik Kokoh Sampai Hari Ini!"
        tone="ok"
        startFrame={V67_CUES.S3_LOCK_BADGE_IN}
        endFrame={V67_SCENES.S4_CLOSING_GOLD.start}
        y={202}
        pulse
      />

      {/* ==================== SCENE 4: CLOSING GOLDEN HOUR ==================== */}
      <FloatingBadge
        label="ARSITEK VS INSINYUR?"
        tone="amber"
        startFrame={V67_CUES.S4_QUESTION_BADGE_IN}
        endFrame={VIDEO67_TOTAL_FRAMES}
        y={202}
        fontSize={33}
      />
      <CleanCtaPill startFrame={V67_CUES.S4_CTA_POP} />

      {/* Subtitle Karaoke Kontras Tinggi (Outdoor-Ready) */}
      <KaraokeSubtitleV2 subtitles={SUBTITLES} />
    </AbsoluteFill>
  );
};

export const VIDEO67_FPS_EXPORT = VIDEO67_FPS;
