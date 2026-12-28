import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_68.subtitles';
import { HyattAtriumEnvironment3D } from './HyattAtriumEnvironment3D';
import { BEAM_Y4, BEAM_Z, HyattSkywalks3D } from './HyattSkywalks3D';
import { CleanCtaPill, FloatingBadge, KaraokeSubtitleV2, LoadMeterPill, TechCalloutTag } from './OverlayUI';
import { V68_COLORS } from './textures';
import { V68_CUES, V68_SCENES, VIDEO68_FPS, VIDEO68_TOTAL_FRAMES } from './timeline';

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

export const Video68HyattRegency: React.FC = () => {
  const frame = useCurrentFrame();

  /* ---------------- Parameter Animasi Struktur & Lingkungan ---------------- */
  // True front-open cutaway aktif penuh di Scene 2, 3, 4; kembali tertutup bersih sedikit/blueprint di Scene 5
  const cutawayOpen = ease(frame, V68_CUES.S2_CUTAWAY_START, V68_CUES.S2_CUTAWAY_END);
  const cutawayClose = ease(frame, V68_CUES.S5_RESET_START, V68_CUES.S5_RESET_END, 1, 0.35);
  const cutawayMix = frame < V68_CUES.S5_RESET_START ? cutawayOpen : cutawayClose;

  // Transisi 1 batang menerus -> 2 batang terpisah (aktif Scene 3 & 4, reset bersih di Scene 5!)
  const revIn = ease(frame, V68_CUES.S3_SPLIT_START, V68_CUES.S3_SPLIT_END);
  const revReset = ease(frame, V68_CUES.S5_RESET_START, V68_CUES.S5_RESET_END, 1, 0);
  const revisiMix = frame < V68_CUES.S5_RESET_START ? revIn : revReset;

  // Panah gaya hijau (Desain Asli 1x)
  const safeIn = ease(frame, V68_CUES.S2_SAFE_ARROW_START, V68_CUES.S2_SAFE_ARROW_END);
  const safeOut = ease(frame, V68_CUES.S3_SPLIT_START - 12, V68_CUES.S3_SPLIT_START + 18, 1, 0);
  const safeArrowMix = frame < V68_CUES.S3_SPLIT_START - 12 ? safeIn : safeOut;

  // Panah gaya merah menyala (Revisi 2 batang -> 200% beban!)
  const dangerIn = ease(frame, V68_CUES.S3_DANGER_ARROW_START, V68_CUES.S3_DANGER_ARROW_END);
  const dangerOut = ease(frame, V68_CUES.S5_RESET_START, V68_CUES.S5_RESET_START + 20, 1, 0);
  const dangerArrowMix = frame < V68_CUES.S5_RESET_START ? dangerIn : dangerOut;

  // Simulasi mekanis kegagalan pull-through (Scene 4, reset kembali di Scene 5!)
  const failProgress = ease(frame, V68_CUES.S4_FAIL_START, V68_CUES.S4_FAIL_END);
  const failReset = ease(frame, V68_CUES.S5_RESET_START, V68_CUES.S5_RESET_END, 1, 0);
  const failT = frame < V68_CUES.S5_RESET_START ? failProgress : failReset;

  // Redup dinding lembut saat momen bahaya merah & transisi blueprint elegan saat Scene 5
  const dangerDim = dangerArrowMix;
  const blueprintMix = ease(frame, V68_CUES.S5_BLUEPRINT_START, V68_CUES.S5_BLUEPRINT_END);
  const closingMix = ease(frame, V68_CUES.S5_CHECK_START, V68_CUES.S5_CHECK_END);

  /* ---------------- Koreografi Kamera 5 Scene (9:16 Frustum-Verified) ---------------- */
  let camPos: Vec3 = [6.5, 5.2, 23.0];
  let lookAt: Vec3 = [0, 8.2, 0.5];
  let fov = 56;

  if (frame < V68_SCENES.S2_ORIGINAL.start) {
    // Scene 1: Meluncur masuk ke atrium terang memperlihatkan dua jembatan langit & atap skylight kaca
    const t = ease(frame, 0, V68_SCENES.S2_ORIGINAL.start);
    camPos = [lerp(6.4, -2.8, t), lerp(4.8, 7.6, t), lerp(23.5, 19.6, t)];
    lookAt = [0, lerp(9.0, 7.2, t), lerp(0.0, BEAM_Z, t)];
    fov = lerp(58, 54, t);
  } else if (frame < V68_SCENES.S3_REVISION.start) {
    // Scene 2: Frustum-verified cutaway kedua balok kotak (L4 + L2) di safe zone atas-tengah (bebas subtitle!)
    const tIn = ease(frame, V68_SCENES.S2_ORIGINAL.start, V68_CUES.S2_CUTAWAY_END + 24);
    const tDrift = ease(frame, V68_CUES.S2_SAFE_ARROW_START, V68_SCENES.S3_REVISION.start);
    camPos = [
      lerp(-2.8, 0.5, tIn) + lerp(0, -0.7, tDrift),
      lerp(7.6, 7.1, tIn) + lerp(0, 0.1, tDrift),
      lerp(19.6, 18.25, tIn) + lerp(0, -0.35, tDrift),
    ];
    lookAt = [0, lerp(7.2, 6.9, tIn), BEAM_Z];
    fov = lerp(54, 54, tIn);
  } else if (frame < V68_SCENES.S4_FAILURE.start) {
    // Scene 3: Sedikit rapat agar pemisahan 2 batang & panah merah 200% tajam tanpa terpotong subtitle
    const tZoom = ease(frame, V68_CUES.S3_SPLIT_START - 20, V68_CUES.S3_SPLIT_END + 25);
    const tPan = ease(frame, V68_CUES.S3_DANGER_ARROW_START, V68_SCENES.S4_FAILURE.start);
    camPos = [
      lerp(-0.2, 0.35, tZoom) + lerp(0, -0.45, tPan),
      lerp(7.2, 7.4, tZoom) + lerp(0, 0.4, tPan),
      lerp(17.9, 17.4, tZoom) + lerp(0, -0.6, tPan),
    ];
    lookAt = [0, lerp(6.9, 7.2, tZoom) + lerp(0, 0.5, tPan), BEAM_Z];
    fov = lerp(54, 53, tZoom);
  } else if (frame < V68_SCENES.S5_CLOSING.start) {
    // Scene 4: Close-up mekanis intens pada pelat bawah balok kotak Lantai 4 saat mur pull-through!
    const tClose = ease(frame, V68_SCENES.S4_FAILURE.start, V68_CUES.S4_FAIL_START + 25);
    const tFollow = ease(frame, V68_CUES.S4_CRACK_SFX, V68_CUES.S4_FAIL_END);
    camPos = [
      lerp(-0.1, -0.82, tClose),
      lerp(7.8, BEAM_Y4 - 0.85, tClose) + lerp(0, -1.1, tFollow),
      lerp(16.8, 9.2, tClose) + lerp(0, 1.4, tFollow),
    ];
    lookAt = [
      lerp(0, -0.68, tClose),
      lerp(7.7, BEAM_Y4 - 0.95, tClose) + lerp(0, -1.25, tFollow),
      BEAM_Z,
    ];
    fov = lerp(53, 50, tClose);
  } else {
    // Scene 5: Mundur & orbit tenang di depan diagram blueprint aturan emas di dalam atrium terang
    const tOut = ease(frame, V68_SCENES.S5_CLOSING.start, V68_CUES.S5_BLUEPRINT_END);
    const tOrbit = interpolate(
      frame,
      [V68_SCENES.S5_CLOSING.start, VIDEO68_TOTAL_FRAMES],
      [0, 1],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad) }
    );
    const angle = lerp(-0.16, 0.24, tOrbit);
    const radius = lerp(12.5, 20.5, tOut);
    camPos = [
      Math.sin(angle) * radius,
      lerp(8.2, 8.2, tOut),
      Math.cos(angle) * radius + BEAM_Z * 0.4,
    ];
    lookAt = [0, 7.6, 0.0];
    fov = lerp(50, 54, tOut);
  }

  return (
    <AbsoluteFill style={{ backgroundColor: V68_COLORS.fogAtrium }}>
      {/* VO Utama (Volume 1.0) */}
      <Audio src={staticFile(AUDIO_SRC)} volume={1.0} />

      {/* BGM Pulse Halus (fade out bersih 14 frame terakhir) */}
      <Audio
        src={staticFile('audio/sfx_v2/bgm_pulse.mp3')}
        loop
        volume={(f) => {
          const endFade = interpolate(f, [VIDEO68_TOTAL_FRAMES - 14, VIDEO68_TOTAL_FRAMES], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return 0.075 * endFade;
        }}
      />

      {/* Scene 1 SFX */}
      <Sequence from={V68_CUES.S1_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V68_CUES.S1_FATAL_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.40} />
      </Sequence>

      {/* Scene 2 SFX (Desain Asli Cutaway & Beban 1x) */}
      <Sequence from={V68_CUES.S2_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.40} />
      </Sequence>
      <Sequence from={V68_CUES.S2_SAFE_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>

      {/* Scene 3 SFX (Revisi 2 Batang Terpisah -> 200%) */}
      <Sequence from={V68_CUES.S3_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.44} />
      </Sequence>
      <Sequence from={V68_CUES.S3_DANGER_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.46} />
      </Sequence>
      <Sequence from={V68_CUES.S3_DOUBLE_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.46} />
      </Sequence>

      {/* Scene 4 SFX (Crack + Impact Mekanis Pull-Through) */}
      <Sequence from={V68_CUES.S4_CRACK_SFX} durationInFrames={18}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.56} />
      </Sequence>
      <Sequence from={V68_CUES.S4_IMPACT_SFX} durationInFrames={20}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.54} />
      </Sequence>

      {/* Scene 5 SFX (Closing Blueprint + Centang + CTA) */}
      <Sequence from={V68_CUES.S5_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V68_CUES.S5_CHECK_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>
      <Sequence from={V68_CUES.S5_CTA_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.46} />
      </Sequence>

      {/* Kanvas 3D Atrium Hotel Hyatt Regency (Ramah --gl=swangle) */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [6.8, 4.6, 23.5], fov: 58, near: 0.1, far: 260 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[V68_COLORS.fogAtrium]} />
        <fog attach="fog" args={[V68_COLORS.fogAtrium, 36, 98]} />

        {/* Pencahayaan Interior Atrium Terang dari Skylight Kaca */}
        <hemisphereLight args={['#E6F4FF', '#9A846B', 1.32]} />
        <directionalLight
          position={[8, 28, 16]}
          intensity={1.75}
          color="#FFFBF2"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={2}
          shadow-camera-far={60}
          shadow-camera-left={-18}
          shadow-camera-right={18}
          shadow-camera-top={22}
          shadow-camera-bottom={-4}
          shadow-bias={-0.0006}
        />
        {/* Fill light depan agar cutaway bagian dalam balok kotak baja tajam terbaca */}
        <directionalLight position={[-6, 9, 20]} intensity={0.78} color="#EFF6FF" />
        <pointLight
          position={[0, 10.6, 5.2]}
          intensity={cutawayMix * 1.1}
          distance={14}
          color={dangerArrowMix > 0.3 ? '#FCA5A5' : '#F8FAFC'}
        />

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

        <HyattAtriumEnvironment3D blueprintMix={blueprintMix} dangerDim={dangerDim} />
        <HyattSkywalks3D
          frame={frame}
          cutawayMix={cutawayMix}
          revisiMix={revisiMix}
          safeArrowMix={safeArrowMix}
          dangerArrowMix={dangerArrowMix}
          failT={failT}
          closingMix={closingMix}
        />
      </ThreeCanvas>

      {/* ==================== SCENE 1: HOOK ATRIUM ==================== */}
      <TechCalloutTag
        label="HYATT REGENCY · 1981"
        sublabel="Dua Jembatan Langit Gantung (Lantai 4 & Lantai 2)"
        tone="info"
        startFrame={V68_CUES.S1_TITLE_BADGE_IN}
        endFrame={V68_CUES.S1_FATAL_BADGE_IN - 4}
        y={200}
      />
      <FloatingBadge
        label="1 REVISI KECIL = FATAL!"
        tone="danger"
        startFrame={V68_CUES.S1_FATAL_BADGE_IN}
        endFrame={V68_SCENES.S2_ORIGINAL.start}
        y={204}
        fontSize={34}
        pulse
      />

      {/* ==================== SCENE 2: DESAIN ASLI (1 BATANG MENERUS — AMAN) ==================== */}
      <TechCalloutTag
        label="DESAIN ASLI: 1 BATANG MENERUS"
        sublabel="Menembus Lantai 4 & Lantai 2 dari Atap"
        tone="ok"
        startFrame={V68_CUES.S2_DESIGN_BADGE_IN}
        endFrame={V68_CUES.S2_LOAD_BADGE_IN - 4}
        y={200}
      />
      <FloatingBadge
        label="BEBAN MUR = 1x (AMAN)"
        tone="ok"
        startFrame={V68_CUES.S2_LOAD_BADGE_IN}
        endFrame={V68_SCENES.S3_REVISION.start}
        y={204}
        fontSize={33}
      />
      {/* Callout penunjuk beban langsung sejajar posisi L4 & L2 (bebas subtitle!) */}
      <LoadMeterPill
        label="BEBAN 1x (LANTAI 4 SAJA)"
        tone="ok"
        startFrame={V68_CUES.S2_L4_CALLOUT_IN}
        endFrame={V68_SCENES.S3_REVISION.start}
        x={540}
        y={652}
      />
      <LoadMeterPill
        label="BEBAN 1x (LANTAI 2)"
        tone="ok"
        startFrame={V68_CUES.S2_L2_CALLOUT_IN}
        endFrame={V68_SCENES.S3_REVISION.start}
        x={540}
        y={1048}
      />

      {/* ==================== SCENE 3: REVISI LAPANGAN (2 BATANG — BEBAN 200%) ==================== */}
      <TechCalloutTag
        label="REVISI: 2 BATANG TERPISAH"
        sublabel="Lantai 2 Ikut Digantung ke Balok Lantai 4"
        tone="amber"
        startFrame={V68_CUES.S3_REV_BADGE_IN}
        endFrame={V68_CUES.S3_FATAL_BADGE_IN - 4}
        y={200}
      />
      <FloatingBadge
        label="SECARA FISIKA = FATAL!"
        tone="danger"
        startFrame={V68_CUES.S3_FATAL_BADGE_IN}
        endFrame={V68_CUES.S3_DOUBLE_BADGE_IN - 4}
        y={204}
        fontSize={34}
        pulse
      />
      <TechCalloutTag
        label="BEBAN MUR NAIK 2x (200%)!"
        sublabel="Menahan Lantai 4 + Seluruh Lantai 2 Sekaligus"
        tone="danger"
        startFrame={V68_CUES.S3_DOUBLE_BADGE_IN}
        endFrame={V68_SCENES.S4_FAILURE.start}
        y={198}
        pulse
      />

      {/* ==================== SCENE 4: SIMULASI PULL-THROUGH ==================== */}
      <TechCalloutTag
        label="PULL-THROUGH FAILURE"
        sublabel="Mur Baja Jebol Menembus Pelat Bawah Balok Kotak"
        tone="danger"
        startFrame={V68_CUES.S4_FAIL_BADGE_IN}
        endFrame={V68_SCENES.S5_CLOSING.start}
        y={200}
        pulse
      />

      {/* ==================== SCENE 5: CLOSING ATURAN EMAS ==================== */}
      <TechCalloutTag
        label="ATURAN EMAS TEKNIK SIPIL"
        sublabel="Revisi Lapangan = Wajib Hitung Ulang Struktur!"
        tone="ok"
        startFrame={V68_CUES.S5_RULE_BADGE_IN}
        endFrame={VIDEO68_TOTAL_FRAMES}
        y={196}
      />
      <CleanCtaPill startFrame={V68_CUES.S5_CTA_POP} />

      {/* Subtitle Karaoke Kontras Tinggi */}
      <KaraokeSubtitleV2 subtitles={SUBTITLES} />
    </AbsoluteFill>
  );
};

export const VIDEO68_FPS_EXPORT = VIDEO68_FPS;
