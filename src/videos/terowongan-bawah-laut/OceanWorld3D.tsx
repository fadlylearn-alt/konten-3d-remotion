import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getArmorRockTexture,
  getCloudTexture,
  getGravelTexture,
  getSeabedTexture,
  getSkyTexture,
  V33_COLORS,
} from './textures';
import { SEA } from './timeline';

export const SkyAndClouds3D: React.FC<{ frame: number }> = ({ frame }) => {
  const skyTex = getSkyTexture();
  const cloudTex = getCloudTexture();

  const clouds = useMemo(
    () => [
      { basePos: [-13, 11.0, -23] as [number, number, number], scale: [12, 4.6, 1] as [number, number, number], speed: 0.022 },
      { basePos: [1, 13.8, -25] as [number, number, number], scale: [15, 5.4, 1] as [number, number, number], speed: 0.015 },
      { basePos: [14, 11.5, -22] as [number, number, number], scale: [11, 4.2, 1] as [number, number, number], speed: 0.025 },
    ],
    []
  );

  return (
    <group>
      <mesh position={[0, 7.5, -29]}>
        <planeGeometry args={[84, 56]} />
        <meshBasicMaterial map={skyTex} depthWrite={false} />
      </mesh>
      {clouds.map((c, i) => {
        const driftX = ((c.basePos[0] + frame * c.speed + 40) % 80) - 40;
        return (
          <mesh key={i} position={[driftX, c.basePos[1], c.basePos[2]]} scale={c.scale}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial map={cloudTex} transparent opacity={0.6} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

export interface SeabedAndWaterProps {
  frame: number;
  trenchProgress: number;     // 0..1 mud trench excavation
  gravelProgress: number;     // 0..1 gravel bedding spread on trench floor
  armorBackfillProgress: number; // 0..1 protective armor rock layer over tunnel (Scene 7)
  vacuumDrainProgress: number;   // 0..1 Scene 6 vacuum particles sucked from joint
  pressureLockArrows: number;    // 0..1 Scene 6 external sea pressure arrows
}

export const SeabedAndWater3D: React.FC<SeabedAndWaterProps> = ({
  frame,
  trenchProgress,
  gravelProgress,
  armorBackfillProgress,
  vacuumDrainProgress,
  pressureLockArrows,
}) => {
  const seabedTex = getSeabedTexture();
  const gravelTex = getGravelTexture();
  const armorTex = getArmorRockTexture();

  const totalW = SEA.X_MAX - SEA.X_MIN; // 24
  const backH = Math.abs(SEA.SEABED_BOTTOM_Y - SEA.SEABED_TOP_Y); // 8.8
  const underTrenchH = Math.abs(SEA.SEABED_BOTTOM_Y - SEA.TRENCH_FLOOR_Y); // 6.7
  const mudWallH = Math.abs(SEA.TRENCH_FLOOR_Y - SEA.SEABED_TOP_Y); // 2.1

  const waveY = Math.sin(frame * 0.14) * 0.04;
  const seaH = SEA.SURFACE_Y - SEA.SEABED_TOP_Y; // 5.8

  // Scene 6: Vacuum drain particles rising out of joint at x ≈ 0
  const vacuumGeo = useMemo(() => {
    const count = 48;
    const pos = new Float32Array(count * 3);
    const phase = (frame * 0.08) % 1;
    for (let i = 0; i < count; i++) {
      const t = ((i / count) + phase) % 1;
      pos[i * 3] = Math.sin(i * 3.1) * 0.18;
      pos[i * 3 + 1] = -3.1 + t * 3.6;
      pos[i * 3 + 2] = 0.6 + Math.cos(i * 2.3) * 0.45;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geo;
  }, [frame]);

  return (
    <group>
      {/* 1. Deep Airtight Back Seabed Block (z = -8.0 .. -1.35) */}
      <mesh position={[0, (SEA.SEABED_TOP_Y + SEA.SEABED_BOTTOM_Y) / 2, -4.68]} receiveShadow>
        <boxGeometry args={[totalW, backH, 6.65]} />
        <meshStandardMaterial map={seabedTex} roughness={0.96} />
      </mesh>

      {/* Deep Sub-Trench Bedrock Base (y = -10.8 .. -4.1, z = -1.35 .. +2.0) */}
      <mesh position={[0, (SEA.TRENCH_FLOOR_Y + SEA.SEABED_BOTTOM_Y) / 2, 0.32]} receiveShadow>
        <boxGeometry args={[totalW, underTrenchH, 3.35]} />
        <meshStandardMaterial map={seabedTex} roughness={0.96} />
      </mesh>

      {/* Removable Mud Layer inside Trench Zone (carved open as trenchProgress -> 1) */}
      {trenchProgress < 0.99 && (
        <mesh
          position={[0, SEA.TRENCH_FLOOR_Y + (mudWallH * (1 - trenchProgress)) / 2, 0.32]}
          receiveShadow
        >
          <boxGeometry args={[totalW, mudWallH * (1 - trenchProgress), 3.35]} />
          <meshStandardMaterial color={V33_COLORS.mud} roughness={0.96} />
        </mesh>
      )}

      {/* Subtle sloping seabed shoulders at far ends */}
      {[-11.2, 11.2].map((sx, i) => (
        <mesh key={i} position={[sx, SEA.TRENCH_FLOOR_Y + mudWallH / 2, 0.32]}>
          <boxGeometry args={[1.6, mudWallH, 3.35]} />
          <meshStandardMaterial color={V33_COLORS.mud} roughness={0.95} />
        </mesh>
      ))}

      {/* 2. Bright Gravel Foundation Bed along Trench Floor */}
      {gravelProgress > 0.02 && (
        <mesh position={[0, SEA.TRENCH_FLOOR_Y + 0.14, 0.05]} scale={[gravelProgress, 1, 1]}>
          <boxGeometry args={[21.5, 0.28, 3.1]} />
          <meshStandardMaterial map={gravelTex} roughness={0.92} />
        </mesh>
      )}

      {/* 3. Protective Armor Rock Backfill over Tunnel (Scene 7) */}
      {armorBackfillProgress > 0.02 && (
        <mesh position={[0, -1.88, -0.35]} scale={[1, armorBackfillProgress, 1]}>
          <boxGeometry args={[20.5, 0.65, 2.2]} />
          <meshStandardMaterial map={armorTex} roughness={0.94} />
        </mesh>
      )}

      {/* 4. Scene 6: Vacuum Suction Particles & Large Sea-Pressure Lock Arrows */}
      {vacuumDrainProgress > 0.05 && (
        <points geometry={vacuumGeo}>
          <pointsMaterial color="#38BDF8" size={0.2} transparent opacity={0.9} depthWrite={false} />
        </points>
      )}

      {pressureLockArrows > 0.05 && (
        <group position={[6.2 - (frame * 0.05) % 0.6, -2.95, 0.95]} scale={pressureLockArrows}>
          {[-0.4, 0.4].map((ay, idx) => (
            <group key={idx} position={[0, ay, 0]} rotation={[0, 0, Math.PI / 2]}>
              <mesh position={[0, -0.65, 0]}>
                <cylinderGeometry args={[0.12, 0.12, 1.3, 8]} />
                <meshBasicMaterial color="#38BDF8" />
              </mesh>
              <mesh position={[0, 0.22, 0]}>
                <coneGeometry args={[0.28, 0.55, 10]} />
                <meshBasicMaterial color="#F59E0B" />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* 5. Semi-Transparent Deep Blue Ocean Water (opacity = 0.56) */}
      <mesh position={[0, SEA.SEABED_TOP_Y + seaH / 2, -2.9]}>
        <boxGeometry args={[totalW, seaH, 10.2]} />
        <meshStandardMaterial
          color={V33_COLORS.seaBody}
          transparent
          opacity={0.56}
          roughness={0.2}
          metalness={0.1}
          depthWrite={false}
        />
      </mesh>
      {/* Animated Ocean Surface Ripple Plane */}
      <mesh position={[0, SEA.SURFACE_Y + waveY, -2.9]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[totalW, 10.2]} />
        <meshBasicMaterial color={V33_COLORS.seaSurface} transparent opacity={0.42} depthWrite={false} />
      </mesh>
    </group>
  );
};
