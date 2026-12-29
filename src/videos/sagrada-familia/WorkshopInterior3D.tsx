import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getOakWoodTexture,
  getParchmentSketchTexture,
  getWorkshopWallTexture,
  V72_COLORS,
} from './textures';

/**
 * Interior Lengkap Bengkel Kerja Arsitektur Abad ke-19 (Workshop Antoni Gaudí, Barcelona).
 * Dinding bata & plester tua hangat, rangka balok kayu oak di plafon, lantai papan kayu,
 * jendela tinggi bermullion dengan cahaya hangat, meja gambar arsitek + gulungan blueprint.
 * Ramah CPU runner (--gl=swangle).
 */
export const WorkshopInterior3D: React.FC<{ visible: boolean; dimMix?: number }> = ({
  visible,
  dimMix = 0,
}) => {
  const wallTex = useMemo(() => getWorkshopWallTexture(), []);
  const floorWoodTex = useMemo(() => getOakWoodTexture(5, 5, false), []);
  const darkOakTex = useMemo(() => getOakWoodTexture(2, 1, true), []);
  const sketchTex = useMemo(() => getParchmentSketchTexture(), []);

  if (!visible) return null;

  const wallColor = dimMix > 0.01 ? '#C7AE95' : '#EEDBC6';

  return (
    <group>
      {/* Lantai Papan Kayu Oak Hangat (y = 0) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 32]} />
        <meshStandardMaterial map={floorWoodTex} roughness={0.62} metalness={0.05} />
      </mesh>

      {/* Dinding Belakang Bata & Plester Tua */}
      <mesh position={[0, 7.6, -10.5]} receiveShadow>
        <boxGeometry args={[28, 15.8, 0.5]} />
        <meshStandardMaterial map={wallTex} color={wallColor} roughness={0.86} />
      </mesh>

      {/* Dinding Samping Kiri & Kanan */}
      <mesh position={[-12.2, 7.6, 1.5]} receiveShadow>
        <boxGeometry args={[0.5, 15.8, 26]} />
        <meshStandardMaterial map={wallTex} color={wallColor} roughness={0.86} />
      </mesh>
      <mesh position={[12.2, 7.6, 1.5]} receiveShadow>
        <boxGeometry args={[0.5, 15.8, 26]} />
        <meshStandardMaterial map={wallTex} color={wallColor} roughness={0.86} />
      </mesh>

      {/* List Plinth Kayu Gelap di Bawah Dinding (anti Z-fighting) */}
      <mesh position={[0, 0.42, -10.18]}>
        <boxGeometry args={[24.4, 0.84, 0.14]} />
        <meshStandardMaterial map={darkOakTex} roughness={0.65} />
      </mesh>

      {/* Plafon Papan & Balok Rangka Kayu (Rafters) untuk Gantungan Model Rantai */}
      <mesh position={[0, 14.8, 1.0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[26, 26]} />
        <meshStandardMaterial map={darkOakTex} color="#725037" roughness={0.78} side={THREE.DoubleSide} />
      </mesh>
      {[-8.0, -4.0, 0.0, 4.0, 8.0].map((bz) => (
        <mesh key={`beam-${bz}`} position={[0, 14.2, bz]} castShadow>
          <boxGeometry args={[25.0, 0.68, 0.52]} />
          <meshStandardMaterial map={darkOakTex} color="#5B3D28" roughness={0.72} />
        </mesh>
      ))}
      {[-6.8, 0, 6.8].map((bx) => (
        <mesh key={`purlin-${bx}`} position={[bx, 13.7, 0]}>
          <boxGeometry args={[0.38, 0.42, 22.0]} />
          <meshStandardMaterial map={darkOakTex} color="#4F3422" roughness={0.75} />
        </mesh>
      ))}

      {/* Jendela Tinggi Arsitektur Abad ke-19 di Dinding Kiri (Sumber Cahaya Hangat Alami) */}
      <group position={[-11.88, 7.2, -3.5]}>
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[4.4, 7.4]} />
          <meshBasicMaterial color="#FFF3D1" />
        </mesh>
        {/* Kusen & Mullion Kayu Gelap */}
        {[-2.2, 0, 2.2].map((oz) => (
          <mesh key={`mv-${oz}`} position={[0.06, 0, oz]}>
            <boxGeometry args={[0.16, 7.6, 0.18]} />
            <meshStandardMaterial color={V72_COLORS.oakDark} roughness={0.68} />
          </mesh>
        ))}
        {[-3.7, -1.2, 1.2, 3.7].map((oy) => (
          <mesh key={`mh-${oy}`} position={[0.06, oy, 0]}>
            <boxGeometry args={[0.16, 0.18, 4.6]} />
            <meshStandardMaterial color={V72_COLORS.oakDark} roughness={0.68} />
          </mesh>
        ))}
        {/* Berkas cahaya jendela lembut */}
        <mesh position={[4.2, -1.8, 0.5]} rotation={[0, 0, -0.45]}>
          <planeGeometry args={[9.4, 4.4]} />
          <meshBasicMaterial
            color="#FDE68A"
            transparent
            opacity={0.075}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Meja Gambar Arsitek Kayu di Sudut Kanan Belakang (Kaya Konteks Bengkel!) */}
      <group position={[6.8, 0, -6.2]} rotation={[0, -0.42, 0]}>
        {/* Kaki meja */}
        {[
          [-1.85, -0.95],
          [1.85, -0.95],
          [-1.85, 0.95],
          [1.85, 0.95],
        ].map(([lx, lz], i) => (
          <mesh key={`leg-${i}`} position={[lx, 1.15, lz]} castShadow receiveShadow>
            <boxGeometry args={[0.24, 2.3, 0.24]} />
            <meshStandardMaterial color={V72_COLORS.oakDark} roughness={0.68} />
          </mesh>
        ))}
        {/* Palang bawah meja */}
        <mesh position={[0, 0.52, 0]}>
          <boxGeometry args={[3.8, 0.16, 0.18]} />
          <meshStandardMaterial color={V72_COLORS.oakDark} roughness={0.68} />
        </mesh>
        {/* Papan meja gambar miring tipis */}
        <mesh position={[0, 2.38, 0]} rotation={[0.16, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.6, 0.18, 2.75]} />
          <meshStandardMaterial map={darkOakTex} color="#8D613D" roughness={0.58} />
        </mesh>
        {/* Lembar Sketsa Katenaria Parchment di Atas Meja (offset +0.11 anti Z-fighting) */}
        <mesh position={[-0.2, 2.49, 0.02]} rotation={[-Math.PI / 2 + 0.16, 0, 0.08]}>
          <planeGeometry args={[2.8, 1.9]} />
          <meshStandardMaterial map={sketchTex} roughness={0.88} />
        </mesh>
        {/* Gulungan Kertas Blueprint di Samping Sketsa */}
        <mesh position={[1.65, 2.58, -0.35]} rotation={[0, 0.15, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.12, 0.12, 1.5, 10]} />
          <meshStandardMaterial color={V72_COLORS.parchment} roughness={0.82} />
        </mesh>
        {/* Lampu Meja Kuningan Antik */}
        <group position={[-1.75, 2.52, -0.75]}>
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.26, 0.30, 0.16, 12]} />
            <meshStandardMaterial color={V72_COLORS.brassPivot} roughness={0.32} metalness={0.78} />
          </mesh>
          <mesh position={[0, 0.65, 0]}>
            <cylinderGeometry args={[0.04, 0.05, 1.15, 8]} />
            <meshStandardMaterial color={V72_COLORS.brassPivot} roughness={0.32} metalness={0.78} />
          </mesh>
          <mesh position={[0.22, 1.15, 0.12]} rotation={[0.2, 0, -0.45]}>
            <coneGeometry args={[0.32, 0.34, 12]} />
            <meshStandardMaterial color="#166534" roughness={0.38} metalness={0.2} />
          </mesh>
        </group>
      </group>

      {/* Rak Kayu Sketsa & Tabung Gulungan Arsitektur di Dinding Belakang */}
      <group position={[-5.8, 0, -9.4]}>
        <mesh position={[0, 2.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.4, 5.2, 0.9]} />
          <meshStandardMaterial color={V72_COLORS.oakDark} roughness={0.74} />
        </mesh>
        {[1.4, 2.6, 3.8].map((sy) => (
          <mesh key={`sh-${sy}`} position={[0, sy, 0.25]}>
            <boxGeometry args={[4.0, 0.12, 0.72]} />
            <meshStandardMaterial color={V72_COLORS.oakMid} roughness={0.68} />
          </mesh>
        ))}
        {/* Gulungan sketsa di rak */}
        {[-1.3, -0.6, 0.2, 0.9, 1.4].map((rx, idx) => (
          <mesh key={`roll-${idx}`} position={[rx, 1.85 + (idx % 2) * 1.2, 0.35]} rotation={[0.08, 0, 0.06]}>
            <cylinderGeometry args={[0.11, 0.11, 0.85, 8]} />
            <meshStandardMaterial color={idx % 2 === 0 ? V72_COLORS.parchment : '#D4C2A0'} roughness={0.85} />
          </mesh>
        ))}
      </group>

      {/* Poster / Sketsa Berbingkai Besar di Tengah Dinding Belakang */}
      <group position={[0, 7.2, -10.18]}>
        <mesh>
          <boxGeometry args={[5.8, 4.1, 0.12]} />
          <meshStandardMaterial color={V72_COLORS.oakDark} roughness={0.65} />
        </mesh>
        <mesh position={[0, 0, 0.08]}>
          <planeGeometry args={[5.2, 3.5]} />
          <meshStandardMaterial map={sketchTex} roughness={0.85} />
        </mesh>
      </group>
    </group>
  );
};
