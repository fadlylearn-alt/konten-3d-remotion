import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { AUDIO_SRC, SUBTITLES } from '../../data/video_27.subtitles';
import { DamAndForces3D } from './DamAndForces3D';
import {
  CaptionsOverlay,
  SceneStatusPill,
  Video27HeaderOverlay,
} from './OverlayUI';
import { V27_CUES, V27_SCENES } from './timeline';
import { VoxelCanyonAndWater } from './VoxelCanyonAndWater';
import { VoxelEngineer3D, VoxelEngineerPose } from './VoxelEngineer3D';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const CameraRig3D: React.FC<{
  camPos: [number, number, number];
  lookAt: [number, number, number];
}> = ({ camPos, lookAt }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    camera.position.set(camPos[0], camPos[1], camPos[2]);
    camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    camera.updateProjectionMatrix();
  });
  return null;
};

export const Video27BendunganMelengkung: React.FC = () => {
  const frame = useCurrentFrame();

  const inS1 = frame >= V27_SCENES.S1_HOOK.start && frame < V27_SCENES.S1_HOOK.end;
  const inS2 = frame >= V27_SCENES.S2_FLAT_FAILURE.start && frame < V27_SCENES.S2_FLAT_FAILURE.end;
  const inS3 = frame >= V27_SCENES.S3_ARCH_FORCE.start && frame < V27_SCENES.S3_ARCH_FORCE.end;
  const inS4 = frame >= V27_SCENES.S4_CLIFF_LOCK.start && frame < V27_SCENES.S4_CLIFF_LOCK.end;
  const inS5 = frame >= V27_SCENES.S5_THIN_COMPARE.start;

  // 1. Camera choreography across all 5 scenes
  let camPos: [number, number, number] = [11, 21, 18];
  let lookAt: [number, number, number] = [0, 6.0, -1.5];

  if (inS1) {
    // Aerial drone sweep flying over canyon rim up to dramatic high oblique view
    const t = interpolate(frame, [0, V27_SCENES.S1_HOOK.end - 25], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    });
    camPos = [lerp(-10.5, 10.5, t), lerp(18.0, 21.5, t), lerp(-14.0, 18.0, t)];
    lookAt = [lerp(0, 0.5, t), lerp(6.8, 5.8, t), lerp(-2.5, -1.2, t)];
  } else if (inS2) {
    // Dramatic front angle facing straight flat wall + impact shake at shatter
    const t = interpolate(frame, [V27_SCENES.S2_FLAT_FAILURE.start, V27_SCENES.S2_FLAT_FAILURE.start + 35], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    });
    const shake =
      frame >= V27_CUES.S2_SHATTER && frame < V27_CUES.S2_SHATTER + 36
        ? Math.sin(frame * 1.8) * 0.35
        : 0;
    camPos = [lerp(10.5, 2.5, t) + shake, lerp(21.5, 9.5, t) + shake * 0.5, lerp(18.0, 20.5, t)];
    lookAt = [0, 5.5, 0];
  } else if (inS3) {
    // Top-down / steep aerial view showing curved arch dam & left/right force conversion
    const t = interpolate(frame, [V27_SCENES.S3_ARCH_FORCE.start, V27_SCENES.S3_ARCH_FORCE.start + 38], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    });
    camPos = [lerp(2.5, 0.3, t), lerp(9.5, 30.5, t), lerp(20.5, 9.5, t)];
    lookAt = [0, 5.0, -1.2];
  } else if (inS4) {
    // Zoom into canyon rock abutment junction showing lock & rising water tightening
    const t = interpolate(frame, [V27_SCENES.S4_CLIFF_LOCK.start, V27_SCENES.S4_CLIFF_LOCK.start + 35], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    });
    camPos = [lerp(0.3, 1.5, t), lerp(30.5, 13.0, t), lerp(9.5, 14.5, t)];
    lookAt = [lerp(0, 4.5, t), lerp(5.0, 7.2, t), lerp(-1.2, 0.5, t)];
  } else if (inS5) {
    // Pull back cleanly to show thick-vs-thin comparison, green hard-rock cliffs & engineer thumbs-up
    const t = interpolate(frame, [V27_SCENES.S5_THIN_COMPARE.start, V27_SCENES.S5_THIN_COMPARE.start + 40], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    });
    camPos = [lerp(1.5, 13.5, t), lerp(13.0, 17.5, t), lerp(14.5, 21.5, t)];
    lookAt = [lerp(4.5, 2.0, t), lerp(7.2, 7.5, t), lerp(0.5, -0.5, t)];
  }

  // 2. Dam & Physics State
  let damMode: 'arch' | 'flat' | 'brokenFlat' = 'arch';
  let archBuildProgress = 1;
  let tightenProgress = 0;
  let bowProgress = 0;
  let crackGlow = 0;
  let shatterProgress = 0;
  let breachFloodProgress = 0;
  let waterLevelY = 8.4;
  let lockGlowIntensity = 0;
  let compareThickGhostAlpha = 0;

  if (inS2) {
    damMode = frame >= V27_CUES.S2_SHATTER ? 'brokenFlat' : 'flat';
    bowProgress = interpolate(frame, [V27_CUES.S2_WATER_PUSH, V27_CUES.S2_SHATTER], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.in(Easing.cubic),
    });
    crackGlow = interpolate(frame, [V27_CUES.S2_CRACK_START, V27_CUES.S2_SHATTER], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    shatterProgress = interpolate(frame, [V27_CUES.S2_SHATTER, V27_SCENES.S2_FLAT_FAILURE.end], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.quad),
    });
    breachFloodProgress = shatterProgress;
  } else if (inS3) {
    damMode = 'arch';
    archBuildProgress = interpolate(frame, [V27_SCENES.S3_ARCH_FORCE.start, V27_CUES.S3_ARCH_BUILT], [0.15, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    });
  } else if (inS4) {
    damMode = 'arch';
    lockGlowIntensity = interpolate(frame, [V27_CUES.S4_LOCK_GLOW, V27_CUES.S4_LOCK_GLOW + 35], [0.25, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const rise = interpolate(frame, [V27_CUES.S4_WATER_RISE, V27_SCENES.S4_CLIFF_LOCK.end - 15], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    });
    waterLevelY = lerp(8.4, 10.2, rise);
    tightenProgress = rise;
  } else if (inS5) {
    damMode = 'arch';
    waterLevelY = 9.2;
    lockGlowIntensity = 0.85;
    // Bulky thick flat ghost visible early in S5, fades out cleanly during S5_THIN_MORPH
    compareThickGhostAlpha = interpolate(
      frame,
      [V27_SCENES.S5_THIN_COMPARE.start + 6, V27_SCENES.S5_THIN_COMPARE.start + 24, V27_CUES.S5_THIN_MORPH, V27_CUES.S5_THIN_MORPH + 35],
      [0, 1, 1, 0],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );
  }

  // 3. Engineer pose on right canyon observation platform (x=9.0, y=12.5, z=3.6)
  let engPose: VoxelEngineerPose = 'observe';
  if (inS1) engPose = frame >= V27_CUES.S1_QUESTION_POP ? 'point' : 'observe';
  else if (inS2) engPose = frame >= V27_CUES.S2_CRACK_START ? 'shock' : 'observe';
  else if (inS3 || inS4) engPose = 'point';
  else if (inS5) engPose = frame >= V27_CUES.S5_THUMBS_UP ? 'thumbsUp' : 'point';

  const flowArrowsProgress = inS3 && frame >= V27_CUES.S3_FLOW_START
    ? interpolate(frame, [V27_CUES.S3_FLOW_START, V27_CUES.S3_FLOW_START + 30], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  const showFinaleCheck = inS5 && frame >= V27_CUES.S5_THUMBS_UP;
  const finaleCheckScale = showFinaleCheck
    ? interpolate(frame, [V27_CUES.S5_THUMBS_UP, V27_CUES.S5_THUMBS_UP + 14], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: '#7DD3FC' }}>
      <Audio src={staticFile(AUDIO_SRC)} />

      <ThreeCanvas
        width={1080}
        height={1920}
        camera={{ position: [11, 21, 18], fov: 50, near: 0.2, far: 160 }}
      >
        <color attach="background" args={['#7DD3FC']} />
        <fog attach="fog" args={['#BAE6FD', 34, 78]} />

        <ambientLight intensity={0.9} />
        <hemisphereLight args={['#E0F2FE', '#57534E', 0.62]} />
        <directionalLight position={[14, 26, 16]} intensity={1.38} />
        <directionalLight position={[-12, 14, -10]} intensity={0.45} />

        <CameraRig3D camPos={camPos} lookAt={lookAt} />

        <VoxelCanyonAndWater
          damMode={damMode}
          waterLevelY={waterLevelY}
          lockGlowIntensity={lockGlowIntensity}
          breachFloodProgress={breachFloodProgress}
        />

        <DamAndForces3D
          damMode={damMode}
          archBuildProgress={archBuildProgress}
          tightenProgress={tightenProgress}
          bowProgress={bowProgress}
          crackGlow={crackGlow}
          shatterProgress={shatterProgress}
          showHookQuestion={inS1 && frame >= V27_CUES.S1_QUESTION_POP}
          showWaterPushArrows={inS2 && frame >= V27_CUES.S2_WATER_PUSH && frame < V27_CUES.S2_SHATTER}
          flowArrowsProgress={flowArrowsProgress}
          showCliffLockArrows={inS4 && frame >= V27_CUES.S4_LOCK_GLOW}
          compareThickGhostAlpha={compareThickGhostAlpha}
          showFinaleCheck={showFinaleCheck}
          finaleCheckScale={finaleCheckScale}
        />

        <VoxelEngineer3D
          position={[9.0, 12.5, 3.6]}
          rotationY={-0.65}
          pose={engPose}
          scale={1.48}
        />
      </ThreeCanvas>

      {/* Safe-Zone Top Header (y=110..260) */}
      <Video27HeaderOverlay />

      {/* Engineering Status Pills inside y=310..1360 */}
      {inS1 && (
        <SceneStatusPill
          label="LENGKUNG KE ARAH AIR?"
          tone="amber"
          x={540}
          y={325}
          startFrame={15}
        />
      )}

      {inS2 && (
        <SceneStatusPill
          label={
            frame >= V27_CUES.S2_CRACK_START
              ? 'BETON TERTARIK -> RETAK JEBOL!'
              : 'DINDING DATAR: MENAHAN JUTAAN TON'
          }
          tone="red"
          x={540}
          y={325}
          startFrame={V27_SCENES.S2_FLAT_FAILURE.start + 10}
        />
      )}

      {inS3 && (
        <SceneStatusPill
          label={
            frame >= V27_CUES.S3_TRANSFER_ARROWS
              ? 'TEKANAN -> GAYA TEKAN KE KIRI & KANAN'
              : 'ARCH DAM: LENGKUNG KE DANAU'
          }
          tone="green"
          x={540}
          y={325}
          startFrame={V27_SCENES.S3_ARCH_FORCE.start + 12}
        />
      )}

      {inS4 && (
        <SceneStatusPill
          label={
            frame >= V27_CUES.S4_WATER_RISE
              ? 'AIR NAIK -> BETON MAKIN RAPAT & KOKOH'
              : 'DIKUNCI KE TEBING BATU KARANG'
          }
          tone="green"
          x={540}
          y={325}
          startFrame={V27_SCENES.S4_CLIFF_LOCK.start + 10}
        />
      )}

      {inS5 && (
        <SceneStatusPill
          label={
            frame >= V27_CUES.S5_THIN_MORPH
              ? 'TIPIS & HEMAT BETON // TEBING BATU KERAS'
              : 'DATAR BOROS BETON VS ARCH DAM'
          }
          tone={frame >= V27_CUES.S5_THIN_MORPH ? 'green' : 'amber'}
          x={540}
          y={325}
          startFrame={V27_SCENES.S5_THIN_COMPARE.start + 8}
        />
      )}

      {/* Safe-Zone Bottom Word-Synced Captions (y=1420..1640) */}
      <CaptionsOverlay subtitles={SUBTITLES} />
    </AbsoluteFill>
  );
};
