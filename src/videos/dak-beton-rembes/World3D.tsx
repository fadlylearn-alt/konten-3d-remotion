import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getBrickCutawayTexture,
  getDampMoldTexture,
  getFiberMeshTexture,
  getInteriorFloorTexture,
  getMembraneTexture,
  getPlasterTexture,
  getPorousConcreteTexture,
  V39_COLORS,
} from './textures';
import { ROOF_WORLD } from './timeline';
import { PaintRoller3D, WaterproofingKit3D } from './WaterproofingKit3D';

type Vec3 = [number, number, number];

export interface World3DProps {
  frame: number;
  /** 0..1 — intensitas hujan rintik turun */
  rainIntensity: number;
  /** 0..1 — air merembes menembus dak di Scene 1 & Scene 4 */
  seepageProgress: number;
  /** 0..1 — bercak lembap & gelembung awal di plafon/dinding dalam */
  dampStainOpacity: number;
  /** 0..1 — mode semi-transparent matrix beton (Scene 3) */
  xrayAmount: number;
  /** 0..1 — partikel uap putih menguap dari adukan semen (Scene 3) */
  evaporateProgress: number;
  /** 0..1 — nyala redup jaringan terowongan pori-pori beton (Scene 3) */
  poreGlow: number;
  /** 0..1 — celah retak rambut terbuka di permukaan atas dak (Scene 4) */
  hairlineCrack: number;
  /** 0..1 — aliran partikel air biru-cyan tersedot lewat pori kapiler (Scene 4) */
  capillaryFlow: number;
  /** 0..1 — panah tekanan uap mendorong cat dari belakang (Scene 5) */
  vaporPush: number;
  /** 0..1 — cat menggelembung & mengelupas di sisi dalam (Scene 5) */
  blisterProgress: number;
  /** 0..1 — bercak jamur gelap + karat oranye-cokelat besi tulangan (Scene 5) */
  moldRustProgress: number;
  /** 0..1 — progres olesan kuas rol lapisan primer (Scene 6) */
  primerProgress: number;
  /** 0..1 — progres bentangan jaring serat fiber putih (Scene 6) */
  fiberProgress: number;
  /** 0..1 — progres hamparan lapisan akhir membran elastomer (Scene 6 & 7) */
  membraneProgress: number;
  /** 0..1 — animasi muai susut beton & kelenturan membran + pantulan air hujan (Scene 6) */
  flexTest: number;
  /** 0..1 — langit berubah cerah & ruang dalam bersih sempurna (Scene 7) */
  skyClear: number;
  /** 0..1 — latar redup + turntable 3D Paket Waterproofing (Scene 7B) */
  ctaMix: number;
  camPos: Vec3;
  lookAt: Vec3;
}

/** Panah 3D tekanan uap air (Scene 5) */
const VaporArrow3D: React.FC<{
  position: Vec3;
  rotation: Vec3;
  length: number;
  opacity: number;
}> = ({ position, rotation, length, opacity }) => {
  if (opacity <= 0.03) return null;
  const shaft = Math.max(0.15, length - 0.25);
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, shaft / 2, 0]}>
        <cylinderGeometry args={[0.045, 0.045, shaft, 12]} />
        <meshStandardMaterial
          color="#38BDF8"
          emissive="#0284C7"
          emissiveIntensity={0.75}
          transparent
          opacity={opacity}
        />
      </mesh>
      <mesh position={[0, shaft + 0.12, 0]}>
        <coneGeometry args={[0.12, 0.26, 14]} />
        <meshStandardMaterial
          color="#7DD3FC"
          emissive="#38BDF8"
          emissiveIntensity={0.9}
          transparent
          opacity={opacity}
        />
      </mesh>
    </group>
  );
};

