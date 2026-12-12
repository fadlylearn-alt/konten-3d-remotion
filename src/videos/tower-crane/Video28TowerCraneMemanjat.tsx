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
import { AUDIO_SRC, SUBTITLES } from '../../data/video_28.subtitles';
import { Engineer3D, EngineerPose } from '../gorong-gorong/Engineer3D';
import {
  ConstructionEnvironment3D,
  HelicopterWithCross3D,
  MobileCraneTruck3D,
} from './ConstructionEnvironment3D';
import {
  CaptionsOverlay,
  SceneStatusPill,
  Video28HeaderOverlay,
} from './OverlayUI';
import {
  ClimbingFrame3D,
  FOUNDATION_TOP_Y,
  MAST_H,
  MastSection3D,
  UpperCraneHead3D,
} from './TowerCrane3D';
import { V28_CUES, V28_SCENES } from './timeline';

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

const Checkmark3D: React.FC<{ position: [number, number, number]; scale: number }> = ({
  position,
  scale,
}) => {
  if (scale <= 0.02) return null;
  return (
    <group position={position} scale={scale}>
      <mesh position={[-0.22, -0.08, 0]} rotation={[0, 0, -0.78]}>
        <boxGeometry args={[0.24, 0.56, 0.24]} />
        <meshStandardMaterial color="#10B981" emissive="#059669" emissiveIntensity={0.65} flatShading />
      </mesh>
      <mesh position={[0.24, 0.14, 0]} rotation={[0, 0, 0.65]}>
        <boxGeometry args={[0.24, 1.05, 0.24]} />
        <meshStandardMaterial color="#10B981" emissive="#059669" emissiveIntensity={0.65} flatShading />
      </mesh>
    </group>
  );
};

/**
 * 3D Bidirectional Up/Down Cycle Arrows indicating repeatable climb & dismantle in Scene 5.
 */
const UpDownCycleArrows3D: React.FC<{ position: [number, number, number]; frame: number }> = ({
  position,
  frame,
}) => {
  const bob = Math.sin(frame * 0.18) * 0.25;
  return (
    <group position={[position[0], position[1] + bob, position[2]]}>
      {/* Up green arrow */}
      <group position={[-0.55, 0.2, 0]}>
        <mesh position={[0, -0.45, 0]}>
          <boxGeometry args={[0.26, 0.9, 0.26]} />
          <meshStandardMaterial color="#10B981" emissive="#059669" emissiveIntensity={0.6} flatShading />
        </mesh>
        <mesh position={[0, 0.3, 0]}>
          <coneGeometry args={[0.45, 0.72, 4]} />
          <meshStandardMaterial color="#10B981" emissive="#059669" emissiveIntensity={0.65} flatShading />
        </mesh>
      </group>
      {/* Down amber arrow */}
      <group position={[0.55, -0.2, 0]} rotation={[0, 0, Math.PI]}>
        <mesh position={[0, -0.45, 0]}>
          <boxGeometry args={[0.26, 0.9, 0.26]} />
          <meshStandardMaterial color="#FACC15" emissive="#CA8A04" emissiveIntensity={0.6} flatShading />
        </mesh>
        <mesh position={[0, 0.3, 0]}>
          <coneGeometry args={[0.45, 0.72, 4]} />
          <meshStandardMaterial color="#FACC15" emissive="#CA8A04" emissiveIntensity={0.65} flatShading />
        </mesh>
      </group>
    </group>
  );
};

