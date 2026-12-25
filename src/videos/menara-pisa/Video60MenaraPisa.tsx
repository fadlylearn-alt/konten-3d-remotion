import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_60.subtitles';
import {
  CleanCtaPill,
  FloatingBadge,
  KaraokeSubtitleV2,
  TechCalloutTag,
  TiltCompareBadges,
} from './OverlayUI';
import { OutdoorSkyAndAtmosphere, TuscanyLandscape } from './PisaEnvironment3D';
import { PisaTowerHero } from './PisaTower3D';
import { V60_COLORS } from './textures';
import { V60_CUES, V60_SCENES, VIDEO60_FPS, VIDEO60_TOTAL_FRAMES } from './timeline';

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

export const Video60MenaraPisa: React.FC = () => {
  const frame = useCurrentFrame();

  // Transisi buka/tutup penampang cutaway bawah tanah
  const cutawayOpen = ease(frame, V60_CUES.S2_CUTAWAY_OPEN, V60_CUES.S2_CUTAWAY_FULL);
  const cutawayClose = ease(frame, V60_CUES.S5_CUTAWAY_CLOSE_START, V60_CUES.S5_CUTAWAY_CLOSE_END, 1, 0);
  const cutawayMix = frame < V60_CUES.S5_CUTAWAY_CLOSE_START ? cutawayOpen : cutawayClose;

  // Transisi cahaya siang cerah -> Golden Hour sore keemasan di Scene 5
  const goldenMix = ease(frame, V60_CUES.S5_GOLDEN_START, V60_CUES.S5_GOLDEN_END);

  /* ---------------- Koreografi Kamera 5 Scene (Outdoor Penuh 9:16) ---------------- */
  let camPos: Vec3 = [6.4, 4.2, 14.5];
  let lookAt: Vec3 = [0.6, 3.8, 0.0];
  let fov = 47;

  if (frame < V60_SCENES.S2_CUTAWAY.start) {
    // Scene 1: Hook Outdoor Penuh — orbit megah mengelilingi Menara Miring Pisa berlatar langit & bukit Tuscany
    const t = ease(frame, 0, V60_SCENES.S2_CUTAWAY.start);
    const angle = lerp(-0.34, 0.36, t);
    const radius = lerp(16.2, 14.2, t);
    camPos = [Math.sin(angle) * radius, lerp(4.6, 3.8, t), Math.cos(angle) * radius];
    lookAt = [lerp(0.65, 0.85, t), lerp(4.1, 3.9, t), 0.0];
    fov = lerp(48, 46, t);
  } else if (frame < V60_SCENES.S3_PAUSE_CRISIS.start) {
    // Scene 2: Menukik halus ke potongan penampang bawah tanah (fondasi 3M + lempung lunak)
    const t = ease(frame, V60_SCENES.S2_CUTAWAY.start, V60_CUES.S2_CUTAWAY_FULL + 40);
    const tHold = ease(frame, V60_CUES.S2_CUTAWAY_FULL + 40, V60_SCENES.S3_PAUSE_CRISIS.start);
    camPos = [
      lerp(5.2, 1.4, t) + lerp(0, -1.6, tHold),
      lerp(3.8, 0.35, t) + lerp(0, -0.32, tHold),
      lerp(14.2, 10.6, t) + lerp(0, -1.2, tHold),
    ];
    lookAt = [lerp(0.85, 0.15, t), lerp(3.9, -0.35, t), 0.0];
    fov = 46;
  } else if (frame < V60_SCENES.S4_RESCUE.start) {
    // Scene 3: Jeda 100 tahun (konsolidasi tanah) -> tarik naik sedikit saat Krisis 1990 (5,5°)
    const tPause = ease(frame, V60_SCENES.S3_PAUSE_CRISIS.start, V60_CUES.S3_YEAR_1990);
    const tCrisis = ease(frame, V60_CUES.S3_YEAR_1990, V60_CUES.S3_CRISIS_TILT_END);
    const shake =
      frame >= V60_CUES.S3_CRISIS_BADGE_IN && frame < V60_SCENES.S4_RESCUE.start
        ? Math.sin(frame * 2.4) * 0.036
        : 0;
    camPos = [
      lerp(-0.2, 2.2, tPause) + lerp(0, 1.6, tCrisis) + shake,
      lerp(0.03, 0.45, tPause) + lerp(0, 2.85, tCrisis) + shake * 0.5,
      lerp(9.4, 10.4, tPause) + lerp(0, 4.6, tCrisis),
    ];
    lookAt = [
      lerp(0.15, 0.3, tPause) + lerp(0, 0.75, tCrisis),
      lerp(-0.55, -0.25, tPause) + lerp(0, 3.65, tCrisis),
      0.0,
    ];
    fov = 47;
  } else if (frame < V60_SCENES.S5_CLOSING.start) {
    // Scene 4: Fokus ke sisi Utara (-X) — pemberat timah turun & pipa bor menyedot tanah di bawah fondasi
    const tIn = ease(frame, V60_SCENES.S4_RESCUE.start, V60_CUES.S4_LEAD_DROP_START + 20);
    const tDrill = ease(frame, V60_CUES.S4_DRILL_IN_START - 8, V60_CUES.S4_RIGHTING_START + 30);
    camPos = [
      lerp(3.8, -3.2, tIn) + lerp(0, -0.5, tDrill),
      lerp(3.3, 1.85, tIn) + lerp(0, -1.05, tDrill),
      lerp(15.0, 11.2, tIn) + lerp(0, -0.8, tDrill),
    ];
    lookAt = [lerp(1.05, -0.85, tIn), lerp(3.4, 0.45, tIn) + lerp(0, -0.45, tDrill), 0.0];
    fov = 46;
  } else {
    // Scene 5: Naik kembali ke udara terbuka saat cahaya beralih Golden Hour, orbit megah sekitar Pisa!
    const tLift = ease(frame, V60_SCENES.S5_CLOSING.start, V60_CUES.S5_GOLDEN_END - 20);
    const tOrbit = interpolate(frame, [V60_SCENES.S5_CLOSING.start, VIDEO60_TOTAL_FRAMES], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.quad),
    });
    const angle = lerp(-0.38, 0.72, tOrbit);
    const radius = lerp(11.6, 15.8, tLift);
    camPos = [Math.sin(angle) * radius, lerp(1.5, 4.9, tLift), Math.cos(angle) * radius];
    lookAt = [lerp(-0.35, 0.55, tLift), lerp(1.2, 4.0, tLift), 0.0];
    fov = lerp(46, 48, tLift);
  }

  // Warna latar & fog atmosferik senada cakrawala (siang -> Golden Hour)
  const fogColor = new THREE.Color(V60_COLORS.fogDay)
    .lerp(new THREE.Color(V60_COLORS.fogGold), goldenMix)
    .getStyle();
  const bgColor = new THREE.Color(V60_COLORS.skyDayMid)
    .lerp(new THREE.Color(V60_COLORS.skyGoldHorizon), goldenMix)
    .getStyle();
  const hemiSky = new THREE.Color('#B8DCFA').lerp(new THREE.Color('#FFD29D'), goldenMix).getStyle();
  const hemiGround = new THREE.Color('#5C8743').lerp(new THREE.Color('#6D5236'), goldenMix).getStyle();
  const sunColor = new THREE.Color('#FFF8E7').lerp(new THREE.Color('#FFBA72'), goldenMix).getStyle();

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor }}>
      {/* VO Utama (Volume 1.0) */}
      <Audio src={staticFile(AUDIO_SRC)} volume={1.0} />

      {/* BGM Pulse Halus (0.085, fade out 14 frame terakhir) */}
      <Audio
        src={staticFile('audio/sfx_v2/bgm_pulse.mp3')}
        loop
        volume={(f) => {
          const endFade = interpolate(f, [VIDEO60_TOTAL_FRAMES - 14, VIDEO60_TOTAL_FRAMES], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return 0.085 * endFade;
        }}
      />

      {/* Scene 1 SFX */}
      <Sequence from={V60_CUES.S1_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V60_CUES.S1_TILT_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.4} />
      </Sequence>
      <Sequence from={V60_CUES.S1_SURVIVE_BOOM_SFX} durationInFrames={18}>
        <Audio src={staticFile('audio/sfx_v2/vine_boom.mp3')} volume={0.34} />
      </Sequence>

      {/* Scene 2 SFX (Cutaway Bawah Tanah) */}
      <Sequence from={V60_CUES.S2_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V60_CUES.S2_CLAY_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.4} />
      </Sequence>
      <Sequence from={V60_CUES.S2_FOUND_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>

      {/* Scene 3 SFX (Jeda 100 Tahun & Krisis 1990) */}
      <Sequence from={V60_CUES.S3_CONSOL_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V60_CUES.S3_1990_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.44} />
      </Sequence>
      <Sequence from={V60_CUES.S3_CRISIS_CRACK_SFX} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.46} />
      </Sequence>

      {/* Scene 4 SFX (Pemberat Timah & Under-Excavation) */}
      <Sequence from={V60_CUES.S4_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V60_CUES.S4_LEAD_IMPACT_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.44} />
      </Sequence>
      <Sequence from={V60_CUES.S4_SUCTION_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.4} />
      </Sequence>

      {/* Scene 5 SFX (Hasil +45 CM & Closing Golden Hour) */}
      <Sequence from={V60_CUES.S5_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V60_CUES.S5_FIXED_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V60_CUES.S5_SAFE_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>
      <Sequence from={V60_CUES.S5_CTA_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>

      {/* Kanvas 3D Outdoor Penuh (Ramah --gl=swangle: tanpa Reflector/Bloom/SSAO) */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [6.4, 4.2, 14.5], fov: 47, near: 0.1, far: 260 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[bgColor]} />
        <fog attach="fog" args={[fogColor, 26, 108]} />

        {/* 3-Point Outdoor Lighting (Siang Italia -> Golden Hour Hangat) */}
        <hemisphereLight args={[hemiSky, hemiGround, lerp(1.18, 0.96, goldenMix)]} />
        <directionalLight
          position={[lerp(-12, -20, goldenMix), lerp(20, 9.5, goldenMix), lerp(14, 10, goldenMix)]}
          intensity={lerp(1.85, 2.05, goldenMix)}
          color={sunColor}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={2}
          shadow-camera-far={62}
          shadow-camera-left={-14}
          shadow-camera-right={14}
          shadow-camera-top={16}
          shadow-camera-bottom={-10}
          shadow-bias={-0.0005}
        />
        <directionalLight
          position={[14, 10, -8]}
          intensity={lerp(0.58, 0.65, goldenMix)}
          color={goldenMix > 0.4 ? '#FDBA74' : '#DCEEFF'}
        />
        <directionalLight position={[0, 8, -14]} intensity={0.42} color="#FFF3D6" />

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />
        <OutdoorSkyAndAtmosphere frame={frame} goldenMix={goldenMix} />
        <TuscanyLandscape frame={frame} cutawayMix={cutawayMix} goldenMix={goldenMix} />
        <PisaTowerHero frame={frame} />
      </ThreeCanvas>

      {/* ==================== SCENE 1 FLOATING BADGES ==================== */}
      <FloatingBadge
        label="1173 · TINGGI 56 M"
        tone="amber"
        startFrame={V60_CUES.S1_HERO_BADGE_IN}
        endFrame={V60_CUES.S1_TILT_BADGE_IN - 4}
        y={210}
        fontSize={36}
        pulse
      />
      <TechCalloutTag
        label="MIRING SEJAK LANTAI 3"
        sublabel="Menara Miring Pisa · Italia"
        tone="slate"
        startFrame={V60_CUES.S1_TILT_BADGE_IN}
        endFrame={V60_CUES.S1_SURVIVE_BADGE_IN - 4}
        y={210}
      />
      <FloatingBadge
        label="8,5 ABAD NGGAK PERNAH AMBRUK!"
        tone="ok"
        startFrame={V60_CUES.S1_SURVIVE_BADGE_IN}
        endFrame={V60_SCENES.S2_CUTAWAY.start}
        y={210}
        fontSize={31}
        pulse
      />

      {/* ==================== SCENE 2 FLOATING BADGES ==================== */}
      <FloatingBadge
        label="PENAMPANG BAWAH TANAH"
        tone="earth"
        startFrame={V60_CUES.S2_HEIGHT_BADGE_IN}
        endFrame={V60_CUES.S2_CLAY_BADGE_IN - 4}
        y={210}
        fontSize={32}
      />
      <TechCalloutTag
        label="TANAH LEMPUNG LUNAK"
        sublabel="Bekas Rawa · Terkompresi di Sisi Selatan"
        tone="earth"
        startFrame={V60_CUES.S2_CLAY_BADGE_IN}
        endFrame={V60_CUES.S2_FOUND_BADGE_IN - 4}
        y={210}
      />
      <FloatingBadge
        label="FONDASI DANGKAL · CUMA 3 M"
        tone="amber"
        startFrame={V60_CUES.S2_FOUND_BADGE_IN}
        endFrame={V60_SCENES.S3_PAUSE_CRISIS.start}
        y={210}
        fontSize={32}
        pulse
      />

      {/* ==================== SCENE 3 FLOATING BADGES ==================== */}
      <TechCalloutTag
        label="JEDA HAMPIR 100 TAHUN"
        sublabel="Proyek Berhenti Karena Perang"
        tone="slate"
        startFrame={V60_CUES.S3_PAUSE_BADGE_IN}
        endFrame={V60_CUES.S3_CONSOL_BADGE_IN - 4}
        y={210}
      />
      <TechCalloutTag
        label="KONSOLIDASI TANAH"
        sublabel="Lempung Lunak Memadat Perlahan"
        tone="ok"
        startFrame={V60_CUES.S3_CONSOL_BADGE_IN}
        endFrame={V60_CUES.S3_YEAR_1990 - 4}
        y={210}
        pulse
      />
      <FloatingBadge
        label="TAHUN 1990"
        tone="slate"
        startFrame={V60_CUES.S3_YEAR_1990}
        endFrame={V60_CUES.S3_CRISIS_BADGE_IN - 4}
        y={210}
        fontSize={38}
      />
      <TechCalloutTag
        label="5,5° — AMBANG ROBOH!"
        sublabel="Beban Gravitasi Keluar Pusat Fondasi"
        tone="danger"
        startFrame={V60_CUES.S3_CRISIS_BADGE_IN}
        endFrame={V60_SCENES.S4_RESCUE.start}
        y={210}
        pulse
      />

      {/* ==================== SCENE 4 FLOATING BADGES ==================== */}
      <FloatingBadge
        label="OPERASI PENYELAMATAN GEOTEKNIK"
        tone="info"
        startFrame={V60_CUES.S4_OPS_BADGE_IN}
        endFrame={V60_CUES.S4_LEAD_BADGE_IN - 4}
        y={210}
        fontSize={29}
      />
      <TechCalloutTag
        label="PEMBERAT TIMAH"
        sublabel="Ditumpuk di Sisi Utara (Lebih Tinggi)"
        tone="slate"
        startFrame={V60_CUES.S4_LEAD_BADGE_IN}
        endFrame={V60_CUES.S4_SUCTION_BADGE_IN - 4}
        y={210}
      />
      <TechCalloutTag
        label="PENYEDOTAN TANAH UTARA"
        sublabel="Under-Excavation · Tarik Balik Gravitasi"
        tone="info"
        startFrame={V60_CUES.S4_SUCTION_BADGE_IN}
        endFrame={V60_SCENES.S5_CLOSING.start}
        y={210}
        pulse
      />

      {/* ==================== SCENE 5 CLOSING BADGES ==================== */}
      <TiltCompareBadges
        startFrame={V60_CUES.S5_FIXED_BADGE_IN}
        endFrame={V60_CUES.S5_SAFE_BADGE_IN - 4}
        y={206}
      />
      <FloatingBadge
        label="AMAN 200+ TAHUN ✅"
        tone="ok"
        startFrame={V60_CUES.S5_SAFE_BADGE_IN}
        endFrame={V60_CUES.S5_QUESTION_BADGE_IN - 4}
        y={210}
        fontSize={36}
        pulse
      />
      <FloatingBadge
        label="MIRING ATAU LURUS SEKALIAN?"
        tone="amber"
        startFrame={V60_CUES.S5_QUESTION_BADGE_IN}
        endFrame={VIDEO60_TOTAL_FRAMES}
        y={202}
        fontSize={32}
      />
      <CleanCtaPill startFrame={V60_CUES.S5_CTA_POP} />

      {/* Subtitle Karaoke V2 (Backdrop Pill Tipis Outdoor-Ready) */}
      <KaraokeSubtitleV2 subtitles={SUBTITLES} />
    </AbsoluteFill>
  );
};

export const VIDEO60_FPS_EXPORT = VIDEO60_FPS;
