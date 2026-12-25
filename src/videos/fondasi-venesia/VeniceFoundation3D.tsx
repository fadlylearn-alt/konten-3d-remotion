import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { Easing, interpolate } from 'remotion';
import * as THREE from 'three';
import {
  getAlderWoodTexture,
  getIstriaStoneTexture,
  getRoofTileTexture,
  getVeniceBrickTexture,
  V61_COLORS,
} from './textures';
import { V61_CUES } from './timeline';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeCubic = (f: number, a: number, b: number, outA = 0, outB = 1) =>
  interpolate(f, [a, b], [outA, outB], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

/**
 * Bangunan Hero Basilica Venesia (terinspirasi Santa Maria della Salute / gereja kubah Venesia)
 * + Fondasi Rapat Tiang Kayu Alder -> Zatterone -> Batu Istria -> Close-Up Mineralisasi.
 */
export const VeniceBasilicaHero: React.FC<{
  frame: number;
  cutawayMix: number;
  goldenMix: number;
}> = ({ frame, cutawayMix, goldenMix }) => {
  const alderTex = getAlderWoodTexture();
  const istriaTex = getIstriaStoneTexture();
  const brickTex = getVeniceBrickTexture();
  const roofTex = getRoofTileTexture();

  // Progres perakitan & transformasi mineralisasi
  const zatteroneMix = easeCubic(frame, V61_CUES.S3_ZATTERONE_START, V61_CUES.S3_ZATTERONE_END);
  const istriaMix = easeCubic(frame, V61_CUES.S3_ISTRIA_START, V61_CUES.S3_ISTRIA_END);
  const wallMix = easeCubic(frame, V61_CUES.S3_WALL_START, V61_CUES.S3_WALL_END);
  const petrifyMix = easeCubic(frame, V61_CUES.S4_PETRIFY_START, V61_CUES.S4_PETRIFY_END);

  // Saat Scene 1 & Scene 5 (cutaway tutup), semua lapisan terlihat utuh & terpasang rapi.
  const showAssembledLayers = frame < V61_SCENES_CUT_OPEN || frame >= V61_CUES.S5_CUTAWAY_CLOSE_START;
  const effZatt = showAssembledLayers ? 1 : zatteroneMix;
  const effIstria = showAssembledLayers ? 1 : istriaMix;
  const effWall = showAssembledLayers ? 1 : wallMix;

  // Warna tiang kayu berubah cokelat alder -> abu-abu keras seperti batu saat mineralisasi
  const pileColor = useMemo(
    () =>
      new THREE.Color(V61_COLORS.woodFresh)
        .lerp(new THREE.Color(V61_COLORS.woodMineral), petrifyMix)
        .getStyle(),
    [petrifyMix]
  );
  const pileRough = lerp(0.9, 0.42, petrifyMix);
  const pileMetal = lerp(0.02, 0.22, petrifyMix);

  // Warna jendela gereja berpendar hangat saat Golden Hour
  const winGlow = goldenMix > 0.2 ? '#FCD34D' : '#1E293B';
  const winEmissive = goldenMix * 0.85;

  // ---- BARISAN TIANG KAYU ALDER (HERO DEPAN = 13 BATANG + CLUSTER BELAKANG INSTANCED 72 BATANG) ----
  const frontPiles = useMemo(
    () =>
      Array.from({ length: 13 }, (_, i) => {
        const x = -3.3 + i * 0.55;
        const isCenterHero = i >= 5 && i <= 7; // 3 tiang hero untuk Close-Up Scene 4
        const delayFrac = (i % 5) * 0.08 + Math.abs(i - 6) * 0.04;
        return { x, isCenterHero, delayFrac, radius: isCenterHero ? 0.21 : 0.175 };
      }),
    []
  );

  // Cluster rapat di belakang (InstancedMesh agar ringan untuk --gl=swangle)
  const clusterSeeds = useMemo(() => {
    const arr: { x: number; z: number; delayFrac: number; r: number }[] = [];
    const cols = 18;
    const rows = 4;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        arr.push({
          x: -3.55 + c * 0.415 + (r % 2 === 0 ? 0.05 : -0.05),
          z: -0.18 - r * 0.38,
          delayFrac: ((c * 7 + r * 3) % 10) * 0.065,
          r: 0.145 + ((c + r) % 3) * 0.015,
        });
      }
    }
    return arr;
  }, []);

  const instRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const pileDriveFull = (delayFrac: number) => {
    if (frame < V61_SCENES_CUT_OPEN) return 1; // Di Hook, tiang sudah berdiri penuh (di bawah air)
    const start = V61_CUES.S2_PILES_WAVE_START + delayFrac * 240;
    const end = start + 115;
    return easeCubic(frame, start, end, 0, 1);
  };

  useLayoutEffect(() => {
    const mesh = instRef.current;
    if (!mesh) return;
    clusterSeeds.forEach((s, idx) => {
      const p = pileDriveFull(s.delayFrac);
      const yCenter = lerp(0.85, -2.65, p);
      const scaleY = p < 0.02 ? 0.001 : 1.0;
      dummy.position.set(s.x, yCenter, s.z);
      dummy.scale.set(s.r / 0.16, scaleY, s.r / 0.16);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  // ---- PARTIKEL PEMBUSUK (JAMUR & BAKTERI) DI SCENE 4 (MATI KARENA 0% OKSIGEN) ----
  const microbesRef = useRef<THREE.InstancedMesh>(null);
  const microbeSeeds = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => {
        const ang = (i / 24) * Math.PI * 2;
        const ring = i % 3;
        return {
          x: -1.15 + (i % 6) * 0.46 + Math.sin(i * 2.7) * 0.12,
          y: -2.25 - Math.floor(i / 6) * 0.42 + Math.cos(i * 1.9) * 0.1,
          z: 0.46 + ring * 0.04,
          phase: ang,
          baseS: 0.058 + (i % 3) * 0.018,
        };
      }),
    []
  );

  const microbeOpacity =
    frame < V61_CUES.S4_ZOOM_START || frame > V61_CUES.S4_MICROBE_FADE_END + 10
      ? 0
      : interpolate(
          frame,
          [
            V61_CUES.S4_ZOOM_START,
            V61_CUES.S4_OXYGEN_BADGE_IN,
            V61_CUES.S4_MICROBE_FADE_START,
            V61_CUES.S4_MICROBE_FADE_END,
          ],
          [0, 0.9, 0.9, 0],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        );

  useLayoutEffect(() => {
    const mesh = microbesRef.current;
    if (!mesh) return;
    const shrink = easeCubic(frame, V61_CUES.S4_MICROBE_FADE_START, V61_CUES.S4_MICROBE_FADE_END, 1, 0.05);
    microbeSeeds.forEach((m, i) => {
      const wobbleX = Math.sin(frame * 0.18 + m.phase) * 0.05;
      const wobbleY = Math.cos(frame * 0.15 + m.phase) * 0.05;
      dummy.position.set(m.x + wobbleX, m.y + wobbleY, m.z);
      dummy.scale.setScalar(m.baseS * (microbeOpacity > 0.01 ? shrink : 0.001));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  // ---- PARTIKEL MINERAL BIRU-PERAK MERESAP KE PORI KAYU (SCENE 4) ----
  const mineralRef = useRef<THREE.InstancedMesh>(null);
  const mineralSeeds = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        laneY: -2.05 - (i % 7) * 0.27,
        startX: i % 2 === 0 ? -2.25 : 2.25,
        targetX: i % 2 === 0 ? -0.78 + (i % 3) * 0.78 : 0.78 - (i % 3) * 0.78,
        speed: 0.018 + (i % 5) * 0.004,
        offset: (i * 0.17) % 1,
        z: 0.42 + (i % 3) * 0.04,
      })),
    []
  );

  const mineralActive =
    frame >= V61_CUES.S4_MINERAL_FLOW_START - 10 && frame < V61_CUES.S5_CUTAWAY_CLOSE_START;
  const mineralOpacity = mineralActive
    ? interpolate(
        frame,
        [
          V61_CUES.S4_MINERAL_FLOW_START - 10,
          V61_CUES.S4_MINERAL_FLOW_START + 20,
          V61_CUES.S5_CUTAWAY_CLOSE_START - 15,
          V61_CUES.S5_CUTAWAY_CLOSE_START,
        ],
        [0, 0.96, 0.96, 0],
        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
      )
    : 0;

  useLayoutEffect(() => {
    const mesh = mineralRef.current;
    if (!mesh) return;
    mineralSeeds.forEach((m, i) => {
      if (!mineralActive) {
        dummy.scale.setScalar(0.001);
        dummy.position.set(0, -10, 0);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        return;
      }
      const prog = ((frame - V61_CUES.S4_MINERAL_FLOW_START) * m.speed + m.offset) % 1;
      const clampedProg = Math.max(0, Math.min(1, prog));
      const x = lerp(m.startX, m.targetX, clampedProg);
      const y = m.laneY + Math.sin(clampedProg * Math.PI * 2 + i) * 0.06;
      const s = 0.055 * (1 - Math.max(0, clampedProg - 0.72) * 2.2);
      dummy.position.set(x, y, m.z);
      dummy.scale.setScalar(Math.max(0.001, s));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  // Glow halus kilau mineral pada 3 tiang hero saat membatu
  const stoneEmissiveIntensity =
    frame >= V61_CUES.S4_MINERAL_FLOW_START && frame < V61_CUES.S5_CUTAWAY_CLOSE_START
      ? 0.28 * Math.sin(petrifyMix * Math.PI * 0.85)
      : 0;

  return (
    <group>
      {/* ==================== 1. CLUSTER RAPAT TIANG KAYU ALDER (BELAKANG) ==================== */}
      <instancedMesh ref={instRef} args={[undefined, undefined, clusterSeeds.length]}>
        <cylinderGeometry args={[0.16, 0.085, 4.7, 7]} />
        <meshStandardMaterial
          map={alderTex}
          color={pileColor}
          roughness={pileRough}
          metalness={pileMetal}
        />
      </instancedMesh>

      {/* ==================== 2. BARIS DEPAN 13 TIANG KAYU ALDER (TERPOTONG TERBUKA PENUH) ==================== */}
      {frontPiles.map((p, idx) => {
        const drive = pileDriveFull(p.delayFrac);
        if (drive <= 0.01 && frame >= V61_SCENES_CUT_OPEN) return null;
        // Tiang turun dari atas menembus air (0..-1.65), lumpur (-1.65..-4.15), hingga terkunci di caranto (-4.15..-5.15)
        const yCenter = lerp(0.95, -2.72, drive);
        const zPos = p.isCenterHero ? 0.19 : 0.12;
        return (
          <group key={idx} position={[p.x, yCenter, zPos]}>
            {/* Batang kayu alder terbalik (ujung runcing di bawah masuk ke caranto) */}
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[p.radius, p.radius * 0.56, 4.86, 12]} />
              <meshStandardMaterial
                map={alderTex}
                color={pileColor}
                roughness={pileRough}
                metalness={pileMetal}
                emissive={p.isCenterHero ? V61_COLORS.mineralGlow : '#000000'}
                emissiveIntensity={p.isCenterHero ? stoneEmissiveIntensity : 0}
              />
            </mesh>
            {/* Ring aksen serat/cincin atas penampang tiang */}
            <mesh position={[0, 2.435, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[p.radius * 0.96, 12]} />
              <meshStandardMaterial color={petrifyMix > 0.5 ? '#94A3B8' : '#C2925E'} roughness={0.85} />
            </mesh>
          </group>
        );
      })}

      {/* ==================== 3. PARTIKEL MIKROBA & MINERAL (SCENE 4) ==================== */}
      {microbeOpacity > 0.01 && (
        <instancedMesh ref={microbesRef} args={[undefined, undefined, microbeSeeds.length]}>
          <icosahedronGeometry args={[1, 0]} />
          <meshStandardMaterial
            color={V61_COLORS.decayPurple}
            emissive="#D946EF"
            emissiveIntensity={0.65}
            transparent
            opacity={microbeOpacity}
            roughness={0.4}
          />
        </instancedMesh>
      )}
      {mineralActive && (
        <instancedMesh ref={mineralRef} args={[undefined, undefined, mineralSeeds.length]}>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial
            color={V61_COLORS.mineralGlow}
            emissive="#38BDF8"
            emissiveIntensity={1.05}
            transparent
            opacity={mineralOpacity}
            roughness={0.2}
          />
        </instancedMesh>
      )}

      {/* ==================== 4. BALOK KAYU MENDATAR (ZATTERONE) DI ATAS TIANG ==================== */}
      {effZatt > 0.01 && (
        <group position={[0, lerp(0.55, -0.32, effZatt), 0.05]}>
          {/* Lapisan balok memanjang horizontal */}
          <mesh position={[0, 0.08, 0.04]} castShadow receiveShadow>
            <boxGeometry args={[7.4, 0.24, 0.86]} />
            <meshStandardMaterial
              map={alderTex}
              color={V61_COLORS.zatteroneWood}
              roughness={0.86}
            />
          </mesh>
          {/* Balok silang melintang rapi */}
          {Array.from({ length: 11 }).map((_, i) => (
            <mesh key={i} position={[-3.2 + i * 0.64, -0.09, -0.58]}>
              <boxGeometry args={[0.28, 0.19, 2.25]} />
              <meshStandardMaterial color={V61_COLORS.woodFreshDark} roughness={0.88} />
            </mesh>
          ))}
        </group>
      )}

      {/* ==================== 5. LAPISAN BATU ISTRIA KEDAP AIR (GARIS PASANG SURUT) ==================== */}
      {effIstria > 0.01 && (
        <group position={[0, lerp(1.05, 0.14, effIstria), 0.06]}>
          {/* Dua lapis blok putih-abu kedap air (y = -0.14 .. +0.42) */}
          <mesh position={[0, 0, -0.78]} castShadow receiveShadow>
            <boxGeometry args={[7.55, 0.56, 2.55]} />
            <meshStandardMaterial map={istriaTex} color="#F2EFE9" roughness={0.74} />
          </mesh>
          {/* Segmen blok depan untuk ketegasan arsitektur potongan */}
          {Array.from({ length: 7 }).map((_, i) => (
            <mesh key={i} position={[-3.12 + i * 1.04, 0, 0.44]}>
              <boxGeometry args={[0.98, 0.54, 0.22]} />
              <meshStandardMaterial
                color={i % 2 === 0 ? '#E6E2D8' : '#D5D0C5'}
                roughness={0.72}
              />
            </mesh>
          ))}
          {/* Kilau tipis penghalang air (tampil saat Scene 3 menyorot sifat kedap air) */}
          {frame >= V61_CUES.S3_ISTRIA_START && frame < V61_SCENES_S4_START && (
            <mesh position={[0, -0.29, 0.58]}>
              <boxGeometry args={[7.5, 0.065, 0.06]} />
              <meshStandardMaterial
                color="#38BDF8"
                emissive="#38BDF8"
                emissiveIntensity={0.85}
                roughness={0.2}
              />
            </mesh>
          )}
        </group>
      )}

      {/* ==================== 6. GEREJA / BASILIKA IKONIK VENESIA (DI ATAS FONDASI) ==================== */}
      <group position={[0, 0.42 + (1 - effWall) * 0.45, -1.65]}>
        {/* Dinding dasar & fasad utama bata terakota hangat */}
        <mesh position={[0, 2.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.9, 4.7, 3.6]} />
          <meshStandardMaterial map={brickTex} color="#FFFFFF" roughness={0.84} />
        </mesh>
        {/* Kolom marmer krem vertikal depan (4 pilaster klasik) */}
        {[-2.8, -1.0, 1.0, 2.8].map((x, i) => (
          <mesh key={i} position={[x, 2.35, 1.84]}>
            <boxGeometry args={[0.38, 4.65, 0.16]} />
            <meshStandardMaterial color={V61_COLORS.istriaStone} roughness={0.78} />
          </mesh>
        ))}
        {/* Pintu gerbang lengkung utama di tengah */}
        <mesh position={[0, 1.15, 1.83]}>
          <boxGeometry args={[1.38, 2.25, 0.1]} />
          <meshStandardMaterial color={V61_COLORS.windowDark} roughness={0.5} />
        </mesh>
        <mesh position={[0, 2.26, 1.83]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.69, 0.69, 0.1, 14]} />
          <meshStandardMaterial color={V61_COLORS.windowDark} roughness={0.5} />
        </mesh>
        {/* Bingkai putih Batu Istria gerbang utama */}
        <mesh position={[0, 2.35, 1.88]} rotation={[0, 0, 0]}>
          <torusGeometry args={[0.8, 0.12, 6, 16, Math.PI]} />
          <meshStandardMaterial color={V61_COLORS.istriaStone} roughness={0.76} />
        </mesh>
        {/* Jendela mawar / rose window bundar Venesia */}
        <mesh position={[0, 3.85, 1.84]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.62, 0.62, 0.08, 16]} />
          <meshStandardMaterial
            color="#334155"
            emissive={winGlow}
            emissiveIntensity={winEmissive}
            roughness={0.3}
          />
        </mesh>
        <mesh position={[0, 3.85, 1.88]}>
          <torusGeometry args={[0.64, 0.09, 6, 18]} />
          <meshStandardMaterial color={V61_COLORS.istriaStone} roughness={0.74} />
        </mesh>
        {/* Jendela lengkung samping */}
        {[-1.95, 1.95].map((x, i) => (
          <group key={i} position={[x, 2.75, 1.83]}>
            <mesh>
              <boxGeometry args={[0.78, 1.38, 0.08]} />
              <meshStandardMaterial
                color={V61_COLORS.windowDark}
                emissive={winGlow}
                emissiveIntensity={winEmissive}
                roughness={0.35}
              />
            </mesh>
            <mesh position={[0, 0.69, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.39, 0.39, 0.08, 12]} />
              <meshStandardMaterial
                color={V61_COLORS.windowDark}
                emissive={winGlow}
                emissiveIntensity={winEmissive}
                roughness={0.35}
              />
            </mesh>
          </group>
        ))}

        {/* Atap cornice & segitiga pedimen depan */}
        <mesh position={[0, 4.82, 0]}>
          <boxGeometry args={[7.25, 0.32, 3.92]} />
          <meshStandardMaterial color={V61_COLORS.istriaStone} roughness={0.78} />
        </mesh>
        <mesh position={[0, 5.15, 0]}>
          <boxGeometry args={[6.95, 0.36, 3.65]} />
          <meshStandardMaterial map={roofTex} color="#FFFFFF" roughness={0.82} />
        </mesh>

        {/* ---- KUBAH UTAMA OKTAGONAL BASILIKA VENESIA ---- */}
        <group position={[0, 5.3, -0.15]}>
          {/* Drum silinder/oktagonal */}
          <mesh position={[0, 0.88, 0]} castShadow>
            <cylinderGeometry args={[2.05, 2.18, 1.76, 12]} />
            <meshStandardMaterial color={V61_COLORS.creamWall} roughness={0.82} />
          </mesh>
          {/* Kubah tembaga-hijau toska elegan */}
          <mesh position={[0, 1.72, 0]} castShadow>
            <sphereGeometry args={[2.02, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={V61_COLORS.domeCopper} roughness={0.48} metalness={0.25} />
          </mesh>
          {/* Lentera puncak & finial emas */}
          <mesh position={[0, 3.92, 0]}>
            <cylinderGeometry args={[0.36, 0.42, 0.68, 8]} />
            <meshStandardMaterial color={V61_COLORS.istriaStone} roughness={0.78} />
          </mesh>
          <mesh position={[0, 4.46, 0]}>
            <coneGeometry args={[0.34, 0.62, 8]} />
            <meshStandardMaterial color="#EAB308" metalness={0.62} roughness={0.32} />
          </mesh>
        </group>

        {/* Dua kubah kecil pengapit (kiri & kanan) */}
        {[-2.45, 2.45].map((x, i) => (
          <group key={i} position={[x, 5.2, -0.25]}>
            <mesh position={[0, 0.45, 0]}>
              <cylinderGeometry args={[0.88, 0.94, 0.9, 10]} />
              <meshStandardMaterial color={V61_COLORS.creamWall} roughness={0.84} />
            </mesh>
            <mesh position={[0, 0.9, 0]}>
              <sphereGeometry args={[0.86, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color={V61_COLORS.domeLead} roughness={0.5} metalness={0.24} />
            </mesh>
            <mesh position={[0, 1.88, 0]}>
              <sphereGeometry args={[0.14, 8, 6]} />
              <meshStandardMaterial color="#EAB308" metalness={0.6} roughness={0.32} />
            </mesh>
          </group>
        ))}

        {/* Plinth transparan/indikator beban tipis saat cutaway terbuka */}
        {cutawayMix > 0.2 && (
          <mesh position={[0, 0.08, 1.82]}>
            <boxGeometry args={[6.9, 0.14, 0.08]} />
            <meshStandardMaterial color={V61_COLORS.istriaDark} roughness={0.85} />
          </mesh>
        )}
      </group>
    </group>
  );
};

// Konstanta helper internal (sinkron dengan timeline.ts)
const V61_SCENES_CUT_OPEN = 354;
const V61_SCENES_S4_START = 1066;
