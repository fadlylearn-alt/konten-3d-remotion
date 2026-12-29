import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Narrowboat3D } from './Narrowboat3D';
import {
  getAqueductConcreteTexture,
  getGearSteelTexture,
  getWheelSteelTexture,
  V70_COLORS,
} from './textures';

/** Konstanta geometris eksak Falkirk Wheel (1 unit = 1 m proporsional visual) */
export const WHEEL_AXLE_Y = 10.5;
export const ARM_R = 10.5;
export const LOWER_WATER_Y = 0.0;
export const UPPER_WATER_Y = WHEEL_AXLE_Y + ARM_R; // 21.0 m visual (= 24 m skala asli)
export const FRONT_ARM_Z = 6.2;
export const REAR_ARM_Z = -6.2;
export const GEAR_TEETH = 24;
export const GEAR_PITCH_R = ARM_R / 4; // 2.625 m -> 5 roda gigi sejajar sepanjang lengan!

/** Buat Shape roda gigi spur presisi (low-poly bersih, tajam di --gl=swangle). */
function createGearGeometry(
  pitchR: number,
  teeth: number,
  thickness: number
): THREE.ExtrudeGeometry {
  const outerR = pitchR + 0.22;
  const rootR = pitchR - 0.22;
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.18;
    const a2 = a0 + step * 0.30;
    const a3 = a0 + step * 0.50;
    const a4 = a0 + step * 0.62;
    const p0x = Math.cos(a0) * rootR;
    const p0y = Math.sin(a0) * rootR;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);
    shape.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    shape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
  }
  shape.closePath();

  // Lubang poros tengah
  const bore = new THREE.Path();
  bore.absarc(0, 0, pitchR * 0.24, 0, Math.PI * 2, true);
  shape.holes.push(bore);

  // 6 lubang pengurang bobot (visualisasi jari-jari roda gigi industri)
  for (let j = 0; j < 6; j++) {
    const ang = (j * Math.PI * 2) / 6;
    const hx = Math.cos(ang) * pitchR * 0.58;
    const hy = Math.sin(ang) * pitchR * 0.58;
    const hole = new THREE.Path();
    hole.absarc(hx, hy, pitchR * 0.145, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 6,
  });
  geo.center();
  return geo;
}

/**
 * Buat Shape ikonik lengan kapak kembar Keltik Falkirk Wheel (siluet ganda + bukaan tengah).
 * Berpusat di (0,0), membentang sepanjang sumbu Y dari -14.8 hingga +14.8 m.
 */
function createCelticArmGeometry(depth: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  // Mulai dari ujung bawah kanan, naik membentuk pinggang ramping di tengah, lalu melebar seperti kapak Keltik
  shape.moveTo(0, -14.6);
  shape.quadraticCurveTo(4.8, -14.5, 6.2, -10.8);
  shape.quadraticCurveTo(5.6, -7.2, 3.2, -4.6);
  shape.quadraticCurveTo(2.9, 0.0, 3.2, 4.6);
  shape.quadraticCurveTo(5.6, 7.2, 6.2, 10.8);
  shape.quadraticCurveTo(4.8, 14.5, 0, 14.6);
  shape.quadraticCurveTo(-4.8, 14.5, -6.2, 10.8);
  shape.quadraticCurveTo(-5.6, 7.2, -3.2, 4.6);
  shape.quadraticCurveTo(-2.9, 0.0, -3.2, -4.6);
  shape.quadraticCurveTo(-5.6, -7.2, -6.2, -10.8);
  shape.quadraticCurveTo(-4.8, -14.5, 0, -14.6);

  // Bukaan melingkar untuk bak gondol atas & bawah (y = ±ARM_R)
  const holeTop = new THREE.Path();
  holeTop.absarc(0, ARM_R, 2.75, 0, Math.PI * 2, true);
  shape.holes.push(holeTop);

  const holeBot = new THREE.Path();
  holeBot.absarc(0, -ARM_R, 2.75, 0, Math.PI * 2, true);
  shape.holes.push(holeBot);

  const holeCenter = new THREE.Path();
  holeCenter.absarc(0, 0, 1.55, 0, Math.PI * 2, true);
  shape.holes.push(holeCenter);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: 10,
  });
  geo.center();
  return geo;
}

