import React from 'react';
import { getBrushedAluminumTexture, V40_COLORS } from './textures';

type Vec3 = [number, number, number];

export interface Waterpass3DProps {
  /** Posisi alas waterpass (y = 0 pada permukaan bawah strip magnet). */
  position?: Vec3;
  rotation?: Vec3;
  scale?: number;
  /**
   * Pergeseran gelembung udara di vial tengah:
   * 0 = datar 0° (gelembung di tengah),
   * +0.42 = kemiringan terukur 1–2% menuju drainase (menyentuh garis batas kalibrasi).
   */
  bubbleOffset?: number;
  /** Intensitas nyala vial neon (ditingkatkan saat zoom-in Scene 6 & turntable CTA). */
  vialGlow?: number;
  /** Garis laser hijau sepanjang permukaan ubin (Scene 6). */
  laserProgress?: number;
}

/** Sub-komponen satu tabung vial kaca hijau neon + dua garis batas hitam + gelembung udara animasi. */
const VialTube: React.FC<{
  position: Vec3;
  rotation?: Vec3;
  length?: number;
  radius?: number;
  bubbleShift?: number;
  glow?: number;
}> = ({
  position,
  rotation = [0, 0, 0],
  length = 0.24,
  radius = 0.036,
  bubbleShift = 0,
  glow = 1,
}) => {
  const clampedShift = Math.max(-1, Math.min(1, bubbleShift));
  const bubblePos = clampedShift * (length * 0.19);

  return (
    <group position={position} rotation={rotation}>
      {/* Bingkai rumah vial hitam presisi */}
      <mesh>
        <boxGeometry args={[length + 0.055, radius * 2.55, radius * 2.65]} />
        <meshStandardMaterial color="#0F172A" roughness={0.42} metalness={0.25} />
      </mesh>

      {/* Cairan vial hijau neon bercahaya (sumbu X setelah rotasi silinder Z=PI/2) */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[radius, radius, length, 20]} />
        <meshStandardMaterial
          color="#A3E635"
          emissive={V40_COLORS.vialNeon}
          emissiveIntensity={0.85 * glow}
          roughness={0.18}
          metalness={0.05}
        />
      </mesh>

      {/* Selubung kaca bening pelindung luar */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[radius * 1.12, radius * 1.12, length + 0.01, 20]} />
        <meshStandardMaterial
          color="#ECFCCB"
          roughness={0.08}
          metalness={0.1}
          transparent
          opacity={0.32}
        />
      </mesh>

      {/* Dua garis cincin kalibrasi hitam */}
      {[-0.038, 0.038].map((rx, idx) => (
        <mesh key={`ring-${idx}`} position={[rx, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[radius * 1.06, 0.0045, 8, 20]} />
          <meshBasicMaterial color="#090D16" />
        </mesh>
      ))}

      {/* Gelembung udara berkilau di dalam cairan vial */}
      <mesh position={[bubblePos, 0.004, 0]} scale={[1.45, 0.85, 0.9]}>
        <sphereGeometry args={[radius * 0.72, 16, 14]} />
        <meshStandardMaterial
          color="#F7FEE7"
          emissive="#FFFFFF"
          emissiveIntensity={0.65 * glow}
          roughness={0.08}
        />
      </mesh>
    </group>
  );
};

/**
 * Model 3D Waterpass Magnet Aluminium (Panjang 2.4 unit, Tinggi 0.25 unit, Tebal 0.11 unit):
 * - Bodi profil aluminium perak-abu brushed dengan aksen garis kuning-amber (#F59E0B)
 * - Penutup ujung karet hitam anti-bentur (shock-absorbing end caps)
 * - Strip magnet gelap memanjang di sisi alas (y = 0)
 * - 3 tabung vial hijau neon bercahaya: Horizontal (tengah 0°), Vertikal (kiri 90°), & 45° (kanan)
 */
export const Waterpass3D: React.FC<Waterpass3DProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  bubbleOffset = 0,
  vialGlow = 1,
  laserProgress = 0,
}) => {
  const aluTex = getBrushedAluminumTexture();

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* 1. Strip Magnet Gelap Memanjang di Alas Bawah */}
      <mesh position={[0, 0.011, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.18, 0.022, 0.098]} />
        <meshStandardMaterial color="#1E293B" roughness={0.45} metalness={0.65} />
      </mesh>
      {/* Garis aksen kutub magnet tipis */}
      <mesh position={[0, 0.011, 0.05]}>
        <boxGeometry args={[2.12, 0.012, 0.004]} />
        <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.3} />
      </mesh>

      {/* 2. Flens Profil Aluminium Bawah & Atas */}
      <mesh position={[0, 0.042, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.042, 0.11]} />
        <meshStandardMaterial map={aluTex} color={V40_COLORS.aluSilver} metalness={0.72} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.215, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.042, 0.11]} />
        <meshStandardMaterial map={aluTex} color={V40_COLORS.aluSilver} metalness={0.72} roughness={0.28} />
      </mesh>

      {/* 3. Badan Tengah Profil I-Beam Aluminium (kiri, tengah-kiri, tengah-kanan, kanan) */}
      <mesh position={[-0.4, 0.128, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.46, 0.135, 0.082]} />
        <meshStandardMaterial map={aluTex} color="#CBD5E1" metalness={0.68} roughness={0.32} />
      </mesh>
      <mesh position={[0.4, 0.128, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.46, 0.135, 0.082]} />
        <meshStandardMaterial map={aluTex} color="#CBD5E1" metalness={0.68} roughness={0.32} />
      </mesh>
      <mesh position={[-0.98, 0.128, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.24, 0.135, 0.082]} />
        <meshStandardMaterial map={aluTex} color="#CBD5E1" metalness={0.68} roughness={0.32} />
      </mesh>
      <mesh position={[0.98, 0.128, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.24, 0.135, 0.082]} />
        <meshStandardMaterial map={aluTex} color="#CBD5E1" metalness={0.68} roughness={0.32} />
      </mesh>

      {/* 4. Aksen Garis Kuning-Amber Industrial di Sisi Depan & Belakang */}
      {[-1, 1].map((side) => (
        <group key={`amber-trim-${side}`}>
          <mesh position={[-0.4, 0.128, side * 0.044]}>
            <boxGeometry args={[0.44, 0.042, 0.006]} />
            <meshStandardMaterial color={V40_COLORS.amber} roughness={0.35} metalness={0.15} />
          </mesh>
          <mesh position={[0.4, 0.128, side * 0.044]}>
            <boxGeometry args={[0.44, 0.042, 0.006]} />
            <meshStandardMaterial color={V40_COLORS.amber} roughness={0.35} metalness={0.15} />
          </mesh>
        </group>
      ))}

      {/* 5. Penutup Ujung Karet Hitam Anti-Bentur (Kiri & Kanan) */}
      {[-1, 1].map((dir) => (
        <group key={`endcap-${dir}`} position={[dir * 1.155, 0.124, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.14, 0.252, 0.126]} />
            <meshStandardMaterial color="#111827" roughness={0.78} metalness={0.05} />
          </mesh>
          {/* Bantalan bumper karet bergerigi di ujung luar */}
          <mesh position={[dir * 0.068, 0, 0]} castShadow>
            <boxGeometry args={[0.028, 0.22, 0.112]} />
            <meshStandardMaterial color="#1F2937" roughness={0.85} />
          </mesh>
          {/* Aksen strip amber kecil pada tutup karet */}
          <mesh position={[dir * 0.01, 0, 0.065]}>
            <boxGeometry args={[0.06, 0.14, 0.006]} />
            <meshStandardMaterial color={V40_COLORS.amber} roughness={0.4} />
          </mesh>
          <mesh position={[dir * 0.01, 0, -0.065]}>
            <boxGeometry args={[0.06, 0.14, 0.006]} />
            <meshStandardMaterial color={V40_COLORS.amber} roughness={0.4} />
          </mesh>
        </group>
      ))}

      {/* 6. Tabung Vial #1: Horizontal Tengah (0° — mengecek kemiringan/datar) */}
      <VialTube
        position={[0, 0.155, 0]}
        rotation={[0, 0, 0]}
        length={0.26}
        radius={0.038}
        bubbleShift={bubbleOffset}
        glow={vialGlow}
      />

      {/* 7. Tabung Vial #2: Vertikal Kiri (90°) */}
      <VialTube
        position={[-0.75, 0.128, 0]}
        rotation={[0, 0, Math.PI / 2]}
        length={0.14}
        radius={0.028}
        bubbleShift={0.08}
        glow={vialGlow}
      />

      {/* 8. Tabung Vial #3: Diagonal Kanan (45°) */}
      <VialTube
        position={[0.75, 0.128, 0]}
        rotation={[0, 0, Math.PI / 4]}
        length={0.16}
        radius={0.028}
        bubbleShift={-0.12}
        glow={vialGlow}
      />

      {/* 9. Kilau Garis Laser Hijau Lurus di Sepanjang Permukaan (Scene 6) */}
      {laserProgress > 0.02 && (
        <group position={[0, -0.012, 0.055]}>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[2.4 + laserProgress * 3.8, 0.016, 0.018]} />
            <meshBasicMaterial color="#4ADE80" transparent opacity={0.9 * laserProgress} />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[2.4 + laserProgress * 3.8, 0.045, 0.045]} />
            <meshBasicMaterial color="#22C55E" transparent opacity={0.28 * laserProgress} />
          </mesh>
        </group>
      )}
    </group>
  );
};
