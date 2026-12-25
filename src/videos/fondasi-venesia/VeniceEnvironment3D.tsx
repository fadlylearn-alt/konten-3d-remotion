import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getCarantoClayTexture,
  getIstriaStoneTexture,
  getLagoonWaterTexture,
  getRoofTileTexture,
  getSoftMudTexture,
  getVeniceBrickTexture,
  getVeniceSkyDayTexture,
  getVeniceSkyGoldTexture,
  V61_COLORS,
} from './textures';

/** Kubah langit Mediterania cerah -> Golden Hour senja + awan low-poly bergerak pelan. */
export const VeniceSkyAndAtmosphere: React.FC<{
  frame: number;
  goldenMix: number;
}> = ({ frame, goldenMix }) => {
  const skyDay = getVeniceSkyDayTexture();
  const skyGold = getVeniceSkyGoldTexture();

  const clouds = useMemo(
    () => [
      { baseX: -28, y: 21, z: -50, s: 2.3, speed: 0.012 },
      { baseX: 14, y: 25, z: -58, s: 2.7, speed: 0.009 },
      { baseX: 36, y: 18, z: -46, s: 1.9, speed: 0.014 },
      { baseX: -8, y: 29, z: -64, s: 3.1, speed: 0.007 },
      { baseX: -44, y: 23, z: -40, s: 2.1, speed: 0.011 },
      { baseX: 28, y: 27, z: -68, s: 2.4, speed: 0.008 },
    ],
    []
  );

  const cloudColor = useMemo(
    () => new THREE.Color('#FFFFFF').lerp(new THREE.Color('#FFD9AE'), goldenMix).getStyle(),
    [goldenMix]
  );

  return (
    <group>
      <mesh renderOrder={-10}>
        <sphereGeometry args={[142, 24, 16]} />
        <meshBasicMaterial map={skyDay} side={THREE.BackSide} fog={false} depthWrite={false} />
      </mesh>
      {goldenMix > 0.01 && (
        <mesh renderOrder={-9}>
          <sphereGeometry args={[139, 24, 16]} />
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
        const drift = ((cl.baseX + frame * cl.speed + 60) % 120) - 60;
        return (
          <group key={i} position={[drift, cl.y, cl.z]} scale={[cl.s, cl.s * 0.62, cl.s * 0.72]}>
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

/** Fasad palazzo Venesia low-poly (jendela lengkung + atap genteng merah + cerobong corong). */
const VenetianPalazzo: React.FC<{
  pos: [number, number, number];
  w: number;
  h: number;
  d: number;
  wallColor: string;
  trimColor?: string;
  goldenMix: number;
  useBrick?: boolean;
}> = ({ pos, w, h, d, wallColor, trimColor = V61_COLORS.istriaStone, goldenMix, useBrick = false }) => {
  const brickTex = getVeniceBrickTexture();
  const roofTex = getRoofTileTexture();
  const winGlow = goldenMix > 0.2 ? '#FDBA74' : '#334155';
  const winEmissive = goldenMix * 0.75;
  const cols = Math.max(2, Math.floor(w / 1.45));
  const rows = Math.max(2, Math.floor((h - 1.2) / 1.65));

  return (
    <group position={pos}>
      {/* Dermaga / plinth Batu Istria di garis air */}
      <mesh position={[0, 0.36, 0]} receiveShadow castShadow>
        <boxGeometry args={[w + 0.14, 0.72, d + 0.14]} />
        <meshStandardMaterial color={trimColor} roughness={0.85} />
      </mesh>
      {/* Badan utama fasad */}
      <mesh position={[0, 0.72 + h / 2, 0]} receiveShadow castShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial
          map={useBrick ? brickTex : undefined}
          color={useBrick ? '#FFFFFF' : wallColor}
          roughness={0.86}
        />
      </mesh>
      {/* Lis cornice putih di atas fasad */}
      <mesh position={[0, 0.72 + h + 0.1, 0]}>
        <boxGeometry args={[w + 0.22, 0.22, d + 0.22]} />
        <meshStandardMaterial color={trimColor} roughness={0.82} />
      </mesh>
      {/* Atap genteng miring */}
      <mesh position={[0, 0.72 + h + 0.62, 0]} rotation={[0, Math.PI / 4, 0]} scale={[w * 0.76, 0.9, d * 0.76]}>
        <coneGeometry args={[1, 1.15, 4]} />
        <meshStandardMaterial map={roofTex} color="#FFFFFF" roughness={0.84} />
      </mesh>
      {/* Cerobong asap khas Venesia (bentuk corong melebar di atas) */}
      <group position={[w * 0.26, 0.72 + h + 0.95, -d * 0.1]}>
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.14, 0.12, 0.72, 6]} />
          <meshStandardMaterial color={V61_COLORS.terracottaDark} roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.26, 0.14, 0.34, 6]} />
          <meshStandardMaterial color={V61_COLORS.terracotta} roughness={0.9} />
        </mesh>
      </group>
      {/* Jendela lengkung depan (berjarak >= 0.04 dari dinding agar bebas Z-fighting) */}
      {Array.from({ length: rows }).map((_, r) =>
        Array.from({ length: cols }).map((__, c) => {
          const x = -w / 2 + (w / (cols + 1)) * (c + 1);
          const y = 1.65 + r * 1.55;
          return (
            <group key={`${r}-${c}`} position={[x, y, d / 2 + 0.05]}>
              <mesh>
                <boxGeometry args={[0.56, 0.78, 0.06]} />
                <meshStandardMaterial
                  color={V61_COLORS.windowDark}
                  emissive={winGlow}
                  emissiveIntensity={winEmissive}
                  roughness={0.35}
                />
              </mesh>
              <mesh position={[0, 0.39, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.28, 0.28, 0.06, 10]} />
                <meshStandardMaterial
                  color={V61_COLORS.windowDark}
                  emissive={winGlow}
                  emissiveIntensity={winEmissive}
                  roughness={0.35}
                />
              </mesh>
              {/* Daun jendela hijau tipis kiri-kanan */}
              <mesh position={[-0.36, 0, 0.02]}>
                <boxGeometry args={[0.14, 0.78, 0.04]} />
                <meshStandardMaterial color={V61_COLORS.shutterGreen} roughness={0.85} />
              </mesh>
              <mesh position={[0.36, 0, 0.02]}>
                <boxGeometry args={[0.14, 0.78, 0.04]} />
                <meshStandardMaterial color={V61_COLORS.shutterGreen} roughness={0.85} />
              </mesh>
            </group>
          );
        })
      )}
    </group>
  );
};

/** Jembatan lengkung batu kecil khas Venesia (penghubung kanal samping). */
const StoneArchBridge: React.FC<{ pos: [number, number, number] }> = ({ pos }) => {
  const stoneTex = getIstriaStoneTexture();
  return (
    <group position={pos}>
      {/* Lengkung badan jembatan */}
      <mesh position={[0, 0.8, 0]} rotation={[0, 0, 0]}>
        <torusGeometry args={[1.65, 0.32, 6, 14, Math.PI]} />
        <meshStandardMaterial map={stoneTex} color="#FFFFFF" roughness={0.84} />
      </mesh>
      {/* Dek atas jembatan */}
      <mesh position={[0, 2.28, 0]}>
        <boxGeometry args={[3.5, 0.28, 1.35]} />
        <meshStandardMaterial map={stoneTex} roughness={0.86} />
      </mesh>
      {/* Pagar batu rendah */}
      <mesh position={[0, 2.66, 0.56]}>
        <boxGeometry args={[3.4, 0.48, 0.16]} />
        <meshStandardMaterial color={V61_COLORS.istriaStone} roughness={0.86} />
      </mesh>
      <mesh position={[0, 2.66, -0.56]}>
        <boxGeometry args={[3.4, 0.48, 0.16]} />
        <meshStandardMaterial color={V61_COLORS.istriaStone} roughness={0.86} />
      </mesh>
      {/* Kaki pangkal jembatan */}
      <mesh position={[-1.65, 0.42, 0]}>
        <boxGeometry args={[0.7, 0.9, 1.4]} />
        <meshStandardMaterial color={V61_COLORS.istriaDark} roughness={0.88} />
      </mesh>
      <mesh position={[1.65, 0.42, 0]}>
        <boxGeometry args={[0.7, 0.9, 1.4]} />
        <meshStandardMaterial color={V61_COLORS.istriaDark} roughness={0.88} />
      </mesh>
    </group>
  );
};

/** Gondola Venesia low-poly yang mengapung pelan di kanal (hanya tampil saat cutaway tertutup). */
const VenetianGondola: React.FC<{ frame: number; opacity: number }> = ({ frame, opacity }) => {
  if (opacity <= 0.02) return null;
  const x = -5.8 + ((frame * 0.022) % 14.5);
  const bobY = 0.07 + Math.sin(frame * 0.11) * 0.035;
  const pitch = Math.sin(frame * 0.09) * 0.025;
  return (
    <group position={[x, bobY, 3.6]} rotation={[pitch, 0.08, 0]}>
      {/* Lambung hitam ramping */}
      <mesh scale={[2.3, 0.34, 0.48]} position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.85, 0.56, 0.9, 10]} />
        <meshStandardMaterial color="#18181B" roughness={0.42} transparent opacity={opacity} />
      </mesh>
      {/* Haluan melengkung depan & buritan */}
      <mesh position={[1.85, 0.56, 0]} rotation={[0, 0, -0.52]}>
        <boxGeometry args={[0.16, 0.85, 0.16]} />
        <meshStandardMaterial color="#18181B" roughness={0.4} transparent opacity={opacity} />
      </mesh>
      <mesh position={[2.02, 0.94, 0]}>
        <boxGeometry args={[0.14, 0.34, 0.08]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.65} roughness={0.28} transparent opacity={opacity} />
      </mesh>
      <mesh position={[-1.78, 0.52, 0]} rotation={[0, 0, 0.46]}>
        <boxGeometry args={[0.18, 0.72, 0.18]} />
        <meshStandardMaterial color="#18181B" roughness={0.4} transparent opacity={opacity} />
      </mesh>
      {/* Bangku beludru merah tua */}
      <mesh position={[0, 0.36, 0]}>
        <boxGeometry args={[0.88, 0.24, 0.58]} />
        <meshStandardMaterial color="#991B1B" roughness={0.8} transparent opacity={opacity} />
      </mesh>
      {/* Dayung panjang kayu */}
      <mesh position={[-1.1, 0.62, 0.42]} rotation={[0.55, 0.25, -0.45]}>
        <cylinderGeometry args={[0.032, 0.032, 2.1, 6]} />
        <meshStandardMaterial color="#A16207" roughness={0.78} transparent opacity={opacity} />
      </mesh>
    </group>
  );
};