export const World3D: React.FC<World3DProps> = ({
  frame,
  rainIntensity,
  seepageProgress,
  dampStainOpacity,
  xrayAmount,
  evaporateProgress,
  poreGlow,
  hairlineCrack,
  capillaryFlow,
  vaporPush,
  blisterProgress,
  moldRustProgress,
  primerProgress,
  fiberProgress,
  membraneProgress,
  flexTest,
  skyClear,
  ctaMix,
  camPos,
  lookAt,
}) => {
  const concreteTex = getPorousConcreteTexture();
  const plasterTex = getPlasterTexture();
  const brickTex = getBrickCutawayTexture();
  const dampTex = getDampMoldTexture();
  const membraneTex = getMembraneTexture();
  const fiberTex = getFiberMeshTexture();
  const floorTex = getInteriorFloorTexture();

  const totalW = ROOF_WORLD.X_MAX - ROOF_WORLD.X_MIN; // 10.8
  const totalD = Math.abs(ROOF_WORLD.Z_BACK - ROOF_WORLD.Z_CUT); // 6.4
  const midZ = (ROOF_WORLD.Z_BACK + ROOF_WORLD.Z_CUT) / 2; // -3.2

  const wallH = ROOF_WORLD.SLAB_BOTTOM_Y - ROOF_WORLD.INTERIOR_FLOOR_Y; // 3.57
  const wallMidY = (ROOF_WORLD.SLAB_BOTTOM_Y + ROOF_WORLD.INTERIOR_FLOOR_Y) / 2; // -1.235

  const slabH = ROOF_WORLD.SLAB_TOP_Y - ROOF_WORLD.SLAB_BOTTOM_Y; // 1.0
  const slabMidY = (ROOF_WORLD.SLAB_TOP_Y + ROOF_WORLD.SLAB_BOTTOM_Y) / 2; // 1.05

  // Warna langit mendung -> cerah
  const skyColorHex = useMemo(() => {
    const cStorm = new THREE.Color(V39_COLORS.skyStormMid);
    const cClear = new THREE.Color(V39_COLORS.skyClear);
    return '#' + cStorm.lerp(cClear, skyClear).getHexString();
  }, [skyClear]);

  // Warna besi tulangan baja bersih -> oranye-cokelat berkarat
  const rebarColorHex = useMemo(() => {
    const clean = new THREE.Color(V39_COLORS.rebarClean);
    const rust = new THREE.Color(V39_COLORS.rebarRust);
    return '#' + clean.lerp(rust, moldRustProgress).getHexString();
  }, [moldRustProgress]);

  // Muai susut mikro beton saat simulasi Scene 6
  const thermalFlexScale = 1 + (flexTest > 0.05 ? Math.sin(frame * 0.22) * 0.012 * flexTest : 0);

  // Jaringan terowongan pori-pori mikro di dalam penampang dak beton (terlihat saat xrayAmount / capillaryFlow)
  const poreChannels = useMemo(
    () => [
      { x: -3.2, z: -0.45, lean: 0.14 },
      { x: -2.35, z: -0.95, lean: -0.12 },
      { x: -1.4, z: -0.35, lean: 0.16 },
      { x: -0.55, z: -1.1, lean: -0.15 },
      { x: 0.35, z: -0.4, lean: 0.11 },
      { x: 1.25, z: -0.85, lean: -0.14 },
      { x: 2.2, z: -0.5, lean: 0.12 },
      { x: 3.1, z: -1.05, lean: -0.1 },
    ],
    [],
  );

  // Partikel rintik hujan
  const rainDrops = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        x: -4.8 + (i % 10) * 1.02 + Math.sin(i * 1.7) * 0.28,
        z: -0.4 - Math.floor(i / 10) * 1.35,
        phase: (i * 0.23) % 1,
        speed: 0.045 + (i % 4) * 0.01,
      })),
    [],
  );

  // Partikel uap putih menguap dari adukan semen (Scene 3)
  const vaporParticles = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        x: -3.8 + (i % 8) * 1.08 + Math.sin(i * 2.3) * 0.25,
        z: -0.5 - Math.floor(i / 8) * 1.75,
        phase: (i * 0.31) % 1,
      })),
    [],
  );

  // Gelembung cat menggelembung di dinding dalam & plafon (Scene 5)
  const blisters = useMemo(
    () => [
      { pos: [-2.4, -0.05, -5.66] as Vec3, r: 0.28 },
      { pos: [-1.1, -0.35, -5.66] as Vec3, r: 0.36 },
      { pos: [0.35, -0.15, -5.66] as Vec3, r: 0.31 },
      { pos: [1.65, -0.48, -5.66] as Vec3, r: 0.27 },
      { pos: [-1.6, 0.42, -1.6] as Vec3, r: 0.29 },
      { pos: [0.55, 0.42, -2.1] as Vec3, r: 0.33 },
    ],
    [],
  );

  // Geometri basis kamera untuk bidang redup & turntable CTA (Scene 7B)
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

    const bgCenter = camV.clone().add(forward.clone().multiplyScalar(6.5));
    const kitCenter = camV
      .clone()
      .add(forward.clone().multiplyScalar(4.1))
      .add(up.clone().multiplyScalar(0.86));
    const lightCenter = camV
      .clone()
      .add(forward.clone().multiplyScalar(2.4))
      .add(right.clone().multiplyScalar(1.3))
      .add(up.clone().multiplyScalar(1.7));

    return {
      bgPos: [bgCenter.x, bgCenter.y, bgCenter.z] as Vec3,
      bgRot: [euler.x, euler.y, euler.z] as Vec3,
      kitPos: [kitCenter.x, kitCenter.y, kitCenter.z] as Vec3,
      lightPos: [lightCenter.x, lightCenter.y, lightCenter.z] as Vec3,
    };
  }, [camPos, lookAt]);

  const slabOpacity = 1 - xrayAmount * 0.68;
  const rollerX = -4.2 + primerProgress * 8.1;

  return (
    <group>
      {/* 1. Latar Langit Besar (mendung-hujan -> cerah) */}
      <mesh position={[0, 4, -22]}>
        <planeGeometry args={[60, 48]} />
        <meshBasicMaterial color={skyColorHex} depthWrite={false} />
      </mesh>

      {/* Awan mendung di atas rumah (memudar saat skyClear -> 1) */}
      {skyClear < 0.95 && (
        <group position={[0, 6.1, -6.5]}>
          {[
            [-3.8, 0.2, 1.3],
            [-1.1, 0.45, 1.55],
            [1.6, 0.25, 1.4],
            [3.9, 0.1, 1.2],
          ].map(([cx, cy, r], i) => (
            <mesh key={`cloud-${i}`} position={[cx + (frame * 0.008) % 1.2, cy, 0]}>
              <sphereGeometry args={[r, 14, 12]} />
              <meshStandardMaterial
                color="#475569"
                roughness={0.95}
                transparent
                opacity={(1 - skyClear) * 0.72}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* ============================================================ */}
      {/* 2. STRUKTUR BAWAH & RUANG DALAM (FRAMING PENUH 9:16)         */}
      {/* ============================================================ */}
      {/* Blok pondasi tanah/subbase gelap di bagian paling bawah agar penuh tanpa ruang kosong */}
      <mesh position={[0, -4.45, midZ]} receiveShadow>
        <boxGeometry args={[totalW + 0.2, 1.5, totalD + 0.2]} />
        <meshStandardMaterial color="#1E293B" roughness={0.92} />
      </mesh>

      {/* Pelat lantai beton bawah (y: -3.7 .. -3.1) */}
      <mesh position={[0, -3.4, midZ]} receiveShadow castShadow>
        <boxGeometry args={[totalW, 0.6, totalD]} />
        <meshStandardMaterial map={concreteTex} roughness={0.9} />
      </mesh>
      {/* Besi tulangan pelat lantai bawah di potongan cutaway z = 0 */}
      {[-4.2, -2.8, -1.4, 0, 1.4, 2.8, 4.2].map((rx, i) => (
        <mesh key={`floor-rebar-${i}`} position={[rx, -3.4, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.1, 10]} />
          <meshStandardMaterial color={V39_COLORS.rebarClean} metalness={0.75} roughness={0.3} />
        </mesh>
      ))}

      {/* Lantai keramik interior ruang dalam (y: -3.1 .. -3.02) */}
      <mesh position={[0.25, -3.06, midZ + 0.1]} receiveShadow>
        <boxGeometry args={[totalW - 1.3, 0.08, totalD - 0.5]} />
        <meshStandardMaterial map={floorTex} roughness={0.28} metalness={0.05} />
      </mesh>

      {/* Dinding Kiri Cutaway (Lapis Bata Merah + Plester Luar + Cat Dalam) */}
      <group position={[ROOF_WORLD.X_MIN + 0.42, wallMidY, midZ]}>
        {/* Lapisan luar plesteran semen */}
        <mesh position={[-0.36, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.12, wallH, totalD]} />
          <meshStandardMaterial map={plasterTex} roughness={0.85} />
        </mesh>
        {/* Inti dinding bata merah cutaway (terlihat jelas di potongan depan) */}
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.6, wallH, totalD]} />
          <meshStandardMaterial map={brickTex} roughness={0.92} />
        </mesh>
        {/* Lapisan plester & cat interior sisi dalam */}
        <mesh position={[0.35, 0, 0]} receiveShadow>
          <boxGeometry args={[0.1, wallH, totalD - 0.2]} />
          <meshStandardMaterial color={V39_COLORS.interiorPaint} roughness={0.75} />
        </mesh>
      </group>

      {/* Dinding Belakang Ruang Dalam (bercat terang + jendela modern + plint bawah) */}
      <group position={[0.3, wallMidY, ROOF_WORLD.Z_BACK + 0.34]}>
        {/* Lapisan bata luar belakang */}
        <mesh position={[0, 0, -0.22]} receiveShadow>
          <boxGeometry args={[totalW - 0.7, wallH, 0.28]} />
          <meshStandardMaterial map={brickTex} roughness={0.9} />
        </mesh>
        {/* Dinding interior cat terang */}
        <mesh position={[0, 0, 0.02]} receiveShadow>
          <boxGeometry args={[totalW - 0.9, wallH, 0.2]} />
          <meshStandardMaterial color={V39_COLORS.interiorPaint} roughness={0.72} />
        </mesh>
        {/* Plint lantai gelap */}
        <mesh position={[0, -wallH / 2 + 0.14, 0.13]}>
          <boxGeometry args={[totalW - 0.9, 0.28, 0.04]} />
          <meshStandardMaterial color="#334155" roughness={0.65} />
        </mesh>
        {/* Jendela rumah modern berbingkai gelap di dinding belakang */}
        <group position={[1.35, -0.1, 0.14]}>
          <mesh>
            <boxGeometry args={[2.1, 1.55, 0.08]} />
            <meshStandardMaterial color="#1E293B" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[1.86, 1.32]} />
            <meshBasicMaterial color={skyClear > 0.4 ? '#E0F2FE' : '#94A3B8'} />
          </mesh>
          <mesh position={[0, 0, 0.04]}>
            <boxGeometry args={[0.06, 1.34, 0.04]} />
            <meshStandardMaterial color="#1E293B" roughness={0.5} />
          </mesh>
        </group>
      </group>

      {/* Kolom Sudut Kanan Belakang agar ruang terasa kokoh tetap terbuka ke cutaway */}
      <mesh position={[ROOF_WORLD.X_MAX - 0.35, wallMidY, ROOF_WORLD.Z_BACK + 0.4]} castShadow receiveShadow>
        <boxGeometry args={[0.7, wallH, 0.8]} />
        <meshStandardMaterial map={plasterTex} roughness={0.85} />
      </mesh>

      {/* Plafon Putih Ruang Dalam (y: 0.45 .. 0.55) */}
      <mesh position={[0.35, ROOF_WORLD.CEILING_Y + 0.05, midZ + 0.15]} receiveShadow>
        <boxGeometry args={[totalW - 0.95, 0.1, totalD - 0.35]} />
        <meshStandardMaterial color={V39_COLORS.ceilingWhite} roughness={0.78} />
      </mesh>

      {/* ============================================================ */}
      {/* 3. DAK ATAP BETON BERTULANG CUTAWAY (y: 0.55 .. 1.72)        */}
      {/* ============================================================ */}
      <group scale={[thermalFlexScale, 1, 1]}>
        {/* Pelat dak beton berpori (semi-transparan saat xrayAmount > 0 di Scene 3) */}
        <mesh position={[0, slabMidY, midZ]} castShadow receiveShadow>
          <boxGeometry args={[totalW, slabH, totalD]} />
          <meshStandardMaterial
            map={concreteTex}
            roughness={0.88}
            transparent={slabOpacity < 0.99}
            opacity={slabOpacity}
          />
        </mesh>

        {/* Lapisan plesteran acian atas dak (y: 1.55 .. 1.72) */}
        <mesh position={[0, ROOF_WORLD.SLAB_TOP_Y + 0.085, midZ]} receiveShadow>
          <boxGeometry args={[totalW, 0.17, totalD]} />
          <meshStandardMaterial
            map={plasterTex}
            roughness={0.82}
            transparent={slabOpacity < 0.99}
            opacity={slabOpacity}
          />
        </mesh>

        {/* Parapet / tanggul tepi dak kiri & belakang */}
        <mesh position={[ROOF_WORLD.X_MIN + 0.3, ROOF_WORLD.SCREED_TOP_Y + 0.32, midZ]} castShadow receiveShadow>
          <boxGeometry args={[0.6, 0.64, totalD]} />
          <meshStandardMaterial map={plasterTex} roughness={0.84} />
        </mesh>
        <mesh position={[0, ROOF_WORLD.SCREED_TOP_Y + 0.32, ROOF_WORLD.Z_BACK + 0.3]} castShadow receiveShadow>
          <boxGeometry args={[totalW, 0.64, 0.6]} />
          <meshStandardMaterial map={plasterTex} roughness={0.84} />
        </mesh>

        {/* Saluran buangan air hujan (talang) di tepi kanan dak */}
        <mesh position={[ROOF_WORLD.X_MAX - 0.18, ROOF_WORLD.SCREED_TOP_Y - 0.06, midZ]}>
          <boxGeometry args={[0.38, 0.16, totalD]} />
          <meshStandardMaterial color="#475569" roughness={0.55} metalness={0.25} />
        </mesh>

        {/* Besi Tulangan Dak Beton (berubah oranye-cokelat berkarat saat moldRustProgress) */}
        {[-4.2, -3.15, -2.1, -1.05, 0, 1.05, 2.1, 3.15, 4.2].map((rx, idx) => (
          <group key={`roof-rebar-${idx}`}>
            <mesh position={[rx, slabMidY + 0.22, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.055, 0.055, 0.12, 12]} />
              <meshStandardMaterial color={rebarColorHex} metalness={0.72 - moldRustProgress * 0.45} roughness={0.32 + moldRustProgress * 0.5} />
            </mesh>
            <mesh position={[rx, slabMidY - 0.22, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.055, 0.055, 0.12, 12]} />
              <meshStandardMaterial color={rebarColorHex} metalness={0.72 - moldRustProgress * 0.45} roughness={0.32 + moldRustProgress * 0.5} />
            </mesh>
            {/* Batang besi memanjang di dalam beton (terlihat saat mode X-ray Scene 3) */}
            {xrayAmount > 0.05 && (
              <mesh position={[rx, slabMidY, midZ]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.04, 0.04, totalD - 0.4, 8]} />
                <meshStandardMaterial color={rebarColorHex} metalness={0.65} roughness={0.35} />
              </mesh>
            )}
          </group>
        ))}
        {/* Besi tulangan melintang horizontal cutaway */}
        <mesh position={[0, slabMidY, 0.025]}>
          <boxGeometry args={[totalW - 0.4, 0.055, 0.04]} />
          <meshStandardMaterial
            color={rebarColorHex}
            metalness={0.7 - moldRustProgress * 0.45}
            roughness={0.34 + moldRustProgress * 0.48}
          />
        </mesh>
      </group>

      {/* ============================================================ */}
      {/* 4. SCENE 3: JARINGAN PORI MIKRO & UAP PENGERINGAN BETON      */}
      {/* ============================================================ */}
      {(poreGlow > 0.03 || capillaryFlow > 0.03) && (
        <group>
          {poreChannels.map((p, idx) => (
            <group key={`pore-${idx}`} position={[p.x, slabMidY, p.z]} rotation={[0, 0, p.lean]}>
              {/* Saluran terowongan pori utama */}
              <mesh>
                <cylinderGeometry args={[0.034, 0.044, slabH + 0.34, 10]} />
                <meshStandardMaterial
                  color={capillaryFlow > 0.05 ? '#38BDF8' : '#E2E8F0'}
                  emissive={capillaryFlow > 0.05 ? '#0EA5E9' : '#94A3B8'}
                  emissiveIntensity={capillaryFlow > 0.05 ? 1.15 * capillaryFlow : 0.45 * poreGlow}
                  transparent
                  opacity={Math.max(poreGlow * 0.85, capillaryFlow * 0.92)}
                />
              </mesh>
              {/* Cabang pori horizontal saling terhubung */}
              <mesh position={[0.28, (idx % 2 === 0 ? 1 : -1) * 0.16, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.022, 0.022, 0.72, 8]} />
                <meshStandardMaterial
                  color={capillaryFlow > 0.05 ? '#7DD3FC' : '#CBD5E1'}
                  emissive={capillaryFlow > 0.05 ? '#38BDF8' : '#64748B'}
                  emissiveIntensity={0.6}
                  transparent
                  opacity={Math.max(poreGlow * 0.7, capillaryFlow * 0.8)}
                />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* Partikel uap putih menguap ke atas saat beton mengering (Scene 3) */}
      {evaporateProgress > 0.05 && (
        <group>
          {vaporParticles.map((vp, idx) => {
            const cyc = (frame * 0.032 + vp.phase) % 1;
            const py = ROOF_WORLD.SCREED_TOP_Y + 0.1 + cyc * 1.9;
            const px = vp.x + Math.sin(frame * 0.1 + vp.phase * 6) * 0.14;
            const alpha = Math.sin(cyc * Math.PI) * evaporateProgress;
            return (
              <mesh key={`vapor-${idx}`} position={[px, py, vp.z]}>
                <sphereGeometry args={[0.075, 8, 8]} />
                <meshBasicMaterial color="#F8FAFC" transparent opacity={alpha * 0.75} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* ============================================================ */}
      {/* 5. SCENE 4: RETAK RAMBUT & ALIRAN KAPILER AIR BIRU-CYAN       */}
      {/* ============================================================ */}
      {hairlineCrack > 0.04 && (
        <group position={[-0.4, ROOF_WORLD.SCREED_TOP_Y + 0.015, -1.2]}>
          {/* Garis retak rambut bercabang di atas permukaan plester dak */}
          <mesh rotation={[-Math.PI / 2, 0, 0.18]} scale={[hairlineCrack, 1, 1]}>
            <planeGeometry args={[4.6, 0.045]} />
            <meshBasicMaterial color="#0F172A" />
          </mesh>
          <mesh position={[0.6, 0.002, 0.55]} rotation={[-Math.PI / 2, 0, -0.45]} scale={[hairlineCrack, 1, 1]}>
            <planeGeometry args={[2.2, 0.035]} />
            <meshBasicMaterial color="#1E293B" />
          </mesh>
        </group>
      )}

      {/* Partikel air biru-cyan tersedot turun menembus saluran kapiler (Scene 1 & 4) */}
      {(seepageProgress > 0.05 || capillaryFlow > 0.05) && (
        <group>
          {[-3.1, -1.4, -0.35, 0.55, 1.8].map((sx, idx) => {
            const activeAmt = Math.max(seepageProgress, capillaryFlow);
            const cyc = (frame * 0.055 + idx * 0.21) % 1;
            const py = ROOF_WORLD.SCREED_TOP_Y - cyc * (ROOF_WORLD.SCREED_TOP_Y - ROOF_WORLD.CEILING_Y + 0.9);
            const sz = idx % 2 === 0 ? -0.18 : -0.95;
            return (
              <group key={`seep-drop-${idx}`}>
                {/* Butir air mengalir menyusuri saluran */}
                <mesh position={[sx, py, sz]}>
                  <sphereGeometry args={[0.065, 10, 10]} />
                  <meshStandardMaterial
                    color="#38BDF8"
                    emissive="#0EA5E9"
                    emissiveIntensity={1.1}
                    transparent
                    opacity={activeAmt * 0.92}
                  />
                </mesh>
                {/* Tetesan jatuh di ruang dalam di bawah plafon */}
                {py < ROOF_WORLD.CEILING_Y && (
                  <mesh position={[sx, py - 0.15, sz]}>
                    <coneGeometry args={[0.04, 0.14, 8]} />
                    <meshBasicMaterial color="#7DD3FC" transparent opacity={activeAmt * 0.85} />
                  </mesh>
                )}
              </group>
            );
          })}
        </group>
      )}

      {/* ============================================================ */}
      {/* 6. SCENE 1 & 5: BERCAK LEMBAP, JAMUR, GELEMBUNG & KUPAS CAT  */}
      {/* ============================================================ */}
      {(dampStainOpacity > 0.03 || moldRustProgress > 0.03) && (
        <group>
          {/* Bercak lembap cokelat-kuning & jamur di plafon dalam */}
          <mesh position={[-0.2, ROOF_WORLD.CEILING_Y - 0.01, -2.5]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[7.4, 4.4]} />
            <meshBasicMaterial
              map={dampTex}
              transparent
              opacity={Math.min(0.95, Math.max(dampStainOpacity, moldRustProgress))}
              depthWrite={false}
            />
          </mesh>

          {/* Bercak lembap & koloni jamur di bagian atas dinding dalam belakang */}
          <mesh position={[-0.4, ROOF_WORLD.CEILING_Y - 0.85, ROOF_WORLD.Z_BACK + 0.455]}>
            <planeGeometry args={[7.2, 2.1]} />
            <meshBasicMaterial
              map={dampTex}
              transparent
              opacity={Math.min(0.96, Math.max(dampStainOpacity * 0.85, moldRustProgress))}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}

      {/* Panah tekanan uap air mendorong cat dari belakang dinding (Scene 5) */}
      {vaporPush > 0.04 && (
        <group>
          {[-2.2, -0.8, 0.6].map((vx, idx) => (
            <VaporArrow3D
              key={`vpush-${idx}`}
              position={[vx, -0.25, ROOF_WORLD.Z_BACK + 0.3]}
              rotation={[Math.PI / 2, 0, 0]}
              length={0.75 * vaporPush}
              opacity={vaporPush}
            />
          ))}
        </group>
      )}

      {/* Gelembung cat menggelembung (blistering) & serpihan cat mengelupas (Scene 5) */}
      {blisterProgress > 0.04 && (
        <group>
          {blisters.map((b, idx) => {
            const scaleAmt = Math.min(1.15, blisterProgress * 1.15);
            const isCeiling = idx >= 4;
            return (
              <group key={`blister-${idx}`} position={b.pos}>
                <mesh scale={isCeiling ? [scaleAmt, scaleAmt * 0.45, scaleAmt] : [scaleAmt, scaleAmt, scaleAmt * 0.48]}>
                  <sphereGeometry args={[b.r, 16, 12]} />
                  <meshStandardMaterial color="#E2E8F0" roughness={0.68} />
                </mesh>
                {/* Serpihan cat retak mengelupas setelah blisterProgress > 0.55 */}
                {blisterProgress > 0.55 && !isCeiling && (
                  <mesh
                    position={[0.12, -0.18 * (blisterProgress - 0.55), 0.14]}
                    rotation={[0.45 * blisterProgress, 0.15, -0.2]}
                  >
                    <planeGeometry args={[b.r * 1.1, b.r * 0.9]} />
                    <meshStandardMaterial color="#CBD5E1" side={THREE.DoubleSide} roughness={0.75} />
                  </mesh>
                )}
              </group>
            );
          })}
        </group>
      )}

      {/* ============================================================ */}
      {/* 7. SCENE 6 & 7: 3 LAPIS WATERPROOFING ELASTOMER + FIBER      */}
      {/* ============================================================ */}
      {/* Lapis 1: Primer tipis menutup pori permukaan atas dak */}
      {primerProgress > 0.02 && (
        <group>
          <mesh
            position={[
              ROOF_WORLD.X_MIN + 0.6 + ((totalW - 1.5) * primerProgress) / 2,
              ROOF_WORLD.SCREED_TOP_Y + 0.015,
              midZ + 0.25,
            ]}
          >
            <boxGeometry args={[Math.max(0.1, (totalW - 1.5) * primerProgress), 0.03, totalD - 0.65]} />
            <meshStandardMaterial color={V39_COLORS.primer} roughness={0.42} transparent opacity={0.82} />
          </mesh>

          {/* Kuas rol bergerak mengoles primer (tampil selama primer belum selesai penuh) */}
          {primerProgress < 0.98 && (
            <PaintRoller3D
              position={[rollerX, ROOF_WORLD.SCREED_TOP_Y + 0.18, -1.6]}
              rotation={[0.35, 0, -0.22]}
              scale={1.35}
              wetPrimer
            />
          )}
        </group>
      )}

      {/* Lapis 2: Lembaran Jaring Serat Fiber Putih Membentang Mulus */}
      {fiberProgress > 0.02 && (
        <mesh
          position={[
            ROOF_WORLD.X_MIN + 0.6 + ((totalW - 1.5) * fiberProgress) / 2,
            ROOF_WORLD.SCREED_TOP_Y + 0.048,
            midZ + 0.25,
          ]}
        >
          <boxGeometry args={[Math.max(0.1, (totalW - 1.5) * fiberProgress), 0.032, totalD - 0.65]} />
          <meshStandardMaterial map={fiberTex} color="#FFFFFF" transparent opacity={0.94} roughness={0.55} />
        </mesh>
      )}

      {/* Lapis 3: Membran Karet Waterproofing Elastomer (melentur ikut muai susut beton) */}
      {membraneProgress > 0.02 && (
        <group scale={[thermalFlexScale, 1, 1]}>
          <mesh
            position={[
              ROOF_WORLD.X_MIN + 0.6 + ((totalW - 1.5) * membraneProgress) / 2,
              ROOF_WORLD.SCREED_TOP_Y + 0.088,
              midZ + 0.25,
            ]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[Math.max(0.1, (totalW - 1.5) * membraneProgress), 0.065, totalD - 0.6]} />
            <meshStandardMaterial map={membraneTex} roughness={0.26} metalness={0.08} />
          </mesh>
          {/* Upturn membran naik ke pangkal parapet kiri & belakang */}
          {membraneProgress > 0.25 && (
            <mesh position={[ROOF_WORLD.X_MIN + 0.63, ROOF_WORLD.SCREED_TOP_Y + 0.26, midZ + 0.25]}>
              <boxGeometry args={[0.06, 0.36, totalD - 0.6]} />
              <meshStandardMaterial map={membraneTex} roughness={0.28} />
            </mesh>
          )}
        </group>
      )}

      {/* ============================================================ */}
      {/* 8. HUJAN TURUN & PANTULAN AIR DI ATAS DAK                    */}
      {/* ============================================================ */}
      {rainIntensity > 0.03 && (
        <group>
          {rainDrops.map((d, i) => {
            const cyc = (frame * d.speed + d.phase) % 1;
            const py = 5.4 - cyc * 3.65;
            const bounced = membraneProgress > 0.65 && py < ROOF_WORLD.SCREED_TOP_Y + 0.35;
            const px = bounced ? d.x + (ROOF_WORLD.SCREED_TOP_Y + 0.35 - py) * 1.9 : d.x;
            const finalY = bounced
              ? ROOF_WORLD.SCREED_TOP_Y + 0.16 + Math.abs(Math.sin((cyc * 8 + i) * 1.5)) * 0.14
              : py;

            return (
              <mesh key={`rain-${i}`} position={[Math.min(ROOF_WORLD.X_MAX - 0.2, px), finalY, d.z]}>
                <cylinderGeometry args={[0.016, 0.022, bounced ? 0.12 : 0.28, 6]} />
                <meshBasicMaterial
                  color="#7DD3FC"
                  transparent
                  opacity={rainIntensity * 0.8}
                />
              </mesh>
            );
          })}

          {/* Aliran air hujan meluncur masuk ke talang buangan di kanan saat membran aktif */}
          {membraneProgress > 0.7 && (
            <mesh position={[ROOF_WORLD.X_MAX - 0.18, ROOF_WORLD.SCREED_TOP_Y + 0.02, midZ]}>
              <boxGeometry args={[0.3, 0.06, totalD - 0.2]} />
              <meshStandardMaterial color="#38BDF8" roughness={0.15} transparent opacity={0.8} />
            </mesh>
          )}
        </group>
      )}

      {/* ============================================================ */}
      {/* 9. LATAR REDUP GELAP + TURNTABLE 3D AFFILIATE (SCENE 7B)    */}
      {/* ============================================================ */}
      {ctaMix > 0.01 && (
        <group>
          {/* Plane gelap atmosferik meredupkan diorama latar belakang */}
          <mesh position={ctaBasis.bgPos} rotation={ctaBasis.bgRot}>
            <planeGeometry args={[28, 36]} />
            <meshBasicMaterial color="#05080D" transparent opacity={ctaMix * 0.86} depthWrite={false} />
          </mesh>

          {/* Lampu studio khusus menyorot paket 3D turntable agar mengkilap tajam */}
          <pointLight position={ctaBasis.lightPos} intensity={ctaMix * 16} distance={15} color="#FFFBEB" />

          {/* Paket 3D Kaleng Cat Waterproofing + Serat Fiber + Kuas Rol berputar di atas-tengah */}
          <group position={ctaBasis.kitPos} rotation={[0.22, 0, 0]} scale={ctaMix * 1.15}>
            {/* Piringan alas turntable gelap + cincin amber */}
            <mesh position={[0, -0.52, 0]}>
              <cylinderGeometry args={[1.05, 1.12, 0.07, 40]} />
              <meshStandardMaterial color="#111827" roughness={0.38} metalness={0.5} />
            </mesh>
            <mesh position={[0, -0.485, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.07, 0.024, 12, 48]} />
              <meshStandardMaterial color="#F59E0B" emissive="#F59E0B" emissiveIntensity={0.85} />
            </mesh>

            {/* Paket 3D berputar perlahan */}
            <WaterproofingKit3D
              position={[0, 0, 0]}
              rotation={[0, frame * 0.04, 0]}
              scale={1.0}
            />
          </group>
        </group>
      )}
    </group>
  );
};
