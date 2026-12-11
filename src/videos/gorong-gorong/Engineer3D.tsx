import React from 'react';
import { useCurrentFrame } from 'remotion';

export type EngineerPose =
  | 'point'
  | 'inspect'
  | 'shock'
  | 'happy'
  | 'pushRoll'
  | 'thumbsUp';

export interface Engineer3DProps {
  position: [number, number, number];
  rotationY?: number;
  pose: EngineerPose;
  scale?: number;
}

/**
 * Low-poly 3D Cartoon Civil Engineer (yellow hard hat + reflective orange safety vest).
 * Continuously runs gentle idle breathing & subtle joint motion so he is never frozen.
 */
export const Engineer3D: React.FC<Engineer3DProps> = ({
  position,
  rotationY = 0,
  pose,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const breathY = Math.sin(frame * 0.14) * 0.018;
  const idleHeadYaw = Math.sin(frame * 0.08) * 0.06;

  // Compute articulated shoulder rotations per pose
  let leftArmX = -0.15;
  let leftArmZ = 0.22;
  let rightArmX = -0.15;
  let rightArmZ = -0.22;
  let headPitch = 0;
  let bodyLeanX = 0;
  let legStride = 0;

  if (pose === 'point') {
    rightArmX = -1.25 + Math.sin(frame * 0.18) * 0.08;
    rightArmZ = -0.35;
    leftArmX = 0.1;
    leftArmZ = 0.28;
    headPitch = 0.14;
  } else if (pose === 'inspect') {
    rightArmX = -0.75;
    rightArmZ = -0.3;
    leftArmX = -0.35;
    headPitch = 0.28;
    bodyLeanX = 0.12;
  } else if (pose === 'shock') {
    // Both hands clutching yellow hard hat in alarm
    leftArmX = -2.45 + Math.sin(frame * 0.55) * 0.08;
    leftArmZ = 0.55;
    rightArmX = -2.45 - Math.sin(frame * 0.55) * 0.08;
    rightArmZ = -0.55;
    headPitch = -0.12;
    bodyLeanX = -0.1;
  } else if (pose === 'happy') {
    leftArmX = -0.3;
    rightArmX = -0.3;
    headPitch = -0.05;
  } else if (pose === 'pushRoll') {
    // Arms outstretched pushing rolling round cover forward
    leftArmX = -1.45 + Math.sin(frame * 0.22) * 0.08;
    rightArmX = -1.45 - Math.sin(frame * 0.22) * 0.08;
    leftArmZ = 0.12;
    rightArmZ = -0.12;
    bodyLeanX = 0.22;
    legStride = Math.sin(frame * 0.28) * 0.42;
  } else if (pose === 'thumbsUp') {
    rightArmX = -1.65 + Math.sin(frame * 0.15) * 0.06;
    rightArmZ = -0.45;
    leftArmX = -0.15;
    leftArmZ = 0.28;
    headPitch = -0.08;
  }

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Articulated Legs */}
      <group position={[-0.14, 0.52, 0]} rotation={[legStride, 0, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.08, 0.48, 10]} />
          <meshStandardMaterial color="#1E3A8A" flatShading />
        </mesh>
        <mesh position={[0, -0.47, 0.05]} castShadow>
          <boxGeometry args={[0.16, 0.1, 0.24]} />
          <meshStandardMaterial color="#0F172A" flatShading />
        </mesh>
      </group>
      <group position={[0.14, 0.52, 0]} rotation={[-legStride, 0, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.08, 0.48, 10]} />
          <meshStandardMaterial color="#1E3A8A" flatShading />
        </mesh>
        <mesh position={[0, -0.47, 0.05]} castShadow>
          <boxGeometry args={[0.16, 0.1, 0.24]} />
          <meshStandardMaterial color="#0F172A" flatShading />
        </mesh>
      </group>

      {/* Upper Body Group (breathing + lean) */}
      <group position={[0, 0.55 + breathY, 0]} rotation={[bodyLeanX, 0, 0]}>
        {/* Blue Work Shirt Base Torso */}
        <mesh position={[0, 0.28, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.21, 0.54, 12]} />
          <meshStandardMaterial color="#1D4ED8" flatShading />
        </mesh>

        {/* Reflective Orange Safety Vest */}
        <mesh position={[0, 0.27, 0.01]} castShadow>
          <cylinderGeometry args={[0.255, 0.225, 0.46, 12]} />
          <meshStandardMaterial color="#F97316" flatShading />
        </mesh>
        {/* High-vis Yellow Reflective Strips */}
        <mesh position={[0, 0.17, 0.01]}>
          <cylinderGeometry args={[0.248, 0.238, 0.07, 12]} />
          <meshStandardMaterial color="#FEF08A" emissive="#FACC15" emissiveIntensity={0.25} />
        </mesh>
        <mesh position={[0, 0.36, 0.01]}>
          <cylinderGeometry args={[0.262, 0.255, 0.06, 12]} />
          <meshStandardMaterial color="#FEF08A" emissive="#FACC15" emissiveIntensity={0.25} />
        </mesh>

        {/* Left Arm */}
        <group position={[-0.29, 0.48, 0]} rotation={[leftArmX, 0, leftArmZ]}>
          <mesh position={[0, -0.18, 0]} castShadow>
            <cylinderGeometry args={[0.065, 0.055, 0.38, 8]} />
            <meshStandardMaterial color="#1D4ED8" flatShading />
          </mesh>
          <mesh position={[0, -0.39, 0]}>
            <sphereGeometry args={[0.07, 10, 10]} />
            <meshStandardMaterial color="#FDE6D8" flatShading />
          </mesh>
        </group>

        {/* Right Arm (with thumb mesh on thumbsUp) */}
        <group position={[0.29, 0.48, 0]} rotation={[rightArmX, 0, rightArmZ]}>
          <mesh position={[0, -0.18, 0]} castShadow>
            <cylinderGeometry args={[0.065, 0.055, 0.38, 8]} />
            <meshStandardMaterial color="#1D4ED8" flatShading />
          </mesh>
          <mesh position={[0, -0.39, 0]}>
            <sphereGeometry args={[0.07, 10, 10]} />
            <meshStandardMaterial color="#FDE6D8" flatShading />
          </mesh>
          {pose === 'thumbsUp' && (
            <mesh position={[0, -0.39, 0.09]} rotation={[0.4, 0, 0]}>
              <cylinderGeometry args={[0.025, 0.028, 0.11, 8]} />
              <meshStandardMaterial color="#FDE6D8" flatShading />
            </mesh>
          )}
        </group>

        {/* Cartoon Head + Eyes + Yellow Safety Hard Hat */}
        <group position={[0, 0.72, 0]} rotation={[headPitch, idleHeadYaw, 0]}>
          {/* Face Sphere */}
          <mesh castShadow>
            <sphereGeometry args={[0.24, 16, 14]} />
            <meshStandardMaterial color="#FDE6D8" flatShading />
          </mesh>
          {/* Cartoon Eyes */}
          <mesh position={[-0.08, 0.03, 0.21]}>
            <sphereGeometry args={[0.035, 10, 10]} />
            <meshStandardMaterial color="#0F172A" />
          </mesh>
          <mesh position={[0.08, 0.03, 0.21]}>
            <sphereGeometry args={[0.035, 10, 10]} />
            <meshStandardMaterial color="#0F172A" />
          </mesh>
          {/* Shocked "O" mouth vs confident smile */}
          {pose === 'shock' ? (
            <mesh position={[0, -0.09, 0.22]}>
              <sphereGeometry args={[0.042, 10, 10]} />
              <meshStandardMaterial color="#7F1D1D" />
            </mesh>
          ) : (
            <mesh position={[0, -0.08, 0.22]}>
              <boxGeometry args={[0.09, 0.024, 0.02]} />
              <meshStandardMaterial color="#9A3412" />
            </mesh>
          )}

          {/* Yellow Safety Hard Hat Dome */}
          <mesh position={[0, 0.11, 0]} castShadow>
            <sphereGeometry args={[0.265, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshStandardMaterial color="#FACC15" flatShading roughness={0.35} />
          </mesh>
          {/* Hard Hat Ridge */}
          <mesh position={[0, 0.27, 0]}>
            <boxGeometry args={[0.07, 0.14, 0.38]} />
            <meshStandardMaterial color="#EAB308" flatShading />
          </mesh>
          {/* Hard Hat Brim */}
          <mesh position={[0, 0.1, 0.04]} castShadow>
            <cylinderGeometry args={[0.29, 0.3, 0.03, 18]} />
            <meshStandardMaterial color="#FACC15" flatShading roughness={0.35} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
