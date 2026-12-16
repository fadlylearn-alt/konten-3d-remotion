import React from 'react';
import { getBridgeConcreteTexture, getCanyonCliffTexture, V35_COLORS } from './textures';

/**
 * Scene 2 — Split-Screen Perbandingan:
 * Panel Atas : Perancah Biasa -> tiang scaffolding di sungai bengkok & ambruk disapu arus deras!
 * Panel Bawah: Kantilever Seimbang -> lengan jembatan tumbuh rapi dari atas pilar lembah!
 */
export interface Compare3DProps {
  frame: number;
  collapseProgress: number; // 0..1 perancah ambruk
  cantileverHighlight: number;
}

export const Compare3D: React.FC<Compare3DProps> = ({
  frame,
  collapseProgress,
  cantileverHighlight,
}) => {
  const cliffTex = getCanyonCliffTexture();
  const concreteTex = getBridgeConcreteTexture();
  const surgeX = ((frame * 0.22) % 3) - 1.5;

  return (
    <group>
      {/* ---------------- Panel Atas: PERANCAH BIASA (RAWAN RUBUH!) ---------------- */}
      <group position={[0, 0.35, 0]}>
        {/* Tebing kiri-kanan & sungai deras di dasar */}
        <mesh position={[-3.3, 4.1, -1.2]}>
          <boxGeometry args={[2.0, 2.8, 2.8]} />
          <meshStandardMaterial map={cliffTex} />
        </mesh>
        <mesh position={[3.3, 4.1, -1.2]}>
          <boxGeometry args={[2.0, 2.8, 2.8]} />
          <meshStandardMaterial map={cliffTex} />
        </mesh>
        <mesh position={[0, 3.0, -1.2]}>
          <boxGeometry args={[8.6, 0.6, 2.8]} />
          <meshStandardMaterial color={V35_COLORS.river} transparent opacity={0.7} />
        </mesh>

        {/* Arus air deras menghantam kaki perancah */}
        {[-1.5, 0, 1.5].map((rx, i) => (
          <mesh key={i} position={[rx + surgeX * 0.5, 3.35, 0.1]}>
            <boxGeometry args={[0.9, 0.14, 0.4]} />
            <meshBasicMaterial color="#BAE6FD" />
          </mesh>
        ))}

        {/* Menara Perancah Sementara yang bengkok & roboh */}
        {[-1.2, 0, 1.2].map((sx, i) => (
          <group
            key={i}
            position={[sx + collapseProgress * 0.4, 3.3, -0.4]}
            rotation={[0, 0, -collapseProgress * (0.28 + i * 0.08)]}
          >
            <mesh position={[0, 1.0, 0]}>
              <boxGeometry args={[0.18, 2.1, 0.8]} />
              <meshStandardMaterial color="#EF4444" />
            </mesh>
          </group>
        ))}

        {/* Balok dek jembatan ikut melengkung turun */}
        <mesh
          position={[0, 5.45 - collapseProgress * 0.55, -0.4]}
          rotation={[0, 0, -collapseProgress * 0.14]}
        >
          <boxGeometry args={[6.2, 0.35, 1.3]} />
          <meshStandardMaterial map={concreteTex} />
        </mesh>
      </group>

      {/* ---------------- Panel Bawah: KANTILEVER SEIMBANG ---------------- */}
      <group position={[0, 0.15, 0]}>
        <mesh position={[-3.3, -0.35, -1.2]}>
          <boxGeometry args={[2.0, 2.8, 2.8]} />
          <meshStandardMaterial map={cliffTex} />
        </mesh>
        <mesh position={[3.3, -0.35, -1.2]}>
          <boxGeometry args={[2.0, 2.8, 2.8]} />
          <meshStandardMaterial map={cliffTex} />
        </mesh>
        <mesh position={[0, -1.45, -1.2]}>
          <boxGeometry args={[8.6, 0.6, 2.8]} />
          <meshStandardMaterial color={V35_COLORS.river} transparent opacity={0.68} />
        </mesh>

        {/* Dua pilar kokoh di tepi tebing + lengan kantilever tumbuh simetris bebas di udara */}
        {[-1.7, 1.7].map((px, pi) => (
          <group key={pi} position={[px, -0.25, -0.4]}>
            <mesh position={[0, 0.1, 0]}>
              <boxGeometry args={[0.48, 2.2, 0.9]} />
              <meshStandardMaterial map={concreteTex} />
            </mesh>
            <mesh position={[0, 1.3, 0]}>
              <boxGeometry args={[2.6, 0.38, 1.1]} />
              <meshStandardMaterial
                map={concreteTex}
                emissive="#F59E0B"
                emissiveIntensity={cantileverHighlight * 0.35}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};
