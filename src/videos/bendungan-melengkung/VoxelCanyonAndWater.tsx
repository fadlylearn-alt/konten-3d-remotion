import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import { pickVoxelColor, VoxelBatch, VoxelItem } from './VoxelBatch';

export function canyonInnerWallAbsX(y: number): number {
  if (y <= 2) return 5;
  if (y <= 6) return 6;
  if (y <= 10) return 7;
  return 8;
}

export function archDamZAtX(x: number): number {
  const t = Math.min(1, Math.abs(x) / 8);
  return -3.8 + 5.2 * (t * t);
}

const CANYON_ROCK_PALETTE = [
  '#9A3412', // terracotta brown
  '#7C2D12', // deep canyon brown
  '#B45309', // ochre canyon layer
  '#78350F', // dark umber
  '#64748B', // grey rock vein
  '#57534E', // dark basalt stone
];

const GRASS_PALETTE = ['#16A34A', '#22C55E', '#15803D'];
const WOOD_PALETTE = ['#78350F', '#92400E'];
const LEAF_PALETTE = ['#16A34A', '#22C55E', '#15803D', '#4ADE80'];

function buildStaticCanyonBlocks(): VoxelItem[] {
  const blocks: VoxelItem[] = [];

  // Canyon walls & stepped gorge floor
  for (let z = -18; z <= 14; z++) {
    // Gorge bedrock floor (x = -5..+5)
    for (let x = -5; x <= 5; x++) {
      blocks.push({
        x,
        y: -1,
        z,
        color: pickVoxelColor(['#475569', '#334155', '#57534E'], x, -1, z),
      });
    }

    // Left and right canyon steep stepped cliffs (only render exposed/shell columns for lightness)
    for (let y = 0; y <= 13; y++) {
      const innerX = canyonInnerWallAbsX(y);
      const maxShellX = innerX + (y >= 11 ? 5 : 2);
      for (let ax = innerX; ax <= maxShellX; ax++) {
        // Keep interior culled except top rim & inner cliff steps
        const isTopRim = y >= 12;
        const isInnerFace = ax <= innerX + 1;
        if (!isTopRim && !isInnerFace) continue;

        for (const sign of [-1, 1]) {
          const wx = sign * ax;
          let color: string;
          if (y === 13 && ax >= innerX + 1) {
            color = pickVoxelColor(GRASS_PALETTE, wx, y, z);
          } else if (y === 4 || y === 8) {
            // Sedimentary terracotta stripe along canyon cliff
            color = pickVoxelColor(['#B45309', '#9A3412', '#C2410C'], wx, y, z);
          } else {
            color = pickVoxelColor(CANYON_ROCK_PALETTE, wx, y, z);
          }
          blocks.push({ x: wx, y, z, color });
        }
      }
    }
  }

  // Engineer observation platform on right cliff rim (x = 8..10, y = 12, z = 2..5)
  for (let x = 8; x <= 10; x++) {
    for (let z = 2; z <= 5; z++) {
      blocks.push({
        x,
        y: 12,
        z,
        color: (x + z) % 2 === 0 ? '#94A3B8' : '#CBD5E1',
      });
    }
  }

  // Stylized Minecraft voxel trees on canyon rim
  const treeSpots: [number, number, number][] = [
    [-11, 14, -7],
    [-12, 14, 6],
    [12, 14, -9],
    [11, 14, 10],
  ];
  for (const [tx, ty, tz] of treeSpots) {
    for (let h = 0; h < 3; h++) {
      blocks.push({ x: tx, y: ty + h, z: tz, color: pickVoxelColor(WOOD_PALETTE, tx, ty + h, tz) });
    }
    for (let dy = 2; dy <= 4; dy++) {
      const r = dy === 4 ? 0 : 1;
      for (let dx = -r; dx <= r; dx++) {
        for (let dz = -r; dz <= r; dz++) {
          if (dy === 2 && dx === 0 && dz === 0) continue;
          blocks.push({
            x: tx + dx,
            y: ty + dy,
            z: tz + dz,
            color: pickVoxelColor(LEAF_PALETTE, tx + dx, ty + dy, tz + dz),
          });
        }
      }
    }
  }

  return blocks;
}

export interface VoxelCanyonAndWaterProps {
  damMode: 'arch' | 'flat' | 'brokenFlat';
  waterLevelY: number;
  lockGlowIntensity: number; // 0..1 green bedrock lock highlight at x = +-7..+-8
  breachFloodProgress: number; // 0..1 in Scene 2 when flat dam shatters
}

