import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  CutawaySectionFrameV4,
  FakeAoShadow,
  HumanScaleSilhouetteV4,
} from '../../components/v4';
import { getSoffitColor, getStressHeatmapColor, Vec3 } from '../../utils/v4Realism';
import { StormRainAndWindV4 } from './TaipeiEnvironment3D';
import {
  getAtriumConcreteMaps,
  getCableStrandMaps,
  getFloorScaleGaugeTexture,
  getGoldDamperPlateMaps,
  getMegaColumnSteelMaps,
  getStormSkyTexture,
  getTaipeiGlassMaps,
  V76_COLORS,
} from './textures';

/** Helper orientasi silinder/komponen presisi di antara dua titik 3D (100% deterministik). */
function computeSegmentTransform(from: Vec3, to: Vec3): {
  pos: Vec3;
  quat: THREE.Quaternion;
  length: number;
} {
  const a = new THREE.Vector3(from[0], from[1], from[2]);
  const b = new THREE.Vector3(to[0], to[1], to[2]);
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const dir = b.clone().sub(a);
  const length = Math.max(0.01, dir.length());
  const quat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.normalize(),
  );
  return { pos: [mid.x, mid.y, mid.z], quat, length };
}

/** Siluet mobil sedan ramping non-balok untuk jangkar skala manusia `660 TON ≈ 440 MOBIL`. */
const SedanSilhouetteV4: React.FC<{
  position: Vec3;
  rotationY?: number;
  color?: string;
  scale?: number;
}> = ({ position, rotationY = 0, color = '#475569', scale = 1 }) => (
  <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
    <FakeAoShadow position={[0, 0.015, 0]} width={1.9} depth={0.95} opacity={0.48} />
    {/* Bodi bawah ramping */}
    <mesh position={[0, 0.28, 0]} castShadow>
      <boxGeometry args={[1.65, 0.24, 0.68]} />
      <meshStandardMaterial color={color} roughness={0.34} metalness={0.62} />
    </mesh>
    {/* Kabin miring aerodinamis */}
    <mesh position={[-0.08, 0.48, 0]} castShadow>
      <boxGeometry args={[0.88, 0.22, 0.58]} />
      <meshStandardMaterial color="#1E293B" roughness={0.18} metalness={0.78} />
    </mesh>
    {/* 4 roda silinder */}
    {[
      [-0.48, 0.14, 0.34],
      [0.48, 0.14, 0.34],
      [-0.48, 0.14, -0.34],
      [0.48, 0.14, -0.34],
    ].map(([wx, wy, wz], i) => (
      <mesh key={`wh-${i}`} position={[wx, wy, wz]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 0.1, 10]} />
        <meshStandardMaterial color="#0F172A" roughness={0.85} />
      </mesh>
    ))}
  </group>
);

