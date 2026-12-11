import React from 'react';
import { useCurrentFrame } from 'remotion';

export type VoxelEngineerPose = 'observe' | 'point' | 'shock' | 'thumbsUp';

export interface VoxelEngineer3DProps {
  position: [number, number, number];
  rotationY?: number;
  pose: VoxelEngineerPose;
  scale?: number;
}

/**
 * Blocky Minecraft-style 3D Voxel Engineer wearing a yellow hard hat & reflective orange vest.
 * Includes continuous subtle breathing & articulated poses.
 */
export const VoxelEngineer3D: React.FC<VoxelEngineer3DProps> = ({
  position,
  rotationY = 0,
  pose,
  scale = 1.45,
}) => {
  const frame = useCurrentFrame();
  const breath = Math.sin(frame * 0.14) * 0.02;
  const idleYaw = Math.sin(frame * 0.07) * 0.08;

  let leftArmX = -0.1;
  let leftArmZ = 0.14;
  let rightArmX = -0.1;
  let rightArmZ = -0.14;
  let headPitch = 0.06;

  if (pose === 'point') {
    rightArmX = -1.35 + Math.sin(frame * 0.2) * 0.08;
    rightArmZ = -0.25;
    headPitch = 0.14;
  } else if (pose === 'shock') {
    leftArmX = -2.55 + Math.sin(frame * 0.55) * 0.1;
    leftArmZ = 0.45;
    rightArmX = -2.55 - Math.sin(frame * 0.55) * 0.1;
    rightArmZ = -0.45;
    headPitch = -0.12;
  } else if (pose === 'thumbsUp') {
    rightArmX = -1.65 + Math.sin(frame * 0.16) * 0.08;
    rightArmZ = -0.38;
    leftArmX = -0.2;
    headPitch = -0.06;
  } else {
    rightArmX = -0.45;
    headPitch = 0.12;
  }

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Left & Right Blocky Legs */}
      <mesh position={[-0.14, 0.36, 0]}>
        <boxGeometry args={[0.24, 0.72, 0.26]} />
        <meshStandardMaterial color="#1E3A8A" flatShading roughness={0.8} />
      </mesh>
      <mesh position={[-0.14, 0.08, 0.03]}>
        <boxGeometry args={[0.26, 0.16, 0.32]} />
        <meshStandardMaterial color="#0F172A" flatShading roughness={0.9} />
      </mesh>

      <mesh position={[0.14, 0.36, 0]}>
        <boxGeometry args={[0.24, 0.72, 0.26]} />
        <meshStandardMaterial color="#1E3A8A" flatShading roughness={0.8} />
      </mesh>
      <mesh position={[0.14, 0.08, 0.03]}>
        <boxGeometry args={[0.26, 0.16, 0.32]} />
        <meshStandardMaterial color="#0F172A" flatShading roughness={0.9} />
      </mesh>

      {/* Upper Body Group */}
      <group position={[0, 0.72 + breath, 0]}>
        {/* Torso + Orange Safety Vest */}
        <mesh position={[0, 0.36, 0]}>
          <boxGeometry args={[0.52, 0.72, 0.3]} />
          <meshStandardMaterial color="#1D4ED8" flatShading roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.35, 0]}>
          <boxGeometry args={[0.55, 0.58, 0.33]} />
          <meshStandardMaterial color="#F97316" flatShading roughness={0.65} />
        </mesh>
        {/* High-vis yellow horizontal stripe */}
        <mesh position={[0, 0.22, 0]}>
          <boxGeometry args={[0.57, 0.1, 0.35]} />
          <meshStandardMaterial color="#FACC15" flatShading roughness={0.45} />
        </mesh>

        {/* Left Blocky Arm */}
        <group position={[-0.37, 0.62, 0]} rotation={[leftArmX, 0, leftArmZ]}>
          <mesh position={[0, -0.26, 0]}>
            <boxGeometry args={[0.2, 0.56, 0.22]} />
            <meshStandardMaterial color="#2563EB" flatShading roughness={0.75} />
          </mesh>
          <mesh position={[0, -0.58, 0]}>
            <boxGeometry args={[0.18, 0.16, 0.18]} />
            <meshStandardMaterial color="#FDBA74" flatShading roughness={0.7} />
          </mesh>
        </group>

        {/* Right Blocky Arm (Thumbs-up voxel thumb when pose === 'thumbsUp') */}
        <group position={[0.37, 0.62, 0]} rotation={[rightArmX, 0, rightArmZ]}>
          <mesh position={[0, -0.26, 0]}>
            <boxGeometry args={[0.2, 0.56, 0.22]} />
            <meshStandardMaterial color="#2563EB" flatShading roughness={0.75} />
          </mesh>
          <mesh position={[0, -0.58, 0]}>
            <boxGeometry args={[0.18, 0.16, 0.18]} />
            <meshStandardMaterial color="#FDBA74" flatShading roughness={0.7} />
          </mesh>
          {pose === 'thumbsUp' && (
            <mesh position={[0, -0.58, 0.16]}>
              <boxGeometry args={[0.09, 0.14, 0.18]} />
              <meshStandardMaterial color="#FDBA74" flatShading roughness={0.7} />
            </mesh>
          )}
        </group>

        {/* Blocky Minecraft Head + Yellow Hard Hat */}
        <group position={[0, 0.74, 0]} rotation={[headPitch, idleYaw, 0]}>
          <mesh position={[0, 0.24, 0]}>
            <boxGeometry args={[0.48, 0.48, 0.48]} />
            <meshStandardMaterial color="#FDBA74" flatShading roughness={0.7} />
          </mesh>
          {/* Pixel Eyes */}
          <mesh position={[-0.1, 0.24, 0.245]}>
            <boxGeometry args={[0.08, 0.08, 0.02]} />
            <meshStandardMaterial color="#0F172A" />
          </mesh>
          <mesh position={[0.1, 0.24, 0.245]}>
            <boxGeometry args={[0.08, 0.08, 0.02]} />
            <meshStandardMaterial color="#0F172A" />
          </mesh>
          {/* Hard Hat Dome & Brim */}
          <mesh position={[0, 0.46, 0]}>
            <boxGeometry args={[0.56, 0.1, 0.58]} />
            <meshStandardMaterial color="#EAB308" flatShading roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.56, 0]}>
            <boxGeometry args={[0.5, 0.2, 0.5]} />
            <meshStandardMaterial color="#FACC15" flatShading roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.45, 0.32]}>
            <boxGeometry args={[0.48, 0.06, 0.12]} />
            <meshStandardMaterial color="#FACC15" flatShading roughness={0.4} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
