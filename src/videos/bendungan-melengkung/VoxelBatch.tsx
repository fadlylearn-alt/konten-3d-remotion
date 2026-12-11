import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

export interface VoxelItem {
  x: number;
  y: number;
  z: number;
  color: string;
  sx?: number;
  sy?: number;
  sz?: number;
  rx?: number;
  ry?: number;
  rz?: number;
}

export interface VoxelBatchProps {
  items: readonly VoxelItem[];
  blockScale?: number;
  transparent?: boolean;
  opacity?: number;
  roughness?: number;
  metalness?: number;
  emissive?: string;
  emissiveIntensity?: number;
}

/**
 * Deterministic spatial hash in [0, 1) so block texture variations are 100% pure across frames.
 */
export function voxelHash(x: number, y: number, z: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

export function pickVoxelColor(
  palette: readonly string[],
  x: number,
  y: number,
  z: number
): string {
  const idx = Math.floor(voxelHash(x, y, z) * palette.length);
  return palette[Math.min(palette.length - 1, Math.max(0, idx))];
}

/**
 * High-efficiency InstancedMesh renderer for Minecraft-style voxel cubes.
 * Safe and light on headless software WebGL (swangle/swiftshader).
 */
export const VoxelBatch: React.FC<VoxelBatchProps> = ({
  items,
  blockScale = 0.982,
  transparent = false,
  opacity = 1,
  roughness = 0.85,
  metalness = 0.05,
  emissive = '#000000',
  emissiveIntensity = 0,
}) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = items.length;

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorObj = useMemo(() => new THREE.Color(), []);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh || count === 0) return;

    for (let i = 0; i < count; i++) {
      const it = items[i];
      dummy.position.set(it.x, it.y, it.z);
      dummy.rotation.set(it.rx ?? 0, it.ry ?? 0, it.rz ?? 0);
      dummy.scale.set(
        (it.sx ?? 1) * blockScale,
        (it.sy ?? 1) * blockScale,
        (it.sz ?? 1) * blockScale
      );
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      colorObj.set(it.color);
      mesh.setColorAt(i, colorObj);
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  }, [items, count, blockScale, dummy, colorObj]);

  if (count === 0) return null;

  return (
    <instancedMesh
      key={`voxel-batch-${count}`}
      ref={meshRef}
      args={[undefined, undefined, count]}
      frustumCulled={false}
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial
        color="#FFFFFF"
        flatShading
        roughness={roughness}
        metalness={metalness}
        transparent={transparent}
        opacity={opacity}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
      />
    </instancedMesh>
  );
};
