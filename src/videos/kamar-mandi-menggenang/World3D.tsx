import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getAdjacentWallPlasterTexture,
  getBathroomFloorTileTexture,
  getBathroomWallTileTexture,
  getConcreteSlabTexture,
  getMossyGroutTileTexture,
  getScreedTexture,
  getSkyTexture,
  V40_COLORS,
} from './textures';
import { BATH_WORLD } from './timeline';
import { Waterpass3D } from './Waterpass3D';

type Vec3 = [number, number, number];

export interface World3DProps {
  frame: number;
  /** 0..1 intensitas siraman shower (Scene 1 & 7A) */
  showerIntensity: number;
  /** 0..1 tinggi & luas genangan di sudut kiri (Scene 1, 3, 4) */
  poolLevel: number;
  /** 0..1 faktor cekungan ubin tengah-kiri (1 = cekung menjebak air, 0 = lurus slope 1-2%) */
  concavityAmount: number;
  /** 0..1 transisi kemiringan lantai ke 1-2% menuju floor drain (0 = datar/cekung, 1 = slope 1-2%) */
  slopeTransition: number;
  /** 0..1 intensitas garis referensi merah putus-putus (Scene 3) */
  refLineOpacity: number;
  /** 0..1 pertumbuhan lumut hijau gelap di nat keramik (Scene 1 subtle, Scene 4 kuat) */
  mossAmount: number;
  /** 0..1 aliran rembesan air menembus nat -> screed -> ruang sebelah (Scene 4) */
  seepAmount: number;
  /** 0..1 bercak lembap di dinding ruang sebelah (Scene 4) */
  dampWallStain: number;
  /** 0..1 segitiga ukur kuning-amber 100cm / 1-2cm (Scene 5) */
  triangleMeasure: number;
  /** 0..1 aliran partikel air satu arah ke drainase (Scene 5 & 7A) */
  oneWayFlow: number;
  /** 0..1 animasi perataan screed (Scene 6) */
  screedLevelSweep: number;
  /** 0..1 turunnya Waterpass Magnet Aluminium ke atas ubin (Scene 6) */
  waterpassDrop: number;
  /** Pergeseran gelembung vial (-1..1) */
  vialBubble: number;
  /** Intensitas kilau garis laser hijau (Scene 6) */
  laserLine: number;
  /** 0..1 aliran air melewati pipa PVC P-trap bawah lantai (Scene 7A) */
  pTrapFlow: number;
  /** 0..1 efek meredup & turntable 3D Waterpass Affiliate CTA (Scene 7B) */
  ctaMix: number;
  camPos: Vec3;
  lookAt: Vec3;
}

