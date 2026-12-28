import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_64.subtitles';
import { ChicagoCityLandscape, ChicagoSkyAndAtmosphere } from './ChicagoEnvironment3D';
import { ChicagoHero3D } from './ChicagoHero3D';
import { CleanCtaPill, FloatingBadge, KaraokeSubtitleV2, TechCalloutTag } from './OverlayUI';
import { V64_COLORS } from './textures';
import { V64_CUES, V64_SCENES, VIDEO64_FPS, VIDEO64_TOTAL_FRAMES } from './timeline';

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

export const Video64Chicago1856: React.FC = () => {
  const frame = useCurrentFrame();

  /* ---------------- Parameter Animasi Terpadu ---------------- */
  // Scene 1: Panah elevasi emas +3m naik di samping hotel
  const hookArrowMix =
    frame < V64_SCENES.S2_CUTAWAY_DRAINAGE.start
      ? ease(frame, V64_CUES.S1_ARROW_START, V64_CUES.S1_ARROW_END)
      : ease(frame, V64_SCENES.S2_CUTAWAY_DRAINAGE.start, V64_SCENES.S2_CUTAWAY_DRAINAGE.start + 14, 1, 0);

  // Buka/tutup True Front-Open Cutaway (Scene 2 & 3 terbuka penuh, Scene 4 menutup rapi)
  const cutawayOpen = ease(frame, V64_CUES.S2_CUTAWAY_OPEN_START, V64_CUES.S2_CUTAWAY_OPEN_END);
  const cutawayClose = ease(frame, V64_CUES.S4_CUTAWAY_CLOSE_START, V64_CUES.S4_CUTAWAY_CLOSE_END, 1, 0);
  const cutawayMix = frame < V64_SCENES.S4_CLOSING.start ? cutawayOpen : cutawayClose;

  // Genangan lumpur kotor di jalan lama hilang setelah jalan ditimbun naik
  const puddleOpacity = ease(frame, V64_CUES.S2_FILL_START, V64_CUES.S2_FILL_START + 40, 1, 0);

  // Scene 2A: Garis datar merah "KEMIRINGAN 0% · AIR MACET"
  const slopeFailMix =
    frame < V64_CUES.S2_SLOPE_FAIL_OUT
      ? ease(frame, V64_CUES.S2_SLOPE_FAIL_IN, V64_CUES.S2_SLOPE_FAIL_IN + 24)
      : ease(frame, V64_CUES.S2_SLOPE_FAIL_OUT, V64_CUES.S2_SLOPE_FAIL_OUT + 22, 1, 0);

  // Scene 2B: Pipa drainase modern miring ke Danau Michigan + timbunan tanah/jalan baru + aliran air
  const pipeIn = ease(frame, V64_CUES.S2_PIPE_IN_START, V64_CUES.S2_PIPE_IN_END);
  const pipeOut = ease(frame, V64_CUES.S3_JACKS_REVEAL_START - 45, V64_CUES.S3_JACKS_REVEAL_START - 5, 1, 0);
  const pipeMix = frame < V64_SCENES.S3_SCREW_JACKS_HERO.start ? pipeIn : pipeOut;
  const streetRaiseProgress = ease(frame, V64_CUES.S2_FILL_START, V64_CUES.S2_FILL_END);
  const waterFlowActive =
    frame >= V64_CUES.S2_WATER_FLOW_START && frame < V64_CUES.S3_JACKS_REVEAL_START - 12;

  // Scene 3: Ribuan dongkrak sekrup mengangkat hotel 5 lantai 22.000 ton naik mulus rata sempurna!
  const jacksIn = ease(frame, V64_CUES.S3_JACKS_REVEAL_START, V64_CUES.S3_JACKS_REVEAL_END);
  const jacksOut = ease(frame, V64_CUES.S4_FOUNDATION_START + 20, V64_CUES.S4_FOUNDATION_END, 1, 0);
  const jacksVisibleMix = frame < V64_SCENES.S4_CLOSING.start ? jacksIn : jacksOut;

  const hotelLiftMix = interpolate(
    frame,
    [V64_CUES.S3_HOTEL_LIFT_START, V64_CUES.S3_HOTEL_LIFT_END],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin) }
  );

  // Sudut putar ulir dongkrak sekrup berirama stabil selama pengangkatan
  const jackSpinAngle = interpolate(
    frame,
    [V64_CUES.S3_HOTEL_LIFT_START, V64_CUES.S3_HOTEL_LIFT_END],
    [0, Math.PI * 16],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Lampu hangat jendela hotel stabil menyala (tamu tetap makan & tidur tenang di dalam!)
  const windowWarmMix =
    frame < V64_SCENES.S3_SCREW_JACKS_HERO.start
      ? ease(frame, 0, 60, 0.35, 0.55)
      : ease(frame, V64_SCENES.S3_SCREW_JACKS_HERO.start, V64_CUES.S3_STABLE_BADGE_IN, 0.55, 0.96);

  // Scene 4: Dinding fondasi batu kapur baru & seluruh gedung kota sejajar rata di elevasi baru
  const foundationMix = ease(frame, V64_CUES.S4_FOUNDATION_START, V64_CUES.S4_FOUNDATION_END);
  const neighborRaiseProgress = ease(frame, V64_CUES.S4_NEIGHBOR_RISE_START, V64_CUES.S4_NEIGHBOR_RISE_END);

  // Langit mendung-hangat 1850-an berangsur menjadi sore cerah modern di akhir!
  const clearMix = ease(frame, V64_CUES.S4_CLEAR_SKY_START, V64_CUES.S4_CLEAR_SKY_END);

  /* ---------------- Koreografi Kamera 4 Scene (Standar Visual V3 9:16) ---------------- */
  let camPos: Vec3 = [12.5, 6.2, 16.5];
  let lookAt: Vec3 = [-1.5, 3.6, -1.8];
  let fov = 50;

  if (frame < V64_SCENES.S2_CUTAWAY_DRAINAGE.start) {
    // Scene 1: Hook — Jalanan kota Chicago 1850-an tergenang lumpur, lalu mundur menampilkan gedung naik +3m
    const t = ease(frame, 0, V64_SCENES.S2_CUTAWAY_DRAINAGE.start);
    camPos = [lerp(8.5, 5.2, t), lerp(3.4, 7.6, t), lerp(11.5, 16.8, t)];
    lookAt = [lerp(-2.2, -0.6, t), lerp(1.6, 3.4, t), lerp(-0.5, -2.5, t)];
    fov = lerp(52, 48, t);
  } else if (frame < V64_SCENES.S3_SCREW_JACKS_HERO.start) {
    // Scene 2: True Front-Open Cutaway — Kamera turun lurus sejajar potongan melintang jalan menuju Danau Michigan
    const tEnter = ease(frame, V64_SCENES.S2_CUTAWAY_DRAINAGE.start, V64_CUES.S2_CUTAWAY_OPEN_END + 20);
    const tPan = ease(frame, V64_CUES.S2_PIPE_IN_START - 15, V64_CUES.S2_WATER_FLOW_START + 45);
    camPos = [
      lerp(5.2, 1.8, tEnter) + lerp(0, 1.2, tPan),
      lerp(7.6, 1.9, tEnter) + lerp(0, 0.7, tPan),
      lerp(16.8, 17.6, tEnter) + lerp(0, 1.4, tPan),
    ];
    lookAt = [lerp(-0.6, 0.4, tEnter) + lerp(0, 0.8, tPan), lerp(3.4, 0.65, tEnter) + lerp(0, 0.25, tPan), 3.8];
    fov = lerp(48, 46, tEnter);
  } else if (frame < V64_SCENES.S4_CLOSING.start) {
    // Scene 3: Hero Scene — Fokus ke hotel bata 5 lantai & cutaway rapat ratusan dongkrak sekrup!
    const tEnter = ease(frame, V64_SCENES.S3_SCREW_JACKS_HERO.start, V64_CUES.S3_JACKS_REVEAL_END + 16);
    const tClose = ease(frame, V64_CUES.S3_JACK_BADGE_IN - 20, V64_CUES.S3_STABLE_BADGE_IN + 40);
    const tPull = ease(frame, V64_CUES.S3_STABLE_BADGE_IN + 35, V64_SCENES.S4_CLOSING.start);

    const baseCamX = lerp(3.0, -1.5, tEnter) + lerp(0, 1.8, tClose) + lerp(0, -1.2, tPull);
    const baseCamY = lerp(2.6, 2.8, tEnter) + lerp(0, 0.5, tClose) + lerp(0, 3.6, tPull);
    const baseCamZ = lerp(19.0, 14.5, tEnter) + lerp(0, -2.2, tClose) + lerp(0, 4.8, tPull);

    camPos = [baseCamX, baseCamY, baseCamZ];
    lookAt = [-1.5, lerp(0.9, 3.2, tEnter) + lerp(0, -0.9, tClose) + lerp(0, 2.2, tPull), -2.4];
    fov = lerp(46, 48, tEnter);
  } else {
    // Scene 4: Closing — Kamera naik ke langit sore cerah mengorbit blok kota Chicago kering & rapi!
    const tOrbit = interpolate(frame, [V64_SCENES.S4_CLOSING.start, VIDEO64_TOTAL_FRAMES], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.quad),
    });
    const angle = lerp(0.18, 0.72, tOrbit);
    const radius = lerp(19.5, 24.5, tOrbit);
    camPos = [-1.5 + Math.sin(angle) * radius, lerp(6.8, 12.6, tOrbit), -2.0 + Math.cos(angle) * radius];
    lookAt = [-2.5, lerp(5.0, 4.8, tOrbit), -3.5];
    fov = 50;
  }

  // Warna langit, kabut cakrawala, dan pencahayaan mendung-hangat -> sore cerah
  const fogColor = new THREE.Color(V64_COLORS.fogOvercast)
    .lerp(new THREE.Color(V64_COLORS.fogClear), clearMix)
    .getStyle();
  const bgColor = new THREE.Color(V64_COLORS.skyOvercastMid)
    .lerp(new THREE.Color(V64_COLORS.skyClearHorizon), clearMix)
    .getStyle();
  const hemiSky = new THREE.Color('#B8C6D4').lerp(new THREE.Color('#C8E4FF'), clearMix).getStyle();
  const hemiGround = new THREE.Color('#5A5246').lerp(new THREE.Color('#706B5E'), clearMix).getStyle();
  const sunColor = new THREE.Color('#EDE0CA').lerp(new THREE.Color('#FFE4B5'), clearMix).getStyle();

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor }}>
      {/* VO Utama (Volume 1.0) */}
      <Audio src={staticFile(AUDIO_SRC)} volume={1.0} />

      {/* BGM Pulse Halus (fade out bersih 14 frame terakhir) */}
      <Audio
        src={staticFile('audio/sfx_v2/bgm_pulse.mp3')}
        loop
        volume={(f) => {
          const endFade = interpolate(f, [VIDEO64_TOTAL_FRAMES - 14, VIDEO64_TOTAL_FRAMES], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return 0.08 * endFade;
        }}
      />

      {/* Scene 1 SFX */}
      <Sequence from={V64_CUES.S1_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V64_CUES.S1_ARROW_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.44} />
      </Sequence>

      {/* Scene 2 SFX (Cutaway Masalah & Solusi Pipa Drainase) */}
      <Sequence from={V64_CUES.S2_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.4} />
      </Sequence>
      <Sequence from={V64_CUES.S2_PIPE_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V64_CUES.S2_DRAIN_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>

      {/* Scene 3 SFX (Hotel 22.000 Ton & Ritme Mekanis Dongkrak Sekrup) */}
      <Sequence from={V64_CUES.S3_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V64_CUES.S3_WEIGHT_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V64_CUES.S3_JACK_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>
      {[
        V64_CUES.S3_MECH_PULSE_1,
        V64_CUES.S3_MECH_PULSE_2,
        V64_CUES.S3_MECH_PULSE_3,
        V64_CUES.S3_MECH_PULSE_4,
        V64_CUES.S3_MECH_PULSE_5,
      ].map((sf, idx) => (
        <Sequence key={idx} from={sf} durationInFrames={12}>
          <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.22} />
        </Sequence>
      ))}

      {/* Scene 4 SFX (Closing Cerah Modern & CTA) */}
      <Sequence from={V64_CUES.S4_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V64_CUES.S4_CTA_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>

      {/* Kanvas 3D Kota Chicago 1856 & Danau Michigan (Ramah --gl=swangle) */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [12.5, 6.2, 16.5], fov: 50, near: 0.1, far: 300 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[bgColor]} />
        <fog attach="fog" args={[fogColor, 34, 142]} />

        {/* Lighting mendung hangat 1850-an -> sore cerah golden blue */}
        <hemisphereLight args={[hemiSky, hemiGround, lerp(1.08, 1.24, clearMix)]} />
        <directionalLight
          position={[lerp(16, 22, clearMix), lerp(20, 15, clearMix), lerp(18, 16, clearMix)]}
          intensity={lerp(1.42, 2.05, clearMix)}
          color={sunColor}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={2}
          shadow-camera-far={76}
          shadow-camera-left={-22}
          shadow-camera-right={22}
          shadow-camera-top={20}
          shadow-camera-bottom={-10}
          shadow-bias={-0.0005}
        />
        <directionalLight
          position={[-16, 10, 16]}
          intensity={lerp(0.62, 0.72, clearMix)}
          color={clearMix > 0.45 ? '#FDE68A' : '#CBD5E1'}
        />
        {/* Cahaya isi lembut tepat ke cutaway depan agar pipa drainase & ulir dongkrak sekrup berkilau tajam */}
        <directionalLight position={[0, 4.5, 16]} intensity={cutawayMix * 0.72} color="#FFF8E7" />

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

        <ChicagoSkyAndAtmosphere frame={frame} clearMix={clearMix} />
        <ChicagoCityLandscape
          frame={frame}
          clearMix={clearMix}
          cutawayMix={cutawayMix}
          jacksCutawayMix={jacksVisibleMix}
          streetRaiseProgress={streetRaiseProgress}
          neighborRaiseProgress={neighborRaiseProgress}
          puddleOpacity={puddleOpacity}
        />
        <ChicagoHero3D
          frame={frame}
          hookArrowMix={hookArrowMix}
          slopeFailMix={slopeFailMix}
          pipeMix={pipeMix}
          waterFlowActive={waterFlowActive}
          hotelLiftMix={hotelLiftMix}
          jacksVisibleMix={jacksVisibleMix}
          jackSpinAngle={jackSpinAngle}
          foundationMix={foundationMix}
          windowWarmMix={windowWarmMix}
        />
      </ThreeCanvas>

      {/* ==================== SCENE 1: HOOK KOTA RAWA TERGENANG ==================== */}
      <FloatingBadge
        label="CHICAGO · 1850-AN"
        tone="brick"
        startFrame={V64_CUES.S1_CITY_BADGE_IN}
        endFrame={V64_CUES.S1_RAISE_BADGE_IN - 4}
        y={204}
        fontSize={34}
      />
      <TechCalloutTag
        label="DIANGKAT +3 METER"
        sublabel="Seluruh Gedung Satu Kota Naik ke Udara!"
        tone="amber"
        startFrame={V64_CUES.S1_RAISE_BADGE_IN}
        endFrame={V64_SCENES.S2_CUTAWAY_DRAINAGE.start}
        y={202}
        pulse
      />

      {/* ==================== SCENE 2: CUTAWAY MASALAH & SOLUSI PIPA ==================== */}
      <TechCalloutTag
        label="KEMIRINGAN 0% · AIR MACET"
        sublabel="Jalanan Rawa Sejajar Permukaan Danau Michigan"
        tone="danger"
        startFrame={V64_CUES.S2_SLOPE_FAIL_BADGE_IN}
        endFrame={V64_CUES.S2_SLOPE_FAIL_OUT}
        y={202}
        pulse
      />
      <TechCalloutTag
        label="ELLIS CHESBROUGH"
        sublabel="Pasang Pipa Baru di Atas Jalan Lama"
        tone="gold"
        startFrame={V64_CUES.S2_ENGINEER_BADGE_IN}
        endFrame={V64_CUES.S2_DRAIN_BADGE_IN - 4}
        y={202}
      />
      <FloatingBadge
        label="DRAINASE GRAVITASI"
        tone="ok"
        startFrame={V64_CUES.S2_DRAIN_BADGE_IN}
        endFrame={V64_SCENES.S3_SCREW_JACKS_HERO.start}
        y={204}
        fontSize={33}
        pulse
      />

      {/* ==================== SCENE 3: RIBUAN DONGKRAK SEKRUP (HERO SCENE) ==================== */}
      <FloatingBadge
        label="22.000 TON"
        tone="brick"
        startFrame={V64_CUES.S3_WEIGHT_BADGE_IN}
        endFrame={V64_CUES.S3_JACK_BADGE_IN - 4}
        y={204}
        fontSize={38}
        pulse
      />
      <TechCalloutTag
        label="RIBUAN DONGKRAK SEKRUP"
        sublabel="Diputar Serentak oleh Ratusan Pekerja"
        tone="steel"
        startFrame={V64_CUES.S3_JACK_BADGE_IN}
        endFrame={V64_CUES.S3_STABLE_BADGE_IN - 4}
        y={202}
        pulse
      />
      <FloatingBadge
        label="NAIK RATA · TAMU TETAP TENANG"
        tone="gold"
        startFrame={V64_CUES.S3_STABLE_BADGE_IN}
        endFrame={V64_SCENES.S4_CLOSING.start}
        y={204}
        fontSize={30}
        pulse
      />

      {/* ==================== SCENE 4: FONDASI BARU & CLOSING CERAH ==================== */}
      <FloatingBadge
        label="BISA DI KOTA BANJIR SEKARANG?"
        tone="info"
        startFrame={V64_CUES.S4_QUESTION_BADGE_IN}
        endFrame={VIDEO64_TOTAL_FRAMES}
        y={202}
        fontSize={31}
      />
      <CleanCtaPill startFrame={V64_CUES.S4_CTA_POP} />

      {/* Subtitle Karaoke Kontras Tinggi (Outdoor-Ready) */}
      <KaraokeSubtitleV2 subtitles={SUBTITLES} />
    </AbsoluteFill>
  );
};

export const VIDEO64_FPS_EXPORT = VIDEO64_FPS;
