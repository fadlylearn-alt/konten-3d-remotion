import React, { useMemo } from 'react';
import * as THREE from 'three';
import { getFormworkConcreteTexture, getSoilStrataTexture, V69_COLORS } from './textures';

/**
 * Scene 3 (HERO SCENE) — Fisika 59 Pilar × 500 Ton: Beban Atas vs Gaya Apung Air Tanah (UPLIFT).
 * - Penampang terbuka tangki beton KOSONG di dalam lapisan tanah jenuh air tanah biru.
 * - Tahap 1 (Uplift): Panah gaya biru/merah besar menekan ke ATAS tepat dari bawah pelat lantai tangki,
 *   membuat tangki kosong nyaris terangkat mengambang seperti perahu!
 * - Tahap 2 (Penyeimbang 59 Pilar × 500 Ton): Pilar beton menyala kokoh dengan panah hijau menekan
 *   ke BAWAH tepat di sepanjang sumbu pilar + beban tanah atas, mengunci struktur stabil sempurna!
 */

const ForceArrow3D: React.FC<{
  position: [number, number, number];
  direction: 'up' | 'down';
  length: number;
  color: string;
  opacity: number;
  frame: number;
  pulseOffset?: number;
  shaftRadius?: number;
}> = ({ position, direction, length, color, opacity, frame, pulseOffset = 0, shaftRadius = 0.22 }) => {
  if (opacity <= 0.02) return null;
  const bob = Math.sin(frame * 0.24 + pulseOffset) * 0.22;
  const rotZ = direction === 'up' ? 0 : Math.PI;
  const dy = direction === 'up' ? bob : -bob;

  return (
    <group position={[position[0], position[1] + dy, position[2]]} rotation={[0, 0, rotZ]}>
      <mesh position={[0, length * 0.36, 0]}>
        <cylinderGeometry args={[shaftRadius, shaftRadius, length * 0.72, 10]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.68}
          transparent
          opacity={opacity}
          roughness={0.28}
        />
      </mesh>
      <mesh position={[0, length * 0.85, 0]}>
        <coneGeometry args={[shaftRadius * 2.3, length * 0.36, 10]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.82}
          transparent
          opacity={opacity}
          roughness={0.26}
        />
      </mesh>
    </group>
  );
};

