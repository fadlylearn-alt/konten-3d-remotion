import React, { useMemo } from 'react';
import { getContainerTexture } from './textures';

export interface CargoShip3DProps {
  x: number;
  waterY: number;
  frame: number;
  pitchZ?: number; // optional tilt during Scene 2 failed ramp
  scale?: number;
}

const CONTAINER_COLORS = ['#EA580C', '#0284C7', '#16A34A', '#EAB308', '#DC2626'];

/**
 * Proportional Panamax Cargo Container Ship:
 * - Red submerged lower hull & keel (visible through semi-transparent canal water)
 * - Navy upper hull + crisp white main deck
 * - Textured corrugated cargo containers
 * - Aft multi-story bridge & funnel
 */
export const CargoShip3D: React.FC<CargoShip3DProps> = ({
  x,
  waterY,
  frame,
  pitchZ = 0,
  scale = 1,
}) => {
  const containerTextures = useMemo(
    () => CONTAINER_COLORS.map((c) => getContainerTexture(c)),
    []
  );

  // Subtle floating heave & gentle roll so ship feels buoyant
  const heave = Math.sin(frame * 0.11) * 0.035;
  const rollX = Math.sin(frame * 0.08) * 0.015;

  const containerSlots: { lx: number; ly: number; lz: number; texIdx: number }[] = [
    // Layer 1 (4 columns x 2 rows)
    { lx: 0.95, ly: 0.42, lz: -0.34, texIdx: 0 },
    { lx: 0.95, ly: 0.42, lz: 0.34, texIdx: 1 },
    { lx: 0.15, ly: 0.42, lz: -0.34, texIdx: 2 },
    { lx: 0.15, ly: 0.42, lz: 0.34, texIdx: 3 },
    { lx: -0.65, ly: 0.42, lz: -0.34, texIdx: 4 },
    { lx: -0.65, ly: 0.42, lz: 0.34, texIdx: 0 },
    // Layer 2
    { lx: 0.95, ly: 0.78, lz: -0.34, texIdx: 1 },
    { lx: 0.95, ly: 0.78, lz: 0.34, texIdx: 4 },
    { lx: 0.15, ly: 0.78, lz: -0.34, texIdx: 3 },
    { lx: 0.15, ly: 0.78, lz: 0.34, texIdx: 2 },
    { lx: -0.65, ly: 0.78, lz: -0.34, texIdx: 0 },
    { lx: -0.65, ly: 0.78, lz: 0.34, texIdx: 1 },
  ];

  return (
    <group
      position={[x, waterY + heave, 0]}
      rotation={[rollX, 0, pitchZ]}
      scale={scale}
    >
      {/* Submerged Crimson Lower Hull & Keel (extends -0.58 below waterline) */}
      <mesh position={[-0.05, -0.32, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.35, 0.56, 1.48]} />
        <meshStandardMaterial color="#991B1B" roughness={0.65} />
      </mesh>
      {/* Tapered Bow Lower Wedge (+X) */}
      <mesh position={[1.82, -0.3, 0]} rotation={[0, Math.PI / 4, 0]}>
        <boxGeometry args={[0.98, 0.54, 0.98]} />
        <meshStandardMaterial color="#991B1B" roughness={0.65} />
      </mesh>

      {/* Navy Upper Hull above Waterline */}
      <mesh position={[-0.05, 0.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.45, 0.28, 1.56]} />
        <meshStandardMaterial color="#1E293B" roughness={0.55} metalness={0.15} />
      </mesh>
      <mesh position={[1.85, 0.08, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <boxGeometry args={[1.05, 0.28, 1.05]} />
        <meshStandardMaterial color="#1E293B" roughness={0.55} metalness={0.15} />
      </mesh>

      {/* White Main Deck Trim */}
      <mesh position={[-0.05, 0.24, 0]}>
        <boxGeometry args={[3.38, 0.06, 1.46]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.7} />
      </mesh>

      {/* Textured Cargo Containers */}
      {containerSlots.map((c, idx) => (
        <mesh key={idx} position={[c.lx, c.ly, c.lz]} castShadow receiveShadow>
          <boxGeometry args={[0.72, 0.33, 0.62]} />
          <meshStandardMaterial map={containerTextures[c.texIdx]} roughness={0.6} />
        </mesh>
      ))}

      {/* Aft White Bridge & Wheelhouse (-X stern) */}
      <group position={[-1.42, 0.28, 0]}>
        <mesh position={[0, 0.38, 0]} castShadow>
          <boxGeometry args={[0.58, 0.76, 1.28]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
        </mesh>
        {/* Bridge Wing Overhang */}
        <mesh position={[0.04, 0.64, 0]} castShadow>
          <boxGeometry args={[0.48, 0.2, 1.46]} />
          <meshStandardMaterial color="#F1F5F9" roughness={0.45} />
        </mesh>
        {/* Dark Blue Bridge Windows */}
        <mesh position={[0.25, 0.64, 0]}>
          <boxGeometry args={[0.1, 0.14, 1.38]} />
          <meshStandardMaterial color="#0F172A" roughness={0.2} metalness={0.4} />
        </mesh>
        {/* Funnel / Smokestack */}
        <mesh position={[-0.18, 0.88, 0]} castShadow>
          <boxGeometry args={[0.24, 0.36, 0.34]} />
          <meshStandardMaterial color="#F59E0B" roughness={0.5} />
        </mesh>
        <mesh position={[-0.18, 1.08, 0]}>
          <boxGeometry args={[0.25, 0.08, 0.35]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
      </group>
    </group>
  );
};
