import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_72.subtitles';
import { CathedralInterior3D } from './CathedralInterior3D';
import { CatenaryChainHero3D, HERO_CENTER_Y } from './CatenaryChainHero3D';
import { CleanCtaPill, FloatingBadge, KaraokeSubtitleV2, TechCalloutTag } from './OverlayUI';
import { V72_COLORS } from './textures';
import { V72_CUES, V72_SCENES, VIDEO72_FPS, VIDEO72_TOTAL_FRAMES } from './timeline';
import { WorkshopInterior3D } from './WorkshopInterior3D';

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

export const Video72SagradaFamilia: React.FC = () => {
  const frame = useCurrentFrame();

  // Saklar dua ruang interior penuh: Katedral Sagrada Família (S1 & S5) vs Bengkel Gaudí (S2, S3, S4)
  const inCathedral = frame < V72_SCENES.S2_WORKSHOP.start || frame >= V72_SCENES.S5_CLOSING.start;
  const inWorkshop = !inCathedral;

  // Transisi lembut fade singkat saat berpindah ruangan (tanpa layar gelap panjang!)
  const enterWorkshopFade = interpolate(
    frame,
    [V72_SCENES.S2_WORKSHOP.start - 6, V72_SCENES.S2_WORKSHOP.start, V72_SCENES.S2_WORKSHOP.start + 8],
    [0, 0.72, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const enterClosingFade = interpolate(
    frame,
    [V72_SCENES.S5_CLOSING.start - 6, V72_SCENES.S5_CLOSING.start, V72_SCENES.S5_CLOSING.start + 8],
    [0, 0.72, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const roomCrossfadeOpacity = Math.max(enterWorkshopFade, enterClosingFade);

  // Parameter animasi model rantai terbalik & transformasi (Bengkel Gaudí)
  const boardDropMix = ease(frame, V72_CUES.S2_BOARD_DROP_START, V72_CUES.S2_BOARD_DROP_END);
  const sandbagMix = ease(frame, V72_CUES.S2_SANDBAG_START, V72_CUES.S2_SANDBAG_END);
  const sagMix = ease(frame, V72_CUES.S2_SAG_START, V72_CUES.S2_SAG_END);
  const tensionArrowMix = ease(frame, V72_CUES.S2_TENSION_ARROW_START, V72_CUES.S2_TENSION_ARROW_END);
  const mirrorMix = ease(frame, V72_CUES.S3_MIRROR_START, V72_CUES.S3_MIRROR_END);
  const flipMix = ease(frame, V72_CUES.S3_FLIP_START, V72_CUES.S3_FLIP_END);
  const compArrowMix = ease(frame, V72_CUES.S3_COMP_ARROW_START, V72_CUES.S3_COMP_ARROW_END);
  const morphMix = ease(frame, V72_CUES.S4_MORPH_START, V72_CUES.S4_MORPH_END);
  const cutawayMix = ease(frame, V72_CUES.S4_CUTAWAY_START, V72_CUES.S4_CUTAWAY_END);

  const buttressIn = ease(frame, V72_CUES.S4_BUTTRESS_IN, V72_CUES.S4_BUTTRESS_IN + 28);
  const buttressOut = ease(frame, V72_CUES.S4_BUTTRESS_OUT - 28, V72_CUES.S4_BUTTRESS_OUT, 1, 0);
  const buttressFadeMix = frame < V72_CUES.S4_BUTTRESS_OUT - 28 ? buttressIn : buttressOut;

  // Suasana Golden Hour & Blueprint di Scene 5
  const goldenMix = ease(frame, V72_CUES.S5_GOLDEN_START, V72_CUES.S5_GOLDEN_END);
  const blueprintMix = ease(frame, V72_CUES.S5_BLUEPRINT_START, V72_CUES.S5_BLUEPRINT_END);

  // Warna latar & kabut per interior
  const bgColor = inCathedral
    ? goldenMix > 0.25
      ? V72_COLORS.fogCathedralGolden
      : V72_COLORS.fogCathedral
    : V72_COLORS.fogWorkshop;

  /* ---------------- Koreografi Kamera 5 Scene (9:16 Frustum-Verified) ---------------- */
  let camPos: Vec3 = [0, 3.2, 16.5];
  let lookAt: Vec3 = [0, 12.2, -6.0];
  let fov = 58;

  if (frame < V72_SCENES.S2_WORKSHOP.start) {
    // Scene 1: Kamera menengadah dramatis menyusuri hutan kolom batu miring Sagrada Família
    const t = ease(frame, 0, V72_SCENES.S2_WORKSHOP.start);
    camPos = [
      lerp(-1.6, 1.8, t),
      lerp(2.4, 5.2, t),
      lerp(15.2, 6.2, t),
    ];
    lookAt = [
      lerp(0.0, -0.4, t),
      lerp(11.6, 13.8, t),
      lerp(-5.0, -11.5, t),
    ];
    fov = lerp(60, 56, t);
  } else if (frame < V72_SCENES.S3_FLIP.start) {
    // Scene 2: Bengkel kerja klasik Gaudí -> fokus pada papan gantungan & jaring rantai + kantong pasir
    const tIn = ease(frame, V72_SCENES.S2_WORKSHOP.start, V72_CUES.S2_SANDBAG_START);
    const tSag = ease(frame, V72_CUES.S2_SAG_START, V72_SCENES.S3_FLIP.start);
    camPos = [
      lerp(5.2, 0.8, tIn) + lerp(0, -1.2, tSag),
      lerp(7.6, 7.8, tIn) + lerp(0, -0.4, tSag),
      lerp(16.8, 15.2, tIn) + lerp(0, -0.6, tSag),
    ];
    lookAt = [
      lerp(0.4, 0, tIn),
      lerp(7.8, HERO_CENTER_Y - 0.1, tIn),
      0,
    ];
    fov = 56;
  } else if (frame < V72_SCENES.S4_COLUMNS.start) {
    // Scene 3: Hero Physics — Cermin di bawah & rotasi 180° penuh (Tarikan -> Tekanan!)
    const tMir = ease(frame, V72_SCENES.S3_FLIP.start, V72_CUES.S3_FLIP_START);
    const tFlip = ease(frame, V72_CUES.S3_FLIP_START, V72_SCENES.S4_COLUMNS.start);
    camPos = [
      lerp(-0.4, 0.25, tMir) + lerp(0, -0.8, tFlip),
      lerp(7.4, 6.2, tMir) + lerp(0, 1.3, tFlip),
      lerp(14.6, 16.4, tMir) + lerp(0, -1.0, tFlip),
    ];
    lookAt = [0, lerp(6.8, 5.8, tMir) + lerp(0, 1.4, tFlip), 0];
    fov = 56;
  } else if (frame < V72_SCENES.S5_CLOSING.start) {
    // Scene 4: Transformasi rantai emas -> kolom batu miring + close-up cutaway kolom kiri
    const tCut = ease(frame, V72_CUES.S4_MORPH_START, V72_CUES.S4_CUTAWAY_END + 20);
    const tWide = ease(frame, V72_CUES.S4_BUTTRESS_IN - 20, V72_SCENES.S5_CLOSING.start);
    camPos = [
      lerp(-0.5, -2.6, tCut) + lerp(0, 2.2, tWide),
      lerp(7.5, 4.6, tCut) + lerp(0, 1.2, tWide),
      lerp(15.4, 13.8, tCut) + lerp(0, 3.6, tWide),
    ];
    lookAt = [
      lerp(0, -2.8, tCut) + lerp(0, 2.4, tWide),
      lerp(6.8, 4.2, tCut) + lerp(0, 1.4, tWide),
      0,
    ];
    fov = lerp(55, 57, tWide);
  } else {
    // Scene 5: Golden Hour orbit megah di bawah kanopi Sagrada Família + Blueprint kurva katenaria
    const tOrbit = interpolate(
      frame,
      [V72_SCENES.S5_CLOSING.start, VIDEO72_TOTAL_FRAMES],
      [0, 1],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad) }
    );
    const angle = lerp(-0.22, 0.22, tOrbit);
    const radius = lerp(17.5, 19.5, tOrbit);
    camPos = [
      Math.sin(angle) * radius,
      lerp(6.0, 7.6, tOrbit),
      Math.cos(angle) * radius - 1.5,
    ];
    lookAt = [0, 9.6, -10.0];
    fov = 56;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor }}>
      {/* VO Utama (Volume 1.0) */}
      <Audio src={staticFile(AUDIO_SRC)} volume={1.0} />

      {/* BGM Pulse Halus (fade out bersih 14 frame terakhir) */}
      <Audio
        src={staticFile('audio/sfx_v2/bgm_pulse.mp3')}
        loop
        volume={(f) => {
          const endFade = interpolate(f, [VIDEO72_TOTAL_FRAMES - 14, VIDEO72_TOTAL_FRAMES], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return 0.072 * endFade;
        }}
      />

      {/* SFX Sinkronisasi Momen Penting */}
      <Sequence from={V72_CUES.S1_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V72_CUES.S1_NO_PC_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.36} />
      </Sequence>
      <Sequence from={V72_CUES.S1_SECRET_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>

      <Sequence from={V72_CUES.S2_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.40} />
      </Sequence>
      <Sequence from={V72_CUES.S2_POP1_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.34} />
      </Sequence>
      <Sequence from={V72_CUES.S2_POP2_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.36} />
      </Sequence>
      <Sequence from={V72_CUES.S2_POP3_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.38} />
      </Sequence>

      <Sequence from={V72_CUES.S3_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V72_CUES.S3_FLIP_WHOOSH_SFX} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.46} />
      </Sequence>
      <Sequence from={V72_CUES.S3_COMP_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.46} />
      </Sequence>

      <Sequence from={V72_CUES.S4_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V72_CUES.S4_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>

      <Sequence from={V72_CUES.S5_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V72_CUES.S5_CTA_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.46} />
      </Sequence>

      {/* Kanvas 3D V3.5 (Ramah --gl=swangle, Real Shadow Casting 1024x1024) */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [-1.6, 2.4, 15.2], fov: 60, near: 0.1, far: 180 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[bgColor]} />
        <fog
          attach="fog"
          args={[bgColor, inCathedral ? 22 : 18, inCathedral ? 58 : 42]}
        />

        {/* Pencahayaan Kontekstual Katedral vs Bengkel */}
        {inCathedral ? (
          <>
            <hemisphereLight
              args={[
                goldenMix > 0.25 ? '#FFE8BE' : '#FFF8EB',
                '#8B6D4E',
                1.28 + goldenMix * 0.18,
              ]}
            />
            <directionalLight
              position={[12, 22, 10]}
              intensity={1.75 + goldenMix * 0.35}
              color={goldenMix > 0.25 ? '#FFD28E' : '#FFF4DC'}
              castShadow
              shadow-mapSize-width={1024}
              shadow-mapSize-height={1024}
              shadow-camera-near={2}
              shadow-camera-far={54}
              shadow-camera-left={-18}
              shadow-camera-right={18}
              shadow-camera-top={22}
              shadow-camera-bottom={-4}
              shadow-bias={-0.0006}
            />
            <directionalLight position={[-10, 14, 12]} intensity={0.62} color="#BAE6FD" />
          </>
        ) : (
          <>
            <hemisphereLight args={['#FFE8C8', '#4A3525', 1.18]} />
            <directionalLight
              position={[-10, 13, 8]}
              intensity={1.65}
              color="#FFE4B5"
              castShadow
              shadow-mapSize-width={1024}
              shadow-mapSize-height={1024}
              shadow-camera-near={2}
              shadow-camera-far={44}
              shadow-camera-left={-14}
              shadow-camera-right={14}
              shadow-camera-top={16}
              shadow-camera-bottom={-4}
              shadow-bias={-0.0006}
            />
            <directionalLight position={[6, 9, 14]} intensity={0.82} color="#FDEBD0" />
            <pointLight position={[0, 8.5, 4.5]} intensity={0.95} distance={16} color="#FFF3D1" />
          </>
        )}

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

        {/* Ruang 1: Interior Katedral Sagrada Família */}
        <CathedralInterior3D
          visible={inCathedral}
          goldenMix={inCathedral && frame >= V72_SCENES.S5_CLOSING.start ? goldenMix : 0}
          blueprintMix={inCathedral && frame >= V72_SCENES.S5_CLOSING.start ? blueprintMix : 0}
        />

        {/* Ruang 2: Bengkel Kerja Abad ke-19 (Gaudí) + Hero Physics Model */}
        <WorkshopInterior3D visible={inWorkshop} dimMix={flipMix * 0.25} />
        <CatenaryChainHero3D
          visible={inWorkshop}
          frame={frame}
          boardDropMix={boardDropMix}
          sandbagMix={sandbagMix}
          sagMix={sagMix}
          tensionArrowMix={tensionArrowMix}
          mirrorMix={mirrorMix}
          flipMix={flipMix}
          compArrowMix={compArrowMix}
          morphMix={morphMix}
          cutawayMix={cutawayMix}
          buttressFadeMix={buttressFadeMix}
        />
      </ThreeCanvas>

      {/* Crossfade Transisi Lembut Antar Ruangan (Sangat Singkat, 14 frame) */}
      {roomCrossfadeOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#1E140C',
            opacity: roomCrossfadeOpacity,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* ==================== SCENE 1: HOOK KATEDRAL SAGRADA FAMÍLIA ==================== */}
      <TechCalloutTag
        label="SAGRADA FAMÍLIA · 140+ TAHUN"
        sublabel="Hutan Kolom Batu Miring Bercabang (Barcelona)"
        tone="gold"
        startFrame={V72_CUES.S1_TITLE_BADGE_IN}
        endFrame={V72_CUES.S1_NO_PC_BADGE_IN - 4}
        y={198}
      />
      <TechCalloutTag
        label="DIRANCANG TANPA KOMPUTER"
        sublabel="Karya Antoni Gaudí di Akhir Abad 19"
        tone="info"
        startFrame={V72_CUES.S1_NO_PC_BADGE_IN}
        endFrame={V72_CUES.S1_SECRET_BADGE_IN - 4}
        y={198}
      />
      <FloatingBadge
        label="MODEL RANTAI TERBALIK!"
        tone="gold"
        startFrame={V72_CUES.S1_SECRET_BADGE_IN}
        endFrame={V72_SCENES.S2_WORKSHOP.start}
        y={204}
        fontSize={33}
        pulse
      />

      {/* ==================== SCENE 2: BENGKEL GAUDÍ — HANGING CHAIN MODEL ==================== */}
      <TechCalloutTag
        label="HANGING CHAIN MODEL"
        sublabel="Ratusan Rantai & Kantong Pemberat Pasir Mini"
        tone="amber"
        startFrame={V72_CUES.S2_BADGE_IN}
        endFrame={V72_CUES.S2_CATENARY_BADGE_IN - 4}
        y={198}
      />
      <TechCalloutTag
        label="KURVA KATENARIA"
        sublabel="Beban Alami = Gaya Tarik Murni"
        tone="info"
        startFrame={V72_CUES.S2_CATENARY_BADGE_IN}
        endFrame={V72_SCENES.S3_FLIP.start}
        y={198}
      />

      {/* ==================== SCENE 3: AKSI BALIK 180° — TARIK -> TEKAN MURNI ==================== */}
      <TechCalloutTag
        label="CERMIN REFLEKSI · BALIK 180°"
        sublabel="Kurva Menggantung Dibalik Menjadi Kubah Tegak"
        tone="blueprint"
        startFrame={V72_CUES.S3_MIRROR_BADGE_IN}
        endFrame={V72_CUES.S3_COMP_BADGE_IN - 4}
        y={198}
      />
      <TechCalloutTag
        label="GAYA TEKAN MURNI"
        sublabel="Pure Compression · Langsung Mengalir ke Fondasi!"
        tone="ok"
        startFrame={V72_CUES.S3_COMP_BADGE_IN}
        endFrame={V72_SCENES.S4_COLUMNS.start}
        y={198}
        pulse
      />

      {/* ==================== SCENE 4: TRANSFORMASI KOLOM BATU MIRING ==================== */}
      <TechCalloutTag
        label="BEBAN ALAMI = TANPA PENOPANG LUAR"
        sublabel="Vektor Gaya Tekan Tepat di Tengah Inti Kolom Miring"
        tone="ok"
        startFrame={V72_CUES.S4_BADGE_IN}
        endFrame={V72_SCENES.S5_CLOSING.start}
        y={198}
      />

      {/* ==================== SCENE 5: CLOSING GOLDEN HOUR + BLUEPRINT ==================== */}
      <TechCalloutTag
        label="FISIKA GRAVITASI = STRUKTUR SEMPURNA"
        sublabel="Karya Jenius Abad 19 Tanpa Software Komputer"
        tone="ok"
        startFrame={V72_CUES.S5_FINAL_BADGE_IN}
        endFrame={VIDEO72_TOTAL_FRAMES}
        y={198}
      />
      <CleanCtaPill startFrame={V72_CUES.S5_CTA_POP} />

      {/* Subtitle Karaoke Kontras Tinggi */}
      <KaraokeSubtitleV2 subtitles={SUBTITLES} />
    </AbsoluteFill>
  );
};

export const VIDEO72_FPS_EXPORT = VIDEO72_FPS;
