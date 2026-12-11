import React, { useMemo } from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { VoxelBatch, VoxelItem, pickVoxelColor, voxelHash } from './VoxelBatch';
import { archDamZAtX, canyonInnerWallAbsX } from './VoxelCanyonAndWater';

const CONCRETE_PALETTE = ['#E2E8F0', '#CBD5E1', '#CBD5E1', '#94A3B8'];
const CREST_PALETTE = ['#64748B', '#475569'];

export interface DamAndForces3DProps {
  damMode: 'arch' | 'flat' | 'brokenFlat';
  archBuildProgress: number; // 0..1 bottom-up voxel pop in S3
  tightenProgress: number;   // 0..1 compression tightening in S4
  bowProgress: number;       // 0..1 flat wall outward bend in S2
  crackGlow: number;         // 0..1 glowing red tension cracks in S2
  shatterProgress: number;   // 0..1 explosion of central concrete voxels in S2
  showHookQuestion: boolean; // S1 red arrow & giant '?'
  showWaterPushArrows: boolean; // S2 red water pressure arrows
  flowArrowsProgress: number;   // S3 0..1 blue push -> green-gold arch flow
  showCliffLockArrows: boolean; // S4 green arrows slamming into cliffs
  compareThickGhostAlpha: number; // S5 0..1 thick flat dam comparison silhouette
  showFinaleCheck: boolean;
  finaleCheckScale: number;
}

const VoxelArrow3D: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  color: string;
  emissive: string;
  scale?: number;
}> = ({ position, rotation = [0, 0, 0], color, emissive, scale = 1 }) => (
  <group position={position} rotation={rotation} scale={scale}>
    {/* Arrow shaft (+Z forward) */}
    <mesh position={[0, 0, -0.9]}>
      <boxGeometry args={[0.38, 0.38, 1.8]} />
      <meshStandardMaterial color={color} emissive={emissive} emissiveIntensity={0.55} flatShading />
    </mesh>
    {/* Arrowhead wide base */}
    <mesh position={[0, 0, 0.15]}>
      <boxGeometry args={[1.05, 0.42, 0.4]} />
      <meshStandardMaterial color={color} emissive={emissive} emissiveIntensity={0.65} flatShading />
    </mesh>
    {/* Arrowhead mid */}
    <mesh position={[0, 0, 0.52]}>
      <boxGeometry args={[0.65, 0.42, 0.35]} />
      <meshStandardMaterial color={color} emissive={emissive} emissiveIntensity={0.75} flatShading />
    </mesh>
    {/* Arrowhead tip */}
    <mesh position={[0, 0, 0.85]}>
      <boxGeometry args={[0.32, 0.38, 0.32]} />
      <meshStandardMaterial color={color} emissive={emissive} emissiveIntensity={0.85} flatShading />
    </mesh>
  </group>
);

const QUESTION_PIXELS: [number, number][] = [
  [-1, 5], [0, 5], [1, 5],
  [-2, 4], [2, 4],
  [2, 3],
  [1, 2],
  [0, 1],
  [0, -1],
];

const CHECK_PIXELS: [number, number][] = [
  [-2, 0], [-1, -1], [0, -2], [1, -1], [2, 0], [3, 1], [4, 2],
];

