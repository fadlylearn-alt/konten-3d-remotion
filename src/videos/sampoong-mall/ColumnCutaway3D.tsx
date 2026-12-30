import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getConcreteMatteTexture,
  getMallFloorTileTexture,
  getRebarTexture,
  V75_COLORS,
} from './textures';

/**
 * Scene 2B — True Front-Open Cutaway Kolom Beton Utama (Benchmark ep68).
 * Menampilkan penyusutan diameter kolom secara visual:
 *   80 CM (16 batang tulangan besi ulir vertikal, hijau aman)
 *   -> 60 CM (8 batang tulangan besi ulir vertikal, merah bahaya!)
 * Berada di dalam interior lantai beton berubin dengan kolom latar & pencahayaan natural.
 */
export const ColumnCutaway3D: React.FC<{
  visible: boolean;
  /** 0 = 80 cm, 1 = 60 cm */
  shrinkT: number;
  /** 0 = 16 rebar bars, 1 = 8 rebar bars (half removed!) */
  rebarCutT: number;
  frame: number;
}> = ({ visible, shrinkT, rebarCutT, frame }) => {
  const concreteTex = useMemo(() => getConcreteMatteTexture(2, 2), []);
  const tileTex = useMemo(() => getMallFloorTileTexture(5, 5), []);
  const rebarTex = useMemo(() => getRebarTexture(), []);
  const colColor = useMemo(() => new THREE.Color(), []);

  if (!visible) return null;

  const colHeight = 6.2;
  const radiusOrig = 1.68; // 80 cm skala hero visual
  const radiusCut = 1.26;  // 60 cm (75% dari 80 cm!)
  const radius = radiusOrig + (radiusCut - radiusOrig) * shrinkT;
  const rebarRingR = radius - 0.24;

  // Warna selimut beton berubah dari abu natural -> peringatan oranye/merah
  colColor
    .set('#B8B4AC')
    .lerp(new THREE.Color('#FCA5A5'), shrinkT * 0.25 + rebarCutT * 0.25);

  const pulseDanger = 0.55 + Math.sin(frame * 0.34) * 0.45;
  const rebarCount = 16;

  // Garis sengkang horizontal (ties/stirrups) di dalam penampang terbuka
  const stirrupYs = [0.8, 1.85, 2.9, 3.95, 5.0];

  return (
    <group>
      {/* Interior Lantai Beton Berubin (Penuh sampai horizon dinding interior) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[36, 36]} />
        <meshStandardMaterial map={tileTex} roughness={0.68} />
      </mesh>
      {/* Langit-langit Pelat Datar Tanpa Balok di Atas */}
      <mesh position={[0, colHeight + 0.36, 0]} receiveShadow castShadow>
        <boxGeometry args={[34, 0.72, 34]} />
        <meshStandardMaterial map={concreteTex} color="#AEAAA2" roughness={0.85} />
      </mesh>
      {/* Dinding Interior Mal Belakang & Samping */}
      <mesh position={[0, colHeight / 2, -13]} receiveShadow>
        <boxGeometry args={[36, colHeight + 1, 0.5]} />
        <meshStandardMaterial map={concreteTex} color="#D4CFC7" roughness={0.84} />
      </mesh>
      <mesh position={[-14, colHeight / 2, 0]} receiveShadow>
        <boxGeometry args={[0.5, colHeight + 1, 36]} />
        <meshStandardMaterial map={concreteTex} color="#C8C2B8" roughness={0.84} />
      </mesh>
      <mesh position={[14, colHeight / 2, 0]} receiveShadow>
        <boxGeometry args={[0.5, colHeight + 1, 36]} />
        <meshStandardMaterial map={concreteTex} color="#C8C2B8" roughness={0.84} />
      </mesh>

      {/* Kolom-kolom Latar Belakang untuk Kedalaman Arsitektural */}
      {[-7.2, 7.2].map((bx) => (
        <mesh key={`bgc-${bx}`} position={[bx, colHeight / 2, -7.2]} castShadow receiveShadow>
          <cylinderGeometry args={[0.78, 0.78, colHeight, 14]} />
          <meshStandardMaterial map={concreteTex} color="#A6A199" roughness={0.82} />
        </mesh>
      ))}

      {/* ================= HERO COLUMN — TRUE FRONT-OPEN CUTAWAY ================= */}
      <group position={[0, 0, 0]}>
        {/* Setengah Silinder Belakang Kolom (Terbuka Penuh Menghadap Kamera +Z!) */}
        <mesh position={[0, colHeight / 2, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[radius, radius, colHeight, 24, 1, false, Math.PI * 0.5, Math.PI]} />
          <meshStandardMaterial map={concreteTex} color={colColor} roughness={0.78} side={THREE.DoubleSide} />
        </mesh>

        {/* Bidang Potong Penampang Dalam Gelap (Kontras tinggi agar besi ulir tajam terbaca!) */}
        <mesh position={[0, colHeight / 2, -0.02]}>
          <boxGeometry args={[radius * 1.98, colHeight, 0.04]} />
          <meshStandardMaterial color="#3A3F47" roughness={0.88} />
        </mesh>
        {/* Garis Tepi Potongan Beton Terang Kiri & Kanan (Zero Z-fighting z = +0.02) */}
        {([-1, 1] as const).map((side) => (
          <mesh key={`edge-${side}`} position={[side * (radius - 0.07), colHeight / 2, 0.02]}>
            <boxGeometry args={[0.14, colHeight, 0.06]} />
            <meshStandardMaterial color={V75_COLORS.concreteCutEdge} roughness={0.5} />
          </mesh>
        ))}

        {/* Cincin Ghost Transparan Diameter Asli 80 CM Saat Menyusut -> 60 CM */}
        {shrinkT > 0.04 && (
          <mesh position={[0, colHeight / 2, 0]}>
            <cylinderGeometry args={[radiusOrig, radiusOrig, colHeight - 0.06, 24, 1, true, Math.PI * 0.5, Math.PI]} />
            <meshStandardMaterial
              color={V75_COLORS.dangerRed}
              transparent
              opacity={shrinkT * 0.24}
              roughness={0.4}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}

        {/* 16 BATANG TULANGAN BESI ULIR VERTIKAL (8 ganjil menghilang/terpangkas saat rebarCutT -> 1!) */}
        {Array.from({ length: rebarCount }).map((_, i) => {
          // Hanya tampilkan setengah depan-penampang (-PI..0) agar jelas di cutaway depan
          // Gunakan distribusi simetris rapi di dalam rongga kolom
          const ang = -Math.PI + (i / (rebarCount - 1)) * Math.PI;
          const bx = Math.cos(ang) * rebarRingR;
          const bz = Math.max(-0.08, Math.sin(ang) * 0.14 + 0.14);
          const isRemoved = i % 2 === 1;
          const op = isRemoved ? Math.max(0, 1 - rebarCutT) : 1;
          const yLift = isRemoved ? rebarCutT * 1.85 : 0;

          if (op <= 0.02) return null;
          return (
            <mesh
              key={`rebar-${i}`}
              position={[bx, colHeight / 2 + yLift, bz]}
              castShadow
            >
              <cylinderGeometry args={[0.072, 0.072, colHeight - 0.15, 8]} />
              <meshStandardMaterial
                map={rebarTex}
                color={
                  isRemoved
                    ? V75_COLORS.dangerRed
                    : rebarCutT > 0.35
                    ? '#F87171'
                    : '#CBD5E1'
                }
                emissive={rebarCutT > 0.2 ? V75_COLORS.dangerRed : '#000000'}
                emissiveIntensity={
                  isRemoved ? rebarCutT * 0.75 : rebarCutT * 0.25 * pulseDanger
                }
                transparent={op < 0.99}
                opacity={op}
                roughness={0.34}
                metalness={0.78}
              />
            </mesh>
          );
        })}

        {/* Sengkang Horizontal (Stirrup Ties) */}
        {stirrupYs.map((sy) => (
          <mesh key={`tie-${sy}`} position={[0, sy, 0.14]}>
            <boxGeometry args={[rebarRingR * 2 + 0.18, 0.08, 0.08]} />
            <meshStandardMaterial
              color={rebarCutT > 0.35 ? '#F59E0B' : '#94A3B8'}
              roughness={0.38}
              metalness={0.74}
            />
          </mesh>
        ))}

        {/* Garis Caliper / Dimensi Lebar Kolom Kiri–Kanan di Bagian Tengah */}
        <group position={[0, 3.1, 0.56]}>
          {/* Batang ukur horizontal */}
          <mesh>
            <boxGeometry args={[radius * 2, 0.07, 0.06]} />
            <meshStandardMaterial
              color={shrinkT > 0.25 ? V75_COLORS.dangerRed : V75_COLORS.safeGreen}
              emissive={shrinkT > 0.25 ? V75_COLORS.dangerRed : V75_COLORS.safeGreen}
              emissiveIntensity={0.65}
            />
          </mesh>
          {/* Ujung pembatas kiri & kanan */}
          {([-1, 1] as const).map((side) => (
            <mesh key={`cap-${side}`} position={[side * radius, 0, 0]}>
              <boxGeometry args={[0.09, 0.58, 0.08]} />
              <meshStandardMaterial
                color={shrinkT > 0.25 ? V75_COLORS.dangerRed : V75_COLORS.safeGreen}
                emissive={shrinkT > 0.25 ? V75_COLORS.dangerRed : V75_COLORS.safeGreen}
                emissiveIntensity={0.65}
              />
            </mesh>
          ))}
        </group>

        {/* Pijakan Base Kolom */}
        <mesh position={[0, 0.16, 0]} receiveShadow>
          <boxGeometry args={[radiusOrig * 2.5, 0.32, radiusOrig * 2.1]} />
          <meshStandardMaterial map={concreteTex} color="#8E8B84" roughness={0.86} />
        </mesh>
      </group>
    </group>
  );
};
