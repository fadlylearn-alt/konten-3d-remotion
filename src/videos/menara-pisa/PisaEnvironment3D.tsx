import React, { useMemo } from 'react';
import { Easing, interpolate } from 'remotion';
import * as THREE from 'three';
import {
  getClaySoilTexture,
  getGrassTexture,
  getSkyDayDomeTexture,
  getSkyGoldDomeTexture,
  getStonePathTexture,
  V60_COLORS,
} from './textures';
import { V60_CUES } from './timeline';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeCubic = (f: number, a: number, b: number, outA = 0, outB = 1) =>
  interpolate(f, [a, b], [outA, outB], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

/** SkyDome outdoor biru cerah Italia -> Golden Hour + awan low-poly bergerak pelan (ramah swangle). */
export const OutdoorSkyAndAtmosphere: React.FC<{
  frame: number;
  goldenMix: number;
}> = ({ frame, goldenMix }) => {
  const skyDay = getSkyDayDomeTexture();
  const skyGold = getSkyGoldDomeTexture();

  const clouds = useMemo(
    () => [
      { baseX: -26, y: 22, z: -48, s: 2.2, speed: 0.012 },
      { baseX: 12, y: 26, z: -56, s: 2.6, speed: 0.009 },
      { baseX: 34, y: 19, z: -44, s: 1.9, speed: 0.014 },
      { baseX: -8, y: 31, z: -64, s: 3.0, speed: 0.007 },
      { baseX: -42, y: 24, z: -38, s: 2.1, speed: 0.011 },
      { baseX: 28, y: 28, z: -68, s: 2.4, speed: 0.008 },
    ],
    []
  );

  const cloudColor = useMemo(() => {
    const c = new THREE.Color('#FFFFFF').lerp(new THREE.Color('#FFE0B8'), goldenMix);
    return c.getStyle();
  }, [goldenMix]);

  return (
    <group>
      {/* Kubah langit siang */}
      <mesh renderOrder={-10}>
        <sphereGeometry args={[138, 24, 16]} />
        <meshBasicMaterial map={skyDay} side={THREE.BackSide} fog={false} depthWrite={false} />
      </mesh>

      {/* Kubah langit Golden Hour transisi halus tanpa custom GLSL shader */}
      {goldenMix > 0.01 && (
        <mesh renderOrder={-9}>
          <sphereGeometry args={[135, 24, 16]} />
          <meshBasicMaterial
            map={skyGold}
            side={THREE.BackSide}
            transparent
            opacity={goldenMix}
            fog={false}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Gugus awan low-poly bergerak pelan */}
      {clouds.map((cl, i) => {
        const drift = ((cl.baseX + frame * cl.speed + 60) % 120) - 60;
        return (
          <group key={i} position={[drift, cl.y, cl.z]} scale={[cl.s, cl.s * 0.62, cl.s * 0.72]}>
            <mesh position={[0, 0, 0]}>
              <dodecahedronGeometry args={[1.6, 0]} />
              <meshStandardMaterial color={cloudColor} roughness={0.95} metalness={0} />
            </mesh>
            <mesh position={[-1.4, -0.25, 0.2]}>
              <dodecahedronGeometry args={[1.15, 0]} />
              <meshStandardMaterial color={cloudColor} roughness={0.95} metalness={0} />
            </mesh>
            <mesh position={[1.35, -0.2, -0.15]}>
              <dodecahedronGeometry args={[1.25, 0]} />
              <meshStandardMaterial color={cloudColor} roughness={0.95} metalness={0} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/** Pohon cemara/cypress Italia low-poly ramping. */
const CypressTree: React.FC<{ pos: [number, number, number]; scale?: number; goldenMix: number }> = ({
  pos,
  scale = 1,
  goldenMix,
}) => {
  const leafDark = new THREE.Color(V60_COLORS.cypressDark)
    .lerp(new THREE.Color('#3B4A28'), goldenMix * 0.5)
    .getStyle();
  const leafMid = new THREE.Color(V60_COLORS.cypressMid)
    .lerp(new THREE.Color('#5A6132'), goldenMix * 0.45)
    .getStyle();
  return (
    <group position={pos} scale={scale}>
      {/* Batang kayu */}
      <mesh position={[0, 0.65, 0]} castShadow>
        <cylinderGeometry args={[0.11, 0.16, 1.3, 6]} />
        <meshStandardMaterial color={V60_COLORS.trunkBrown} roughness={0.92} />
      </mesh>
      {/* Tajuk cemara bertingkat ramping */}
      <mesh position={[0, 2.25, 0]} castShadow>
        <coneGeometry args={[0.72, 2.5, 7]} />
        <meshStandardMaterial color={leafDark} roughness={0.88} />
      </mesh>
      <mesh position={[0, 3.35, 0]} castShadow>
        <coneGeometry args={[0.56, 2.2, 7]} />
        <meshStandardMaterial color={leafMid} roughness={0.86} />
      </mesh>
      <mesh position={[0, 4.35, 0]} castShadow>
        <coneGeometry args={[0.34, 1.5, 7]} />
        <meshStandardMaterial color={leafDark} roughness={0.86} />
      </mesh>
    </group>
  );
};

/** Siluet jauh Baptistery / Katedral marmer krem Piazza dei Miracoli (ringan, memberi kedalaman lokasi). */
const DistantPiazzaSilhouette: React.FC<{ goldenMix: number }> = ({ goldenMix }) => {
  const wallCol = new THREE.Color('#ECE5D6').lerp(new THREE.Color('#F2CFA8'), goldenMix * 0.45).getStyle();
  const roofCol = new THREE.Color('#C86D51').lerp(new THREE.Color('#B55A3F'), goldenMix * 0.35).getStyle();
  return (
    <group position={[-18, 0, -28]} rotation={[0, 0.28, 0]}>
      {/* Badan Katedral Duomo rendah */}
      <mesh position={[0, 2.1, 0]}>
        <boxGeometry args={[9.2, 4.2, 4.6]} />
        <meshStandardMaterial color={wallCol} roughness={0.86} />
      </mesh>
      <mesh position={[0, 4.5, 0]}>
        <boxGeometry args={[9.6, 0.65, 5.0]} />
        <meshStandardMaterial color={roofCol} roughness={0.82} />
      </mesh>
      {/* Kubah Baptistery di sisi jauh */}
      <group position={[-7.8, 0, 2.5]}>
        <mesh position={[0, 1.85, 0]}>
          <cylinderGeometry args={[2.1, 2.1, 3.7, 14]} />
          <meshStandardMaterial color={wallCol} roughness={0.86} />
        </mesh>
        <mesh position={[0, 3.7, 0]}>
          <sphereGeometry args={[2.0, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={roofCol} roughness={0.82} />
        </mesh>
      </group>
    </group>
  );
};

/** Partikel pori air/udara di tanah lempung (InstancedMesh ringan 36 buah — memadat saat Jeda 100 Tahun). */
const SoilPoreParticles: React.FC<{ consolidationMix: number; visible: boolean }> = ({
  consolidationMix,
  visible,
}) => {
  const count = 36;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const meshRef = React.useRef<THREE.InstancedMesh>(null);

  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const col = i % 9;
        const row = Math.floor(i / 9);
        return {
          x: -3.9 + col * 0.98 + ((i * 37) % 10 - 5) * 0.04,
          y: -0.96 - row * 0.36 + ((i * 19) % 10 - 5) * 0.025,
          z: -0.05 + (i % 3) * 0.015,
          baseR: 0.095 + (i % 4) * 0.018,
        };
      }),
    []
  );

  React.useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      // Pori merapat & mengecil perlahan saat konsolidasi tanah
      const compactY = s.y + consolidationMix * (s.y < -1.4 ? 0.16 : 0.08);
      const scale = lerp(1.0, 0.38, consolidationMix);
      dummy.position.set(s.x, compactY, 0.12 + (i % 3) * 0.015);
      dummy.scale.setScalar(s.baseR * scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [consolidationMix, dummy, seeds]);

  if (!visible) return null;

  const poreColor = new THREE.Color('#38BDF8').lerp(new THREE.Color('#10B981'), consolidationMix).getStyle();

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 8, 6]} />
      <meshStandardMaterial
        color={poreColor}
        emissive={poreColor}
        emissiveIntensity={0.28 + consolidationMix * 0.35}
        roughness={0.35}
        transparent
        opacity={lerp(0.82, 0.65, consolidationMix)}
      />
    </instancedMesh>
  );
};

/** Lanskap Piazza dei Miracoli + Penampang Cutaway Geoteknik menyatu dengan dunia luar (tanpa kotak diorama). */
export const TuscanyLandscape: React.FC<{
  frame: number;
  cutawayMix: number;
  goldenMix: number;
}> = ({ frame, cutawayMix, goldenMix }) => {
  const grassTex = getGrassTexture();
  const stoneTex = getStonePathTexture();
  const clayTex = getClaySoilTexture();

  // Animasi konsolidasi tanah (Jeda 100 tahun)
  const consolidationMix = easeCubic(frame, V60_CUES.S3_CONSOL_START, V60_CUES.S3_CONSOL_END);

  const grassColor = new THREE.Color('#FFFFFF')
    .lerp(new THREE.Color('#F5CFA0'), goldenMix * 0.32)
    .getStyle();
  const hillNearCol = new THREE.Color(V60_COLORS.hillNear)
    .lerp(new THREE.Color('#9E8A57'), goldenMix * 0.42)
    .getStyle();
  const hillFarCol = new THREE.Color(V60_COLORS.hillFar)
    .lerp(new THREE.Color('#B59A7C'), goldenMix * 0.5)
    .getStyle();
  const clayColor = new THREE.Color('#FFFFFF')
    .lerp(new THREE.Color('#8A6A52'), consolidationMix * 0.25)
    .getStyle();

  // Pohon cypress low-poly mengelilingi Piazza (tidak menghalangi kamera depan & potongan cutaway)
  const trees = useMemo(
    () =>
      [
        { pos: [-11.5, 0, -10.5] as [number, number, number], s: 1.25 },
        { pos: [-9.2, 0, -12.8] as [number, number, number], s: 1.05 },
        { pos: [10.8, 0, -9.8] as [number, number, number], s: 1.3 },
        { pos: [13.2, 0, -13.5] as [number, number, number], s: 1.1 },
        { pos: [8.4, 0, -15.6] as [number, number, number], s: 0.95 },
        { pos: [-15.8, 0, -14.2] as [number, number, number], s: 1.18 },
        { pos: [17.4, 0, -8.5] as [number, number, number], s: 1.22 },
        { pos: [-18.5, 0, -4.5] as [number, number, number], s: 1.08 },
        { pos: [20.0, 0, 2.5] as [number, number, number], s: 1.15 },
        { pos: [-16.2, 0, 6.2] as [number, number, number], s: 0.96 },
      ],
    []
  );

  // Pergerakan tirai penutup tanah depan saat cutaway terbuka
  const coverDropY = -cutawayMix * 5.2;
  const showCutaway = cutawayMix > 0.015;
  const showCover = cutawayMix < 0.96;

  // Kedalaman kompresi lempung lunak lebih dalam di sisi selatan (+X)
  const clayPulse = Math.sin(frame * 0.14) * 0.025 * (1 - consolidationMix * 0.7);
  const waterPulse = 0.56 + Math.sin(frame * 0.1) * 0.08;

  // Dimensi bukaan parit potongan tanah depan (x in [-5.2, 5.2], z in [0, 3.4])
  const pitW = 10.4;
  const pitHalf = pitW / 2;
  const pitDepth = 3.4;

  return (
    <group>
      {/* ==================== HAMPARAN RUMPUT LUAS PIAZZA DEI MIRACOLI ==================== */}
      {/* Bidang rumput belakang penuh (z <= 0) */}
      <mesh position={[0, 0, -60]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[240, 120]} />
        <meshStandardMaterial map={grassTex} color={grassColor} roughness={0.94} metalness={0.01} />
      </mesh>
      {/* Bidang rumput kiri (x <= -5.2, z > 0) */}
      <mesh position={[-pitHalf - 57.4, 0, 60]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[114.8, 120]} />
        <meshStandardMaterial map={grassTex} color={grassColor} roughness={0.94} metalness={0.01} />
      </mesh>
      {/* Bidang rumput kanan (x >= 5.2, z > 0) */}
      <mesh position={[pitHalf + 57.4, 0, 60]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[114.8, 120]} />
        <meshStandardMaterial map={grassTex} color={grassColor} roughness={0.94} metalness={0.01} />
      </mesh>
      {/* Bidang rumput depan jauh (z >= 3.4, di antara x = -5.2..5.2) */}
      <mesh position={[0, 0, pitDepth + 58.3]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[pitW, 116.6]} />
        <meshStandardMaterial map={grassTex} color={grassColor} roughness={0.94} metalness={0.01} />
      </mesh>

      {/* ==================== PENUTUP TANAH DEPAN (TURUN SAAT CUTAWAY) ==================== */}
      {showCover && (
        <group position={[0, coverDropY, 0]}>
          <mesh position={[0, 0, pitDepth / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[pitW, pitDepth]} />
            <meshStandardMaterial map={grassTex} color={grassColor} roughness={0.94} metalness={0.01} />
          </mesh>
          {/* Setengah depan plaza batu krem di sekeliling menara (anti Z-fighting) */}
          <mesh position={[0, 0.04, 0]} rotation={[0, 0, 0]} receiveShadow>
            <cylinderGeometry args={[2.55, 2.65, 0.08, 28, 1, false, -Math.PI / 2, Math.PI]} />
            <meshStandardMaterial map={stoneTex} roughness={0.86} polygonOffset polygonOffsetFactor={-1} />
          </mesh>
        </group>
      )}

      {/* Setengah belakang plaza batu krem melingkar di dasar menara (anti Z-fighting) */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <cylinderGeometry args={[2.55, 2.65, 0.08, 28, 1, false, Math.PI / 2, Math.PI]} />
        <meshStandardMaterial map={stoneTex} roughness={0.86} polygonOffset polygonOffsetFactor={-1} />
      </mesh>

      {/* Jalan setapak batu krem memanjang di kejauhan (y = 0.04 anti Z-fighting) */}
      <mesh position={[0, 0.04, 13.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2.3, 20]} />
        <meshStandardMaterial map={stoneTex} roughness={0.88} />
      </mesh>
      <mesh position={[-12, 0.04, -11.5]} rotation={[-Math.PI / 2, 0, -0.35]} receiveShadow>
        <planeGeometry args={[18, 2.0]} />
        <meshStandardMaterial map={stoneTex} roughness={0.88} />
      </mesh>

      {/* ==================== POTONGAN PENAMPANG BAWAH TANAH (GEOTEKNIK) ==================== */}
      {showCutaway && (
        <group>
          {/* Dinding samping kiri parit cutaway (x = -pitHalf) */}
          <mesh position={[-pitHalf, -1.95, pitDepth / 2]}>
            <boxGeometry args={[0.16, 3.9, pitDepth]} />
            <meshStandardMaterial color={V60_COLORS.cutWallDark} roughness={0.96} />
          </mesh>
          {/* Dinding samping kanan parit cutaway (x = +pitHalf) */}
          <mesh position={[pitHalf, -1.95, pitDepth / 2]}>
            <boxGeometry args={[0.16, 3.9, pitDepth]} />
            <meshStandardMaterial color={V60_COLORS.cutWallDark} roughness={0.96} />
          </mesh>
          {/* Lantai bawah parit cutaway */}
          <mesh position={[0, -3.9, pitDepth / 2]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[pitW, pitDepth]} />
            <meshStandardMaterial color="#362519" roughness={0.98} />
          </mesh>
          {/* Tepi belakang depan bawah tanah rumput (penutup bagian luar bibir) */}
          <mesh position={[0, -1.95, pitDepth + 0.08]}>
            <boxGeometry args={[pitW + 0.32, 3.9, 0.16]} />
            <meshStandardMaterial color={V60_COLORS.cutWallDark} roughness={0.96} />
          </mesh>

          {/* ---- STRATIFIKASI UTAMA DI BIDANG BELAKANG z = 0 (MENGHADAP KAMERA) ---- */}
          {/* Lapisan 1: Kerak rumput hijau tipis (y = -0.02 .. -0.22) */}
          <mesh position={[0, -0.12, -0.06]}>
            <boxGeometry args={[pitW, 0.2, 0.12]} />
            <meshStandardMaterial color={V60_COLORS.grassDark} roughness={0.92} />
          </mesh>

          {/* Lapisan 2: Tanah lanau / topsoil (y = -0.22 .. -0.78) */}
          <mesh position={[0, -0.5, -0.08]}>
            <boxGeometry args={[pitW, 0.56, 0.16]} />
            <meshStandardMaterial color={V60_COLORS.soilTop} roughness={0.94} />
          </mesh>

          {/* Lapisan 3: Tanah lempung lunak cokelat tua bekas rawa (terkompresi lebih dalam di sisi selatan +X) */}
          <mesh position={[0, -1.66 + consolidationMix * 0.08, -0.1]}>
            <boxGeometry args={[pitW, 1.76 - consolidationMix * 0.16, 0.2]} />
            <meshStandardMaterial map={clayTex} color={clayColor} roughness={0.95} />
          </mesh>

          {/* Blok tekanan kompresi lebih gelap di bawah sisi selatan (+X) */}
          <mesh position={[1.45, -1.42 + clayPulse, 0.03]} rotation={[0, 0, -0.09]}>
            <boxGeometry args={[4.4, 0.96, 0.08]} />
            <meshStandardMaterial
              color="#432818"
              emissive="#7C2D12"
              emissiveIntensity={0.08}
              roughness={0.94}
            />
          </mesh>

          {/* Kantong air tanah biru (sisi selatan & tengah bawah) */}
          <mesh position={[1.15, -1.82 + clayPulse * 0.5, 0.075]} rotation={[0, 0, -0.06]} scale={[1.85, 0.42, 0.1]}>
            <sphereGeometry args={[1, 14, 10]} />
            <meshStandardMaterial
              color={V60_COLORS.waterPocket}
              emissive="#0EA5E9"
              emissiveIntensity={0.22}
              transparent
              opacity={waterPulse * (1 - consolidationMix * 0.25)}
              roughness={0.25}
            />
          </mesh>
          <mesh position={[-1.9, -2.05, 0.075]} scale={[1.15, 0.3, 0.08]}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshStandardMaterial
              color={V60_COLORS.waterPocket}
              emissive="#0EA5E9"
              emissiveIntensity={0.18}
              transparent
              opacity={waterPulse * 0.72 * (1 - consolidationMix * 0.3)}
              roughness={0.25}
            />
          </mesh>

          {/* Garis hijau tipis indikator konsolidasi tanah saat Jeda 100 Tahun */}
          {consolidationMix > 0.02 && (
            <mesh position={[0, -0.82 + consolidationMix * 0.04, 0.11]}>
              <boxGeometry args={[pitW - 0.8, 0.055, 0.04]} />
              <meshStandardMaterial
                color="#10B981"
                emissive="#10B981"
                emissiveIntensity={0.85 * Math.sin(consolidationMix * Math.PI)}
              />
            </mesh>
          )}

          {/* Lapisan 4: Pasir / kerikil padat dasar (y = -2.55 .. -3.88) */}
          <mesh position={[0, -3.22, -0.12]}>
            <boxGeometry args={[pitW, 1.34, 0.24]} />
            <meshStandardMaterial color={V60_COLORS.sandBase} roughness={0.96} />
          </mesh>

          {/* Partikel pori tanah (InstancedMesh ringan) */}
          <SoilPoreParticles consolidationMix={consolidationMix} visible={showCutaway} />

          {/* Garis pengukur kedalaman fondasi 3 M di sisi kanan fondasi */}
          <group position={[2.05, -0.34, 0.16]}>
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[0.045, 0.72, 0.03]} />
              <meshStandardMaterial color="#FACC15" emissive="#FACC15" emissiveIntensity={0.45} />
            </mesh>
            <mesh position={[-0.12, 0.35, 0]}>
              <boxGeometry args={[0.28, 0.045, 0.03]} />
              <meshStandardMaterial color="#FACC15" emissive="#FACC15" emissiveIntensity={0.45} />
            </mesh>
            <mesh position={[-0.12, -0.35, 0]}>
              <boxGeometry args={[0.28, 0.045, 0.03]} />
              <meshStandardMaterial color="#FACC15" emissive="#FACC15" emissiveIntensity={0.45} />
            </mesh>
          </group>
        </group>
      )}

      {/* ==================== SILUET BUKIT TUSCANY HALUS DI KEJAUHAN ==================== */}
      <mesh position={[-28, -5.5, -52]} scale={[1.8, 0.62, 1.0]}>
        <sphereGeometry args={[20, 18, 12]} />
        <meshStandardMaterial color={hillNearCol} roughness={0.96} />
      </mesh>
      <mesh position={[24, -6.2, -56]} scale={[2.1, 0.68, 1.1]}>
        <sphereGeometry args={[22, 18, 12]} />
        <meshStandardMaterial color={hillNearCol} roughness={0.96} />
      </mesh>
      <mesh position={[2, -9.0, -76]} scale={[2.8, 0.72, 1.1]}>
        <sphereGeometry args={[26, 18, 12]} />
        <meshStandardMaterial color={hillFarCol} roughness={0.98} />
      </mesh>
      <mesh position={[-48, -8.2, -32]} scale={[1.6, 0.62, 1.8]}>
        <sphereGeometry args={[18, 14, 10]} />
        <meshStandardMaterial color={hillFarCol} roughness={0.98} />
      </mesh>
      <mesh position={[50, -7.8, -28]} scale={[1.6, 0.58, 1.8]}>
        <sphereGeometry args={[19, 14, 10]} />
        <meshStandardMaterial color={hillFarCol} roughness={0.98} />
      </mesh>

      {/* Siluet Katedral & Baptistery jauh di Piazza dei Miracoli */}
      <DistantPiazzaSilhouette goldenMix={goldenMix} />

      {/* Deretan pohon cemara/cypress Italia low-poly */}
      {trees.map((t, idx) => (
        <CypressTree key={idx} pos={t.pos} scale={t.s} goldenMix={goldenMix} />
      ))}
    </group>
  );
};