export const DamAndForces3D: React.FC<DamAndForces3DProps> = ({
  damMode,
  archBuildProgress,
  tightenProgress,
  bowProgress,
  crackGlow,
  shatterProgress,
  showHookQuestion,
  showWaterPushArrows,
  flowArrowsProgress,
  showCliffLockArrows,
  compareThickGhostAlpha,
  showFinaleCheck,
  finaleCheckScale,
}) => {
  const frame = useCurrentFrame();

  // Main dam concrete blocks
  const { concreteBlocks, crackBlocks, debrisBlocks } = useMemo(() => {
    const concrete: VoxelItem[] = [];
    const cracks: VoxelItem[] = [];
    const debris: VoxelItem[] = [];

    if (damMode === 'arch') {
      const visibleMaxY = Math.floor(archBuildProgress * 12);
      for (let iy = 0; iy <= 11; iy++) {
        if (iy > visibleMaxY) continue;
        const maxX = canyonInnerWallAbsX(iy) + 1;
        const rowPop =
          archBuildProgress < 1 && iy === visibleMaxY
            ? Math.max(0.2, (archBuildProgress * 12) % 1)
            : 1;

        for (let ix = -maxX; ix <= maxX; ix++) {
          const zBase = Math.round(archDamZAtX(ix));
          const thickness = iy <= 3 ? 3 : iy <= 7 ? 2 : 2;
          for (let tz = 0; tz < thickness; tz++) {
            const iz = zBase + tz;
            const isCrest = iy === 11;
            const color = isCrest
              ? pickVoxelColor(CREST_PALETTE, ix, iy, iz)
              : tightenProgress > 0.3 && (ix + iy + tz) % 4 === 0
              ? '#F1F5F9'
              : pickVoxelColor(CONCRETE_PALETTE, ix, iy, iz);
            concrete.push({
              x: ix,
              y: iy,
              z: iz,
              color,
              sx: rowPop,
              sy: rowPop,
              sz: rowPop,
            });
          }
          // Safety yellow curb rail on top crest
          if (iy === 11 && Math.abs(ix) % 2 === 0 && Math.abs(ix) < maxX) {
            concrete.push({
              x: ix,
              y: 11.75,
              z: zBase,
              sy: 0.45,
              sx: 0.35,
              sz: 0.35,
              color: '#FACC15',
            });
          }
        }
      }
    } else {
      // Flat straight wall at z = 0..1
      for (let iy = 0; iy <= 10; iy++) {
        const maxX = canyonInnerWallAbsX(iy) + 1;
        for (let ix = -maxX; ix <= maxX; ix++) {
          const inBreachHole =
            damMode === 'brokenFlat' &&
            shatterProgress > 0.01 &&
            Math.abs(ix) <= 2 &&
            iy >= 2 &&
            iy <= 9;

          const centerWeight = Math.max(0, 1 - Math.abs(ix) / 5.5);
          const heightWeight = iy / 10;
          const bowZ = bowProgress * 1.45 * centerWeight * heightWeight;

          if (inBreachHole) {
            // Throw broken blocks outward downstream (+Z)
            const h = voxelHash(ix, iy, 17);
            const vx = ix * (0.45 + h * 0.55);
            const vz = 2.5 + shatterProgress * (7 + h * 7);
            const vy =
              iy - shatterProgress * shatterProgress * (4.5 + h * 5) + (1 - shatterProgress) * 0.4;
            debris.push({
              x: ix + vx * shatterProgress,
              y: Math.max(-0.4, vy),
              z: vz,
              rx: shatterProgress * (2.5 + h * 4),
              ry: shatterProgress * (1.8 + h * 3),
              rz: shatterProgress * (2.1 - h * 4),
              color: pickVoxelColor(CONCRETE_PALETTE, ix, iy, 0),
            });
            continue;
          }

          for (let tz = 0; tz <= 1; tz++) {
            const isCrackZone = crackGlow > 0.05 && Math.abs(ix) <= 2 && iy >= 2 && iy <= 9;
            if (isCrackZone && tz === 1 && (ix + iy) % 2 === 0) {
              cracks.push({
                x: ix,
                y: iy,
                z: tz + bowZ + 0.06,
                color: '#EF4444',
                sx: 0.96,
                sy: 0.96,
                sz: 0.96,
              });
            } else {
              concrete.push({
                x: ix,
                y: iy,
                z: tz + bowZ,
                color: iy === 10
                  ? pickVoxelColor(CREST_PALETTE, ix, iy, tz)
                  : pickVoxelColor(CONCRETE_PALETTE, ix, iy, tz),
              });
            }
          }
        }
      }
    }

    return { concreteBlocks: concrete, crackBlocks: cracks, debrisBlocks: debris };
  }, [damMode, archBuildProgress, tightenProgress, bowProgress, crackGlow, shatterProgress]);

  // Scene 5: Thick flat dam comparison silhouette ("BOROS BETON")
  const thickGhostBlocks = useMemo(() => {
    if (compareThickGhostAlpha <= 0.02) return [];
    const blocks: VoxelItem[] = [];
    for (let iy = 0; iy <= 10; iy += 1) {
      const maxX = canyonInnerWallAbsX(iy);
      for (let ix = -maxX; ix <= maxX; ix += 1) {
        // 5-block thick bulky wedge base at z = +1 .. +5
        const maxZ = iy <= 3 ? 5 : iy <= 7 ? 4 : 3;
        for (let iz = 2; iz <= maxZ; iz++) {
          if (iy > 0 && iy < 10 && iz > 2 && iz < maxZ && Math.abs(ix) < maxX) continue;
          blocks.push({
            x: ix,
            y: iy,
            z: iz,
            color: '#F59E0B',
          });
        }
      }
    }
    return blocks;
  }, [compareThickGhostAlpha]);

  // Scene 3: Green-gold compression stream cubes traveling along the arch from x=0 to +-7
  const compressionFlowCubes = useMemo(() => {
    if (flowArrowsProgress <= 0.02) return [];
    const items: VoxelItem[] = [];
    const phase = (frame * 0.14) % 1;
    for (const sign of [-1, 1]) {
      for (let k = 0; k < 5; k++) {
        const dist = ((k / 5 + phase) % 1) * 7.6;
        const x = sign * dist;
        const z = archDamZAtX(x) + 0.5;
        items.push({
          x,
          y: 12.15,
          z,
          sx: 0.72,
          sy: 0.58,
          sz: 0.72,
          color: k % 2 === 0 ? '#10B981' : '#FACC15',
        });
        items.push({
          x,
          y: 8.4,
          z: z + 1.2,
          sx: 0.65,
          sy: 0.55,
          sz: 0.65,
          color: k % 2 === 0 ? '#34D399' : '#FACC15',
        });
      }
    }
    return items;
  }, [flowArrowsProgress, frame]);

  const pulse = 1 + Math.sin(frame * 0.24) * 0.1;
  const arrowDrift = (frame * 0.09) % 1.4;

  return (
    <group>
      <VoxelBatch
        items={concreteBlocks}
        blockScale={damMode === 'arch' && tightenProgress > 0.2 ? 0.996 : 0.982}
        roughness={0.82}
      />

      {crackBlocks.length > 0 && (
        <VoxelBatch
          items={crackBlocks}
          emissive="#EF4444"
          emissiveIntensity={0.6 + crackGlow * 1.1}
          roughness={0.4}
        />
      )}

      {debrisBlocks.length > 0 && <VoxelBatch items={debrisBlocks} roughness={0.85} />}

      {thickGhostBlocks.length > 0 && (
        <VoxelBatch
          items={thickGhostBlocks}
          transparent
          opacity={compareThickGhostAlpha * 0.52}
          emissive="#D97706"
          emissiveIntensity={0.45}
          roughness={0.5}
        />
      )}

      {compressionFlowCubes.length > 0 && (
        <VoxelBatch
          items={compressionFlowCubes}
          emissive="#10B981"
          emissiveIntensity={0.75}
          roughness={0.3}
        />
      )}

      {/* Scene 1: Pulsing Red Voxel Arrow + Giant '?' Hologram over reversed arch curve */}
      {showHookQuestion && (
        <group position={[0, 14.3 + Math.sin(frame * 0.16) * 0.35, -3.5]}>
          <group scale={pulse * 0.62}>
            {QUESTION_PIXELS.map(([px, py], idx) => (
              <mesh key={idx} position={[px * 0.68, py * 0.68, 0]}>
                <boxGeometry args={[0.62, 0.62, 0.62]} />
                <meshStandardMaterial
                  color="#FACC15"
                  emissive="#EAB308"
                  emissiveIntensity={0.85}
                  flatShading
                />
              </mesh>
            ))}
          </group>
          <VoxelArrow3D
            position={[0, -1.6, -2.5 + arrowDrift * 0.8]}
            color="#EF4444"
            emissive="#DC2626"
            scale={1.05}
          />
        </group>
      )}

      {/* Scene 2: Red Water Pressure Arrows slamming the flat center wall */}
      {showWaterPushArrows && (
        <group>
          {[-2.4, 0, 2.4].map((ax, idx) => (
            <VoxelArrow3D
              key={idx}
              position={[ax, 6.2, -3.2 + arrowDrift]}
              color="#EF4444"
              emissive="#DC2626"
              scale={1.15}
            />
          ))}
        </group>
      )}

      {/* Scene 3: Blue water arrows hitting convex arch & splitting left/right */}
      {flowArrowsProgress > 0.05 && (
        <group>
          {[-2.5, 0, 2.5].map((ax, idx) => (
            <VoxelArrow3D
              key={idx}
              position={[ax, 12.2, -6.2 + arrowDrift]}
              color="#38BDF8"
              emissive="#0284C7"
              scale={1.05}
            />
          ))}
          <VoxelArrow3D
            position={[-6.2, 12.3, 0.3]}
            rotation={[0, -0.95, 0]}
            color="#10B981"
            emissive="#059669"
            scale={1.1 * pulse}
          />
          <VoxelArrow3D
            position={[6.2, 12.3, 0.3]}
            rotation={[0, 0.95, 0]}
            color="#10B981"
            emissive="#059669"
            scale={1.1 * pulse}
          />
        </group>
      )}

      {/* Scene 4: Giant Green Lock Arrows anchoring into both rock cliffs */}
      {showCliffLockArrows && (
        <group>
          <VoxelArrow3D
            position={[-5.4 - arrowDrift * 0.45, 9.2, 0.2]}
            rotation={[0, -1.15, 0]}
            color="#10B981"
            emissive="#059669"
            scale={1.25}
          />
          <VoxelArrow3D
            position={[5.4 + arrowDrift * 0.45, 9.2, 0.2]}
            rotation={[0, 1.15, 0]}
            color="#10B981"
            emissive="#059669"
            scale={1.25}
          />
          <VoxelArrow3D
            position={[5.2 + arrowDrift * 0.45, 5.8, -0.4]}
            rotation={[0, 1.15, 0]}
            color="#FACC15"
            emissive="#CA8A04"
            scale={1.15}
          />
        </group>
      )}

      {/* Scene 5 Finale: Voxel Green Checkmark floating above Engineer on platform */}
      {showFinaleCheck && finaleCheckScale > 0.03 && (
        <group
          position={[9.0, 16.5 + Math.sin(frame * 0.16) * 0.22, 3.6]}
          rotation={[0, -0.45, 0]}
          scale={finaleCheckScale * 0.65}
        >
          {CHECK_PIXELS.map(([cx, cy], idx) => (
            <mesh key={idx} position={[cx * 0.56, cy * 0.56, 0]}>
              <boxGeometry args={[0.52, 0.52, 0.52]} />
              <meshStandardMaterial
                color="#10B981"
                emissive="#059669"
                emissiveIntensity={0.8}
                flatShading
              />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};
