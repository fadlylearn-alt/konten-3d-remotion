import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_69.subtitles';
import { GCansCutawaySystem3D } from './GCansCutawaySystem3D';
import { GCansPumpStation3D } from './GCansPumpStation3D';
import { GCansTempleHall3D } from './GCansTempleHall3D';
import { GCansUpliftPhysics3D } from './GCansUpliftPhysics3D';
import { CleanCtaPill, FloatingBadge, KaraokeSubtitleV2, LoadMeterPill, TechCalloutTag } from './OverlayUI';
import { V69_COLORS } from './textures';
import { V69_CUES, V69_SCENES, VIDEO69_FPS, VIDEO69_TOTAL_FRAMES } from './timeline';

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

export const Video69GCansTokyo: React.FC = () => {
  const frame = useCurrentFrame();

  const activeScene =
    frame < V69_SCENES.S2_CUTAWAY.start
      ? 'temple_hook'
      : frame < V69_SCENES.S3_UPLIFT.start
        ? 'cutaway'
        : frame < V69_SCENES.S4_PUMPS.start
          ? 'uplift'
          : frame < V69_SCENES.S5_CLOSING.start
            ? 'pumps'
            : 'temple_closing';

  // ---------------- Parameter Animasi Antar Scene ----------------
  const floodMix = ease(frame, V69_CUES.S2_FLOOD_START, V69_CUES.S2_FLOOD_FULL);
  const libertyIn = ease(frame, V69_CUES.S2_LIBERTY_START, V69_CUES.S2_LIBERTY_START + 22);
  const libertyOut = ease(frame, V69_CUES.S2_LIBERTY_END - 16, V69_CUES.S2_LIBERTY_END, 1, 0);
  const libertyMix = frame < V69_CUES.S2_LIBERTY_END - 16 ? libertyIn : libertyOut;

  const upliftMix = ease(frame, V69_CUES.S3_UPLIFT_START, V69_CUES.S3_UPLIFT_END);
  const ballastMix = ease(frame, V69_CUES.S3_BALLAST_START, V69_CUES.S3_BALLAST_END);

  const pumpMix = ease(frame, V69_SCENES.S4_PUMPS.start, V69_SCENES.S4_PUMPS.start + 35, 0.45, 1.0);
  const blueprintMix = ease(frame, V69_CUES.S5_BLUEPRINT_START, V69_CUES.S5_BLUEPRINT_END);

  // ---------------- Koreografi Kamera 5 Scene (9:16 Frustum-Verified) ----------------
  let camPos: Vec3 = [0, 4.2, 16.5];
  let lookAt: Vec3 = [0, 4.6, -24.0];
  let fov = 56;
  let bgHex: string = V69_COLORS.fogTemple;

  if (activeScene === 'temple_hook') {
    const t = ease(frame, 0, V69_SCENES.S2_CUTAWAY.start);
    camPos = [lerp(1.4, -1.1, t), lerp(4.0, 3.3, t), lerp(16.8, 3.2, t)];
    lookAt = [0, lerp(4.8, 4.4, t), lerp(-22.0, -32.0, t)];
    fov = lerp(58, 54, t);
    bgHex = V69_COLORS.fogTemple;
  } else if (activeScene === 'cutaway') {
    bgHex = V69_COLORS.fogOutdoor;
    const t = ease(frame, V69_SCENES.S2_CUTAWAY.start, V69_SCENES.S3_UPLIFT.start);
    // Mulai dari panorama Tokyo + 5 sumur, zoom sebentar ke Sumur #2 (Patung Liberty), lalu pan kanan ikut terowongan -> tangki!
    if (frame < V69_CUES.S2_TUNNEL_BADGE_IN) {
      const tLib = ease(frame, V69_CUES.S2_LIBERTY_START - 15, V69_CUES.S2_LIBERTY_START + 25);
      camPos = [
        lerp(-3.5, -8.8, tLib),
        lerp(5.8, -5.0, tLib),
        lerp(36.0, 26.5, tLib),
      ];
      lookAt = [
        lerp(-2.5, -8.8, tLib),
        lerp(-4.5, -7.2, tLib),
        -1.2,
      ];
      fov = lerp(58, 56, tLib);
    } else {
      const tPan = ease(frame, V69_CUES.S2_TUNNEL_BADGE_IN, V69_SCENES.S3_UPLIFT.start);
      camPos = [
        lerp(-8.8, 8.2, tPan),
        lerp(-3.8, -3.2, tPan),
        lerp(31.5, 36.5, tPan),
      ];
      lookAt = [
        lerp(-6.5, 6.2, tPan),
        lerp(-7.8, -7.4, tPan),
        -1.2,
      ];
      fov = lerp(56, 58, tPan + t * 0.0);
    }
  } else if (activeScene === 'uplift') {
    bgHex = V69_COLORS.fogUplift;
    const tDrift = ease(frame, V69_SCENES.S3_UPLIFT.start, V69_SCENES.S4_PUMPS.start);
    const tPush = ease(frame, V69_CUES.S3_UPLIFT_START - 10, V69_CUES.S3_BALLAST_END);
    camPos = [
      lerp(-2.2, 2.0, tDrift),
      lerp(3.0, 1.8, tPush),
      lerp(34.5, 31.8, tPush),
    ];
    lookAt = [0, lerp(2.0, 1.4, tPush), -1.6];
    fov = 58;
  } else if (activeScene === 'pumps') {
    bgHex = V69_COLORS.fogPump;
    const t = ease(frame, V69_SCENES.S4_PUMPS.start, V69_SCENES.S5_CLOSING.start);
    camPos = [
      lerp(-8.8, 7.2, t),
      lerp(5.8, 5.2, t),
      lerp(18.5, 16.5, t),
    ];
    lookAt = [
      lerp(-2.4, 2.4, t),
      lerp(3.6, 3.2, t),
      lerp(-1.2, 1.8, t),
    ];
    fov = 54;
  } else {
    bgHex = V69_COLORS.fogTemple;
    const tOrbit = interpolate(
      frame,
      [V69_SCENES.S5_CLOSING.start, VIDEO69_TOTAL_FRAMES],
      [0, 1],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad) }
    );
    const angle = lerp(-0.18, 0.22, tOrbit);
    const radius = lerp(16.2, 19.6, tOrbit);
    camPos = [Math.sin(angle) * radius, lerp(4.6, 5.2, tOrbit), Math.cos(angle) * radius - 3.0];
    lookAt = [0, 5.4, -15.5];
    fov = 54;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: bgHex }}>
      {/* VO Utama (Volume 1.0) */}
      <Audio src={staticFile(AUDIO_SRC)} volume={1.0} />

      {/* BGM Pulse Halus (fade out bersih 14 frame terakhir) */}
      <Audio
        src={staticFile('audio/sfx_v2/bgm_pulse.mp3')}
        loop
        volume={(f) => {
          const endFade = interpolate(f, [VIDEO69_TOTAL_FRAMES - 14, VIDEO69_TOTAL_FRAMES], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return 0.075 * endFade;
        }}
      />

      {/* Scene 1 SFX */}
      <Sequence from={V69_CUES.S1_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V69_CUES.S1_WHOOSH2_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.40} />
      </Sequence>

      {/* Scene 2 SFX (Cutaway -> Sumur 70 M -> Liberty -> Terowongan 6,3 KM -> Flood) */}
      <Sequence from={V69_CUES.S2_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.40} />
      </Sequence>
      <Sequence from={V69_CUES.S2_LIBERTY_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V69_CUES.S2_TUNNEL_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.40} />
      </Sequence>
      <Sequence from={V69_CUES.S2_FLOOD_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.44} />
      </Sequence>

      {/* Scene 3 SFX (59 Pilar 500 Ton vs Uplift) */}
      <Sequence from={V69_CUES.S3_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.40} />
      </Sequence>
      <Sequence from={V69_CUES.S3_WEIGHT_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>
      <Sequence from={V69_CUES.S3_UPLIFT_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.44} />
      </Sequence>
      <Sequence from={V69_CUES.S3_UPLIFT_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.46} />
      </Sequence>
      <Sequence from={V69_CUES.S3_BALLAST_IMPACT_SFX} durationInFrames={20}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.56} />
      </Sequence>

      {/* Scene 4 SFX (4 Pompa Turbin -> Sungai Edo) */}
      <Sequence from={V69_CUES.S4_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V69_CUES.S4_RATE_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.48} />
      </Sequence>

      {/* Scene 5 SFX (Closing Blueprint + CTA) */}
      <Sequence from={V69_CUES.S5_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V69_CUES.S5_CTA_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.46} />
      </Sequence>

      {/* Kanvas 3D V3.5 — Ramah CPU Runner (--gl=swangle), Real Shadows 1024x1024 */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [1.4, 4.0, 16.8], fov: 58, near: 0.1, far: 280 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[bgHex]} />
        <fog
          attach="fog"
          args={[
            bgHex,
            activeScene === 'cutaway' ? 42 : 28,
            activeScene === 'cutaway' ? 120 : 78,
          ]}
        />

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

        {(activeScene === 'temple_hook' || activeScene === 'temple_closing') && (
          <>
            <hemisphereLight args={['#CBE7FF', '#2C3540', 0.92]} />
            {/* Sorotan cahaya utama dramatis dari atas yang menjatuhkan bayangan panjang dari barisan 59 pilar */}
            <directionalLight
              position={[11, 22, 12]}
              intensity={1.85}
              color="#FFF5DF"
              castShadow
              shadow-mapSize-width={1024}
              shadow-mapSize-height={1024}
              shadow-camera-near={2}
              shadow-camera-far={72}
              shadow-camera-left={-22}
              shadow-camera-right={22}
              shadow-camera-top={26}
              shadow-camera-bottom={-14}
              shadow-bias={-0.0006}
            />
            <directionalLight position={[-10, 8, 16]} intensity={0.62} color="#93C5FD" />
            <pointLight position={[0, 10.6, -12]} intensity={1.35} distance={34} color="#E0F2FE" />
            <GCansTempleHall3D
              frame={frame}
              blueprintMix={activeScene === 'temple_closing' ? blueprintMix : 0}
            />
          </>
        )}

        {activeScene === 'cutaway' && (
          <>
            <hemisphereLight args={['#B8D6EE', '#473B30', 1.25]} />
            <directionalLight
              position={[16, 30, 26]}
              intensity={1.75}
              color="#F0F8FF"
              castShadow
              shadow-mapSize-width={1024}
              shadow-mapSize-height={1024}
              shadow-camera-near={2}
              shadow-camera-far={95}
              shadow-camera-left={-30}
              shadow-camera-right={30}
              shadow-camera-top={30}
              shadow-camera-bottom={-22}
              shadow-bias={-0.0006}
            />
            <directionalLight position={[-14, 10, 24]} intensity={0.78} color="#BAE6FD" />
            <GCansCutawaySystem3D
              frame={frame}
              floodMix={floodMix}
              libertyMix={libertyMix}
            />
          </>
        )}

        {activeScene === 'uplift' && (
          <>
            <hemisphereLight args={['#D8EEFF', '#1E3A5F', 1.15]} />
            <directionalLight
              position={[10, 24, 28]}
              intensity={1.78}
              color="#F8FAFC"
              castShadow
              shadow-mapSize-width={1024}
              shadow-mapSize-height={1024}
              shadow-camera-near={2}
              shadow-camera-far={72}
              shadow-camera-left={-20}
              shadow-camera-right={20}
              shadow-camera-top={20}
              shadow-camera-bottom={-14}
              shadow-bias={-0.0006}
            />
            <directionalLight position={[-10, -4, 24]} intensity={0.68} color="#38BDF8" />
            <GCansUpliftPhysics3D
              frame={frame}
              upliftMix={upliftMix}
              ballastMix={ballastMix}
            />
          </>
        )}

        {activeScene === 'pumps' && (
          <>
            <hemisphereLight args={['#C9E4F7', '#1E293B', 1.05]} />
            <directionalLight
              position={[12, 22, 18]}
              intensity={1.85}
              color="#F0F9FF"
              castShadow
              shadow-mapSize-width={1024}
              shadow-mapSize-height={1024}
              shadow-camera-near={2}
              shadow-camera-far={65}
              shadow-camera-left={-18}
              shadow-camera-right={18}
              shadow-camera-top={18}
              shadow-camera-bottom={-10}
              shadow-bias={-0.0006}
            />
            <directionalLight position={[-10, 8, 16]} intensity={0.75} color="#7DD3FC" />
            <GCansPumpStation3D frame={frame} pumpMix={pumpMix} />
          </>
        )}
      </ThreeCanvas>

      {/* ==================== SCENE 1: HOOK KUIL BAWAH TANAH ==================== */}
      <TechCalloutTag
        label="G-CANS TOKYO · -50 METER"
        sublabel="Penampungan Banjir Raksasa di Bawah Kota"
        tone="info"
        startFrame={V69_CUES.S1_BADGE1_IN}
        endFrame={V69_CUES.S1_BADGE2_IN - 4}
        y={200}
      />
      <FloatingBadge
        label="KUIL ANTI-BANJIR"
        tone="amber"
        startFrame={V69_CUES.S1_BADGE2_IN}
        endFrame={V69_SCENES.S2_CUTAWAY.start}
        y={204}
        fontSize={36}
        pulse
      />

      {/* ==================== SCENE 2: CUTAWAY SUMUR 70 M & TEROWONGAN 6,3 KM ==================== */}
      <TechCalloutTag
        label="5 SUMUR SILO · DALAM 70 M"
        sublabel="Menghubungkan Sungai Kecil Bawah Tanah"
        tone="info"
        startFrame={V69_CUES.S2_SILO_BADGE_IN}
        endFrame={V69_CUES.S2_TUNNEL_BADGE_IN - 4}
        y={200}
      />
      <LoadMeterPill
        label="SEUKURAN PATUNG LIBERTY"
        tone="ok"
        startFrame={V69_CUES.S2_LIBERTY_START + 8}
        endFrame={V69_CUES.S2_LIBERTY_END - 4}
        x={540}
        y={1090}
        fontSize={24}
      />
      <TechCalloutTag
        label="TEROWONGAN BETON · 6,3 KM"
        sublabel="Mengalir Menuju Tangki Penampung Raksasa"
        tone="blueprint"
        startFrame={V69_CUES.S2_TUNNEL_BADGE_IN}
        endFrame={V69_CUES.S2_FLOOD_BADGE_IN - 4}
        y={200}
      />
      <FloatingBadge
        label="AIR BAH DISEDOT MASUK!"
        tone="amber"
        startFrame={V69_CUES.S2_FLOOD_BADGE_IN}
        endFrame={V69_SCENES.S3_UPLIFT.start}
        y={204}
        fontSize={33}
        pulse
      />

      {/* ==================== SCENE 3: 59 PILAR 500 TON vs UPLIFT ==================== */}
      <TechCalloutTag
        label="59 PILAR BETON × 500 TON"
        sublabel="Struktur Masif Penopang Tangki Kosong"
        tone="steel"
        startFrame={V69_CUES.S3_PILLAR_BADGE_IN}
        endFrame={V69_CUES.S3_UPLIFT_BADGE_IN - 4}
        y={200}
      />
      <TechCalloutTag
        label="GAYA APUNG AIR TANAH (UPLIFT)"
        sublabel="Tangki Kosong Nyaris Terangkat Seperti Perahu!"
        tone="danger"
        startFrame={V69_CUES.S3_UPLIFT_BADGE_IN}
        endFrame={V69_CUES.S3_BALLAST_BADGE_IN - 4}
        y={198}
        pulse
      />
      <LoadMeterPill
        label="UPLIFT AIR TANAH ▲"
        tone="danger"
        startFrame={V69_CUES.S3_UPLIFT_BADGE_IN + 6}
        endFrame={V69_CUES.S3_BALLAST_BADGE_IN - 4}
        x={540}
        y={1195}
        fontSize={24}
        pulse
      />
      <TechCalloutTag
        label="BEBAN PENYEIMBANG + PENOPANG ATAP"
        sublabel="59 Pilar × 500 Ton Mengunci Tangki Stabil!"
        tone="ok"
        startFrame={V69_CUES.S3_BALLAST_BADGE_IN}
        endFrame={V69_SCENES.S4_PUMPS.start}
        y={198}
      />
      <LoadMeterPill
        label="500 TON / PILAR ▼"
        tone="ok"
        startFrame={V69_CUES.S3_BALLAST_BADGE_IN + 8}
        endFrame={V69_SCENES.S4_PUMPS.start}
        x={540}
        y={650}
        fontSize={24}
      />

      {/* ==================== SCENE 4: 4 POMPA TURBIN -> SUNGAI EDO ==================== */}
      <TechCalloutTag
        label="4 POMPA TURBIN MESIN JET"
        sublabel="Memompa Air Bertekanan Tinggi dari Tangki"
        tone="info"
        startFrame={V69_CUES.S4_PUMP_BADGE_IN}
        endFrame={V69_CUES.S4_RATE_BADGE_IN - 4}
        y={200}
      />
      <FloatingBadge
        label="200 TON AIR / DETIK"
        tone="blueprint"
        startFrame={V69_CUES.S4_RATE_BADGE_IN}
        endFrame={V69_SCENES.S5_CLOSING.start}
        y={204}
        fontSize={36}
        pulse
      />
      <LoadMeterPill
        label="KELUAR KE SUNGAI EDO →"
        tone="info"
        startFrame={V69_CUES.S4_EDO_PILL_IN}
        endFrame={V69_SCENES.S5_CLOSING.start}
        x={540}
        y={1190}
        fontSize={23}
      />

      {/* ==================== SCENE 5: CLOSING BLUEPRINT ==================== */}
      <TechCalloutTag
        label="REKAYASA DRAINASE BAWAH TANAH"
        sublabel="G-Cans Tokyo · Solusi Flood Control Modern"
        tone="ok"
        startFrame={V69_CUES.S5_BADGE_IN}
        endFrame={VIDEO69_TOTAL_FRAMES}
        y={196}
      />
      <CleanCtaPill startFrame={V69_CUES.S5_CTA_POP} />

      {/* Subtitle Karaoke Kontras Tinggi */}
      <KaraokeSubtitleV2 subtitles={SUBTITLES} />
    </AbsoluteFill>
  );
};

export const VIDEO69_FPS_EXPORT = VIDEO69_FPS;