export const VoxelCanyonAndWater: React.FC<VoxelCanyonAndWaterProps> = ({
  damMode,
  waterLevelY,
  lockGlowIntensity,
  breachFloodProgress,
}) => {
  const frame = useCurrentFrame();

  const staticCanyon = useMemo(() => buildStaticCanyonBlocks(), []);

  // Build glowing emerald lock blocks along canyon abutments (Scenes 4 & 5)
  const lockAbutmentBlocks = useMemo(() => {
    if (lockGlowIntensity <= 0.02) return [];
    const items: VoxelItem[] = [];
    for (let y = 1; y <= 11; y++) {
      const ix = canyonInnerWallAbsX(y);
      const zCenter = Math.round(archDamZAtX(ix));
      for (const sign of [-1, 1]) {
        for (let dz = -1; dz <= 1; dz++) {
          items.push({
            x: sign * ix,
            y,
            z: zCenter + dz,
            color: '#10B981',
            sx: 1.04,
            sy: 1.04,
            sz: 1.04,
          });
        }
      }
    }
    return items;
  }, [lockGlowIntensity]);

  // Reservoir water blocks (-Z upstream lake) + gentle animated top ripples + downstream creek
  const waterBlocks = useMemo(() => {
    const items: VoxelItem[] = [];
    const maxFullY = Math.floor(waterLevelY);

    for (let z = -17; z <= 3; z++) {
      for (let x = -7; x <= 7; x++) {
        const damFront =
          damMode === 'arch' ? Math.floor(archDamZAtX(x)) - 1 : -1;
        if (z > damFront) continue;

        const canyonLimit = canyonInnerWallAbsX(maxFullY);
        if (Math.abs(x) >= canyonLimit) continue;

        // Deep water volume layer near dam / surface so it stays crisp and fast
        const minVisibleY = z >= -8 ? 2 : 5;
        for (let y = minVisibleY; y < maxFullY; y++) {
          if (Math.abs(x) >= canyonInnerWallAbsX(y)) continue;
          // Only render side faces or upper body to keep instance count < 2200
          if (y < maxFullY - 1 && z < -4 && Math.abs(x) < 4) continue;
          items.push({
            x,
            y,
            z,
            color: y % 2 === 0 ? '#0284C7' : '#0369A1',
          });
        }

        // Animated water surface block at waterLevelY
        const wave = Math.sin(frame * 0.16 + x * 0.6 + z * 0.45) * 0.12;
        const crestColor =
          (x + z) % 3 === 0 ? '#38BDF8' : '#0EA5E9';
        items.push({
          x,
          y: waterLevelY + wave - 0.35,
          z,
          sy: 0.72,
          color: crestColor,
        });
      }
    }

    // Shallow downstream creek blocks (+Z river bed)
    for (let z = 3; z <= 14; z++) {
      for (let x = -2; x <= 2; x++) {
        const flowWave = Math.sin(frame * 0.25 - z * 0.7 + x) * 0.06;
        items.push({
          x,
          y: -0.32 + flowWave,
          z,
          sy: 0.35,
          color: Math.abs(x) === 2 ? '#0284C7' : '#38BDF8',
        });
      }
    }

    // Surging flood water blocks bursting downstream in Scene 2 shatter
    if (breachFloodProgress > 0.02) {
      const maxFloodZ = 1 + breachFloodProgress * 12;
      for (let fz = 0; fz <= Math.floor(maxFloodZ); fz++) {
        const spread = 2 + Math.floor(fz * 0.25);
        for (let fx = -spread; fx <= spread; fx++) {
          const foam = Math.sin(frame * 0.4 + fx + fz) * 0.25;
          const height = Math.max(0.6, 5.5 - fz * 0.42 + foam);
          for (let fy = 0; fy <= Math.floor(height); fy++) {
            items.push({
              x: fx,
              y: fy + 0.2,
              z: fz + 0.5,
              color: fy >= Math.floor(height) ? '#BAE6FD' : '#0EA5E9',
              sx: 0.96,
              sy: 0.96,
              sz: 0.96,
            });
          }
        }
      }
    }

    return items;
  }, [damMode, waterLevelY, frame, breachFloodProgress]);

  return (
    <group>
      {/* Distant canyon base plane */}
      <mesh position={[0, -1.6, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[90, 90]} />
        <meshStandardMaterial color="#475569" flatShading roughness={0.95} />
      </mesh>

      <VoxelBatch items={staticCanyon} roughness={0.9} />

      {lockAbutmentBlocks.length > 0 && (
        <VoxelBatch
          items={lockAbutmentBlocks}
          transparent
          opacity={0.38 + lockGlowIntensity * 0.45}
          emissive="#10B981"
          emissiveIntensity={0.4 + lockGlowIntensity * 0.9}
          roughness={0.35}
        />
      )}

      <VoxelBatch
        items={waterBlocks}
        transparent
        opacity={0.84}
        roughness={0.22}
        metalness={0.12}
      />
    </group>
  );
};
