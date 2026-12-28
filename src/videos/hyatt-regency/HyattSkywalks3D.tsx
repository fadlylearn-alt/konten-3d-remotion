import React, { useMemo } from 'react';
import * as THREE from 'three';
import { getSteelPlateTexture, getThreadedRodTexture, V68_COLORS } from './textures';

/**
 * Dua Jembatan Langit Hyatt Regency + Hero True Front-Open Cutaway Box Beam
 * Visualisasi eksak:
 * - Desain Asli (1 batang baja menerus di x=0, beban 1x L4 + 1x L2 hijau)
 * - Revisi Lapangan (2 batang terpisah x=-0.82 & x=+0.82, beban L2 pindah ke L4 -> 2x / 200% merah)
 * - Simulasi Mekanis Pull-Through (pelat bawah balok kotak L4 melengkung terbuka ke atas & jebol)
 * - Closing Blueprint (kembali bersih + centang hijau aturan emas)
 */

export const BEAM_Y4 = 11.12; // Center Y Lantai 4 box beam (bottom outer 10.60, top outer 11.64)
export const BEAM_Y2 = 4.72;  // Center Y Lantai 2 box beam (bottom outer 4.20, top outer 5.24)
export const BEAM_Z = 1.75;   // Front hanger plane facing camera (+Z)
export const BEAM_HEIGHT = 1.04;
export const BEAM_DEPTH = 0.90;
export const BEAM_WIDTH = 5.4;
export const FLANGE_T = 0.11;
export const ROD_RADIUS = 0.11;
export const ROOF_ANCHOR_Y = 18.0;

const ROD_SPLIT_X = 0.82; // Offset horizontal saat 1 batang diganti jadi 2 batang terpisah

const HexNut: React.FC<{
  position: [number, number, number];
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
  scale?: number;
}> = ({ position, color, emissive = '#000000', emissiveIntensity = 0, scale = 1 }) => (
  <group position={position} scale={scale}>
    {/* Ring Washer Baja */}
    <mesh position={[0, 0.15, 0]} castShadow>
      <cylinderGeometry args={[0.36, 0.36, 0.08, 16]} />
      <meshStandardMaterial color={V68_COLORS.washerSteel} roughness={0.28} metalness={0.78} />
    </mesh>
    {/* Mur Hex */}
    <mesh position={[0, -0.02, 0]} castShadow>
      <cylinderGeometry args={[0.26, 0.26, 0.26, 6]} />
      <meshStandardMaterial
        color={color}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
        roughness={0.32}
        metalness={0.68}
      />
    </mesh>
  </group>
);

const TopTransferNut: React.FC<{
  position: [number, number, number];
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
  opacity?: number;
}> = ({ position, color, emissive = '#000000', emissiveIntensity = 0, opacity = 1 }) => (
  <group position={position}>
    {/* Ring Washer di ATAS pelat atas balok L4 */}
    <mesh position={[0, -0.15, 0]} castShadow>
      <cylinderGeometry args={[0.36, 0.36, 0.08, 16]} />
      <meshStandardMaterial
        color={V68_COLORS.washerSteel}
        roughness={0.28}
        metalness={0.78}
        transparent={opacity < 0.99}
        opacity={opacity}
      />
    </mesh>
    {/* Mur Hex di atas ring */}
    <mesh position={[0, 0.02, 0]} castShadow>
      <cylinderGeometry args={[0.26, 0.26, 0.26, 6]} />
      <meshStandardMaterial
        color={color}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
        roughness={0.32}
        metalness={0.68}
        transparent={opacity < 0.99}
        opacity={opacity}
      />
    </mesh>
  </group>
);

const ForceArrow: React.FC<{
  position: [number, number, number];
  direction: 'down' | 'up' | 'left' | 'right';
  length: number;
  color: string;
  opacity: number;
  pulseOffset?: number;
  frame: number;
  scale?: number;
}> = ({ position, direction, length, color, opacity, pulseOffset = 0, frame, scale = 1 }) => {
  if (opacity <= 0.02) return null;
  const bob = Math.sin(frame * 0.22 + pulseOffset) * 0.14;
  let rotZ = 0;
  let dx = 0;
  let dy = 0;
  if (direction === 'down') {
    rotZ = Math.PI;
    dy = -Math.abs(bob);
  } else if (direction === 'up') {
    rotZ = 0;
    dy = Math.abs(bob);
  } else if (direction === 'left') {
    rotZ = Math.PI / 2;
    dx = -Math.abs(bob);
  } else {
    rotZ = -Math.PI / 2;
    dx = Math.abs(bob);
  }

  return (
    <group position={[position[0] + dx, position[1] + dy, position[2]]} rotation={[0, 0, rotZ]} scale={scale}>
      <mesh position={[0, length * 0.42, 0]}>
        <cylinderGeometry args={[0.085, 0.085, length * 0.84, 8]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.65}
          transparent
          opacity={opacity}
          roughness={0.3}
        />
      </mesh>
      <mesh position={[0, length * 0.92, 0]}>
        <coneGeometry args={[0.24, 0.48, 8]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.75}
          transparent
          opacity={opacity}
          roughness={0.3}
        />
      </mesh>
    </group>
  );
};

