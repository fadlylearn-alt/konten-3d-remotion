import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_75.subtitles';
import { ColumnCutaway3D } from './ColumnCutaway3D';
import { CleanCtaPill, FloatingBadge, KaraokeSubtitleV2, LoadMeterPill, TechCalloutTag } from './OverlayUI';
import { PunchingShearHero3D } from './PunchingShearHero3D';
import { RoofChillerDrag3D } from './RoofChillerDrag3D';
import { SampoongBuilding3D } from './SampoongBuilding3D';
import { SeoulEnvironment3D } from './SeoulEnvironment3D';
import { V75_COLORS } from './textures';
import { V75_CUES, V75_SCENES, VIDEO75_FPS, VIDEO75_TOTAL_FRAMES } from './timeline';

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

export const Video75SampoongMall: React.FC = () => {
  const frame = useCurrentFrame();

  /* ---------------- Penentuan Tahap Scene Aktif (Bersih & Ramah CPU Runner) ---------------- */
  const inBuildingWorld =
    frame < V75_SCENES.S2B_COLUMN.start ||
    (frame >= V75_SCENES.S4B_COLLAPSE.start && frame < V75_SCENES.S5_CLOSING.start);
  const inColumnCutaway =
    frame >= V75_SCENES.S2B_COLUMN.start && frame < V75_SCENES.S3_ROOF_AC.start;
  const inRoofAc =
    frame >= V75_SCENES.S3_ROOF_AC.start && frame < V75_SCENES.S4A_PUNCHING.start;
  const inPunchingHero =
    frame >= V75_SCENES.S4A_PUNCHING.start && frame < V75_SCENES.S4B_COLLAPSE.start;
  const inClosingBlueprint = frame >= V75_SCENES.S5_CLOSING.start;

  /* ---------------- Parameter Animasi Struktur ---------------- */
  // Scene 1: Fasad X-Ray semi-transparan memperlihatkan rangka pelat datar 5 lantai
  const xrayMix = inBuildingWorld && frame < V75_SCENES.S2A_FLOOR5.start
    ? ease(frame, V75_CUES.S1_XRAY_START, V75_CUES.S1_XRAY_END)
    : 0;

  // Scene 2A: Pelanggaran 1 (4 lantai hijau -> Lantai 5 + beton pemanas turun menindih)
  const inS2A = frame >= V75_SCENES.S2A_FLOOR5.start && frame < V75_SCENES.S2B_COLUMN.start;
  const openFront = inS2A ? 1 : 0;
  const orig4Highlight = inS2A
    ? ease(frame, V75_CUES.S2A_ORIG4_IN - 20, V75_CUES.S2A_ORIG4_IN + 20) *
      (1 - ease(frame, V75_CUES.S2A_FLOOR5_DROP_START + 25, V75_CUES.S2A_FLOOR5_DROP_END))
    : 0;
  const floor5DropT = inS2A
    ? ease(frame, V75_CUES.S2A_FLOOR5_DROP_START, V75_CUES.S2A_FLOOR5_DROP_END)
    : 1;
  const heatSlabGlow = inS2A
    ? ease(frame, V75_CUES.S2A_HEAT_GLOW_START, V75_CUES.S2A_HEAT_GLOW_START + 35)
    : 0;

  // Scene 2B: Pelanggaran 2 (kolom 80 cm -> 60 cm, 16 -> 8 tulangan besi)
  const shrinkT = ease(frame, V75_CUES.S2B_SHRINK_START, V75_CUES.S2B_SHRINK_END);
  const rebarCutT = ease(frame, V75_CUES.S2B_REBAR_CUT_START, V75_CUES.S2B_REBAR_CUT_END);

  // Scene 3: Pelanggaran 3 (3 chiller AC 45 ton diseret di atap)
  const dragT = ease(frame, V75_CUES.S3_DRAG_START, V75_CUES.S3_DRAG_END);
  const crackT = ease(frame, V75_CUES.S3_CRACK_START, V75_CUES.S3_CRACK_END);
  const roofShake =
    inRoofAc && dragT > 0.05 && dragT < 0.96
      ? Math.sin(frame * 1.4) * 0.06 * (0.4 + crackT * 0.6)
      : 0;

  // Scene 4A: Punching Shear Hero
  const coneGlowT = ease(frame, V75_CUES.S4A_CONE_START, V75_CUES.S4A_CONE_END);
  const punchDropT = ease(frame, V75_CUES.S4A_PUNCH_START, V75_CUES.S4A_PUNCH_END);

  // Scene 4B: Keruntuhan berantai terkontrol
  const collapseT =
    frame >= V75_SCENES.S4B_COLLAPSE.start && frame < V75_SCENES.S5_CLOSING.start
      ? ease(frame, V75_CUES.S4B_COLLAPSE_START, V75_CUES.S4B_COLLAPSE_END)
      : 0;

  // Scene 5: Blueprint Closing checkmark
  const checkT = ease(frame, V75_CUES.S5_CHECK_START, V75_CUES.S5_CHECK_END);

  /* ---------------- Koreografi Kamera 9:16 (Frustum-Verified) ---------------- */
  let camPos: Vec3 = [22, 12, 34];
  let lookAt: Vec3 = [0, 9.5, 0];
  let fov = 54;

  if (frame < V75_SCENES.S2A_FLOOR5.start) {
    // Scene 1: Exterior glide Seoul -> front semi-transparent flat-slab reveal
    const t1 = ease(frame, 0, V75_CUES.S1_XRAY_START);
    const t2 = ease(frame, V75_CUES.S1_XRAY_START, V75_SCENES.S2A_FLOOR5.start);
    if (frame < V75_CUES.S1_XRAY_START) {
      camPos = [lerp(24, 15, t1), lerp(11.5, 13.5, t1), lerp(36, 31, t1)];
      lookAt = [0, lerp(9.0, 9.5, t1), 0];
      fov = 54;
    } else {
      camPos = [lerp(15, 6.5, t2), lerp(13.5, 11.2, t2), lerp(31, 29, t2)];
      lookAt = [0, lerp(9.5, 9.2, t2), 0];
      fov = lerp(54, 52, t2);
    }
  } else if (frame < V75_SCENES.S2B_COLUMN.start) {
    // Scene 2A: Front-open framing for 4 floors -> 5th floor drop
    const t = ease(frame, V75_SCENES.S2A_FLOOR5.start, V75_SCENES.S2B_COLUMN.start);
    camPos = [lerp(6.5, -5.5, t), lerp(11.5, 12.8, t), lerp(31.5, 33.5, t)];
    lookAt = [0, lerp(9.2, 10.2, t), 0];
    fov = 53;
  } else if (frame < V75_SCENES.S3_ROOF_AC.start) {
    // Scene 2B: Close-up true front-open column cutaway (80 cm -> 60 cm, 16 -> 8 bars)
    const tZoom = ease(frame, V75_SCENES.S2B_COLUMN.start, V75_CUES.S2B_REBAR_CUT_END);
    camPos = [lerp(0.8, -0.45, tZoom), lerp(3.4, 3.2, tZoom), lerp(11.8, 9.8, tZoom)];
    lookAt = [0, 3.1, 0];
    fov = 50;
  } else if (frame < V75_SCENES.S4A_PUNCHING.start) {
    // Scene 3: Rooftop angle looking down at 3 dragged AC chillers + crack propagation
    const t = ease(frame, V75_SCENES.S3_ROOF_AC.start, V75_SCENES.S4A_PUNCHING.start);
    camPos = [lerp(8.5, 4.2, t) + roofShake, lerp(10.8, 9.2, t) + roofShake * 0.5, lerp(17.5, 15.6, t)];
    lookAt = [lerp(2.2, 0.2, t), 0.6, 0.2];
    fov = 52;
  } else if (frame < V75_SCENES.S4B_COLLAPSE.start) {
    // Scene 4A: Hero Punching Shear Cutaway (flat slab + column head!)
    const tIn = ease(frame, V75_SCENES.S4A_PUNCHING.start, V75_CUES.S4A_PUNCH_START + 40);
    camPos = [lerp(1.4, -0.6, tIn), lerp(5.4, 4.7, tIn), lerp(13.2, 11.4, tIn)];
    lookAt = [0, lerp(4.3, 3.9, tIn), 0];
    fov = lerp(52, 50, tIn);
  } else if (frame < V75_SCENES.S5_CLOSING.start) {
    // Scene 4B: Technical pull-back for controlled progressive pancake collapse
    const t = ease(frame, V75_SCENES.S4B_COLLAPSE.start, V75_SCENES.S5_CLOSING.start);
    camPos = [lerp(14, 10, t), lerp(15, 12.5, t), lerp(36, 33, t)];
    lookAt = [0, lerp(9.0, 5.5, t), 0];
    fov = 54;
  } else {
    // Scene 5: Calm elegant blueprint framing for correct Drop Panel + Shear Stud design
    const t = ease(frame, V75_SCENES.S5_CLOSING.start, VIDEO75_TOTAL_FRAMES);
    camPos = [lerp(-1.2, 1.2, t), lerp(4.9, 5.05, t), lerp(14.0, 14.8, t)];
    lookAt = [0, 4.4, 0];
    fov = 50;
  }

  const bgColor = inClosingBlueprint ? V75_COLORS.blueprintBg : V75_COLORS.fogSeoul;

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor }}>
      {/* VO Utama (Volume 1.0) */}
      <Audio src={staticFile(AUDIO_SRC)} volume={1.0} />

      {/* BGM Pulse Halus (fade out 15 frame terakhir) */}
      <Audio
        src={staticFile('audio/sfx_v2/bgm_pulse.mp3')}
        loop
        volume={(f) => {
          const endFade = interpolate(f, [VIDEO75_TOTAL_FRAMES - 15, VIDEO75_TOTAL_FRAMES], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return 0.07 * endFade;
        }}
      />

      {/* Scene 1 SFX */}
      <Sequence from={V75_CUES.S1_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V75_CUES.S1_BADGE_20S_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>

      {/* Scene 2A SFX */}
      <Sequence from={V75_CUES.S2A_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.4} />
      </Sequence>
      <Sequence from={V75_CUES.S2A_FLOOR5_IMPACT_SFX} durationInFrames={20}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.48} />
      </Sequence>

      {/* Scene 2B SFX */}
      <Sequence from={V75_CUES.S2B_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.4} />
      </Sequence>
      <Sequence from={V75_CUES.S2B_SHRINK_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>
      <Sequence from={V75_CUES.S2B_REBAR_CRACK_SFX} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.42} />
      </Sequence>

      {/* Scene 3 SFX (Drag AC + Retak Atap) */}
      <Sequence from={V75_CUES.S3_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V75_CUES.S3_CRACK_SFX_1} durationInFrames={18}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.48} />
      </Sequence>
      <Sequence from={V75_CUES.S3_CRACK_SFX_2} durationInFrames={18}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.52} />
      </Sequence>

      {/* Scene 4A SFX (Hero Punching Shear) */}
      <Sequence from={V75_CUES.S4A_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V75_CUES.S4A_CRACK_SFX} durationInFrames={18}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.56} />
      </Sequence>
      <Sequence from={V75_CUES.S4A_IMPACT_SFX} durationInFrames={20}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.56} />
      </Sequence>

      {/* Scene 4B SFX (Progressive Collapse) */}
      <Sequence from={V75_CUES.S4B_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.4} />
      </Sequence>
      <Sequence from={V75_CUES.S4B_IMPACT_SFX_1} durationInFrames={18}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V75_CUES.S4B_IMPACT_SFX_2} durationInFrames={18}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.46} />
      </Sequence>
      <Sequence from={V75_CUES.S4B_IMPACT_SFX_3} durationInFrames={20}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.52} />
      </Sequence>

      {/* Scene 5 SFX (Closing Blueprint + CTA) */}
      <Sequence from={V75_CUES.S5_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V75_CUES.S5_CHECK_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.45} />
      </Sequence>
      <Sequence from={V75_CUES.S5_CTA_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.46} />
      </Sequence>

      {/* Kanvas 3D Standar Visual V3.5 (Ramah --gl=swangle) */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [24, 11.5, 36], fov: 54, near: 0.1, far: 300 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[bgColor]} />
        {!inClosingBlueprint && (
          <fog attach="fog" args={[V75_COLORS.fogSeoul, 52, 130]} />
        )}

        {/* Pencahayaan Natural Sore Cerah-Mendung + Bayangan Jatuh Nyata (1024x1024) */}
        <hemisphereLight
          args={[
            inClosingBlueprint ? '#BAE6FD' : '#E2ECF5',
            inClosingBlueprint ? '#082F49' : '#7A7872',
            inClosingBlueprint ? 1.25 : 1.15,
          ]}
        />
        <directionalLight
          position={[18, 32, 22]}
          intensity={inClosingBlueprint ? 1.45 : 1.75}
          color={inClosingBlueprint ? '#E0F2FE' : '#FFF8EC'}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={2}
          shadow-camera-far={95}
          shadow-camera-left={-28}
          shadow-camera-right={28}
          shadow-camera-top={28}
          shadow-camera-bottom={-10}
          shadow-bias={-0.0006}
        />
        {/* Fill light depan agar cutaway kolom & pelat beton tajam terbaca */}
        <directionalLight position={[-12, 10, 24]} intensity={0.68} color="#DCEEFF" />

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

        {/* Layer 1: Eksterior Kota Seoul & Gedung Mal Sampoong (Scene 1, 2A, 4B) */}
        <SeoulEnvironment3D visible={inBuildingWorld} />
        <SampoongBuilding3D
          visible={inBuildingWorld}
          xrayMix={xrayMix}
          floor5DropT={floor5DropT}
          orig4Highlight={orig4Highlight}
          heatSlabGlow={heatSlabGlow}
          openFront={openFront}
          collapseT={collapseT}
          showRoofChillers={!inS2A || floor5DropT > 0.25}
          frame={frame}
        />

        {/* Layer 2: True Front-Open Cutaway Kolom 80cm -> 60cm (Scene 2B) */}
        <ColumnCutaway3D
          visible={inColumnCutaway}
          shrinkT={shrinkT}
          rebarCutT={rebarCutT}
          frame={frame}
        />

        {/* Layer 3: Atap Beton & 3 Unit Chiller AC 45 Ton Diseret (Scene 3) */}
        <RoofChillerDrag3D
          visible={inRoofAc}
          dragT={dragT}
          crackT={crackT}
          frame={frame}
        />

        {/* Layer 4 & 5: Hero Punching Shear Cutaway & Closing Blueprint Struktur Aman */}
        <PunchingShearHero3D
          visible={inPunchingHero || inClosingBlueprint}
          coneGlowT={coneGlowT}
          punchDropT={punchDropT}
          isBlueprintMode={inClosingBlueprint}
          checkT={checkT}
          frame={frame}
        />
      </ThreeCanvas>

      {/* ==================== SCENE 1 HUD: HOOK ==================== */}
      <TechCalloutTag
        label="MAL SAMPOONG · 1995"
        sublabel="Pusat Perbelanjaan 5 Lantai · Seoul, Korea Selatan"
        tone="info"
        startFrame={V75_CUES.S1_TITLE_IN}
        endFrame={V75_CUES.S1_BADGE_20S_IN - 4}
      />
      <TechCalloutTag
        label="AMBRUK DALAM 20 DETIK"
        sublabel="Bukan Gempa · Pelanggaran Desain Struktur"
        tone="danger"
        startFrame={V75_CUES.S1_BADGE_20S_IN}
        endFrame={V75_SCENES.S2A_FLOOR5.start}
        pulse
      />

      {/* ==================== SCENE 2A HUD: PELANGGARAN 1 ==================== */}
      <FloatingBadge
        label="3 PELANGGARAN FATAL"
        tone="danger"
        startFrame={V75_CUES.S2A_FATAL3_IN}
        endFrame={V75_CUES.S2A_ORIG4_IN - 4}
        pulse
      />
      <TechCalloutTag
        label="4 LANTAI (DESAIN ASLI)"
        sublabel="Awalnya Dirancang untuk Gedung Perkantoran"
        tone="ok"
        startFrame={V75_CUES.S2A_ORIG4_IN}
        endFrame={V75_CUES.S2A_FLOOR5_BADGE_IN - 4}
      />
      <TechCalloutTag
        label="LANTAI 5 + BETON PEMANAS"
        sublabel="Pelanggaran 1 · Beban Mati Melonjak Tajam"
        tone="amber"
        startFrame={V75_CUES.S2A_FLOOR5_BADGE_IN}
        endFrame={V75_SCENES.S2B_COLUMN.start}
      />

      {/* ==================== SCENE 2B HUD: PELANGGARAN 2 ==================== */}
      <TechCalloutTag
        label="PELANGGARAN 2 · PANGKAS KOLOM"
        sublabel="Demi Ruang Toko & Eskalator Lebih Luas"
        tone="amber"
        startFrame={V75_CUES.S2B_CUT_BADGE_IN}
        endFrame={V75_CUES.S2B_SIZE_BADGE_IN - 4}
      />
      <TechCalloutTag
        label="80 CM → 60 CM"
        sublabel="Diameter Kolom Beton Diperkecil Drastis"
        tone="amber"
        startFrame={V75_CUES.S2B_SIZE_BADGE_IN}
        endFrame={V75_CUES.S2B_REBAR_BADGE_IN - 4}
      />
      <TechCalloutTag
        label="16 BESI → 8 BESI!"
        sublabel="Tulangan Besi Ulir Dipangkas Setengahnya"
        tone="danger"
        startFrame={V75_CUES.S2B_REBAR_BADGE_IN}
        endFrame={V75_SCENES.S3_ROOF_AC.start}
        pulse
      />
      <LoadMeterPill
        label={shrinkT < 0.45 ? 'Ø 80 CM' : 'Ø 60 CM'}
        tone={shrinkT < 0.45 ? 'ok' : 'danger'}
        startFrame={V75_CUES.S2B_CUT_BADGE_IN + 12}
        endFrame={V75_SCENES.S3_ROOF_AC.start}
        x={540}
        y={735}
      />

      {/* ==================== SCENE 3 HUD: PELANGGARAN 3 ==================== */}
      <TechCalloutTag
        label="3 UNIT AC · TOTAL 45 TON"
        sublabel="Pelanggaran 3 · Pemindahan Chiller di Atap"
        tone="amber"
        startFrame={V75_CUES.S3_AC_BADGE_IN}
        endFrame={V75_CUES.S3_DRAG_BADGE_IN - 4}
      />
      <TechCalloutTag
        label="DISERET TANPA CRANE!"
        sublabel="Pelat Atap Retak Parah di Atas Kepala Kolom"
        tone="danger"
        startFrame={V75_CUES.S3_DRAG_BADGE_IN}
        endFrame={V75_SCENES.S4A_PUNCHING.start}
        pulse
      />

      {/* ==================== SCENE 4A HUD: HERO PUNCHING SHEAR ==================== */}
      <TechCalloutTag
        label="PELAT DATAR TANPA BALOK"
        sublabel="Beban Atap Langsung Menekan Ujung Kolom"
        tone="amber"
        startFrame={V75_CUES.S4A_FLATSLAB_IN}
        endFrame={V75_CUES.S4A_HERO_BADGE_IN - 4}
      />
      <TechCalloutTag
        label="GESER PONS (PUNCHING SHEAR)"
        sublabel="Ujung Kolom Menembus Pelat Seperti Paku & Kardus"
        tone="danger"
        startFrame={V75_CUES.S4A_HERO_BADGE_IN}
        endFrame={V75_SCENES.S4B_COLLAPSE.start}
        pulse
      />

      {/* ==================== SCENE 4B HUD: PROGRESSIVE COLLAPSE ==================== */}
      <TechCalloutTag
        label="KERUNTUHAN BERANTAI"
        sublabel="1 Kolom Jebol → Pelat Lantai 5 → 1 Berhantaman"
        tone="danger"
        startFrame={V75_CUES.S4B_BADGE_IN}
        endFrame={V75_SCENES.S5_CLOSING.start}
        pulse
      />

      {/* ==================== SCENE 5 HUD: CLOSING BLUEPRINT ==================== */}
      <TechCalloutTag
        label="KESELAMATAN STRUKTUR TIDAK BOLEH DITAWAR"
        sublabel="Flat Slab Aman: Drop Panel + Tulangan Geser Lengkap"
        tone="ok"
        startFrame={V75_CUES.S5_RULE_BADGE_IN}
        endFrame={VIDEO75_TOTAL_FRAMES}
      />
      <CleanCtaPill startFrame={V75_CUES.S5_CTA_POP} />

      {/* Subtitle Karaoke Kontras Tinggi */}
      <KaraokeSubtitleV2 subtitles={SUBTITLES} />
    </AbsoluteFill>
  );
};

export const VIDEO75_FPS_EXPORT = VIDEO75_FPS;
