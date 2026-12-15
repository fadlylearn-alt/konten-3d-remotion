import React from 'react';
import { BurjTower3D } from './DesertAndTower3D';
import { getDesertSedimentTexture, getDesertSurfaceTexture, getStructuralConcreteTexture } from './textures';

/**
 * Scene 2 — Split-Screen Perbandingan:
 * Panel Atas : Pondasi Biasa (dangkal) -> pasir tergeser, menara condong & ambles!
 * Panel Bawah: Piled Raft (rakit Y + tiang bor) -> menara tegak stabil!
 */
export interface Compare3DProps {
  tiltProgress: number;   // 0..1 menara atas miring & ambles
  raftHighlight: number;  // 0..1 sorotan panel bawah
}

export const Compare3D: React.FC<Compare3DProps> = ({
  tiltProgress,
  raftHighlight,
}) => {
  const sedimentTex = getDesertSedimentTexture();
  const surfaceTex = getDesertSurfaceTexture();
  const concreteTex = getStructuralConcreteTexture();

  const sink = 0.55 * tiltProgress;
  const tilt = -0.24 * tiltProgress;

  return (
    <group>
      {/* ---------------- Panel Atas: PONDASI BIASA (AMBLES & MIRING!) ---------------- */}
      <group position={[0, 0.25, 0]}>
        <mesh position={[0, 3.65, -1.2]}>
          <boxGeometry args={[8.6, 2.3, 3.0]} />
          <meshStandardMaterial map={sedimentTex} roughness={0.95} />
        </mesh>
        <mesh position={[0, 4.81, -1.2]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[8.6, 3.0]} />
          <meshStandardMaterial map={surfaceTex} roughness={0.95} />
        </mesh>

        {/* Retakan / pergeseran pasir di sekitar pondasi dangkal */}
        {tiltProgress > 0.25 && (
          <mesh position={[0.8, 4.86, 0.31]} rotation={[0, 0, -0.35]} scale={[tiltProgress, 1, 1]}>
            <boxGeometry args={[2.1, 0.12, 0.06]} />
            <meshBasicMaterial color="#EF4444" />
          </mesh>
        )}

        {/* Pelat pondasi dangkal tanpa tiang -> ikut miring & amblas */}
        <group position={[0, 4.82 - sink, -1.0]} rotation={[0, 0, tilt]}>
          <mesh position={[0, -0.15, 0]}>
            <boxGeometry args={[2.4, 0.3, 2.0]} />
            <meshStandardMaterial map={concreteTex} />
          </mesh>
          <BurjTower3D baseY={0} scale={0.22} />
        </group>
      </group>

      {/* ---------------- Panel Bawah: PILED RAFT (TEGAK STABIL) ---------------- */}
      <group position={[0, 0.2, 0]}>
        <mesh position={[0, -0.75, -1.2]}>
          <boxGeometry args={[8.6, 2.6, 3.0]} />
          <meshStandardMaterial map={sedimentTex} roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.56, -1.2]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[8.6, 3.0]} />
          <meshStandardMaterial map={surfaceTex} roughness={0.95} />
        </mesh>

        {/* Pelat Rakit + Barisan Tiang Bor di bawah tanah */}
        <group position={[0, 0.56, -0.7]}>
          <mesh position={[0, -0.14, 0]}>
            <boxGeometry args={[2.5, 0.28, 1.8]} />
            <meshStandardMaterial
              map={concreteTex}
              emissive="#F59E0B"
              emissiveIntensity={raftHighlight * 0.35}
            />
          </mesh>
          {[-0.95, -0.57, -0.19, 0.19, 0.57, 0.95].map((px, idx) => (
            <mesh key={idx} position={[px, -1.05, 0.96]}>
              <cylinderGeometry args={[0.06, 0.06, 1.7, 8]} />
              <meshStandardMaterial
                color="#E2E8F0"
                emissive="#F59E0B"
                emissiveIntensity={raftHighlight * 0.25}
              />
            </mesh>
          ))}
          <BurjTower3D baseY={0} scale={0.22} />
        </group>
      </group>
    </group>
  );
};
