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
import { AUDIO_SRC, SUBTITLES } from '../../data/video_26.subtitles';
import { Engineer3D, EngineerPose } from './Engineer3D';
import { StreetEnvironment3D } from './Environment3D';
import {
  HeavyTruck3D,
  HologramSquareGhost,
  RoundManholeAssembly,
  SquareManholeAssembly,
} from './ManholesAndTruck3D';
import {
  CaptionsOverlay,
  SceneStatusPill,
  Video26HeaderOverlay,
} from './OverlayUI';
import { V26_CUES, V26_SCENES } from './timeline';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

interface CameraRigProps {
  camPos: [number, number, number];
  lookAt: [number, number, number];
}

const CameraRig3D: React.FC<CameraRigProps> = ({ camPos, lookAt }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    camera.position.set(camPos[0], camPos[1], camPos[2]);
    camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    camera.updateProjectionMatrix();
  });
  return null;
};

const Checkmark3D: React.FC<{ position: [number, number, number]; scale: number }> = ({
  position,
  scale,
}) => {
  if (scale <= 0.02) return null;
  return (
    <group position={position} scale={scale}>
      <mesh position={[-0.14, -0.05, 0]} rotation={[0, 0, -0.78]}>
        <boxGeometry args={[0.14, 0.34, 0.14]} />
        <meshStandardMaterial color="#10B981" emissive="#059669" emissiveIntensity={0.65} flatShading />
      </mesh>
      <mesh position={[0.16, 0.08, 0]} rotation={[0, 0, 0.65]}>
        <boxGeometry args={[0.14, 0.64, 0.14]} />
        <meshStandardMaterial color="#10B981" emissive="#059669" emissiveIntensity={0.65} flatShading />
      </mesh>
    </group>
  );
};

