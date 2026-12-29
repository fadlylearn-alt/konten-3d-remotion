import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_70.subtitles';
import {
  FalkirkWheel3D,
  FRONT_ARM_Z,
  LOWER_WATER_Y,
  UPPER_WATER_Y,
  WHEEL_AXLE_Y,
} from './FalkirkWheel3D';
import { CleanCtaPill, FloatingBadge, KaraokeSubtitleV2, LoadMeterPill, TechCalloutTag } from './OverlayUI';
import { ScottishEnvironment3D } from './ScottishEnvironment3D';
import { V70_COLORS } from './textures';
import { V70_CUES, V70_SCENES, VIDEO70_FPS, VIDEO70_TOTAL_FRAMES } from './timeline';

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

export const Video70FalkirkWheel: React.FC = () => {
  const frame = useCurrentFrame();

  /* ---------------- Parameter Animasi Mekanis Falkirk Wheel ---------------- */
  // Sudut rotasi kincir (0 = Caisson A di bawah, PI/2 = horizontal, PI = Caisson A di atas rata akuaduk)
  let armAngle = 0;
  if (frame < V70_CUES.S2_ROTATE_START) {
    armAngle = 0;
  } else if (frame < V70_CUES.S2_ROTATE_END) {
    // Scene 2: Berputar penuh 180 derajat saat narasi "berputar 180 derajat"
    armAngle = ease(frame, V70_CUES.S2_ROTATE_START, V70_CUES.S2_ROTATE_END, 0, Math.PI);
  } else if (frame < V70_CUES.S3_TO_HORIZ_END) {
    // Awal Scene 3: Kembali mulus ke posisi mendatar 90° untuk perbandingan timbangan Archimedes kiri vs kanan
    armAngle = ease(frame, V70_CUES.S3_TO_HORIZ_START, V70_CUES.S3_TO_HORIZ_END, Math.PI, Math.PI / 2);
  } else if (frame < V70_CUES.S4_GEAR_ROTATE_START) {
    // Sepanjang Scene 3: Tetap horizontal mendatar 90° agar kedua bak sejajar sempurna
    armAngle = Math.PI / 2;
  } else if (frame < V70_CUES.S4_GEAR_ROTATE_END) {
    // Scene 4: Berputar 90° -> 180° menampilkan 5 roda gigi planet saling bertautan menjaga bak tetap 0° datar!
    armAngle = ease(frame, V70_CUES.S4_GEAR_ROTATE_START, V70_CUES.S4_GEAR_ROTATE_END, Math.PI / 2, Math.PI);
  } else {
    // Scene 5 Closing: Mengunci rata dengan akuaduk atas
    armAngle = Math.PI;
  }

  // Posisi lokal Z kapal di dalam/luar Caisson A
  let boatLocalZ = 10.5;
  if (frame < V70_CUES.S2_BOAT_IN_START) {
    // Menunggu tenang di kolam kanal bawah depan kincir
    boatLocalZ = 10.5;
  } else if (frame < V70_CUES.S2_BOAT_IN_END) {
    // Meluncur mulus masuk ke dalam bak gondol bawah
    boatLocalZ = ease(frame, V70_CUES.S2_BOAT_IN_START, V70_CUES.S2_BOAT_IN_END, 10.5, 0.0);
  } else if (frame < V70_CUES.S5_BOAT_EXIT_START) {
    // Berada mantap di tengah bak sepanjang rotasi & cutaway Archimedes / roda gigi
    boatLocalZ = 0.0;
  } else {
    // Scene 5: Meluncur keluar dari bak atas menuju jembatan akuaduk kanal atas!
    boatLocalZ = ease(frame, V70_CUES.S5_BOAT_EXIT_START, V70_CUES.S5_BOAT_EXIT_END, 0.0, -24.0);
  }

  // Status pintu air baja Caisson A (0 = buka/turun, 1 = tutup rapat)
  const frontGateClose = ease(frame, V70_CUES.S2_GATE_CLOSE_START, V70_CUES.S2_GATE_CLOSE_END, 0, 1);
  const rearGateClose =
    frame < V70_CUES.S5_GATE_OPEN_START
      ? ease(frame, V70_CUES.S2_GATE_CLOSE_START, V70_CUES.S2_GATE_CLOSE_END, 0, 1)
      : ease(frame, V70_CUES.S5_GATE_OPEN_START, V70_CUES.S5_GATE_OPEN_END, 1, 0);

  // Garis ukur vertikal 24 M (Scene 1)
  const rulerIn = ease(frame, V70_CUES.S1_RULER_IN, V70_CUES.S1_RULER_IN + 24);
  const rulerOut = ease(frame, V70_CUES.S1_RULER_OUT - 16, V70_CUES.S1_RULER_OUT, 1, 0);
  const rulerMix = frame < V70_CUES.S1_RULER_OUT - 16 ? rulerIn : rulerOut;

  // Cutaway Archimedes (Scene 3)
  const archIn = ease(frame, V70_CUES.S3_CUTAWAY_START, V70_CUES.S3_CUTAWAY_END);
  const archOut = ease(frame, V70_SCENES.S4_GEARS.start - 18, V70_SCENES.S4_GEARS.start + 12, 1, 0);
  const archimedesMix = frame < V70_SCENES.S4_GEARS.start - 18 ? archIn : archOut;

  // Animasi air meluap terdorong kapal (Scene 3)
  const waterOverflowT =
    frame >= V70_CUES.S3_SPILL_START && frame <= V70_CUES.S3_SPILL_END + 40
      ? interpolate(frame, [V70_CUES.S3_SPILL_START, V70_CUES.S3_SPILL_END], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.quad),
        })
      : 0;

  // Cutaway Roda Gigi Planet (Scene 4)
  const gearIn = ease(frame, V70_CUES.S4_GEAR_CUTAWAY_START, V70_CUES.S4_GEAR_CUTAWAY_END);
  const gearOut = ease(frame, V70_SCENES.S5_CLOSING.start - 16, V70_SCENES.S5_CLOSING.start + 18, 1, 0);
  const gearCutawayMix = frame < V70_SCENES.S5_CLOSING.start - 16 ? gearIn : gearOut;

  // Golden hour & blueprint closing (Scene 5)
  const goldenMix = ease(frame, V70_CUES.S5_GOLDEN_START, V70_CUES.S5_GOLDEN_END);
  const blueprintMix = ease(frame, V70_CUES.S5_BLUEPRINT_START, V70_CUES.S5_BLUEPRINT_END);

  /* ---------------- Warna Fog & Pencahayaan Dinamis (Siang Sejuk -> Golden Hour) ---------------- */
  const fogColor = new THREE.Color(V70_COLORS.fogDay).lerp(new THREE.Color(V70_COLORS.fogGolden), goldenMix);
  const sunColor = new THREE.Color('#FFF8EC').lerp(new THREE.Color('#FFD296'), goldenMix);
  const sunPos: Vec3 = [
    lerp(28, -26, goldenMix),
    lerp(36, 18, goldenMix),
    lerp(26, 22, goldenMix),
  ];

  /* ---------------- Koreografi Kamera 5 Scene (9:16 Frustum-Verified) ---------------- */
  let camPos: Vec3 = [22, 8.5, 42];
  let lookAt: Vec3 = [0, 11.2, -3];
  let fov = 54;

  if (frame < V70_SCENES.S2_ENTRY_ROTATE.start) {
    // Scene 1: Meluncur megah melintasi kolam kanal bawah menengadah ke Falkirk Wheel
    const t = ease(frame, 0, V70_SCENES.S2_ENTRY_ROTATE.start);
    camPos = [lerp(22, 9.5, t), lerp(7.8, 12.2, t), lerp(43.5, 39.0, t)];
    lookAt = [0, lerp(11.6, 11.0, t), lerp(-4.0, -1.5, t)];
    fov = lerp(55, 54, t);
  } else if (frame < V70_CUES.S2_ROTATE_START) {
    // Scene 2a: Sudut 3/4 rendah melihat kapal masuk ke bak gondol bawah & pintu air menutup
    const t = ease(frame, V70_SCENES.S2_ENTRY_ROTATE.start, V70_CUES.S2_ROTATE_START);
    camPos = [lerp(13.5, 11.5, t), lerp(5.4, 6.2, t), lerp(28.5, 29.5, t)];
    lookAt = [0, lerp(2.2, 3.0, t), lerp(2.5, 0.5, t)];
    fov = 53;
  } else if (frame < V70_SCENES.S3_ARCHIMEDES.start) {
    // Scene 2b: Mundur megah menampilkan kincir baja berputar 180° penuh
    const t = ease(frame, V70_CUES.S2_ROTATE_START, V70_SCENES.S3_ARCHIMEDES.start);
    camPos = [lerp(11.5, 18.0, t), lerp(6.2, 12.6, t), lerp(29.5, 43.0, t)];
    lookAt = [0, lerp(3.0, 10.8, t), 0.0];
    fov = lerp(53, 55, t);
  } else if (frame < V70_SCENES.S4_GEARS.start) {
    // Scene 3: Dead-on horizontal cutaway kedua bak gondol kiri & kanan (frustum-verified 25.6m span!)
    const tIn = ease(frame, V70_SCENES.S3_ARCHIMEDES.start, V70_CUES.S3_CUTAWAY_END);
    const tDrift = ease(frame, V70_CUES.S3_SPILL_START, V70_SCENES.S4_GEARS.start);
    camPos = [
      lerp(18.0, 0.0, tIn) + lerp(0, 0.4, tDrift),
      lerp(12.6, 10.6, tIn),
      lerp(43.0, 49.5, tIn) + lerp(0, -1.2, tDrift),
    ];
    lookAt = [0, lerp(10.8, 10.0, tIn), 0.0];
    fov = lerp(55, 56, tIn);
  } else if (frame < V70_SCENES.S5_CLOSING.start) {
    // Scene 4: Zoom menembus pelat penutup depan -> Close-up 5 roda gigi planet baja bertautan!
    const tZoom = ease(frame, V70_SCENES.S4_GEARS.start, V70_CUES.S4_GEAR_CUTAWAY_END + 10);
    const tPull = ease(frame, V70_CUES.S4_FLAT_BADGE_IN - 20, V70_SCENES.S5_CLOSING.start);
    camPos = [
      lerp(0.4, 0.0, tZoom) + lerp(0, 6.5, tPull),
      lerp(10.6, WHEEL_AXLE_Y, tZoom) + lerp(0, 1.4, tPull),
      lerp(48.3, FRONT_ARM_Z + 22.0, tZoom) + lerp(0, 12.0, tPull),
    ];
    lookAt = [0, WHEEL_AXLE_Y, FRONT_ARM_Z + 0.9];
    fov = lerp(56, 52, tZoom) + lerp(0, 2, tPull);
  } else {
    // Scene 5: Golden Hour orbit tenang menyaksikan kapal keluar melaju di akuaduk atas
    const t = interpolate(frame, [V70_SCENES.S5_CLOSING.start, VIDEO70_TOTAL_FRAMES], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.quad),
    });
    const angle = lerp(-0.34, 0.42, t);
    const radius = lerp(42.0, 44.0, t);
    camPos = [Math.sin(angle) * radius, lerp(16.0, 18.2, t), Math.cos(angle) * radius];
    lookAt = [0, lerp(13.2, 14.0, t), -6.5];
    fov = 54;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: `#${fogColor.getHexString()}` }}>
      {/* VO Utama (Volume 1.0) */}
      <Audio src={staticFile(AUDIO_SRC)} volume={1.0} />

      {/* BGM Pulse Halus (fade out bersih 14 frame terakhir) */}
      <Audio
        src={staticFile('audio/sfx_v2/bgm_pulse.mp3')}
        loop
        volume={(f) => {
          const endFade = interpolate(f, [VIDEO70_TOTAL_FRAMES - 14, VIDEO70_TOTAL_FRAMES], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return 0.072 * endFade;
        }}
      />

      {/* SFX V2 terarah */}
      <Sequence from={V70_CUES.S1_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V70_CUES.S1_KETTLE_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>
      <Sequence from={V70_CUES.S2_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V70_CUES.S2_MECH_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.40} />
      </Sequence>
      <Sequence from={V70_CUES.S3_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V70_CUES.S3_BAL_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.46} />
      </Sequence>
      <Sequence from={V70_CUES.S4_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V70_CUES.S4_FLAT_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>
      <Sequence from={V70_CUES.S5_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V70_CUES.S5_CTA_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.46} />
      </Sequence>

      {/* Kanvas 3D Outdoor Falkirk Wheel Skotlandia (Ramah --gl=swangle) */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [22, 8.5, 42], fov: 54, near: 0.2, far: 360 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[`#${fogColor.getHexString()}`]} />
        <fog attach="fog" args={[`#${fogColor.getHexString()}`, 62, 165]} />

        {/* Pencahayaan Outdoor Skotlandia -> Golden Hour + Bayangan Nyata */}
        <hemisphereLight
          args={[
            goldenMix > 0.25 ? '#FDE6B8' : '#CFE6F8',
            goldenMix > 0.25 ? '#7D6A52' : '#4E6548',
            1.28,
          ]}
        />
        <directionalLight
          position={sunPos}
          intensity={lerp(1.75, 1.95, goldenMix)}
          color={sunColor}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={5}
          shadow-camera-far={120}
          shadow-camera-left={-32}
          shadow-camera-right={32}
          shadow-camera-top={36}
          shadow-camera-bottom={-8}
          shadow-bias={-0.0007}
        />
        {/* Fill light depan agar sisi baja kincir & roda gigi planet selalu terbaca tajam */}
        <directionalLight position={[-12, 14, 34]} intensity={0.68} color="#E6F2FC" />

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

        <ScottishEnvironment3D
          frame={frame}
          goldenMix={goldenMix}
          blueprintMix={blueprintMix}
          aqueductY={UPPER_WATER_Y}
          lowerWaterY={LOWER_WATER_Y}
        />
        <FalkirkWheel3D
          frame={frame}
          armAngle={armAngle}
          boatLocalZ={boatLocalZ}
          caissonAFrontGate={frontGateClose}
          caissonARearGate={rearGateClose}
          archimedesMix={archimedesMix}
          waterOverflowT={waterOverflowT}
          gearCutawayMix={gearCutawayMix}
          rulerMix={rulerMix}
          blueprintMix={blueprintMix}
        />
      </ThreeCanvas>

      {/* ==================== SCENE 1: HOOK OUTDOOR FALKIRK WHEEL ==================== */}
      <TechCalloutTag
        label="BEDA TINGGI 24 M (8 LANTAI)"
        sublabel="Lift Kapal Berputar Setinggi 35 Meter"
        tone="info"
        startFrame={V70_CUES.S1_HEIGHT_BADGE_IN}
        endFrame={V70_CUES.S1_KETTLE_BADGE_IN - 4}
        y={198}
      />
      <FloatingBadge
        label="LISTRIK = 8 TEKO AIR!"
        tone="amber"
        startFrame={V70_CUES.S1_KETTLE_BADGE_IN}
        endFrame={V70_CUES.S1_INTRO_BADGE_IN - 4}
        y={204}
        fontSize={34}
        pulse
      />
      <TechCalloutTag
        label="FALKIRK WHEEL · SKOTLANDIA"
        sublabel="Satu-Satunya Lift Kapal Berputar di Dunia (2002)"
        tone="steel"
        startFrame={V70_CUES.S1_INTRO_BADGE_IN}
        endFrame={V70_SCENES.S2_ENTRY_ROTATE.start}
        y={198}
      />

      {/* ==================== SCENE 2: 11 PINTU AIR -> MASUK KAPAL & PUTAR 180° ==================== */}
      <TechCalloutTag
        label="DULU: 11 PINTU AIR"
        sublabel="Menyeberangi Dua Kanal Memakan Hampir Seharian"
        tone="amber"
        startFrame={V70_CUES.S2_OLD_BADGE_IN}
        endFrame={V70_CUES.S2_ROTATE_BADGE_IN - 4}
        y={198}
      />
      <TechCalloutTag
        label="PUTAR 180° · 4 MENIT"
        sublabel="Cuma Butuh Daya 1,5 kWh Saja!"
        tone="ok"
        startFrame={V70_CUES.S2_ROTATE_BADGE_IN}
        endFrame={V70_SCENES.S3_ARCHIMEDES.start}
        y={198}
      />

      {/* ==================== SCENE 3: HUKUM ARCHIMEDES (TRUE FRONT-OPEN CUTAWAY) ==================== */}
      <TechCalloutTag
        label="RAHASIA: HUKUM ARCHIMEDES"
        sublabel="Bukan Motor Raksasa, Melainkan Keseimbangan Air"
        tone="info"
        startFrame={V70_CUES.S3_ARCH_BADGE_IN}
        endFrame={V70_CUES.S3_SPILL_BADGE_IN - 4}
        y={198}
      />
      <FloatingBadge
        label="AIR TUMPAH = BERAT KAPAL"
        tone="info"
        startFrame={V70_CUES.S3_SPILL_BADGE_IN}
        endFrame={V70_CUES.S3_BAL_BADGE_IN - 4}
        y={204}
        fontSize={31}
        pulse
      />
      <TechCalloutTag
        label="SISI KIRI = SISI KANAN"
        sublabel="Ada Kapal atau Kosong, Tetap Seimbang 100%!"
        tone="ok"
        startFrame={V70_CUES.S3_BAL_BADGE_IN}
        endFrame={V70_SCENES.S4_GEARS.start}
        y={198}
        pulse
      />
      {/* Mini callout di bawah bak kiri & kanan saat timbangan hijau muncul */}
      <LoadMeterPill
        label="AIR PENUH (100%)"
        tone="ok"
        startFrame={V70_CUES.S3_BAL_BADGE_IN}
        endFrame={V70_SCENES.S4_GEARS.start}
        x={270}
        y={1140}
      />
      <LoadMeterPill
        label="AIR + KAPAL (100%)"
        tone="ok"
        startFrame={V70_CUES.S3_BAL_BADGE_IN}
        endFrame={V70_SCENES.S4_GEARS.start}
        x={810}
        y={1140}
      />

      {/* ==================== SCENE 4: RODA GIGI PLANET ==================== */}
      <TechCalloutTag
        label="RODA GIGI PLANET (5 GEAR)"
        sublabel="Sun Gear Tetap · Idler Berlawanan · Outer Terkunci"
        tone="blueprint"
        startFrame={V70_CUES.S4_GEAR_BADGE_IN}
        endFrame={V70_CUES.S4_FLAT_BADGE_IN - 4}
        y={198}
      />
      <FloatingBadge
        label="BAK SELALU 0° DATAR!"
        tone="ok"
        startFrame={V70_CUES.S4_FLAT_BADGE_IN}
        endFrame={V70_SCENES.S5_CLOSING.start}
        y={204}
        fontSize={33}
        pulse
      />

      {/* ==================== SCENE 5: CLOSING GOLDEN HOUR + BLUEPRINT ==================== */}
      <TechCalloutTag
        label="HUKUM ARCHIMEDES + RODA GIGI PLANET"
        sublabel="Trik Fisika Paling Elegan di Teknik Sipil"
        tone="ok"
        startFrame={V70_CUES.S5_RULE_BADGE_IN}
        endFrame={VIDEO70_TOTAL_FRAMES}
        y={196}
      />
      <CleanCtaPill startFrame={V70_CUES.S5_CTA_POP} />

      {/* Subtitle Karaoke Kontras Tinggi */}
      <KaraokeSubtitleV2 subtitles={SUBTITLES} />
    </AbsoluteFill>
  );
};

export const VIDEO70_FPS_EXPORT = VIDEO70_FPS;
