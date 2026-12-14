import React from 'react';
import { getAsphaltTexture, getFacadeTexture, getSoilTexture, getSteelTexture, V30_COLORS } from './textures';

/**
 * Scene 2 — perbandingan GALIAN BIASA vs METODE TBM.
 * Dua diorama mini ditumpuk vertikal dalam satu dunia (kamera identik untuk keduanya):
 *   panel atas  : galian biasa tanpa penopang -> tanah turun, gedung miring & retak
 *   panel bawah : TBM di dalam terowongan -> tanah di atas tetap stabil
 * Koordinat dunia disusun agar kedua panel jatuh tepat di y 370..865 dan 865..1360
 * pada kanvas 1080x1920 dengan kamera CompareCamera3D (lihat Video30TerowonganMrtTbm).
 */
export const COMPARE_LAYOUT = {
  WIDTH: 8.6,
  DEPTH: 3,
  SOIL_H: 2.2,
  TOP_GROUND_Y: 5.2,
  BOTTOM_GROUND_Y: 0.5,
  TRENCH_HALF: 1.1,
} as const;

const { WIDTH, DEPTH, SOIL_H, TOP_GROUND_Y, BOTTOM_GROUND_Y, TRENCH_HALF } = COMPARE_LAYOUT;

const SoilBlock: React.FC<{ x: number; width: number; groundY: number }> = ({ x, width, groundY }) => (
  <mesh position={[x, groundY - SOIL_H / 2, -DEPTH / 2]}>
    <boxGeometry args={[width, SOIL_H, DEPTH]} />
    <meshStandardMaterial map={getSoilTexture()} roughness={0.95} />
  </mesh>
);

const SurfaceGroup: React.FC<{ groundY: number; tilt: number; sink: number; cracked: number }> = ({
  groundY,
  tilt,
  sink,
  cracked,
}) => (
  <group position={[0, groundY - sink, 0]} rotation={[0, 0, tilt]}>
    <mesh position={[0, 0.03, -DEPTH / 2]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[WIDTH, DEPTH]} />
      <meshStandardMaterial map={getAsphaltTexture()} roughness={0.9} />
    </mesh>
    <mesh position={[-1.6, 1.0, -1.9]}>
      <boxGeometry args={[2.2, 2.0, 1.6]} />
      <meshStandardMaterial map={getFacadeTexture('glass')} roughness={0.7} />
    </mesh>
    <mesh position={[1.9, 0.8, -1.9]}>
      <boxGeometry args={[2.0, 1.6, 1.6]} />
      <meshStandardMaterial map={getFacadeTexture('concrete')} roughness={0.85} />
    </mesh>
    {cracked > 0.05 &&
      [
        [-1.6, 1.25, -1.08, 0.5],
        [-1.25, 0.75, -1.08, -0.7],
        [1.9, 0.95, -1.08, 0.4],
      ].map(([x, y, z, rot], i) => (
        <mesh key={`crack-${i}`} position={[x, y, z]} rotation={[0, 0, rot]} scale={[cracked, 1, 1]}>
          <boxGeometry args={[1.3, 0.07, 0.04]} />
          <meshStandardMaterial color="#1F2937" />
        </mesh>
      ))}
  </group>
);

export interface Compare3DProps {
  frame: number;
  /** 0..1 — tanah di atas galian biasa melengkung turun */
  collapse: number;
  /** 0..1 — tampilkan sisi TBM (panel bawah menyala) */
  tbmFocus: number;
}

export const Compare3D: React.FC<Compare3DProps> = ({ frame, collapse, tbmFocus }) => {
  const sink = 0.55 * collapse;
  const tilt = 0.15 * collapse;
  const cracked = Math.max(0, Math.min(1, (collapse - 0.35) / 0.5));
  const cutterAngle = frame * 0.22;

  return (
    <group>
      {/* ---------- Panel atas: GALIAN BIASA ---------- */}
      <SoilBlock x={-(WIDTH / 2 + TRENCH_HALF) / 2} width={WIDTH / 2 - TRENCH_HALF} groundY={TOP_GROUND_Y} />
      <SoilBlock x={(WIDTH / 2 + TRENCH_HALF) / 2} width={WIDTH / 2 - TRENCH_HALF} groundY={TOP_GROUND_Y} />
      {/* dasar galian terbuka, tanpa penopang */}
      <mesh position={[0, TOP_GROUND_Y - SOIL_H + 0.15, -DEPTH / 2]}>
        <boxGeometry args={[TRENCH_HALF * 2, 0.3, DEPTH]} />
        <meshStandardMaterial color="#2E2219" roughness={1} />
      </mesh>
      <SurfaceGroup groundY={TOP_GROUND_Y} tilt={tilt} sink={sink} cracked={cracked} />

      {/* ---------- Panel bawah: METODE TBM ---------- */}
      <SoilBlock x={0} width={WIDTH} groundY={BOTTOM_GROUND_Y} />
      <SurfaceGroup groundY={BOTTOM_GROUND_Y} tilt={0} sink={0} cracked={0} />
      {/* TBM setengah tertanam di bidang potong */}
      <group position={[1.1, BOTTOM_GROUND_Y - 1.15, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.62, 0.62, 2.4, 24, 1, true]} />
          <meshStandardMaterial
            map={getSteelTexture()}
            roughness={0.55}
            metalness={0.25}
            side={2}
            emissive={V30_COLORS.amber}
            emissiveIntensity={0.12 * tbmFocus}
          />
        </mesh>
        <mesh position={[1.25, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.68, 0.68, 0.16, 24]} />
          <meshStandardMaterial color="#8A9199" roughness={0.5} metalness={0.4} />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh
            key={`tooth-${i}`}
            position={[1.36, Math.cos((i / 6) * Math.PI * 2 + cutterAngle) * 0.45, Math.sin((i / 6) * Math.PI * 2 + cutterAngle) * 0.45]}
            rotation={[cutterAngle, 0, 0]}
          >
            <boxGeometry args={[0.14, 0.2, 0.2]} />
            <meshStandardMaterial color="#E5E7EB" roughness={0.4} metalness={0.5} />
          </mesh>
        ))}
        {/* lining terowongan di belakang TBM */}
        <mesh position={[-3.2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.62, 0.62, 4.0, 24, 1, true]} />
          <meshStandardMaterial color={V30_COLORS.concrete} roughness={0.9} side={2} />
        </mesh>
      </group>
    </group>
  );
};
