import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_62.subtitles';
import {
  CleanCtaPill,
  FloatingBadge,
  KaraokeSubtitleV2,
  StrataSidePill,
  TechCalloutTag,
} from './OverlayUI';
import { KansaiBayAndCutaway, KansaiSkyAndAtmosphere } from './KansaiEnvironment3D';
import { KansaiJackingHall, KansaiTerminalAndPlane } from './KansaiStructure3D';
import { V62_COLORS } from './textures';
import { V62_CUES, V62_SCENES, VIDEO62_FPS, VIDEO62_TOTAL_FRAMES } from './timeline';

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

export const Video62BandaraKansai: React.FC = () => {
  const frame = useCurrentFrame();

  // State global animasi
  const hookSink = ease(frame, V62_CUES.S1_SINK_START, V62_CUES.S1_SINK_END);
  const compressMix = ease(frame, V62_CUES.S2_COMPRESS_START, V62_CUES.S2_COMPRESS_END);

  // Buka/tutup True Front-Open Cutaway dasar laut (Scene 2)
  const cutawayOpen = ease(frame, V62_CUES.S2_CUTAWAY_OPEN, V62_CUES.S2_CUTAWAY_FULL);
  const cutawayClose = ease(frame, V62_SCENES.S3_TERMINAL_BASEMENT.start, V62_SCENES.S3_TERMINAL_BASEMENT.start + 42, 1, 0);
  const cutawayMix = frame < V62_SCENES.S3_TERMINAL_BASEMENT.start ? cutawayOpen : cutawayClose;

  // Mode ruang bawah tanah fondasi (Scene 3B & Scene 4)
  const inBasement = frame >= V62_CUES.S3_BASEMENT_ENTER + 4 && frame < V62_SCENES.S5_CLOSING.start;

  // Transisi lembut saat berpindah masuk/keluar ruang bawah tanah (bebas layar kosong)
  const dipIn = interpolate(
    frame,
    [V62_CUES.S3_BASEMENT_ENTER - 2, V62_CUES.S3_BASEMENT_ENTER + 4, V62_CUES.S3_BASEMENT_ENTER + 12],
    [0, 0.92, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const dipOut = interpolate(
    frame,
    [V62_SCENES.S5_CLOSING.start - 6, V62_SCENES.S5_CLOSING.start, V62_SCENES.S5_CLOSING.start + 10],
    [0, 0.92, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const transitionVeil = Math.max(dipIn, dipOut);

  // Golden Hour senja di Scene 5
  const goldenMix = ease(frame, V62_CUES.S5_GOLDEN_START, V62_CUES.S5_GOLDEN_END);

  /* ---------------- Koreografi Kamera 5 Scene (Standar Visual V3 9:16) ---------------- */
  let camPos: Vec3 = [12.5, 9.5, 22.0];
  let lookAt: Vec3 = [0.0, 1.0, -3.2];
  let fov = 50;

  if (frame < V62_SCENES.S2_CUTAWAY.start) {
    // Scene 1: Hook Outdoor — menyapu lautan biru menuju Bandara Kansai di tengah Teluk Osaka
    const t = ease(frame, 0, V62_SCENES.S2_CUTAWAY.start);
    const angle = lerp(0.46, 0.14, t);
    const radius = lerp(24.5, 18.8, t);
    camPos = [Math.sin(angle) * radius, lerp(9.2, 5.4, t), Math.cos(angle) * radius];
    lookAt = [lerp(0.5, 1.2, t), lerp(1.0, 0.65, t), -3.2];
    fov = lerp(52, 48, t);
  } else if (frame < V62_SCENES.S3_TERMINAL_BASEMENT.start) {
    // Scene 2: Menyelam ke True Front-Open Cutaway dasar laut (terbuka penuh!)
    const tDive = ease(frame, V62_SCENES.S2_CUTAWAY.start, V62_CUES.S2_CUTAWAY_FULL + 24);
    const tTrack = ease(frame, V62_CUES.S2_COMPRESS_START, V62_SCENES.S3_TERMINAL_BASEMENT.start);
    camPos = [
      lerp(1.2, -0.3, tDive) + lerp(0, 0.6, tTrack),
      lerp(5.4, -1.65, tDive) + lerp(0, -0.25, tTrack),
      lerp(18.8, 14.2, tDive) + lerp(0, -0.8, tTrack),
    ];
    lookAt = [0.0, lerp(0.65, -2.05, tDive) + lerp(0, -0.2, tTrack), -0.35];
    fov = lerp(48, 46, tDive);
  } else if (frame < V62_CUES.S3_BASEMENT_ENTER + 4) {
    // Scene 3A: Tampak samping gedung terminal 1,7 KM mulai turun tidak merata
    const t = ease(frame, V62_SCENES.S3_TERMINAL_BASEMENT.start, V62_CUES.S3_BASEMENT_ENTER + 4);
    camPos = [lerp(-2.2, 0.8, t), lerp(3.4, 2.35, t), lerp(16.8, 13.4, t)];
    lookAt = [0.0, lerp(1.1, 1.45, t), -2.15];
    fov = lerp(48, 45, t);
  } else if (frame < V62_SCENES.S4_JACK_SHIM.start) {
    // Scene 3B: Ruang Bawah Tanah — barisan teratur ~900 kolom penyangga dengan dongkrak hidrolik
    const t = ease(frame, V62_CUES.S3_BASEMENT_ENTER + 4, V62_SCENES.S4_JACK_SHIM.start);
    camPos = [lerp(-5.2, 1.2, t), lerp(-33.4, -33.75, t), lerp(10.6, 8.2, t)];
    lookAt = [lerp(0.8, 0.0, t), -34.25, lerp(-5.5, -2.0, t)];
    fov = lerp(52, 48, t);
  } else if (frame < V62_SCENES.S5_CLOSING.start) {
    // Scene 4: Close-Up 1 kolom hero + dongkrak hidrolik merah + pelat baja + laser level hijau!
    const tZoom = ease(frame, V62_CUES.S4_ZOOM_START, V62_CUES.S4_ZOOM_END);
    const tPullLaser = ease(frame, V62_CUES.S4_LASER_START - 8, V62_SCENES.S5_CLOSING.start);
    camPos = [
      lerp(1.2, 0.55, tZoom) + lerp(0, -0.55, tPullLaser),
      lerp(-33.75, -34.55, tZoom) + lerp(0, 0.48, tPullLaser),
      lerp(8.2, 4.95, tZoom) + lerp(0, 2.65, tPullLaser),
    ];
    lookAt = [0.0, lerp(-34.25, -34.95, tZoom) + lerp(0, 0.65, tPullLaser), 0.0];
    fov = lerp(48, 43, tZoom) + lerp(0, 3, tPullLaser);
  } else {
    // Scene 5: Golden Hour Orbit megah + pesawat low-poly lepas landas!
    const tOrbit = interpolate(frame, [V62_SCENES.S5_CLOSING.start, VIDEO62_TOTAL_FRAMES], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.quad),
    });
    const angle = lerp(-0.42, 0.46, tOrbit);
    const radius = lerp(21.5, 25.0, tOrbit);
    camPos = [Math.sin(angle) * radius, lerp(6.8, 10.2, tOrbit), Math.cos(angle) * radius];
    lookAt = [lerp(0.0, 2.2, tOrbit), lerp(1.5, 2.6, tOrbit), -4.5];
    fov = 50;
  }

  // Warna langit, kabut cakrawala, dan lighting
  const fogColor = inBasement
    ? '#B8C1CE'
    : new THREE.Color(V62_COLORS.fogDay)
        .lerp(new THREE.Color(V62_COLORS.fogGold), goldenMix)
        .getStyle();
  const bgColor = inBasement
    ? '#C8D0DC'
    : new THREE.Color(V62_COLORS.skyDayMid)
        .lerp(new THREE.Color(V62_COLORS.skyGoldHorizon), goldenMix)
        .getStyle();
  const hemiSky = inBasement
    ? '#FFFFFF'
    : new THREE.Color('#BFE0FC').lerp(new THREE.Color('#FFD096'), goldenMix).getStyle();
  const hemiGround = inBasement
    ? '#8D98A8'
    : new THREE.Color('#135F82').lerp(new THREE.Color('#6F4938'), goldenMix).getStyle();
  const sunColor = new THREE.Color('#FFF8E7').lerp(new THREE.Color('#FFB266'), goldenMix).getStyle();

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor }}>
      {/* VO Utama (Volume 1.0) */}
      <Audio src={staticFile(AUDIO_SRC)} volume={1.0} />

      {/* BGM Pulse Halus (fade out bersih 14 frame terakhir) */}
      <Audio
        src={staticFile('audio/sfx_v2/bgm_pulse.mp3')}
        loop
        volume={(f) => {
          const endFade = interpolate(f, [VIDEO62_TOTAL_FRAMES - 14, VIDEO62_TOTAL_FRAMES], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return 0.08 * endFade;
        }}
      />

      {/* Scene 1 SFX */}
      <Sequence from={V62_CUES.S1_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V62_CUES.S1_SINK_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.42} />
      </Sequence>

      {/* Scene 2 SFX (Cutaway + Lempung Lunak + Amblas) */}
      <Sequence from={V62_CUES.S2_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.4} />
      </Sequence>
      <Sequence from={V62_CUES.S2_CLAY_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V62_CUES.S2_WATER_DROP_SFX} durationInFrames={16}>
        <Audio src={staticFile('audio/sfx_v2/water_drip.mp3')} volume={0.34} />
      </Sequence>
      <Sequence from={V62_CUES.S2_SETTLE_BOOM_SFX} durationInFrames={18}>
        <Audio src={staticFile('audio/sfx_v2/vine_boom.mp3')} volume={0.34} />
      </Sequence>

      {/* Scene 3 SFX */}
      <Sequence from={V62_CUES.S3_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V62_CUES.S3_BASEMENT_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.44} />
      </Sequence>
      <Sequence from={V62_CUES.S3_JACK_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.38} />
      </Sequence>

      {/* Scene 4 SFX (Dongkrak Hidrolik + Pelat Baja + Laser Rata) */}
      <Sequence from={V62_CUES.S4_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.38} />
      </Sequence>
      <Sequence from={V62_CUES.S4_LIFT_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.42} />
      </Sequence>
      <Sequence from={V62_CUES.S4_SHIM_IMPACT_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/impact.mp3')} volume={0.46} />
      </Sequence>
      <Sequence from={V62_CUES.S4_LEVEL_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>

      {/* Scene 5 SFX (Closing Golden Hour + CTA) */}
      <Sequence from={V62_CUES.S5_WHOOSH_SFX} durationInFrames={14}>
        <Audio src={staticFile('audio/sfx_v2/whoosh.mp3')} volume={0.4} />
      </Sequence>
      <Sequence from={V62_CUES.S5_CTA_POP_SFX} durationInFrames={12}>
        <Audio src={staticFile('audio/sfx_v2/pop.mp3')} volume={0.44} />
      </Sequence>

      {/* Kanvas 3D Outdoor Teluk Osaka & Ruang Bawah Tanah (Ramah --gl=swangle) */}
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        camera={{ position: [12.5, 9.5, 22.0], fov: 50, near: 0.1, far: 280 }}
        gl={{ antialias: true, powerPreference: 'low-power', alpha: false }}
      >
        <color attach="background" args={[bgColor]} />
        <fog attach="fog" args={[fogColor, inBasement ? 16 : 36, inBasement ? 38 : 138]} />

        {/* Lighting Outdoor / Ruang Beton Bersih */}
        <hemisphereLight args={[hemiSky, hemiGround, inBasement ? 1.38 : lerp(1.25, 0.96, goldenMix)]} />
        {!inBasement ? (
          <>
            <directionalLight
              position={[lerp(18, -22, goldenMix), lerp(22, 9.5, goldenMix), lerp(16, 12, goldenMix)]}
              intensity={lerp(1.85, 2.05, goldenMix)}
              color={sunColor}
              castShadow
              shadow-mapSize-width={1024}
              shadow-mapSize-height={1024}
              shadow-camera-near={2}
              shadow-camera-far={72}
              shadow-camera-left={-20}
              shadow-camera-right={20}
              shadow-camera-top={18}
              shadow-camera-bottom={-12}
              shadow-bias={-0.0005}
            />
            <directionalLight
              position={[-14, 9, 14]}
              intensity={lerp(0.64, 0.72, goldenMix)}
              color={goldenMix > 0.4 ? '#FDBA74' : '#DCEEFF'}
            />
            <directionalLight position={[0, -5, 12]} intensity={cutawayMix * 0.52} color="#BAE6FD" />
          </>
        ) : (
          <>
            <directionalLight position={[4, -28, 12]} intensity={1.35} color="#F8FAFC" />
            <directionalLight position={[-6, -31, 8]} intensity={0.78} color="#E0F2FE" />
          </>
        )}

        <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

        {!inBasement ? (
          <>
            <KansaiSkyAndAtmosphere frame={frame} goldenMix={goldenMix} />
            <KansaiBayAndCutaway
              frame={frame}
              cutawayMix={cutawayMix}
              goldenMix={goldenMix}
              hookSink={hookSink}
              compressMix={compressMix}
            />
            <KansaiTerminalAndPlane
              frame={frame}
              cutawayMix={cutawayMix}
              goldenMix={goldenMix}
              hookSink={hookSink}
              compressMix={compressMix}
            />
          </>
        ) : (
          <KansaiJackingHall frame={frame} />
        )}
      </ThreeCanvas>

      {/* Lapisan transisi halus saat kamera masuk/keluar ruang bawah tanah */}
      {transitionVeil > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#E2E8F0',
            opacity: transitionVeil,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* ==================== SCENE 1: HOOK OUTDOOR PULAU BUATAN ==================== */}
      <FloatingBadge
        label="KANSAI · 1994"
        tone="info"
        startFrame={V62_CUES.S1_HERO_BADGE_IN}
        endFrame={V62_CUES.S1_SINK_BADGE_IN - 4}
        y={206}
        fontSize={36}
        pulse
      />
      <FloatingBadge
        label="AMBLAS > 11 METER"
        tone="danger"
        startFrame={V62_CUES.S1_SINK_BADGE_IN}
        endFrame={V62_CUES.S1_BAY_BADGE_IN - 4}
        y={206}
        fontSize={35}
        pulse
      />
      <TechCalloutTag
        label="TELUK OSAKA · JEPANG"
        sublabel="Bandara Internasional di Pulau Buatan"
        tone="slate"
        startFrame={V62_CUES.S1_BAY_BADGE_IN}
        endFrame={V62_SCENES.S2_CUTAWAY.start}
        y={206}
      />

      {/* ==================== SCENE 2: CUTAWAY DASAR LAUT ==================== */}
      <FloatingBadge
        label="BEBAN JUTAAN TON"
        tone="amber"
        startFrame={V62_CUES.S2_LOAD_BADGE_IN}
        endFrame={V62_CUES.S2_SETTLE_BADGE_IN - 4}
        y={206}
        fontSize={34}
      />
      <TechCalloutTag
        label="AMBLAS > 11 METER"
        sublabel="Jauh Melampaui Hitungan Awal Insinyur"
        tone="danger"
        startFrame={V62_CUES.S2_SETTLE_BADGE_IN}
        endFrame={V62_SCENES.S3_TERMINAL_BASEMENT.start}
        y={204}
        pulse
      />
      <StrataSidePill
        label="TIMBUNAN BATU & ASPAL"
        tone="stone"
        startFrame={V62_CUES.S2_FILL_LABEL_IN}
        endFrame={V62_SCENES.S3_TERMINAL_BASEMENT.start}
        x={38}
        y={780}
        side="left"
      />
      <StrataSidePill
        label="LEMPUNG LUNAK 20 M"
        tone="earth"
        startFrame={V62_CUES.S2_CLAY_LABEL_IN}
        endFrame={V62_SCENES.S3_TERMINAL_BASEMENT.start}
        x={38}
        y={1045}
        side="right"
      />

      {/* ==================== SCENE 3: TERMINAL 1,7 KM -> RUANG BAWAH TANAH ==================== */}
      <TechCalloutTag
        label="TERMINAL 1,7 KM"
        sublabel="Kenapa Nggak Patah Jadi Dua?"
        tone="danger"
        startFrame={V62_CUES.S3_TERMINAL_BADGE_IN}
        endFrame={V62_CUES.S3_BASEMENT_ENTER}
        y={206}
        pulse
      />
      <TechCalloutTag
        label="~900 KOLOM PENYANGGA"
        sublabel="Sistem Dongkrak Hidrolik Ruang Bawah Tanah"
        tone="info"
        startFrame={V62_CUES.S3_JACK_BADGE_IN}
        endFrame={V62_SCENES.S4_JACK_SHIM.start}
        y={206}
        pulse
      />

      {/* ==================== SCENE 4: CLOSE-UP DONGKRAK & PELAT BAJA ==================== */}
      <FloatingBadge
        label="TURUN TIDAK MERATA"
        tone="amber"
        startFrame={V62_CUES.S4_DROP_BADGE_IN}
        endFrame={V62_CUES.S4_LIFT_BADGE_IN - 4}
        y={206}
        fontSize={33}
        pulse
      />
      <TechCalloutTag
        label="DONGKRAK HIDROLIK"
        sublabel="Mengangkat Kembali Kolom yang Melorot"
        tone="danger"
        startFrame={V62_CUES.S4_LIFT_BADGE_IN}
        endFrame={V62_CUES.S4_SHIM_BADGE_IN - 4}
        y={204}
      />
      <TechCalloutTag
        label="PELAT BAJA TEBAL"
        sublabel="Diselipkan Mengganjal Celah Bawah Kolom"
        tone="slate"
        startFrame={V62_CUES.S4_SHIM_BADGE_IN}
        endFrame={V62_CUES.S4_LEVEL_BADGE_IN - 4}
        y={204}
      />
      <FloatingBadge
        label="LANTAI RATA SEMPURNA"
        tone="ok"
        startFrame={V62_CUES.S4_LEVEL_BADGE_IN}
        endFrame={V62_SCENES.S5_CLOSING.start}
        y={206}
        fontSize={34}
        pulse
      />

      {/* ==================== SCENE 5: CLOSING GOLDEN HOUR ORBIT ==================== */}
      <FloatingBadge
        label="COCOK DI INDONESIA?"
        tone="amber"
        startFrame={V62_CUES.S5_QUESTION_BADGE_IN}
        endFrame={VIDEO62_TOTAL_FRAMES}
        y={202}
        fontSize={34}
      />
      <CleanCtaPill startFrame={V62_CUES.S5_CTA_POP} />

      {/* Subtitle Karaoke Kontras Tinggi (Outdoor-Ready) */}
      <KaraokeSubtitleV2 subtitles={SUBTITLES} />
    </AbsoluteFill>
  );
};

export const VIDEO62_FPS_EXPORT = VIDEO62_FPS;
