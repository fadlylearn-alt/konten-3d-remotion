import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getBridgeRoadTexture,
  getCaissonConcreteTexture,
  getTowerSteelTexture,
  V65_COLORS,
} from './textures';

export const BRIDGE_DIMS = {
  WATER_Y: 0,
  SEABED_Y: -4.2,
  CAISSON_TOP_Y: 1.0,
  CAISSON_BOT_Y: -7.4,
  CAISSON_R: 2.35,
  DECK_Y: 3.85,
  DECK_TOP_Y: 4.35, // DECK_Y (3.85) + slab offset (0.42) + half slab thickness (0.08)
  TOWER_H: 15.2,
  SADDLE_Y: 16.2, // 1.0 + 15.2 (proporsional 283 M)
  NORTH_TOWER_X: -11.5,
  SOUTH_TOWER_BASE_X: 11.5,
  NORTH_ANCHOR_X: -26.5,
  SOUTH_ANCHOR_BASE_X: 26.5,
  ANCHOR_SADDLE_Y: 5.25, // >= DECK_TOP_Y + 0.90 (kabel samping bebas menembus dek!)
  LEG_BASE_Z: 1.65,
  LEG_TOP_Z: 1.08,
  DECK_HALF_Z: 1.32,
} as const;

type V3 = [number, number, number];

/** Helper zero-leak untuk merender segmen silinder/batang lurus di antara dua titik 3D. */
const BeamBetween: React.FC<{
  a: V3;
  b: V3;
  radius: number;
  color: string;
  metalness?: number;
  roughness?: number;
  emissive?: string;
  emissiveIntensity?: number;
}> = ({ a, b, radius, color, metalness = 0.35, roughness = 0.48, emissive, emissiveIntensity = 0 }) => {
  const { pos, quat, len } = useMemo(() => {
    const va = new THREE.Vector3(a[0], a[1], a[2]);
    const vb = new THREE.Vector3(b[0], b[1], b[2]);
    const mid = va.clone().add(vb).multiplyScalar(0.5);
    const dir = vb.clone().sub(va);
    const length = dir.length();
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      length > 0.0001 ? dir.normalize() : new THREE.Vector3(0, 1, 0)
    );
    return { pos: [mid.x, mid.y, mid.z] as V3, quat: q, len: Math.max(0.001, length) };
  }, [a[0], a[1], a[2], b[0], b[1], b[2]]);

  return (
    <mesh position={pos} quaternion={quat}>
      <cylinderGeometry args={[radius, radius, len, 6]} />
      <meshStandardMaterial
        color={color}
        metalness={metalness}
        roughness={roughness}
        emissive={emissive ?? '#000000'}
        emissiveIntensity={emissiveIntensity}
      />
    </mesh>
  );
};

/** Evaluasi tinggi parabola kabel utama di antara dua titik X. */
function mainCableY(x: number, leftX: number, rightX: number, midSagY: number): number {
  const midX = (leftX + rightX) * 0.5;
  const half = Math.max(0.01, (rightX - leftX) * 0.5);
  const u = (x - midX) / half;
  return midSagY + (BRIDGE_DIMS.SADDLE_Y - midSagY) * u * u;
}

function sideCableY(x: number, towerX: number, anchorX: number): number {
  const t = (x - anchorX) / (towerX - anchorX);
  const tc = Math.max(0, Math.min(1, t));
  return BRIDGE_DIMS.ANCHOR_SADDLE_Y + (BRIDGE_DIMS.SADDLE_Y - BRIDGE_DIMS.ANCHOR_SADDLE_Y) * Math.pow(tc, 1.45);
}