export const Video28TowerCraneMemanjat: React.FC = () => {
  const frame = useCurrentFrame();

  const inS1 = frame >= V28_SCENES.S1_HOOK.start && frame < V28_SCENES.S1_HOOK.end;
  const inS2 =
    frame >= V28_SCENES.S2_FOUNDATION_ASSEMBLY.start &&
    frame < V28_SCENES.S2_FOUNDATION_ASSEMBLY.end;
  const inS3 =
    frame >= V28_SCENES.S3_CLIMBING_CAGE.start &&
    frame < V28_SCENES.S3_CLIMBING_CAGE.end;
  const inS4 =
    frame >= V28_SCENES.S4_HYDRAULIC_JACK.start &&
    frame < V28_SCENES.S4_HYDRAULIC_JACK.end;
  const inS5 = frame >= V28_SCENES.S5_INSERT_AND_REPEAT.start;

  // 1. Camera choreography across all 5 scenes
  let camPos: [number, number, number] = [6.5, 4.0, 9.5];
  let lookAt: [number, number, number] = [0, 5.0, 0];

  if (inS1) {
    // Low-angle tilt-up sweep from ground engineer past yellow crane up to skyscraper top
    const t = interpolate(frame, [0, V28_SCENES.S1_HOOK.end - 18], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    });
    camPos = [lerp(5.8, 8.8, t), lerp(1.9, 13.8, t), lerp(7.8, 16.5, t)];
    lookAt = [lerp(1.2, 0.2, t), lerp(2.2, 10.5, t), lerp(0.8, 0, t)];
  } else if (inS2) {
    // Ground-level jobsite focus on foundation pad & mobile crane assembly
    const t = interpolate(frame, [V28_SCENES.S2_FOUNDATION_ASSEMBLY.start, V28_SCENES.S2_FOUNDATION_ASSEMBLY.start + 30], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    });
    camPos = [lerp(8.8, 6.2, t), lerp(13.8, 4.4, t), lerp(16.5, 11.4, t)];
    lookAt = [-0.6, 2.5, 0.4];
  } else if (inS3) {
    // Glide up and orbit close around the blue-orange hydraulic climbing cage under cab
    const t = interpolate(frame, [V28_SCENES.S3_CLIMBING_CAGE.start, V28_SCENES.S3_CLIMBING_CAGE.end - 10], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    });
    const angle = lerp(0.65, 1.15, t);
    const radius = lerp(7.6, 6.2, t);
    camPos = [Math.sin(angle) * radius, lerp(8.5, 10.6, t), Math.cos(angle) * radius];
    lookAt = [0, 9.8, 0];
  } else if (inS4) {
    // Mechanical close-up of bolts unlocking & hydraulic ram pushing upper crane up
    const jackTrack = interpolate(frame, [V28_CUES.S4_JACK_EXTEND, V28_SCENES.S4_HYDRAULIC_JACK.end - 10], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    });
    camPos = [lerp(5.6, 4.4, jackTrack), lerp(10.6, 12.2, jackTrack), lerp(2.6, 5.2, jackTrack)];
    lookAt = [0.2, lerp(10.2, 11.6, jackTrack), 0];
  } else if (inS5) {
    if (frame < V28_CUES.S5_CLIMB_HIGHER) {
      // Frame insertion bay (+X) as new mast lifts up and slides into the gap
      const t = interpolate(frame, [V28_SCENES.S5_INSERT_AND_REPEAT.start, V28_CUES.S5_SLIDE_IN], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      camPos = [lerp(4.4, 5.4, t), lerp(12.2, 11.8, t), lerp(5.2, 6.8, t)];
      lookAt = [lerp(0.2, 1.0, t), 11.5, 0];
    } else {
      // Dramatic wide zoom-out as crane grows taller above the skyscraper
      const zoomOut = interpolate(frame, [V28_CUES.S5_CLIMB_HIGHER, V28_CUES.S5_THUMBS_UP - 10], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      });
      camPos = [lerp(5.4, 11.8, zoomOut), lerp(11.8, 16.2, zoomOut), lerp(6.8, 22.8, zoomOut)];
      lookAt = [lerp(1.0, -0.4, zoomOut), lerp(11.5, 10.6, zoomOut), 0];
    }
  }

  // 2. Tower Crane Mast Count, Climbing Cage & Mechanism State
  let mastCount = 5;
  let showUpperHead = true;
  let showClimbingCage = true;
  let jackExtend = 0;
  let boltSlide = 0;
  let boltTone: 'default' | 'unlockRed' | 'lockGreen' = 'default';
  let cageHighlight = false;

  // Trolley & Mast Insertion State
  let trolleyX = 3.8;
  let hookDrop = 2.6;
  let carryMastAttached = false;
  let slidingNewMastX: number | null = null; // when sliding sideways into open bay at y = stackTopY
  let loadingRailVisible = false;

  if (inS1) {
    mastCount = 6;
    trolleyX = 5.4 + Math.sin(frame * 0.04) * 0.5;
  } else if (inS2) {
    // Lower assembly: mobile crane stacking section 1 and section 2 on concrete pad
    showUpperHead = false;
    showClimbingCage = false;
    mastCount = frame >= V28_CUES.S2_STACK_SECOND ? 2 : 1;
  } else if (inS3) {
    mastCount = 5;
    cageHighlight = frame >= V28_CUES.S3_CAGE_FOCUS;
    trolleyX = 4.2;
  } else if (inS4) {
    mastCount = 5;
    if (frame >= V28_CUES.S4_BOLTS_UNLOCK) {
      boltTone = 'unlockRed';
      boltSlide = interpolate(frame, [V28_CUES.S4_BOLTS_UNLOCK, V28_CUES.S4_BOLTS_UNLOCK + 28], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      });
    }
    if (frame >= V28_CUES.S4_JACK_EXTEND) {
      jackExtend = interpolate(frame, [V28_CUES.S4_JACK_EXTEND, V28_SCENES.S4_HYDRAULIC_JACK.end - 18], [0, MAST_H], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.cubic),
      });
    }
  } else if (inS5) {
    if (frame < V28_CUES.S5_SLIDE_IN) {
      // Crane lifts new mast section from ground up to loading rail at x = 2.5, y = 10.68
      mastCount = 5;
      jackExtend = MAST_H;
      boltSlide = 1;
      boltTone = 'unlockRed';
      loadingRailVisible = true;
      trolleyX = 2.5;
      const liftP = interpolate(frame, [V28_CUES.S5_LIFT_MAST, V28_CUES.S5_SLIDE_IN - 8], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.cubic),
      });
      // Hook cable starts long (hookDrop = 6.5 -> mast near ground) and hoists up to hookDrop = 0.90 (mast aligned at y=10.68)
      hookDrop = lerp(6.5, 0.9, liftP);
      carryMastAttached = true;
    } else if (frame < V28_CUES.S5_BOLTS_LOCK) {
      // New mast slides horizontally from x=2.5 straight into the open bay at x=0!
      mastCount = 5;
      jackExtend = MAST_H;
      boltSlide = 1;
      boltTone = 'unlockRed';
      loadingRailVisible = true;
      trolleyX = 2.5;
      hookDrop = 0.75; // hook clears above mast
      const slideP = interpolate(frame, [V28_CUES.S5_SLIDE_IN, V28_CUES.S5_BOLTS_LOCK - 10], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.cubic),
      });
      slidingNewMastX = lerp(2.5, 0, slideP);
    } else if (frame < V28_CUES.S5_CLIMB_HIGHER) {
      // Seated! 6 sections locked tight! Bolts slide in & glow emerald green!
      mastCount = 6;
      jackExtend = 0;
      boltTone = 'lockGreen';
      boltSlide = interpolate(frame, [V28_CUES.S5_BOLTS_LOCK, V28_CUES.S5_BOLTS_LOCK + 20], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      });
      trolleyX = 4.6;
      hookDrop = 2.2;
    } else {
      // Repeats climb taller: grows from 6 to 8 sections above the skyscraper!
      const stepGrown = Math.floor(
        interpolate(frame, [V28_CUES.S5_CLIMB_HIGHER, V28_CUES.S5_THUMBS_UP - 15], [6, 8.99], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      );
      mastCount = Math.min(8, Math.max(6, stepGrown));
      jackExtend = 0;
      boltSlide = 0;
      boltTone = 'lockGreen';
      trolleyX = 6.2;
      hookDrop = 2.8;
    }
  }

  const stackTopY = FOUNDATION_TOP_Y + mastCount * MAST_H;
  const headBaseY = stackTopY + jackExtend;

  // Helicopter scale/fade in Scene 1
  const heliScale = inS1 && frame >= V28_CUES.S1_HELI_START && frame <= V28_CUES.S1_HELI_END
    ? interpolate(
        frame,
        [V28_CUES.S1_HELI_START, V28_CUES.S1_HELI_START + 16, V28_CUES.S1_HELI_END - 22, V28_CUES.S1_HELI_END],
        [0, 1, 1, 0],
        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
      )
    : 0;

  // Mobile crane animation in Scene 2
  const mobileBoomSwing = inS2
    ? interpolate(frame, [V28_SCENES.S2_FOUNDATION_ASSEMBLY.start, V28_SCENES.S2_FOUNDATION_ASSEMBLY.end], [-0.45, 0.12], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  // Section drop animation for Scene 2 second mast
  const secondMastScale =
    inS2 && frame >= V28_CUES.S2_STACK_SECOND
      ? interpolate(frame, [V28_CUES.S2_STACK_SECOND, V28_CUES.S2_STACK_SECOND + 18], [0.2, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  // Cartoon Engineer position & pose (on ground site / rooftop platform in Scene 5)
  let engPos: [number, number, number] = [3.2, 0.03, 2.8];
  let engRotY = -0.7;
  let engPose: EngineerPose = 'point';
  let engScale = 1.25;

  if (inS1) {
    engPos = [3.2, 0.03, 2.8];
    engRotY = -0.65;
    engPose = 'point';
  } else if (inS2) {
    engPos = [3.4, 0.03, 3.2];
    engRotY = -0.8;
    engPose = 'inspect';
  } else if (inS5 && frame >= V28_CUES.S5_CLIMB_HIGHER) {
    // Stand on top of skyscraper rooftop edge so he's prominent in wide finale framing!
    engPos = [-4.2, 14.05, -0.85];
    engRotY = 0.55;
    engScale = 1.55;
    engPose = frame >= V28_CUES.S5_THUMBS_UP ? 'thumbsUp' : 'happy';
  }

  const showFinaleCheck = inS5 && frame >= V28_CUES.S5_THUMBS_UP;
  const finaleCheckScale = showFinaleCheck
    ? interpolate(frame, [V28_CUES.S5_THUMBS_UP, V28_CUES.S5_THUMBS_UP + 14], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  const showEngineer = inS1 || inS2 || (inS5 && frame >= V28_CUES.S5_CLIMB_HIGHER);

  return (
    <AbsoluteFill style={{ backgroundColor: '#7DD3FC' }}>
      <Audio src={staticFile(AUDIO_SRC)} />

      <ThreeCanvas
        width={1080}
        height={1920}
        camera={{ position: [6.5, 4.0, 9.5], fov: 48, near: 0.2, far: 160 }}
      >
        <color attach="background" args={['#7DD3FC']} />
        <fog attach="fog" args={['#BAE6FD', 34, 82]} />

        <ambientLight intensity={0.9} />
        <hemisphereLight args={['#E0F2FE', '#64748B', 0.6]} />
        <directionalLight position={[12, 24, 16]} intensity={1.4} />
        <directionalLight position={[-10, 12, -8]} intensity={0.42} />

        <CameraRig3D camPos={camPos} lookAt={lookAt} />

        <ConstructionEnvironment3D skyscraperFloors={inS5 && frame >= V28_CUES.S5_CLIMB_HIGHER ? 8 : 7} />

        {/* Stacked Tower Crane Mast Sections */}
        {Array.from({ length: mastCount }).map((_, i) => (
          <MastSection3D
            key={i}
            position={[0, FOUNDATION_TOP_Y + i * MAST_H, 0]}
            scale={inS2 && i === 1 ? secondMastScale : 1}
            highlight={inS5 && frame >= V28_CUES.S5_BOLTS_LOCK && frame < V28_CUES.S5_CLIMB_HIGHER && i === 5}
          />
        ))}

        {/* Sliding new mast section gliding horizontally into open bay */}
        {slidingNewMastX !== null && (
          <MastSection3D position={[slidingNewMastX, stackTopY, 0]} highlight />
        )}

        {/* Loading guide rails sticking out +X on climbing cage during S5 insertion */}
        {loadingRailVisible && (
          <group position={[1.55, stackTopY - 0.08, 0]}>
            <mesh position={[0, 0, 0.62]}>
              <boxGeometry args={[2.5, 0.14, 0.12]} />
              <meshStandardMaterial color="#F97316" flatShading />
            </mesh>
            <mesh position={[0, 0, -0.62]}>
              <boxGeometry args={[2.5, 0.14, 0.12]} />
              <meshStandardMaterial color="#F97316" flatShading />
            </mesh>
          </group>
        )}

        {/* Blue-Orange Hydraulic Climbing Frame */}
        {showClimbingCage && (
          <ClimbingFrame3D
            baseY={stackTopY - 2.35}
            jackExtend={jackExtend}
            boltSlide={boltSlide}
            boltTone={boltTone}
            cageHighlight={cageHighlight}
          />
        )}

        {/* Upper Slewing Tower Crane Head */}
        {showUpperHead && (
          <UpperCraneHead3D
            baseY={headBaseY}
            yaw={inS1 ? Math.sin(frame * 0.015) * 0.25 : 0}
            trolleyX={trolleyX}
            hookDrop={hookDrop}
            carryMastAttached={carryMastAttached}
          />
        )}

        {/* Scene 1: Cartoon Helicopter with Red 'X' */}
        {heliScale > 0 && (
          <HelicopterWithCross3D position={[4.5, 14.5, -1.2]} opacityScale={heliScale} />
        )}

        {/* Scene 2: Mobile Crane assembling lower mast */}
        {inS2 && <MobileCraneTruck3D boomSwingY={mobileBoomSwing} hookEndPos={[0, 3.0, 0]} />}

        {/* Scene 5 Finale: Repeatable Up/Down Cycle Icon & Thumbs-up Checkmark */}
        {inS5 && frame >= V28_CUES.S5_CLIMB_HIGHER && (
          <UpDownCycleArrows3D position={[3.2, 13.8, 1.5]} frame={frame} />
        )}

        {showEngineer && (
          <Engineer3D
            position={engPos}
            rotationY={engRotY}
            pose={engPose}
            scale={engScale}
          />
        )}

        {showFinaleCheck && (
          <Checkmark3D position={[-2.6, 16.5, -0.4]} scale={finaleCheckScale} />
        )}
      </ThreeCanvas>

      {/* Safe-Zone 9:16 Header (y=110..260) */}
      <Video28HeaderOverlay />

      {/* Engineering Status Pills inside y=325 (clear of header & captions) */}
      {inS1 && (
        <SceneStatusPill
          label={
            frame >= V28_CUES.S1_HELI_START
              ? 'BUKAN DIANGKAT HELIKOPTER!'
              : 'MEMANJAT & BANGUN BADAN SENDIRI'
          }
          tone={frame >= V28_CUES.S1_HELI_START ? 'red' : 'amber'}
          x={540}
          y={325}
          startFrame={15}
        />
      )}

      {inS2 && (
        <SceneStatusPill
          label="CRANE MOBIL -> PONDASI BETON KUAT"
          tone="blue"
          x={540}
          y={325}
          startFrame={V28_SCENES.S2_FOUNDATION_ASSEMBLY.start + 10}
        />
      )}

      {inS3 && (
        <SceneStatusPill
          label="SANGKAR HIDROLIK (CLIMBING FRAME)"
          tone="amber"
          x={540}
          y={325}
          startFrame={V28_SCENES.S3_CLIMBING_CAGE.start + 10}
        />
      )}

      {inS4 && (
        <SceneStatusPill
          label={
            frame >= V28_CUES.S4_JACK_EXTEND
              ? 'DONGKRAK NAIK -> BUKA RUANG KOSONG'
              : '4 BAUT PENGUNCI DILEPAS'
          }
          tone={frame >= V28_CUES.S4_JACK_EXTEND ? 'amber' : 'red'}
          x={540}
          y={325}
          startFrame={V28_SCENES.S4_HYDRAULIC_JACK.start + 10}
        />
      )}

      {inS5 && (
        <SceneStatusPill
          label={
            frame >= V28_CUES.S5_CLIMB_HIGHER
              ? 'ULANGI TERUS // NAIK & TURUN SAMA!'
              : frame >= V28_CUES.S5_BOLTS_LOCK
              ? 'BAUT DIKUNCI RAPAT!'
              : 'SELIPKAN TIANG BAJA BARU'
          }
          tone={frame >= V28_CUES.S5_BOLTS_LOCK ? 'green' : 'amber'}
          x={540}
          y={325}
          startFrame={V28_SCENES.S5_INSERT_AND_REPEAT.start + 10}
        />
      )}

      {/* Safe-Zone Bottom Word-Synced Captions (y=1420..1640) */}
      <CaptionsOverlay subtitles={SUBTITLES} />
    </AbsoluteFill>
  );
};
