import React, { useMemo } from 'react';
import { Easing, interpolate } from 'remotion';
import * as THREE from 'three';
import {
  getChurchStoneTexture,
  getCiticorpFacadeTexture,
  getCityBuildingTexture,
  getCrownLouverTexture,
  getPlinthTopTexture,
  getSteelGrainTexture,
  getStudioFloorTexture,
  V59_COLORS,
} from './textures';
import { V59_CUES } from './timeline';

type Vec3 = [number, number, number];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const easeCubic = (f: number, a: number, b: number, outA = 0, outB = 1) =>
  interpolate(f, [a, b], [outA, outB], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

const PLINTH_BASE_Y = 0.04; // Y >= 0.03 agar bebas Z-fighting di atas lantai studio y = 0
const PLINTH_TOP_Y = 0.34;
const PAD_TOP_Y = 0.37;

const UP_VEC = new THREE.Vector3(0, 1, 0);

/* ---------------- Helper Batang/Silinder Antar Dua Titik ---------------- */
const BeamBetween: React.FC<{
  a: Vec3;
  b: Vec3;
  thickness?: number;
  depth?: number;
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
  roughness?: number;
  metalness?: number;
  castShadow?: boolean;
}> = ({
  a,
  b,
  thickness = 0.08,
  depth = 0.08,
  color,
  emissive = '#000000',
  emissiveIntensity = 0,
  roughness = 0.42,
  metalness = 0.65,
  castShadow = false,
}) => {
  const { mid, quat, len } = useMemo(() => {
    const va = new THREE.Vector3(a[0], a[1], a[2]);
    const vb = new THREE.Vector3(b[0], b[1], b[2]);
    const dir = new THREE.Vector3().subVectors(vb, va);
    const length = Math.max(0.001, dir.length());
    const midpoint: Vec3 = [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5];
    const quaternion = new THREE.Quaternion().setFromUnitVectors(UP_VEC, dir.clone().normalize());
    return { mid: midpoint, quat: quaternion, len: length };
  }, [a[0], a[1], a[2], b[0], b[1], b[2]]);

  return (
    <mesh position={mid} quaternion={quat} castShadow={castShadow}>
      <boxGeometry args={[thickness, len, depth]} />
      <meshStandardMaterial
        color={color}
        roughness={roughness}
        metalness={metalness}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
      />
    </mesh>
  );
};

/* ---------------- Lantai & Plinth Studio Bersih ---------------- */
export const StudioFloor: React.FC<{ nightMix?: number }> = ({ nightMix = 0 }) => {
  const floorTex = getStudioFloorTexture();
  const color = nightMix > 0.01 ? new THREE.Color('#EEF3F8').lerp(new THREE.Color('#0E1E38'), nightMix) : '#EEF3F8';
  return (
    <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[108, 108]} />
      <meshStandardMaterial map={floorTex} color={color} roughness={0.94} metalness={0.02} />
    </mesh>
  );
};

const StudioPlinth: React.FC<{ width: number; depth: number; nightMix?: number }> = ({
  width,
  depth,
  nightMix = 0,
}) => {
  const topTex = getPlinthTopTexture();
  const bodyH = PLINTH_TOP_Y - PLINTH_BASE_Y;
  const plinthCol = new THREE.Color(V59_COLORS.plinth).lerp(new THREE.Color('#1E293B'), nightMix);
  const darkCol = new THREE.Color(V59_COLORS.plinthDark).lerp(new THREE.Color('#0F172A'), nightMix);
  return (
    <group>
      <mesh position={[0, PLINTH_BASE_Y + 0.035, 0]} receiveShadow>
        <boxGeometry args={[width + 0.24, 0.07, depth + 0.24]} />
        <meshStandardMaterial color={darkCol} roughness={0.82} metalness={0.08} />
      </mesh>
      <mesh position={[0, PLINTH_BASE_Y + bodyH * 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, bodyH, depth]} />
        <meshStandardMaterial color={plinthCol} roughness={0.78} metalness={0.05} />
      </mesh>
      <mesh position={[0, PLINTH_TOP_Y + 0.015, 0]} receiveShadow>
        <boxGeometry args={[width - 0.14, 0.03, depth - 0.14]} />
        <meshStandardMaterial map={topTex} roughness={0.62} metalness={0.04} />
      </mesh>
    </group>
  );
};

