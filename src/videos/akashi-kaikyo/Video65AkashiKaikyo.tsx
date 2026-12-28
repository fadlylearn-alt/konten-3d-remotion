import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_65.subtitles';
import { AkashiBridge3D, BRIDGE_DIMS } from './AkashiBridge3D';
import { AkashiSkyAndAtmosphere, AkashiStraitAndCutaway } from './AkashiEnvironment3D';
import { CleanCtaPill, FloatingBadge, KaraokeSubtitleV2, TechCalloutTag } from './OverlayUI';
import { V65_COLORS } from './textures';
import { V65_CUES, V65_SCENES, VIDEO65_FPS, VIDEO65_TOTAL_FRAMES } from './timeline';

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

export const Video65AkashiKaikyo: React.FC = () => {
  const frame = useCurrentFrame();

  /* ---------------- Parameter Atmosfer & Transisi ---------------- */
  // Langit cerah -> mendung dramatis saat gempa -> kembali cerah saat revisi -> Golden Hour senja
  const quakeIn = ease(frame, V65_CUES.S1_QUAKE_START, V65_CUES.S1_QUAKE_START + 55);
  const quakeOut = ease(frame, V65_CUES.S3_GREEN_STABLE_START, V65_SCENES.S4_DECK_REVISION.start + 60, 1, 0);
  const quakeMix = frame < V65_SCENES.S3_TOWER_TMD.start ? quakeIn : quakeOut;

  const goldMix = ease(frame, V65_CUES.S5_GOLD_SKY_START, V65_CUES.S5_GOLD_SKY_END);

  // True Front-Open Cutaway (Scene 2 terbuka penuh, Scene 3 tetap agak terbuka untuk fondasi caisson, Scene 4 menutup rapi)
  const cutawayOpen = ease(frame, V65_CUES.S2_CUTAWAY_OPEN_START, V65_CUES.S2_CUTAWAY_OPEN_END);
  const cutawayClose = ease(frame, V65_CUES.S4_CUTAWAY_CLOSE_START, V65_CUES.S4_CUTAWAY_CLOSE_END, 1, 0);
  const cutawayMix = frame < V65_SCENES.S4_DECK_REVISION.start ? cutawayOpen : cutawayClose;

  // Pergeseran patahan lempeng selatan (+1 M visual = 2.6 unit)
  const southShift = ease(frame, V65_CUES.S2_SLIDE_START, V65_CUES.S2_SLIDE_END, 0, 2.6);
  const southX = BRIDGE_DIMS.SOUTH_TOWER_BASE_X + southShift;

  // Glow retakan sesar merah & gelombang seismik
  const faultGlow =
    frame < V65_SCENES.S3_TOWER_TMD.start
      ? ease(frame, V65_CUES.S2_FAULT_GLOW_START, V65_CUES.S2_FAULT_GLOW_START + 26)
      : ease(frame, V65_SCENES.S3_TOWER_TMD.start, V65_SCENES.S3_TOWER_TMD.start + 35, 1, 0);

  const seismicWaveMix =
    frame < V65_SCENES.S2_CUTAWAY_FAULT.start
      ? ease(frame, V65_CUES.S1_QUAKE_START, V65_CUES.S1_QUAKE_START + 25)
      : ease(frame, V65_SCENES.S2_CUTAWAY_FAULT.start + 120, V65_SCENES.S2_CUTAWAY_FAULT.start + 170, 1, 0);

  // Getaran kamera terkontrol saat Gempa Kobe 1995 (f 182 - 350) & puncak patahan (f 400 - 490)
  const quakeShakeAmt =
    frame >= V65_CUES.S1_QUAKE_START && frame < V65_SCENES.S2_CUTAWAY_FAULT.start
      ? 0.24 * ease(frame, V65_CUES.S1_QUAKE_START, V65_CUES.S1_QUAKE_START + 18)
      : frame >= V65_CUES.S2_FAULT_GLOW_START && frame < V65_CUES.S2_SLIDE_END - 20
        ? 0.14
        : 0;
  const shakeX = Math.sin(frame * 1.9) * quakeShakeAmt;
  const shakeY = Math.cos(frame * 2.3) * quakeShakeAmt * 0.7;

  // Ayunan elastis menara baja & peredam getaran internal (TMD)
  let southSwayRad = 0;
  let northSwayRad = 0;
  if (frame >= V65_CUES.S1_QUAKE_START && frame < V65_SCENES.S2_CUTAWAY_FAULT.start) {
    southSwayRad = Math.sin((frame - V65_CUES.S1_QUAKE_START) * 0.34) * 0.032 * quakeIn;
    northSwayRad = Math.sin((frame - V65_CUES.S1_QUAKE_START) * 0.31 + 1.1) * 0.025 * quakeIn;
  } else if (frame >= V65_CUES.S2_SLIDE_START && frame < V65_SCENES.S3_TOWER_TMD.start) {
    southSwayRad = Math.sin((frame - V65_CUES.S2_SLIDE_START) * 0.24) * 0.026;
  } else if (frame >= V65_SCENES.S3_TOWER_TMD.start && frame < V65_SCENES.S4_DECK_REVISION.start) {
    const dt = (frame - V65_SCENES.S3_TOWER_TMD.start) / 30;
    const damp = Math.exp(-dt * 0.26); // teredam elegan oleh TMD!
    southSwayRad = Math.sin(dt * 4.4) * 0.072 * damp;
    northSwayRad = Math.sin(dt * 4.1 + 1.2) * 0.018 * damp;
  }

  // Warna stres & stabilitas hijau menara baja
  const towerStressMix =
    frame < V65_SCENES.S3_TOWER_TMD.start
      ? ease(frame, V65_CUES.S2_SPAN_RISK_BADGE_IN, V65_CUES.S2_SPAN_RISK_BADGE_IN + 28)
      : ease(frame, V65_CUES.S3_GREEN_STABLE_START, V65_CUES.S3_GREEN_STABLE_END, 1, 0);

  const towerGreenMix =
    frame < V65_SCENES.S4_DECK_REVISION.start
      ? ease(frame, V65_CUES.S3_GREEN_STABLE_START, V65_CUES.S3_GREEN_STABLE_END)
      : ease(frame, V65_SCENES.S4_DECK_REVISION.start, V65_SCENES.S4_DECK_REVISION.start + 45, 1, 0);

  // Cutaway & gerak counter-phase TMD Block
  const tmdOpenMix =
    frame < V65_SCENES.S4_DECK_REVISION.start
      ? ease(frame, V65_CUES.S3_TMD_OPEN_START, V65_CUES.S3_TMD_OPEN_END)
      : ease(frame, V65_SCENES.S4_DECK_REVISION.start, V65_SCENES.S4_DECK_REVISION.start + 24, 1, 0);
  const tmdOffset = -southSwayRad * 9.0; // BERLAWANAN arah ayunan menara & pas di dalam bingkai kompak TMD!

  const caissonGlowMix =
    frame < V65_SCENES.S4_DECK_REVISION.start
      ? ease(frame, V65_CUES.S3_CAISSON_BADGE_IN - 10, V65_CUES.S3_CAISSON_BADGE_IN + 24)
      : ease(frame, V65_SCENES.S4_DECK_REVISION.start, V65_SCENES.S4_DECK_REVISION.start + 24, 1, 0);

  // Animasi Scene 4: Hangers turun -> segmen dek rangka baja naik -> closure tengah (+1 M) berpendar biru-emas
  const hangerProgress = ease(frame, V65_CUES.S4_HANGERS_IN_START, V65_CUES.S4_HANGERS_IN_END);
  const deckProgress = ease(frame, V65_CUES.S4_DECK_IN_START, V65_CUES.S4_DECK_IN_END);
  const closureDropProgress = ease(frame, V65_CUES.S4_CLOSURE_DROP_START, V65_CUES.S4_CLOSURE_DROP_END);
  const closureGlow =
    frame < V65_SCENES.S5_CLOSING.start
      ? ease(frame, V65_CUES.S4_CLOSURE_DROP_START, V65_CUES.S4_CLOSURE_DROP_START + 25)
      : ease(frame, V65_SCENES.S5_CLOSING.start + 15, V65_SCENES.S5_CLOSING.start + 70, 1, 0);

  // Panah ukur 3D
  const shiftArrowMix =
    frame < V65_SCENES.S3_TOWER_TMD.start
      ? ease(frame, V65_CUES.S2_SLIDE_START + 8, V65_CUES.S2_SLIDE_START + 35)
      : ease(frame, V65_SCENES.S3_TOWER_TMD.start, V65_SCENES.S3_TOWER_TMD.start + 20, 1, 0);

  const spanArrowMix =
    frame < V65_SCENES.S5_CLOSING.start
      ? ease(frame, V65_CUES.S4_REVISION_BADGE_IN - 8, V65_CUES.S4_REVISION_BADGE_IN + 28)
      : ease(frame, V65_SCENES.S5_CLOSING.start, V65_SCENES.S5_CLOSING.start + 30, 1, 0);

  /* ---------------- Koreografi Kamera 5 Scene (Standar Visual V3 9:16 Frustum-Verified) ---------------- */
  let camPos: Vec3 = [14, 13, 56];
  let lookAt: Vec3 = [0, 6.2, 0];
  let fov = 56;

  if (frame < V65_SCENES.S2_CUTAWAY_FAULT.start) {
    // Scene 1: Tampak megah Jembatan Akashi Kaikyo (kedua menara + kabel penuh dalam frame 9:16!)
    const t = ease(frame, 0, V65_SCENES.S2_CUTAWAY_FAULT.start);
    camPos = [lerp(15.5, 5.5, t), lerp(13.2, 8.8, t), lerp(57.0, 53.0, t)];
    lookAt = [lerp(-0.5, 0.4, t), lerp(6.2, 4.6, t), 0];
    fov = lerp(56, 54, t);
  } else if (frame < V65_SCENES.S3_TOWER_TMD.start) {
    // Scene 2: True Front-Open Cutaway — Kedua caisson, retakan sesar merah & +1 M terlihat utuh!
    const tIn = ease(frame, V65_SCENES.S2_CUTAWAY_FAULT.start, V65_CUES.S2_CUTAWAY_OPEN_END + 20);
    const tTrack = ease(frame, V65_CUES.S2_SLIDE_START, V65_CUES.S2_SPAN_RISK_BADGE_IN + 45);
    camPos = [
      lerp(5.5, 1.2, tIn) + lerp(0, 1.4, tTrack),
      lerp(8.8, -1.6, tIn) + lerp(0, 0.8, tTrack),
      lerp(53.0, 51.5, tIn) + lerp(0, 4.5, tTrack),
    ];
    lookAt = [lerp(0.4, 1.2, tIn) + lerp(0, 0.8, tTrack), lerp(4.6, -1.6, tIn) + lerp(0, 0.8, tTrack), -0.8];
    fov = lerp(54, 55, tIn);
  } else if (frame < V65_SCENES.S4_DECK_REVISION.start) {
    // Scene 3: Zoom 3/4 diagonal ke Menara Baja 283 M Selatan — X-bracing & TMD cutaway jelas lalu turun ke caisson!
    const tIn = ease(frame, V65_SCENES.S3_TOWER_TMD.start, V65_CUES.S3_TMD_OPEN_START + 25);
    const tTmd = ease(frame, V65_CUES.S3_TMD_OPEN_START, V65_CUES.S3_GREEN_STABLE_END);
    const tDown = ease(frame, V65_CUES.S3_CAISSON_BADGE_IN - 22, V65_CUES.S3_CAISSON_BADGE_IN + 38);

    camPos = [
      southX + lerp(-9.5, 4.8, tIn) + lerp(0, -1.2, tTmd) + lerp(0, 2.2, tDown),
      lerp(-0.5, 11.2, tIn) + lerp(0, 0.2, tTmd) + lerp(0, -11.0, tDown),
      lerp(52.0, 17.0, tIn) + lerp(0, -2.2, tTmd) + lerp(0, 8.2, tDown),
    ];
    lookAt = [
      southX + lerp(-9.0, 0.0, tIn),
      lerp(-1.5, 10.6, tIn) + lerp(0, -0.3, tTmd) + lerp(0, -12.6, tDown),
      0.8,
    ];
    fov = lerp(55, 50, tIn);
  } else if (frame < V65_SCENES.S5_CLOSING.start) {
    // Scene 4: Lebar megah menyaksikan hanger & dek rangka baja meluncur menyambung (+1 M closure tengah!)
    const tIn = ease(frame, V65_SCENES.S4_DECK_REVISION.start, V65_CUES.S4_CUTAWAY_CLOSE_END + 25);
    const tCenter = ease(frame, V65_CUES.S4_DECK_IN_START + 25, V65_CUES.S4_CLOSURE_DROP_END);
    camPos = [
      lerp(southX + 6.6, 2.0, tIn) + lerp(0, -0.8, tCenter),
      lerp(0.5, 12.2, tIn) + lerp(0, -2.4, tCenter),
      lerp(25.0, 58.5, tIn) + lerp(0, -10.5, tCenter),
    ];
    lookAt = [lerp(southX, 1.3, tIn), lerp(-2.0, 5.8, tIn) + lerp(0, -0.5, tCenter), 0];
    fov = lerp(50, 56, tIn);
  } else {
    // Scene 5: Closing Golden Hour — orbit elegan menyusuri Jembatan Akashi Kaikyo utuh!
    const tOrbit = interpolate(frame, [V65_SCENES.S5_CLOSING.start, VIDEO65_TOTAL_FRAMES], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.quad),
    });
    const angle = lerp(0.18, 0.56, tOrbit);
    const radius = lerp(54.0, 62.0, tOrbit);
    camPos = [1.3 + Math.sin(angle) * radius, lerp(11.8, 17.5, tOrbit), Math.cos(angle) * radius];
    lookAt = [1.0, lerp(6.2, 7.0, tOrbit), 0];
    fov = 55;
  }

  // Terapkan getaran gempa halus ke kamera
  const finalCamPos: Vec3 = [camPos[0] + shakeX, camPos[1] + shakeY, camPos[2]];

  // Warna kabut & pencahayaan siang -> gempa mendung -> golden hour senja
  const fogColor = new THREE.Color(V65_COLORS.fogDay)
    .lerp(new THREE.Color(V65_COLORS.fogQuake), quakeMix)
    .lerp(new THREE.Color(V65_COLORS.fogGold), goldMix)
    .getStyle();
  const bgColor = new THREE.Color(V65_COLORS.skyDayHorizon)
    .lerp(new THREE.Color(V65_COLORS.skyQuakeHorizon), quakeMix)
    .lerp(new THREE.Color(V65_COLORS.skyGoldHorizon), goldMix)
    .getStyle();
  const hemiSky = new THREE.Color('#CBE6FF')
    .lerp(new THREE.Color('#7C869E'), quakeMix)
    .lerp(new THREE.Color('#FFD9A8'), goldMix)
    .getStyle();
  const sunColor = new THREE.Color('#FFF8E7')
    .lerp(new THREE.Color('#C4B5B0'), quakeMix)
    .lerp(new THREE.Color('#FFB870'), goldMix)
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
          const endFade = interpolate(f, [VIDEO65_TOTAL_FRAMES - 14, VIDEO65_TOTAL_FRAMES], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return 0.08 * endFade;
        }}
      />

      {/* Scene 1 SFX */}
      <Sequence from={V65_CUES.S1_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V65_CUES.S1_QUAKE_CRACK_SFX} durationInFrames={20}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.55} />
      </Sequence>
      <Sequence from={V65_CUES.S1_QUAKE_IMPACT_1} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.48} />
      </Sequence>
      <Sequence from={V65_CUES.S1_QUAKE_IMPACT_2} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.36} />
      </Sequence>

      {/* Scene 2 SFX (Cutaway Patahan Sesar & Pergeseran +1 M) */}
      <Sequence from={V65_CUES.S2_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V65_CUES.S2_FAULT_CRACK_SFX} durationInFrames={20}>
        <Audio src={staticFile('audio/sfx_v2/crack.mp3')} volume={0.52} />
      </Sequence>
      <Sequence from={V65_CUES.S2_SHIFT_IMPACT_SFX} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.44} />
      </Sequence>
      <Sequence from={V65_CUES.S2_SHIFT_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>

      {/* Scene 3 SFX (TMD Internal & Menara Hijau Stabil) */}
      <Sequence from={V65_CUES.S3_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.4} />
      </Sequence>
      <Sequence from={V65_CUES.S3_TMD_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V65_CUES.S3_STABLE_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>

      {/* Scene 4 SFX (Revisi Bentang & Closure +1 M) */}
      <Sequence from={V65_CUES.S4_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>
      {[V65_CUES.S4_DECK_PULSE_1, V65_CUES.S4_DECK_PULSE_2, V65_CUES.S4_DECK_PULSE_3].map((sf, i) => (
        <Sequence key={i} from={sf} durationInFrames={12}>
          <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.22} />
        </Sequence>
      ))}
      <Sequence from={V65_CUES.S4_CLOSURE_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.48} />
      </Sequence>

      {/* Scene 5 SFX (Golden Hour Closing & CTA) */}
      <Sequence from={V65_CUES.S5_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.4} />
      </Sequence>
      <Sequence from={V65_CUES.S5_CTA_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>

      {/* Kanvas 3D Selat Akashi & Jembatan Akashi Kaikyo (Ramah --gl=swangle) */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [14, 13, 56], fov: 56, near: 0.1, far: 420 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[bgColor]} />
        <fog attach="fog" args={[fogColor, 68, 195]} />

        <hemisphereLight args={[hemiSky, '#3D4C59', lerp(1.22, 0.85, quakeMix)]} />
        <directionalLight
          position={[lerp(22, -26, goldMix), lerp(28, 14, goldMix), 24]}
          intensity={lerp(1.95, 1.1, quakeMix) + goldMix * 0.25}
          color={sunColor}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={2}
          shadow-camera-far={95}
          shadow-camera-left={-36}
          shadow-camera-right={36}
          shadow-camera-top={26}
          shadow-camera-bottom={-14}
          shadow-bias={-0.0005}
        />
        <directionalLight
          position={[-22, 12, 18]}
          intensity={0.62 + goldMix * 0.28}
          color={goldMix > 0.3 ? '#FDE68A' : '#CBD5E1'}
        />
        {/* Cahaya isi khusus potongan cutaway agar lapisan dasar laut & TMD tajam */}
        <directionalLight position={[0, 4, 24]} intensity={Math.max(cutawayMix, tmdOpenMix) * 0.72} color="#FFF8E7" />

        <CameraRig3D camPos={finalCamPos} lookAt={lookAt} fov={fov} />

        <AkashiSkyAndAtmosphere frame={frame} quakeMix={quakeMix} goldMix={goldMix} />
        <AkashiStraitAndCutaway
          frame={frame}
          quakeMix={quakeMix}
          goldMix={goldMix}
          cutawayMix={cutawayMix}
          southShift={southShift}
          faultGlow={faultGlow}
          seismicWaveMix={seismicWaveMix}
        />
        <AkashiBridge3D
          frame={frame}
          southShift={southShift}
          southSwayRad={southSwayRad}
          northSwayRad={northSwayRad}
          towerGreenMix={towerGreenMix}
          towerStressMix={towerStressMix}
          tmdOpenMix={tmdOpenMix}
          tmdOffset={tmdOffset}
          caissonGlowMix={caissonGlowMix}
          hangerProgress={hangerProgress}
          deckProgress={deckProgress}
          closureDropProgress={closureDropProgress}
          closureGlow={closureGlow}
          shiftArrowMix={shiftArrowMix}
          spanArrowMix={spanArrowMix}
          goldMix={goldMix}
        />
      </ThreeCanvas>

      {/* ==================== SCENE 1: HOOK KONSTRUKSI & GEMPA KOBE ==================== */}
      <FloatingBadge
        label="AKASHI KAIKYO · 1995"
        tone="steel"
        startFrame={V65_CUES.S1_TITLE_BADGE_IN}
        endFrame={V65_CUES.S1_QUAKE_BADGE_IN - 4}
        y={204}
        fontSize={33}
      />
      <TechCalloutTag
        label="GEMPA KOBE 1995 · M 6,9"
        sublabel="Menghantam Tepat di Bawah Selat Akashi!"
        tone="danger"
        startFrame={V65_CUES.S1_QUAKE_BADGE_IN}
        endFrame={V65_SCENES.S2_CUTAWAY_FAULT.start}
        y={202}
        pulse
      />

      {/* ==================== SCENE 2: CUTAWAY PATAHAN SESAR DASAR LAUT ==================== */}
      <FloatingBadge
        label="MENARA 283 M"
        tone="steel"
        startFrame={V65_CUES.S2_TOWER_BADGE_IN}
        endFrame={V65_CUES.S2_SHIFT_BADGE_IN - 4}
        y={204}
        fontSize={34}
      />
      <TechCalloutTag
        label="BERGESER +1 METER!"
        sublabel="Patahan Dasar Laut Menarik Menara Selatan"
        tone="danger"
        startFrame={V65_CUES.S2_SHIFT_BADGE_IN}
        endFrame={V65_CUES.S2_SPAN_RISK_BADGE_IN - 4}
        y={202}
        pulse
      />
      <TechCalloutTag
        label="BENTANG ~2 KM · +1 M"
        sublabel="Seharusnya Merobohkan Struktur Jembatan"
        tone="amber"
        startFrame={V65_CUES.S2_SPAN_RISK_BADGE_IN}
        endFrame={V65_SCENES.S3_TOWER_TMD.start}
        y={202}
      />

      {/* ==================== SCENE 3: KETAHANAN MENARA BAJA & TMD ==================== */}
      <FloatingBadge
        label="TETAP BERDIRI TEGAK!"
        tone="ok"
        startFrame={V65_CUES.S3_STANDING_BADGE_IN}
        endFrame={V65_CUES.S3_TMD_BADGE_IN - 4}
        y={204}
        fontSize={33}
        pulse
      />
      <TechCalloutTag
        label="BAJA LENTUR + PEREDAM"
        sublabel="Tuned Mass Damper (TMD) Redam Getaran Internal"
        tone="ok"
        startFrame={V65_CUES.S3_TMD_BADGE_IN}
        endFrame={V65_CUES.S3_CAISSON_BADGE_IN - 4}
        y={202}
        pulse
      />
      <TechCalloutTag
        label="FONDASI CAISSON BETON"
        sublabel="Mencengkeram Kuat Dasar Laut Selat Akashi"
        tone="info"
        startFrame={V65_CUES.S3_CAISSON_BADGE_IN}
        endFrame={V65_SCENES.S4_DECK_REVISION.start}
        y={202}
      />

      {/* ==================== SCENE 4: REVISI BENTANG 1.990 M -> 1.991 M ==================== */}
      <TechCalloutTag
        label="HITUNG ULANG KABEL"
        sublabel="Rangka Dek Jalan Belum Terpasang Saat Gempa"
        tone="info"
        startFrame={V65_CUES.S4_CABLE_BADGE_IN}
        endFrame={V65_CUES.S4_REVISION_BADGE_IN - 4}
        y={202}
      />
      <TechCalloutTag
        label="1.990 M → 1.991 M (+1 M)"
        sublabel="Desain Bentang Tengah Diperpanjang Presisi!"
        tone="gold"
        startFrame={V65_CUES.S4_REVISION_BADGE_IN}
        endFrame={V65_SCENES.S5_CLOSING.start}
        y={202}
        pulse
      />

      {/* ==================== SCENE 5: CLOSING GOLDEN HOUR ==================== */}
      <FloatingBadge
        label="REVISI PROYEK RAKSASA?"
        tone="amber"
        startFrame={V65_CUES.S5_QUESTION_BADGE_IN}
        endFrame={VIDEO65_TOTAL_FRAMES}
        y={202}
        fontSize={32}
      />
      <CleanCtaPill startFrame={V65_CUES.S5_CTA_POP} />

      {/* Subtitle Karaoke Kontras Tinggi (Outdoor-Ready) */}
      <KaraokeSubtitleV2 subtitles={SUBTITLES} />
    </AbsoluteFill>
  );
};

export const VIDEO65_FPS_EXPORT = VIDEO65_FPS;