export const World3D: React.FC<World3DProps> = ({
  frame,
  showerIntensity,
  poolLevel,
  concavityAmount,
  slopeTransition,
  refLineOpacity,
  mossAmount,
  seepAmount,
  dampWallStain,
  triangleMeasure,
  oneWayFlow,
  screedLevelSweep,
  waterpassDrop,
  vialBubble,
  laserLine,
  pTrapFlow,
  ctaMix,
  camPos,
  lookAt,
}) => {
  const skyTex = getSkyTexture();
  const concreteTex = getConcreteSlabTexture();
  const screedTex = getScreedTexture();
  const tileCleanTex = getBathroomFloorTileTexture();
  const tileMossTex = getMossyGroutTileTexture();
  const wallTileTex = getBathroomWallTileTexture();
  const plasterTex = getAdjacentWallPlasterTexture();

  const totalW = BATH_WORLD.X_MAX - BATH_WORLD.X_MIN; // 8.4
  const totalD = BATH_WORLD.Z_CUT - BATH_WORLD.Z_BACK; // 4.6
  const midZ = (BATH_WORLD.Z_BACK + BATH_WORLD.Z_CUT) / 2; // -2.3
  const slabH = BATH_WORLD.SLAB_TOP_Y - BATH_WORLD.SLAB_BOTTOM_Y; // 1.20
  const slabMidY = (BATH_WORLD.SLAB_TOP_Y + BATH_WORLD.SLAB_BOTTOM_Y) / 2; // -0.85
  const subH = BATH_WORLD.SLAB_BOTTOM_Y - BATH_WORLD.SUB_BOTTOM_Y; // 1.75
  const subMidY = (BATH_WORLD.SLAB_BOTTOM_Y + BATH_WORLD.SUB_BOTTOM_Y) / 2; // -2.325

  // Sudut kemiringan lantai target (miring turun ke arah kanan X+ menuju floor drain)
  const targetSlopeRad = -0.056;
  const activeSlopeRad = slopeTransition * targetSlopeRad;
  // Titik pivot kemiringan ada di x = 2.55 (floor drain) supaya drain selalu di elevasi rendah tetap
  const drainX = BATH_WORLD.DRAIN_X;
  const drainZ = BATH_WORLD.DRAIN_Z;

  // Hitung elevasi Y permukaan atas ubin pada koordinat (x, z)
  const getTileSurfaceY = (x: number, z: number) => {
    // Kemiringan seragam menuju x = drainX
    const slopedY = 0.16 + (drainX - x) * Math.sin(-activeSlopeRad);
    // Cekungan lokal pada area kiri-tengah saat concavityAmount > 0
    const dx = x - -1.25;
    const dz = z - -2.0;
    const distSq = dx * dx * 0.38 + dz * dz * 0.32;
    const pocketDip = concavityAmount * Math.exp(-distSq) * 0.135;
    // Kemiringan lokal ke arah sudut belakang-kiri saat hook/masalah (memerangkap air di sudut)
    const wrongTilt = (1 - slopeTransition) * (x + 1.0) * 0.012;
    return slopedY - pocketDip + wrongTilt;
  };

  // Grid ubin keramik 7 kolom x 4 baris agar lekukan cekungan & nat antar-ubin terlihat realistis
  const tiles = useMemo(() => {
    const arr: { cx: number; cz: number; w: number; d: number; isDrainTile: boolean }[] = [];
    const cols = 7;
    const rows = 4;
    const xStart = BATH_WORLD.X_MIN + 0.38;
    const xEnd = BATH_WORLD.X_MAX - 0.15;
    const zStart = BATH_WORLD.Z_BACK + 0.25;
    const zEnd = BATH_WORLD.Z_CUT - 0.06;
    const tw = (xEnd - xStart) / cols;
    const td = (zEnd - zStart) / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = xStart + (c + 0.5) * tw;
        const cz = zStart + (r + 0.5) * td;
        const isDrainTile = Math.abs(cx - drainX) < tw * 0.6 && Math.abs(cz - drainZ) < td * 0.6;
        arr.push({ cx, cz, w: tw - 0.032, d: td - 0.032, isDrainTile });
      }
    }
    return arr;
  }, [drainX, drainZ]);

  // Partikel air siraman dari shower (Scene 1 & Scene 7A)
  const showerDrops = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        xOff: ((i % 7) - 3) * 0.22 + Math.sin(i * 1.9) * 0.08,
        zOff: ((Math.floor(i / 7) % 5) - 2) * 0.24,
        phase: (i * 0.17) % 1,
        speed: 0.055 + (i % 3) * 0.012,
      })),
    [],
  );

  // Partikel air mengalir satu arah menuju floor drain (Scene 5 & Scene 7A)
  const flowDrops = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        z: -3.9 + (i % 4) * 0.95 + Math.sin(i * 2.1) * 0.15,
        phase: (i * 0.23) % 1,
        speed: 0.022 + (i % 4) * 0.005,
      })),
    [],
  );

  // Partikel air rembesan menembus nat -> screed -> ruang sebelah (Scene 4)
  const seepDrops = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        phase: (i * 0.19) % 1,
        z: -3.2 + (i % 4) * 0.72,
        lane: i % 3,
      })),
    [],
  );

  // Basis kamera untuk latar gelap & turntable 3D Waterpass (Scene 7B)
  const ctaBasis = useMemo(() => {
    const camV = new THREE.Vector3(...camPos);
    const lookV = new THREE.Vector3(...lookAt);
    const forward = lookV.clone().sub(camV).normalize();
    const worldUp = new THREE.Vector3(0, 1, 0);
    const right = new THREE.Vector3().crossVectors(forward, worldUp).normalize();
    const up = new THREE.Vector3().crossVectors(right, forward).normalize();

    const mat = new THREE.Matrix4().makeBasis(right, up, forward.clone().negate());
    const quat = new THREE.Quaternion().setFromRotationMatrix(mat);
    const euler = new THREE.Euler().setFromQuaternion(quat);

    const bgCenter = camV.clone().add(forward.clone().multiplyScalar(6.2));
    const wpCenter = camV
      .clone()
      .add(forward.clone().multiplyScalar(4.0))
      .add(up.clone().multiplyScalar(0.84));
    const lightCenter = camV
      .clone()
      .add(forward.clone().multiplyScalar(2.3))
      .add(right.clone().multiplyScalar(1.2))
      .add(up.clone().multiplyScalar(1.7));

    return {
      bgPos: [bgCenter.x, bgCenter.y, bgCenter.z] as Vec3,
      bgRot: [euler.x, euler.y, euler.z] as Vec3,
      wpPos: [wpCenter.x, wpCenter.y, wpCenter.z] as Vec3,
      lightPos: [lightCenter.x, lightCenter.y, lightCenter.z] as Vec3,
    };
  }, [camPos, lookAt]);

  // Posisi Waterpass Magnet Aluminium saat diletakkan di atas ubin Scene 6
  const wpDropLift = (1 - waterpassDrop) * 1.65;
  const wpSurfaceY = getTileSurfaceY(0.1, -0.35);

  return (
    <group>
      {/* 1. Latar Langit Studio Gradien */}
      <mesh position={[0, 1.5, -20]}>
        <planeGeometry args={[56, 48]} />
        <meshBasicMaterial map={skyTex} />
      </mesh>

      {/* ============================================================ */}
      {/* 2. BLOK POTONGAN DALAM (SUB-SLAB + CHASE PIPA PEMBUANGAN)    */}
      {/*    Diperdalam sampai y = -3.2 agar mengisi penuh frame bawah  */}
      {/* ============================================================ */}
      <group>
        {/* Dinding rongga servis belakang bawah pelat (menampilkan pipa P-trap kontras) */}
        <mesh position={[0, subMidY, BATH_WORLD.Z_BACK + 1.15]} receiveShadow>
          <boxGeometry args={[totalW, subH, 2.3]} />
          <meshStandardMaterial color="#334155" roughness={0.9} />
        </mesh>
        {/* Lantai dasar blok cutaway bawah agar terasa padat seperti maket arsitektur */}
        <mesh position={[0, BATH_WORLD.SUB_BOTTOM_Y + 0.14, midZ]} receiveShadow>
          <boxGeometry args={[totalW + 0.2, 0.28, totalD + 0.1]} />
          <meshStandardMaterial color="#1E293B" roughness={0.85} />
        </mesh>
        {/* Kolom beton penopang kiri & kanan di ruang bawah lantai */}
        <mesh position={[BATH_WORLD.X_MIN + 0.32, subMidY, -0.65]} castShadow receiveShadow>
          <boxGeometry args={[0.64, subH, 1.3]} />
          <meshStandardMaterial map={concreteTex} color="#9CA3AF" roughness={0.9} />
        </mesh>
        <mesh position={[BATH_WORLD.X_MAX - 0.28, subMidY, -0.65]} castShadow receiveShadow>
          <boxGeometry args={[0.56, subH, 1.3]} />
          <meshStandardMaterial map={concreteTex} color="#9CA3AF" roughness={0.9} />
        </mesh>

        {/* ============================================================ */}
        {/* 3. PELAT LANTAI BETON BERTULANG CUTAWAY (y: -1.45 .. -0.25) */}
        {/* ============================================================ */}
        <mesh position={[0, slabMidY, midZ]} castShadow receiveShadow>
          <boxGeometry args={[totalW, slabH, totalD]} />
          <meshStandardMaterial map={concreteTex} roughness={0.88} />
        </mesh>

        {/* Tulangan besi cutaway (tampak di penampang depan z = 0) */}
        {[-3.4, -2.55, -1.7, -0.85, 0, 0.85, 1.7, 3.4].map((rx, idx) => (
          <group key={`rebar-${idx}`}>
            <mesh position={[rx, slabMidY + 0.28, 0.025]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.052, 0.052, 0.1, 12]} />
              <meshStandardMaterial color="#475569" metalness={0.78} roughness={0.32} />
            </mesh>
            <mesh position={[rx, slabMidY - 0.28, 0.025]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.052, 0.052, 0.1, 12]} />
              <meshStandardMaterial color="#475569" metalness={0.78} roughness={0.32} />
            </mesh>
          </group>
        ))}
        {/* Batang besi longitudinal memanjang di bidang potong */}
        <mesh position={[0, slabMidY + 0.28, 0.022]}>
          <boxGeometry args={[totalW - 0.2, 0.048, 0.035]} />
          <meshStandardMaterial color="#64748B" metalness={0.75} roughness={0.35} />
        </mesh>
        <mesh position={[0, slabMidY - 0.28, 0.022]}>
          <boxGeometry args={[totalW - 0.2, 0.048, 0.035]} />
          <meshStandardMaterial color="#64748B" metalness={0.75} roughness={0.35} />
        </mesh>

        {/* ============================================================ */}
        {/* 4. LAPISAN SCREED SEMEN PEMBENTUK KEMIRINGAN                */}
        {/* ============================================================ */}
        <mesh
          position={[0, -0.06 + (1 - slopeTransition) * -0.02, midZ]}
          rotation={[0, 0, activeSlopeRad * 0.55]}
          receiveShadow
        >
          <boxGeometry args={[totalW, 0.36, totalD]} />
          <meshStandardMaterial map={screedTex} roughness={0.88} />
        </mesh>

        {/* Batang perata screed (Jidar aluminium) muncul di awal Scene 6 */}
        {screedLevelSweep > 0.01 && screedLevelSweep < 0.99 && (
          <mesh
            position={[-3.2 + screedLevelSweep * 5.8, 0.26, -1.6]}
            rotation={[0, 0, activeSlopeRad]}
            castShadow
          >
            <boxGeometry args={[0.14, 0.22, 3.8]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.7} roughness={0.3} />
          </mesh>
        )}

        {/* ============================================================ */}
        {/* 5. PIPA PEMBUANGAN PVC + P-TRAP MELENGKUNG DI BAWAH LANTAI   */}
        {/* ============================================================ */}
        <group position={[drainX, 0, drainZ]}>
          {/* Rumah floor drain stainless di permukaan lantai */}
          <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.52, 0.12, 0.52]} />
            <meshStandardMaterial color={V40_COLORS.stainless} metalness={0.85} roughness={0.18} />
          </mesh>
          {/* Kisi-kisi lubang saringan gelap */}
          {[-0.14, 0, 0.14].map((gx, i) => (
            <mesh key={`grate-${i}`} position={[gx, 0.205, 0]}>
              <boxGeometry args={[0.05, 0.015, 0.38]} />
              <meshStandardMaterial color="#0F172A" roughness={0.6} />
            </mesh>
          ))}

          {/* Pipa vertikal PVC menembus pelat beton ke bawah */}
          <mesh position={[0, -0.95, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.18, 2.05, 22]} />
            <meshStandardMaterial
              color={V40_COLORS.pvcPipe}
              roughness={0.35}
              transparent
              opacity={0.72}
            />
          </mesh>
          {/* Leher sambungan socket PVC atas */}
          <mesh position={[0, -1.48, 0]}>
            <cylinderGeometry args={[0.215, 0.215, 0.14, 22]} />
            <meshStandardMaterial color={V40_COLORS.pvcFitting} roughness={0.4} />
          </mesh>

          {/* Lekukan U P-Trap PVC di ruang bawah lantai (y ≈ -2.05 .. -2.55) */}
          <mesh position={[0.45, -2.0, 0]} rotation={[Math.PI, 0, 0]}>
            <torusGeometry args={[0.45, 0.18, 16, 28, Math.PI]} />
            <meshStandardMaterial
              color={V40_COLORS.pvcPipe}
              roughness={0.35}
              transparent
              opacity={0.7}
            />
          </mesh>
          {/* Pipa naik pendek ke leher keluar P-trap */}
          <mesh position={[0.9, -1.85, 0]}>
            <cylinderGeometry args={[0.18, 0.18, 0.32, 20]} />
            <meshStandardMaterial color={V40_COLORS.pvcPipe} roughness={0.35} transparent opacity={0.72} />
          </mesh>
          {/* Elbow 90° keluar menuju pipa pembuangan utama */}
          <mesh position={[1.15, -1.68, 0]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.25, 0.18, 14, 20, Math.PI / 2]} />
            <meshStandardMaterial color={V40_COLORS.pvcFitting} roughness={0.4} />
          </mesh>
          {/* Pipa pembuangan horizontal keluar ke kanan */}
          <mesh position={[1.55, -1.44, 0]} rotation={[0, 0, Math.PI / 2 - 0.04]}>
            <cylinderGeometry args={[0.18, 0.18, 0.9, 20]} />
            <meshStandardMaterial
              color={V40_COLORS.pvcPipe}
              roughness={0.35}
              transparent
              opacity={0.72}
            />
          </mesh>

          {/* Air mengalir biru-cyan di dalam pipa PVC & P-trap (Scene 5 & Scene 7A) */}
          {pTrapFlow > 0.02 && (
            <group>
              {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => {
                const t = (frame * 0.032 + idx * 0.125) % 1;
                let px = 0;
                let py = -0.2;
                if (t < 0.38) {
                  // Turun pipa vertikal
                  const k = t / 0.38;
                  px = 0;
                  py = -0.15 - k * 1.85;
                } else if (t < 0.72) {
                  // Melingkari U P-trap
                  const k = (t - 0.38) / 0.34;
                  const ang = Math.PI + k * Math.PI;
                  px = 0.45 + Math.cos(ang) * 0.45;
                  py = -2.0 + Math.sin(ang) * 0.45;
                } else {
                  // Keluar ke pipa kanan
                  const k = (t - 0.72) / 0.28;
                  px = 0.9 + k * 0.95;
                  py = -1.68 + k * 0.22;
                }
                return (
                  <mesh key={`ptrap-w-${idx}`} position={[px, py, 0]}>
                    <sphereGeometry args={[0.115, 12, 10]} />
                    <meshStandardMaterial
                      color="#38BDF8"
                      emissive="#0EA5E9"
                      emissiveIntensity={0.65}
                      transparent
                      opacity={0.85 * pTrapFlow}
                    />
                  </mesh>
                );
              })}
            </group>
          )}
        </group>

        {/* ============================================================ */}
        {/* 6. UBIN KERAMIK LANTAI KAMAR MANDI & NAT BERLUMUT            */}
        {/* ============================================================ */}
        <group>
          {tiles.map((tile, idx) => {
            const ty = getTileSurfaceY(tile.cx, tile.cz);
            const inCornerZone = tile.cx < 0.2;
            const showMoss = inCornerZone && mossAmount > 0.15;
            // Saat cekung di Scene 1/3/4, ubin cekung ikut miring sedikit ke dalam cekungan
            const localTilt =
              concavityAmount > 0.05 && tile.cx < 0.5 && tile.cx > -3.1
                ? concavityAmount * ((tile.cx + 1.25) * -0.025)
                : activeSlopeRad;

            return (
              <mesh
                key={`tile-${idx}`}
                position={[tile.cx, ty - 0.04, tile.cz]}
                rotation={[0, 0, localTilt]}
                receiveShadow
                castShadow
              >
                <boxGeometry args={[tile.w, 0.085, tile.d]} />
                <meshStandardMaterial
                  map={showMoss && mossAmount > 0.45 ? tileMossTex : tileCleanTex}
                  color={tile.isDrainTile ? '#CBD5E1' : '#FFFFFF'}
                  roughness={showMoss ? 0.18 : 0.34}
                  metalness={0.05}
                />
              </mesh>
            );
          })}

          {/* Garis nat hijau lumut memanjang di sudut genangan saat mossAmount aktif */}
          {mossAmount > 0.05 && (
            <group position={[-1.55, getTileSurfaceY(-1.55, -2.0) + 0.008, -2.0]}>
              {[-1.1, 0, 1.1].map((ox, i) => (
                <mesh key={`moss-x-${i}`} position={[ox, 0, 0]}>
                  <boxGeometry args={[0.065, 0.014, 3.6]} />
                  <meshStandardMaterial
                    color={V40_COLORS.moss}
                    roughness={0.22}
                    transparent
                    opacity={Math.min(0.92, mossAmount * 0.95)}
                  />
                </mesh>
              ))}
              {[-0.95, 0.15, 1.25].map((oz, i) => (
                <mesh key={`moss-z-${i}`} position={[0, 0, oz]}>
                  <boxGeometry args={[3.5, 0.014, 0.065]} />
                  <meshStandardMaterial
                    color="#15803D"
                    roughness={0.22}
                    transparent
                    opacity={Math.min(0.9, mossAmount * 0.9)}
                  />
                </mesh>
              ))}
            </group>
          )}
        </group>

        {/* ============================================================ */}
        {/* 7. DINDING KERAMIK SUDUT & DINDING PARTISI RUANG SEBELAH     */}
        {/* ============================================================ */}
        {/* Dinding keramik belakang */}
        <mesh position={[0, 1.42, BATH_WORLD.Z_BACK + 0.12]} receiveShadow castShadow>
          <boxGeometry args={[totalW, 3.35, 0.24]} />
          <meshStandardMaterial map={wallTileTex} roughness={0.35} />
        </mesh>

        {/* Dinding partisi kiri: sisi dalam keramik kamar mandi, sisi luar plester ruang sebelah */}
        <mesh position={[BATH_WORLD.X_MIN + 0.24, 1.42, midZ]} receiveShadow castShadow>
          <boxGeometry args={[0.24, 3.35, totalD]} />
          <meshStandardMaterial map={wallTileTex} roughness={0.35} />
        </mesh>
        {/* Plester sisi luar (ruang sebelah) x = -4.22 */}
        <mesh position={[BATH_WORLD.X_MIN + 0.08, 1.42, midZ]} receiveShadow>
          <boxGeometry args={[0.12, 3.35, totalD]} />
          <meshStandardMaterial map={plasterTex} roughness={0.85} />
        </mesh>
        {/* Lantai ruang sebelah (kayu/granit krem di x: -5.4 .. -4.2) agar rembesan terlihat */}
        <mesh position={[BATH_WORLD.X_MIN - 0.65, -0.35, midZ]} receiveShadow>
          <boxGeometry args={[1.45, 1.1, totalD]} />
          <meshStandardMaterial color="#D6CFC4" roughness={0.75} />
        </mesh>

        {/* Bercak lembap & mengelupas di dinding ruang sebelah (Scene 4) */}
        {dampWallStain > 0.03 && (
          <group position={[BATH_WORLD.X_MIN - 0.005, 0.42, -2.0]}>
            <mesh rotation={[0, -Math.PI / 2, 0]}>
              <circleGeometry args={[0.55 + dampWallStain * 0.55, 24]} />
              <meshStandardMaterial
                color="#365314"
                roughness={0.65}
                transparent
                opacity={dampWallStain * 0.72}
              />
            </mesh>
            <mesh position={[0, -0.22, 0.35]} rotation={[0, -Math.PI / 2, 0]}>
              <circleGeometry args={[0.38 + dampWallStain * 0.42, 20]} />
              <meshStandardMaterial
                color="#1E3A5F"
                roughness={0.55}
                transparent
                opacity={dampWallStain * 0.55}
              />
            </mesh>
          </group>
        )}

        {/* Keran & Kepala Shower Chrome di Dinding Belakang-Kiri */}
        <group position={[-2.6, 2.35, BATH_WORLD.Z_BACK + 0.35]}>
          <mesh position={[0, 0, 0.14]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.04, 0.42, 14]} />
            <meshStandardMaterial color={V40_COLORS.stainless} metalness={0.85} roughness={0.18} />
          </mesh>
          <mesh position={[0, -0.06, 0.36]} rotation={[0.25, 0, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.22, 0.12, 20]} />
            <meshStandardMaterial color={V40_COLORS.stainless} metalness={0.88} roughness={0.16} />
          </mesh>
        </group>

        {/* ============================================================ */}
        {/* 8. PARTIKEL AIR SHOWER, GENANGAN SUDUT & REMBESAN            */}
        {/* ============================================================ */}
        {/* Air siraman shower (Scene 1 & Scene 7A) */}
        {showerIntensity > 0.03 && (
          <group>
            {showerDrops.map((d, i) => {
              const cyc = (frame * d.speed + d.phase) % 1;
              const py = 2.25 - cyc * 2.08;
              const px = -2.6 + d.xOff * (0.4 + cyc * 0.8);
              const pz = -3.9 + d.zOff * (0.4 + cyc * 0.8);
              return (
                <mesh key={`sh-${i}`} position={[px, py, pz]}>
                  <cylinderGeometry args={[0.015, 0.02, 0.24, 6]} />
                  <meshBasicMaterial color="#7DD3FC" transparent opacity={0.78 * showerIntensity} />
                </mesh>
              );
            })}
          </group>
        )}

        {/* Kolam genangan semi-transparan di sudut/cekungan kiri (Scene 1, 3, 4) */}
        {poolLevel > 0.02 && (
          <group>
            <mesh
              position={[
                -1.45,
                getTileSurfaceY(-1.45, -2.1) + 0.045 + poolLevel * 0.022,
                -2.05,
              ]}
            >
              <boxGeometry args={[3.95, 0.065 + poolLevel * 0.045, 3.65]} />
              <meshStandardMaterial
                color={V40_COLORS.water}
                emissive="#0369A1"
                emissiveIntensity={0.18}
                transparent
                opacity={0.65 * poolLevel}
                roughness={0.06}
                metalness={0.14}
              />
            </mesh>
            {/* Riak kilau licin melingkar di atas genangan */}
            {[0, 1].map((ri) => {
              const rProg = ((frame * 0.02 + ri * 0.5) % 1);
              return (
                <mesh
                  key={`ripple-${ri}`}
                  position={[-1.6, getTileSurfaceY(-1.6, -2.2) + 0.09, -2.2]}
                  rotation={[-Math.PI / 2, 0, 0]}
                >
                  <ringGeometry args={[0.2 + rProg * 1.1, 0.25 + rProg * 1.1, 28]} />
                  <meshBasicMaterial
                    color="#E0F2FE"
                    transparent
                    opacity={(1 - rProg) * 0.45 * poolLevel}
                  />
                </mesh>
              );
            })}
          </group>
        )}

        {/* Partikel air rembesan menembus nat ke screed & ruang sebelah (Scene 4) */}
        {seepAmount > 0.03 && (
          <group>
            {seepDrops.map((sd, idx) => {
              const cyc = (frame * 0.024 + sd.phase) % 1;
              let px = -2.8 - sd.lane * 0.35;
              let py = 0.05;
              if (cyc < 0.35) {
                // Turun menembus celah nat ke screed
                const k = cyc / 0.35;
                py = 0.08 - k * 0.26;
              } else if (cyc < 0.72) {
                // Menjalar menyamping menembus dinding partisi kiri
                const k = (cyc - 0.35) / 0.37;
                px = -2.8 - sd.lane * 0.35 - k * (1.25 - sd.lane * 0.2);
                py = -0.16;
              } else {
                // Naik merembes di dinding plester ruang sebelah
                const k = (cyc - 0.72) / 0.28;
                px = BATH_WORLD.X_MIN - 0.02;
                py = -0.12 + k * 0.75;
              }
              return (
                <mesh key={`seep-${idx}`} position={[px, py, sd.z]}>
                  <sphereGeometry args={[0.068, 10, 8]} />
                  <meshStandardMaterial
                    color="#38BDF8"
                    emissive="#0284C7"
                    emissiveIntensity={0.6}
                    transparent
                    opacity={0.88 * seepAmount}
                  />
                </mesh>
              );
            })}
          </group>
        )}

        {/* ============================================================ */}
        {/* 9. SCENE 3: GARIS REFERENSI MERAH 0° & PANAH GRAVITASI       */}
        {/* ============================================================ */}
        {refLineOpacity > 0.02 && (
          <group position={[0, 0.26, 0.06]}>
            {/* Garis putus-putus merah referensi datar 0° */}
            {Array.from({ length: 17 }, (_, i) => (
              <mesh key={`dash-${i}`} position={[-3.6 + i * 0.44, 0, 0]}>
                <boxGeometry args={[0.26, 0.042, 0.032]} />
                <meshBasicMaterial color={V40_COLORS.danger} transparent opacity={refLineOpacity} />
              </mesh>
            ))}
            {/* Panah merah terhenti di atas cekungan */}
            {[-2.2, -1.2, -0.3].map((ax, i) => (
              <group key={`stop-arrow-${i}`} position={[ax, 0.26, 0]}>
                <mesh position={[0, 0, 0]}>
                  <boxGeometry args={[0.35, 0.045, 0.04]} />
                  <meshBasicMaterial color={V40_COLORS.danger} transparent opacity={refLineOpacity} />
                </mesh>
                <mesh position={[0.18, 0, 0]} rotation={[0, 0, -Math.PI / 4]}>
                  <boxGeometry args={[0.045, 0.22, 0.04]} />
                  <meshBasicMaterial color={V40_COLORS.danger} transparent opacity={refLineOpacity} />
                </mesh>
                <mesh position={[0.18, 0, 0]} rotation={[0, 0, Math.PI / 4]}>
                  <boxGeometry args={[0.045, 0.22, 0.04]} />
                  <meshBasicMaterial color={V40_COLORS.danger} transparent opacity={refLineOpacity} />
                </mesh>
              </group>
            ))}
          </group>
        )}

        {/* ============================================================ */}
        {/* 10. SCENE 5: SEGITIGA UKUR SLOPE 1–2% MENYALA KUNING-AMBER   */}
        {/* ============================================================ */}
        {triangleMeasure > 0.02 && (
          <group position={[0, 0, 0.09]}>
            {/* Titik kiri atas segitiga di x = -3.4, y = ySurface(-3.4) + 0.14 */}
            {(() => {
              const xL = -3.35;
              const xR = drainX;
              const yL = getTileSurfaceY(xL, 0) + 0.14;
              const yR = getTileSurfaceY(xR, 0) + 0.14;
              const spanX = xR - xL;
              const dropY = yL - yR;
              const hypLen = Math.sqrt(spanX * spanX + dropY * dropY);
              const hypAngle = -Math.atan2(dropY, spanX);

              return (
                <group>
                  {/* Garis horizontal atas: JARAK 100 cm (1 m) */}
                  <mesh position={[(xL + xR) / 2, yL, 0]}>
                    <boxGeometry args={[spanX * triangleMeasure, 0.048, 0.036]} />
                    <meshStandardMaterial
                      color={V40_COLORS.amber2}
                      emissive={V40_COLORS.amber}
                      emissiveIntensity={0.85}
                    />
                  </mesh>
                  {/* Garis vertikal turun di kanan: TURUN 1–2 cm */}
                  <mesh position={[xR, (yL + yR) / 2, 0]}>
                    <boxGeometry args={[0.055, dropY * triangleMeasure, 0.038]} />
                    <meshStandardMaterial
                      color="#22C55E"
                      emissive="#16A34A"
                      emissiveIntensity={0.9}
                    />
                  </mesh>
                  {/* Sisi miring mengikuti kemiringan ubin menuju drain */}
                  <mesh
                    position={[(xL + xR) / 2, (yL + yR) / 2, 0]}
                    rotation={[0, 0, hypAngle]}
                  >
                    <boxGeometry args={[hypLen * triangleMeasure, 0.042, 0.036]} />
                    <meshStandardMaterial
                      color={V40_COLORS.amber}
                      emissive={V40_COLORS.amber}
                      emissiveIntensity={0.7}
                    />
                  </mesh>
                  {/* Bidang isian segitiga transparan halus */}
                  <mesh position={[xR, yR, -0.02]}>
                    <boxGeometry args={[0.14, 0.14, 0.04]} />
                    <meshBasicMaterial color="#22C55E" />
                  </mesh>
                </group>
              );
            })()}
          </group>
        )}

        {/* Partikel air meluncur mulus satu arah menuju floor drain (Scene 5 & Scene 7A) */}
        {oneWayFlow > 0.02 && (
          <group>
            {flowDrops.map((fd, i) => {
              const cyc = (frame * fd.speed + fd.phase) % 1;
              if (cyc < 0.86) {
                const t = cyc / 0.86;
                const px = -3.5 + t * (drainX + 3.5);
                const pz = fd.z + (drainZ - fd.z) * Math.pow(t, 1.8);
                const py = getTileSurfaceY(px, pz) + 0.055;
                return (
                  <mesh key={`flow-${i}`} position={[px, py, pz]} scale={[1.45, 0.72, 0.9]}>
                    <sphereGeometry args={[0.075, 12, 10]} />
                    <meshStandardMaterial
                      color="#38BDF8"
                      emissive="#0EA5E9"
                      emissiveIntensity={0.55}
                      transparent
                      opacity={0.82 * oneWayFlow}
                      roughness={0.08}
                    />
                  </mesh>
                );
              } else {
                const t = (cyc - 0.86) / 0.14;
                return (
                  <mesh key={`flow-${i}`} position={[drainX, 0.14 - t * 0.45, drainZ]}>
                    <sphereGeometry args={[0.068, 10, 8]} />
                    <meshStandardMaterial
                      color="#38BDF8"
                      emissive="#0EA5E9"
                      emissiveIntensity={0.65}
                      transparent
                      opacity={0.85 * oneWayFlow}
                    />
                  </mesh>
                );
              }
            })}
          </group>
        )}

        {/* ============================================================ */}
        {/* 11. SCENE 6: WATERPASS MAGNET ALUMINIUM DI ATAS KERAMIK       */}
        {/* ============================================================ */}
        {waterpassDrop > 0.02 && (
          <Waterpass3D
            position={[0.1, wpSurfaceY + wpDropLift, -0.32]}
            rotation={[0, 0, activeSlopeRad]}
            scale={1.15}
            bubbleOffset={vialBubble}
            vialGlow={1.35}
            laserProgress={laserLine}
          />
        )}
      </group>

      {/* ============================================================ */}
      {/* 12. LATAR REDUP GELAP + TURNTABLE 3D WATERPASS (SCENE 7B)    */}
      {/* ============================================================ */}
      {ctaMix > 0.01 && (
        <group>
          {/* Plane gelap atmosferik meredupkan diorama latar belakang */}
          <mesh position={ctaBasis.bgPos} rotation={ctaBasis.bgRot}>
            <planeGeometry args={[28, 36]} />
            <meshBasicMaterial color="#05080D" transparent opacity={ctaMix * 0.87} depthWrite={false} />
          </mesh>

          {/* Lampu studio khusus menyorot bodi aluminium & vial hijau neon */}
          <pointLight position={ctaBasis.lightPos} intensity={ctaMix * 18} distance={15} color="#FFFBEB" />

          {/* Turntable Waterpass Magnet Aluminium berputar elegan di atas-tengah */}
          <group position={ctaBasis.wpPos} rotation={[0.24, 0, 0]} scale={ctaMix * 1.08}>
            {/* Piringan turntable gelap + cincin neon amber */}
            <mesh position={[0, -0.36, 0]}>
              <cylinderGeometry args={[1.38, 1.46, 0.07, 48]} />
              <meshStandardMaterial color="#111827" roughness={0.35} metalness={0.55} />
            </mesh>
            <mesh position={[0, -0.325, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.41, 0.024, 12, 56]} />
              <meshStandardMaterial color="#F59E0B" emissive="#F59E0B" emissiveIntensity={0.9} />
            </mesh>

            {/* Model 3D Waterpass Magnet Aluminium berputar halus */}
            <Waterpass3D
              position={[0, -0.14, 0]}
              rotation={[0.08, frame * 0.038, 0.04]}
              scale={1.0}
              bubbleOffset={Math.sin(frame * 0.06) * 0.16}
              vialGlow={1.75}
              laserProgress={0}
            />
          </group>
        </group>
      )}
    </group>
  );
};