/** Komponen panah gaya 3D (Archimedes balance arrows). */
const ForceArrow3D: React.FC<{
  position: [number, number, number];
  direction: 'down' | 'up';
  length: number;
  color: string;
  opacity: number;
  frame: number;
  pulseOffset?: number;
}> = ({ position, direction, length, color, opacity, frame, pulseOffset = 0 }) => {
  if (opacity <= 0.02) return null;
  const bob = Math.sin(frame * 0.22 + pulseOffset) * 0.18;
  const rotZ = direction === 'down' ? Math.PI : 0;
  const dy = direction === 'down' ? -Math.abs(bob) : Math.abs(bob);

  return (
    <group position={[position[0], position[1] + dy, position[2]]} rotation={[0, 0, rotZ]}>
      <mesh position={[0, length * 0.42, 0]}>
        <cylinderGeometry args={[0.24, 0.24, length * 0.84, 10]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.45}
          transparent
          opacity={opacity}
        />
      </mesh>
      <mesh position={[0, length * 0.92, 0]}>
        <coneGeometry args={[0.62, 1.25, 12]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.55}
          transparent
          opacity={opacity}
        />
      </mesh>
    </group>
  );
};

/** Satu bak gondol (Caisson) berpenutup pintu air baja + jendela cutaway Archimedes. */
const CaissonGondola3D: React.FC<{
  hasBoat: boolean;
  boatLocalZ: number;
  frontGateClosed: number; // 0 = open (turun), 1 = closed (rapat)
  rearGateClosed: number;  // 0 = open, 1 = closed
  cutawayMix: number;
  waterOverflowT: number;  // 0..1 animasi air terdorong keluar saat kapal masuk
  frame: number;
  wheelSteelTex: THREE.CanvasTexture;
  isRightSide?: boolean;
}> = ({
  hasBoat,
  boatLocalZ,
  frontGateClosed,
  rearGateClosed,
  cutawayMix,
  waterOverflowT,
  frame,
  wheelSteelTex,
  isRightSide = false,
}) => {
  const bob = Math.sin(frame * 0.14) * 0.04;
  // Air dalam bak sedikit beriak
  const waterOpacity = cutawayMix > 0.1 ? 0.78 : 0.88;
  // Panel dinding depan bak membuka transparan saat cutaway Archimedes aktif
  const frontWallOpacity = 1 - cutawayMix * 0.78;
  // Gerbang baja meluncur vertikal (open -> y = -1.65, closed -> y = 0.05)
  const frontGateY = -1.65 + frontGateClosed * 1.72;
  const rearGateY = -1.65 + rearGateClosed * 1.72;

  return (
    <group>
      {/* Dasar lambung baja gondol (kedalaman air ~1.6 m) */}
      <mesh position={[0, -1.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 0.55, 11.4]} />
        <meshStandardMaterial map={wheelSteelTex} color={V70_COLORS.wheelSteel} roughness={0.38} metalness={0.55} />
      </mesh>

      {/* Rusuk pengaku baja eksternal di bawah & samping gondol */}
      {[-4.2, -2.1, 0, 2.1, 4.2].map((rz) => (
        <mesh key={`rib-${rz}`} position={[0, -1.05, rz]} castShadow>
          <boxGeometry args={[4.75, 1.05, 0.24]} />
          <meshStandardMaterial color={V70_COLORS.wheelSteelRib} roughness={0.42} metalness={0.58} />
        </mesh>
      ))}

      {/* Dinding samping kiri (-X) */}
      <mesh position={[-2.08, -0.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.28, 2.25, 11.4]} />
        <meshStandardMaterial map={wheelSteelTex} color={V70_COLORS.wheelSteel} roughness={0.36} metalness={0.56} />
      </mesh>
      {/* Dinding samping kanan (+X) */}
      <mesh position={[2.08, -0.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.28, 2.25, 11.4]} />
        <meshStandardMaterial map={wheelSteelTex} color={V70_COLORS.wheelSteel} roughness={0.36} metalness={0.56} />
      </mesh>

      {/* Rel pagar atas kedua sisi bak */}
      <mesh position={[-2.08, 1.25, 0]}>
        <boxGeometry args={[0.14, 0.14, 11.2]} />
        <meshStandardMaterial color={V70_COLORS.wheelSteelDark} roughness={0.4} metalness={0.62} />
      </mesh>
      <mesh position={[2.08, 1.25, 0]}>
        <boxGeometry args={[0.14, 0.14, 11.2]} />
        <meshStandardMaterial color={V70_COLORS.wheelSteelDark} roughness={0.4} metalness={0.62} />
      </mesh>

      {/* Pintu Air Baja Depan (+Z) — terpotong semi-transparan saat mode Archimedes cutaway */}
      <mesh position={[0, frontGateY, 5.62]} castShadow>
        <boxGeometry args={[3.9, 1.9, 0.24]} />
        <meshStandardMaterial
          color={frontGateClosed > 0.8 ? '#334155' : '#64748B'}
          roughness={0.38}
          metalness={0.65}
          transparent={cutawayMix > 0.05}
          opacity={frontWallOpacity}
        />
      </mesh>
      {/* Pintu Air Baja Belakang (-Z) */}
      <mesh position={[0, rearGateY, -5.62]} castShadow>
        <boxGeometry args={[3.9, 1.9, 0.24]} />
        <meshStandardMaterial
          color={rearGateClosed > 0.8 ? '#334155' : '#64748B'}
          roughness={0.38}
          metalness={0.65}
        />
      </mesh>

      {/* Volume Air di dalam Bak Gondol (warna biru jernih agar tampak jelas di cutaway!) */}
      <mesh position={[0, -0.52, 0]}>
        <boxGeometry args={[3.86, 1.12, 10.95]} />
        <meshStandardMaterial
          color={cutawayMix > 0.2 ? '#38BDF8' : V70_COLORS.waterSurface}
          roughness={0.2}
          metalness={0.18}
          transparent
          opacity={waterOpacity}
        />
      </mesh>
      {/* Garis datum permukaan air menyala tipis saat Archimedes cutaway */}
      {cutawayMix > 0.1 && (
        <mesh position={[0, 0.08, 5.56]}>
          <boxGeometry args={[3.92, 0.12, 0.12]} />
          <meshBasicMaterial color="#E0F2FE" transparent opacity={cutawayMix * 0.92} />
        </mesh>
      )}

      {/* Animasi Air Terdorong Keluar Saat Kapal Masuk (Hukum Archimedes — Scene 3) */}
      {isRightSide && waterOverflowT > 0.04 && (
        <group>
          {/* Pancuran air meluap keluar ke kanan (+X) */}
          <mesh
            position={[
              2.65 + waterOverflowT * 1.45,
              -0.35 - waterOverflowT * 2.1,
              0.0,
            ]}
            rotation={[0, 0, -0.65]}
          >
            <boxGeometry args={[1.1 + waterOverflowT * 0.9, 0.55, 5.4]} />
            <meshStandardMaterial
              color="#7DD3FC"
              emissive="#0EA5E9"
              emissiveIntensity={0.25}
              transparent
              opacity={Math.sin(Math.min(1, waterOverflowT) * Math.PI) * 0.88}
            />
          </mesh>
          {/* Blok tetesan air terpisah agar terasa volumetrik */}
          {[0, 1, 2, 3].map((i) => {
            const p = ((waterOverflowT * 1.3 + i * 0.22) % 1);
            return (
              <mesh
                key={`drop-${i}`}
                position={[
                  2.55 + p * 2.8,
                  -0.15 - p * p * 4.8,
                  -2.0 + i * 1.35,
                ]}
              >
                <boxGeometry args={[0.75, 0.55, 0.85]} />
                <meshStandardMaterial
                  color="#BAE6FD"
                  emissive="#38BDF8"
                  emissiveIntensity={0.35}
                  transparent
                  opacity={(1 - p) * 0.9}
                />
              </mesh>
            );
          })}
        </group>
      )}

      {/* Kapal Kanal Skotlandia di dalam / meluncur masuk-keluar bak */}
      {hasBoat && (
        <Narrowboat3D
          position={[0, 0.08, boatLocalZ]}
          bobOffset={bob}
        />
      )}

      {/* Cincin pivot baja luar (tempat menempelnya outer ring gear pada kedua lengan) */}
      <mesh position={[0, 0, 5.95]}>
        <torusGeometry args={[2.72, 0.22, 10, 28]} />
        <meshStandardMaterial color={V70_COLORS.wheelSteelDark} roughness={0.38} metalness={0.68} />
      </mesh>
      <mesh position={[0, 0, -5.95]}>
        <torusGeometry args={[2.72, 0.22, 10, 28]} />
        <meshStandardMaterial color={V70_COLORS.wheelSteelDark} roughness={0.38} metalness={0.68} />
      </mesh>
    </group>
  );
};

