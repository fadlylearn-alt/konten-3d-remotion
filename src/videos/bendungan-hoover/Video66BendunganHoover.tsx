import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_66.subtitles';
import { HooverDam3D } from './HooverDam3D';
import { BlackCanyonEnvironment, HooverSkyAndAtmosphere } from './HooverEnvironment3D';
import { CleanCtaPill, FloatingBadge, KaraokeSubtitleV2, TechCalloutTag } from './OverlayUI';
import { V66_COLORS } from './textures';
import { V66_CUES, V66_SCENES, VIDEO66_FPS, VIDEO66_TOTAL_FRAMES } from './timeline';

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

export const Video66BendunganHoover: React.FC = () => {
  const frame = useCurrentFrame();

  /* ---------------- Parameter Transisi Visual 4 Scene ---------------- */
  // Scene 1: X-Ray shell memudar sekilas memperlihatkan jaringan pipa biru es
  const xrayIn = ease(frame, V66_CUES.S1_XRAY_IN_START, V66_CUES.S1_XRAY_IN_END);
  const xrayOut = ease(frame, V66_CUES.S1_XRAY_OUT_START, V66_CUES.S1_XRAY_OUT_END, 1, 0);
  const xrayMix = frame < V66_CUES.S1_XRAY_OUT_START ? xrayIn : xrayOut;

  // Scene 2: Blok beton monolitik raksasa panas hidrasi + retakan termal gelap
  const monoIn = ease(frame, V66_CUES.S2_MONO_IN_START, V66_CUES.S2_MONO_IN_END);
  const monoOut = ease(frame, V66_SCENES.S3_CUTAWAY_COOL.start, V66_SCENES.S3_CUTAWAY_COOL.start + 30, 1, 0);
  const monoBlockMix = frame < V66_SCENES.S3_CUTAWAY_COOL.start ? monoIn : monoOut;

  const heatMix = ease(frame, V66_CUES.S2_HEAT_START, V66_CUES.S2_HEAT_FULL);
  const crackMix = ease(frame, V66_CUES.S2_CRACK_START, V66_CUES.S2_CRACK_END);

  // Scene 3 & 4: True Front-Open Cutaway — Blok kolom saling mengunci + Hero Block + Pipa Es + Grouting
  const cutawayOpen = ease(frame, V66_CUES.S3_CUTAWAY_IN_START, V66_CUES.S3_CUTAWAY_IN_END);
  const cutawayClose = ease(frame, V66_CUES.S4_SHELL_CLOSE_START, V66_CUES.S4_SHELL_CLOSE_END, 1, 0);
  const cutawayMix = frame < V66_CUES.S4_SHELL_CLOSE_START ? cutawayOpen : cutawayClose;

  const pourProgress = ease(frame, V66_CUES.S3_POUR_START, V66_CUES.S3_POUR_END);
  const pipeRevealMix = ease(frame, V66_CUES.S3_PIPE_IN_START, V66_CUES.S3_PIPE_IN_END);
  const coolProgress = ease(frame, V66_CUES.S3_COOL_START, V66_CUES.S3_COOL_END);
  const groutProgress = ease(frame, V66_CUES.S4_GROUT_START, V66_CUES.S4_GROUT_END);

  // Transisi Golden Hour Black Canyon
  const goldMix = ease(frame, V66_CUES.S4_GOLD_SKY_START, V66_CUES.S4_GOLD_SKY_END);

  // Getaran halus saat retakan termal menjalar (Scene 2)
  const crackShake =
    frame >= V66_CUES.S2_CRACK_START && frame < V66_CUES.S2_CRACK_END
      ? 0.14 * (1 - (frame - V66_CUES.S2_CRACK_START) / (V66_CUES.S2_CRACK_END - V66_CUES.S2_CRACK_START))
      : 0;
  const shakeX = Math.sin(frame * 2.1) * crackShake;
  const shakeY = Math.cos(frame * 2.5) * crackShake * 0.7;

  /* ---------------- Koreografi Kamera 4 Scene (9:16 Frustum-Verified) ---------------- */
  let camPos: Vec3 = [10, 18, 60];
  let lookAt: Vec3 = [0, 7.6, -1.0];
  let fov = 56;

  if (frame < V66_SCENES.S2_MONO_HEAT.start) {
    // Scene 1: Meluncur udara megah di depan lengkung Bendungan Hoover -> X-ray pipa es
    const t = ease(frame, 0, V66_SCENES.S2_MONO_HEAT.start);
    camPos = [lerp(13.5, -5.5, t), lerp(20.5, 13.0, t), lerp(62.0, 50.0, t)];
    lookAt = [lerp(-0.5, 0.2, t), lerp(7.8, 7.0, t), lerp(-1.5, -0.5, t)];
    fov = lerp(57, 54, t);
  } else if (frame < V66_SCENES.S3_CUTAWAY_COOL.start) {
    // Scene 2: Mendekat dramatis ke blok beton monolitik merah-oranye panas hidrasi + retakan termal
    const tIn = ease(frame, V66_SCENES.S2_MONO_HEAT.start, V66_CUES.S2_MONO_IN_END + 25);
    const tPush = ease(frame, V66_CUES.S2_CRACK_START - 20, V66_SCENES.S3_CUTAWAY_COOL.start);
    camPos = [
      lerp(-5.5, 2.8, tIn) + lerp(0, -1.8, tPush),
      lerp(13.0, 7.8, tIn) + lerp(0, -0.6, tPush),
      lerp(50.0, 32.5, tIn) + lerp(0, -3.5, tPush),
    ];
    lookAt = [0, lerp(7.0, 6.2, tIn), lerp(-0.5, 4.4, tIn)];
    fov = lerp(54, 52, tIn);
  } else if (frame < V66_SCENES.S4_GROUT_CLOSING.start) {
    // Scene 3: True Front-Open Cutaway lebar -> zoom rapat ke Hero Column Block (lapis cor + pipa zig-zag + air es!)
    const tWide = ease(frame, V66_SCENES.S3_CUTAWAY_COOL.start, V66_CUES.S3_CUTAWAY_IN_END + 18);
    const tZoom = ease(frame, V66_CUES.S3_POUR_START - 8, V66_CUES.S3_PIPE_IN_END + 22);
    const tCoolPan = ease(frame, V66_CUES.S3_COOL_START, V66_CUES.S3_COOL_END);
    camPos = [
      lerp(1.0, -3.2, tWide) + lerp(0, 5.4, tZoom) + lerp(0, -2.6, tCoolPan),
      lerp(7.2, 8.8, tWide) + lerp(0, -2.2, tZoom) + lerp(0, 0.5, tCoolPan),
      lerp(29.0, 44.0, tWide) + lerp(0, -26.5, tZoom) + lerp(0, 2.4, tCoolPan),
    ];
    lookAt = [
      lerp(0, -0.6, tWide) + lerp(0, 0.6, tZoom),
      lerp(6.2, 6.8, tWide) + lerp(0, -1.4, tZoom),
      lerp(4.4, 0.8, tWide) + lerp(0, 1.4, tZoom),
    ];
    fov = lerp(52, 54, tWide) + lerp(0, -4, tZoom);
  } else {
    // Scene 4: Mundur melihat grouting mengisi celah antarblok -> naik megah Golden Hour orbit atas Lake Mead!
    const tGrout = ease(frame, V66_SCENES.S4_GROUT_CLOSING.start, V66_CUES.S4_GROUT_END);
    const tOrbit = interpolate(
      frame,
      [V66_CUES.S4_SHELL_CLOSE_START, VIDEO66_TOTAL_FRAMES],
      [0, 1],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad) }
    );
    const orbitAngle = lerp(0.16, -0.34, tOrbit);
    const orbitRadius = lerp(48.0, 56.0, tOrbit);

    const basePos: Vec3 = [
      lerp(-0.4, 3.0, tGrout),
      lerp(7.1, 11.2, tGrout),
      lerp(19.9, 44.0, tGrout),
    ];
    const orbitPos: Vec3 = [
      Math.sin(orbitAngle) * orbitRadius,
      lerp(15.5, 29.0, tOrbit),
      Math.cos(orbitAngle) * orbitRadius,
    ];
    camPos = [
      lerp(basePos[0], orbitPos[0], tOrbit),
      lerp(basePos[1], orbitPos[1], tOrbit),
      lerp(basePos[2], orbitPos[2], tOrbit),
    ];
    lookAt = [
      0,
      lerp(6.0, 8.6, tOrbit),
      lerp(1.5, -5.0, tOrbit),
    ];
    fov = lerp(50, 57, tOrbit);
  }

  const finalCamPos: Vec3 = [camPos[0] + shakeX, camPos[1] + shakeY, camPos[2]];

  const fogColor = new THREE.Color(V66_COLORS.fogDay)
    .lerp(new THREE.Color(V66_COLORS.fogGold), goldMix)
    .getStyle();
  const bgColor = new THREE.Color(V66_COLORS.skyDayHorizon)
    .lerp(new THREE.Color(V66_COLORS.skyGoldHorizon), goldMix)
    .getStyle();
  const hemiSky = new THREE.Color('#D4EAFF')
    .lerp(new THREE.Color('#FFD29E'), goldMix)
    .getStyle();
  const sunColor = new THREE.Color('#FFF7E6')
    .lerp(new THREE.Color('#FFB164'), goldMix)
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
          const endFade = interpolate(f, [VIDEO66_TOTAL_FRAMES - 14, VIDEO66_TOTAL_FRAMES], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return 0.08 * endFade;
        }}
      />

      {/* Scene 1 SFX (Hook + X-Ray Pipa Es) */}
      <Sequence from={V66_CUES.S1_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V66_CUES.S1_XRAY_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>

      {/* Scene 2 SFX (Panas Hidrasi & Retak Termal!) */}
      <Sequence from={V66_CUES.S2_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V66_CUES.S2_HEAT_IMPACT_SFX} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V66_CUES.S2_CRACK_SFX} durationInFrames={20}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.56} />
      </Sequence>
      <Sequence from={V66_CUES.S2_CRACK_IMPACT_SFX} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.4} />
      </Sequence>

      {/* Scene 3 SFX (Cutaway Blok Kolom & Air Es Dingin) */}
      <Sequence from={V66_CUES.S3_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V66_CUES.S3_COOL_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>
      <Sequence from={V66_CUES.S3_DONE_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.45} />
      </Sequence>

      {/* Scene 4 SFX (Grouting & Closing Golden Hour CTA) */}
      <Sequence from={V66_CUES.S4_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.4} />
      </Sequence>
      <Sequence from={V66_CUES.S4_GROUT_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V66_CUES.S4_CTA_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.46} />
      </Sequence>

      {/* Kanvas 3D Black Canyon & Bendungan Hoover (Ramah --gl=swangle) */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [13.5, 20.5, 62], fov: 57, near: 0.1, far: 420 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[bgColor]} />
        <fog attach="fog" args={[fogColor, 76, 205]} />

        <hemisphereLight args={[hemiSky, '#7C4B36', 1.24]} />
        <directionalLight
          position={[lerp(24, -26, goldMix), lerp(32, 16, goldMix), 26]}
          intensity={1.92 + goldMix * 0.28}
          color={sunColor}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={2}
          shadow-camera-far={105}
          shadow-camera-left={-36}
          shadow-camera-right={36}
          shadow-camera-top={28}
          shadow-camera-bottom={-10}
          shadow-bias={-0.0005}
        />
        <directionalLight
          position={[-24, 14, 22]}
          intensity={0.62 + goldMix * 0.26}
          color={goldMix > 0.3 ? '#FDE68A' : '#CFE6FA'}
        />
        {/* Cahaya isi khusus potongan cutaway agar blok kolom & pipa zig-zag sangat tajam */}
        <directionalLight
          position={[0, 8, 28]}
          intensity={Math.max(monoBlockMix, cutawayMix) * 0.7}
          color="#FFF8E7"
        />

        <CameraRig3D camPos={finalCamPos} lookAt={lookAt} fov={fov} />

        <HooverSkyAndAtmosphere frame={frame} goldMix={goldMix} />
        <BlackCanyonEnvironment frame={frame} goldMix={goldMix} />
        <HooverDam3D
          frame={frame}
          xrayMix={xrayMix}
          monoBlockMix={monoBlockMix}
          heatMix={heatMix}
          crackMix={crackMix}
          cutawayMix={cutawayMix}
          pourProgress={pourProgress}
          pipeRevealMix={pipeRevealMix}
          coolProgress={coolProgress}
          groutProgress={groutProgress}
          goldMix={goldMix}
        />
      </ThreeCanvas>

      {/* ==================== SCENE 1: HOOK OUTDOOR BENDUNGAN HOOVER ==================== */}
      <TechCalloutTag
        label="HOOVER DAM · 950 KM PIPA ES"
        sublabel="Jaringan Pendingin Raksasa di Dalam Beton"
        tone="ice"
        startFrame={V66_CUES.S1_HOOK_BADGE_IN}
        endFrame={V66_CUES.S1_QUESTION_BADGE_IN - 4}
        y={202}
      />
      <FloatingBadge
        label="KENAPA PAKAI AIR ES?"
        tone="steel"
        startFrame={V66_CUES.S1_QUESTION_BADGE_IN}
        endFrame={V66_SCENES.S2_MONO_HEAT.start}
        y={204}
        fontSize={33}
      />

      {/* ==================== SCENE 2: MASALAH PANAS HIDRASI ==================== */}
      <FloatingBadge
        label="> 2,5 JUTA M³ BETON"
        tone="steel"
        startFrame={V66_CUES.S2_VOLUME_BADGE_IN}
        endFrame={V66_CUES.S2_HEAT_BADGE_IN - 4}
        y={204}
        fontSize={33}
      />
      <TechCalloutTag
        label="PANAS HIDRASI · 125 TAHUN DINGIN"
        sublabel="Jika Dicor Sekaligus Jadi 1 Blok Raksasa!"
        tone="amber"
        startFrame={V66_CUES.S2_HEAT_BADGE_IN}
        endFrame={V66_CUES.S2_CRACK_BADGE_IN - 4}
        y={202}
        pulse
      />
      <TechCalloutTag
        label="RETAK TERMAL!"
        sublabel="Beton Menyusut Tak Merata & Hancur"
        tone="danger"
        startFrame={V66_CUES.S2_CRACK_BADGE_IN}
        endFrame={V66_SCENES.S3_CUTAWAY_COOL.start}
        y={202}
        pulse
      />

      {/* ==================== SCENE 3: CUTAWAY BLOK KOLOM & PIPA ES ==================== */}
      <TechCalloutTag
        label="BLOK KOLOM SALING MENGUNCI"
        sublabel="Dicor Terpisah & Lapis Demi Lapis"
        tone="steel"
        startFrame={V66_CUES.S3_BLOCKS_BADGE_IN}
        endFrame={V66_CUES.S3_ICE_BADGE_IN - 4}
        y={202}
      />
      <TechCalloutTag
        label="AIR ES DINGIN"
        sublabel="Mengalir di Pipa Baja Zig-Zag Tiap Lapisan"
        tone="ice"
        startFrame={V66_CUES.S3_ICE_BADGE_IN}
        endFrame={V66_CUES.S3_DONE_BADGE_IN - 4}
        y={202}
        pulse
      />
      <TechCalloutTag
        label="DINGIN DALAM BULANAN"
        sublabel="Bukan 125 Tahun! Beton Stabil & Kuat"
        tone="ok"
        startFrame={V66_CUES.S3_DONE_BADGE_IN}
        endFrame={V66_SCENES.S4_GROUT_CLOSING.start}
        y={202}
        pulse
      />

      {/* ==================== SCENE 4: GROUTING & CLOSING GOLDEN HOUR ==================== */}
      <TechCalloutTag
        label="GROUTING SEMEN BERTEKANAN"
        sublabel="Seluruh Celah Pipa & Antarblok Menyatu Padat"
        tone="gold"
        startFrame={V66_CUES.S4_GROUT_BADGE_IN}
        endFrame={V66_CUES.S4_QUESTION_BADGE_IN - 4}
        y={202}
        pulse
      />
      <FloatingBadge
        label="PROYEK BETON TERBESAR?"
        tone="amber"
        startFrame={V66_CUES.S4_QUESTION_BADGE_IN}
        endFrame={VIDEO66_TOTAL_FRAMES}
        y={202}
        fontSize={32}
      />
      <CleanCtaPill startFrame={V66_CUES.S4_CTA_POP} />

      {/* Subtitle Karaoke Kontras Tinggi (Outdoor-Ready) */}
      <KaraokeSubtitleV2 subtitles={SUBTITLES} />
    </AbsoluteFill>
  );
};

export const VIDEO66_FPS_EXPORT = VIDEO66_FPS;
