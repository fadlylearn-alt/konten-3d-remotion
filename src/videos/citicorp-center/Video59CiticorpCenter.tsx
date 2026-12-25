import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_59.subtitles';
import { ChevronJointCloseUp, CiticorpTowerDiorama, StudioFloor } from './CiticorpModels3D';
import {
  CleanCtaPill,
  FloatingBadge,
  KaraokeSubtitleV2,
  TechCalloutTag,
  WindAngleCompareBadges,
} from './OverlayUI';
import { getSkyDayTexture, getSkyNightTexture, V59_COLORS } from './textures';
import { V59_CUES, V59_SCENES, VIDEO59_FPS, VIDEO59_TOTAL_FRAMES } from './timeline';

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

export const Video59CiticorpCenter: React.FC = () => {
  const frame = useCurrentFrame();
  const skyDay = getSkyDayTexture();
  const skyNight = getSkyNightTexture();

  // Transisi pencahayaan malam biru dramatis pada adegan las rahasia (Scene 3)
  const nightMix =
    frame >= V59_SCENES.S3_JOINT_WELD.start && frame < V59_SCENES.S4_CLOSING.start
      ? ease(frame, V59_CUES.S3_NIGHT_TRANSITION, V59_CUES.S3_NIGHT_TRANSITION + 28)
      : 0;

  /* ---------------- Koreografi Kamera 4 Segmen (9:16) ---------------- */
  let camPos: Vec3 = [7.6, 5.2, 11.8];
  let lookAt: Vec3 = [0.0, 4.15, 0.0];
  let fov = 46;

  if (frame < V59_SCENES.S2_WIND_SIM.start) {
    // Scene 1: Hero Citicorp Center -> Gereja tua sudut -> 4 kolom tengah sisi
    const tOrbit = ease(frame, 0, V59_CUES.S1_UNIQUE_START);
    const tDrop = ease(frame, V59_CUES.S1_UNIQUE_START, V59_CUES.S1_STILTS_HIGHLIGHT);
    const tBaseOrbit = ease(frame, V59_CUES.S1_STILTS_HIGHLIGHT, V59_SCENES.S2_WIND_SIM.start);

    const angle = lerp(0.55, 0.92, tOrbit) + lerp(0, -0.45, tDrop) + lerp(0, 0.65, tBaseOrbit);
    const radius = lerp(14.8, 12.6, tOrbit) + lerp(0, -3.0, tDrop);
    camPos = [
      Math.sin(angle) * radius,
      lerp(5.8, 4.9, tOrbit) + lerp(0, -2.55, tDrop),
      Math.cos(angle) * radius,
    ];
    lookAt = [
      lerp(0.0, 0.65, ease(frame, V59_CUES.S1_CHURCH_FOCUS, V59_CUES.S1_CHURCH_FOCUS + 24) * (1 - tBaseOrbit)),
      lerp(4.2, 1.55, tDrop),
      0.0,
    ];
    fov = lerp(47, 45, tDrop);
  } else if (frame < V59_SCENES.S3_JOINT_WELD.start) {
    // Scene 2: Semi-transparent X-ray chevron & simulasi angin 90° -> 45°
    const tRot = ease(frame, V59_CUES.S2_WIND45_ROTATE - 10, V59_CUES.S2_WIND45_ROTATE + 38);
    const tStart = ease(frame, V59_SCENES.S2_WIND_SIM.start, V59_CUES.S2_WIND90_START);
    const overloadShake =
      frame >= V59_CUES.S2_OVERLOAD_START ? Math.sin(frame * 2.2) * 0.045 : 0;

    const angle = lerp(-0.18, 0.72, tRot) + lerp(0.25, 0, tStart);
    const radius = lerp(13.2, 12.2, tRot);
    camPos = [
      Math.sin(angle) * radius + overloadShake,
      lerp(4.8, 5.4, tRot) + overloadShake * 0.5,
      Math.cos(angle) * radius,
    ];
    lookAt = [0.0, 4.35, 0.0];
    fov = 47;
  } else if (frame < V59_SCENES.S4_CLOSING.start) {
    // Scene 3: Zoom Close-Up Sambungan Baut -> Penguatan Pelat Las Malam
    const tIn = ease(frame, V59_SCENES.S3_JOINT_WELD.start, V59_CUES.S3_BOLT_SHAKE_START + 18);
    const tNight = ease(frame, V59_CUES.S3_NIGHT_TRANSITION, V59_CUES.S3_WELD_END);
    const boltShake =
      frame >= V59_CUES.S3_BOLT_SHAKE_START && frame < V59_CUES.S3_GUSSET_SLIDE_START
        ? Math.sin(frame * 3.1) * 0.038
        : 0;
    const angle = lerp(0.32, 0.04, tIn) + lerp(0, -0.24, tNight);
    const radius = lerp(5.8, 4.85, tIn) + lerp(0, 0.45, tNight);
    camPos = [
      Math.sin(angle) * radius + boltShake,
      lerp(2.7, 2.38, tIn) + boltShake * 0.5,
      Math.cos(angle) * radius,
    ];
    lookAt = [0.0, 2.18, 0.0];
    fov = 46;
  } else {
    // Scene 4: Orbit Naik Megah Mengelilingi Citicorp Center Kokoh
    const t = interpolate(frame, [V59_SCENES.S4_CLOSING.start, VIDEO59_TOTAL_FRAMES], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.quad),
    });
    const angle = lerp(-0.52, 0.85, t);
    const radius = lerp(13.6, 12.2, t);
    camPos = [Math.sin(angle) * radius, lerp(3.4, 6.4, t), Math.cos(angle) * radius];
    lookAt = [0.0, lerp(3.6, 4.5, t), 0.0];
    fov = 46;
  }

  const showJointCloseUp =
    frame >= V59_SCENES.S3_JOINT_WELD.start && frame < V59_SCENES.S4_CLOSING.start;

  const towerMode: 'hook' | 'windsim' | 'closing' =
    frame < V59_SCENES.S2_WIND_SIM.start
      ? 'hook'
      : frame < V59_SCENES.S3_JOINT_WELD.start
        ? 'windsim'
        : 'closing';

  const bgColor = new THREE.Color(V59_COLORS.skyMid)
    .lerp(new THREE.Color(V59_COLORS.skyNightMid), nightMix)
    .getStyle();
  const fogColor = new THREE.Color(V59_COLORS.fogDay)
    .lerp(new THREE.Color(V59_COLORS.fogNight), nightMix)
    .getStyle();

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor }}>
      {/* VO Utama (Volume 1.0) */}
      <Audio src={staticFile(AUDIO_SRC)} volume={1.0} />

      {/* BGM Pulse Halus (0.09, fade out 14 frame terakhir) */}
      <Audio
        src={staticFile('audio/sfx_v2/bgm_pulse.mp3')}
        loop
        volume={(f) => {
          const endFade = interpolate(f, [VIDEO59_TOTAL_FRAMES - 14, VIDEO59_TOTAL_FRAMES], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return 0.09 * endFade;
        }}
      />

      {/* Scene 1 SFX */}
      <Sequence from={V59_CUES.S1_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V59_CUES.S1_DANGER_BOOM_SFX} durationInFrames={18}>
        <Audio src={staticFile('audio/sfx_v2/vine_boom.mp3')} volume={0.35} />
      </Sequence>
      <Sequence from={V59_CUES.S1_STUDENT_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.4} />
      </Sequence>
      <Sequence from={V59_CUES.S1_CHURCH_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V59_CUES.S1_STILTS_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>

      {/* Scene 2 SFX (Simulasi Angin 90° -> 45° +40%) */}
      <Sequence from={V59_CUES.S2_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V59_CUES.S2_FREEZE_BOOM_SFX} durationInFrames={18}>
        <Audio src={staticFile('audio/sfx_v2/vine_boom.mp3')} volume={0.34} />
      </Sequence>
      <Sequence from={V59_CUES.S2_WIND90_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.4} />
      </Sequence>
      <Sequence from={V59_CUES.S2_WIND45_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.48} />
      </Sequence>
      <Sequence from={V59_CUES.S2_OVERLOAD_CRACK_SFX} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.5} />
      </Sequence>

      {/* Scene 3 SFX (Sambungan Baut -> Pengelasan Pelat Baja Malam) */}
      <Sequence from={V59_CUES.S3_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V59_CUES.S3_BOLT_CRACK_SFX} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.48} />
      </Sequence>
      <Sequence from={V59_CUES.S3_WELD_POP_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V59_CUES.S3_REINFORCED_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.46} />
      </Sequence>

      {/* Scene 4 SFX */}
      <Sequence from={V59_CUES.S4_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V59_CUES.S4_CTA_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>

      {/* Kanvas 3D Studio Terang-Modern (bertransisi malam biru dramatis di Scene 3) */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [7.6, 5.2, 11.8], fov: 46, near: 0.1, far: 260 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[bgColor]} />
        <fog attach="fog" args={[fogColor, 26, 86]} />

        {/* Latar langit studio siang / malam */}
        <mesh position={[0, 6.0, -34]}>
          <planeGeometry args={[112, 112]} />
          <meshBasicMaterial map={nightMix > 0.45 ? skyNight : skyDay} />
        </mesh>

        {/* 3-Point Lighting adaptif siang -> malam biru dramatis */}
        <hemisphereLight
          args={[
            nightMix > 0.45 ? '#60A5FA' : '#FFFFFF',
            nightMix > 0.45 ? '#0F172A' : '#94A3B8',
            lerp(1.38, 0.72, nightMix),
          ]}
        />
        <directionalLight
          position={[-8, 17, 13]}
          intensity={lerp(1.75, 0.92, nightMix)}
          color={nightMix > 0.45 ? '#BFDBFE' : '#FFFFFF'}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={1}
          shadow-camera-far={55}
          shadow-camera-left={-12}
          shadow-camera-right={12}
          shadow-camera-top={14}
          shadow-camera-bottom={-10}
          shadow-bias={-0.0005}
        />
        <directionalLight
          position={[11, 11, -7]}
          intensity={lerp(0.86, 1.05, nightMix)}
          color={nightMix > 0.45 ? '#38BDF8' : '#E0F2FE'}
        />
        <directionalLight
          position={[0, 9, -12]}
          intensity={lerp(0.56, 0.48, nightMix)}
          color="#FEF3C7"
        />

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />
        <StudioFloor nightMix={nightMix} />

        {showJointCloseUp ? (
          <ChevronJointCloseUp frame={frame} nightMix={nightMix} />
        ) : (
          <CiticorpTowerDiorama frame={frame} mode={towerMode} />
        )}
      </ThreeCanvas>

      {/* ==================== SCENE 1 FLOATING BADGES ==================== */}
      <FloatingBadge
        label="279 M · NEW YORK 1978"
        tone="amber"
        startFrame={V59_CUES.S1_HERO_BADGE_IN}
        endFrame={V59_CUES.S1_DANGER_BADGE_IN - 4}
        y={216}
        fontSize={36}
        pulse
      />
      <FloatingBadge
        label="NYARIS ROBOH DI MANHATTAN!"
        tone="danger"
        startFrame={V59_CUES.S1_DANGER_BADGE_IN}
        endFrame={V59_CUES.S1_STUDENT_BADGE_IN - 4}
        y={216}
        fontSize={33}
        pulse
      />
      <TechCalloutTag
        label="DISELAMATKAN MAHASISWI"
        sublabel="Berawal dari Pertanyaan Tugas Kuliah"
        tone="info"
        startFrame={V59_CUES.S1_STUDENT_BADGE_IN}
        endFrame={V59_CUES.S1_UNIQUE_START - 4}
        y={216}
      />
      <FloatingBadge
        label="CITICORP CENTER · DESAIN UNIK"
        tone="slate"
        startFrame={V59_CUES.S1_UNIQUE_START}
        endFrame={V59_CUES.S1_CHURCH_FOCUS - 4}
        y={216}
        fontSize={32}
      />
      <TechCalloutTag
        label="GEREJA TUA DI SUDUT LAHAN"
        sublabel="Sudut Gedung Dibuat Menggantung (Kantilever)"
        tone="amber"
        startFrame={V59_CUES.S1_CHURCH_FOCUS}
        endFrame={V59_CUES.S1_STILTS_HIGHLIGHT - 4}
        y={216}
      />
      <TechCalloutTag
        label="4 KOLOM DI TENGAH TIAP SISI"
        sublabel="Bukan di Keempat Sudut Gedung!"
        tone="info"
        startFrame={V59_CUES.S1_STILTS_HIGHLIGHT}
        endFrame={V59_SCENES.S2_WIND_SIM.start}
        y={216}
        pulse
      />

      {/* ==================== SCENE 2 FLOATING BADGES ==================== */}
      <TechCalloutTag
        label="TELEPON DIANE HARTLEY"
        sublabel="Cek Ketahanan Angin Miring 45°?"
        tone="info"
        startFrame={V59_CUES.S2_DIANE_BADGE_IN}
        endFrame={V59_CUES.S2_WIND90_BADGE_IN - 4}
        y={216}
      />
      <TechCalloutTag
        label="ANGIN TEGAK LURUS (90°)"
        sublabel="Rangka V Terbalik · Beban Masih Aman"
        tone="ok"
        startFrame={V59_CUES.S2_WIND90_BADGE_IN}
        endFrame={V59_CUES.S2_OVERLOAD_BADGE_IN - 4}
        y={216}
      />
      <WindAngleCompareBadges
        startFrame={V59_CUES.S2_OVERLOAD_BADGE_IN}
        endFrame={V59_SCENES.S3_JOINT_WELD.start}
        y={212}
      />

      {/* ==================== SCENE 3 FLOATING BADGES ==================== */}
      <TechCalloutTag
        label="SAMBUNGAN BAUT · RAWAN LEPAS!"
        sublabel="Gambar Kerja Las Diganti Baut Saat Konstruksi"
        tone="danger"
        startFrame={V59_CUES.S3_BOLT_BADGE_IN}
        endFrame={V59_CUES.S3_NIGHT_BADGE_IN - 4}
        y={216}
        pulse
      />
      <TechCalloutTag
        label="PENGELASAN RAHASIA MALAM HARI"
        sublabel="Pelat Baja Penguat (Gusset Plate) · 3 Bulan"
        tone="night"
        startFrame={V59_CUES.S3_NIGHT_BADGE_IN}
        endFrame={V59_CUES.S3_REINFORCED_BADGE_IN - 4}
        y={216}
      />
      <FloatingBadge
        label="REINFORCED WELD ✅"
        tone="ok"
        startFrame={V59_CUES.S3_REINFORCED_BADGE_IN}
        endFrame={V59_SCENES.S4_CLOSING.start}
        y={216}
        fontSize={36}
        pulse
      />

      {/* ==================== SCENE 4 CLOSING BADGES ==================== */}
      <FloatingBadge
        label="KOKOH & SELAMATKAN RIBUAN NYAWA ✅"
        tone="ok"
        startFrame={V59_CUES.S4_BADGE_IN}
        endFrame={VIDEO59_TOTAL_FRAMES}
        y={202}
        fontSize={31}
      />
      <CleanCtaPill startFrame={V59_CUES.S4_CTA_POP} />

      {/* Subtitle Karaoke V2 (TANPA Kotak Hitam) */}
      <KaraokeSubtitleV2 subtitles={SUBTITLES} />
    </AbsoluteFill>
  );
};

export const VIDEO59_FPS_EXPORT = VIDEO59_FPS;