/**
 * Lingkungan Laguna Venesia + TRUE FRONT-OPEN CUTAWAY BAWAH AIR.
 *
 * ATURAN ANTI-TERHALANG (belajar dari ep60):
 * - Bidang air depan (z > 0) turun & memudar sempurna menjadi 0 saat cutawayMix -> 1.
 * - TIDAK ADA dinding lumpur/kaca/kotak apa pun di sisi depan kamera (+Z) saat cutaway terbuka!
 * - Stratifikasi (Air -> Lumpur Lunak -> Lempung Keras Caranto) terpotong rata menghadap kamera.
 */
export const VeniceLagoonAndTown: React.FC<{
  frame: number;
  cutawayMix: number;
  goldenMix: number;
}> = ({ frame, cutawayMix, goldenMix }) => {
  const waterTex = getLagoonWaterTexture();
  const mudTex = getSoftMudTexture();
  const carantoTex = getCarantoClayTexture();
  const istriaTex = getIstriaStoneTexture();

  // Pergerakan halus permukaan air (UV offset)
  const waveOffsetX = (frame * 0.004) % 1;
  const waveBob = Math.sin(frame * 0.08) * 0.025;

  // Warna air menyesuaikan siang <-> Golden Hour
  const waterSurfaceCol = new THREE.Color('#FFFFFF')
    .lerp(new THREE.Color('#F5B88E'), goldenMix * 0.36)
    .getStyle();
  const campanileWall = new THREE.Color(V61_COLORS.terracotta)
    .lerp(new THREE.Color('#D97E58'), goldenMix * 0.35)
    .getStyle();

  // Penutup laguna depan: 1.0 saat Hook & Closing -> 0.0 (hilang total) saat Cutaway
  const frontCoverOpacity = Math.max(0, 1 - cutawayMix * 1.45);
  const showFrontCover = frontCoverOpacity > 0.02;
  const showCutaway = cutawayMix > 0.02;

  // Tiang tambat kayu Venesia (bricole) di sepanjang kanal tepi depan (hanya saat outdoor penuh)
  const mooringPoles = useMemo(
    () => [
      { x: -4.4, z: 1.15, stripe: '#B91C1C' },
      { x: -2.2, z: 1.25, stripe: '#1D4ED8' },
      { x: 2.3, z: 1.25, stripe: '#B91C1C' },
      { x: 4.5, z: 1.15, stripe: '#1D4ED8' },
      { x: 7.4, z: 1.3, stripe: '#B91C1C' },
      { x: -7.6, z: 1.3, stripe: '#1D4ED8' },
    ],
    []
  );

  // Offset tekstur air ringan (dipakai via transform posisi mesh/material)
  waterTex.offset.x = waveOffsetX;

  return (
    <group>
      {/* ==================== 1. HAMPARAN AIR LAGUNA BELAKANG (z <= -0.35) ==================== */}
      <mesh position={[0, waveBob, -60.35]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[260, 120]} />
        <meshStandardMaterial
          map={waterTex}
          color={waterSurfaceCol}
          roughness={0.28}
          metalness={0.14}
        />
      </mesh>

      {/* ==================== 2. HAMPARAN AIR LAGUNA DEPAN (HILANG TOTAL SAAT CUTAWAY) ==================== */}
      {showFrontCover && (
        <mesh
          position={[0, waveBob - cutawayMix * 0.25, 59.8]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[260, 120.4]} />
          <meshStandardMaterial
            map={waterTex}
            color={waterSurfaceCol}
            roughness={0.28}
            metalness={0.14}
            transparent={cutawayMix > 0.01}
            opacity={frontCoverOpacity}
          />
        </mesh>
      )}

      {/* ==================== 3. PENAMPANG POTONGAN BAWAH AIR (TRUE FRONT-OPEN CUTAWAY) ==================== */}
      {showCutaway && (
        <group>
          {/* Latar belakang air bawah permukaan (y = 0 .. -1.65, di belakang tiang pancang pada z = -1.25) */}
          <mesh position={[0, -0.82, -1.25]}>
            <planeGeometry args={[120, 1.72]} />
            <meshStandardMaterial
              color={V61_COLORS.waterCutTint}
              emissive="#0C4A6E"
              emissiveIntensity={0.22}
              roughness={0.45}
              transparent
              opacity={0.78 * cutawayMix}
            />
          </mesh>
          {/* Pita gradien air lebih dalam dekat dasar lumpur (z = -1.21, jarak >= 0.04) */}
          <mesh position={[0, -1.32, -1.21]}>
            <planeGeometry args={[120, 0.72]} />
            <meshStandardMaterial
              color={V61_COLORS.waterDeep}
              roughness={0.6}
              transparent
              opacity={0.85 * cutawayMix}
            />
          </mesh>
          {/* Garis permukaan air berkilau tipis di bidang potongan (y = 0.02, z = -0.32) */}
          <mesh position={[0, 0.02 + waveBob, -0.32]}>
            <boxGeometry args={[48, 0.075, 0.14]} />
            <meshStandardMaterial
              color={V61_COLORS.foamLight}
              emissive="#7DD3FC"
              emissiveIntensity={0.35}
              roughness={0.25}
              transparent
              opacity={cutawayMix}
            />
          </mesh>

          {/* ---- LAPISAN LUMPUR LUNAK (y = -1.65 .. -4.15, z depan di -0.18 agar tiang di depan jelas!) ---- */}
          <mesh position={[0, -2.9, -2.68]}>
            <boxGeometry args={[120, 2.5, 5.0]} />
            <meshStandardMaterial
              map={mudTex}
              color="#FFFFFF"
              roughness={0.96}
              metalness={0.02}
            />
          </mesh>
          {/* Pita transisi sedimen tipis di atas lumpur lunak (y = -1.64, z = -0.13 >= 0.05 gap) */}
          <mesh position={[0, -1.64, -0.13]}>
            <boxGeometry args={[48, 0.14, 0.08]} />
            <meshStandardMaterial color={V61_COLORS.siltBand} roughness={0.95} />
          </mesh>

          {/* ---- LAPISAN LEMPUNG KERAS CARANTO (y = -4.15 .. -6.55, z depan di -0.15 >= 0.03 gap) ---- */}
          <mesh position={[0, -5.35, -2.65]}>
            <boxGeometry args={[120, 2.4, 5.0]} />
            <meshStandardMaterial
              map={carantoTex}
              color="#FFFFFF"
              roughness={0.92}
              metalness={0.04}
            />
          </mesh>
          {/* Garis pembatas tegas permukaan Caranto (y = -4.14, z = -0.11 >= 0.04 gap) */}
          <mesh position={[0, -4.14, -0.11]}>
            <boxGeometry args={[48, 0.09, 0.06]} />
            <meshStandardMaterial
              color="#C8C0B2"
              emissive="#A8A29E"
              emissiveIntensity={0.22}
              roughness={0.85}
            />
          </mesh>

          {/* Lantai penutup dasar terdalam (y = -6.55 .. -10.5) agar kamera bawah tak pernah lihat ruang kosong */}
          <mesh position={[0, -8.55, -2.68]}>
            <boxGeometry args={[120, 4.0, 5.0]} />
            <meshStandardMaterial color={V61_COLORS.carantoDeep} roughness={0.98} />
          </mesh>

          {/* Garis air pasang-surut tipis di atas blok Batu Istria */}
          <mesh position={[0, 0.24, 0.34]}>
            <boxGeometry args={[8.4, 0.055, 0.04]} />
            <meshStandardMaterial
              color="#38BDF8"
              emissive="#38BDF8"
              emissiveIntensity={0.55}
              transparent
              opacity={0.78 * cutawayMix}
            />
          </mesh>
        </group>
      )}

      {/* ==================== 4. DERMAGA BATU SAMPING & JEMBATAN LENGKUNG ==================== */}
      {/* Dermaga kiri-kanan di luar gereja utama */}
      <mesh position={[-11.8, 0.28, -3.5]} receiveShadow>
        <boxGeometry args={[14.0, 0.56, 5.2]} />
        <meshStandardMaterial map={istriaTex} roughness={0.86} />
      </mesh>
      <mesh position={[12.0, 0.28, -3.5]} receiveShadow>
        <boxGeometry args={[14.4, 0.56, 5.2]} />
        <meshStandardMaterial map={istriaTex} roughness={0.86} />
      </mesh>

      {/* Jembatan lengkung batu kecil khas Venesia di sisi kiri */}
      <StoneArchBridge pos={[-5.15, 0, -1.6]} />

      {/* ==================== 5. DERETAN PALAZZO VENESIA (TERAKOTA, KREM, OKER, SALMON) ==================== */}
      <VenetianPalazzo
        pos={[-9.2, 0, -4.4]}
        w={4.2}
        h={5.2}
        d={3.4}
        wallColor={V61_COLORS.terracotta}
        useBrick
        goldenMix={goldenMix}
      />
      <VenetianPalazzo
        pos={[-13.8, 0, -4.8]}
        w={4.4}
        h={4.4}
        d={3.2}
        wallColor={V61_COLORS.ochreWall}
        goldenMix={goldenMix}
      />
      <VenetianPalazzo
        pos={[-18.8, 0, -5.2]}
        w={4.8}
        h={5.8}
        d={3.6}
        wallColor={V61_COLORS.creamWall}
        goldenMix={goldenMix}
      />
      <VenetianPalazzo
        pos={[8.8, 0, -4.2]}
        w={4.1}
        h={4.8}
        d={3.4}
        wallColor={V61_COLORS.ochreWall}
        goldenMix={goldenMix}
      />
      <VenetianPalazzo
        pos={[13.4, 0, -4.7]}
        w={4.5}
        h={5.6}
        d={3.5}
        wallColor={V61_COLORS.salmonWall}
        goldenMix={goldenMix}
      />
      <VenetianPalazzo
        pos={[18.5, 0, -5.2]}
        w={4.8}
        h={4.6}
        d={3.6}
        wallColor={V61_COLORS.terracotta}
        useBrick
        goldenMix={goldenMix}
      />

      {/* Lapisan bangunan jauh samar untuk kedalaman kota Venesia */}
      <VenetianPalazzo
        pos={[-7.5, 0, -14.5]}
        w={6.4}
        h={6.2}
        d={3.8}
        wallColor={V61_COLORS.creamWall}
        goldenMix={goldenMix}
      />
      <VenetianPalazzo
        pos={[5.8, 0, -16.0]}
        w={6.2}
        h={5.5}
        d={3.6}
        wallColor={V61_COLORS.salmonWall}
        goldenMix={goldenMix}
      />

      {/* Campanile (Menara Lonceng Bata Khas Venesia di latar belakang kanan) */}
      <group position={[11.6, 0, -13.8]}>
        <mesh position={[0, 6.2, 0]} castShadow>
          <boxGeometry args={[2.1, 12.4, 2.1]} />
          <meshStandardMaterial color={campanileWall} roughness={0.86} />
        </mesh>
        {/* Ruang lonceng terbuka */}
        <mesh position={[0, 13.1, 0]}>
          <boxGeometry args={[2.25, 1.5, 2.25]} />
          <meshStandardMaterial color={V61_COLORS.istriaStone} roughness={0.8} />
        </mesh>
        <mesh position={[0, 13.1, 1.15]}>
          <boxGeometry args={[1.1, 1.0, 0.08]} />
          <meshStandardMaterial color={V61_COLORS.windowDark} roughness={0.6} />
        </mesh>
        {/* Atap limas runcing tinggi */}
        <mesh position={[0, 15.85, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[1.65, 4.1, 4]} />
          <meshStandardMaterial color={V61_COLORS.domeLead} roughness={0.65} />
        </mesh>
      </group>

      {/* ==================== 6. TIANG TAMBAT KAYU (BRICOLE) & GONDOLA ==================== */}
      {showFrontCover &&
        mooringPoles.map((p, i) => (
          <group key={i} position={[p.x, 0, p.z]}>
            <mesh position={[0, 0.85, 0]}>
              <cylinderGeometry args={[0.12, 0.14, 2.2, 8]} />
              <meshStandardMaterial
                color={V61_COLORS.woodFreshDark}
                roughness={0.88}
                transparent={cutawayMix > 0.01}
                opacity={frontCoverOpacity}
              />
            </mesh>
            {/* Pita warna khas tiang tambat Venesia */}
            <mesh position={[0, 1.35, 0]}>
              <cylinderGeometry args={[0.128, 0.128, 0.55, 8]} />
              <meshStandardMaterial
                color={p.stripe}
                roughness={0.65}
                transparent={cutawayMix > 0.01}
                opacity={frontCoverOpacity}
              />
            </mesh>
            <mesh position={[0, 1.98, 0]}>
              <sphereGeometry args={[0.135, 8, 6]} />
              <meshStandardMaterial
                color="#F8FAFC"
                roughness={0.6}
                transparent={cutawayMix > 0.01}
                opacity={frontCoverOpacity}
              />
            </mesh>
          </group>
        ))}

      <VenetianGondola frame={frame} opacity={frontCoverOpacity} />
    </group>
  );
};
