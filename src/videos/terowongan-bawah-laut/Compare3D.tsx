import React from 'react';
import { getGravelTexture, getSeabedTexture, getTunnelConcreteTexture, V33_COLORS } from './textures';

/**
 * Scene 2 — Split-Screen Perbandingan:
 * Panel Atas : Bor Dangkal di lumpur laut -> retak & bocor!
 * Panel Bawah: Tabung Tenggelam -> kokoh kedap air di parit dasar laut!
 */
export interface Compare3DProps {
  frame: number;
  leakProgress: number;  // 0..1 retak & rembesan air biru di panel atas
  tubeHighlight: number; // 0..1 sorotan panel bawah
}

export const Compare3D: React.FC<Compare3DProps> = ({
  frame,
  leakProgress,
  tubeHighlight,
}) => {
  const seabedTex = getSeabedTexture();
  const concreteTex = getTunnelConcreteTexture();
  const gravelTex = getGravelTexture();
  const dripDrop = (frame * 0.08) % 0.7;

  return (
    <group>
      {/* ---------------- Panel Atas: BOR DANGKAL (RAWAN BOCOR!) ---------------- */}
      <group position={[0, 0.25, 0]}>
        {/* Lumpur dasar laut & air laut dangkal di atas */}
        <mesh position={[0, 3.65, -1.2]}>
          <boxGeometry args={[8.6, 2.2, 3.0]} />
          <meshStandardMaterial map={seabedTex} roughness={0.95} />
        </mesh>
        <mesh position={[0, 5.2, -1.2]}>
          <boxGeometry args={[8.6, 1.0, 3.0]} />
          <meshStandardMaterial color={V33_COLORS.seaBody} transparent opacity={0.6} depthWrite={false} />
        </mesh>

        {/* Terowongan bor silinder dangkal yang retak & bocor */}
        <mesh position={[0, 3.9, 0.1]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.72, 0.72, 6.2, 20]} />
          <meshStandardMaterial map={concreteTex} roughness={0.9} />
        </mesh>

        {/* Garis retak merah & tetesan air bocor biru-cyan */}
        {leakProgress > 0.1 && (
          <group>
            <mesh position={[0.2, 4.42, 0.84]} rotation={[0, 0, 0.4]} scale={[leakProgress, 1, 1]}>
              <boxGeometry args={[1.4, 0.1, 0.06]} />
              <meshBasicMaterial color="#EF4444" />
            </mesh>
            {[-0.4, 0.2, 0.7].map((dx, i) => (
              <mesh key={i} position={[dx, 4.35 - dripDrop - i * 0.12, 0.88]}>
                <sphereGeometry args={[0.11, 8, 8]} />
                <meshBasicMaterial color="#38BDF8" />
              </mesh>
            ))}
          </group>
        )}
      </group>

      {/* ---------------- Panel Bawah: TABUNG TENGGELAM (4 TAHAP PRESISI) ---------------- */}
      <group position={[0, 0.2, 0]}>
        <mesh position={[0, -0.8, -1.2]}>
          <boxGeometry args={[8.6, 2.6, 3.0]} />
          <meshStandardMaterial map={seabedTex} roughness={0.95} />
        </mesh>
        <mesh position={[0, 1.35, -1.2]}>
          <boxGeometry args={[8.6, 1.7, 3.0]} />
          <meshStandardMaterial color={V33_COLORS.seaBody} transparent opacity={0.58} depthWrite={false} />
        </mesh>

        {/* Bantalan kerikil + tabung beton persegi panjang kokoh */}
        <mesh position={[0, 0.35, 0.05]}>
          <boxGeometry args={[7.2, 0.26, 2.2]} />
          <meshStandardMaterial map={gravelTex} />
        </mesh>
        <mesh position={[0, 0.95, 0.1]}>
          <boxGeometry args={[6.6, 0.95, 1.8]} />
          <meshStandardMaterial
            map={concreteTex}
            emissive="#F59E0B"
            emissiveIntensity={tubeHighlight * 0.28}
          />
        </mesh>
      </group>
    </group>
  );
};