export const Video26GorongGorongBulat: React.FC = () => {
  const frame = useCurrentFrame();

  const inS1 = frame >= V26_SCENES.S1_HOOK.start && frame < V26_SCENES.S1_HOOK.end;
  const inS2 = frame >= V26_SCENES.S2_SQUARE_MATH.start && frame < V26_SCENES.S2_SQUARE_MATH.end;
  const inS3 = frame >= V26_SCENES.S3_SQUARE_FALL.start && frame < V26_SCENES.S3_SQUARE_FALL.end;
  const inS4 = frame >= V26_SCENES.S4_CIRCLE_SAFE.start && frame < V26_SCENES.S4_CIRCLE_SAFE.end;
  const inS5 = frame >= V26_SCENES.S5_LOAD_AND_ROLL.start;
  const inS5b = inS5 && frame >= V26_CUES.S5_ROLL_SPLIT;

  // Camera position & lookAt computed cleanly per scene
  let camPos: [number, number, number] = [2.2, 2.3, 4.4];
  let lookAt: [number, number, number] = [0, 0.45, 0];

  if (inS1) {
    const t = interpolate(frame, [0, V26_SCENES.S1_HOOK.end - 30], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    });
    camPos = [lerp(5.2, 1.85, t), lerp(3.2, 2.15, t), lerp(5.4, 4.15, t)];
    lookAt = [lerp(-0.4, -0.1, t), 0.45, 0];
  } else if (inS2) {
    const t = interpolate(frame, [V26_SCENES.S2_SQUARE_MATH.start, V26_SCENES.S2_SQUARE_MATH.start + 35], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    });
    camPos = [lerp(1.85, 0.25, t), lerp(2.15, 3.65, t), lerp(4.15, 2.85, t)];
    lookAt = [0, 0.15, 0];
  } else if (inS3) {
    const shakeAmp =
      frame >= V26_CUES.LID_PLUNGES_S3 + 35 && frame < V26_CUES.LID_PLUNGES_S3 + 68
        ? Math.sin(frame * 1.6) * 0.1
        : 0;
    const t = interpolate(frame, [V26_SCENES.S3_SQUARE_FALL.start, V26_SCENES.S3_SQUARE_FALL.start + 30], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    });
    camPos = [lerp(0.25, 1.55, t) + shakeAmp, lerp(3.65, 2.2, t) + shakeAmp * 0.5, lerp(2.85, 3.65, t)];
    lookAt = [0.2, 0.25, 0];
  } else if (inS4) {
    const t = interpolate(frame, [V26_SCENES.S4_CIRCLE_SAFE.start, V26_SCENES.S4_CIRCLE_SAFE.start + 30], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    });
    camPos = [lerp(1.55, 0.1, t), lerp(2.2, 2.35, t), lerp(3.65, 3.75, t)];
    lookAt = [0, 0.35, 0];
  } else if (inS5) {
    if (!inS5b) {
      camPos = [1.4, 2.25, 4.45];
      lookAt = [0, 0.35, 0];
    } else {
      const rollP = interpolate(frame, [V26_CUES.S5_ROLL_SPLIT, V26_CUES.S5_THUMBS_UP - 10], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.cubic),
      });
      camPos = [lerp(0.6, 1.45, rollP), 1.9, 4.25];
      lookAt = [lerp(0.1, 0.95, rollP), 0.65, 0];
    }
  }

  // Square manhole animation (Scenes 2 & 3)
  let sqLidY = 0.045;
  let sqRotX = 0;
  let sqRotY = 0;
  let sqRotZ = 0;
  if (inS2) {
    sqLidY = interpolate(frame, [V26_SCENES.S2_SQUARE_MATH.start + 10, V26_SCENES.S2_SQUARE_MATH.start + 45], [0.045, 0.72], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    });
  } else if (inS3) {
    if (frame < V26_CUES.LID_PLUNGES_S3) {
      sqLidY = interpolate(frame, [V26_SCENES.S3_SQUARE_FALL.start, V26_CUES.LID_PLUNGES_S3], [0.72, 0.42], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      sqRotY = interpolate(frame, [V26_SCENES.S3_SQUARE_FALL.start, V26_CUES.LID_PLUNGES_S3], [0, Math.PI / 4], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      sqRotZ = interpolate(frame, [V26_SCENES.S3_SQUARE_FALL.start + 20, V26_CUES.LID_PLUNGES_S3], [0, 0.95], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
    } else {
      sqRotY = Math.PI / 4;
      sqRotZ = interpolate(frame, [V26_CUES.LID_PLUNGES_S3, V26_CUES.LID_PLUNGES_S3 + 22], [0.95, 1.48], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      sqLidY = interpolate(frame, [V26_CUES.LID_PLUNGES_S3 + 8, V26_CUES.LID_PLUNGES_S3 + 48], [0.42, -1.75], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.in(Easing.cubic),
      });
    }
  }

  // Round manhole cover animation (Scenes 1, 4, 5)
  let roundPos: [number, number, number] = [0, 0.045, 0];
  let roundRotX = 0;
  let roundRotY = 0;
  let roundRotZ = 0;
  let loadWaveProgress = 0;

  if (inS4) {
    if (frame < V26_CUES.CIRCLE_TILT_START) {
      roundPos = [
        0,
        interpolate(frame, [V26_SCENES.S4_CIRCLE_SAFE.start + 8, V26_CUES.CIRCLE_TILT_START], [0.045, 0.72], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.cubic),
        }),
        0,
      ];
    } else if (frame < V26_CUES.CIRCLE_SEAT_LOCK) {
      // Spin and tilt aggressively while catching safely on stepped lip
      const localT = frame - V26_CUES.CIRCLE_TILT_START;
      roundPos = [0, 0.34 + Math.abs(Math.sin(localT * 0.14)) * 0.24, 0];
      roundRotY = localT * 0.09;
      roundRotX = Math.sin(localT * 0.16) * 0.58;
      roundRotZ = Math.cos(localT * 0.13) * 0.52;
    } else {
      const seatT = interpolate(frame, [V26_CUES.CIRCLE_SEAT_LOCK, V26_CUES.CIRCLE_SEAT_LOCK + 24], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      });
      roundPos = [0, lerp(0.38, 0.045, seatT), 0];
      roundRotX = lerp(0.25, 0, seatT);
      roundRotZ = lerp(0.2, 0, seatT);
    }
  } else if (inS5) {
    if (!inS5b) {
      loadWaveProgress = (frame - V26_SCENES.S5_LOAD_AND_ROLL.start) / 90;
    } else {
      // Engineer stands cover upright and rolls it smoothly along +X
      const rollP = interpolate(frame, [V26_CUES.S5_ROLL_SPLIT, V26_CUES.S5_THUMBS_UP - 10], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.cubic),
      });
      const rollX = lerp(-0.1, 1.55, rollP);
      roundPos = [rollX, 0.63, 0.28];
      roundRotX = Math.PI / 2;
      roundRotZ = -rollX / 0.62;
    }
  }

  // Heavy Truck path in Scene 3 (passes rear/across before lid plunges) and Scene 5a (drives over round lid)
  let showTruck = false;
  let truckX = -6;
  let truckZ = 0;
  if (inS3 && frame >= V26_CUES.TRUCK_ARRIVES_S3 && frame < V26_CUES.LID_PLUNGES_S3 + 65) {
    showTruck = true;
    truckX = interpolate(frame, [V26_CUES.TRUCK_ARRIVES_S3, V26_CUES.LID_PLUNGES_S3 + 45], [-4.8, 4.8], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    truckZ = -0.85;
  } else if (inS5 && !inS5b) {
    showTruck = true;
    truckX = interpolate(frame, [V26_SCENES.S5_LOAD_AND_ROLL.start + 5, V26_CUES.S5_ROLL_SPLIT - 10], [-4.2, 4.5], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    truckZ = 0;
  }

  // Engineer placement & pose
  let engPos: [number, number, number] = [1.45, 0, -0.55];
  let engRotY = -0.48;
  let engPose: EngineerPose = 'point';

  if (inS1) {
    engPos = [1.35, 0, -0.5];
    engRotY = -0.55;
    engPose = 'point';
  } else if (inS2) {
    engPos = [1.55, 0, -0.75];
    engRotY = -0.65;
    engPose = 'inspect';
  } else if (inS3) {
    engPos = [1.55, 0, 0.85];
    engRotY = -2.35;
    engPose = frame >= V26_CUES.LID_PLUNGES_S3 ? 'shock' : 'inspect';
  } else if (inS4) {
    engPos = [-1.45, 0, -0.65];
    engRotY = 0.65;
    engPose = 'happy';
  } else if (inS5) {
    if (!inS5b) {
      engPos = [-1.55, 0, -1.25];
      engRotY = 0.35;
      engPose = 'happy';
    } else if (frame < V26_CUES.S5_THUMBS_UP) {
      const rollP = interpolate(frame, [V26_CUES.S5_ROLL_SPLIT, V26_CUES.S5_THUMBS_UP - 10], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.cubic),
      });
      const rollX = lerp(-0.1, 1.55, rollP);
      engPos = [rollX - 0.88, 0, 0.25];
      engRotY = Math.PI / 2;
      engPose = 'pushRoll';
    } else {
      engPos = [0.68, 0, 0.25];
      engRotY = 0.22;
      engPose = 'thumbsUp';
    }
  }

  const showSquareScene = inS2 || inS3;
  const showCheckFinale = inS5 && frame >= V26_CUES.S5_THUMBS_UP;
  const checkScale = showCheckFinale
    ? interpolate(frame, [V26_CUES.S5_THUMBS_UP, V26_CUES.S5_THUMBS_UP + 14], [0, 1], {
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
        shadows
        camera={{ position: [2.2, 2.3, 4.4], fov: 42, near: 0.2, far: 120 }}
      >
        <color attach="background" args={['#7DD3FC']} />
        <fog attach="fog" args={['#BAE6FD', 16, 42]} />

        <ambientLight intensity={0.88} />
        <hemisphereLight args={['#E0F2FE', '#64748B', 0.55]} />
        <directionalLight
          position={[6, 12, 7]}
          intensity={1.45}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />

        <CameraRig3D camPos={camPos} lookAt={lookAt} />

        <StreetEnvironment3D />

        {/* Holographic Square Lid Ghost in Scene 1 */}
        {inS1 && (
          <HologramSquareGhost position={[-1.45, 0.82, 0.2]} opacity={1} />
        )}

        {/* Active Manhole Assembly (Square in Scenes 2-3, Round in Scenes 1, 4, 5) */}
        {showSquareScene ? (
          <SquareManholeAssembly
            lidY={sqLidY}
            lidRotX={sqRotX}
            lidRotY={sqRotY}
            lidRotZ={sqRotZ}
            showSideMeasure={inS2}
            showDiagonalMeasure={
              (inS2 && frame >= V26_CUES.SQUARE_DIAGONAL_BAR) || inS3
            }
            showFallAlert={inS3 && frame >= V26_CUES.LID_PLUNGES_S3 + 12}
          />
        ) : (
          <RoundManholeAssembly
            lidPos={roundPos}
            lidRotX={roundRotX}
            lidRotY={roundRotY}
            lidRotZ={roundRotZ}
            showDiameterBar={inS4 && frame >= V26_CUES.CIRCLE_TILT_START}
            loadWaveProgress={loadWaveProgress}
          />
        )}

        {showTruck && <HeavyTruck3D position={[truckX, 0, truckZ]} />}

        <Engineer3D
          position={engPos}
          rotationY={engRotY}
          pose={engPose}
          scale={1.08}
        />

        {showCheckFinale && (
          <Checkmark3D position={[1.45, 1.55, 0.25]} scale={checkScale} />
        )}
      </ThreeCanvas>

      {/* Safe-Zone 9:16 Header (y=110..260) */}
      <Video26HeaderOverlay />

      {/* Dynamic Scene Callouts (<= 2 active per scene inside y=290..1360) */}
      {inS1 && (
        <SceneStatusPill
          label="? KOTAK VS BULAT"
          tone="amber"
          x={540}
          y={1315}
          startFrame={35}
        />
      )}

      {inS2 && (
        <>
          <SceneStatusPill
            label="S = 60 CM"
            tone="blue"
            x={260}
            y={1245}
            startFrame={V26_SCENES.S2_SQUARE_MATH.start + 15}
          />
          {frame >= V26_CUES.SQUARE_DIAGONAL_BAR && (
            <SceneStatusPill
              label="DIAGONAL = 85 CM (LEBIH PANJANG)"
              tone="red"
              x={540}
              y={1325}
              startFrame={V26_CUES.SQUARE_DIAGONAL_BAR}
            />
          )}
        </>
      )}

      {inS3 && (
        <SceneStatusPill
          label="BAHAYA! TUTUP JATUH KE LUBANG"
          tone="red"
          x={540}
          y={1315}
          startFrame={V26_CUES.LID_PLUNGES_S3}
        />
      )}

      {inS4 && (
        <SceneStatusPill
          label="Ø = 60 CM DI SEMUA SUDUT"
          tone="green"
          x={540}
          y={1315}
          startFrame={V26_CUES.CIRCLE_TILT_START}
        />
      )}

      {inS5 && !inS5b && (
        <SceneStatusPill
          label="BEBAN MENYEBAR 360° MERATA"
          tone="green"
          x={540}
          y={1315}
          startFrame={V26_SCENES.S5_LOAD_AND_ROLL.start + 15}
        />
      )}

      {inS5b && (
        <SceneStatusPill
          label="MUDAH DIGELINDINGKAN"
          tone="green"
          x={540}
          y={1315}
          startFrame={V26_CUES.S5_ROLL_SPLIT + 15}
        />
      )}

      {/* Word-synced Captions inside Safe-Zone y=1420..1640 */}
      <CaptionsOverlay subtitles={SUBTITLES} />

      {/* Subtle Corner Watermark */}
      <div
        style={{
          position: 'absolute',
          right: 60,
          bottom: 95,
          padding: '6px 14px',
          borderRadius: 8,
          backgroundColor: 'rgba(15, 23, 42, 0.72)',
          border: '1.5px solid rgba(250, 204, 21, 0.5)',
          color: '#FACC15',
          fontSize: 16,
          fontWeight: 800,
          letterSpacing: 1.2,
          fontFamily: 'Inter, system-ui, sans-serif',
          pointerEvents: 'none',
        }}
      >
        DIKIT LAGI ENGINEER
      </div>
    </AbsoluteFill>
  );
};