/**
 * Balok Kotak Baja (2 Kanal C dilas) dengan True Front-Open Cutaway & Deformasi Pull-Through.
 * Pelat bawah dibagi menjadi segmen terpisah agar bibir lubang baut kiri (x = -0.82)
 * bisa benar-benar melengkung terbuka ke ATAS saat gagal!
 */
const HeroBoxBeamCutaway: React.FC<{
  yCenter: number;
  cutawayMix: number;
  stressMix: number;
  bendAngle: number;
  isUpper: boolean;
  frame: number;
  showBoltCutHoleOffset: number;
}> = ({ yCenter, cutawayMix, stressMix, bendAngle, isUpper, frame, showBoltCutHoleOffset }) => {
  const steelTex = useMemo(() => getSteelPlateTexture(), []);
  const pulseStress = stressMix * (0.6 + Math.sin(frame * 0.34) * 0.4);

  const outerColor = useMemo(() => new THREE.Color(), []);
  outerColor.set(V68_COLORS.boxBeamOuter).lerp(new THREE.Color('#7F1D1D'), stressMix * 0.52);

  const lipColor = useMemo(() => new THREE.Color(), []);
  lipColor.set('#64748B').lerp(new THREE.Color(V68_COLORS.dangerRed), stressMix * 0.85);

  const halfW = BEAM_WIDTH / 2;
  const halfH = BEAM_HEIGHT / 2;
  const halfD = BEAM_DEPTH / 2;

  // Posisi lubang mur atas di pelat bawah Lantai 4 saat revisi (x = -0.82)
  const holeX = isUpper ? -showBoltCutHoleOffset : showBoltCutHoleOffset;
  const frontOpacity = 1 - cutawayMix;
  const frontSlideZ = cutawayMix * 0.72;

  return (
    <group position={[0, yCenter, BEAM_Z]}>
      {/* Pelat Dinding Belakang Dalam (Gelap kontras tinggi agar batang & mur sangat tajam!) */}
      <mesh position={[0, 0, -halfD + 0.06]} castShadow receiveShadow>
        <boxGeometry args={[BEAM_WIDTH, BEAM_HEIGHT, 0.12]} />
        <meshStandardMaterial color={V68_COLORS.boxBeamInner} roughness={0.62} metalness={0.55} />
      </mesh>

      {/* Pelat Atas (Top Flange) */}
      <mesh position={[0, halfH - FLANGE_T / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[BEAM_WIDTH, FLANGE_T, BEAM_DEPTH]} />
        <meshStandardMaterial map={steelTex} color={outerColor} roughness={0.42} metalness={0.68} />
      </mesh>

      {/* Pengaku Ujung Kiri & Kanan */}
      <mesh position={[-halfW + 0.08, 0, 0]} castShadow>
        <boxGeometry args={[0.16, BEAM_HEIGHT, BEAM_DEPTH]} />
        <meshStandardMaterial color={outerColor} roughness={0.44} metalness={0.65} />
      </mesh>
      <mesh position={[halfW - 0.08, 0, 0]} castShadow>
        <boxGeometry args={[0.16, BEAM_HEIGHT, BEAM_DEPTH]} />
        <meshStandardMaterial color={outerColor} roughness={0.44} metalness={0.65} />
      </mesh>

      {/* Pelat Bawah (Bottom Flange) — DIBELAH di sekitar lubang mur atas agar bisa melengkung ke ATAS! */}
      {isUpper ? (
        <group position={[0, -halfH + FLANGE_T / 2, 0]}>
          {/* Segmen kiri jauh */}
          <mesh position={[(-halfW + (holeX - 0.96)) / 2, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[Math.max(0.2, halfW + (holeX - 0.96)), FLANGE_T, BEAM_DEPTH]} />
            <meshStandardMaterial map={steelTex} color={outerColor} roughness={0.42} metalness={0.68} />
          </mesh>
          {/* Bibir kiri lubang baut (engsel di x = holeX - 0.96, melengkung ke ATAS saat fail!) */}
          <group position={[holeX - 0.96, 0, 0]} rotation={[0, 0, bendAngle]}>
            <mesh position={[0.42, 0, 0]} castShadow>
              <boxGeometry args={[0.84, FLANGE_T, BEAM_DEPTH - 0.02]} />
              <meshStandardMaterial
                color={lipColor}
                emissive={V68_COLORS.dangerRed}
                emissiveIntensity={pulseStress * 0.45}
                roughness={0.38}
                metalness={0.72}
              />
            </mesh>
          </group>
          {/* Bibir kanan lubang baut (engsel di x = holeX + 0.96, melengkung ke ATAS saat fail!) */}
          <group position={[holeX + 0.96, 0, 0]} rotation={[0, 0, -bendAngle]}>
            <mesh position={[-0.42, 0, 0]} castShadow>
              <boxGeometry args={[0.84, FLANGE_T, BEAM_DEPTH - 0.02]} />
              <meshStandardMaterial
                color={lipColor}
                emissive={V68_COLORS.dangerRed}
                emissiveIntensity={pulseStress * 0.45}
                roughness={0.38}
                metalness={0.72}
              />
            </mesh>
          </group>
          {/* Segmen kanan jauh */}
          <mesh position={[(halfW + (holeX + 0.96)) / 2, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[Math.max(0.2, halfW - (holeX + 0.96)), FLANGE_T, BEAM_DEPTH]} />
            <meshStandardMaterial map={steelTex} color={outerColor} roughness={0.42} metalness={0.68} />
          </mesh>
        </group>
      ) : (
        <mesh position={[0, -halfH + FLANGE_T / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[BEAM_WIDTH, FLANGE_T, BEAM_DEPTH]} />
          <meshStandardMaterial map={steelTex} color={outerColor} roughness={0.42} metalness={0.68} />
        </mesh>
      )}

      {/* Garis Las / Potongan Terang pada Tepi Cutaway (Zero Z-fighting z = halfD + 0.02) */}
      {cutawayMix > 0.05 && (
        <group position={[0, 0, halfD + 0.015]}>
          <mesh position={[0, halfH - FLANGE_T / 2, 0]}>
            <boxGeometry args={[BEAM_WIDTH, FLANGE_T + 0.02, 0.03]} />
            <meshStandardMaterial
              color={V68_COLORS.boxBeamCutEdge}
              transparent
              opacity={cutawayMix * 0.95}
              roughness={0.35}
            />
          </mesh>
          <mesh position={[-halfW + 0.08, 0, 0]}>
            <boxGeometry args={[0.16, BEAM_HEIGHT, 0.03]} />
            <meshStandardMaterial
              color={V68_COLORS.boxBeamCutEdge}
              transparent
              opacity={cutawayMix * 0.95}
              roughness={0.35}
            />
          </mesh>
          <mesh position={[halfW - 0.08, 0, 0]}>
            <boxGeometry args={[0.16, BEAM_HEIGHT, 0.03]} />
            <meshStandardMaterial
              color={V68_COLORS.boxBeamCutEdge}
              transparent
              opacity={cutawayMix * 0.95}
              roughness={0.35}
            />
          </mesh>
        </group>
      )}

      {/* Garis Las Tengah Kanal C (Indikator Sambungan Dua Kanal C) */}
      {cutawayMix > 0.1 && (
        <mesh position={[0, -halfH + FLANGE_T + 0.03, -halfD + 0.14]}>
          <boxGeometry args={[BEAM_WIDTH - 0.4, 0.05, 0.04]} />
          <meshStandardMaterial
            color={stressMix > 0.3 ? '#FCA5A5' : '#94A3B8'}
            emissive={V68_COLORS.dangerRed}
            emissiveIntensity={pulseStress * 0.4}
            transparent
            opacity={cutawayMix}
          />
        </mesh>
      )}

      {/* Penutup Depan (Hilang & Meluncur Keluar Saat True Front-Open Cutaway) */}
      {frontOpacity > 0.02 && (
        <mesh position={[0, 0, halfD - 0.05 + frontSlideZ]} castShadow receiveShadow>
          <boxGeometry args={[BEAM_WIDTH, BEAM_HEIGHT, 0.11]} />
          <meshStandardMaterial
            map={steelTex}
            color={outerColor}
            transparent={frontOpacity < 0.99}
            opacity={frontOpacity}
            roughness={0.40}
            metalness={0.70}
          />
        </mesh>
      )}
    </group>
  );
};

/** Komponen Satu Bentang Jembatan Langit (Deck + Railing Kaca + Balok Samping) */
const SkywalkDeckAssembly: React.FC<{
  yBeamCenter: number;
  cutawayMix: number;
  isUpper: boolean;
  failDrop?: number;
  failTilt?: number;
  children?: React.ReactNode;
}> = ({ yBeamCenter, cutawayMix, isUpper, failDrop = 0, failTilt = 0, children }) => {
  // Bagian tengah depan (x = -2.7 .. +2.7) dibuka saat cutaway agar balok kotak terlihat utuh!
  const deckHalfLen = 10.6;
  const sideWingLen = deckHalfLen - BEAM_WIDTH / 2 - 0.06; // ~7.84
  const wingCenterOffset = BEAM_WIDTH / 2 + sideWingLen / 2 + 0.06;

  return (
    <group position={[0, -failDrop, 0]} rotation={[0, 0, failTilt]}>
      {/* Balok Sayap Kiri & Kanan Depan (Menerus dari balok hero cutaway) */}
      {([-1, 1] as const).map((side) => (
        <group key={`wing-${side}`}>
          {/* Fascia baja depan sayap */}
          <mesh position={[side * wingCenterOffset, yBeamCenter, BEAM_Z]} castShadow receiveShadow>
            <boxGeometry args={[sideWingLen, BEAM_HEIGHT - 0.04, 0.42]} />
            <meshStandardMaterial color={V68_COLORS.boxBeamOuter} roughness={0.44} metalness={0.65} />
          </mesh>
          {/* Trim perunggu arsitektural */}
          <mesh position={[side * wingCenterOffset, yBeamCenter + BEAM_HEIGHT * 0.42, BEAM_Z + 0.23]}>
            <boxGeometry args={[sideWingLen, 0.14, 0.06]} />
            <meshStandardMaterial color={V68_COLORS.bronzeTrim} roughness={0.36} metalness={0.58} />
          </mesh>
        </group>
      ))}

      {/* Pelat Lantai Jembatan Langit (Utama di belakang balok kotak depan agar cutaway tak tertutup!) */}
      <mesh position={[0, yBeamCenter + 0.28, -0.22]} castShadow receiveShadow>
        <boxGeometry args={[deckHalfLen * 2, 0.42, 3.05]} />
        <meshStandardMaterial color={V68_COLORS.travertineDark} roughness={0.65} />
      </mesh>
      {/* Karpet / Permukaan Jalan Jembatan (y + 0.50, anti Z-fighting) */}
      <mesh position={[0, yBeamCenter + 0.51, -0.22]} receiveShadow>
        <boxGeometry args={[deckHalfLen * 2 - 0.2, 0.05, 2.75]} />
        <meshStandardMaterial color={V68_COLORS.carpetDeck} roughness={0.86} />
      </mesh>

      {/* Balok Baja Sisi Belakang */}
      <mesh position={[0, yBeamCenter, -BEAM_Z]} castShadow>
        <boxGeometry args={[deckHalfLen * 2, BEAM_HEIGHT - 0.04, 0.42]} />
        <meshStandardMaterial color={V68_COLORS.boxBeamOuter} roughness={0.44} metalness={0.65} />
      </mesh>

      {/* Railing Kaca Depan (Sayap kiri/kanan + tengah memudar saat cutaway!) */}
      {([-1, 1] as const).map((side) => (
        <group key={`rail-f-${side}`}>
          <mesh position={[side * wingCenterOffset, yBeamCenter + 1.04, BEAM_Z - 0.12]}>
            <boxGeometry args={[sideWingLen, 1.04, 0.06]} />
            <meshStandardMaterial
              color={V68_COLORS.glassRail}
              transparent
              opacity={0.38}
              roughness={0.14}
              metalness={0.22}
            />
          </mesh>
          <mesh position={[side * wingCenterOffset, yBeamCenter + 1.58, BEAM_Z - 0.12]}>
            <boxGeometry args={[sideWingLen, 0.09, 0.14]} />
            <meshStandardMaterial color={V68_COLORS.bronzeDark} roughness={0.4} metalness={0.65} />
          </mesh>
        </group>
      ))}
      {1 - cutawayMix > 0.05 && (
        <group>
          <mesh position={[0, yBeamCenter + 1.04, BEAM_Z - 0.12]}>
            <boxGeometry args={[BEAM_WIDTH + 0.12, 1.04, 0.06]} />
            <meshStandardMaterial
              color={V68_COLORS.glassRail}
              transparent
              opacity={(1 - cutawayMix) * 0.38}
              roughness={0.14}
            />
          </mesh>
          <mesh position={[0, yBeamCenter + 1.58, BEAM_Z - 0.12]}>
            <boxGeometry args={[BEAM_WIDTH + 0.12, 0.09, 0.14]} />
            <meshStandardMaterial
              color={V68_COLORS.bronzeDark}
              transparent
              opacity={1 - cutawayMix}
              roughness={0.4}
              metalness={0.65}
            />
          </mesh>
        </group>
      )}

      {/* Railing Kaca Belakang */}
      <mesh position={[0, yBeamCenter + 1.04, -BEAM_Z + 0.12]}>
        <boxGeometry args={[deckHalfLen * 2, 1.04, 0.06]} />
        <meshStandardMaterial
          color={V68_COLORS.glassRail}
          transparent
          opacity={0.34}
          roughness={0.14}
        />
      </mesh>
      <mesh position={[0, yBeamCenter + 1.58, -BEAM_Z + 0.12]}>
        <boxGeometry args={[deckHalfLen * 2, 0.09, 0.14]} />
        <meshStandardMaterial color={V68_COLORS.bronzeDark} roughness={0.4} metalness={0.65} />
      </mesh>

      {/* Tiang Vertikal Railing */}
      {[-9.8, -6.4, -3.0, 3.0, 6.4, 9.8].map((px) => (
        <mesh key={`post-f-${isUpper ? '4' : '2'}-${px}`} position={[px, yBeamCenter + 1.05, BEAM_Z - 0.12]}>
          <boxGeometry args={[0.1, 1.12, 0.1]} />
          <meshStandardMaterial color={V68_COLORS.bronzeDark} roughness={0.4} metalness={0.62} />
        </mesh>
      ))}

      {children}
    </group>
  );
};

export const HyattSkywalks3D: React.FC<{
  frame: number;
  cutawayMix: number;
  revisiMix: number;
  safeArrowMix: number;
  dangerArrowMix: number;
  failT: number;
  closingMix: number;
}> = ({ frame, cutawayMix, revisiMix, safeArrowMix, dangerArrowMix, failT, closingMix }) => {
  const rodTex = useMemo(() => getThreadedRodTexture(), []);

  // Transisi posisi batang atas & bawah saat revisi 1 -> 2 batang terpisah
  const upperRodX = -ROD_SPLIT_X * revisiMix;
  const lowerRodX = ROD_SPLIT_X * revisiMix;

  // Parameter deformasi pull-through mekanis (Scene 4)
  // Pelat bawah melengkung duluan (0 -> 0.55), lalu jembatan meluncur turun melewati mur (0.32 -> 1.0)!
  const bendPhase = Math.min(1, failT / 0.58);
  const dropPhase = Math.max(0, (failT - 0.28) / 0.72);
  const easeOutQuad = (v: number) => 1 - (1 - v) * (1 - v);
  const bendAngle = bendPhase * 0.98; // rad melengkung ke atas (celah 0.98 > diameter ring 0.72!)
  const failDrop = easeOutQuad(dropPhase) * 2.85;
  const failTilt = easeOutQuad(dropPhase) * -0.095;

  // Stress merah menyala saat revisi aktif & makin kuat saat mendekati jebol
  const stressMix = Math.max(dangerArrowMix * 0.72, failT > 0.01 ? 0.95 : 0);
  const dangerPulse = 0.55 + Math.sin(frame * 0.35) * 0.45;

  // Warna mur atas (L4) dan mur bawah (L2)
  const nut4Color = useMemo(() => new THREE.Color(), []);
  nut4Color
    .set(V68_COLORS.nutSteel)
    .lerp(new THREE.Color(V68_COLORS.safeGreen), safeArrowMix * (1 - revisiMix))
    .lerp(new THREE.Color(V68_COLORS.dangerRed), stressMix);
  const nut2Color = useMemo(() => new THREE.Color(), []);
  nut2Color.set(V68_COLORS.nutSteel).lerp(new THREE.Color(V68_COLORS.safeGreen), safeArrowMix);

  // Segmen balok kiri/kanan pada lubang mur atas
  const upperRodBottomY = revisiMix > 0.02 ? 10.02 : 3.68;
  const upperRodLen = ROOF_ANCHOR_Y - upperRodBottomY;
  const upperRodCenterY = (ROOF_ANCHOR_Y + upperRodBottomY) / 2;

  // Batang bawah (hanya muncul jelas saat revisiMix > 0.02, mengikuti jatuhnya L4!)
  const lowerRodTopY = BEAM_Y4 + BEAM_HEIGHT / 2 + 0.40;
  const lowerRodBottomY = BEAM_Y2 - BEAM_HEIGHT / 2 - 0.50;
  const lowerRodLen = lowerRodTopY - lowerRodBottomY;
  const lowerRodCenterY = (lowerRodTopY + lowerRodBottomY) / 2;

  // Batang penggantung pendamping kiri/kanan/belakang (skala arsitektur atrium penuh)
  const sideHangerX = [-8.4, 8.4];

  // Partikel percikan logam ringan saat pelat jebol (tanpa shader berat)
  const sparkActive = failT > 0.25 && failT < 0.85;
  const sparkT = sparkActive ? (failT - 0.25) / 0.6 : 0;
  const sparkOffsets: [number, number, number][] = [
    [-0.95, 0.35, 0.42],
    [-0.42, 0.52, 0.36],
    [-1.18, -0.18, 0.48],
    [-0.36, -0.25, 0.44],
    [-0.78, 0.65, 0.52],
    [-1.08, 0.12, 0.38],
  ];

  // Garis dimensi/ikon centang hijau besar di Scene 5 (Closing Blueprint)
  const checkScale = closingMix > 0.05 ? 0.8 + closingMix * 0.2 : 0;

  return (
    <group>
      {/* ---------------- BATANG PENGGANTUNG PENDAMPING (Kiri, Kanan, & Sisi Belakang) ---------------- */}
      {sideHangerX.map((hx) => (
        <React.Fragment key={`side-rod-${hx}`}>
          {/* Sisi depan kiri/kanan */}
          <mesh position={[hx, (ROOF_ANCHOR_Y + (BEAM_Y2 - failDrop - 0.6)) / 2, BEAM_Z]}>
            <cylinderGeometry args={[0.075, 0.075, ROOF_ANCHOR_Y - (BEAM_Y2 - failDrop - 0.6), 8]} />
            <meshStandardMaterial color={V68_COLORS.rodSteel} roughness={0.32} metalness={0.78} />
          </mesh>
          {/* Sisi belakang kiri/kanan */}
          <mesh position={[hx, (ROOF_ANCHOR_Y + (BEAM_Y2 - failDrop - 0.6)) / 2, -BEAM_Z]}>
            <cylinderGeometry args={[0.075, 0.075, ROOF_ANCHOR_Y - (BEAM_Y2 - failDrop - 0.6), 8]} />
            <meshStandardMaterial color={V68_COLORS.rodSteel} roughness={0.32} metalness={0.78} />
          </mesh>
        </React.Fragment>
      ))}
      {/* Batang tengah sisi belakang */}
      <mesh position={[0, (ROOF_ANCHOR_Y + (BEAM_Y2 - failDrop - 0.6)) / 2, -BEAM_Z]}>
        <cylinderGeometry args={[0.075, 0.075, ROOF_ANCHOR_Y - (BEAM_Y2 - failDrop - 0.6), 8]} />
        <meshStandardMaterial color={V68_COLORS.rodSteel} roughness={0.32} metalness={0.78} />
      </mesh>

      {/* ---------------- BATANG HERO ATAS (TERTAMBAT KE RANGKA ATAP!) ---------------- */}
      <mesh position={[upperRodX, upperRodCenterY, BEAM_Z]} castShadow>
        <cylinderGeometry args={[ROD_RADIUS, ROD_RADIUS, upperRodLen, 14]} />
        <meshStandardMaterial
          map={rodTex}
          color={stressMix > 0.35 ? '#FCA5A5' : V68_COLORS.rodHighlight}
          emissive={V68_COLORS.dangerRed}
          emissiveIntensity={stressMix * 0.22 * dangerPulse}
          roughness={0.28}
          metalness={0.76}
        />
      </mesh>

      {/* Mur #4 + Washer Penahan di Bawah Balok L4 (TETAP TERTAMBAT PADA BATANG ATAS SAAT PULL-THROUGH!) */}
      <HexNut
        position={[upperRodX, BEAM_Y4 - BEAM_HEIGHT / 2 - 0.19, BEAM_Z]}
        color={nut4Color.getStyle()}
        emissive={stressMix > 0.1 ? V68_COLORS.dangerRed : V68_COLORS.safeGreen}
        emissiveIntensity={stressMix > 0.1 ? 0.68 * dangerPulse : safeArrowMix * 0.45}
        scale={1.0 + stressMix * 0.12 * dangerPulse}
      />

      {/* Pelat Jangkar Atas (Atap y = 18.0) */}
      <mesh position={[upperRodX, ROOF_ANCHOR_Y - 0.08, BEAM_Z]}>
        <boxGeometry args={[0.85, 0.16, 0.85]} />
        <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.7} />
      </mesh>

      {/* ---------------- JEMBATAN LANGIT LANTAI 4 (TURUN SAAT PULL-THROUGH!) ---------------- */}
      <SkywalkDeckAssembly
        yBeamCenter={BEAM_Y4}
        cutawayMix={cutawayMix}
        isUpper
        failDrop={failDrop}
        failTilt={failTilt}
      >
        <HeroBoxBeamCutaway
          yCenter={BEAM_Y4}
          cutawayMix={cutawayMix}
          stressMix={stressMix}
          bendAngle={bendAngle}
          isUpper
          frame={frame}
          showBoltCutHoleOffset={revisiMix * ROD_SPLIT_X}
        />

        {/* Batang Bawah (Revisi 2 Batang Terpisah: menggantung L2 langsung ke atas balok L4!) */}
        {revisiMix > 0.02 && (
          <group>
            <mesh position={[lowerRodX, lowerRodCenterY, BEAM_Z]} castShadow>
              <cylinderGeometry args={[ROD_RADIUS, ROD_RADIUS, lowerRodLen, 14]} />
              <meshStandardMaterial
                map={rodTex}
                color={V68_COLORS.rodHighlight}
                transparent={revisiMix < 0.99}
                opacity={revisiMix}
                roughness={0.28}
                metalness={0.76}
              />
            </mesh>
            {/* Mur & Washer Transfer Baru di ATAS Balok Kotak L4 (x = +0.82) */}
            <TopTransferNut
              position={[lowerRodX, BEAM_Y4 + BEAM_HEIGHT / 2 + 0.19, BEAM_Z]}
              color={stressMix > 0.1 ? '#F59E0B' : V68_COLORS.nutSteel}
              emissive={V68_COLORS.warnAmber}
              emissiveIntensity={stressMix * 0.4}
              opacity={revisiMix}
            />
          </group>
        )}

        {/* Percikan Logam Ringan Saat Pelat Bawah Melengkung & Jebol */}
        {sparkActive && (
          <group position={[-ROD_SPLIT_X, BEAM_Y4 - BEAM_HEIGHT / 2, BEAM_Z + 0.25]}>
            {sparkOffsets.map(([ox, oy, oz], idx) => (
              <mesh
                key={`spark-${idx}`}
                position={[ox * (0.4 + sparkT * 1.4), oy * (0.3 + sparkT * 1.5), oz + sparkT * 0.6]}
                rotation={[frame * 0.2 + idx, frame * 0.15, idx]}
                scale={Math.max(0.01, (1 - sparkT) * 0.22)}
              >
                <octahedronGeometry args={[0.7, 0]} />
                <meshStandardMaterial
                  color="#FDE047"
                  emissive="#EF4444"
                  emissiveIntensity={1.0}
                />
              </mesh>
            ))}
          </group>
        )}
      </SkywalkDeckAssembly>

      {/* ---------------- JEMBATAN LANGIT LANTAI 2 (TURUN BERSAMA L4!) ---------------- */}
      <SkywalkDeckAssembly
        yBeamCenter={BEAM_Y2}
        cutawayMix={cutawayMix}
        isUpper={false}
        failDrop={failDrop}
        failTilt={failTilt * 0.8}
      >
        <HeroBoxBeamCutaway
          yCenter={BEAM_Y2}
          cutawayMix={cutawayMix}
          stressMix={0}
          bendAngle={0}
          isUpper={false}
          frame={frame}
          showBoltCutHoleOffset={revisiMix * ROD_SPLIT_X}
        />

        {/* Mur #2 + Washer di Bawah Balok L2 (selalu mengikuti lowerRodX!) */}
        <HexNut
          position={[lowerRodX, BEAM_Y2 - BEAM_HEIGHT / 2 - 0.19, BEAM_Z]}
          color={nut2Color.getStyle()}
          emissive={V68_COLORS.safeGreen}
          emissiveIntensity={safeArrowMix * 0.45}
        />
      </SkywalkDeckAssembly>

      {/* ---------------- PANAH GAYA HIJAU — DESAIN ASLI (1x L4 + 1x L2 TERPISAH) ---------------- */}
      {safeArrowMix > 0.02 && (
        <group>
          {/* Panah 1x di Mur Lantai 4 */}
          <ForceArrow
            position={[-0.95, BEAM_Y4 - 0.35, BEAM_Z + 0.72]}
            direction="down"
            length={1.35}
            color={V68_COLORS.safeGreen}
            opacity={safeArrowMix}
            frame={frame}
            pulseOffset={0}
          />
          {/* Panah 1x di Mur Lantai 2 */}
          <ForceArrow
            position={[-0.95, BEAM_Y2 - 0.35, BEAM_Z + 0.72]}
            direction="down"
            length={1.35}
            color={V68_COLORS.safeGreen}
            opacity={safeArrowMix}
            frame={frame}
            pulseOffset={1.2}
          />
        </group>
      )}

      {/* ---------------- PANAH GAYA MERAH — REVISI 2 BATANG (BEBAN 2x / 200%!) ---------------- */}
      {dangerArrowMix > 0.02 && failT < 0.45 && (
        <group>
          {/* Beban L2 mengalir NAIK sepanjang batang bawah (+0.82) menuju balok L4 */}
          <ForceArrow
            position={[lowerRodX + 0.52, BEAM_Y2 + 1.8, BEAM_Z + 0.72]}
            direction="up"
            length={1.65}
            color={V68_COLORS.dangerRed}
            opacity={dangerArrowMix * (1 - failT * 1.8)}
            frame={frame}
            pulseOffset={0.4}
          />
          <ForceArrow
            position={[lowerRodX + 0.52, BEAM_Y2 + 4.4, BEAM_Z + 0.72]}
            direction="up"
            length={1.55}
            color={V68_COLORS.dangerRed}
            opacity={dangerArrowMix * (1 - failT * 1.8)}
            frame={frame}
            pulseOffset={1.1}
          />
          {/* Beban berpindah menyamping kiri melintasi balok L4 */}
          <ForceArrow
            position={[0.45, BEAM_Y4 + 0.28, BEAM_Z + 0.78]}
            direction="left"
            length={1.25}
            color={V68_COLORS.dangerRed}
            opacity={dangerArrowMix * (1 - failT * 1.8)}
            frame={frame}
            pulseOffset={1.8}
          />
          {/* Panah Ganda Menumpuk di Mur Atas L4 (-0.82) = 200%! */}
          <ForceArrow
            position={[upperRodX - 0.52, BEAM_Y4 - 0.35, BEAM_Z + 0.78]}
            direction="down"
            length={1.85}
            color={V68_COLORS.dangerRed}
            opacity={dangerArrowMix * (1 - failT * 1.8)}
            frame={frame}
            pulseOffset={0}
            scale={1.15}
          />
          <ForceArrow
            position={[upperRodX + 0.42, BEAM_Y4 - 0.35, BEAM_Z + 0.78]}
            direction="down"
            length={1.85}
            color={V68_COLORS.dangerRed}
            opacity={dangerArrowMix * (1 - failT * 1.8)}
            frame={frame}
            pulseOffset={0.6}
            scale={1.15}
          />
        </group>
      )}

      {/* ---------------- SIMBOL CENTANG HIJAU 3D ELEGAN (CLOSING SCENE 5) ---------------- */}
      {closingMix > 0.05 && (
        <group position={[0, 8.2, BEAM_Z + 1.4]} scale={checkScale}>
          {/* Ring Luar Hijau */}
          <mesh>
            <torusGeometry args={[1.55, 0.14, 12, 32]} />
            <meshStandardMaterial
              color={V68_COLORS.safeGreen}
              emissive={V68_COLORS.safeGreen}
              emissiveIntensity={0.55}
              transparent
              opacity={closingMix}
              roughness={0.28}
            />
          </mesh>
          {/* Kaki Pendek Centang */}
          <mesh position={[-0.36, -0.18, 0.02]} rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.30, 0.92, 0.18]} />
            <meshStandardMaterial
              color="#ECFDF5"
              emissive={V68_COLORS.safeGreen}
              emissiveIntensity={0.45}
              transparent
              opacity={closingMix}
            />
          </mesh>
          {/* Kaki Panjang Centang */}
          <mesh position={[0.36, 0.14, 0.02]} rotation={[0, 0, -Math.PI / 4]}>
            <boxGeometry args={[0.30, 1.56, 0.18]} />
            <meshStandardMaterial
              color="#ECFDF5"
              emissive={V68_COLORS.safeGreen}
              emissiveIntensity={0.45}
              transparent
              opacity={closingMix}
            />
          </mesh>
        </group>
      )}
    </group>
  );
};
