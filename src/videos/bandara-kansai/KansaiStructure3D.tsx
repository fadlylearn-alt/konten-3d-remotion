import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { Easing, interpolate } from 'remotion';
import * as THREE from 'three';
import { getConcretePanelTexture, getTerminalRoofTexture, V62_COLORS } from './textures';
import { V62_CUES } from './timeline';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeCubic = (f: number, a: number, b: number, outA = 0, outB = 1) =>
  interpolate(f, [a, b], [outA, outB], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

/**
 * Bangunan Terminal Ikonik Bandara Kansai (atap lengkung perak panjang 1,7 KM),
 * Menara ATC, Pesawat low-poly take off saat Golden Hour, serta efek lentur/tegang merah Scene 3A.
 */
export const KansaiTerminalAndPlane: React.FC<{
  frame: number;
  cutawayMix: number;
  goldenMix: number;
  hookSink: number;
  compressMix: number;
}> = ({ frame, cutawayMix, goldenMix, hookSink, compressMix }) => {
  const roofTex = getTerminalRoofTexture();

  const islandDrop = lerp(0, 0.28, hookSink) * (1 - cutawayMix) + lerp(0, 1.18, compressMix) * cutawayMix;
  const islandTiltZ = -0.028 * compressMix * cutawayMix;

  // Efek tegangan merah / risiko patah di Scene 3A ("Terminal 1,7 km nggak patah jadi dua?")
  const stressActive = frame >= V62_CUES.S3_STRESS_START - 12 && frame < V62_CUES.S3_BASEMENT_ENTER + 12;
  const stressPulse = stressActive
    ? interpolate(
        frame,
        [V62_CUES.S3_STRESS_START - 12, V62_CUES.S3_STRESS_START + 18, V62_CUES.S3_STRESS_END, V62_CUES.S3_BASEMENT_ENTER + 12],
        [0, 1, 1, 0],
        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
      )
    : 0;
  const stressGlow = stressPulse * (0.65 + Math.sin(frame * 0.45) * 0.35);
  const flexSag = stressPulse * 0.24;

  // Warna kaca terminal menyala hangat saat Golden Hour
  const winGlow = goldenMix > 0.2 ? '#FCD34D' : '#0284C7';
  const winEmissive = 0.16 + goldenMix * 0.72;

  // Animasi pesawat low-poly lepas landas saat Closing Golden Hour
  const planeProg = easeCubic(frame, V62_CUES.S5_PLANE_TAKEOFF_START, V62_CUES.S5_PLANE_TAKEOFF_END, 0, 1);
  const showPlane = frame >= V62_CUES.S5_PLANE_TAKEOFF_START - 10;
  const planeX = lerp(-10.5, 22.0, planeProg);
  const climbT = Math.max(0, (planeProg - 0.34) / 0.66);
  const planeY = 1.24 + climbT * climbT * 8.2;
  const planePitch = Math.min(0.28, climbT * 0.42);

  return (
    <group position={[0, -islandDrop, 0]} rotation={[0, 0, islandTiltZ]}>
      {/* ==================== 1. GEDUNG TERMINAL UTAMA (ATAP LENGKUNG PERAK 1,7 KM) ==================== */}
      <group position={[0, 0.86, -2.15]}>
        {/* Wing Kiri */}
        <group position={[-3.6, 0, 0]} rotation={[0, 0, -flexSag * 0.08]}>
          {/* Badan kaca & rangka */}
          <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
            <boxGeometry args={[7.2, 1.44, 2.05]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.55} metalness={0.22} />
          </mesh>
          {/* Fasad kaca biru laut */}
          <mesh position={[0, 0.72, 1.05]}>
            <boxGeometry args={[6.9, 0.92, 0.08]} />
            <meshStandardMaterial
              color={V62_COLORS.glassCyan}
              emissive={winGlow}
              emissiveIntensity={winEmissive}
              roughness={0.22}
              metalness={0.45}
            />
          </mesh>
          {/* Atap lengkung perak (arch cylinder shell) */}
          <mesh position={[0, 1.42, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.55, 1, 1.18]}>
            <cylinderGeometry args={[1.15, 1.15, 7.45, 14, 1, false, 0, Math.PI]} />
            <meshStandardMaterial map={roofTex} color="#FFFFFF" roughness={0.38} metalness={0.48} />
          </mesh>
        </group>

        {/* Wing Kanan */}
        <group position={[3.6, 0, 0]} rotation={[0, 0, flexSag * 0.08]}>
          <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
            <boxGeometry args={[7.2, 1.44, 2.05]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.55} metalness={0.22} />
          </mesh>
          <mesh position={[0, 0.72, 1.05]}>
            <boxGeometry args={[6.9, 0.92, 0.08]} />
            <meshStandardMaterial
              color={V62_COLORS.glassCyan}
              emissive={winGlow}
              emissiveIntensity={winEmissive}
              roughness={0.22}
              metalness={0.45}
            />
          </mesh>
          <mesh position={[0, 1.42, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.55, 1, 1.18]}>
            <cylinderGeometry args={[1.15, 1.15, 7.45, 14, 1, false, 0, Math.PI]} />
            <meshStandardMaterial map={roofTex} color="#FFFFFF" roughness={0.38} metalness={0.48} />
          </mesh>
        </group>

        {/* Garis tegang merah berdenyut di sambungan tengah saat risiko patah (Scene 3A) */}
        {stressPulse > 0.02 && (
          <group position={[0, 0.95, 1.18]}>
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[0.24, 2.25, 0.14]} />
              <meshStandardMaterial
                color="#EF4444"
                emissive="#EF4444"
                emissiveIntensity={1.6 * stressGlow}
                transparent
                opacity={stressPulse}
              />
            </mesh>
            <mesh position={[0, 1.15, 0]}>
              <torusGeometry args={[0.62, 0.085, 8, 20]} />
              <meshStandardMaterial
                color="#FCA5A5"
                emissive="#EF4444"
                emissiveIntensity={1.4 * stressGlow}
                transparent
                opacity={stressPulse}
              />
            </mesh>
          </group>
        )}

        {/* Sayap boarding pier belakang menghadap runway */}
        {[-5.2, -1.8, 1.8, 5.2].map((x, i) => (
          <mesh key={i} position={[x, 0.42, -1.45]}>
            <boxGeometry args={[0.55, 0.84, 1.1]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.58} metalness={0.25} />
          </mesh>
        ))}

        {/* Kanopi tengah sedikit lebih tinggi (main hall Kansai) */}
        <mesh position={[0, 1.72, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.72, 1, 1.32]}>
          <cylinderGeometry args={[1.15, 1.15, 3.2, 14, 1, false, 0, Math.PI]} />
          <meshStandardMaterial color="#F1F5F9" roughness={0.34} metalness={0.5} />
        </mesh>
      </group>

      {/* ==================== 2. MENARA ATC BANDARA KANSAI ==================== */}
      <group position={[9.2, 0.86, -2.55]}>
        <mesh position={[0, 2.15, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.62, 4.3, 10]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.62} />
        </mesh>
        {/* Kabin kaca kontrol atas */}
        <mesh position={[0, 4.55, 0]}>
          <cylinderGeometry args={[0.92, 0.56, 0.72, 10]} />
          <meshStandardMaterial
            color="#38BDF8"
            emissive={goldenMix > 0.2 ? '#FDE047' : '#0284C7'}
            emissiveIntensity={0.3 + goldenMix * 0.8}
            roughness={0.22}
            metalness={0.45}
          />
        </mesh>
        <mesh position={[0, 5.02, 0]}>
          <cylinderGeometry args={[0.98, 0.96, 0.18, 10]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.55} />
        </mesh>
        {/* Antena & lampu merah puncak */}
        <mesh position={[0, 5.55, 0]}>
          <cylinderGeometry args={[0.04, 0.05, 0.95, 6]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.4} metalness={0.6} />
        </mesh>
        <mesh position={[0, 6.08, 0]}>
          <sphereGeometry args={[0.12, 8, 6]} />
          <meshStandardMaterial color="#EF4444" emissive="#EF4444" emissiveIntensity={1.5} />
        </mesh>
      </group>

      {/* ==================== 3. PESAWAT LOW-POLY TAKE OFF (SCENE 5 GOLDEN HOUR) ==================== */}
      {showPlane && (
        <group position={[planeX, planeY, -6.95]} rotation={[0, 0, planePitch]} scale={0.95}>
          {/* Badan pesawat (fuselage) */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.32, 0.34, 3.2, 12]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.35} metalness={0.2} />
          </mesh>
          {/* Hidung aerodinamis */}
          <mesh position={[1.75, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <coneGeometry args={[0.32, 0.82, 12]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.35} />
          </mesh>
          {/* Kokpit kaca gelap */}
          <mesh position={[1.62, 0.16, 0]}>
            <boxGeometry args={[0.36, 0.14, 0.32]} />
            <meshStandardMaterial color="#0F172A" roughness={0.2} />
          </mesh>
          {/* Sayap utama */}
          <mesh position={[0.15, -0.08, 0]} rotation={[0, 0, 0]}>
            <boxGeometry args={[0.78, 0.08, 4.1]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.4} metalness={0.28} />
          </mesh>
          {/* Mesin jet bawah sayap */}
          {[-1.05, 1.05].map((z, i) => (
            <mesh key={i} position={[0.32, -0.22, z]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.14, 0.15, 0.56, 8]} />
              <meshStandardMaterial color="#64748B" roughness={0.35} metalness={0.55} />
            </mesh>
          ))}
          {/* Sirip ekor tegak biru ikonik */}
          <mesh position={[-1.35, 0.58, 0]} rotation={[0, 0, 0.38]}>
            <boxGeometry args={[0.68, 0.92, 0.08]} />
            <meshStandardMaterial color="#0284C7" roughness={0.42} />
          </mesh>
          {/* Stabilizer horizontal ekor */}
          <mesh position={[-1.4, 0.1, 0]}>
            <boxGeometry args={[0.45, 0.07, 1.48]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.42} />
          </mesh>
          {/* Lampu navigasi hangat ujung sayap */}
          <mesh position={[0.15, -0.06, 2.08]}>
            <sphereGeometry args={[0.075, 6, 6]} />
            <meshStandardMaterial color="#4ADE80" emissive="#22C55E" emissiveIntensity={1.6} />
          </mesh>
          <mesh position={[0.15, -0.06, -2.08]}>
            <sphereGeometry args={[0.075, 6, 6]} />
            <meshStandardMaterial color="#FCA5A5" emissive="#EF4444" emissiveIntensity={1.6} />
          </mesh>
        </group>
      )}
    </group>
  );
};