export const GCansUpliftPhysics3D: React.FC<{
  frame: number;
  upliftMix: number;
  ballastMix: number;
}> = ({ frame, upliftMix, ballastMix }) => {
  const concreteTex = useMemo(() => getFormworkConcreteTexture(1, 2), []);
  const wallTex = useMemo(() => getFormworkConcreteTexture(4, 2), []);
  const strataTex = useMemo(() => getSoilStrataTexture(4, 1), []);

  // Gerak mengambang/terangkat tangki kosong sebelum dikunci bobot pilar 500 ton
  const unstableFactor = Math.max(0, upliftMix * (1 - ballastMix));
  const tankHeaveY = unstableFactor * (0.72 + Math.sin(frame * 0.22) * 0.14);
  const tankTiltZ = unstableFactor * Math.sin(frame * 0.17) * 0.028;

  // Warna aksen pilar & pelat lantai
  const pillarColor = useMemo(() => new THREE.Color(), []);
  pillarColor
    .set('#9BA3AD')
    .lerp(new THREE.Color('#6EE7B7'), ballastMix * 0.55);

  const floorSlabColor = useMemo(() => new THREE.Color(), []);
  floorSlabColor
    .set('#7A828C')
    .lerp(new THREE.Color('#38BDF8'), unstableFactor * 0.38)
    .lerp(new THREE.Color('#EF4444'), unstableFactor * 0.25)
    .lerp(new THREE.Color('#10B981'), ballastMix * 0.32);

  const heroPillarX = [-6.2, -3.1, 0.0, 3.1, 6.2];
  const arrowX = [-6.2, -3.1, 0.0, 3.1, 6.2];

  // Garis gelombang air tanah di bawah & sekitar tangki
  const gwLines = useMemo(() => [-5.8, -4.6, -3.4, -2.2], []);

  return (
    <group>
      {/* Latar Dinding Tanah & Batuan Cutaway Penuh (bukan kotak kecil mengambang!) */}
      <mesh position={[0, 1.0, -7.2]} receiveShadow>
        <boxGeometry args={[62, 26, 2.0]} />
        <meshStandardMaterial map={strataTex} roughness={0.94} />
      </mesh>
      {/* Lapisan Tanah Atas Penutup di Atas Tangki (Overburden Soil) */}
      <mesh position={[0, 9.6, -3.2]} receiveShadow>
        <boxGeometry args={[62, 5.2, 7.6]} />
        <meshStandardMaterial map={strataTex} color="#8D6E52" roughness={0.95} />
      </mesh>
      {/* Permukaan kota tipis di atas tanah (pita aspal & gedung siluet jauh) */}
      <mesh position={[0, 12.25, -3.2]}>
        <boxGeometry args={[62, 0.25, 7.6]} />
        <meshStandardMaterial color="#374151" roughness={0.88} />
      </mesh>
      {[-12, -6, 0, 6, 12].map((bx, i) => (
        <mesh key={`surf-b-${i}`} position={[bx, 13.6 + (i % 2) * 1.1, -5.2]}>
          <boxGeometry args={[3.8, 2.6 + (i % 2) * 2.2, 2.2]} />
          <meshStandardMaterial color="#526071" roughness={0.76} />
        </mesh>
      ))}

      {/* Blok Tanah Kiri & Kanan Menjepit Tangki */}
      <mesh position={[-20.4, -1.2, -3.2]} receiveShadow>
        <boxGeometry args={[21.5, 16.5, 7.6]} />
        <meshStandardMaterial map={strataTex} roughness={0.94} />
      </mesh>
      <mesh position={[20.4, -1.2, -3.2]} receiveShadow>
        <boxGeometry args={[21.5, 16.5, 7.6]} />
        <meshStandardMaterial map={strataTex} roughness={0.94} />
      </mesh>

      {/* Lapisan Akuifer Air Tanah Jenuh Biru di Bawah & Samping Tangki */}
      <mesh position={[0, -5.4, -2.8]}>
        <boxGeometry args={[62, 8.6, 8.2]} />
        <meshStandardMaterial
          color={V69_COLORS.groundwaterBlue}
          emissive="#0C4A6E"
          emissiveIntensity={0.42 + unstableFactor * 0.35}
          transparent
          opacity={0.78}
          roughness={0.25}
        />
      </mesh>
      {/* Garis arus hidrostatis air tanah */}
      {gwLines.map((gy, idx) => (
        <mesh
          key={`gw-${idx}`}
          position={[Math.sin(frame * 0.08 + idx) * 0.9, gy, 1.34]}
        >
          <boxGeometry args={[28, 0.11, 0.04]} />
          <meshBasicMaterial
            color={unstableFactor > 0.2 ? '#7DD3FC' : '#38BDF8'}
            transparent
            opacity={0.45 + Math.sin(frame * 0.15 + idx) * 0.18}
          />
        </mesh>
      ))}

      {/* ==================== TANGKI BETON KOSONG (TRUE FRONT-OPEN CUTAWAY) ==================== */}
      <group position={[0, tankHeaveY, -1.6]} rotation={[0, 0, tankTiltZ]}>
        {/* Dinding Belakang Tangki */}
        <mesh position={[0, 2.2, -3.2]} receiveShadow>
          <boxGeometry args={[17.8, 9.2, 0.7]} />
          <meshStandardMaterial map={wallTex} color="#58616B" roughness={0.86} />
        </mesh>
        {/* Dinding Samping Kiri & Kanan */}
        <mesh position={[-8.8, 2.2, -0.3]} castShadow receiveShadow>
          <boxGeometry args={[0.95, 10.2, 6.4]} />
          <meshStandardMaterial map={concreteTex} color="#7A828C" roughness={0.82} />
        </mesh>
        <mesh position={[8.8, 2.2, -0.3]} castShadow receiveShadow>
          <boxGeometry args={[0.95, 10.2, 6.4]} />
          <meshStandardMaterial map={concreteTex} color="#7A828C" roughness={0.82} />
        </mesh>

        {/* Pelat Lantai Bawah Masif (Tebal 1.25 — Menjadi Bidang Tekan Gaya Apung!) */}
        <mesh position={[0, -2.35, -0.3]} castShadow receiveShadow>
          <boxGeometry args={[18.5, 1.25, 6.6]} />
          <meshStandardMaterial
            map={concreteTex}
            color={floorSlabColor}
            emissive={unstableFactor > 0.15 ? '#EF4444' : ballastMix > 0.2 ? '#059669' : '#000000'}
            emissiveIntensity={unstableFactor * 0.28 + ballastMix * 0.18}
            roughness={0.76}
          />
        </mesh>
        {/* Bibir Potongan Terang Pelat Lantai (Zero Z-fighting: front face 3.00, rim 3.01..3.07) */}
        <mesh position={[0, -2.35, 3.04]}>
          <boxGeometry args={[18.5, 1.22, 0.06]} />
          <meshStandardMaterial
            color={unstableFactor > 0.2 ? '#FCA5A5' : V69_COLORS.concreteCutEdge}
            roughness={0.48}
          />
        </mesh>

        {/* Pelat Atap Beton Masif */}
        <mesh position={[0, 6.75, -0.3]} castShadow receiveShadow>
          <boxGeometry args={[18.5, 1.1, 6.6]} />
          <meshStandardMaterial map={concreteTex} color="#808892" roughness={0.8} />
        </mesh>
        <mesh position={[0, 6.75, 3.04]}>
          <boxGeometry args={[18.5, 1.08, 0.06]} />
          <meshStandardMaterial color={V69_COLORS.concreteCutEdge} roughness={0.48} />
        </mesh>

        {/* Barisan Pilar Belakang (memberi kedalaman jumlah 59 pilar!) */}
        {heroPillarX.map((px) => (
          <mesh key={`back-pil-${px}`} position={[px, 2.2, -1.75]} receiveShadow>
            <boxGeometry args={[1.05, 8.1, 1.25]} />
            <meshStandardMaterial map={concreteTex} color="#68727D" roughness={0.84} />
          </mesh>
        ))}

        {/* Barisan Hero Pilar Depan (500 TON per pilar — menyala hijau saat ballastMix aktif!) */}
        {heroPillarX.map((px, idx) => (
          <group key={`hero-pil-${idx}`} position={[px, 2.2, 0.85]}>
            {/* Plinth bawah */}
            <mesh position={[0, -3.72, 0]}>
              <boxGeometry args={[1.48, 0.48, 1.55]} />
              <meshStandardMaterial color="#475569" roughness={0.76} />
            </mesh>
            {/* Shaft beton utama */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[1.18, 7.8, 1.25]} />
              <meshStandardMaterial
                map={concreteTex}
                color={pillarColor}
                emissive={V69_COLORS.safeGreen}
                emissiveIntensity={ballastMix * 0.24}
                roughness={0.74}
              />
            </mesh>
            {/* Kapital atas */}
            <mesh position={[0, 3.72, 0]}>
              <boxGeometry args={[1.55, 0.5, 1.55]} />
              <meshStandardMaterial color="#475569" roughness={0.76} />
            </mesh>
          </group>
        ))}

        {/* Indikator Celah Angkat Merah Tipis di Bawah Tangki Saat Uplift Melawan */}
        {unstableFactor > 0.15 && (
          <mesh position={[0, -3.12, 2.9]}>
            <boxGeometry args={[18.2, 0.18, 0.15]} />
            <meshStandardMaterial
              color="#EF4444"
              emissive="#EF4444"
              emissiveIntensity={0.85}
              transparent
              opacity={unstableFactor * 0.85}
            />
          </mesh>
        )}

        {/* ==================== PANAH GAYA HIJAU — BEBAN 59 PILAR × 500 TON (KE BAWAH) ==================== */}
        {ballastMix > 0.04 &&
          arrowX.map((ax, i) => (
            <React.Fragment key={`dn-arr-${i}`}>
              {/* Sepanjang sumbu pilar turun menekan pelat lantai */}
              <ForceArrow3D
                position={[ax, 5.2, 2.38]}
                direction="down"
                length={5.0}
                color={V69_COLORS.safeGreen}
                opacity={ballastMix}
                frame={frame}
                pulseOffset={i * 0.5}
                shaftRadius={0.21}
              />
              {/* Beban tanah di atas atap beton */}
              <ForceArrow3D
                position={[ax, 10.6, 2.2]}
                direction="down"
                length={2.6}
                color="#A7F3D0"
                opacity={ballastMix * 0.88}
                frame={frame}
                pulseOffset={i * 0.5 + 1.0}
                shaftRadius={0.16}
              />
            </React.Fragment>
          ))}
      </group>

      {/* ==================== PANAH GAYA UPLIFT — AIR TANAH MENDORONG KE ATAS ==================== */}
      {upliftMix > 0.04 &&
        arrowX.map((ax, i) => (
          <ForceArrow3D
            key={`up-arr-${i}`}
            position={[ax, -6.2, 2.05]}
            direction="up"
            length={3.45}
            color={ballastMix > 0.45 ? V69_COLORS.upliftCyan : i % 2 === 0 ? V69_COLORS.dangerRed : V69_COLORS.upliftCyan}
            opacity={upliftMix * (ballastMix > 0.45 ? 0.82 : 1.0)}
            frame={frame}
            pulseOffset={i * 0.6}
            shaftRadius={0.24}
          />
        ))}
    </group>
  );
};
