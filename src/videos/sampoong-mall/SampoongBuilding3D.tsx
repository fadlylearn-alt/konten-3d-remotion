import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getChillerSteelTexture,
  getConcreteMatteTexture,
  getMallFloorTileTexture,
  getSampoongFacadeTexture,
  V75_COLORS,
} from './textures';

/**
 * Gedung Mal Sampoong 5 Lantai (Eksterior Arsitektural + Struktur Pelat Datar Tanpa Balok).
 * Mendukung:
 * - Hook: Eksterior panel beton merah muda pucat + X-ray semi-transparan menampakkan rangka 5 lantai
 * - Pelanggaran 1: 4 lantai perkantoran (hijau) -> Lantai 5 + beton pemanas super berat (oranye/kuning) turun menindih
 * - Scene 4B: Diagram teknis keruntuhan berantai terkontrol (pancake collapse lantai 5 -> 1)
 */
const FLOOR_H = 3.4;
const SLAB_T = 0.38;
const BLDG_W = 24.0;
const BLDG_D = 16.0;

const COL_X = [-9.6, -4.8, 0, 4.8, 9.6];
const COL_Z = [-5.6, -1.8, 2.0, 5.8];

export const SampoongBuilding3D: React.FC<{
  visible: boolean;
  /** 0 = solid facade, 1 = front facade semi-transparent X-ray revealing flat-slab interior */
  xrayMix: number;
  /** 0..1: Violation 1 — 5th floor drops onto 4-story office frame */
  floor5DropT: number;
  /** 0..1: Show green original 4-floor design tint */
  orig4Highlight: number;
  /** 0..1: Glow warm orange radiant-heating concrete slab on floor 5 */
  heatSlabGlow: number;
  /** 0 = normal exterior/cutaway, 1 = open front completely for Violation 1 comparison */
  openFront: number;
  /** 0..1: Progressive pancake collapse technical diagram (Scene 4B) */
  collapseT: number;
  /** Show small rooftop chillers on building roof */
  showRoofChillers: boolean;
  frame: number;
}> = ({
  visible,
  xrayMix,
  floor5DropT,
  orig4Highlight,
  heatSlabGlow,
  openFront,
  collapseT,
  showRoofChillers,
  frame,
}) => {
  const facadeTex = useMemo(() => getSampoongFacadeTexture(), []);
  const concreteTex = useMemo(() => getConcreteMatteTexture(3, 2), []);
  const tileTex = useMemo(() => getMallFloorTileTexture(5, 3), []);
  const chillerTex = useMemo(() => getChillerSteelTexture(), []);
  const origSlabColor = useMemo(() => new THREE.Color(), []);
  const floor5SlabColor = useMemo(() => new THREE.Color(), []);

  if (!visible) return null;

  // Hitung opacity fasad depan saat X-ray atau front-open cutaway
  const frontFacadeOpacity = Math.max(0, (1 - xrayMix * 0.84) * (1 - openFront));

  // Tinggi lantai normal (indeks 0 = lantai dasar, 4 = lantai 5 tambahan, 5 = atap)
  // Saat collapseT > 0, pelat atas menghantam pelat di bawahnya secara berantai (efek domino teknis)
  const easeInQuad = (v: number) => v * v;
  const clampedStep = (start: number, end: number) =>
    Math.min(1, Math.max(0, (collapseT - start) / (end - start)));

  const roofCollapse = easeInQuad(clampedStep(0.06, 0.30));
  const f5Collapse = easeInQuad(clampedStep(0.24, 0.50));
  const f4Collapse = easeInQuad(clampedStep(0.42, 0.68));
  const f3Collapse = easeInQuad(clampedStep(0.58, 0.82));
  const f2Collapse = easeInQuad(clampedStep(0.72, 0.96));

  // Posisi Y setiap pelat lantai (ground = 0.28)
  const y1 = 0.35;
  const y2 = y1 + FLOOR_H - f2Collapse * (FLOOR_H - 0.55);
  const y3 = Math.max(y2 + 0.55, y1 + FLOOR_H * 2 - f3Collapse * (FLOOR_H * 2 - 1.10));
  const y4 = Math.max(y3 + 0.55, y1 + FLOOR_H * 3 - f4Collapse * (FLOOR_H * 3 - 1.65));

  // Animasi turun Lantai 5 di Pelanggaran 1 (floor5DropT: 0 -> melayang tinggi, 1 -> menindih lantai 4)
  const dropOffset5 = (1 - floor5DropT) * 7.5;
  const y5Base = y1 + FLOOR_H * 4;
  const y5 = Math.max(y4 + 0.55, y5Base - f5Collapse * (FLOOR_H * 4 - 2.20)) + dropOffset5;
  const yRoofBase = y1 + FLOOR_H * 5;
  const yRoof = Math.max(y5 + 0.55, yRoofBase - roofCollapse * (FLOOR_H * 5 - 2.75)) + dropOffset5;

  const floors = [
    { idx: 1, y: y1, showCols: true, colTop: y2 },
    { idx: 2, y: y2, showCols: true, colTop: y3 },
    { idx: 3, y: y3, showCols: true, colTop: y4 },
    { idx: 4, y: y4, showCols: floor5DropT > 0.01, colTop: y5 },
  ];

  // Warna slab untuk lantai 1..4 (sedikit tint hijau saat menjelaskan desain asli 4 lantai!)
  origSlabColor.set(V75_COLORS.concreteMatte).lerp(new THREE.Color('#6EE7B7'), orig4Highlight * 0.42);

  // Warna pelat lantai 5 (oranye/merah panas saat beban pemanas disorot)
  floor5SlabColor
    .set(V75_COLORS.concreteMatte)
    .lerp(new THREE.Color('#F59E0B'), floor5DropT > 0.02 ? 0.42 : 0)
    .lerp(new THREE.Color('#EA580C'), heatSlabGlow * 0.65);

  const showFloor5 = floor5DropT > 0.02 || collapseT > 0;
  const pulseHeat = 0.55 + Math.sin(frame * 0.24) * 0.45;

  // Gelombang impact merah saat progressive collapse
  const impactRingOpacity = (tStart: number, tEnd: number) => {
    const p = (collapseT - tStart) / (tEnd - tStart);
    if (p <= 0 || p >= 1) return 0;
    return Math.sin(p * Math.PI) * 0.72;
  };

  return (
    <group position={[0, 0.16, 0]}>
      {/* Lantai Dasar & Pelat Datar 1–4 */}
      {floors.map(({ idx, y, showCols, colTop }) => {
        const colH = Math.max(0.05, colTop - y - SLAB_T * 0.5);
        const colOpacity = idx === 4 && floor5DropT < 0.99 ? floor5DropT : 1;
        return (
          <group key={`fl-${idx}`}>
            {/* Pelat Beton Datar TANPA BALOK (flat slab!) */}
            <mesh position={[0, y, 0]} castShadow receiveShadow>
              <boxGeometry args={[BLDG_W, SLAB_T, BLDG_D]} />
              <meshStandardMaterial
                map={concreteTex}
                color={collapseT > 0 && idx <= 4 && f4Collapse > 0.1 ? '#B8A8A8' : origSlabColor}
                roughness={0.82}
              />
            </mesh>
            {/* Permukaan ubin lantai interior tipis (y + SLAB_T/2 + 0.025, anti Z-fighting) */}
            <mesh position={[0, y + SLAB_T / 2 + 0.025, 0]} receiveShadow>
              <boxGeometry args={[BLDG_W - 0.35, 0.04, BLDG_D - 0.35]} />
              <meshStandardMaterial map={tileTex} roughness={0.62} />
            </mesh>

            {/* Deretan Kolom Beton Struktural (hanya visible saat tinggi > 0.2) */}
            {showCols && colH > 0.2 &&
              COL_X.map((cx) =>
                COL_Z.map((cz) => {
                  const isCriticalCol = idx === 4 && cx === 4.8 && cz === 2.0 && collapseT > 0.01;
                  return (
                    <mesh
                      key={`c-${idx}-${cx}-${cz}`}
                      position={[cx, y + SLAB_T * 0.5 + colH / 2, cz]}
                      castShadow
                      receiveShadow
                    >
                      <cylinderGeometry args={[0.38, 0.38, colH, 10]} />
                      <meshStandardMaterial
                        map={concreteTex}
                        color={isCriticalCol ? V75_COLORS.dangerRed : '#B5B1A8'}
                        emissive={isCriticalCol ? V75_COLORS.dangerRed : '#000000'}
                        emissiveIntensity={isCriticalCol ? 0.8 : 0}
                        transparent={colOpacity < 0.99}
                        opacity={colOpacity}
                        roughness={0.78}
                      />
                    </mesh>
                  );
                })
              )}
          </group>
        );
      })}

      {/* LANTAI 5 TAMBAHAN + PELAT BETON SISTEM PEMANAS SUPER BERAT */}
      {showFloor5 && (
        <group>
          {/* Pelat Beton Lantai 5 */}
          <mesh position={[0, y5, 0]} castShadow receiveShadow>
            <boxGeometry args={[BLDG_W, SLAB_T + 0.14, BLDG_D]} />
            <meshStandardMaterial
              map={concreteTex}
              color={floor5SlabColor}
              emissive="#EA580C"
              emissiveIntensity={heatSlabGlow * 0.22 * pulseHeat}
              roughness={0.76}
            />
          </mesh>

          {/* Lapisan Beton Screed Sistem Pemanas (Ondol/Radiant Heating) Tebal + Pipa Pemanas Oranye */}
          {heatSlabGlow > 0.04 && (
            <group position={[0, y5 + SLAB_T * 0.5 + 0.16, 0]}>
              <mesh>
                <boxGeometry args={[BLDG_W - 0.5, 0.22, BLDG_D - 0.5]} />
                <meshStandardMaterial
                  color="#F97316"
                  emissive="#EA580C"
                  emissiveIntensity={0.45 * heatSlabGlow * pulseHeat}
                  transparent
                  opacity={heatSlabGlow * 0.72}
                  roughness={0.62}
                />
              </mesh>
              {/* Strip pipa pemanas depan tampak di penampang */}
              {[-9, -6, -3, 0, 3, 6, 9].map((px) => (
                <mesh key={`hpipe-${px}`} position={[px, 0.02, BLDG_D / 2 - 0.12]}>
                  <cylinderGeometry args={[0.06, 0.06, 0.35, 6]} />
                  <meshStandardMaterial
                    color="#FEF08A"
                    emissive="#F97316"
                    emissiveIntensity={0.9 * heatSlabGlow}
                  />
                </mesh>
              ))}
            </group>
          )}

          {/* Kolom Lantai 5 -> Atap */}
          {yRoof - y5 - SLAB_T > 0.2 &&
            COL_X.map((cx) =>
              COL_Z.map((cz) => {
                const colH = Math.max(0.05, yRoof - y5 - SLAB_T * 0.5);
                const isPunchCol = cx === 4.8 && cz === 2.0 && collapseT > 0.01;
                return (
                  <mesh
                    key={`c5-${cx}-${cz}`}
                    position={[cx, y5 + SLAB_T * 0.5 + colH / 2, cz]}
                    castShadow
                    receiveShadow
                  >
                    <cylinderGeometry args={[0.36, 0.36, colH, 10]} />
                    <meshStandardMaterial
                      map={concreteTex}
                      color={isPunchCol ? V75_COLORS.dangerRed : '#B5B1A8'}
                      emissive={isPunchCol ? V75_COLORS.dangerRed : '#000000'}
                      emissiveIntensity={isPunchCol ? 0.95 : 0}
                      roughness={0.78}
                    />
                  </mesh>
                );
              })
            )}

          {/* Pelat Atap Beton + Parapet */}
          <mesh position={[0, yRoof, 0]} castShadow receiveShadow>
            <boxGeometry args={[BLDG_W + 0.2, SLAB_T + 0.10, BLDG_D + 0.2]} />
            <meshStandardMaterial map={concreteTex} color={V75_COLORS.concreteDark} roughness={0.86} />
          </mesh>
          {/* Dinding Parapet Atap */}
          <mesh position={[0, yRoof + 0.62, BLDG_D / 2]} castShadow>
            <boxGeometry args={[BLDG_W + 0.3, 0.92, 0.32]} />
            <meshStandardMaterial map={facadeTex} roughness={0.78} />
          </mesh>
          <mesh position={[0, yRoof + 0.62, -BLDG_D / 2]} castShadow>
            <boxGeometry args={[BLDG_W + 0.3, 0.92, 0.32]} />
            <meshStandardMaterial map={facadeTex} roughness={0.78} />
          </mesh>
          <mesh position={[-BLDG_W / 2, yRoof + 0.62, 0]} castShadow>
            <boxGeometry args={[0.32, 0.92, BLDG_D + 0.3]} />
            <meshStandardMaterial map={facadeTex} roughness={0.78} />
          </mesh>
          <mesh position={[BLDG_W / 2, yRoof + 0.62, 0]} castShadow>
            <boxGeometry args={[0.32, 0.92, BLDG_D + 0.3]} />
            <meshStandardMaterial map={facadeTex} roughness={0.78} />
          </mesh>

          {/* 3 Unit Chiller AC Industrial Kecil di Atas Atap (Skala Eksterior) */}
          {showRoofChillers && (
            <group position={[3.2, yRoof + 0.26, 1.4]}>
              {[-2.8, 0, 2.8].map((ux, ui) => (
                <group key={`roof-ac-${ui}`} position={[ux, 0.78, 0]}>
                  <mesh castShadow receiveShadow>
                    <boxGeometry args={[2.0, 1.56, 3.4]} />
                    <meshStandardMaterial map={chillerTex} roughness={0.44} metalness={0.58} />
                  </mesh>
                  {/* Kipas shroud bulat di atas */}
                  {[-0.85, 0.85].map((fz, fi) => (
                    <mesh key={fi} position={[0, 0.88, fz]}>
                      <cylinderGeometry args={[0.58, 0.64, 0.24, 12]} />
                      <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.62} />
                    </mesh>
                  ))}
                </group>
              ))}
            </group>
          )}
        </group>
      )}

      {/* Gelombang Kejut Merah Saat Progressive Collapse (Diagram Teknis Terkontrol) */}
      {collapseT > 0.05 && (
        <>
          <mesh position={[4.8, y4 + 0.35, 2.0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.4 + roofCollapse * 6.5, 2.1 + roofCollapse * 6.5, 24]} />
            <meshBasicMaterial
              color={V75_COLORS.dangerRed}
              transparent
              opacity={impactRingOpacity(0.18, 0.50)}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[2.4, y3 + 0.35, 1.2]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.8 + f4Collapse * 8.0, 2.6 + f4Collapse * 8.0, 24]} />
            <meshBasicMaterial
              color={V75_COLORS.dangerRed}
              transparent
              opacity={impactRingOpacity(0.45, 0.78)}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0, y1 + 0.4, 1.5]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[3.5 + f2Collapse * 9.0, 4.4 + f2Collapse * 9.0, 24]} />
            <meshBasicMaterial
              color="#F59E0B"
              transparent
              opacity={impactRingOpacity(0.72, 0.99)}
              side={THREE.DoubleSide}
            />
          </mesh>
        </>
      )}

      {/* ---------------- FASAD EKSTERIOR MAL SAMPOONG (Panel Beton Merah Muda Pucat + Kaca) ---------------- */}
      {collapseT < 0.01 && (
        <>
          {/* Dinding Belakang & Samping (Adaptif 4 lantai saat desain asli, 5 lantai saat penuh) */}
          <mesh
            position={[0, (openFront > 0.5 ? y1 + FLOOR_H * 4 : yRoofBase) / 2, -BLDG_D / 2 - 0.14]}
            castShadow
            receiveShadow
          >
            <boxGeometry
              args={[BLDG_W + 0.4, (openFront > 0.5 ? y1 + FLOOR_H * 4 : yRoofBase) - 0.2, 0.28]}
            />
            <meshStandardMaterial
              map={facadeTex}
              transparent={openFront > 0.02}
              opacity={1 - openFront * 0.15}
              roughness={0.76}
            />
          </mesh>
          {([-1, 1] as const).map((side) => (
            <group key={`side-wall-${side}`}>
              <mesh
                position={[
                  side * (BLDG_W / 2 + 0.14),
                  (openFront > 0.5 ? y1 + FLOOR_H * 4 : yRoofBase) / 2,
                  0,
                ]}
                castShadow
                receiveShadow
              >
                <boxGeometry
                  args={[0.28, (openFront > 0.5 ? y1 + FLOOR_H * 4 : yRoofBase) - 0.2, BLDG_D + 0.2]}
                />
                <meshStandardMaterial
                  map={facadeTex}
                  transparent={xrayMix > 0.05 || openFront > 0.05}
                  opacity={Math.max(0.25, 1 - xrayMix * 0.35 - openFront * 0.4)}
                  roughness={0.76}
                />
              </mesh>
              {/* Jendela pita kaca sisi samping */}
              {(openFront > 0.5 ? [1, 2, 3] : [1, 2, 3, 4]).map((fl) => (
                <mesh
                  key={`swin-${side}-${fl}`}
                  position={[side * (BLDG_W / 2 + 0.30), y1 + fl * FLOOR_H + 1.55, 0]}
                >
                  <boxGeometry args={[0.06, 1.38, BLDG_D - 2.6]} />
                  <meshStandardMaterial
                    color={V75_COLORS.windowGlass}
                    roughness={0.18}
                    metalness={0.55}
                    transparent={xrayMix > 0.05 || openFront > 0.05}
                    opacity={Math.max(0.2, 0.88 - xrayMix * 0.35 - openFront * 0.5)}
                  />
                </mesh>
              ))}
            </group>
          ))}

          {/* FASAD DEPAN (Semi-transparan saat X-Ray Hook agar rangka pelat datar 5 lantai terlihat!) */}
          {frontFacadeOpacity > 0.03 && (
            <group>
              {/* Dinding Panel Beton Merah Muda Pucat Depan */}
              {[0, 1, 2, 3, 4].map((fl) => {
                const bandY = y1 + fl * FLOOR_H + (fl === 0 ? 0.5 : 0.72);
                const bandH = fl === 0 ? 0.55 : 1.72;
                return (
                  <React.Fragment key={`ff-${fl}`}>
                    <mesh
                      position={[0, bandY, BLDG_D / 2 + 0.14]}
                      castShadow={frontFacadeOpacity > 0.6}
                      receiveShadow
                    >
                      <boxGeometry args={[BLDG_W + 0.3, bandH, 0.28]} />
                      <meshStandardMaterial
                        map={facadeTex}
                        transparent={frontFacadeOpacity < 0.99}
                        opacity={frontFacadeOpacity}
                        roughness={0.76}
                      />
                    </mesh>
                    {/* Jendela Pita Kaca Berbingkai Aluminium */}
                    {fl > 0 && (
                      <group position={[0, y1 + fl * FLOOR_H + 2.28, BLDG_D / 2 + 0.16]}>
                        <mesh>
                          <boxGeometry args={[BLDG_W - 1.2, 1.28, 0.08]} />
                          <meshStandardMaterial
                            color={V75_COLORS.windowGlass}
                            transparent
                            opacity={frontFacadeOpacity * 0.86}
                            roughness={0.16}
                            metalness={0.58}
                          />
                        </mesh>
                        {/* Mullion aluminium vertikal */}
                        {[-9.6, -7.2, -4.8, -2.4, 0, 2.4, 4.8, 7.2, 9.6].map((mx) => (
                          <mesh key={`mul-${fl}-${mx}`} position={[mx, 0, 0.05]}>
                            <boxGeometry args={[0.10, 1.32, 0.06]} />
                            <meshStandardMaterial
                              color={V75_COLORS.windowFrame}
                              transparent={frontFacadeOpacity < 0.99}
                              opacity={frontFacadeOpacity}
                              roughness={0.35}
                              metalness={0.7}
                            />
                          </mesh>
                        ))}
                      </group>
                    )}
                  </React.Fragment>
                );
              })}

              {/* Kanopi & Pintu Kaca Lantai Dasar Pusat Perbelanjaan */}
              <mesh position={[0, 3.35, BLDG_D / 2 + 1.25]} castShadow>
                <boxGeometry args={[10.8, 0.24, 2.2]} />
                <meshStandardMaterial
                  color={V75_COLORS.canopyMetal}
                  transparent={frontFacadeOpacity < 0.99}
                  opacity={frontFacadeOpacity}
                  roughness={0.4}
                  metalness={0.62}
                />
              </mesh>
              <mesh position={[0, 1.65, BLDG_D / 2 + 0.12]}>
                <boxGeometry args={[BLDG_W - 1.2, 2.9, 0.08]} />
                <meshStandardMaterial
                  color="#2D465C"
                  transparent
                  opacity={frontFacadeOpacity * 0.8}
                  roughness={0.16}
                  metalness={0.5}
                />
              </mesh>
              {/* Papan Nama Gedung Mal Sampoong Merah Marun Elegan (tanpa huruf rumit) */}
              <mesh position={[0, yRoofBase - 0.55, BLDG_D / 2 + 0.34]}>
                <boxGeometry args={[8.4, 0.92, 0.16]} />
                <meshStandardMaterial
                  color="#991B1B"
                  transparent={frontFacadeOpacity < 0.99}
                  opacity={frontFacadeOpacity}
                  roughness={0.45}
                />
              </mesh>
            </group>
          )}

          {/* Panah Beban Turun Saat Lantai 5 Turun Menindih (Violation 1) */}
          {floor5DropT > 0.15 && floor5DropT < 0.99 && openFront > 0.3 && (
            <group position={[0, y5 + 2.4, BLDG_D / 2 + 0.8]}>
              {[-6.5, 0, 6.5].map((ax) => (
                <group key={`drop-arr-${ax}`} position={[ax, 0, 0]} rotation={[0, 0, Math.PI]}>
                  <mesh position={[0, 1.1, 0]}>
                    <cylinderGeometry args={[0.16, 0.16, 2.2, 8]} />
                    <meshStandardMaterial color={V75_COLORS.warnAmber} emissive={V75_COLORS.warnAmber} emissiveIntensity={0.65} />
                  </mesh>
                  <mesh position={[0, 2.4, 0]}>
                    <coneGeometry args={[0.42, 0.85, 8]} />
                    <meshStandardMaterial color={V75_COLORS.warnAmber} emissive={V75_COLORS.warnAmber} emissiveIntensity={0.75} />
                  </mesh>
                </group>
              ))}
            </group>
          )}
        </>
      )}
    </group>
  );
};
