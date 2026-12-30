import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getBlueprintGridTexture,
  getConcreteMatteTexture,
  getMallFloorTileTexture,
  getRebarTexture,
  V75_COLORS,
} from './textures';

/**
 * Scene 4A (Hero Fisika Punching Shear) & Scene 5 (Closing Blueprint Struktur Benar).
 * Benchmark ep68 — True Front-Open Cutaway presisi tinggi:
 * - Mode Kegagalan (isBlueprintMode = false):
 *   Pelat datar beton tanpa balok (flat slab) bertemu kepala kolom 60 cm tipis + 8 besi tulangan.
 *   Garis retakan kerucut geser 45° menyala merah -> beban menekan -> pelat jebol meluncur turun
 *   menembus ujung kolom persis seperti paku menembus kardus!
 * - Mode Blueprint Aman (isBlueprintMode = true):
 *   Struktur flat-slab yang BENAR dengan kolom 80 cm kokoh, Drop Panel / Column Capital melebar,
 *   16 batang besi tulangan, serta Shear Stud / Tulangan Geser hijau menyala + ikon centang 3D!
 */
export const PunchingShearHero3D: React.FC<{
  visible: boolean;
  /** 0..1: 45-degree punching shear cone glow */
  coneGlowT: number;
  /** 0..1: outer slab shears downward leaving column top protruding upward! */
  punchDropT: number;
  /** false = failure interior cutaway, true = closing blueprint safe design */
  isBlueprintMode: boolean;
  /** 0..1: blueprint reveal & checkmark scale */
  checkT: number;
  frame: number;
}> = ({ visible, coneGlowT, punchDropT, isBlueprintMode, checkT, frame }) => {
  const concreteTex = useMemo(() => getConcreteMatteTexture(2, 2), []);
  const tileTex = useMemo(() => getMallFloorTileTexture(5, 5), []);
  const rebarTex = useMemo(() => getRebarTexture(), []);
  const blueprintTex = useMemo(() => getBlueprintGridTexture(), []);

  if (!visible) return null;

  const pulse = 0.6 + Math.sin(frame * 0.34) * 0.4;
  // Gerakan jatuh pelat luar dengan kurva percepatan realistis
  const easeOutBounceLight = (t: number) => 1 - Math.pow(1 - t, 2.6);
  const slabDropY = isBlueprintMode ? 0 : easeOutBounceLight(punchDropT) * 2.55;

  // Geometri inti Hero:
  // Kolom bawah berakhir tepat di y = 5.0 (sehingga ujung kolom menyembul 2.55 unit di atas pelat yang jatuh!)
  const slabBaseY = 4.55;
  const slabThickness = 0.92;
  const colTopY = slabBaseY + slabThickness / 2; // 5.01
  const colRadius = isBlueprintMode ? 1.28 : 0.95; // 80 cm vs 60 cm

  // Partikel serpihan beton kecil saat geser pons jebol
  const debrisActive = !isBlueprintMode && punchDropT > 0.12 && punchDropT < 0.96;
  const debrisT = debrisActive ? (punchDropT - 0.12) / 0.84 : 0;
  const debrisSeeds: [number, number, number][] = [
    [-1.6, 0.2, 0.9],
    [1.55, 0.35, 0.85],
    [-2.1, -0.35, 0.6],
    [2.05, -0.25, 0.72],
    [-1.2, 0.55, 1.1],
    [1.25, 0.48, 1.05],
    [-1.85, -0.6, 0.8],
    [1.8, -0.5, 0.9],
  ];

  // Panah gaya vertikal
  const arrowYBob = Math.sin(frame * 0.22) * 0.14;

  return (
    <group>
      {/* ---------------- LATAR BELAKANG: INTERIOR MAL (4A) vs BLUEPRINT TEKNIK (5) ---------------- */}
      {isBlueprintMode ? (
        <group>
          {/* Latar Blueprint Biru Teknik Elegan Penuh */}
          <mesh position={[0, 5.2, -7.2]}>
            <planeGeometry args={[36, 48]} />
            <meshStandardMaterial map={blueprintTex} roughness={0.55} metalness={0.08} />
          </mesh>
          {/* Garis bingkai teknik di atas & bawah */}
          <mesh position={[0, 9.8, -7.0]}>
            <boxGeometry args={[18, 0.12, 0.08]} />
            <meshStandardMaterial color="#7DD3FC" emissive="#38BDF8" emissiveIntensity={0.65} />
          </mesh>
          <mesh position={[0, 0.8, -7.0]}>
            <boxGeometry args={[18, 0.12, 0.08]} />
            <meshStandardMaterial color="#7DD3FC" emissive="#38BDF8" emissiveIntensity={0.65} />
          </mesh>
        </group>
      ) : (
        <group>
          {/* Lantai Interior Mal Berubin */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
            <planeGeometry args={[36, 36]} />
            <meshStandardMaterial map={tileTex} roughness={0.68} />
          </mesh>
          {/* Dinding Interior Mal */}
          <mesh position={[0, 6.5, -10.5]} receiveShadow>
            <boxGeometry args={[34, 15, 0.5]} />
            <meshStandardMaterial map={concreteTex} color="#CCC6BC" roughness={0.86} />
          </mesh>
          {/* Kolom latar belakang untuk kedalaman arsitektural */}
          {[-7.2, 7.2].map((bx) => (
            <mesh key={`ps-bgc-${bx}`} position={[bx, 5.2, -6.4]} castShadow receiveShadow>
              <cylinderGeometry args={[0.72, 0.72, 10.4, 12]} />
              <meshStandardMaterial map={concreteTex} color="#A6A199" roughness={0.82} />
            </mesh>
          ))}
        </group>
      )}

      {/* ---------------- KOLOM BETON UTAMA (True Front-Open Cutaway!) ---------------- */}
      <group position={[0, 0, 0]}>
        {/* Setengah Silinder Belakang Kolom */}
        <mesh position={[0, colTopY / 2, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[colRadius, colRadius, colTopY, 20, 1, false, Math.PI * 0.5, Math.PI]} />
          <meshStandardMaterial
            map={concreteTex}
            color={isBlueprintMode ? '#93C5FD' : coneGlowT > 0.2 ? '#C9B1AE' : '#B8B4AC'}
            roughness={0.78}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Bidang potong dalam gelap agar batang rebar kontras tajam */}
        <mesh position={[0, colTopY / 2, -0.02]}>
          <boxGeometry args={[colRadius * 1.98, colTopY, 0.04]} />
          <meshStandardMaterial color={isBlueprintMode ? '#0F2E46' : '#323842'} roughness={0.88} />
        </mesh>
        {/* Garis tepi potongan terang kiri & kanan */}
        {([-1, 1] as const).map((side) => (
          <mesh key={`col-edge-${side}`} position={[side * (colRadius - 0.06), colTopY / 2, 0.025]}>
            <boxGeometry args={[0.12, colTopY, 0.05]} />
            <meshStandardMaterial
              color={isBlueprintMode ? '#BAE6FD' : V75_COLORS.concreteCutEdge}
              roughness={0.5}
            />
          </mesh>
        ))}

        {/* Puncak Kolom Menembul (Tampak persis seperti paku tumpul saat pelat jatuh!) */}
        {!isBlueprintMode && (
          <mesh position={[0, colTopY + 0.03, -0.02]}>
            <boxGeometry args={[colRadius * 1.98, 0.06, colRadius * 0.96]} />
            <meshStandardMaterial
              color={punchDropT > 0.1 ? '#FCA5A5' : '#D6D3CD'}
              emissive={V75_COLORS.dangerRed}
              emissiveIntensity={punchDropT > 0.08 ? 0.35 * pulse : 0}
            />
          </mesh>
        )}

        {/* Tulangan Besi Ulir Vertikal Kolom (8 sparse merah saat gagal vs 16 padat hijau saat benar!) */}
        {Array.from({ length: isBlueprintMode ? 12 : 6 }).map((_, i, arr) => {
          const bx = -colRadius + 0.22 + (i / (arr.length - 1)) * (colRadius * 2 - 0.44);
          return (
            <mesh key={`p-col-rebar-${i}`} position={[bx, colTopY / 2 + 0.18, 0.12]} castShadow>
              <cylinderGeometry args={[0.058, 0.058, colTopY + 0.36, 8]} />
              <meshStandardMaterial
                map={rebarTex}
                color={isBlueprintMode ? '#34D399' : punchDropT > 0.08 ? '#F87171' : '#94A3B8'}
                emissive={isBlueprintMode ? '#10B981' : V75_COLORS.dangerRed}
                emissiveIntensity={isBlueprintMode ? 0.35 : coneGlowT * 0.35}
                roughness={0.34}
                metalness={0.78}
              />
            </mesh>
          );
        })}
        {/* Sengkang Kolom */}
        {[1.1, 2.2, 3.3, 4.4].map((sy) => (
          <mesh key={`p-tie-${sy}`} position={[0, sy, 0.12]}>
            <boxGeometry args={[colRadius * 2 - 0.24, 0.06, 0.06]} />
            <meshStandardMaterial
              color={isBlueprintMode ? '#10B981' : '#94A3B8'}
              roughness={0.38}
              metalness={0.72}
            />
          </mesh>
        ))}

        {/* DROP PANEL / COLUMN CAPITAL (HANYA PADA DESAIN AMAN SCENE 5!) */}
        {isBlueprintMode && (
          <group position={[0, slabBaseY - slabThickness / 2 - 0.42, 0]}>
            {/* Penebalan drop panel melebar di belakang bidang potong */}
            <mesh position={[0, 0, -0.78]} castShadow receiveShadow>
              <boxGeometry args={[5.4, 0.84, 1.56]} />
              <meshStandardMaterial
                color="#0EA5E9"
                emissive="#0284C7"
                emissiveIntensity={0.22}
                roughness={0.55}
              />
            </mesh>
            {/* Bingkai potong depan hijau neon menandai Drop Panel */}
            <mesh position={[0, 0, 0.03]}>
              <boxGeometry args={[5.44, 0.84, 0.06]} />
              <meshStandardMaterial color="#10B981" transparent opacity={0.32} />
            </mesh>
            <mesh position={[0, -0.42, 0.06]}>
              <boxGeometry args={[5.44, 0.1, 0.06]} />
              <meshStandardMaterial color="#6EE7B7" emissive="#10B981" emissiveIntensity={0.55} />
            </mesh>
          </group>
        )}
      </group>

      {/* ---------------- PELAT DATAR BETON (JATUH SAAT PUNCHING SHEAR!) ---------------- */}
      <group position={[0, slabBaseY - slabDropY, 0]}>
        {/* Sayap Kiri & Kanan Pelat Datar (Terpisah dari inti kepala kolom oleh bidang geser 45°!) */}
        {([-1, 1] as const).map((side) => (
          <group key={`slab-wing-${side}`}>
            {/* Badan Pelat Beton Belakang (True Front-Open Cutaway) */}
            <mesh position={[side * 3.15, 0, -0.92]} castShadow receiveShadow>
              <boxGeometry args={[4.2, slabThickness, 1.84]} />
              <meshStandardMaterial
                map={concreteTex}
                color={isBlueprintMode ? '#BAE6FD' : '#B8B4AC'}
                roughness={0.8}
              />
            </mesh>
            {/* Bidang Dalam Gelap Potongan Pelat */}
            <mesh position={[side * 3.15, 0, 0.01]}>
              <boxGeometry args={[4.16, slabThickness - 0.04, 0.04]} />
              <meshStandardMaterial color={isBlueprintMode ? '#0F334D' : '#323842'} roughness={0.86} />
            </mesh>
            {/* Tepi Putih Potongan Atas & Bawah */}
            <mesh position={[side * 3.15, slabThickness / 2 - 0.04, 0.04]}>
              <boxGeometry args={[4.2, 0.09, 0.06]} />
              <meshStandardMaterial color={isBlueprintMode ? '#E0F2FE' : V75_COLORS.concreteCutEdge} />
            </mesh>
            <mesh position={[side * 3.15, -slabThickness / 2 + 0.04, 0.04]}>
              <boxGeometry args={[4.2, 0.09, 0.06]} />
              <meshStandardMaterial color={isBlueprintMode ? '#E0F2FE' : V75_COLORS.concreteCutEdge} />
            </mesh>

            {/* Tulangan Besi Pelat Atas & Bawah (Ribbed Rebar Mat) */}
            <mesh position={[side * 3.15, 0.24, 0.14]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.055, 0.055, 4.1, 8]} />
              <meshStandardMaterial
                map={rebarTex}
                color={isBlueprintMode ? '#34D399' : '#CBD5E1'}
                roughness={0.34}
                metalness={0.78}
              />
            </mesh>
            <mesh position={[side * 3.15, -0.24, 0.14]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.055, 0.055, 4.1, 8]} />
              <meshStandardMaterial
                map={rebarTex}
                color={isBlueprintMode ? '#34D399' : '#CBD5E1'}
                roughness={0.34}
                metalness={0.78}
              />
            </mesh>

            {/* Shear Stud Rails / Tulangan Geser Vertikal Hijau (HANYA PADA DESAIN AMAN SCENE 5!) */}
            {isBlueprintMode &&
              [1.75, 2.35, 2.95, 3.55].map((sx) => (
                <group key={`stud-${side}-${sx}`} position={[side * sx, 0, 0.18]}>
                  <mesh>
                    <cylinderGeometry args={[0.052, 0.052, 0.78, 8]} />
                    <meshStandardMaterial
                      color="#10B981"
                      emissive="#10B981"
                      emissiveIntensity={0.65}
                      metalness={0.55}
                    />
                  </mesh>
                  <mesh position={[0, 0.36, 0]}>
                    <cylinderGeometry args={[0.11, 0.11, 0.06, 10]} />
                    <meshStandardMaterial color="#6EE7B7" emissive="#10B981" emissiveIntensity={0.6} />
                  </mesh>
                  <mesh position={[0, -0.36, 0]}>
                    <cylinderGeometry args={[0.11, 0.11, 0.06, 10]} />
                    <meshStandardMaterial color="#6EE7B7" emissive="#10B981" emissiveIntensity={0.6} />
                  </mesh>
                </group>
              ))}
          </group>
        ))}

        {/* Jembatan Tengah Pelat (hanya tertutup sebelum punching shear terjadi!) */}
        {(isBlueprintMode || punchDropT < 0.05) && (
          <mesh position={[0, 0, -0.92]} castShadow receiveShadow>
            <boxGeometry args={[2.18, slabThickness, 1.84]} />
            <meshStandardMaterial
              map={concreteTex}
              color={isBlueprintMode ? '#BAE6FD' : '#B8B4AC'}
              roughness={0.8}
            />
          </mesh>
        )}

        {/* GARIS RETAKAN KERUCUT GESER 45° MENYALA MERAH (PUNCHING SHEAR CONE!) */}
        {!isBlueprintMode && coneGlowT > 0.02 && (
          <group>
            {([-1, 1] as const).map((side) => (
              <mesh
                key={`shear-line-${side}`}
                position={[side * 1.18, 0, 0.12]}
                rotation={[0, 0, side * Math.PI * 0.25]}
              >
                <boxGeometry args={[0.15, 1.38, 0.14]} />
                <meshStandardMaterial
                  color={V75_COLORS.dangerRed}
                  emissive={V75_COLORS.dangerRed}
                  emissiveIntensity={0.9 * coneGlowT * pulse}
                  transparent
                  opacity={Math.min(1, coneGlowT * 1.2)}
                />
              </mesh>
            ))}
          </group>
        )}

        {/* Beban Ekstrem di Atas Pelat Saat Gagal: Panah Merah Ganda Turun */}
        {!isBlueprintMode && (
          <group>
            {[-3.1, 3.1].map((ax) => (
              <group key={`p-arr-${ax}`} position={[ax, 1.7 + arrowYBob, 0.28]} rotation={[0, 0, Math.PI]}>
                <mesh position={[0, 0.52, 0]}>
                  <cylinderGeometry args={[0.14, 0.14, 1.05, 8]} />
                  <meshStandardMaterial
                    color={V75_COLORS.dangerRed}
                    emissive={V75_COLORS.dangerRed}
                    emissiveIntensity={0.78}
                  />
                </mesh>
                <mesh position={[0, 1.22, 0]}>
                  <coneGeometry args={[0.36, 0.72, 8]} />
                  <meshStandardMaterial
                    color={V75_COLORS.dangerRed}
                    emissive={V75_COLORS.dangerRed}
                    emissiveIntensity={0.88}
                  />
                </mesh>
              </group>
            ))}
          </group>
        )}
      </group>

      {/* Partikel Serpihan Beton Ringan Saat Pelat Jebol */}
      {debrisActive && (
        <group position={[0, slabBaseY - 0.15, 0]}>
          {debrisSeeds.map(([dx, dy, dz], idx) => (
            <mesh
              key={`deb-${idx}`}
              position={[dx * (0.65 + debrisT * 0.8), dy - debrisT * debrisT * 2.8, dz + debrisT * 0.6]}
              rotation={[frame * 0.18 + idx, frame * 0.12, idx]}
              scale={Math.max(0.02, (1 - debrisT) * 0.28)}
            >
              <octahedronGeometry args={[0.85, 0]} />
              <meshStandardMaterial color="#9CA3AF" roughness={0.9} />
            </mesh>
          ))}
        </group>
      )}

      {/* ---------------- SIMBOL CENTANG HIJAU 3D (CLOSING BLUEPRINT SCENE 5) ---------------- */}
      {isBlueprintMode && checkT > 0.05 && (
        <group position={[0, 6.75, 0.6]} scale={0.7 + checkT * 0.3}>
          <mesh>
            <torusGeometry args={[1.15, 0.12, 12, 32]} />
            <meshStandardMaterial
              color={V75_COLORS.safeGreen}
              emissive={V75_COLORS.safeGreen}
              emissiveIntensity={0.62}
              transparent
              opacity={checkT}
            />
          </mesh>
          <mesh position={[-0.27, -0.14, 0.02]} rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.24, 0.68, 0.15]} />
            <meshStandardMaterial
              color="#ECFDF5"
              emissive={V75_COLORS.safeGreen}
              emissiveIntensity={0.5}
              transparent
              opacity={checkT}
            />
          </mesh>
          <mesh position={[0.26, 0.11, 0.02]} rotation={[0, 0, -Math.PI / 4]}>
            <boxGeometry args={[0.24, 1.15, 0.15]} />
            <meshStandardMaterial
              color="#ECFDF5"
              emissive={V75_COLORS.safeGreen}
              emissiveIntensity={0.5}
              transparent
              opacity={checkT}
            />
          </mesh>
        </group>
      )}
    </group>
  );
};
