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
import { AUDIO_SRC, SUBTITLES } from '../../data/video_29.subtitles';
import { Engineer3D, EngineerPose } from '../gorong-gorong/Engineer3D';
import {
  Airplane3D,
  Arrow3D,
  CakarPipes3D,
  Checkmark3D,
  ClampArrowPair3D,
  ConcreteSlab3D,
  CrossedPile3D,
  DumpTruck3D,
  LoadRing3D,
  PONDASI_COLORS,
  PipeTrio3D,
  QuestionMark3D,
  SwampGround3D,
} from './PondasiCakarAyam3D';
import { CaptionsOverlay, SceneStatusPill, TechLabelCard, Video29HeaderOverlay } from './OverlayUI';
import { V29_CUES, V29_SCENES } from './timeline';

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

export const Video29PondasiCakarAyam: React.FC = () => {
  const frame = useCurrentFrame();

  const inS1 = frame >= V29_SCENES.S1_HOOK.start && frame < V29_SCENES.S1_HOOK.end;
  const inS2 = frame >= V29_SCENES.S2_SOFT_SOIL.start && frame < V29_SCENES.S2_SOFT_SOIL.end;
  const inS3 = frame >= V29_SCENES.S3_INVENTION_1962.start && frame < V29_SCENES.S3_INVENTION_1962.end;
  const inS4 = frame >= V29_SCENES.S4_CLAMP_EFFECT.start && frame < V29_SCENES.S4_CLAMP_EFFECT.end;
  const inS5 = frame >= V29_SCENES.S5_FLOATING_WORLD.start;

  /* ---------------------------------------------------------------- */
  /* Kamera                                                           */
  /* ---------------------------------------------------------------- */
  let camPos: [number, number, number] = [7.4, 6.4, 11.4];
  let lookAt: [number, number, number] = [0, 0.4, 0];

  if (inS1) {
    const t = interpolate(frame, [0, 190], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    });
    camPos = [lerp(6.4, 7.6, t), lerp(9.6, 3.9, t), lerp(11.6, 8.6, t)];
    lookAt = [lerp(0, -0.2, t), lerp(2.2, 0.35, t), 0];
  } else if (inS2) {
    const t = interpolate(frame, [V29_SCENES.S2_SOFT_SOIL.start, V29_SCENES.S2_SOFT_SOIL.start + 26], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    });
    camPos = [lerp(7.6, 8.4, t), lerp(3.9, 3.1, t), lerp(8.6, 9.4, t)];
    lookAt = [-0.2, lerp(0.35, -0.5, t), 0];
  } else if (inS3) {
    const t = interpolate(frame, [V29_SCENES.S3_INVENTION_1962.start, V29_SCENES.S3_INVENTION_1962.end], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    });
    camPos = [lerp(8.2, 6.2, t), lerp(3.0, 2.4, t), lerp(9.2, 8.2, t)];
    lookAt = [0, lerp(-0.4, -0.15, t), 0];
  } else if (inS4) {
    const t = interpolate(frame, [V29_SCENES.S4_CLAMP_EFFECT.start, V29_SCENES.S4_CLAMP_EFFECT.end], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    });
    camPos = [lerp(3.6, 4.6, t), lerp(1.5, 2.0, t), lerp(4.4, 5.6, t)];
    lookAt = [0, -0.45, 0];
  } else if (inS5) {
    const zoom = interpolate(frame, [V29_SCENES.S5_FLOATING_WORLD.start, V29_CUES.S5_THUMBS], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    });
    camPos = [lerp(8.6, 15.4, zoom), lerp(6.0, 10.2, zoom), lerp(11.4, 19.6, zoom)];
    lookAt = [0, lerp(1.0, 1.9, zoom), 0];
  }

  /* ---------------------------------------------------------------- */
  /* State scene                                                      */
  /* ---------------------------------------------------------------- */
  // Scene 1 — lalu lintas di atas pelat
  const planeT = interpolate(frame, [0, V29_CUES.S1_PLANE_OFF], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.linear,
  });
  const planeX = inS1 ? lerp(-4.2, 2.6, planeT) : -4.2;
  const planeY = 1.02 + Math.sin(frame * 0.1) * 0.04;
  const truckX = inS1
    ? interpolate(frame, [0, V29_SCENES.S1_HOOK.end], [2.8, -2.6], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 2.8;

  const questionScale =
    inS1 && frame >= V29_CUES.S1_QUESTION
      ? interpolate(frame, [V29_CUES.S1_QUESTION, V29_CUES.S1_QUESTION + 16], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.back(1.6)),
        })
      : 0;

  // Scene 2 — pelat tanpa pipa miring & tenggelam
  const tiltP = inS2
    ? interpolate(frame, [V29_CUES.S2_TILT, V29_CUES.S2_SUNK], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.quad),
      })
    : 0;
  const badSlabY = -1.02 * tiltP;
  const badSlabRotZ = -0.24 * tiltP;

  const loadOpacity = inS2
    ? interpolate(frame, [V29_SCENES.S2_SOFT_SOIL.start + 4, V29_SCENES.S2_SOFT_SOIL.start + 22], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  const pileOpacity = inS2 && frame >= V29_CUES.S2_PILE_CROSS
    ? interpolate(frame, [V29_CUES.S2_PILE_CROSS, V29_CUES.S2_PILE_CROSS + 18], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  // Scene 3 — pelat tipis terangkat, pipa beton tersingkap
  const liftP = inS3 && frame >= V29_CUES.S3_PLATE_LIFT
    ? interpolate(frame, [V29_CUES.S3_PLATE_LIFT, V29_CUES.S3_PLATE_LIFT + 34], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      })
    : inS3
    ? 0
    : 0;
  const slabLiftY = 1.55 * liftP;
  const pipesProgress = inS3 && frame >= V29_CUES.S3_PIPES
    ? interpolate(frame, [V29_CUES.S3_PIPES, V29_CUES.S3_PIPES + 42], [0.001, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      })
    : inS3
    ? 0.001
    : 1;

  // Scene 4 — efek jepitan
  const pressP = inS4 && frame >= V29_CUES.S4_PRESS
    ? interpolate(frame, [V29_CUES.S4_PRESS, V29_CUES.S4_CLAMP + 12], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      })
    : 0;
  const clampGlow = inS4 && frame >= V29_CUES.S4_CLAMP
    ? interpolate(frame, [V29_CUES.S4_CLAMP, V29_CUES.S4_GRIP], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const squeezeP = inS4 && frame >= V29_CUES.S4_GRIP
    ? interpolate(frame, [V29_CUES.S4_GRIP, V29_CUES.S4_CLAW], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.back(1.4)),
      })
    : 0;

  // Scene 5 — cincin beban, pesawat lepas landas
  const ringP = inS5 && frame >= V29_CUES.S5_RING
    ? interpolate(frame, [V29_CUES.S5_RING, V29_CUES.S5_RING + 30], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      })
    : 0;

  const takeoffP = inS5 && frame >= V29_CUES.S5_PLANE_TAKEOFF
    ? interpolate(frame, [V29_CUES.S5_PLANE_TAKEOFF, V29_SCENES.S5_FLOATING_WORLD.end - 20], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.quad),
      })
    : 0;

  const finaleCheckScale = inS5 && frame >= V29_CUES.S5_THUMBS
    ? interpolate(frame, [V29_CUES.S5_THUMBS, V29_CUES.S5_THUMBS + 14], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  let engPos: [number, number, number] = [3.5, 0.03, 2.9];
  let engRotY = -0.55;
  let engPose: EngineerPose = 'point';
  let engScale = 1.2;

  if (inS2) {
    engPos = [-6.5, 0.03, 2.6];
    engRotY = 0.9;
    engPose = frame >= V29_CUES.S2_SUNK ? 'shock' : 'inspect';
  } else if (inS3) {
    engPos = [5.9, 0.03, 2.3];
    engRotY = -0.6;
    engPose = frame >= V29_CUES.S3_PIPES ? 'point' : 'inspect';
    engScale = 1.15;
  } else if (inS5) {
    engPos = [3.7, 0.03, 2.9];
    engRotY = -0.45;
    engPose = frame >= V29_CUES.S5_THUMBS ? 'thumbsUp' : 'happy';
    engScale = 1.35;
  }

  const showEngineer = inS1 || inS2 || inS3 || inS5;

  return (
    <AbsoluteFill style={{ backgroundColor: PONDASI_COLORS.sky }}>
      <Audio src={staticFile(AUDIO_SRC)} />

      <ThreeCanvas
        width={1080}
        height={1920}
        camera={{ position: [7.4, 6.4, 11.4], fov: 46, near: 0.1, far: 200 }}
      >
        <color attach="background" args={[PONDASI_COLORS.sky]} />
        <fog attach="fog" args={['#BAE6FD', 30, 95]} />

        <ambientLight intensity={0.92} />
        <hemisphereLight args={['#E0F2FE', '#7A5C3E', 0.62]} />
        <directionalLight position={[14, 22, 16]} intensity={1.35} />
        <directionalLight position={[-12, 10, -9]} intensity={0.4} />

        <CameraRig3D camPos={camPos} lookAt={lookAt} />

        <SwampGround3D />

        {inS1 && (
          <>
            <ConcreteSlab3D position={[0, 0, 0]} />
            <Airplane3D position={[planeX, planeY, -1.1]} rotationY={-Math.PI / 2} scale={0.95} />
            <DumpTruck3D position={[truckX, 0.02, 1.9]} rotationY={Math.PI / 2} scale={1.05} />
            {questionScale > 0.01 && (
              <>
                <QuestionMark3D position={[-6.3, 0.55, 1.8]} scale={questionScale * 1.1} rotationY={0.3} />
                <QuestionMark3D position={[5.9, 0.55, 2.6]} scale={questionScale * 0.9} rotationY={-0.2} />
                <QuestionMark3D position={[-6.0, 0.55, -1.2]} scale={questionScale * 0.8} rotationY={0.5} />
              </>
            )}
          </>
        )}

        {inS2 && (
          <>
            <ConcreteSlab3D
              position={[0, badSlabY, 0]}
              rotationZ={badSlabRotZ}
              tone="bad"
              showRoadMarking={false}
            />
            {[0, 1, 2].map((i) => (
              <Arrow3D
                key={`load-${i}`}
                position={[(i - 1) * 1.9, 3.0 - i * 0.1, 0]}
                direction="down"
                color={PONDASI_COLORS.red}
                scale={1.05}
                length={2.0}
                opacity={loadOpacity}
              />
            ))}
            {pileOpacity > 0.01 && (
              <CrossedPile3D position={[5.9, -1.6, -1.4]} scale={0.72} opacity={pileOpacity} />
            )}
          </>
        )}

        {inS3 && (
          <>
            <ConcreteSlab3D position={[0, slabLiftY, 0]} />
            <CakarPipes3D progress={pipesProgress} highlight={frame >= V29_CUES.S3_LABEL} />
          </>
        )}

        {inS4 && (
          <>
            <PipeTrio3D baseY={-0.15} spacing={1.55} glow={clampGlow} squeeze={squeezeP} />
            {[-1.55, 0, 1.55].map((x, i) => (
              <Arrow3D
                key={`press-${i}`}
                position={[x, 1.55, 0]}
                direction="down"
                color={PONDASI_COLORS.red}
                scale={0.9}
                length={1.35}
                opacity={Math.max(0.2, pressP)}
              />
            ))}
            {[-1.55, 0, 1.55].map((x, i) => (
              <ClampArrowPair3D key={`clamp-${i}`} x={x} y={-0.35} progress={pressP} frame={frame} />
            ))}
          </>
        )}

        {inS5 && (
          <>
            <ConcreteSlab3D position={[0, 0, 0]} />
            <CakarPipes3D progress={1} highlight={frame < V29_CUES.S5_RING + 40} />
            <LoadRing3D progress={ringP} frame={frame} />
            <Airplane3D
              position={[lerp(-3.0, 5.6, takeoffP), lerp(1.05, 7.2, takeoffP), lerp(-1.1, -3.4, takeoffP)]}
              rotationY={-Math.PI / 2}
              rotationZ={lerp(0, -0.22, takeoffP)}
              scale={0.95}
            />
            <DumpTruck3D position={[1.9, 0.02, 2.0]} rotationY={Math.PI / 2} scale={1.0} />
            {finaleCheckScale > 0.02 && (
              <Checkmark3D position={[4.6, 2.5, 2.2]} scale={finaleCheckScale} />
            )}
          </>
        )}

        {showEngineer && (
          <Engineer3D position={engPos} rotationY={engRotY} pose={engPose} scale={engScale} />
        )}
      </ThreeCanvas>

      <Video29HeaderOverlay />

      {/* Badge status: maksimal satu aktif per waktu + satu kartu label teknis */}
      {inS1 && (
        <SceneStatusPill
          label={
            frame >= V29_CUES.S1_ANSWER
              ? 'PENEMUAN: PONDASI CAKAR AYAM'
              : 'LANDASAN DI ATAS RAWA LUMPUR'
          }
          tone={frame >= V29_CUES.S1_ANSWER ? 'green' : 'amber'}
          x={540}
          y={325}
          startFrame={12}
        />
      )}

      {inS2 && (
        <SceneStatusPill
          label={
            frame >= V29_CUES.S2_PILE_CROSS
              ? 'TIANG PANCANG DALAM = BIAYA MAHAL'
              : 'PELAT BIASA -> MIRING & TENGGELAM'
          }
          tone="red"
          x={540}
          y={325}
          startFrame={V29_SCENES.S2_SOFT_SOIL.start + 10}
        />
      )}

      {inS3 && (
        <SceneStatusPill
          label="PELAT BETON TIPIS + PIPA VERTIKAL RAPAT"
          tone="amber"
          x={540}
          y={325}
          startFrame={V29_SCENES.S3_INVENTION_1962.start + 10}
        />
      )}

      {inS3 && (
        <TechLabelCard
          title="PELAT TIPIS + PIPA BETON (1962)"
          subtitle="PROF. SEDIYATMO // PENEMUAN INDONESIA"
          startFrame={V29_CUES.S3_LABEL}
          tone="amber"
        />
      )}

      {inS4 && (
        <SceneStatusPill
          label={
            frame >= V29_CUES.S4_CLAMP
              ? 'TANAH DALAM + LUAR MENJEPIT BERSAMAAN'
              : 'BEBAN VERTIKAL MENEKAN PIPA'
          }
          tone={frame >= V29_CUES.S4_CLAMP ? 'green' : 'red'}
          x={540}
          y={325}
          startFrame={V29_SCENES.S4_CLAMP_EFFECT.start + 8}
        />
      )}

      {inS4 && frame >= V29_CUES.S4_CLAW && (
        <TechLabelCard
          title="TERKUNCI SEPERTI CAKAR AYAM"
          subtitle="DAYA CENGKERAM = STABIL"
          startFrame={V29_CUES.S4_CLAW}
          tone="green"
          y={1235}
        />
      )}

      {inS5 && (
        <SceneStatusPill
          label={
            frame >= V29_CUES.S5_PLANE_TAKEOFF
              ? 'DIPAKAI PULUHAN NEGARA DI DUNIA'
              : 'MENGAMBANG KOKOH TANPA TIANG PANCANG'
          }
          tone="green"
          x={540}
          y={325}
          startFrame={V29_SCENES.S5_FLOATING_WORLD.start + 8}
        />
      )}

      <CaptionsOverlay subtitles={SUBTITLES} />
    </AbsoluteFill>
  );
};
