import React from 'react';
import { ModernBuilding3D } from './BearingAndBuilding3D';
import { getConcreteTexture, getSeismicSoilTexture } from './textures';

/**
 * Scene 2 — Split-Screen Perbandingan dengan getaran tanah sinkron:
 * Panel Atas : Pondasi Kaku -> gedung ikut membengkok & retak merah!
 * Panel Bawah: Isolasi Dasar -> tanah berguncang keras, bantalan melentur menjaga gedung tegak!
 */
export interface Compare3DProps {
  frame: number;
  crackProgress: number;   // 0..1 retak merah pada panel atas
  isolatedHighlight: number;
}

export const Compare3D: React.FC<Compare3DProps> = ({
  frame,
  crackProgress,
  isolatedHighlight,
}) => {
  const soilTex = getSeismicSoilTexture();
  const concreteTex = getConcreteTexture();

  const quakeShift = Math.sin(frame * 0.44) * 0.42;
  const rigidTilt = Math.sin(frame * 0.44) * 0.18;

  return (
    <group>
      {/* ---------------- Panel Atas: PONDASI KAKU (STRUKTUR PATAH!) ---------------- */}
      <group position={[quakeShift, 0.35, 0]}>
        <mesh position={[0, 3.6, -1.2]}>
          <boxGeometry args={[8.6, 2.2, 3.0]} />
          <meshStandardMaterial map={soilTex} roughness={0.95} />
        </mesh>
        {/* Pondasi kaku menyatu langsung dengan tanah -> seluruh gedung ikut terhempas */}
        <group position={[0, 4.72, -0.7]}>
          <ModernBuilding3D
            shiftX={0}
            tiltZ={rigidTilt}
            scale={0.28}
            cracked={crackProgress}
          />
        </group>
      </group>

      {/* ---------------- Panel Bawah: ISOLASI DASAR (4 LANGKAH CERDAS) ---------------- */}
      <group position={[0, 0.15, 0]}>
        {/* Tanah bawah berguncang sinkron */}
        <mesh position={[quakeShift, -0.85, -1.2]}>
          <boxGeometry args={[8.6, 2.5, 3.0]} />
          <meshStandardMaterial map={soilTex} roughness={0.95} />
        </mesh>
        <mesh position={[quakeShift, 0.45, -0.7]}>
          <boxGeometry args={[3.2, 0.2, 1.8]} />
          <meshStandardMaterial map={concreteTex} />
        </mesh>

        {/* Deretan Bantalan Elastomer melentur dari tanah bergeser ke gedung tenang */}
        {[-1.1, -0.37, 0.37, 1.1].map((bx, i) => (
          <mesh
            key={i}
            position={[bx + quakeShift * 0.52, 0.72, -0.15]}
            rotation={[0, 0, -quakeShift * 0.6]}
          >
            <cylinderGeometry args={[0.16, 0.16, 0.38, 12]} />
            <meshStandardMaterial
              color="#1E293B"
              emissive="#F59E0B"
              emissiveIntensity={isolatedHighlight * 0.35}
            />
          </mesh>
        ))}

        {/* Gedung di atas tetap tenang & vertikal stabil */}
        <group position={[quakeShift * 0.12, 0.92, -0.7]}>
          <ModernBuilding3D shiftX={0} tiltZ={0} scale={0.28} />
        </group>
      </group>
    </group>
  );
};