/** Menara Baja Rangka Silang (X-braced) Ikonik Akashi Kaikyo + Caisson + TMD Cutaway Internal. */
const AkashiTower: React.FC<{
  x: number;
  swayRad: number;
  greenStableMix: number;
  stressMix: number;
  tmdOpenMix: number;
  tmdOffset: number;
  caissonGlowMix: number;
  beaconBlink: number;
}> = ({ x, swayRad, greenStableMix, stressMix, tmdOpenMix, tmdOffset, caissonGlowMix, beaconBlink }) => {
  const steelTex = getTowerSteelTexture();
  const caissonTex = getCaissonConcreteTexture();

  const caissonH = BRIDGE_DIMS.CAISSON_TOP_Y - BRIDGE_DIMS.CAISSON_BOT_Y;
  const caissonCenterY = (BRIDGE_DIMS.CAISSON_TOP_Y + BRIDGE_DIMS.CAISSON_BOT_Y) * 0.5;

  const steelColor = useMemo(() => {
    const c = new THREE.Color(V65_COLORS.towerSteel);
    c.lerp(new THREE.Color('#F59E0B'), stressMix * 0.52);
    c.lerp(new THREE.Color(V65_COLORS.stableGreen), greenStableMix * 0.65);
    return c.getStyle();
  }, [stressMix, greenStableMix]);

  const steelEmissive = useMemo(() => {
    if (greenStableMix > 0.05) return V65_COLORS.stableGreen;
    if (stressMix > 0.05) return '#F59E0B';
    return '#000000';
  }, [stressMix, greenStableMix]);
  const steelEmissiveInt = Math.max(greenStableMix * 0.48, stressMix * 0.25);

  const legZ = (localY: number) =>
    BRIDGE_DIMS.LEG_BASE_Z + (BRIDGE_DIMS.LEG_TOP_Z - BRIDGE_DIMS.LEG_BASE_Z) * (localY / BRIDGE_DIMS.TOWER_H);

  // 4 tingkat rangka X-bracing khas Akashi Kaikyo
  const tiers: [number, number][] = [
    [0.6, 3.8],
    [4.1, 7.6],
    [7.9, 11.4],
    [11.7, 14.85],
  ];

  const legAngle = Math.atan2(BRIDGE_DIMS.LEG_BASE_Z - BRIDGE_DIMS.LEG_TOP_Z, BRIDGE_DIMS.TOWER_H);
  const legLen = Math.hypot(BRIDGE_DIMS.LEG_BASE_Z - BRIDGE_DIMS.LEG_TOP_Z, BRIDGE_DIMS.TOWER_H) + 0.1;

  return (
    <group position={[x, 0, 0]}>
      {/* Fondasi Caisson Silinder Beton Raksasa */}
      <mesh position={[0, caissonCenterY, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[BRIDGE_DIMS.CAISSON_R, BRIDGE_DIMS.CAISSON_R + 0.18, caissonH, 20]} />
        <meshStandardMaterial map={caissonTex} roughness={0.86} metalness={0.05} />
      </mesh>
      {/* Topi pedestal atas caisson */}
      <mesh position={[0, BRIDGE_DIMS.CAISSON_TOP_Y - 0.12, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[BRIDGE_DIMS.CAISSON_R + 0.2, BRIDGE_DIMS.CAISSON_R + 0.12, 0.36, 20]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.78} />
      </mesh>
      {/* Garis pengaman kuning di atas air */}
      <mesh position={[0, 0.28, 0]}>
        <cylinderGeometry args={[BRIDGE_DIMS.CAISSON_R + 0.05, BRIDGE_DIMS.CAISSON_R + 0.05, 0.18, 20]} />
        <meshStandardMaterial color="#F59E0B" roughness={0.6} />
      </mesh>

      {/* Cincin cengkeraman hijau saat menyorot fondasi beton di Scene 3 */}
      {caissonGlowMix > 0.02 && (
        <group>
          {[-4.6, -5.8, -6.9].map((ry, i) => (
            <mesh key={i} position={[0, ry, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[BRIDGE_DIMS.CAISSON_R + 0.38, 0.1, 8, 28]} />
              <meshStandardMaterial
                color="#A7F3D0"
                emissive={V65_COLORS.stableGreen}
                emissiveIntensity={1.6 * caissonGlowMix}
                transparent
                opacity={0.9 * caissonGlowMix}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* Struktur Menara Baja 283 M (bisa berayun elastis di sumbu Z pada dasar menara!) */}
      <group position={[0, BRIDGE_DIMS.CAISSON_TOP_Y, 0]} rotation={[0, 0, swayRad]}>
        {/* Sepatu baja dasar kaki menara */}
        {[-1, 1].map((side) => (
          <mesh key={`base-${side}`} position={[0, 0.28, side * BRIDGE_DIMS.LEG_BASE_Z]} castShadow>
            <boxGeometry args={[1.45, 0.56, 1.15]} />
            <meshStandardMaterial color={V65_COLORS.towerSteelDark} metalness={0.45} roughness={0.46} />
          </mesh>
        ))}

        {/* Dua Kaki Baja Kembar Tirus */}
        {[-1, 1].map((side) => {
          const midZ = side * (BRIDGE_DIMS.LEG_BASE_Z + BRIDGE_DIMS.LEG_TOP_Z) * 0.5;
          return (
            <mesh
              key={`leg-${side}`}
              position={[0, BRIDGE_DIMS.TOWER_H * 0.5, midZ]}
              rotation={[-side * legAngle, 0, 0]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[0.98, legLen, 0.72]} />
              <meshStandardMaterial
                map={steelTex}
                color={steelColor}
                metalness={0.38}
                roughness={0.42}
                emissive={steelEmissive}
                emissiveIntensity={steelEmissiveInt}
              />
            </mesh>
          );
        })}

        {/* Rangka Silang X-Bracing 4 Tingkat + Balok Portal Horizontal */}
        {tiers.map(([y0, y1], idx) => {
          const z0 = legZ(y0);
          const z1 = legZ(y1);
          const ym = (y0 + y1) * 0.5;
          const zm = legZ(ym);
          return (
            <group key={`tier-${idx}`}>
              {/* Balok portal atas */}
              <mesh position={[0, y1, 0]} castShadow>
                <boxGeometry args={[0.62, 0.36, z1 * 2]} />
                <meshStandardMaterial
                  color={steelColor}
                  metalness={0.42}
                  roughness={0.44}
                  emissive={steelEmissive}
                  emissiveIntensity={steelEmissiveInt}
                />
              </mesh>
              {/* Balok portal bawah untuk bay teratas/dek */}
              {(idx === 0 || idx === 1) && (
                <mesh position={[0, y0, 0]} castShadow>
                  <boxGeometry args={[0.68, 0.38, z0 * 2]} />
                  <meshStandardMaterial
                    color={V65_COLORS.towerSteelDark}
                    metalness={0.44}
                    roughness={0.46}
                  />
                </mesh>
              )}
              {/* Diagonal X-braces di sisi depan (+X) & belakang (-X) */}
              {[-0.22, 0.22].map((ox, si) => (
                <React.Fragment key={si}>
                  <BeamBetween
                    a={[ox, y0, -z0]}
                    b={[ox, y1, z1]}
                    radius={0.11}
                    color={steelColor}
                    emissive={steelEmissive}
                    emissiveIntensity={steelEmissiveInt}
                  />
                  <BeamBetween
                    a={[ox, y0, z0]}
                    b={[ox, y1, -z1]}
                    radius={0.11}
                    color={steelColor}
                    emissive={steelEmissive}
                    emissiveIntensity={steelEmissiveInt}
                  />
                </React.Fragment>
              ))}
              {/* Hub plat tengah silang X */}
              <mesh position={[0, ym, 0]}>
                <boxGeometry args={[0.56, 0.28, 0.28]} />
                <meshStandardMaterial color={V65_COLORS.towerSteelLight} metalness={0.5} roughness={0.36} />
              </mesh>
              {/* Aksen kisi samping di bay tengah */}
              <mesh position={[0, ym, zm + 0.38]}>
                <boxGeometry args={[0.55, 0.08, 0.08]} />
                <meshStandardMaterial color={V65_COLORS.towerSteelDark} metalness={0.5} roughness={0.4} />
              </mesh>
            </group>
          );
        })}

        {/* Sadel Kabel Utama di Puncak Menara */}
        {[-1, 1].map((side) => (
          <group key={`saddle-${side}`} position={[0, BRIDGE_DIMS.TOWER_H + 0.08, side * BRIDGE_DIMS.LEG_TOP_Z]}>
            <mesh castShadow>
              <boxGeometry args={[1.15, 0.44, 0.78]} />
              <meshStandardMaterial color={V65_COLORS.towerSteelDark} metalness={0.55} roughness={0.36} />
            </mesh>
            {/* Lampu suar penerbangan merah */}
            <mesh position={[0, 0.48, 0]}>
              <cylinderGeometry args={[0.04, 0.05, 0.55, 6]} />
              <meshStandardMaterial color="#CBD5E1" metalness={0.6} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.78, 0]}>
              <sphereGeometry args={[0.13, 10, 8]} />
              <meshStandardMaterial
                color="#FCA5A5"
                emissive={V65_COLORS.beaconRed}
                emissiveIntensity={1.2 + beaconBlink * 1.4}
              />
            </mesh>
          </group>
        ))}

        {/* Cutaway Peredam Getaran Internal (TMD) — Kompak & tertanam rapat pada penampang menara (offset >= 0.04 bebas Z-fighting) */}
        {tmdOpenMix > 0.02 && (() => {
          const clampedOffset = Math.max(-0.56, Math.min(0.56, tmdOffset));
          return (
            <group position={[0.0, 9.65, 1.68]}>
              {/* Pelat penahan tertanam rapat ke muka kaki menara (z=1.65) tanpa celah udara */}
              <mesh position={[0, 0, -0.02]}>
                <boxGeometry args={[2.06 * tmdOpenMix, 1.56, 0.06]} />
                <meshStandardMaterial color="#0F172A" roughness={0.74} metalness={0.32} />
              </mesh>
              {/* Dinding dalam ruang peredam */}
              <mesh position={[0, 0, 0.03]}>
                <boxGeometry args={[1.94 * tmdOpenMix, 1.44, 0.04]} />
                <meshStandardMaterial color="#1E293B" roughness={0.68} metalness={0.36} />
              </mesh>
              {/* Bingkai atas, bawah, kiri, kanan */}
              <mesh position={[0, 0.78, 0.07]}>
                <boxGeometry args={[2.12 * tmdOpenMix, 0.09, 0.14]} />
                <meshStandardMaterial
                  color={greenStableMix > 0.4 ? '#6EE7B7' : '#FDE047'}
                  emissive={greenStableMix > 0.4 ? V65_COLORS.stableGreen : '#F59E0B'}
                  emissiveIntensity={1.05}
                />
              </mesh>
              <mesh position={[0, -0.78, 0.07]}>
                <boxGeometry args={[2.12 * tmdOpenMix, 0.09, 0.14]} />
                <meshStandardMaterial
                  color={greenStableMix > 0.4 ? '#6EE7B7' : '#FDE047'}
                  emissive={greenStableMix > 0.4 ? V65_COLORS.stableGreen : '#F59E0B'}
                  emissiveIntensity={1.05}
                />
              </mesh>
              <mesh position={[-1.02 * tmdOpenMix, 0, 0.07]}>
                <boxGeometry args={[0.09, 1.64, 0.14]} />
                <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
              </mesh>
              <mesh position={[1.02 * tmdOpenMix, 0, 0.07]}>
                <boxGeometry args={[0.09, 1.64, 0.14]} />
                <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
              </mesh>
              {/* Rel baja ganda */}
              <mesh position={[0, -0.28, 0.09]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.038, 0.038, 1.88 * tmdOpenMix, 8]} />
                <meshStandardMaterial color="#94A3B8" metalness={0.7} roughness={0.28} />
              </mesh>
              <mesh position={[0, 0.28, 0.09]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.038, 0.038, 1.88 * tmdOpenMix, 8]} />
                <meshStandardMaterial color="#94A3B8" metalness={0.7} roughness={0.28} />
              </mesh>
              {/* Pegas kiri & kanan */}
              <BeamBetween
                a={[-0.92 * tmdOpenMix, 0, 0.12]}
                b={[clampedOffset - 0.24, 0, 0.12]}
                radius={0.042}
                color="#38BDF8"
                emissive="#0284C7"
                emissiveIntensity={0.8}
              />
              <BeamBetween
                a={[0.92 * tmdOpenMix, 0, 0.12]}
                b={[clampedOffset + 0.24, 0, 0.12]}
                radius={0.042}
                color="#38BDF8"
                emissive="#0284C7"
                emissiveIntensity={0.8}
              />
              {/* Blok Massa Peredam Getaran (TMD) counter-phase */}
              <mesh position={[clampedOffset, 0, 0.15]} scale={[tmdOpenMix, 1, 1]}>
                <boxGeometry args={[0.56, 0.84, 0.24]} />
                <meshStandardMaterial
                  color={greenStableMix > 0.4 ? '#34D399' : '#FACC15'}
                  metalness={0.55}
                  roughness={0.28}
                  emissive={greenStableMix > 0.4 ? V65_COLORS.stableGreen : '#F59E0B'}
                  emissiveIntensity={0.9}
                />
              </mesh>
            </group>
          );
        })()}
      </group>
    </group>
  );
};

/** Anchorage Beton Raksasa di daratan Kobe & Pulau Awaji. */
const AnchorageBlock: React.FC<{ x: number; mirror?: boolean }> = ({ x, mirror = false }) => (
  <group position={[x, 1.5, 0]} scale={[mirror ? -1 : 1, 1, 1]}>
    <mesh castShadow receiveShadow>
      <boxGeometry args={[4.4, 3.8, 3.6]} />
      <meshStandardMaterial color={V65_COLORS.anchorageConcrete} roughness={0.88} />
    </mesh>
    <mesh position={[1.25, 2.35, 0]} castShadow>
      <boxGeometry args={[2.0, 2.8, 3.1]} />
      <meshStandardMaterial color="#B5B8B2" roughness={0.84} />
    </mesh>
    {/* Penambat baja untuk dua kabel utama (world y = 1.5 + 3.75 = 5.25 === ANCHOR_SADDLE_Y) */}
    {[-1, 1].map((side) => (
      <mesh key={side} position={[0.0, 3.75, side * BRIDGE_DIMS.LEG_TOP_Z]}>
        <boxGeometry args={[0.9, 0.56, 0.56]} />
        <meshStandardMaterial color={V65_COLORS.towerSteelDark} metalness={0.5} roughness={0.42} />
      </mesh>
    ))}
  </group>
);

/** Segmen dek rangka baja modular (steel truss deck) untuk konstruksi & revisi +1 M. */
const TrussDeckSegment: React.FC<{
  x: number;
  y: number;
  width: number;
  isClosure?: boolean;
  closureGlow?: number;
  lampGlow: number;
}> = ({ x, y, width, isClosure = false, closureGlow = 0, lampGlow }) => {
  const roadTex = getBridgeRoadTexture();
  const baseColor = isClosure ? '#38BDF8' : V65_COLORS.deckTruss;
  const emColor = isClosure ? '#38BDF8' : '#000000';
  const emInt = isClosure ? 0.65 + closureGlow * 1.15 : 0;

  return (
    <group position={[x, y, 0]}>
      {/* Pelat jalan aspal atas */}
      <mesh position={[0, 0.42, 0]} receiveShadow>
        <boxGeometry args={[width, 0.16, BRIDGE_DIMS.DECK_HALF_Z * 2]} />
        <meshStandardMaterial
          map={isClosure ? undefined : roadTex}
          color={isClosure ? '#FACC15' : undefined}
          emissive={isClosure ? '#FACC15' : '#000000'}
          emissiveIntensity={isClosure ? 0.55 + closureGlow * 0.9 : 0}
          roughness={0.78}
        />
      </mesh>
      {/* Gelagar rangka bawah */}
      <mesh position={[0, -0.34, 0]}>
        <boxGeometry args={[width, 0.14, BRIDGE_DIMS.DECK_HALF_Z * 1.92]} />
        <meshStandardMaterial color={baseColor} metalness={0.42} roughness={0.46} emissive={emColor} emissiveIntensity={emInt} />
      </mesh>
      {/* Rangka truss sisi depan (+Z) & belakang (-Z) */}
      {[-1, 1].map((side) => (
        <group key={side} position={[0, 0.04, side * BRIDGE_DIMS.DECK_HALF_Z]}>
          <mesh position={[0, 0.34, 0]}>
            <boxGeometry args={[width, 0.1, 0.1]} />
            <meshStandardMaterial color={baseColor} metalness={0.45} roughness={0.42} emissive={emColor} emissiveIntensity={emInt} />
          </mesh>
          <mesh position={[0, -0.34, 0]}>
            <boxGeometry args={[width, 0.1, 0.1]} />
            <meshStandardMaterial color={baseColor} metalness={0.45} roughness={0.42} emissive={emColor} emissiveIntensity={emInt} />
          </mesh>
          {/* Tiang vertikal & diagonal ringan */}
          <BeamBetween a={[-width * 0.46, -0.32, 0]} b={[0, 0.32, 0]} radius={0.055} color={baseColor} emissive={emColor} emissiveIntensity={emInt} />
          <BeamBetween a={[0, 0.32, 0]} b={[width * 0.46, -0.32, 0]} radius={0.055} color={baseColor} emissive={emColor} emissiveIntensity={emInt} />
        </group>
      ))}
      {/* Lampu jalan dek keemasan di Golden Hour */}
      {lampGlow > 0.05 && (
        <mesh position={[0, 0.85, BRIDGE_DIMS.DECK_HALF_Z + 0.04]}>
          <sphereGeometry args={[0.1, 8, 6]} />
          <meshStandardMaterial color="#FEF08A" emissive="#FACC15" emissiveIntensity={1.3 * lampGlow} />
        </mesh>
      )}
    </group>
  );
};

/**
 * Seluruh Struktur Jembatan Akashi Kaikyo 1995 (Dinamis tanpa bocor memori geometri!).
 */
export const AkashiBridge3D: React.FC<{
  frame: number;
  southShift: number;
  southSwayRad: number;
  northSwayRad: number;
  towerGreenMix: number;
  towerStressMix: number;
  tmdOpenMix: number;
  tmdOffset: number;
  caissonGlowMix: number;
  hangerProgress: number;
  deckProgress: number;
  closureDropProgress: number;
  closureGlow: number;
  shiftArrowMix: number;
  spanArrowMix: number;
  goldMix: number;
}> = ({
  frame,
  southShift,
  southSwayRad,
  northSwayRad,
  towerGreenMix,
  towerStressMix,
  tmdOpenMix,
  tmdOffset,
  caissonGlowMix,
  hangerProgress,
  deckProgress,
  closureDropProgress,
  closureGlow,
  shiftArrowMix,
  spanArrowMix,
  goldMix,
}) => {
  const northX = BRIDGE_DIMS.NORTH_TOWER_X;
  const southX = BRIDGE_DIMS.SOUTH_TOWER_BASE_X + southShift;
  const northAnchorX = BRIDGE_DIMS.NORTH_ANCHOR_X;
  const southAnchorX = BRIDGE_DIMS.SOUTH_ANCHOR_BASE_X + southShift;

  // Titik terendah parabola kabel utama (sag vertex) selalu jelas di atas DECK_TOP_Y (4.35)!
  // Pre-quake: midSagY = 5.40 (+1.05 di atas DECK_TOP_Y), Post-quake: midSagY = 5.60 (+1.25 di atas DECK_TOP_Y).
  const midSagY = BRIDGE_DIMS.DECK_TOP_Y + 1.05 + (southShift / 2.6) * 0.2;

  // Daftar titik kabel utama kiri-tengah-kanan
  const mainSegments = useMemo(() => {
    const segs: { a: V3; b: V3 }[] = [];
    const midCount = 16;
    const sideCount = 7;

    // Side span Kobe
    for (let i = 0; i < sideCount; i++) {
      const x0 = northAnchorX + ((northX - northAnchorX) * i) / sideCount;
      const x1 = northAnchorX + ((northX - northAnchorX) * (i + 1)) / sideCount;
      segs.push({ a: [x0, sideCableY(x0, northX, northAnchorX), 0], b: [x1, sideCableY(x1, northX, northAnchorX), 0] });
    }
    // Center span
    for (let i = 0; i < midCount; i++) {
      const x0 = northX + ((southX - northX) * i) / midCount;
      const x1 = northX + ((southX - northX) * (i + 1)) / midCount;
      segs.push({ a: [x0, mainCableY(x0, northX, southX, midSagY), 0], b: [x1, mainCableY(x1, northX, southX, midSagY), 0] });
    }
    // Side span Awaji
    for (let i = 0; i < sideCount; i++) {
      const x0 = southX + ((southAnchorX - southX) * i) / sideCount;
      const x1 = southX + ((southAnchorX - southX) * (i + 1)) / sideCount;
      segs.push({ a: [x0, sideCableY(x0, southX, southAnchorX), 0], b: [x1, sideCableY(x1, southX, southAnchorX), 0] });
    }
    return segs;
  }, [northX, southX, northAnchorX, southAnchorX, midSagY]);

  // Posisi kabel penggantung vertikal (hanger cables) di bentang tengah
  const hangerXs = useMemo(() => {
    const list: number[] = [];
    const count = 13;
    for (let i = 1; i < count; i++) {
      list.push(northX + ((southX - northX) * i) / count);
    }
    return list;
  }, [northX, southX]);

  // Segmen dek rangka baja (8 segmen normal + 1 segmen closure tengah biru-emas) — menyambung 100% rapat tanpa celah!
  const centerX = (northX + southX) * 0.5;
  const spanLen = southX - northX;
  const closureW = 2.65;
  const sideDeckSlots = useMemo(() => {
    // 4 segmen dari Utara ke Tengah, 4 segmen dari Selatan ke Tengah + 3 segmen side span per sisi
    const slots: { x: number; w: number; delay: number }[] = [];
    const halfUsable = (spanLen - closureW) * 0.5;
    const perHalf = 4;
    const segW = halfUsable / perHalf;
    for (let i = 0; i < perHalf; i++) {
      slots.push({ x: northX + segW * (i + 0.5), w: segW, delay: i * 0.14 });
      slots.push({ x: southX - segW * (i + 0.5), w: segW, delay: i * 0.14 });
    }
    // Side span decks (tutup rapat 100% dari anchorage ke menara)
    const sideW = (northX - northAnchorX) / 3;
    for (let i = 0; i < 3; i++) {
      slots.push({ x: northX - sideW * (i + 0.5), w: sideW, delay: i * 0.1 });
      slots.push({ x: southX + sideW * (i + 0.5), w: sideW, delay: i * 0.1 });
    }
    return slots;
  }, [northX, southX, northAnchorX, spanLen]);

  // Status kunci penuh dek jembatan: kendaraan HANYA muncul setelah semua segmen + closure terkunci rata di DECK_Y!
  const isDeckFullyConnected = deckProgress >= 0.999 && closureDropProgress >= 0.999;
  const closureEase = 1 - Math.pow(1 - closureDropProgress, 3);
  const centerSegmentY = BRIDGE_DIMS.DECK_Y + (1 - closureEase) * 5.2;

  const beaconBlink = Math.max(0, Math.sin(frame * 0.24));
  const carProgressA = ((frame * 0.008) % 1);
  const carProgressB = (((frame * 0.0065) + 0.45) % 1);

  return (
    <group>
      {/* Anchorage Kobe & Awaji */}
      <AnchorageBlock x={northAnchorX} />
      <AnchorageBlock x={southAnchorX} mirror />

      {/* Menara Utara (Kobe, tetap) */}
      <AkashiTower
        x={northX}
        swayRad={northSwayRad}
        greenStableMix={0}
        stressMix={towerStressMix * 0.55}
        tmdOpenMix={0}
        tmdOffset={0}
        caissonGlowMix={0}
        beaconBlink={beaconBlink}
      />

      {/* Menara Selatan (Awaji, bergeser +1 M & hero TMD cutaway di Scene 3!) */}
      <AkashiTower
        x={southX}
        swayRad={southSwayRad}
        greenStableMix={towerGreenMix}
        stressMix={towerStressMix}
        tmdOpenMix={tmdOpenMix}
        tmdOffset={tmdOffset}
        caissonGlowMix={caissonGlowMix}
        beaconBlink={beaconBlink}
      />

      {/* Dua Kabel Gantung Utama (dinamis selalu menempel di puncak sadel & anchorage!) */}
      {[-1, 1].map((side) => (
        <group key={`cable-${side}`} position={[0, 0, side * BRIDGE_DIMS.LEG_TOP_Z]}>
          {mainSegments.map((seg, i) => (
            <BeamBetween
              key={i}
              a={seg.a}
              b={seg.b}
              radius={0.14}
              color={V65_COLORS.cableSteel}
              metalness={0.55}
              roughness={0.32}
              emissive={towerStressMix > 0.3 ? '#F59E0B' : '#000000'}
              emissiveIntensity={towerStressMix * 0.35}
            />
          ))}
        </group>
      ))}

      {/* Kabel Penggantung Vertikal (Hangers) turun lurus dari kabel utama tepat ke sisi atas dek (DECK_TOP_Y) */}
      {hangerProgress > 0.02 &&
        [-1, 1].map((side) => (
          <group key={`hangers-${side}`} position={[0, 0, side * BRIDGE_DIMS.LEG_TOP_Z]}>
            {hangerXs.map((hx, i) => {
              const topY = mainCableY(hx, northX, southX, midSagY);
              const targetBotY = BRIDGE_DIMS.DECK_TOP_Y;
              const curBotY = topY - (topY - targetBotY) * hangerProgress;
              return (
                <BeamBetween
                  key={i}
                  a={[hx, topY, 0]}
                  b={[hx, curBotY, 0]}
                  radius={0.042}
                  color="#CBD5E1"
                  metalness={0.5}
                  roughness={0.36}
                />
              );
            })}
          </group>
        ))}

      {/* Segmen Dek Rangka Baja Meluncur Naik & Terpasang di Scene 4 */}
      {deckProgress > 0.01 &&
        sideDeckSlots.map((slot, i) => {
          const localT = Math.max(0, Math.min(1, (deckProgress - slot.delay) / 0.48));
          if (localT <= 0.01) return null;
          const eased = 1 - Math.pow(1 - localT, 3);
          const yPos = BRIDGE_DIMS.WATER_Y + 0.35 + (BRIDGE_DIMS.DECK_Y - (BRIDGE_DIMS.WATER_Y + 0.35)) * eased;
          return (
            <TrussDeckSegment
              key={i}
              x={slot.x}
              y={yPos}
              width={slot.w}
              lampGlow={goldMix}
            />
          );
        })}

      {/* Segmen Penyambung Tengah (+1 M Closure Truss) TURUN PRESISI & TERKUNCI RATA di DECK_Y (3.85)! */}
      {closureDropProgress > 0.01 && (
        <TrussDeckSegment
          x={centerX}
          y={centerSegmentY}
          width={closureW}
          isClosure={closureGlow > 0.02}
          closureGlow={closureGlow}
          lampGlow={goldMix}
        />
      )}

      {/* Mobil mungil low-poly HANYA melintas setelah seluruh dek (termasuk segmen tengah) tersambung rapat sempurna! */}
      {isDeckFullyConnected && goldMix > 0.05 && (
        <group>
          <mesh position={[northAnchorX + (southAnchorX - northAnchorX) * carProgressA, BRIDGE_DIMS.DECK_TOP_Y + 0.14, 0.52]}>
            <boxGeometry args={[0.9, 0.28, 0.38]} />
            <meshStandardMaterial color="#FEF08A" emissive="#FACC15" emissiveIntensity={0.85} />
          </mesh>
          <mesh position={[southAnchorX - (southAnchorX - northAnchorX) * carProgressB, BRIDGE_DIMS.DECK_TOP_Y + 0.14, -0.52]}>
            <boxGeometry args={[0.9, 0.28, 0.38]} />
            <meshStandardMaterial color="#FCA5A5" emissive="#EF4444" emissiveIntensity={0.85} />
          </mesh>
        </group>
      )}

      {/* Indikator 3D Pergeseran Menara +1 METER (Scene 2 Cutaway) */}
      {shiftArrowMix > 0.02 && (
        <group position={[0, 2.35, 2.65]}>
          {/* Garis referensi sumbu awal menara selatan (putus-putus vertikal tipis) */}
          <mesh position={[BRIDGE_DIMS.SOUTH_TOWER_BASE_X, 1.4, 0]}>
            <boxGeometry args={[0.12, 8.2, 0.12]} />
            <meshStandardMaterial color="#FEF08A" emissive="#FACC15" emissiveIntensity={1.1} transparent opacity={0.85 * shiftArrowMix} />
          </mesh>
          {/* Panah horizontal merah-emas menunjukkan tarikan pergeseran */}
          {southShift > 0.15 && (
            <group>
              <mesh position={[BRIDGE_DIMS.SOUTH_TOWER_BASE_X + southShift * 0.5, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.18, 0.18, southShift, 8]} />
                <meshStandardMaterial color="#FCA5A5" emissive={V65_COLORS.faultRed} emissiveIntensity={1.35} />
              </mesh>
              <mesh position={[BRIDGE_DIMS.SOUTH_TOWER_BASE_X + southShift + 0.22, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
                <coneGeometry args={[0.48, 0.92, 8]} />
                <meshStandardMaterial color="#FDE047" emissive="#F59E0B" emissiveIntensity={1.45} />
              </mesh>
            </group>
          )}
        </group>
      )}

      {/* Indikator 3D Revisi Bentang Tengah 1.990 M -> 1.991 M (Scene 4) */}
      {spanArrowMix > 0.02 && (
        <group position={[0, BRIDGE_DIMS.DECK_Y + 4.2, 2.15]}>
          {/* Garis ukur bentang tengah berpendar biru-emas */}
          <mesh position={[centerX, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.12, 0.12, spanLen - 1.2, 8]} />
            <meshStandardMaterial
              color="#7DD3FC"
              emissive="#38BDF8"
              emissiveIntensity={1.25 * spanArrowMix}
              transparent
              opacity={spanArrowMix}
            />
          </mesh>
          {/* Ujung panah kiri & kanan */}
          <mesh position={[northX + 0.55, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <coneGeometry args={[0.38, 0.85, 8]} />
            <meshStandardMaterial color="#FDE047" emissive="#FACC15" emissiveIntensity={1.3} transparent opacity={spanArrowMix} />
          </mesh>
          <mesh position={[southX - 0.55, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <coneGeometry args={[0.38, 0.85, 8]} />
            <meshStandardMaterial color="#FDE047" emissive="#FACC15" emissiveIntensity={1.3} transparent opacity={spanArrowMix} />
          </mesh>
        </group>
      )}
    </group>
  );
};
