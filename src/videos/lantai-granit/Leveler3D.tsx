import React from 'react';
import { V38_COLORS } from './textures';

export interface Leveler3DProps {
  /** Posisi dasar alat menyentuh permukaan atas ubin (y = 0 di ruang lokal alat). */
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** 0 = sejajar celah nat (masuk), 1 = berputar 90 derajat mengunci bawah dua ubin */
  pinLockProgress?: number;
  /** 0 = mur masih di atas ulir, 1 = mur diputar turun menekan permukaan ubin */
  nutTightenProgress?: number;
  /** Sorotan tepi halus (mis. saat turntable CTA) */
  highlight?: boolean;
}

/**
 * Model 3D akurat Alat Perata Keramik Putar (Reusable Tile Leveling System):
 * - Badan silinder ulir warna oranye terang (#F97316) + collar penekan lebar
 * - Mur putar ergonomis warna hitam (#111827) dengan dua sayap pegangan
 * - Jarum/pin baja T terbalik (#E2E8F0) yang masuk ke celah nat lalu diputar 90°
 */
export const Leveler3D: React.FC<Leveler3DProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  pinLockProgress = 1,
  nutTightenProgress = 1,
  highlight = false,
}) => {
  // Pin T masuk sejajar celah Z (rotasi Y = PI/2 agar bar sejajar Z saat masuk) lalu putar 90° -> 0 (melintang X mengunci kedua ubin!)
  const pinYaw = (1 - pinLockProgress) * (Math.PI / 2);

  // Mur hitam bergerak turun dari y=0.74 ke y=0.22 sambil berputar 540°
  const nutY = 0.74 - nutTightenProgress * 0.52;
  const nutYaw = nutTightenProgress * Math.PI * 3;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* 1. Cincin dasar penekan oranye (duduk rata di atas dua ubin) */}
      <mesh position={[0, 0.055, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.38, 0.42, 0.11, 28]} />
        <meshStandardMaterial
          color={V38_COLORS.orangeTool}
          roughness={0.35}
          metalness={0.08}
          emissive={highlight ? V38_COLORS.orangeDark : '#000000'}
          emissiveIntensity={highlight ? 0.12 : 0}
        />
      </mesh>

      {/* Bibir ring atas alas oranye */}
      <mesh position={[0, 0.125, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.36, 0.04, 24]} />
        <meshStandardMaterial color={V38_COLORS.orangeDark} roughness={0.4} />
      </mesh>

      {/* 2. Batang silinder ulir vertikal oranye */}
      <mesh position={[0, 0.54, 0]} castShadow>
        <cylinderGeometry args={[0.135, 0.135, 0.84, 20]} />
        <meshStandardMaterial color={V38_COLORS.orangeTool} roughness={0.38} metalness={0.05} />
      </mesh>

      {/* Cincin-cincin ulir kasar di batang oranye (visualisasi drat sekrup) */}
      {[0.24, 0.34, 0.44, 0.54, 0.64, 0.74, 0.84].map((ty, idx) => (
        <mesh key={`thread-${idx}`} position={[0, ty, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.138, 0.018, 8, 20]} />
          <meshStandardMaterial color="#C2410C" roughness={0.45} />
        </mesh>
      ))}

      {/* Tutup pengunci puncak batang (hitam + ring baja) */}
      <mesh position={[0, 0.98, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.16, 0.06, 20]} />
        <meshStandardMaterial color="#1E293B" roughness={0.4} metalness={0.2} />
      </mesh>

      {/* 3. Tuas Mur Putar Ergonomis Warna Hitam */}
      <group position={[0, nutY, 0]} rotation={[0, nutYaw, 0]}>
        {/* Badan silinder mur */}
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.24, 0.25, 0.17, 24]} />
          <meshStandardMaterial color="#111827" roughness={0.42} metalness={0.22} />
        </mesh>
        {/* Ring bawah mur sebagai pendorong */}
        <mesh position={[0, -0.09, 0]} castShadow>
          <cylinderGeometry args={[0.31, 0.31, 0.04, 24]} />
          <meshStandardMaterial color="#1F2937" roughness={0.45} metalness={0.18} />
        </mesh>
        {/* Dua sayap tuas pegangan kiri-kanan */}
        {[-1, 1].map((dir) => (
          <group key={`wing-${dir}`} position={[dir * 0.34, 0.01, 0]} rotation={[0, 0, dir * 0.12]}>
            <mesh castShadow>
              <boxGeometry args={[0.32, 0.14, 0.11]} />
              <meshStandardMaterial color="#111827" roughness={0.38} metalness={0.2} />
            </mesh>
            {/* Ujung bulat ergonomis */}
            <mesh position={[dir * 0.16, 0, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.07, 0.07, 0.11, 14]} />
              <meshStandardMaterial color="#1E293B" roughness={0.38} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 4. Spacer pengatur celah nat 2 mm di bagian leher bawah alas */}
      <mesh position={[0, -0.04, 0]}>
        <boxGeometry args={[0.06, 0.1, 0.32]} />
        <meshStandardMaterial color={V38_COLORS.orangeDark} roughness={0.4} />
      </mesh>

      {/* 5. Pin / Jarum Baja Berbentuk T Terbalik */}
      <group rotation={[0, pinYaw, 0]}>
        {/* Batang jarum vertikal */}
        <mesh position={[0, -0.17, 0]} castShadow>
          <cylinderGeometry args={[0.028, 0.028, 0.42, 14]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.18} metalness={0.88} />
        </mesh>
        {/* Palang T horizontal di bawah yang mengait kedua sisi ubin */}
        <mesh position={[0, -0.36, 0]} castShadow>
          <boxGeometry args={[0.42, 0.055, 0.055]} />
          <meshStandardMaterial color="#F1F5F9" roughness={0.16} metalness={0.9} />
        </mesh>
        {/* Ujung tirus tipis palang T */}
        {[-1, 1].map((side) => (
          <mesh key={`tip-${side}`} position={[side * 0.21, -0.36, 0]} rotation={[0, 0, (side * Math.PI) / 2]}>
            <cylinderGeometry args={[0.024, 0.032, 0.05, 10]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.2} metalness={0.85} />
          </mesh>
        ))}
      </group>
    </group>
  );
};