/**
 * Ruang Bawah Tanah Fondasi Bandara Kansai (ditempatkan bersih di y = -36).
 * Menampilkan ~900 kolom penyangga (baris hero depan + grid InstancedMesh receding)
 * serta animasi Close-Up Scene 4:
 *   1. Kolom hero turun tidak merata (kuning/merah)
 *   2. Twin silinder dongkrak hidrolik merah-metalik memanjang mengangkat kolom
 *   3. Celah di bawah tapak kolom terbuka -> pelat baja tebal meluncur masuk rapi
 *   4. Dongkrak turun kembali -> garis level laser hijau lurus melintasi semua puncak kolom!
 */
export const KansaiJackingHall: React.FC<{ frame: number }> = ({ frame }) => {
  const concreteTex = getConcretePanelTexture();

  // Offset dasar ruang bawah tanah (jauh di bawah laut agar bebas tabrakan/clipping)
  const BASE_Y = -36.0;
  const PED_TOP_LEVEL = 0.55; // puncak alas beton normal relatif BASE_Y
  const HERO_SETTLE = 0.38;   // penurunan pedestal kolom hero (tidak merata!)

  // Timeline animasi mekanis Scene 4
  const dropMix = easeCubic(frame, V62_CUES.S4_DROP_START, V62_CUES.S4_DROP_END);
  const liftMix = easeCubic(frame, V62_CUES.S4_LIFT_START, V62_CUES.S4_LIFT_END);
  const shimMix = easeCubic(frame, V62_CUES.S4_SHIM_START, V62_CUES.S4_SHIM_END);
  const retractMix = easeCubic(frame, V62_CUES.S4_RETRACT_START, V62_CUES.S4_RETRACT_END);
  const laserMix = easeCubic(frame, V62_CUES.S4_LASER_START, V62_CUES.S4_LASER_START + 26);

  // Ketinggian kaki kolom hero relatif terhadap PED_TOP_LEVEL (0 = rata sempurna!)
  //   Awal: 0 -> Drop: -0.38 -> Lift: 0.0 -> Seated on shim: -0.01 (terkunci rata!)
  const heroColOffset = -HERO_SETTLE * dropMix + HERO_SETTLE * liftMix;

  // Ekstensi piston dongkrak hidrolik (memanjang mengangkat kolom tepat menyentuh bracket, lalu turun setelah pelat baja masuk)
  const jackExt = liftMix * (1 - retractMix);

  // Posisi Z pelat baja tebal meluncur masuk rapi dari depan-kanan ke celah bawah tapak kolom (bebas tabrakan dongkrak!)
  const shimZ = lerp(1.55, 0.0, shimMix);
  const showShim = frame >= V62_CUES.S4_SHIM_START - 4;

  // Status warna indikator kolom hero (kuning/merah saat turun -> biru saat angkat -> hijau saat rata!)
  const isDropped = frame >= V62_CUES.S4_DROP_START + 10 && frame < V62_CUES.S4_LEVEL_BADGE_IN;
  const isLeveled = frame >= V62_CUES.S4_LASER_START;
  const heroAccentColor = isLeveled
    ? V62_COLORS.laserGreen
    : liftMix > 0.15
    ? V62_COLORS.warningAmber
    : isDropped
    ? V62_COLORS.dangerRed
    : V62_COLORS.steelColumnLight;

  // 5 kolom detail baris depan (hero di tengah x = 0)
  const frontCols = useMemo(() => [-4.4, -2.2, 0.0, 2.2, 4.4], []);

  // Grid receding 18 x 9 = 162 kolom latar belakang (InstancedMesh ringan -> kesan ~900 kolom!)
  const bgColsRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const bgColPositions = useMemo(() => {
    const arr: { x: number; z: number }[] = [];
    for (let r = 1; r <= 9; r++) {
      for (let c = -8; c <= 9; c++) {
        arr.push({ x: c * 2.2 - 1.1, z: -r * 2.4 });
      }
    }
    return arr;
  }, []);

  useLayoutEffect(() => {
    const mesh = bgColsRef.current;
    if (!mesh) return;
    bgColPositions.forEach((p, idx) => {
      dummy.position.set(p.x, 2.15, p.z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  // Baris strip lampu LED plafon ruang bawah tanah
  const ledRows = useMemo(() => [-2.4, -6.4, -10.8, -15.2], []);

  return (
    <group position={[0, BASE_Y, 0]}>
      {/* ==================== 1. RUANG BETON ARSITEKTURAL TERBUKA TERANG ==================== */}
      {/* Lantai beton basement */}
      <mesh position={[0, 0, -9]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[48, 36]} />
        <meshStandardMaterial color={V62_COLORS.concreteFloor} roughness={0.86} />
      </mesh>
      {/* Plafon dak lantai terminal */}
      <mesh position={[0, 4.15, -9]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[48, 36]} />
        <meshStandardMaterial map={concreteTex} color="#D8DDE5" roughness={0.88} />
      </mesh>
      {/* Dinding belakang arsitektural */}
      <mesh position={[0, 2.08, -24.5]}>
        <planeGeometry args={[48, 4.5]} />
        <meshStandardMaterial map={concreteTex} color="#B8C0CC" roughness={0.9} />
      </mesh>
      {/* Strip lampu LED plafon terang bersih */}
      {ledRows.map((z, i) => (
        <mesh key={i} position={[0, 4.08, z]}>
          <boxGeometry args={[28, 0.08, 0.28]} />
          <meshStandardMaterial color="#FFFFFF" emissive="#E0F2FE" emissiveIntensity={1.15} />
        </mesh>
      ))}

      {/* ==================== 2. GRID ~900 KOLOM PENYANGGA (INSTANCED MESH) ==================== */}
      <instancedMesh ref={bgColsRef} args={[undefined, undefined, bgColPositions.length]}>
        <boxGeometry args={[0.42, 3.85, 0.42]} />
        <meshStandardMaterial color={V62_COLORS.steelColumn} roughness={0.48} metalness={0.45} />
      </instancedMesh>

      {/* ==================== 3. BARIS HERO DEPAN: 5 KOLOM + DONGKRAK HIDROLIK ==================== */}
      {frontCols.map((x, idx) => {
        const isHero = x === 0;
        const pedTop = isHero ? PED_TOP_LEVEL - HERO_SETTLE * dropMix : PED_TOP_LEVEL;
        const colYOffset = isHero ? heroColOffset : 0;
        const colBottomY = PED_TOP_LEVEL + colYOffset;
        const jackTopExt = isHero ? jackExt * 0.38 : 0;

        return (
          <group key={idx} position={[x, 0, 0]}>
            {/* Pedestal beton dasar */}
            <mesh position={[0, pedTop / 2, 0]} receiveShadow castShadow>
              <boxGeometry args={[1.76, Math.max(0.16, pedTop), 1.24]} />
              <meshStandardMaterial color="#94A3B8" roughness={0.86} />
            </mesh>

            {/* Garis tipis alas kuning peringatan di pedestal hero saat turun */}
            {isHero && isDropped && (
              <mesh position={[0, pedTop + 0.02, 0.64]}>
                <boxGeometry args={[1.76, 0.055, 0.04]} />
                <meshStandardMaterial
                  color={V62_COLORS.warningAmber}
                  emissive={V62_COLORS.dangerRed}
                  emissiveIntensity={0.9}
                />
              </mesh>
            )}

            {/* Badan Kolom Baja H-Beam / Persegi */}
            <group position={[0, colBottomY, 0]}>
              {/* Pelat tapak bawah kolom (baseplate) */}
              <mesh position={[0, 0.07, 0]}>
                <boxGeometry args={[0.78, 0.14, 0.72]} />
                <meshStandardMaterial color="#334155" roughness={0.42} metalness={0.62} />
              </mesh>
              {/* Batang utama kolom */}
              <mesh position={[0, 1.85, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.48, 3.45, 0.48]} />
                <meshStandardMaterial
                  color={isHero ? '#74869E' : V62_COLORS.steelColumn}
                  roughness={0.4}
                  metalness={0.55}
                />
              </mesh>
              {/* Kerah pengangkat baja (lifting bracket lugs) kiri-kanan lebar menjangkau twin jack */}
              <mesh position={[0, 0.62, 0]}>
                <boxGeometry args={[1.62, 0.14, 0.56]} />
                <meshStandardMaterial color="#475569" roughness={0.42} metalness={0.65} />
              </mesh>
              {/* Cincin lampu status di kolom hero / indikator level di puncak */}
              <mesh position={[0, 2.25, 0]}>
                <boxGeometry args={[0.56, 0.14, 0.56]} />
                <meshStandardMaterial
                  color={isHero ? heroAccentColor : isLeveled ? V62_COLORS.laserGreen : '#475569'}
                  emissive={isHero ? heroAccentColor : isLeveled ? V62_COLORS.laserGreen : '#000000'}
                  emissiveIntensity={isHero || isLeveled ? 1.1 : 0}
                  roughness={0.35}
                />
              </mesh>
            </group>

            {/* Twin Dongkrak Hidrolik Merah-Metalik (kiri & kanan luar, memberi ruang bersih pelat baja) */}
            {[-0.64, 0.64].map((jx, jIdx) => (
              <group key={jIdx} position={[jx, pedTop, 0.02]}>
                {/* Silinder bodi merah hidrolik */}
                <mesh position={[0, 0.24, 0]}>
                  <cylinderGeometry args={[0.125, 0.14, 0.48, 12]} />
                  <meshStandardMaterial
                    color={V62_COLORS.jackRed}
                    roughness={0.34}
                    metalness={0.48}
                  />
                </mesh>
                {/* Cincin kepala silinder */}
                <mesh position={[0, 0.49, 0]}>
                  <cylinderGeometry args={[0.138, 0.138, 0.06, 12]} />
                  <meshStandardMaterial color={V62_COLORS.jackRedDark} roughness={0.4} metalness={0.5} />
                </mesh>
                {/* Piston krom yang memanjang tepat mengangkat bracket */}
                <mesh position={[0, 0.48 + (0.04 + jackTopExt) / 2, 0]}>
                  <cylinderGeometry args={[0.072, 0.072, 0.04 + jackTopExt, 12]} />
                  <meshStandardMaterial
                    color={V62_COLORS.chromePiston}
                    roughness={0.18}
                    metalness={0.85}
                  />
                </mesh>
                {/* Bantalan atas piston */}
                <mesh position={[0, 0.52 + jackTopExt, 0]}>
                  <cylinderGeometry args={[0.115, 0.095, 0.06, 12]} />
                  <meshStandardMaterial color="#1E293B" roughness={0.4} metalness={0.7} />
                </mesh>
              </group>
            ))}

            {/* Pelat Baja Tebal (Shim Plate) yang meluncur masuk rapi di celah bawah tapak kolom hero */}
            {isHero && showShim && (
              <group position={[0, PED_TOP_LEVEL - HERO_SETTLE / 2, shimZ]}>
                <mesh castShadow>
                  <boxGeometry args={[0.82, HERO_SETTLE, 0.74]} />
                  <meshStandardMaterial
                    color={V62_COLORS.shimSteel}
                    roughness={0.36}
                    metalness={0.78}
                    emissive="#334155"
                    emissiveIntensity={0.32}
                  />
                </mesh>
                {/* Garis tepi metalik terang agar siluet pelat baja sangat tegas */}
                <mesh position={[0, 0, 0.39]}>
                  <boxGeometry args={[0.82, 0.08, 0.04]} />
                  <meshStandardMaterial color="#94A3B8" roughness={0.28} metalness={0.75} />
                </mesh>
              </group>
            )}
          </group>
        );
      })}

      {/* Balok lantai induk di atas barisan kolom */}
      <mesh position={[0, 3.92, 0]}>
        <boxGeometry args={[18, 0.36, 0.85]} />
        <meshStandardMaterial color="#64748B" roughness={0.62} metalness={0.3} />
      </mesh>

      {/* ==================== 4. GARIS LEVEL LASER HIJAU ("LANTAI RATA SEMPURNA") ==================== */}
      {laserMix > 0.01 && (
        <mesh position={[-5.6 + (11.2 * laserMix) / 2, PED_TOP_LEVEL + 2.25, 0.36]}>
          <boxGeometry args={[11.2 * laserMix, 0.075, 0.06]} />
          <meshStandardMaterial
            color={V62_COLORS.laserGreen}
            emissive="#10B981"
            emissiveIntensity={1.9}
          />
        </mesh>
      )}
    </group>
  );
};