export interface FalkirkWheelProps {
  frame: number;
  /** Sudut rotasi kincir dalam radian (0 = Caisson A di bawah, PI/2 = horizontal, PI = Caisson A di atas). */
  armAngle: number;
  /** Posisi lokal Z kapal di dalam/luar Caisson A (0 = tepat di tengah bak, +12 = di kolam bawah, -14 = di akuaduk atas). */
  boatLocalZ: number;
  /** Status penutupan pintu air baja Caisson A (0 = buka, 1 = tutup rapat). */
  caissonAFrontGate: number;
  caissonARearGate: number;
  /** Cutaway Archimedes Scene 3 (0..1). */
  archimedesMix: number;
  /** Animasi air terdorong keluar saat kapal masuk bak kanan (0..1). */
  waterOverflowT: number;
  /** Cutaway Roda Gigi Planet Scene 4 (0..1). */
  gearCutawayMix: number;
  /** Garis ukur ketinggian 24 M di Scene 1 (0..1). */
  rulerMix: number;
  /** Aksen cincin blueprint Scene 5 (0..1). */
  blueprintMix: number;
}

export const FalkirkWheel3D: React.FC<FalkirkWheelProps> = ({
  frame,
  armAngle,
  boatLocalZ,
  caissonAFrontGate,
  caissonARearGate,
  archimedesMix,
  waterOverflowT,
  gearCutawayMix,
  rulerMix,
  blueprintMix,
}) => {
  const wheelSteelTex = useMemo(() => getWheelSteelTexture(), []);
  const gearSteelTex = useMemo(() => getGearSteelTexture(), []);
  const concreteTex = useMemo(() => getAqueductConcreteTexture(), []);

  const armGeo = useMemo(() => createCelticArmGeometry(1.15), []);
  const gearGeo = useMemo(() => createGearGeometry(GEAR_PITCH_R, GEAR_TEETH, 0.56), []);

  // Half tooth offset memastikan roda gigi bersebelahan bertautan akurat di setiap sudut putar
  const toothPhase = Math.PI / GEAR_TEETH;

  // Jarak geser pelat penutup depan rumah roda gigi saat cutaway Scene 4 aktif
  const coverSlideZ = FRONT_ARM_Z + 1.48 + gearCutawayMix * 5.2;
  const coverOpacity = 1 - gearCutawayMix * 0.92;

  return (
    <group>
      {/* ==================== GARIS UKUR VERTIKAL 24 M (SCENE 1 HOOK) ==================== */}
      {rulerMix > 0.02 && (
        <group position={[11.2, 0, -2.5]}>
          {/* Garis vertikal utama dari y=0 (kanal bawah) ke y=21 (akuaduk atas) */}
          <mesh position={[0, UPPER_WATER_Y * 0.5, 0]}>
            <cylinderGeometry args={[0.14, 0.14, UPPER_WATER_Y, 8]} />
            <meshBasicMaterial color="#FACC15" transparent opacity={rulerMix * 0.92} />
          </mesh>
          {/* Cap horizontal atas & bawah */}
          <mesh position={[0, UPPER_WATER_Y, 0]}>
            <boxGeometry args={[2.8, 0.24, 0.24]} />
            <meshBasicMaterial color="#FACC15" transparent opacity={rulerMix * 0.95} />
          </mesh>
          <mesh position={[0, 0.12, 0]}>
            <boxGeometry args={[2.8, 0.24, 0.24]} />
            <meshBasicMaterial color="#FACC15" transparent opacity={rulerMix * 0.95} />
          </mesh>
          {/* Ujung panah ganda atas & bawah */}
          <mesh position={[0, UPPER_WATER_Y - 0.8, 0]}>
            <coneGeometry args={[0.55, 1.3, 10]} />
            <meshBasicMaterial color="#FACC15" transparent opacity={rulerMix * 0.95} />
          </mesh>
          <mesh position={[0, 0.92, 0]} rotation={[0, 0, Math.PI]}>
            <coneGeometry args={[0.55, 1.3, 10]} />
            <meshBasicMaterial color="#FACC15" transparent opacity={rulerMix * 0.95} />
          </mesh>
        </group>
      )}

      {/* ==================== TIANG PENOPANG DEPAN (REDUKSI SAAT GEAR CUTAWAY) ==================== */}
      <group>
        <mesh position={[0, 4.4, 8.6]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 9.6, 1.8]} />
          <meshStandardMaterial
            map={concreteTex}
            color="#B8BCB6"
            roughness={0.72}
            transparent={gearCutawayMix > 0.05}
            opacity={1 - gearCutawayMix * 0.9}
          />
        </mesh>
      </group>

      {/* ==================== POROS & RODA KINCIR UTAMA (BERPUTAR PADA Z) ==================== */}
      <group position={[0, WHEEL_AXLE_Y, 0]} rotation={[0, 0, armAngle]}>
        {/* Tabung poros baja tengah menghubungkan lengan depan & belakang */}
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.65, 1.65, 12.6, 20]} />
          <meshStandardMaterial
            map={wheelSteelTex}
            color={V70_COLORS.wheelSteelRib}
            roughness={0.34}
            metalness={0.62}
          />
        </mesh>
        {/* Flensa cincin pengaku sepanjang tabung poros */}
        {[-3.6, -1.2, 1.2, 3.6].map((fz) => (
          <mesh key={`flange-${fz}`} position={[0, 0, fz]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[2.02, 2.02, 0.34, 20]} />
            <meshStandardMaterial color={V70_COLORS.wheelSteelDark} roughness={0.38} metalness={0.66} />
          </mesh>
        ))}

        {/* Lengan Belakang (Celtic Double-Axe Arm) di z = REAR_ARM_Z */}
        <mesh
          geometry={armGeo}
          position={[0, 0, REAR_ARM_Z]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            map={wheelSteelTex}
            color={V70_COLORS.wheelSteel}
            roughness={0.34}
            metalness={0.56}
          />
        </mesh>

        {/* Lengan Depan (Celtic Double-Axe Arm) di z = FRONT_ARM_Z */}
        <mesh
          geometry={armGeo}
          position={[0, 0, FRONT_ARM_Z]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            map={wheelSteelTex}
            color={V70_COLORS.wheelSteel}
            roughness={0.34}
            metalness={0.56}
            transparent={gearCutawayMix > 0.05}
            opacity={1 - gearCutawayMix * 0.45}
          />
        </mesh>

        {/* Rusuk pengaku miring putih-baja di tepi luar kedua lengan */}
        {[-1, 1].map((side) => (
          <React.Fragment key={`rib-arm-${side}`}>
            <mesh position={[side * 3.15, 0, FRONT_ARM_Z + 0.62]}>
              <boxGeometry args={[0.38, 12.2, 0.36]} />
              <meshStandardMaterial color={V70_COLORS.wheelSteelRib} roughness={0.36} metalness={0.62} />
            </mesh>
            <mesh position={[side * 3.15, 0, REAR_ARM_Z - 0.62]}>
              <boxGeometry args={[0.38, 12.2, 0.36]} />
              <meshStandardMaterial color={V70_COLORS.wheelSteelRib} roughness={0.36} metalness={0.62} />
            </mesh>
          </React.Fragment>
        ))}

        {/* ==================== 5 RODA GIGI PLANET PRESISI (DI DEPAN LENGAN DEPAN) ==================== */}
        {/* Kinematika Eksak:
            Sun Gear (center) tetap terhadap dunia -> local rot = -armAngle
            2 Idler Gears (±5.25) -> local rot = +armAngle + toothPhase
            2 Outer Caisson Gears (±10.5) -> local rot = -armAngle (bak terkunci 0° horizontal!) */}
        <group position={[0, 0, FRONT_ARM_Z + 0.92]}>
          {/* Pelat rumah gelap tempat roda gigi bertautan */}
          <mesh position={[0, 0, -0.34]}>
            <boxGeometry args={[4.4, 24.4, 0.16]} />
            <meshStandardMaterial color={V70_COLORS.gearHousing} roughness={0.6} metalness={0.48} />
          </mesh>

          {/* 1. SUN GEAR (Tengah, tetap di ruang dunia) */}
          <group position={[0, 0, 0]} rotation={[0, 0, -armAngle]}>
            <mesh geometry={gearGeo} castShadow>
              <meshStandardMaterial
                map={gearSteelTex}
                color={gearCutawayMix > 0.2 ? '#475569' : V70_COLORS.gearSun}
                roughness={0.32}
                metalness={0.78}
              />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.82, 0.82, 0.72, 16]} />
              <meshStandardMaterial color={V70_COLORS.bronzeBearing} roughness={0.3} metalness={0.74} />
            </mesh>
          </group>

          {/* 2. IDLER GEAR ATAS (y = +5.25) */}
          <group position={[0, GEAR_PITCH_R * 2, 0]} rotation={[0, 0, armAngle + toothPhase]}>
            <mesh geometry={gearGeo} castShadow>
              <meshStandardMaterial
                map={gearSteelTex}
                color={V70_COLORS.gearIdler}
                emissive={gearCutawayMix > 0.3 ? '#92400E' : '#000000'}
                emissiveIntensity={gearCutawayMix * 0.28}
                roughness={0.32}
                metalness={0.72}
              />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.65, 0.65, 0.72, 16]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.28} metalness={0.8} />
            </mesh>
          </group>

          {/* 3. IDLER GEAR BAWAH (y = -5.25) */}
          <group position={[0, -GEAR_PITCH_R * 2, 0]} rotation={[0, 0, armAngle + toothPhase]}>
            <mesh geometry={gearGeo} castShadow>
              <meshStandardMaterial
                map={gearSteelTex}
                color={V70_COLORS.gearIdler}
                emissive={gearCutawayMix > 0.3 ? '#92400E' : '#000000'}
                emissiveIntensity={gearCutawayMix * 0.28}
                roughness={0.32}
                metalness={0.72}
              />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.65, 0.65, 0.72, 16]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.28} metalness={0.8} />
            </mesh>
          </group>

          {/* 4. OUTER CAISSON GEAR B (y = +ARM_R = +10.5) */}
          <group position={[0, ARM_R, 0]} rotation={[0, 0, -armAngle]}>
            <mesh geometry={gearGeo} castShadow>
              <meshStandardMaterial
                map={gearSteelTex}
                color={V70_COLORS.gearOuter}
                emissive={gearCutawayMix > 0.3 ? '#075985' : '#000000'}
                emissiveIntensity={gearCutawayMix * 0.32}
                roughness={0.32}
                metalness={0.74}
              />
            </mesh>
          </group>

          {/* 5. OUTER CAISSON GEAR A (y = -ARM_R = -10.5) */}
          <group position={[0, -ARM_R, 0]} rotation={[0, 0, -armAngle]}>
            <mesh geometry={gearGeo} castShadow>
              <meshStandardMaterial
                map={gearSteelTex}
                color={V70_COLORS.gearOuter}
                emissive={gearCutawayMix > 0.3 ? '#075985' : '#000000'}
                emissiveIntensity={gearCutawayMix * 0.32}
                roughness={0.32}
                metalness={0.74}
              />
            </mesh>
          </group>
        </group>

        {/* Pelat Penutup Depan Rumah Roda Gigi (membuka meluncur +Z saat Scene 4 cutaway!) */}
        {coverOpacity > 0.03 && (
          <group position={[0, 0, coverSlideZ]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[3.15, 3.15, 0.24, 24]} />
              <meshStandardMaterial
                map={wheelSteelTex}
                color={V70_COLORS.wheelSteel}
                roughness={0.34}
                metalness={0.58}
                transparent={gearCutawayMix > 0.04}
                opacity={coverOpacity}
              />
            </mesh>
            <mesh position={[0, 0, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[2.9, 0.12, 8, 24]} />
              <meshStandardMaterial
                color={V70_COLORS.wheelSteelDark}
                roughness={0.38}
                metalness={0.65}
                transparent={gearCutawayMix > 0.04}
                opacity={coverOpacity}
              />
            </mesh>
          </group>
        )}

        {/* ==================== CAISSON A (BERANGKAT DARI BAWAH, MEMBAWA KAPAL) ==================== */}
        <group position={[0, -ARM_R, 0]} rotation={[0, 0, -armAngle]}>
          <CaissonGondola3D
            hasBoat
            boatLocalZ={boatLocalZ}
            frontGateClosed={caissonAFrontGate}
            rearGateClosed={caissonARearGate}
            cutawayMix={archimedesMix}
            waterOverflowT={waterOverflowT}
            frame={frame}
            wheelSteelTex={wheelSteelTex}
            isRightSide
          />
        </group>

        {/* ==================== CAISSON B (BERANGKAT DARI ATAS, KOSONG SEIMBANG) ==================== */}
        <group position={[0, ARM_R, 0]} rotation={[0, 0, -armAngle]}>
          <CaissonGondola3D
            hasBoat={false}
            boatLocalZ={0}
            frontGateClosed={1}
            rearGateClosed={1}
            cutawayMix={archimedesMix}
            waterOverflowT={0}
            frame={frame}
            wheelSteelTex={wheelSteelTex}
          />
        </group>
      </group>

      {/* ==================== PANAH GAYA & INDIKATOR TIMBANGAN SEIMBANG (SCENE 3 ARCHIMEDES) ==================== */}
      {archimedesMix > 0.05 && (
        <group>
          {/* Garis timbangan horizontal hijau tepat di bawah kedua bak saat posisi mendatar */}
          <mesh position={[0, 5.1, 0]}>
            <boxGeometry args={[22.4, 0.28, 0.28]} />
            <meshStandardMaterial
              color={V70_COLORS.safeGreen}
              emissive={V70_COLORS.safeGreen}
              emissiveIntensity={0.48}
              transparent
              opacity={archimedesMix * 0.94}
            />
          </mesh>
          {/* Titik tumpu segitiga di tengah */}
          <mesh position={[0, 4.45, 0]}>
            <coneGeometry args={[0.9, 1.25, 4]} />
            <meshStandardMaterial
              color={V70_COLORS.safeGreen}
              emissive={V70_COLORS.safeGreen}
              emissiveIntensity={0.45}
              transparent
              opacity={archimedesMix * 0.94}
            />
          </mesh>
          {/* Panah Bobot Kiri (Caisson B — Air Penuh) */}
          <ForceArrow3D
            position={[-ARM_R, 8.6, 5.8]}
            direction="down"
            length={3.2}
            color={V70_COLORS.safeGreen}
            opacity={archimedesMix}
            frame={frame}
            pulseOffset={0}
          />
          {/* Panah Bobot Kanan (Caisson A — Air + Kapal setelah air meluap) */}
          <ForceArrow3D
            position={[ARM_R, 8.6, 5.8]}
            direction="down"
            length={3.2}
            color={V70_COLORS.safeGreen}
            opacity={archimedesMix}
            frame={frame}
            pulseOffset={0}
          />
        </group>
      )}

      {/* ==================== AKSEN CINCIN BLUEPRINT CLOSING (SCENE 5) ==================== */}
      {blueprintMix > 0.04 && (
        <group position={[0, WHEEL_AXLE_Y, -1.5]}>
          <mesh>
            <torusGeometry args={[14.2, 0.14, 8, 48]} />
            <meshBasicMaterial color={V70_COLORS.blueprintCyan} transparent opacity={blueprintMix * 0.65} />
          </mesh>
          <mesh>
            <torusGeometry args={[10.5, 0.1, 8, 48]} />
            <meshBasicMaterial color="#7DD3FC" transparent opacity={blueprintMix * 0.5} />
          </mesh>
        </group>
      )}
    </group>
  );
};
