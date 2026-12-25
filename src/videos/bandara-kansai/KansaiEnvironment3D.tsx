import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { Easing, interpolate } from 'remotion';
import * as THREE from 'three';
import {
  getHardBedrockTexture,
  getKansaiSkyDayTexture,
  getKansaiSkyGoldTexture,
  getOsakaOceanTexture,
  getRockFillTexture,
  getRunwayTexture,
  getSoftClayTexture,
  V62_COLORS,
} from './textures';
import { V62_CUES } from './timeline';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeCubic = (f: number, a: number, b: number, outA = 0, outB = 1) =>
  interpolate(f, [a, b], [outA, outB], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

/** Kubah langit Teluk Osaka cerah -> Golden Hour senja + awan low-poly bergerak pelan. */
export const KansaiSkyAndAtmosphere: React.FC<{
  frame: number;
  goldenMix: number;
}> = ({ frame, goldenMix }) => {
  const skyDay = getKansaiSkyDayTexture();
  const skyGold = getKansaiSkyGoldTexture();

  const clouds = useMemo(
    () => [
      { baseX: -32, y: 20, z: -56, s: 2.5, speed: 0.014 },
      { baseX: 12, y: 25, z: -64, s: 2.9, speed: 0.01 },
      { baseX: 38, y: 17, z: -48, s: 2.1, speed: 0.016 },
      { baseX: -6, y: 30, z: -70, s: 3.3, speed: 0.008 },
      { baseX: -48, y: 22, z: -44, s: 2.2, speed: 0.012 },
      { baseX: 28, y: 27, z: -72, s: 2.6, speed: 0.009 },
    ],
    []
  );

  const cloudColor = useMemo(
    () => new THREE.Color('#FFFFFF').lerp(new THREE.Color('#FFD4A3'), goldenMix).getStyle(),
    [goldenMix]
  );

  return (
    <group>
      <mesh renderOrder={-10}>
        <sphereGeometry args={[152, 24, 16]} />
        <meshBasicMaterial map={skyDay} side={THREE.BackSide} fog={false} depthWrite={false} />
      </mesh>
      {goldenMix > 0.01 && (
        <mesh renderOrder={-9}>
          <sphereGeometry args={[149, 24, 16]} />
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
      {clouds.map((cl, i) => {
        const drift = ((cl.baseX + frame * cl.speed + 68) % 136) - 68;
        return (
          <group key={i} position={[drift, cl.y, cl.z]} scale={[cl.s, cl.s * 0.6, cl.s * 0.7]}>
            <mesh position={[0, 0, 0]}>
              <dodecahedronGeometry args={[1.6, 0]} />
              <meshStandardMaterial color={cloudColor} roughness={0.95} metalness={0} />
            </mesh>
            <mesh position={[-1.4, -0.22, 0.2]}>
              <dodecahedronGeometry args={[1.15, 0]} />
              <meshStandardMaterial color={cloudColor} roughness={0.95} metalness={0} />
            </mesh>
            <mesh position={[1.35, -0.18, -0.15]}>
              <dodecahedronGeometry args={[1.25, 0]} />
              <meshStandardMaterial color={cloudColor} roughness={0.95} metalness={0} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/** Siluet pegunungan pesisir Osaka di cakrawala belakang (low-poly ringan). */
const OsakaMountains: React.FC<{ goldenMix: number }> = ({ goldenMix }) => {
  const mtColor = useMemo(
    () => new THREE.Color(V62_COLORS.mountainDay).lerp(new THREE.Color(V62_COLORS.mountainGold), goldenMix).getStyle(),
    [goldenMix]
  );
  const peaks = useMemo(
    () => [
      { x: -58, h: 16, r: 22, z: -68 },
      { x: -34, h: 21, r: 26, z: -72 },
      { x: -8, h: 14, r: 24, z: -70 },
      { x: 18, h: 19, r: 25, z: -74 },
      { x: 46, h: 15, r: 22, z: -68 },
      { x: 68, h: 13, r: 20, z: -66 },
    ],
    []
  );

  return (
    <group>
      {peaks.map((p, i) => (
        <mesh key={i} position={[p.x, p.h * 0.42, p.z]}>
          <coneGeometry args={[p.r, p.h, 6]} />
          <meshStandardMaterial color={mtColor} roughness={0.94} />
        </mesh>
      ))}
    </group>
  );
};

/** Jembatan penghubung Kansai Sky Gate Bridge dari pulau ke daratan Osaka. */
const SkyGateBridge: React.FC<{ goldenMix: number }> = ({ goldenMix }) => {
  const lampGlow = goldenMix > 0.25 ? '#FDE68A' : '#E2E8F0';
  const piers = useMemo(() => [-14, -22, -30, -38, -46, -54], []);

  return (
    <group position={[-7.2, 0, 0]} rotation={[0, -0.14, 0]}>
      {/* Dek jalan raya & rel kereta tingkat dua */}
      <mesh position={[0, 1.35, -35]} receiveShadow>
        <boxGeometry args={[1.4, 0.36, 52]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.72} />
      </mesh>
      {/* Rangka truss tipis sisi jembatan */}
      <mesh position={[-0.64, 1.62, -35]}>
        <boxGeometry args={[0.12, 0.28, 52]} />
        <meshStandardMaterial color={V62_COLORS.bridgeSteel} roughness={0.62} metalness={0.35} />
      </mesh>
      <mesh position={[0.64, 1.62, -35]}>
        <boxGeometry args={[0.12, 0.28, 52]} />
        <meshStandardMaterial color={V62_COLORS.bridgeSteel} roughness={0.62} metalness={0.35} />
      </mesh>
      {/* Pilar jembatan masuk ke dasar laut */}
      {piers.map((z, i) => (
        <group key={i} position={[0, 0, z]}>
          <mesh position={[0, 0.55, 0]}>
            <boxGeometry args={[1.1, 1.7, 0.65]} />
            <meshStandardMaterial color="#94A3B8" roughness={0.84} />
          </mesh>
          <mesh position={[0, 1.85, 0]}>
            <boxGeometry args={[0.16, 0.16, 0.16]} />
            <meshStandardMaterial
              color={lampGlow}
              emissive={lampGlow}
              emissiveIntensity={goldenMix * 1.1}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/**
 * Lingkungan Teluk Osaka + Pulau Buatan Bandara Kansai + TRUE FRONT-OPEN CUTAWAY DASAR LAUT.
 *
 * - Saat cutawayMix -> 1 (Scene 2): bidang air depan (z > -0.35) turun & memudar total menjadi 0
 *   sehingga lapisan Timbunan Batu -> Lempung Lunak 20 M -> Lapisan Keras 100% terbuka tanpa halangan!
 * - Saat cutawayMix = 0 (Scene 1 & 5): hamparan laut luas menyatu mulus ke fog horizon.
 */
export const KansaiBayAndCutaway: React.FC<{
  frame: number;
  cutawayMix: number;
  goldenMix: number;
  hookSink: number;
  compressMix: number;
}> = ({ frame, cutawayMix, goldenMix, hookSink, compressMix }) => {
  const oceanTex = getOsakaOceanTexture();
  const rockTex = getRockFillTexture();
  const clayTex = getSoftClayTexture();
  const bedrockTex = getHardBedrockTexture();
  const runwayTex = getRunwayTexture();

  // Pergerakan halus riak air laut
  oceanTex.offset.x = (frame * 0.003) % 1;
  const waveBob = Math.sin(frame * 0.075) * 0.028;

  const oceanColor = new THREE.Color('#FFFFFF')
    .lerp(new THREE.Color('#F4B07A'), goldenMix * 0.42)
    .getStyle();

  const frontCoverOpacity = Math.max(0, 1 - cutawayMix * 1.45);
  const showFrontCover = frontCoverOpacity > 0.02;
  const showCutaway = cutawayMix > 0.02;

  // Penurunan pulau (Hook subtle sink + Scene 2 dramatic compression)
  const islandDrop = lerp(0, 0.28, hookSink) * (1 - cutawayMix) + lerp(0, 1.18, compressMix) * cutawayMix;
  const islandTiltZ = -0.028 * compressMix * cutawayMix; // turun lebih dalam di sisi kanan (tidak merata)

  // Ketebalan lempung lunak menyusut seperti spons basah saat dikompresi beban timbunan
  const clayOrigH = 3.1;
  const clayBaseY = -4.45;
  const clayCurH = clayOrigH - lerp(0, 1.18, compressMix);
  const clayCenterY = clayBaseY + clayCurH / 2;
  const clayColor = useMemo(
    () =>
      new THREE.Color('#FFFFFF')
        .lerp(new THREE.Color('#D5C2B2'), compressMix * 0.5)
        .getStyle(),
    [compressMix]
  );

  // Partikel titik air biru diperas keluar dari lapisan lempung lunak (seperti spons basah!)
  const poreRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const poreSeeds = useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => ({
        baseX: -8.6 + (i % 12) * 1.56 + (Math.floor(i / 12) % 2) * 0.45,
        row: Math.floor(i / 12),
        dirX: i % 2 === 0 ? -1 : 1,
        speed: 0.014 + (i % 5) * 0.004,
        phase: (i * 0.19) % 1,
        size: 0.09 + (i % 3) * 0.028,
      })),
    []
  );

  const showPoreDrops = showCutaway && compressMix > 0.04;
  useLayoutEffect(() => {
    const mesh = poreRef.current;
    if (!mesh) return;
    poreSeeds.forEach((p, idx) => {
      if (!showPoreDrops) {
        dummy.position.set(0, -20, 0);
        dummy.scale.setScalar(0.001);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx, dummy.matrix);
        return;
      }
      const prog = ((frame - V62_CUES.S2_COMPRESS_START) * p.speed + p.phase) % 1;
      const clamped = Math.max(0, Math.min(1, prog));
      const x = p.baseX + p.dirX * clamped * 1.95;
      const y = -2.05 - p.row * 0.58 - clamped * 0.85;
      const s = p.size * Math.sin(clamped * Math.PI);
      dummy.position.set(x, y, 0.25 + (p.row % 2) * 0.05);
      dummy.scale.setScalar(Math.max(0.001, s));
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  // Baris batu breakwater pemecah ombak di tepi pulau (InstancedMesh ringan)
  const armorRef = useRef<THREE.InstancedMesh>(null);
  const armorSeeds = useMemo(() => {
    const arr: { x: number; z: number; s: number; rot: number }[] = [];
    for (let i = 0; i < 24; i++) {
      arr.push({ x: -11.5 + i * 1.0, z: 1.85, s: 0.42 + (i % 3) * 0.08, rot: i * 0.7 });
      arr.push({ x: -11.5 + i * 1.0, z: -9.45, s: 0.42 + ((i + 1) % 3) * 0.08, rot: i * 0.9 });
    }
    for (let j = 0; j < 11; j++) {
      arr.push({ x: -12.15, z: -8.6 + j * 1.02, s: 0.44 + (j % 3) * 0.07, rot: j * 0.6 });
      arr.push({ x: 12.15, z: -8.6 + j * 1.02, s: 0.44 + ((j + 2) % 3) * 0.07, rot: j * 0.8 });
    }
    return arr;
  }, []);

  useLayoutEffect(() => {
    const mesh = armorRef.current;
    if (!mesh) return;
    armorSeeds.forEach((a, idx) => {
      // Sembunyikan batu tepi depan saat cutaway terbuka agar penampang tidak tertutup
      const hideFront = showCutaway && a.z > 0.5;
      dummy.position.set(a.x, hideFront ? -20 : 0.12 - islandDrop * 0.35, a.z);
      dummy.rotation.set(a.rot, a.rot * 0.5, 0);
      dummy.scale.set(a.s * 1.25, a.s * 0.78, a.s);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  // Lampu tepi runway menyala saat Golden Hour
  const runwayLights = useMemo(
    () => Array.from({ length: 11 }, (_, i) => -9.5 + i * 1.9),
    []
  );

  // Elevasi indikator panah merah di tepi tanggul pulau (Scene 1)
  const showHookArrow = !showCutaway && frame >= V62_CUES.S1_SINK_START && frame < V62_SCENES_S2_START;
  const arrowPulse = Math.sin(frame * 0.25) * 0.14;

  // Garis dashed horizontal batas hitungan awal (Scene 2)
  const showLimitLine = showCutaway && frame >= V62_CUES.S2_LIMIT_LINE_IN - 20;

  return (
    <group>
      {/* ==================== 1. HAMPARAN LAUT TELUK OSAKA BELAKANG (z <= -0.35) ==================== */}
      <mesh position={[0, waveBob, -70.35]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[300, 140]} />
        <meshStandardMaterial
          map={oceanTex}
          color={oceanColor}
          roughness={0.26}
          metalness={0.14}
        />
      </mesh>

      {/* ==================== 2. HAMPARAN LAUT DEPAN (HILANG TOTAL SAAT CUTAWAY) ==================== */}
      {showFrontCover && (
        <mesh
          position={[0, waveBob - cutawayMix * 0.28, 69.8]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[300, 140.4]} />
          <meshStandardMaterial
            map={oceanTex}
            color={oceanColor}
            roughness={0.26}
            metalness={0.14}
            transparent={cutawayMix > 0.01}
            opacity={frontCoverOpacity}
          />
        </mesh>
      )}

      {/* ==================== 3. SILUET PEGUNUNGAN OSAKA & SKY GATE BRIDGE ==================== */}
      <OsakaMountains goldenMix={goldenMix} />
      <SkyGateBridge goldenMix={goldenMix} />

      {/* ==================== 4. PULAU BUATAN BANDARA KANSAI (DECK, RUNWAY, TANGGUL) ==================== */}
      <group position={[0, -islandDrop, 0]} rotation={[0, 0, islandTiltZ]}>
        {/* Badan pulau buatan belakang (terlihat utuh di Hook & Closing) */}
        <mesh position={[0, 0.36, -4.85]} receiveShadow castShadow>
          <boxGeometry args={[24.0, 1.0, 9.0]} />
          <meshStandardMaterial color="#8A9099" roughness={0.9} />
        </mesh>

        {/* Bagian depan pulau (dipotong rata di z = -0.35 saat cutaway terbuka) */}
        {showFrontCover && (
          <mesh position={[0, 0.36, 0.68]} receiveShadow>
            <boxGeometry args={[24.0, 1.0, 2.08]} />
            <meshStandardMaterial
              color="#7D8590"
              roughness={0.9}
              transparent={cutawayMix > 0.01}
              opacity={frontCoverOpacity}
            />
          </mesh>
        )}

        {/* Tanggul batu tepi (boulder seawall miring) */}
        <mesh position={[0, 0.14, -9.42]}>
          <boxGeometry args={[24.4, 0.72, 0.7]} />
          <meshStandardMaterial map={rockTex} roughness={0.95} />
        </mesh>
        <mesh position={[-12.18, 0.14, -4.85]}>
          <boxGeometry args={[0.7, 0.72, 9.1]} />
          <meshStandardMaterial map={rockTex} roughness={0.95} />
        </mesh>
        <mesh position={[12.18, 0.14, -4.85]}>
          <boxGeometry args={[0.7, 0.72, 9.1]} />
          <meshStandardMaterial map={rockTex} roughness={0.95} />
        </mesh>

        {/* Landasan pacu utama (Runway ber marka bersih, +0.05 di atas deck agar 0 Z-fighting) */}
        <mesh position={[0, 0.89, -6.95]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[21.6, 2.4]} />
          <meshStandardMaterial map={runwayTex} roughness={0.82} />
        </mesh>

        {/* Jalur taxiway penghubung */}
        <mesh position={[0, 0.88, -4.8]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[18.8, 1.1]} />
          <meshStandardMaterial color={V62_COLORS.asphaltLight} roughness={0.88} />
        </mesh>

        {/* Lampu tepi runway saat Golden Hour */}
        {goldenMix > 0.08 &&
          runwayLights.map((x, i) => (
            <React.Fragment key={i}>
              <mesh position={[x, 0.96, -5.82]}>
                <sphereGeometry args={[0.09, 6, 6]} />
                <meshStandardMaterial color="#FEF08A" emissive="#FACC15" emissiveIntensity={goldenMix * 1.8} />
              </mesh>
              <mesh position={[x, 0.96, -8.08]}>
                <sphereGeometry args={[0.09, 6, 6]} />
                <meshStandardMaterial color="#FEF08A" emissive="#FACC15" emissiveIntensity={goldenMix * 1.8} />
              </mesh>
            </React.Fragment>
          ))}
      </group>

      {/* Batu pemecah ombak (InstancedMesh) */}
      <instancedMesh ref={armorRef} args={[undefined, undefined, armorSeeds.length]}>
        <dodecahedronGeometry args={[0.72, 0]} />
        <meshStandardMaterial color={V62_COLORS.rockArmor} roughness={0.96} />
      </instancedMesh>

      {/* ==================== 5. INDIKATOR ELEVASI & PANAH MERAH (SCENE 1 HOOK) ==================== */}
      {showHookArrow && (
        <group position={[6.8, 0, 2.25]}>
          {/* Garis elevasi awal (kuning) */}
          <mesh position={[0, 1.25, 0]}>
            <boxGeometry args={[2.6, 0.11, 0.11]} />
            <meshStandardMaterial color="#FACC15" emissive="#F59E0B" emissiveIntensity={0.65} />
          </mesh>
          {/* Panah merah turun vertikal */}
          <mesh position={[0, 0.52 + arrowPulse, 0]}>
            <cylinderGeometry args={[0.14, 0.14, 0.95, 8]} />
            <meshStandardMaterial color={V62_COLORS.dangerRed} emissive="#DC2626" emissiveIntensity={0.8} />
          </mesh>
          <mesh position={[0, -0.05 + arrowPulse, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.38, 0.6, 8]} />
            <meshStandardMaterial color={V62_COLORS.dangerRed} emissive="#DC2626" emissiveIntensity={0.8} />
          </mesh>
        </group>
      )}

      {/* ==================== 6. TRUE FRONT-OPEN CUTAWAY DASAR LAUT (SCENE 2) ==================== */}
      {showCutaway && (
        <group>
          {/* Latar belakang laut dalam di belakang penampang (z = -1.65) */}
          <mesh position={[0, -0.68, -1.65]}>
            <planeGeometry args={[120, 1.75]} />
            <meshStandardMaterial
              color={V62_COLORS.oceanCutBack}
              emissive="#0B3E5E"
              emissiveIntensity={0.22}
              transparent
              opacity={0.85 * cutawayMix}
            />
          </mesh>
          {/* Garis permukaan air berkilau tipis di bidang potongan (y = 0.02, z = -0.32) */}
          <mesh position={[0, 0.02 + waveBob, -0.32]}>
            <boxGeometry args={[52, 0.08, 0.12]} />
            <meshStandardMaterial
              color={V62_COLORS.foamLight}
              emissive="#7DD3FC"
              emissiveIntensity={0.45}
              transparent
              opacity={cutawayMix}
            />
          </mesh>

          {/* ---- LAPISAN 1: TIMBUNAN BATU & ASPAL (ikut turun & miring saat lempung memampat) ---- */}
          <group position={[0, -islandDrop, 0]} rotation={[0, 0, islandTiltZ]}>
            <mesh position={[0, -0.32, -2.85]}>
              <boxGeometry args={[23.2, 2.08, 5.1]} />
              <meshStandardMaterial map={rockTex} color="#FFFFFF" roughness={0.94} />
            </mesh>
            {/* Pita aspal tipis di permukaan atas timbunan */}
            <mesh position={[0, 0.78, -2.82]}>
              <boxGeometry args={[23.4, 0.18, 5.14]} />
              <meshStandardMaterial color={V62_COLORS.asphalt} roughness={0.86} />
            </mesh>
          </group>

          {/* ---- LAPISAN 2: LEMPUNG LUNAK 20 M (memampat seperti spons basah!) ---- */}
          <mesh position={[0, clayCenterY, -2.75]}>
            <boxGeometry args={[52, clayCurH, 5.1]} />
            <meshStandardMaterial map={clayTex} color={clayColor} roughness={0.95} />
          </mesh>
          {/* Pita batas dasar laut (antara air & lempung lunak) */}
          <mesh position={[0, clayBaseY + clayCurH + 0.03, -0.14]}>
            <boxGeometry args={[52, 0.11, 0.08]} />
            <meshStandardMaterial color={V62_COLORS.clayBand} roughness={0.92} />
          </mesh>

          {/* Partikel titik air biru keluar seperti spons diperas */}
          {showPoreDrops && (
            <instancedMesh ref={poreRef} args={[undefined, undefined, poreSeeds.length]}>
              <sphereGeometry args={[1, 8, 6]} />
              <meshStandardMaterial
                color={V62_COLORS.poreWater}
                emissive="#0EA5E9"
                emissiveIntensity={0.9}
                transparent
                opacity={0.92}
              />
            </instancedMesh>
          )}

          {/* ---- LAPISAN 3: LAPISAN DASAR KERAS (PLEISTOCENE BEDROCK, tetap kokoh) ---- */}
          <mesh position={[0, -6.95, -2.68]}>
            <boxGeometry args={[52, 5.0, 5.1]} />
            <meshStandardMaterial map={bedrockTex} color="#FFFFFF" roughness={0.94} />
          </mesh>
          {/* Garis pembatas tegas lempung keras (z = -0.09 >= 0.04 gap) */}
          <mesh position={[0, -4.44, -0.09]}>
            <boxGeometry args={[52, 0.09, 0.06]} />
            <meshStandardMaterial color="#9CA3AF" roughness={0.8} />
          </mesh>

          {/* ---- GARIS REFERENSI HITUNGAN AWAL & PANAH PENURUNAN MERAH ---- */}
          {showLimitLine && (
            <group>
              {Array.from({ length: 13 }).map((_, i) => (
                <mesh key={i} position={[-10.2 + i * 1.7, 0.85, 0.25]}>
                  <boxGeometry args={[0.95, 0.09, 0.08]} />
                  <meshStandardMaterial color="#FACC15" emissive="#F59E0B" emissiveIntensity={0.75} />
                </mesh>
              ))}
              {/* Garis panah merah vertikal menunjukkan penurunan melampaui hitungan awal */}
              <mesh position={[9.4, 0.85 - islandDrop * 0.5, 0.3]}>
                <cylinderGeometry args={[0.13, 0.13, Math.max(0.25, islandDrop), 8]} />
                <meshStandardMaterial color={V62_COLORS.dangerRed} emissive="#EF4444" emissiveIntensity={0.85} />
              </mesh>
              <mesh position={[9.4, 0.85 - islandDrop - 0.18, 0.3]} rotation={[Math.PI, 0, 0]}>
                <coneGeometry args={[0.32, 0.45, 8]} />
                <meshStandardMaterial color={V62_COLORS.dangerRed} emissive="#EF4444" emissiveIntensity={0.85} />
              </mesh>
            </group>
          )}
        </group>
      )}
    </group>
  );
};

const V62_SCENES_S2_START = 424;
