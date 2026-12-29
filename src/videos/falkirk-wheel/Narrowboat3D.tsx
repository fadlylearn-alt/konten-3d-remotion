import React from 'react';
import { V70_COLORS } from './textures';

/**
 * Kapal kanal tradisional Skotlandia (narrowboat) — proporsi ramping agar masuk mulus
 * ke dalam bak gondol (caisson) selebar 3.8m, panjang ~8.2m.
 * Sumbu panjang kapal sejajar sumbu Z (haluan menghadap -Z saat masuk ke akuaduk).
 */
export const Narrowboat3D: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  bobOffset?: number;
}> = ({ position, rotationY = 0, bobOffset = 0 }) => {
  return (
    <group position={[position[0], position[1] + bobOffset, position[2]]} rotation={[0, rotationY, 0]}>
      {/* Lambung baja utama (tapered bow & stern) */}
      <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.15, 0.78, 6.2]} />
        <meshStandardMaterial color={V70_COLORS.boatHull} roughness={0.45} metalness={0.38} />
      </mesh>
      {/* Haluan meruncing (-Z front) */}
      <mesh position={[0, 0.14, -3.55]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.52, 0.76, 1.52]} />
        <meshStandardMaterial color={V70_COLORS.boatHull} roughness={0.45} metalness={0.38} />
      </mesh>
      {/* Buritan meruncing (+Z stern) */}
      <mesh position={[0, 0.12, 3.45]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.48, 0.74, 1.48]} />
        <meshStandardMaterial color={V70_COLORS.boatHull} roughness={0.45} metalness={0.38} />
      </mesh>

      {/* Lis sabuk emas lambung (anti Z-fighting offset >= 0.04) */}
      <mesh position={[0, 0.44, 0]}>
        <boxGeometry args={[2.24, 0.08, 6.24]} />
        <meshStandardMaterial color={V70_COLORS.boatTrim} roughness={0.38} metalness={0.55} />
      </mesh>
      {/* Bumper karet haluan depan */}
      <mesh position={[0, 0.25, -4.55]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.18, 0.18, 0.24, 12]} />
        <meshStandardMaterial color="#1E293B" roughness={0.85} />
      </mesh>

      {/* Dek kayu bagian depan & belakang */}
      <mesh position={[0, 0.53, -2.95]} receiveShadow>
        <boxGeometry args={[1.82, 0.06, 1.1]} />
        <meshStandardMaterial color={V70_COLORS.boatWood} roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.53, 2.85]} receiveShadow>
        <boxGeometry args={[1.82, 0.06, 1.0]} />
        <meshStandardMaterial color={V70_COLORS.boatWood} roughness={0.78} />
      </mesh>

      {/* Kabin penumpang merah marun klasik Skotlandia */}
      <mesh position={[0, 0.96, 0.05]} castShadow receiveShadow>
        <boxGeometry args={[1.86, 0.88, 4.75]} />
        <meshStandardMaterial color={V70_COLORS.boatCabin} roughness={0.48} metalness={0.18} />
      </mesh>
      {/* Atap kabin krem */}
      <mesh position={[0, 1.44, 0.05]} castShadow receiveShadow>
        <boxGeometry args={[1.94, 0.12, 4.86]} />
        <meshStandardMaterial color={V70_COLORS.boatRoof} roughness={0.62} />
      </mesh>
      {/* Cerobong kecil & pegangan atap kuningan */}
      <mesh position={[-0.45, 1.68, -1.2]} castShadow>
        <cylinderGeometry args={[0.09, 0.11, 0.38, 12]} />
        <meshStandardMaterial color="#1E293B" roughness={0.42} metalness={0.68} />
      </mesh>
      <mesh position={[0.72, 1.56, 0.05]}>
        <boxGeometry args={[0.06, 0.08, 4.2]} />
        <meshStandardMaterial color={V70_COLORS.boatTrim} roughness={0.35} metalness={0.72} />
      </mesh>
      <mesh position={[-0.72, 1.56, 0.05]}>
        <boxGeometry args={[0.06, 0.08, 4.2]} />
        <meshStandardMaterial color={V70_COLORS.boatTrim} roughness={0.35} metalness={0.72} />
      </mesh>

      {/* Jendela kabin kiri & kanan (offset jelas di luar dinding kabin) */}
      {[-1.4, -0.3, 0.8, 1.8].map((wz) => (
        <React.Fragment key={`win-${wz}`}>
          <mesh position={[-0.96, 1.0, wz]}>
            <boxGeometry args={[0.05, 0.42, 0.68]} />
            <meshStandardMaterial color="#BAE6FD" roughness={0.18} metalness={0.52} emissive="#0C4A6E" emissiveIntensity={0.2} />
          </mesh>
          <mesh position={[0.96, 1.0, wz]}>
            <boxGeometry args={[0.05, 0.42, 0.68]} />
            <meshStandardMaterial color="#BAE6FD" roughness={0.18} metalness={0.52} emissive="#0C4A6E" emissiveIntensity={0.2} />
          </mesh>
        </React.Fragment>
      ))}
      {/* Jendela depan kabin */}
      <mesh position={[0, 1.04, -2.35]}>
        <boxGeometry args={[1.28, 0.44, 0.05]} />
        <meshStandardMaterial color="#BAE6FD" roughness={0.18} metalness={0.52} emissive="#0C4A6E" emissiveIntensity={0.22} />
      </mesh>

      {/* Tonggak ikat tali (bollard) haluan */}
      <mesh position={[0, 0.72, -3.55]} castShadow>
        <cylinderGeometry args={[0.1, 0.12, 0.34, 10]} />
        <meshStandardMaterial color={V70_COLORS.boatTrim} roughness={0.38} metalness={0.68} />
      </mesh>
    </group>
  );
};