/** Panah gaya fisika 3D besar (angin kanan merah vs inersia bola kiri biru-emas). */
const ForceArrow3D: React.FC<{
  position: Vec3;
  direction: 1 | -1;
  length: number;
  color: string;
  opacity?: number;
}> = ({ position, direction, length, color, opacity = 1 }) => {
  if (opacity <= 0.02 || length <= 0.1) return null;
  return (
    <group position={position} rotation={[0, 0, direction === 1 ? -Math.PI / 2 : Math.PI / 2]}>
      <mesh position={[0, length / 2, 0]}>
        <cylinderGeometry args={[0.16, 0.16, length, 12]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.75}
          transparent
          opacity={opacity}
          roughness={0.25}
        />
      </mesh>
      <mesh position={[0, length + 0.35, 0]}>
        <coneGeometry args={[0.42, 0.85, 14]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.9}
          transparent
          opacity={opacity}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
};

export interface TunedMassDamper3DProps {
  visible: boolean;
  frame: number;
  /** Pergeseran ayunan bola emas (meter proporsional, ±1.4 visual = ±1.0 m nyata). */
  swingX: number;
  swingZ?: number;
  /** Goyangan halus seluruh ruang atrium akibat dorongan topan. */
  atriumOffsetX?: number;
  /** Tampilkan figur manusia proporsional & barisan siluet mobil pembanding. */
  showHumanAndCars?: boolean;
  /** Sorotan alur 41 pelat baja emas / kabel / piston bawah. */
  cutawayMode?: number;
  /** Intensitas stress heatmap rangka baja atrium (0..1). */
  stress01?: number;
  /** Warna aman hijau setelah teredam. */
  safeGlow?: number;
  /** Tampilkan garis ukur laser ±100 CM · Topan 2015. */
  showLaserGauge?: boolean;
  /** Tampilkan panah gaya angin (merah -> kanan) & inersia damper (biru-emas -> kiri). */
  forceArrowsMix?: number;
  /** Intensitas angin & hujan topan di luar jendela kaca. */
  windIntensity?: number;
}

/**
 * HERO SCENE 3D V4: **Tuned Mass Damper 660 Ton Taipei 101** di Atrium Lantai 87–92.
 * - Bola baja emas 5,5 m terdiri dari **41 lapis pelat baja padat** (`bumpMap` + `roughnessMap` + `envMap`)
 * - **8 kabel baja raksasa** tersambung dinamis ke balok plafon lantai 92
 * - **8 piston hidrolik raksasa** di kolong lantai 87 yang memampat & memanjang mengikuti ayunan bola
 * - **Observation Gallery lantai 89** + *Fake AO* + *soffit* 25% lebih gelap + `HumanScaleSilhouetteV4`
 */
export const TunedMassDamper3D: React.FC<TunedMassDamper3DProps> = ({
  visible,
  frame,
  swingX,
  swingZ = 0,
  atriumOffsetX = 0,
  showHumanAndCars = false,
  cutawayMode = 0,
  stress01 = 0,
  safeGlow = 0,
  showLaserGauge = false,
  forceArrowsMix = 0,
  windIntensity = 1,
}) => {
  const goldMaps = useMemo(() => getGoldDamperPlateMaps(), []);
  const cableMaps = useMemo(() => getCableStrandMaps(), []);
  const concreteMaps = useMemo(() => getAtriumConcreteMaps(), []);
  const steelMaps = useMemo(() => getMegaColumnSteelMaps(), []);
  const glassMaps = useMemo(() => getTaipeiGlassMaps(), []);
  const skyTex = useMemo(() => getStormSkyTexture(), []);
  const gaugeTex = useMemo(() => getFloorScaleGaugeTexture(), []);

  // Precompute **41 lapis pelat baja padat** membentuk bola 5.5 m (radius 2.75 m)
  const plateLayers = useMemo(() => {
    const count = 41;
    const radius = 2.75;
    const layerH = (radius * 2) / count;
    return Array.from({ length: count }, (_, i) => {
      const y = -radius + (i + 0.5) * layerH;
      const rOuter = Math.sqrt(Math.max(0.08, radius * radius - y * y));
      // Variasi kecil tiap lapisan pelat baja agar alur horizontal menangkap specular envMap!
      const stepFactor = i % 2 === 0 ? 1.0 : 0.992;
      return {
        index: i,
        y,
        h: layerH * 0.91,
        r: rOuter * stepFactor,
        isCollar: i === 20 || i === 13 || i === 27,
      };
    });
  }, []);

  if (!visible) return null;

  const pivotY = 10.6; // gantungan lantai 92
  const ropeLength = 5.45; // panjang kabel dari pivot ke pusat bola
  const sphereR = 2.75;
  // Lintasan pendulum melingkar realistis
  const clampedX = Math.max(-2.1, Math.min(2.1, swingX));
  const clampedZ = Math.max(-0.9, Math.min(0.9, swingZ));
  const sphereY =
    pivotY - Math.sqrt(Math.max(4.0, ropeLength * ropeLength - clampedX * clampedX - clampedZ * clampedZ));
  const spherePos: Vec3 = [clampedX, sphereY, clampedZ];
  const swingTiltZ = Math.atan2(clampedX, ropeLength);

  // 8 Kabel Baja Raksasa (berpasangan membentuk cradle X/V kokoh)
  const cableAngles = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (i / 8) * Math.PI * 2 + Math.PI / 8);

  // 8 Piston Hidrolik di kolong lantai 87
  const bumperCenter: Vec3 = [clampedX, sphereY - sphereR - 0.16, clampedZ];
  const pistonBaseY = 0.55;
  const pistonBaseR = 3.85;

  const frameColor =
    safeGlow > 0.35
      ? V76_COLORS.safeGreen
      : stress01 > 0.04
        ? getStressHeatmapColor(stress01)
        : V76_COLORS.atriumSteel;
  const frameEmissive = safeGlow > 0.35 ? safeGlow * 0.38 : stress01 * 0.62;
  const soffitColor = getSoffitColor(V76_COLORS.atriumConcrete, 0.25);

  return (
    <group position={[atriumOffsetX, 0, 0]}>
      {/* SkyDome badai topan di luar jendela kaca atrium */}
      <mesh position={[0, 6, -8]}>
        <sphereGeometry args={[92, 24, 16]} />
        <meshBasicMaterial map={skyTex} side={THREE.BackSide} />
      </mesh>

      {/* Sapuan hujan & kabut angin topan dramatis tepat di luar fasad kaca */}
      <StormRainAndWindV4
        frame={frame}
        intensity={windIntensity}
        center={[0, 6, -10.5]}
        spreadX={36}
        spreadY={20}
        spreadZ={10}
        streakCount={54}
      />

      {/* Lantai Utama Kolong Hidrolik (Lantai 87, y = 0) */}
      <mesh position={[0, -0.25, 0]} receiveShadow castShadow>
        <boxGeometry args={[18, 0.5, 16]} />
        <meshStandardMaterial
          map={concreteMaps.map}
          bumpMap={concreteMaps.bumpMap}
          bumpScale={0.05}
          roughnessMap={concreteMaps.roughnessMap}
          roughness={0.86}
        />
      </mesh>
      {/* Sisi bawah pelat (soffit) 25% lebih gelap */}
      <mesh position={[0, -0.52, 0]}>
        <boxGeometry args={[18, 0.04, 16]} />
        <meshStandardMaterial color={soffitColor} roughness={0.92} />
      </mesh>

      {/* Dinding Kaca Panorama Belakang (terbuka ke badai Taiwan!) */}
      <mesh position={[0, 5.8, -7.2]} receiveShadow>
        <planeGeometry args={[17.2, 11.6]} />
        <meshStandardMaterial
          map={glassMaps.map}
          bumpMap={glassMaps.bumpMap}
          bumpScale={0.03}
          roughnessMap={glassMaps.roughnessMap}
          roughness={0.18}
          metalness={0.62}
          transparent
          opacity={0.34}
        />
      </mesh>

      {/* 4 Mega-Kolom Baja Sudut Atrium (memerah saat tension buildup!) */}
      {[
        [-7.2, -6.2],
        [7.2, -6.2],
        [-7.2, 5.2],
        [7.2, 5.2],
      ].map(([cx, cz], i) => (
        <group key={`mc-${i}`} position={[cx, 0, cz]}>
          <mesh position={[0, 5.8, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.05, 11.6, 1.05]} />
            <meshStandardMaterial
              map={steelMaps.map}
              bumpMap={steelMaps.bumpMap}
              bumpScale={0.04}
              roughnessMap={steelMaps.roughnessMap}
              color={frameColor}
              emissive={frameColor}
              emissiveIntensity={frameEmissive}
              roughness={0.44}
              metalness={0.62}
            />
          </mesh>
          {/* Fake AO pangkal & puncak kolom */}
          <FakeAoShadow position={[0, 0.02, 0]} width={2.3} depth={2.3} opacity={0.76} />
          <FakeAoShadow position={[0, 11.08, 0]} width={2.2} depth={2.2} opacity={0.65} />
        </group>
      ))}

      {/* Balok Plafon Raksasa Lantai 92 (tempat jangkar 8 kabel utama!) */}
      <group position={[0, pivotY + 0.55, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[16.8, 0.9, 14.5]} />
          <meshStandardMaterial
            map={concreteMaps.map}
            bumpMap={concreteMaps.bumpMap}
            bumpScale={0.05}
            roughnessMap={concreteMaps.roughnessMap}
            color={soffitColor}
            roughness={0.86}
          />
        </mesh>
        {/* Rangka silang baja dudukan kabel */}
        <mesh position={[0, -0.52, 0]} castShadow>
          <boxGeometry args={[6.8, 0.45, 6.8]} />
          <meshStandardMaterial color="#273240" roughness={0.38} metalness={0.74} />
        </mesh>
        <FakeAoShadow position={[0, -0.76, 0]} width={8.2} depth={8.2} opacity={0.58} />
      </group>

      {/* Bingkai Potongan True Front-Open Cutaway Berbevel + Agregat Beton Halus */}
      {cutawayMode > 0.05 && (
        <group>
          <CutawaySectionFrameV4 position={[-7.65, 5.8, 6.2]} width={0.95} height={11.8} depth={0.58} seed={7651} />
          <CutawaySectionFrameV4 position={[7.65, 5.8, 6.2]} width={0.95} height={11.8} depth={0.58} seed={7652} />
          <CutawaySectionFrameV4 position={[0, 11.45, 6.2]} width={16.25} height={0.72} depth={0.58} seed={7653} />
          <CutawaySectionFrameV4 position={[0, -0.15, 6.2]} width={16.25} height={0.52} depth={0.58} seed={7654} />
        </group>
      )}

      {/* ==================== 8 KABEL BAJA RAKSASA ==================== */}
      {cableAngles.map((ang, i) => {
        const topAnchor: Vec3 = [Math.cos(ang) * 2.15, pivotY - 0.12, Math.sin(ang) * 2.15];
        const ringAttach: Vec3 = [
          spherePos[0] + Math.cos(ang) * (sphereR * 0.94),
          spherePos[1] + 0.18,
          spherePos[2] + Math.sin(ang) * (sphereR * 0.94),
        ];
        const seg = computeSegmentTransform(topAnchor, ringAttach);
        return (
          <group key={`cable-${i}`}>
            {/* Baut jangkar atas lantai 92 */}
            <mesh position={topAnchor}>
              <cylinderGeometry args={[0.24, 0.24, 0.34, 8]} />
              <meshStandardMaterial color="#1E293B" roughness={0.4} metalness={0.8} />
            </mesh>
            {/* Batang kabel baja berulir */}
            <mesh position={seg.pos} quaternion={seg.quat} castShadow>
              <cylinderGeometry args={[0.088, 0.088, seg.length, 10]} />
              <meshStandardMaterial
                map={cableMaps.map}
                bumpMap={cableMaps.bumpMap}
                bumpScale={0.05}
                roughnessMap={cableMaps.roughnessMap}
                color="#94A3B8"
                roughness={0.34}
                metalness={0.82}
              />
            </mesh>
          </group>
        );
      })}

      {/* ==================== HERO: BOLA BAJA EMAS 660 TON (41 LAPIS) ==================== */}
      <group position={spherePos} rotation={[0, 0, swingTiltZ]}>
        {/* 41 lapis pelat baja padat bertumpuk membentuk bola emas 5.5 m */}
        {plateLayers.map((pl) => (
          <mesh key={`pl-${pl.index}`} position={[0, pl.y, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[pl.r, pl.r, pl.h, 24]} />
            <meshStandardMaterial
              map={goldMaps.map}
              bumpMap={goldMaps.bumpMap}
              bumpScale={0.055}
              roughnessMap={goldMaps.roughnessMap}
              color={pl.isCollar ? '#EAB948' : V76_COLORS.damperGold}
              roughness={pl.isCollar ? 0.24 : 0.28}
              metalness={0.88}
            />
          </mesh>
        ))}

        {/* Cincin penahan kabel baja keliling bola (equator collar) */}
        <mesh position={[0, 0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[sphereR * 0.96, 0.14, 10, 28]} />
          <meshStandardMaterial color="#334155" roughness={0.34} metalness={0.85} />
        </mesh>

        {/* Piringan dudukan pin bumper bawah bola */}
        <mesh position={[0, -sphereR - 0.12, 0]} castShadow>
          <cylinderGeometry args={[0.92, 0.72, 0.36, 16]} />
          <meshStandardMaterial color="#1F2937" roughness={0.42} metalness={0.78} />
        </mesh>
      </group>

      {/* ==================== 8 PISTON HIDROLIK RAKSASA (LANTAI 87) ==================== */}
      {/* Cincin bumper baja melingkar di lantai bawah bola */}
      <mesh position={[0, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <torusGeometry args={[2.35, 0.24, 10, 28]} />
        <meshStandardMaterial color="#1E293B" roughness={0.48} metalness={0.68} />
      </mesh>
      <FakeAoShadow position={[0, 0.025, 0]} width={8.8} depth={8.8} opacity={0.68} />

      {cableAngles.map((ang, i) => {
        const basePos: Vec3 = [Math.cos(ang) * pistonBaseR, pistonBaseY, Math.sin(ang) * pistonBaseR];
        const tipPos: Vec3 = [
          bumperCenter[0] + Math.cos(ang) * 0.72,
          bumperCenter[1],
          bumperCenter[2] + Math.sin(ang) * 0.72,
        ];
        const fullSeg = computeSegmentTransform(basePos, tipPos);
        const housingLen = Math.min(fullSeg.length * 0.54, 1.95);
        const housingEnd = new THREE.Vector3(...basePos)
          .lerp(new THREE.Vector3(...tipPos), housingLen / fullSeg.length);
        const houseSeg = computeSegmentTransform(basePos, [housingEnd.x, housingEnd.y, housingEnd.z]);
        const rodSeg = computeSegmentTransform([housingEnd.x, housingEnd.y, housingEnd.z], tipPos);

        return (
          <group key={`piston-${i}`}>
            {/* Dudukan flensa baut di lantai + Fake AO */}
            <mesh position={[basePos[0], 0.28, basePos[2]]} castShadow>
              <cylinderGeometry args={[0.38, 0.44, 0.52, 8]} />
              <meshStandardMaterial color="#334155" roughness={0.46} metalness={0.76} />
            </mesh>
            <FakeAoShadow
              position={[basePos[0], 0.03, basePos[2]]}
              width={1.25}
              depth={1.25}
              opacity={0.72}
            />
            {/* Tabung silinder hidrolik baja */}
            <mesh position={houseSeg.pos} quaternion={houseSeg.quat} castShadow>
              <cylinderGeometry args={[0.24, 0.24, houseSeg.length, 12]} />
              <meshStandardMaterial color="#273240" roughness={0.38} metalness={0.74} />
            </mesh>
            {/* Batang piston krom mengilap (memanjang/memampat mengikuti ayunan!) */}
            <mesh position={rodSeg.pos} quaternion={rodSeg.quat} castShadow>
              <cylinderGeometry args={[0.105, 0.105, rodSeg.length, 10]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.14} metalness={0.94} />
            </mesh>
            {/* Cincin baut sambungan tengah */}
            <mesh position={[housingEnd.x, housingEnd.y, housingEnd.z]} quaternion={houseSeg.quat}>
              <cylinderGeometry args={[0.29, 0.29, 0.16, 10]} />
              <meshStandardMaterial color="#D97706" roughness={0.35} metalness={0.7} />
            </mesh>
          </group>
        );
      })}

      {/* ==================== GALERI OBSERVASI + HUMAN SCALE & MOBIL ==================== */}
      {showHumanAndCars && (
        <group>
          {/* Balkon pengamatan lantai 89 */}
          <mesh position={[0, 2.75, 4.9]} castShadow receiveShadow>
            <boxGeometry args={[12.8, 0.34, 2.6]} />
            <meshStandardMaterial
              map={concreteMaps.map}
              roughnessMap={concreteMaps.roughnessMap}
              color="#A6AEB8"
              roughness={0.82}
            />
          </mesh>
          {/* Sisi bawah balkon (soffit) gelap */}
          <mesh position={[0, 2.56, 4.9]}>
            <boxGeometry args={[12.8, 0.04, 2.6]} />
            <meshStandardMaterial color={soffitColor} roughness={0.92} />
          </mesh>
          {/* Pagar kaca pengaman */}
          <mesh position={[0, 3.45, 3.68]}>
            <boxGeometry args={[12.4, 1.05, 0.08]} />
            <meshStandardMaterial
              color="#BAE6FD"
              transparent
              opacity={0.32}
              roughness={0.12}
              metalness={0.5}
            />
          </mesh>
          <mesh position={[0, 3.98, 3.68]}>
            <boxGeometry args={[12.5, 0.09, 0.14]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.28} metalness={0.85} />
          </mesh>

          {/* 3 Siluet Figur Manusia Proporsional (BUKAN balok!) */}
          <HumanScaleSilhouetteV4 position={[-1.4, 2.92, 4.35]} rotationY={Math.PI} color="#0F172A" />
          <HumanScaleSilhouetteV4 position={[0.25, 2.92, 4.55]} rotationY={Math.PI * 0.92} color="#1E293B" scale={0.96} />
          <HumanScaleSilhouetteV4 position={[1.7, 2.92, 4.3]} rotationY={-Math.PI * 0.88} color="#0F172A" scale={1.03} />

          {/* Barisan siluet mobil sedan untuk analogi bobot `660 TON ≈ 440 MOBIL` */}
          {[-4.2, -2.1, 0, 2.1, 4.2].map((cx, idx) => (
            <SedanSilhouetteV4
              key={`car-${idx}`}
              position={[cx, 0.02, 4.65]}
              color={idx % 2 === 0 ? '#64748B' : '#94A3B8'}
              scale={0.95}
            />
          ))}
        </group>
      )}

      {/* ==================== GARIS UKUR LASER ±100 CM · TOPAN 2015 ==================== */}
      {showLaserGauge && (
        <group position={[0, 0.04, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[6.2, 6.2]} />
            <meshBasicMaterial
              map={gaugeTex}
              transparent
              opacity={0.95}
              depthWrite={false}
            />
          </mesh>
          {/* Garis laser vertikal penunjuk puncak ayunan bola ke lantai */}
          <mesh position={[clampedX, sphereY * 0.5 - 1.2, 0]}>
            <cylinderGeometry args={[0.045, 0.045, sphereY, 8]} />
            <meshStandardMaterial
              color={V76_COLORS.laserCyan}
              emissive={V76_COLORS.laserCyan}
              emissiveIntensity={1.4}
            />
          </mesh>
          <mesh position={[clampedX, 0.06, 0]}>
            <sphereGeometry args={[0.18, 10, 8]} />
            <meshStandardMaterial
              color="#EF4444"
              emissive="#EF4444"
              emissiveIntensity={1.5}
            />
          </mesh>
        </group>
      )}

      {/* ==================== PANAH GAYA FISIKA 3D (BULLET-TIME) ==================== */}
      {forceArrowsMix > 0.04 && (
        <group>
          {/* Dorongan angin topan ke KANAN pada rangka gedung */}
          <ForceArrow3D
            position={[-6.4, 7.6, 1.4]}
            direction={1}
            length={2.8 * forceArrowsMix}
            color={V76_COLORS.dangerRed}
            opacity={forceArrowsMix}
          />
          {/* Reaksi inersia bola emas 660 ton melawan balik ke KIRI */}
          <ForceArrow3D
            position={[spherePos[0] - 0.5, spherePos[1], 2.95]}
            direction={-1}
            length={3.2 * forceArrowsMix}
            color={V76_COLORS.forceBlueGold}
            opacity={forceArrowsMix}
          />
        </group>
      )}
    </group>
  );
};