/* ---------------- Gereja Tua St. Peter's di Sudut Lahan ---------------- */
const OldChurchCorner: React.FC<{ x: number; z: number; highlight?: number }> = ({ x, z, highlight = 0 }) => {
  const stoneTex = getChurchStoneTexture();
  return (
    <group position={[x, PAD_TOP_Y + 0.032, z]}>
      {/* Pelat dasar batu */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[1.38, 0.08, 1.38]} />
        <meshStandardMaterial color={V59_COLORS.churchTrim} roughness={0.82} />
      </mesh>
      {/* Badan utama gereja */}
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.18, 0.68, 1.06]} />
        <meshStandardMaterial
          map={stoneTex}
          color={V59_COLORS.churchBrick}
          emissive="#F59E0B"
          emissiveIntensity={highlight * 0.28}
          roughness={0.85}
        />
      </mesh>
      {/* Atap miring segitiga (prisma 4 sisi diputar 45°) */}
      <mesh position={[0, 0.94, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[0.92, 0.46, 4]} />
        <meshStandardMaterial color={V59_COLORS.churchRoof} roughness={0.68} />
      </mesh>
      {/* Menara lonceng kecil di depan */}
      <mesh position={[0.38, 0.72, 0.34]} castShadow>
        <boxGeometry args={[0.32, 0.78, 0.32]} />
        <meshStandardMaterial map={stoneTex} color={V59_COLORS.churchBrick} roughness={0.84} />
      </mesh>
      <mesh position={[0.38, 1.24, 0.34]} castShadow>
        <coneGeometry args={[0.24, 0.32, 4]} />
        <meshStandardMaterial color={V59_COLORS.churchRoof} roughness={0.62} />
      </mesh>
      {/* Pintu lengkung kayu */}
      <mesh position={[0.0, 0.25, 0.54]}>
        <boxGeometry args={[0.28, 0.38, 0.04]} />
        <meshStandardMaterial color={V59_COLORS.churchWood} roughness={0.75} />
      </mesh>
      {/* Jendela kaca patri hangat */}
      {[-0.32, 0.32].map((wx, wi) => (
        <mesh key={wi} position={[wx, 0.44, 0.54]}>
          <boxGeometry args={[0.18, 0.28, 0.03]} />
          <meshStandardMaterial
            color="#FDE68A"
            emissive="#F59E0B"
            emissiveIntensity={0.35 + highlight * 0.45}
            roughness={0.25}
          />
        </mesh>
      ))}
      {/* Salib emas kecil di puncak menara */}
      <mesh position={[0.38, 1.44, 0.34]}>
        <boxGeometry args={[0.03, 0.16, 0.03]} />
        <meshStandardMaterial color={V59_COLORS.churchGold} emissive="#F59E0B" emissiveIntensity={0.35} metalness={0.7} />
      </mesh>
      <mesh position={[0.38, 1.47, 0.34]}>
        <boxGeometry args={[0.1, 0.028, 0.028]} />
        <meshStandardMaterial color={V59_COLORS.churchGold} emissive="#F59E0B" emissiveIntensity={0.35} metalness={0.7} />
      </mesh>

      {/* Cincin sorot emas halus saat narasi menyebut gereja tua */}
      {highlight > 0.02 && (
        <mesh position={[0, 0.09, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.88, 1.04, 32]} />
          <meshStandardMaterial
            color="#FACC15"
            emissive="#F59E0B"
            emissiveIntensity={0.8}
            transparent
            opacity={highlight * 0.85}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
};

/* ---------------- Panah Angin 3D ---------------- */
const WindArrow3D: React.FC<{
  len?: number;
  color: string;
  opacity?: number;
}> = ({ len = 1.65, color, opacity = 0.92 }) => (
  <group rotation={[0, 0, -Math.PI / 2]}>
    <mesh>
      <cylinderGeometry args={[0.048, 0.048, len, 10]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.55}
        transparent
        opacity={opacity}
        roughness={0.28}
      />
    </mesh>
    <mesh position={[0, len * 0.5 + 0.17, 0]}>
      <coneGeometry args={[0.14, 0.36, 10]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.68}
        transparent
        opacity={opacity}
        roughness={0.25}
      />
    </mesh>
  </group>
);

/* ---------------- Geometri Atap Miring 45° Ikonik Citicorp ---------------- */
function makeSlantedCrownGeometry(halfW: number, crownH: number): THREE.BufferGeometry {
  // Prisma segitiga miring 45° di puncak menara (extruded sepanjang sumbu Z)
  const s = new THREE.Shape();
  s.moveTo(-halfW, 0);
  s.lineTo(halfW, 0);
  s.lineTo(halfW, crownH); // dinding belakang tegak, wajah depan miring 45° turun ke kiri
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: halfW * 2,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -halfW);
  geo.computeVertexNormals();
  return geo;
}

/* ---------------- Diorama Utama Citicorp Center (Scene 1, 2, 4) ---------------- */
export const CiticorpTowerDiorama: React.FC<{
  frame: number;
  mode: 'hook' | 'windsim' | 'closing';
}> = ({ frame, mode }) => {
  const facadeTex = getCiticorpFacadeTexture();
  const crownTex = getCrownLouverTexture();
  const cityTex = getCityBuildingTexture();

  const W = 2.68; // lebar sisi menara
  const halfW = W * 0.5;
  const stiltH = 1.98; // tinggi 4 kaki kolom tengah yang melayang di atas lahan
  const stiltTopY = PAD_TOP_Y + stiltH; // 2.35
  const shaftH = 5.45; // tinggi badan menara
  const shaftTopY = stiltTopY + shaftH; // 7.80
  const crownH = 1.48; // atap miring 45° khas Citicorp Center

  const crownGeo = useMemo(() => makeSlantedCrownGeometry(halfW, crownH), [halfW, crownH]);

  // Transisi visual per mode
  const churchHighlight =
    mode === 'hook'
      ? easeCubic(frame, V59_CUES.S1_CHURCH_FOCUS, V59_CUES.S1_CHURCH_FOCUS + 22) *
        (1 - easeCubic(frame, V59_CUES.S1_STILTS_HIGHLIGHT + 35, V59_CUES.S1_STILTS_HIGHLIGHT + 65))
      : 0;

  const stiltsHighlight =
    mode === 'hook'
      ? easeCubic(frame, V59_CUES.S1_STILTS_HIGHLIGHT, V59_CUES.S1_STILTS_HIGHLIGHT + 22)
      : 0;

  const showCornerGhosts =
    mode === 'hook' && frame >= V59_CUES.S1_CORNER_GHOSTS
      ? easeCubic(frame, V59_CUES.S1_CORNER_GHOSTS, V59_CUES.S1_CORNER_GHOSTS + 18)
      : 0;

  // Transparansi fasad X-ray pada Scene 2 (memperlihatkan rangka chevron V terbalik!)
  const xrayT =
    mode === 'windsim'
      ? easeCubic(frame, V59_CUES.S2_XRAY_IN, V59_CUES.S2_XRAY_IN + 28)
      : mode === 'closing'
        ? 0.22 // sedikit tembus agar kilau struktur hijau terlihat megah
        : 0;

  const facadeOpacity = lerp(1.0, 0.24, xrayT);

  // Animasi arah & warna angin Scene 2
  const wind90In =
    mode === 'windsim' ? easeCubic(frame, V59_CUES.S2_WIND90_START, V59_CUES.S2_WIND90_START + 20) : 0;
  const wind45T =
    mode === 'windsim' ? easeCubic(frame, V59_CUES.S2_WIND45_ROTATE, V59_CUES.S2_WIND45_ROTATE + 28) : 0;
  const overloadT =
    mode === 'windsim' ? easeCubic(frame, V59_CUES.S2_OVERLOAD_START, V59_CUES.S2_OVERLOAD_START + 20) : 0;

  // Goyangan tipis menara saat hook bahaya & overload 45°
  let towerLeanZ = 0;
  let towerLeanX = 0;
  if (mode === 'hook' && frame >= V59_CUES.S1_DANGER_BADGE_IN && frame < V59_CUES.S1_UNIQUE_START) {
    const tLean = Math.sin((frame - V59_CUES.S1_DANGER_BADGE_IN) * 0.14);
    towerLeanZ = tLean * 0.022;
  } else if (mode === 'windsim' && overloadT > 0.01) {
    const pulse = Math.sin((frame - V59_CUES.S2_OVERLOAD_START) * 0.45);
    towerLeanZ = -0.026 * overloadT + pulse * 0.012 * overloadT;
    towerLeanX = 0.02 * overloadT + pulse * 0.01 * overloadT;
  }

  // Warna chevron V-terbalik: normal slate -> hijau aman (90°) -> merah menyengat (45° +40%) -> hijau kokoh (closing)
  const chevronPulse = 0.72 + Math.sin(frame * 0.34) * 0.28;
  let chevronColor: string = V59_COLORS.steelNormal;
  let chevronEmissive = '#000000';
  let chevronEmInt = 0;

  if (mode === 'windsim') {
    if (overloadT > 0.05) {
      chevronColor = V59_COLORS.steelDanger;
      chevronEmissive = '#EF4444';
      chevronEmInt = 0.85 * overloadT * chevronPulse;
    } else if (wind90In > 0.05) {
      chevronColor = V59_COLORS.steelSafe;
      chevronEmissive = '#10B981';
      chevronEmInt = 0.65 * wind90In;
    } else {
      chevronColor = '#334155';
      chevronEmissive = '#38BDF8';
      chevronEmInt = 0.22 * xrayT;
    }
  } else if (mode === 'closing') {
    chevronColor = V59_COLORS.steelSafe;
    chevronEmissive = '#10B981';
    chevronEmInt = 0.55;
  }

  // Data 4 kaki kolom raksasa tepat di TENGAH tiap sisi (bukan sudut!)
  const midSideStilts: Array<{ pos: [number, number]; rotY: number }> = [
    { pos: [0, halfW - 0.16], rotY: 0 }, // depan (+Z)
    { pos: [0, -halfW + 0.16], rotY: Math.PI }, // belakang (-Z)
    { pos: [halfW - 0.16, 0], rotY: Math.PI / 2 }, // kanan (+X)
    { pos: [-halfW + 0.16, 0], rotY: -Math.PI / 2 }, // kiri (-X)
  ];

  // Sudut kantilever yang menggantung tanpa kolom
  const ghostCorners: Array<[number, number]> = [
    [halfW - 0.18, halfW - 0.18],
    [-halfW + 0.18, halfW - 0.18],
    [-halfW + 0.18, -halfW + 0.18],
  ];

  // Tier chevron V-terbalik (5 tingkat memenuhi tinggi badan menara)
  const tierCount = 5;
  const tierH = shaftH / tierCount;

  // Sudut rotasi panah angin (0 = tegak lurus +Z->-Z, PI/4 = miring 45° diagonal)
  const windAngle = lerp(0, Math.PI / 4, wind45T);
  const windColor = overloadT > 0.2 ? V59_COLORS.windDanger : V59_COLORS.windSafe;

  // Bangunan konteks kota Manhattan minimalis
  const neighbors: Array<{ x: number; z: number; w: number; d: number; h: number }> = [
    { x: -3.25, z: -2.6, w: 1.55, d: 1.45, h: 2.35 },
    { x: 3.35, z: -2.5, w: 1.45, d: 1.55, h: 3.05 },
    { x: -3.55, z: 1.65, w: 1.25, d: 1.5, h: 1.55 },
    { x: 3.4, z: 1.95, w: 1.35, d: 1.3, h: 1.85 },
  ];

  return (
    <group>
      <StudioPlinth width={9.6} depth={8.4} />

      {/* Plaza jalan kota Manhattan di atas plinth */}
      <mesh position={[0, PAD_TOP_Y + 0.015, 0]} receiveShadow>
        <boxGeometry args={[8.4, 0.03, 7.2]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.88} />
      </mesh>

      {/* Gedung konteks Manhattan abu bersih */}
      {mode !== 'windsim' &&
        neighbors.map((nb, ni) => (
          <mesh key={ni} position={[nb.x, PAD_TOP_Y + nb.h * 0.5, nb.z]} castShadow receiveShadow>
            <boxGeometry args={[nb.w, nb.h, nb.d]} />
            <meshStandardMaterial map={cityTex} color={ni % 2 === 0 ? V59_COLORS.cityLight : V59_COLORS.cityMid} roughness={0.8} />
          </mesh>
        ))}

      {/* Gereja tua St. Peter's persis di bawah sudut kantilever depan-kanan (+X, +Z) */}
      <OldChurchCorner x={halfW - 0.1} z={halfW - 0.05} highlight={churchHighlight} />

      {/* Penanda hantu sudut kosong ("bukan di keempat sudutnya") */}
      {showCornerGhosts > 0.02 &&
        ghostCorners.map(([gx, gz], gi) => (
          <group key={gi} position={[gx, PAD_TOP_Y, gz]}>
            <mesh position={[0, stiltH * 0.5, 0]}>
              <boxGeometry args={[0.38, stiltH, 0.38]} />
              <meshStandardMaterial
                color="#EF4444"
                emissive="#DC2626"
                emissiveIntensity={0.4}
                transparent
                opacity={0.22 * showCornerGhosts}
                wireframe
              />
            </mesh>
            {/* Tanda X merah kecil di alas sudut */}
            <mesh position={[0, 0.07, 0]} rotation={[0, Math.PI / 4, 0]}>
              <boxGeometry args={[0.56, 0.04, 0.09]} />
              <meshStandardMaterial color="#EF4444" emissive="#EF4444" emissiveIntensity={0.7} />
            </mesh>
            <mesh position={[0, 0.07, 0]} rotation={[0, -Math.PI / 4, 0]}>
              <boxGeometry args={[0.56, 0.04, 0.09]} />
              <meshStandardMaterial color="#EF4444" emissive="#EF4444" emissiveIntensity={0.7} />
            </mesh>
          </group>
        ))}

      {/* ==================== STRUKTUR CITICORP CENTER ==================== */}
      <group rotation={[towerLeanX, 0, towerLeanZ]}>
        {/* Inti lift tengah ramping di bawah menara (selalu ada pada gedung asli) */}
        <mesh position={[0, PAD_TOP_Y + stiltH * 0.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.92, stiltH, 0.92]} />
          <meshStandardMaterial color={V59_COLORS.towerCore} roughness={0.62} metalness={0.3} />
        </mesh>

        {/* 4 KOLOM PENOPANG RAKSASA DI TENGAH TIAP SISI (IKONIK!) */}
        {midSideStilts.map((st, si) => (
          <group key={si} position={[st.pos[0], PAD_TOP_Y, st.pos[1]]}>
            <mesh position={[0, stiltH * 0.5, 0]} castShadow receiveShadow>
              <boxGeometry args={st.rotY === 0 || st.rotY === Math.PI ? [0.56, stiltH, 0.36] : [0.36, stiltH, 0.56]} />
              <meshStandardMaterial
                color={stiltsHighlight > 0.05 ? '#F59E0B' : V59_COLORS.towerAlum}
                emissive={stiltsHighlight > 0.05 ? '#F59E0B' : '#000000'}
                emissiveIntensity={stiltsHighlight * 0.62 * (0.75 + Math.sin(frame * 0.28) * 0.25)}
                roughness={0.36}
                metalness={0.35}
              />
            </mesh>
            {/* Ring aksen kuning dasar kaki saat disorot */}
            {stiltsHighlight > 0.05 && (
              <mesh position={[0, 0.072, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.38, 0.54, 24]} />
                <meshStandardMaterial
                  color="#FACC15"
                  emissive="#F59E0B"
                  emissiveIntensity={0.85}
                  transparent
                  opacity={stiltsHighlight}
                  side={THREE.DoubleSide}
                />
              </mesh>
            )}
          </group>
        ))}

        {/* Balok transfer bawah besar yang menopang sudut kantilever ke 4 kolom tengah */}
        <mesh position={[0, stiltTopY + 0.09, 0]} castShadow receiveShadow>
          <boxGeometry args={[W + 0.04, 0.18, W + 0.04]} />
          <meshStandardMaterial color="#334155" roughness={0.48} metalness={0.55} />
        </mesh>

        {/* RANGKA DIAGONAL CHEVRON V-TERBALIK DI DALAM 4 SISI MENARA */}
        <group position={[0, stiltTopY + 0.14, 0]}>
          {/* 4 Kolom sudut internal */}
          {[
            [-halfW + 0.08, -halfW + 0.08],
            [halfW - 0.08, -halfW + 0.08],
            [halfW - 0.08, halfW - 0.08],
            [-halfW + 0.08, halfW - 0.08],
          ].map(([cx, cz], ci) => (
            <mesh key={ci} position={[cx, shaftH * 0.5, cz]}>
              <boxGeometry args={[0.09, shaftH, 0.09]} />
              <meshStandardMaterial color="#475569" roughness={0.45} metalness={0.62} />
            </mesh>
          ))}

          {/* Chevron V-terbalik pada keempat sisi */}
          {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((ry, fi) => (
            <group key={fi} rotation={[0, ry, 0]}>
              {Array.from({ length: tierCount }).map((_, ti) => {
                const y0 = ti * tierH;
                const y1 = (ti + 1) * tierH;
                const zFace = halfW - 0.09;
                const xEdge = halfW - 0.09;
                return (
                  <group key={ti}>
                    {/* Kaki kiri huruf V terbalik */}
                    <BeamBetween
                      a={[-xEdge, y0, zFace]}
                      b={[0, y1, zFace]}
                      thickness={xrayT > 0.05 || mode === 'closing' ? 0.11 : 0.07}
                      depth={0.09}
                      color={chevronColor}
                      emissive={chevronEmissive}
                      emissiveIntensity={chevronEmInt}
                    />
                    {/* Kaki kanan huruf V terbalik */}
                    <BeamBetween
                      a={[xEdge, y0, zFace]}
                      b={[0, y1, zFace]}
                      thickness={xrayT > 0.05 || mode === 'closing' ? 0.11 : 0.07}
                      depth={0.09}
                      color={chevronColor}
                      emissive={chevronEmissive}
                      emissiveIntensity={chevronEmInt}
                    />
                    {/* Balok pengikat horizontal tiap tingkat chevron */}
                    <BeamBetween
                      a={[-xEdge, y1, zFace]}
                      b={[xEdge, y1, zFace]}
                      thickness={0.06}
                      depth={0.07}
                      color={chevronColor}
                      emissive={chevronEmissive}
                      emissiveIntensity={chevronEmInt * 0.6}
                    />
                  </group>
                );
              })}
            </group>
          ))}
        </group>

        {/* Fasad luar aluminium-kaca pita horizontal (berubah semi-transparan di Scene 2) */}
        <mesh position={[0, stiltTopY + shaftH * 0.5, 0]} castShadow={xrayT < 0.35} receiveShadow>
          <boxGeometry args={[W, shaftH, W]} />
          <meshStandardMaterial
            map={facadeTex}
            color={V59_COLORS.towerAlum}
            transparent={facadeOpacity < 0.99}
            opacity={facadeOpacity}
            depthWrite={facadeOpacity > 0.65}
            roughness={0.34}
            metalness={0.28}
          />
        </mesh>

        {/* Atap miring 45° ikonik Citicorp Center */}
        <group position={[0, shaftTopY, 0]} rotation={[0, -Math.PI * 0.15, 0]}>
          <mesh geometry={crownGeo} castShadow={xrayT < 0.35} receiveShadow>
            <meshStandardMaterial
              map={crownTex}
              color={V59_COLORS.towerCrown}
              transparent={facadeOpacity < 0.99}
              opacity={Math.max(0.45, facadeOpacity)}
              roughness={0.32}
              metalness={0.38}
            />
          </mesh>
        </group>

        {/* Cincin peringatan bahaya di dasar saat angin 45° overload */}
        {mode === 'windsim' && overloadT > 0.05 && (
          <mesh position={[0, PAD_TOP_Y + 0.065, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[2.05, 2.38, 36]} />
            <meshStandardMaterial
              color="#EF4444"
              emissive="#DC2626"
              emissiveIntensity={0.85 * chevronPulse}
              transparent
              opacity={overloadT * 0.78}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}
      </group>

      {/* ==================== PANAH ANGIN SCENE 2 (90° -> 45°) ==================== */}
      {mode === 'windsim' && wind90In > 0.02 && (
        <group rotation={[0, windAngle, 0]}>
          {[2.9, 4.15, 5.4, 6.65].map((wy, wi) => {
            const travel = ((frame * 0.12 + wi * 0.38) % 1.4) - 0.5;
            return (
              <group key={wi} position={[-3.35 + travel, wy, (wi % 2 === 0 ? -0.42 : 0.42)]}>
                <WindArrow3D len={1.45} color={windColor} opacity={wind90In * 0.95} />
              </group>
            );
          })}
          {/* Garis penunjuk sudut angin di alas plinth */}
          <mesh position={[-2.9, PAD_TOP_Y + 0.075, 0]} rotation={[0, 0, 0]}>
            <boxGeometry args={[2.0, 0.05, 0.12]} />
            <meshStandardMaterial color={windColor} emissive={windColor} emissiveIntensity={0.7} />
          </mesh>
        </group>
      )}

      {/* ==================== EMBUSAN ANGIN BADAI SCENE 4 (CLOSING) ==================== */}
      {mode === 'closing' &&
        [1.8, 3.1, 4.4, 5.7, 7.0].map((sy, si) => {
          const xLoop = (((frame * 0.22 + si * 2.1) % 11) - 5.5);
          return (
            <group key={si} position={[xLoop, sy, (si % 2 === 0 ? -1.9 : 1.95)]} rotation={[0, 0.22, 0]}>
              <WindArrow3D len={1.25} color="#38BDF8" opacity={0.62} />
            </group>
          );
        })}
    </group>
  );
};

/* ---------------- Zoom Close-Up Sambungan Baut vs Penguatan Pelat Las (Scene 3) ---------------- */
export const ChevronJointCloseUp: React.FC<{
  frame: number;
  nightMix: number;
}> = ({ frame, nightMix }) => {
  const steelTex = getSteelGrainTexture();

  // Fase 1: Baut bergetar merah rawan lepas
  const boltShakeT = easeCubic(frame, V59_CUES.S3_BOLT_SHAKE_START, V59_CUES.S3_BOLT_SHAKE_START + 20);
  const boltBeforeWeld = 1 - easeCubic(frame, V59_CUES.S3_GUSSET_SLIDE_START, V59_CUES.S3_GUSSET_SLIDE_END);
  const shakeAmt = boltShakeT * boltBeforeWeld * 0.032;
  const shakeX = Math.sin(frame * 1.9) * shakeAmt;
  const shakeY = Math.cos(frame * 2.3) * shakeAmt;

  // Fase 2: Pelat baja penguat (gusset plate) meluncur masuk menutup baut
  const gussetSlide = easeCubic(frame, V59_CUES.S3_GUSSET_SLIDE_START, V59_CUES.S3_GUSSET_SLIDE_END);
  const gussetZ = lerp(2.15, 0.21, gussetSlide);

  // Fase 3: Kilau las keemasan menyusuri keempat tepi pelat baja
  const isWelding = frame >= V59_CUES.S3_WELD_START && frame <= V59_CUES.S3_WELD_END;
  const weldProgress = clamp01(
    (frame - V59_CUES.S3_WELD_START) / Math.max(1, V59_CUES.S3_WELD_END - V59_CUES.S3_WELD_START)
  );
  const greenT = easeCubic(frame, V59_CUES.S3_REINFORCED_GREEN, V59_CUES.S3_REINFORCED_GREEN + 22);

  // Posisi ujung las berjalan mengelilingi tepi pelat 1.96 x 1.24
  const hw = 0.98;
  const hh = 0.62;
  let arcPos: Vec3 = [-hw, hh, 0.34];
  if (weldProgress < 0.25) {
    arcPos = [lerp(-hw, hw, weldProgress / 0.25), hh, 0.34];
  } else if (weldProgress < 0.5) {
    arcPos = [hw, lerp(hh, -hh, (weldProgress - 0.25) / 0.25), 0.34];
  } else if (weldProgress < 0.75) {
    arcPos = [lerp(hw, -hw, (weldProgress - 0.5) / 0.25), -hh, 0.34];
  } else {
    arcPos = [-hw, lerp(-hh, hh, (weldProgress - 0.75) / 0.25), 0.34];
  }

  // Warna struktur utama: merah bahaya -> biru baja malam -> solid hijau REINFORCED WELD
  const beamColor =
    greenT > 0.05
      ? new THREE.Color('#475569').lerp(new THREE.Color('#10B981'), greenT)
      : boltShakeT > 0.05 && gussetSlide < 0.5
        ? new THREE.Color('#64748B').lerp(new THREE.Color('#B91C1C'), boltShakeT * 0.48)
        : '#475569';

  const boltPositions: Array<[number, number]> = [
    [-0.56, 0.22],
    [-0.22, 0.22],
    [0.22, 0.22],
    [0.56, 0.22],
    [-0.56, -0.22],
    [-0.22, -0.22],
    [0.22, -0.22],
    [0.56, -0.22],
  ];

  // Partikel percikan las keemasan
  const sparkSeeds = useMemo(
    () =>
      Array.from({ length: 14 }).map((_, i) => ({
        angle: (i / 14) * Math.PI * 2,
        speed: 0.25 + (i % 4) * 0.16,
      })),
    []
  );

  // Badai garis angin malam di akhir Scene 3
  const showStorm = frame >= V59_CUES.S3_STORM_START;

  return (
    <group>
      <StudioPlinth width={7.2} depth={4.2} nightMix={nightMix} />

      {/* Pedestal baja pengujian struktural di atas plinth */}
      <mesh position={[0, PAD_TOP_Y + 0.14, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 0.28, 1.3]} />
        <meshStandardMaterial color={nightMix > 0.3 ? '#1E293B' : '#94A3B8'} roughness={0.62} metalness={0.35} />
      </mesh>

      {/* ==================== RAKITAN SAMBUNGAN CHEVRON ==================== */}
      <group position={[shakeX, 2.2 + shakeY, 0]}>
        {/* Kolom vertikal utama tempat rangka bertemu */}
        <mesh position={[0, 0, -0.18]} castShadow receiveShadow>
          <boxGeometry args={[0.88, 3.35, 0.46]} />
          <meshStandardMaterial map={steelTex} color={beamColor} roughness={0.42} metalness={0.62} />
        </mesh>

        {/* Dua rangka diagonal chevron berbentuk huruf V terbalik */}
        <BeamBetween
          a={[-2.15, -1.55, 0.04]}
          b={[0, 0.36, 0.04]}
          thickness={0.46}
          depth={0.28}
          color="#64748B"
          emissive={greenT > 0.05 ? '#10B981' : boltShakeT > 0.05 && gussetSlide < 0.5 ? '#EF4444' : '#000000'}
          emissiveIntensity={greenT > 0.05 ? greenT * 0.42 : boltShakeT * boltBeforeWeld * 0.35}
          castShadow
        />
        <BeamBetween
          a={[2.15, -1.55, 0.04]}
          b={[0, 0.36, 0.04]}
          thickness={0.46}
          depth={0.28}
          color="#64748B"
          emissive={greenT > 0.05 ? '#10B981' : boltShakeT > 0.05 && gussetSlide < 0.5 ? '#EF4444' : '#000000'}
          emissiveIntensity={greenT > 0.05 ? greenT * 0.42 : boltShakeT * boltBeforeWeld * 0.35}
          castShadow
        />

        {/* Pelat sambungan lama tipis (tempat baut rawan dipasang) */}
        <mesh position={[0, 0, 0.14]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 0.92, 0.14]} />
          <meshStandardMaterial
            map={steelTex}
            color="#475569"
            emissive="#DC2626"
            emissiveIntensity={boltShakeT * boltBeforeWeld * 0.55}
            roughness={0.46}
            metalness={0.6}
          />
        </mesh>

        {/* 8 BAUT HEX BESAR — bergetar & menyala merah sebelum ditutup pelat las */}
        {boltPositions.map(([bx, by], bi) => {
          const bJitter = boltBeforeWeld * boltShakeT * 0.025 * Math.sin(frame * 2.4 + bi);
          const isDanger = boltShakeT > 0.05 && gussetSlide < 0.72;
          return (
            <group key={bi} position={[bx + bJitter, by, 0.24]} rotation={[Math.PI / 2, 0, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.095, 0.095, 0.12, 6]} />
                <meshStandardMaterial
                  color={isDanger ? '#EF4444' : V59_COLORS.steelBolt}
                  emissive={isDanger ? '#EF4444' : '#000000'}
                  emissiveIntensity={isDanger ? 0.8 + Math.sin(frame * 0.5 + bi) * 0.35 : 0}
                  metalness={0.78}
                  roughness={0.28}
                />
              </mesh>
              {/* Cincin getar peringatan di sekeliling baut */}
              {isDanger && (
                <mesh position={[0, 0.06, 0]}>
                  <torusGeometry args={[0.14 + Math.sin(frame * 0.4 + bi) * 0.02, 0.015, 6, 18]} />
                  <meshStandardMaterial
                    color="#FCA5A5"
                    emissive="#EF4444"
                    emissiveIntensity={1.2}
                    transparent
                    opacity={0.75 * boltShakeT}
                  />
                </mesh>
              )}
            </group>
          );
        })}

        {/* PELAT BAJA PENGUAT RAKSASA (GUSSET PLATE) MELUNCUR MENUTUP BAUT */}
        {gussetSlide > 0.01 && (
          <group position={[0, 0, gussetZ]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[1.98, 1.26, 0.18]} />
              <meshStandardMaterial
                map={steelTex}
                color={greenT > 0.05 ? '#10B981' : '#334155'}
                emissive={greenT > 0.05 ? '#10B981' : '#38BDF8'}
                emissiveIntensity={greenT > 0.05 ? 0.48 * greenT : 0.12}
                roughness={0.34}
                metalness={0.72}
              />
            </mesh>
            {/* Rib pengaku diagonal tipis di atas pelat baja */}
            <mesh position={[0, 0, 0.11]}>
              <boxGeometry args={[1.72, 0.08, 0.06]} />
              <meshStandardMaterial color={greenT > 0.05 ? '#A7F3D0' : '#94A3B8'} metalness={0.78} roughness={0.3} />
            </mesh>

            {/* Garis las keemasan permanen sepanjang tepi pelat (tumbuh sesuai progress) */}
            {weldProgress > 0.01 && (
              <>
                {/* Atas */}
                <mesh position={[-hw + hw * clamp01(weldProgress / 0.25), hh, 0.1]}>
                  <boxGeometry args={[1.96 * clamp01(weldProgress / 0.25), 0.085, 0.085]} />
                  <meshStandardMaterial
                    color={greenT > 0.5 ? '#A7F3D0' : '#FACC15'}
                    emissive={greenT > 0.5 ? '#10B981' : '#F59E0B'}
                    emissiveIntensity={greenT > 0.5 ? 0.9 : 1.6}
                  />
                </mesh>
                {/* Kanan */}
                {weldProgress > 0.25 && (
                  <mesh position={[hw, hh - hh * clamp01((weldProgress - 0.25) / 0.25), 0.1]}>
                    <boxGeometry args={[0.085, 1.24 * clamp01((weldProgress - 0.25) / 0.25), 0.085]} />
                    <meshStandardMaterial
                      color={greenT > 0.5 ? '#A7F3D0' : '#FACC15'}
                      emissive={greenT > 0.5 ? '#10B981' : '#F59E0B'}
                      emissiveIntensity={greenT > 0.5 ? 0.9 : 1.6}
                    />
                  </mesh>
                )}
                {/* Bawah */}
                {weldProgress > 0.5 && (
                  <mesh position={[hw - hw * clamp01((weldProgress - 0.5) / 0.25), -hh, 0.1]}>
                    <boxGeometry args={[1.96 * clamp01((weldProgress - 0.5) / 0.25), 0.085, 0.085]} />
                    <meshStandardMaterial
                      color={greenT > 0.5 ? '#A7F3D0' : '#FACC15'}
                      emissive={greenT > 0.5 ? '#10B981' : '#F59E0B'}
                      emissiveIntensity={greenT > 0.5 ? 0.9 : 1.6}
                    />
                  </mesh>
                )}
                {/* Kiri */}
                {weldProgress > 0.75 && (
                  <mesh position={[-hw, -hh + hh * clamp01((weldProgress - 0.75) / 0.25), 0.1]}>
                    <boxGeometry args={[0.085, 1.24 * clamp01((weldProgress - 0.75) / 0.25), 0.085]} />
                    <meshStandardMaterial
                      color={greenT > 0.5 ? '#A7F3D0' : '#FACC15'}
                      emissive={greenT > 0.5 ? '#10B981' : '#F59E0B'}
                      emissiveIntensity={greenT > 0.5 ? 0.9 : 1.6}
                    />
                  </mesh>
                )}
              </>
            )}
          </group>
        )}

        {/* Kilau titik las aktif + percikan api keemasan */}
        {isWelding && (
          <group position={arcPos}>
            <pointLight color="#FDE047" intensity={4.8 + Math.sin(frame * 3.1) * 1.6} distance={4.5} decay={2} />
            <mesh>
              <sphereGeometry args={[0.14 + Math.sin(frame * 4.2) * 0.03, 10, 10]} />
              <meshStandardMaterial color="#FFFFFF" emissive="#FACC15" emissiveIntensity={3.2} />
            </mesh>
            {sparkSeeds.map((sp, si) => {
              const p = ((frame * 0.24 + si * 0.27) % 1);
              const sx = Math.cos(sp.angle) * p * sp.speed * 1.5;
              const sy = Math.sin(sp.angle) * p * sp.speed * 1.5 - p * p * 0.3;
              return (
                <mesh key={si} position={[sx, sy, 0.05]} scale={1 - p * 0.7}>
                  <sphereGeometry args={[0.04, 6, 6]} />
                  <meshStandardMaterial
                    color="#FEF08A"
                    emissive="#F59E0B"
                    emissiveIntensity={2.8}
                    transparent
                    opacity={1 - p}
                  />
                </mesh>
              );
            })}
          </group>
        )}
      </group>

      {/* Embusan garis angin badai di belakang sambungan saat narasi badai */}
      {showStorm &&
        [1.1, 2.2, 3.3].map((wy, wi) => {
          const xMove = ((frame * 0.34 + wi * 1.7) % 8.4) - 4.2;
          return (
            <group key={wi} position={[xMove, wy, -1.25]}>
              <WindArrow3D len={1.4} color="#38BDF8" opacity={0.72} />
            </group>
          );
        })}
    </group>
  );
};
