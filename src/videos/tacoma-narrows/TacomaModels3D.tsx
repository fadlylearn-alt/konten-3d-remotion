import React, { useMemo } from 'react';
import { Easing, interpolate } from 'remotion';
import * as THREE from 'three';
import {
  getCrossSectionConcreteTexture,
  getPlinthTopTexture,
  getRoadDeckTexture,
  getSteelPlateTexture,
  getStudioFloorTexture,
  getWaterTexture,
  V58_COLORS,
} from './textures';
import { V58_CUES, V58_SCENES } from './timeline';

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
const PLINTH_TOP_Y = 0.36;
const PAD_TOP_Y = 0.39;

/* ---------------- Helper Geometri Silinder Antar Dua Titik ---------------- */
const UP_VEC = new THREE.Vector3(0, 1, 0);

const CylinderBetween: React.FC<{
  a: Vec3;
  b: Vec3;
  radius: number;
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
  radialSegments?: number;
  roughness?: number;
  metalness?: number;
  castShadow?: boolean;
}> = ({
  a,
  b,
  radius,
  color,
  emissive,
  emissiveIntensity = 0,
  radialSegments = 6,
  roughness = 0.48,
  metalness = 0.55,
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
      <cylinderGeometry args={[radius, radius, len, radialSegments]} />
      <meshStandardMaterial
        color={color}
        roughness={roughness}
        metalness={metalness}
        emissive={emissive ?? '#000000'}
        emissiveIntensity={emissiveIntensity}
      />
    </mesh>
  );
};

/* ---------------- Lantai & Plinth Studio Bersih ---------------- */
export const StudioFloor: React.FC = () => {
  const floorTex = getStudioFloorTexture();
  return (
    <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[96, 96]} />
      <meshStandardMaterial map={floorTex} roughness={0.94} metalness={0.02} />
    </mesh>
  );
};

const StudioPlinth: React.FC<{ width: number; depth: number }> = ({ width, depth }) => {
  const topTex = getPlinthTopTexture();
  const bodyH = PLINTH_TOP_Y - PLINTH_BASE_Y;
  return (
    <group>
      {/* Lis bawah gelap */}
      <mesh position={[0, PLINTH_BASE_Y + 0.035, 0]} receiveShadow>
        <boxGeometry args={[width + 0.24, 0.07, depth + 0.24]} />
        <meshStandardMaterial color={V58_COLORS.plinthDark} roughness={0.82} metalness={0.08} />
      </mesh>
      {/* Badan plinth terang */}
      <mesh position={[0, PLINTH_BASE_Y + bodyH * 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, bodyH, depth]} />
        <meshStandardMaterial color={V58_COLORS.plinth} roughness={0.78} metalness={0.05} />
      </mesh>
      {/* Top pad arsitektur terang */}
      <mesh position={[0, PLINTH_TOP_Y + 0.015, 0]} receiveShadow>
        <boxGeometry args={[width - 0.14, 0.03, depth - 0.14]} />
        <meshStandardMaterial map={topTex} roughness={0.62} metalness={0.04} />
      </mesh>
    </group>
  );
};

/* ---------------- Menara Jembatan Gantung Art-Deco ---------------- */
const SuspensionTower: React.FC<{
  x: number;
  modern?: boolean;
  swayZ?: number;
}> = ({ x, modern = false, swayZ = 0 }) => {
  const towerColor = modern ? V58_COLORS.modernTower : V58_COLORS.steelTower;
  const trimColor = modern ? V58_COLORS.modernSteelTrim : V58_COLORS.steelTowerDark;
  const legZ = 0.56;
  const baseY = 0.78;
  const topY = 3.92;
  const h = topY - baseY;

  return (
    <group position={[x, 0, 0]}>
      {/* Caisson / Pondasi beton di dalam air */}
      <mesh position={[0, 0.585, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.72, 0.39, 1.88]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.88} metalness={0.06} />
      </mesh>
      {/* Collar atas caisson */}
      <mesh position={[0, 0.795, 0]} receiveShadow>
        <boxGeometry args={[0.58, 0.05, 1.66]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.8} />
      </mesh>

      {/* Bagian atas menara (dapat sedikit melentur saat torsi puncak) */}
      <group position={[0, baseY, 0]} rotation={[swayZ, 0, 0]}>
        {[-legZ, legZ].map((lz, idx) => (
          <group key={idx} position={[0, 0, lz]}>
            {/* Kaki baja utama */}
            <mesh position={[0, h * 0.5, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.24, h, 0.22]} />
              <meshStandardMaterial color={towerColor} roughness={modern ? 0.38 : 0.52} metalness={0.62} />
            </mesh>
            {/* Flens tipis bawah-atas */}
            <mesh position={[0, h * 0.26, 0]} castShadow>
              <boxGeometry args={[0.29, h * 0.52, 0.26]} />
              <meshStandardMaterial color={towerColor} roughness={modern ? 0.38 : 0.52} metalness={0.62} />
            </mesh>
            {/* Sadle cap kabel utama */}
            <mesh position={[0, h + 0.08, 0]} castShadow>
              <boxGeometry args={[0.28, 0.16, 0.28]} />
              <meshStandardMaterial color={trimColor} roughness={0.42} metalness={0.72} />
            </mesh>
          </group>
        ))}

        {/* Portal cross-bracing struts (khas Tacoma Narrows 1940) */}
        {[0.58, 1.38, 2.18, 2.94].map((sy, si) => (
          <mesh key={si} position={[0, sy, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.18, si === 3 ? 0.22 : 0.14, legZ * 2]} />
            <meshStandardMaterial color={trimColor} roughness={0.46} metalness={0.65} />
          </mesh>
        ))}
        {/* Pengaku X diagonal bawah (modern) */}
        {modern && (
          <>
            <CylinderBetween a={[0, 1.45, -legZ]} b={[0, 2.12, legZ]} radius={0.04} color={trimColor} />
            <CylinderBetween a={[0, 2.12, -legZ]} b={[0, 1.45, legZ]} radius={0.04} color={trimColor} />
          </>
        )}
      </group>
    </group>
  );
};

/* ---------------- Abutment & Tebing Pesisir ---------------- */
const CoastalAbutment: React.FC<{ side: -1 | 1; modern?: boolean }> = ({ side, modern = false }) => {
  const xBase = side * 4.92;
  return (
    <group position={[xBase, 0, 0]}>
      {/* Tebing batu miring */}
      <mesh position={[side * 0.1, 0.94, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.45, 1.1, 4.28]} />
        <meshStandardMaterial color={V58_COLORS.coastRock} roughness={0.92} />
      </mesh>
      {/* Rumput hijau atas tebing */}
      <mesh position={[side * 0.12, 1.52, 0]} receiveShadow>
        <boxGeometry args={[1.42, 0.08, 4.24]} />
        <meshStandardMaterial color={V58_COLORS.coastTop} roughness={0.86} />
      </mesh>
      {/* Blok angkur beton kabel utama */}
      <mesh position={[-side * 0.34, 1.62, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.58, 0.42, 1.52]} />
        <meshStandardMaterial color={modern ? '#E2E8F0' : '#94A3B8'} roughness={0.78} />
      </mesh>
      {/* Jalan penghubung abutment */}
      <mesh position={[side * 0.1, 1.64, 0]} receiveShadow>
        <boxGeometry args={[1.38, 0.1, 0.96]} />
        <meshStandardMaterial color={V58_COLORS.deckAsphalt} roughness={0.86} />
      </mesh>
    </group>
  );
};

/* ---------------- Panah / Pita Aliran Angin Ringkas ---------------- */
const WindArrowRibbon: React.FC<{
  y: number;
  x: number;
  z: number;
  len?: number;
  color: string;
  opacity?: number;
}> = ({ y, x, z, len = 1.2, color, opacity = 0.88 }) => (
  <group position={[x, y, z]} rotation={[0, 0, -Math.PI / 2]}>
    {/* Batang angin (mengarah ke +X) */}
    <mesh>
      <cylinderGeometry args={[0.028, 0.028, len, 8]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.4}
        transparent
        opacity={opacity}
        roughness={0.3}
      />
    </mesh>
    {/* Ujung panah mengarah ke +X */}
    <mesh position={[0, len * 0.5 + 0.09, 0]}>
      <coneGeometry args={[0.075, 0.2, 8]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.5}
        transparent
        opacity={opacity}
        roughness={0.3}
      />
    </mesh>
  </group>
);

/* ---------------- Diorama Jembatan Gantung (Scene 1, 3, 5) ---------------- */
export const TacomaBridgeDiorama: React.FC<{
  frame: number;
  mode: 'hook' | 'collapse' | 'modern';
}> = ({ frame, mode }) => {
  const waterTex = useMemo(() => {
    const t = getWaterTexture().clone();
    t.needsUpdate = true;
    return t;
  }, []);
  const plateTex = getSteelPlateTexture();
  const roadTex = getRoadDeckTexture();

  // Animasi halus riak air
  waterTex.offset.x = (frame * 0.004) % 1;
  waterTex.offset.y = Math.sin(frame * 0.025) * 0.04;

  const isModern = mode === 'modern';
  const mainSpanX = 2.65; // menara di x = ±2.65
  const anchorX = 4.65;
  const cableZ = 0.56;
  const towerTopY = 3.92;
  const midSagY = 1.94;
  const deckBaseY = 1.62;
  const waterSurfaceY = 0.57;

  // Hitung amplitudo gelombang & torsi per mode
  let waveAmp = 0;
  let twistAmp = 0;
  let phase = 0;
  if (mode === 'hook') {
    const wIn = easeCubic(frame, V58_CUES.S1_WAVE_START, V58_CUES.S1_WAVE_START + 50);
    const tIn = easeCubic(frame, V58_CUES.S1_TWIST_START, V58_CUES.S1_TWIST_START + 75);
    waveAmp = 0.24 * wIn * (1 - tIn * 0.45);
    twistAmp = 0.44 * tIn;
    phase = (frame - V58_CUES.S1_WAVE_START) * 0.145;
  } else if (mode === 'collapse') {
    const pump = easeCubic(frame, V58_CUES.S3_PUMP_START, V58_CUES.S3_DROP_START);
    waveAmp = lerp(0.18, 0.28, pump);
    twistAmp = lerp(0.42, 0.78, pump);
    phase = (frame - V58_CUES.S3_PUMP_START) * 0.21;
  }

  // Kurva parabola kabel utama bentang tengah
  const mainCableY = (x: number) => {
    const u = Math.min(1, Math.abs(x) / mainSpanX);
    return midSagY + (towerTopY - midSagY) * u * u;
  };
  const sideCableY = (x: number) => {
    const u = clamp01((Math.abs(x) - mainSpanX) / (anchorX - mainSpanX));
    return lerp(towerTopY, 1.82, Math.pow(u, 0.88));
  };

  // Segmen dek tengah yang dapat melengkung & melintir halus
  const SEG_COUNT = 22;
  const segLen = (mainSpanX * 2) / SEG_COUNT;

  const segments = useMemo(() => {
    const arr: Array<{
      idx: number;
      x: number;
      y: number;
      twist: number;
      isDetached: boolean;
      dropY: number;
      dropPitch: number;
      dropRoll: number;
      cableSnapT: number;
      cableRedT: number;
    }> = [];
    for (let i = 0; i < SEG_COUNT; i++) {
      const x = -mainSpanX + (i + 0.5) * segLen;
      const xNorm = x / mainSpanX; // -1 .. +1
      const env = Math.cos(xNorm * Math.PI * 0.5); // 0 at towers, 1 at center

      // Mode gelombang vertikal & puntiran torsi
      const yWave = Math.sin(xNorm * Math.PI * 2 + phase * 0.8) * waveAmp * env;
      // Mode torsi khas Tacoma Narrows (node di tengah / anti-simetris kiri-kanan)
      const twistShape = Math.sin(xNorm * Math.PI);
      const twist =
        mode === 'collapse'
          ? (Math.sin(phase) * twistShape + Math.sin(phase * 1.12) * 0.35 * env) * twistAmp
          : Math.sin(phase) * twistShape * twistAmp;

      // Status putus kabel & jatuh dek pada klimaks Scene 3
      const distCenter = Math.abs(i - (SEG_COUNT - 1) * 0.5);
      const isCenterGroup = mode === 'collapse' && distCenter <= 2.6;
      const isSnapCandidate = mode === 'collapse' && distCenter <= 4.6;

      let cableRedT = 0;
      let cableSnapT = 0;
      if (isSnapCandidate) {
        cableRedT = easeCubic(
          frame,
          V58_CUES.S3_CABLE_RED_START + distCenter * 3,
          V58_CUES.S3_CABLE_RED_START + distCenter * 3 + 16
        );
        const snapStart = V58_CUES.S3_SNAP_START + distCenter * 4.5;
        if (frame >= snapStart) {
          cableSnapT = clamp01((frame - snapStart) / 14);
        }
      }

      let isDetached = false;
      let dropY = 0;
      let dropPitch = 0;
      let dropRoll = 0;
      if (isCenterGroup && frame >= V58_CUES.S3_DROP_START) {
        isDetached = true;
        const dropProgress = clamp01((frame - V58_CUES.S3_DROP_START) / (V58_CUES.S3_SPLASH_FRAME - V58_CUES.S3_DROP_START));
        const gravity = dropProgress * dropProgress;
        dropY = -gravity * (deckBaseY - waterSurfaceY + 0.12);
        dropPitch = (x < 0 ? -1 : 1) * gravity * 0.28 + Math.sin(dropProgress * 4) * 0.08;
        dropRoll = gravity * 0.72;
      }

      arr.push({
        idx: i,
        x,
        y: deckBaseY + yWave + dropY,
        twist: twist + dropRoll,
        isDetached,
        dropY,
        dropPitch,
        dropRoll,
        cableSnapT,
        cableRedT,
      });
    }
    return arr;
  }, [frame, mode, phase, waveAmp, twistAmp]);

  // Titik poligon kabel utama untuk segmen silinder
  const cablePts = useMemo(() => {
    const pts: number[] = [];
    const nMain = 20;
    for (let i = 0; i <= nMain; i++) {
      pts.push(-mainSpanX + (i / nMain) * (mainSpanX * 2));
    }
    return pts;
  }, []);

  const sidePts = useMemo(() => {
    const arr: number[] = [];
    const nSide = 6;
    for (let i = 0; i <= nSide; i++) {
      arr.push(mainSpanX + (i / nSide) * (anchorX - mainSpanX));
    }
    return arr;
  }, []);

  // Partikel percikan air saat dek tengah menghantam laut (Scene 3)
  const splashProgress =
    mode === 'collapse' && frame >= V58_CUES.S3_SPLASH_FRAME
      ? clamp01((frame - V58_CUES.S3_SPLASH_FRAME) / 26)
      : 0;

  const splashDrops = useMemo(() => {
    const list: Array<{ angle: number; speed: number; h: number }> = [];
    for (let i = 0; i < 18; i++) {
      const angle = (i / 18) * Math.PI * 2 + (i % 2) * 0.14;
      list.push({
        angle,
        speed: 0.75 + (i % 5) * 0.22,
        h: 0.55 + (i % 4) * 0.28,
      });
    }
    return list;
  }, []);

  // Arah angin visual (Scene 1 ringan biru, Scene 3 kencang merah, Scene 5 tenang hijau)
  const showHookWind = mode === 'hook' && frame >= V58_CUES.S1_WIND_STREAM_START;
  const showCollapseWind = mode === 'collapse';
  const showModernWind = mode === 'modern';

  const towerSway = mode === 'collapse' ? Math.sin(phase) * 0.024 : mode === 'hook' ? Math.sin(phase) * 0.008 : 0;

  return (
    <group>
      <StudioPlinth width={11.4} depth={4.6} />

      {/* Dasar laut gelap (mencegah celah visual) */}
      <mesh position={[0, PAD_TOP_Y + 0.04, 0]} receiveShadow>
        <boxGeometry args={[9.4, 0.08, 4.24]} />
        <meshStandardMaterial color={V58_COLORS.waterDeep} roughness={0.6} />
      </mesh>
      {/* Permukaan air laut Puget Sound */}
      <mesh position={[0, waterSurfaceY - 0.04, 0]} receiveShadow>
        <boxGeometry args={[9.36, 0.08, 4.22]} />
        <meshStandardMaterial
          map={waterTex}
          color={V58_COLORS.waterSurface}
          roughness={0.22}
          metalness={0.14}
        />
      </mesh>

      {/* Tebing pesisir & abutment */}
      <CoastalAbutment side={-1} modern={isModern} />
      <CoastalAbutment side={1} modern={isModern} />

      {/* Dua menara baja */}
      <SuspensionTower x={-mainSpanX} modern={isModern} swayZ={towerSway} />
      <SuspensionTower x={mainSpanX} modern={isModern} swayZ={-towerSway} />

      {/* Bentang samping kiri & kanan (menempel kokoh ke abutment) */}
      {[-1, 1].map((side) => {
        const len = anchorX - mainSpanX;
        const cx = side * (mainSpanX + len * 0.5);
        return (
          <group key={side} position={[cx, deckBaseY, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[len, 0.14, 0.96]} />
              <meshStandardMaterial
                color={isModern ? V58_COLORS.modernDeck : V58_COLORS.deckAsphalt}
                roughness={0.78}
              />
            </mesh>
            {[-0.49, 0.49].map((gz, gi) => (
              <mesh key={gi} position={[0, isModern ? -0.02 : 0.02, gz]} castShadow>
                <boxGeometry args={[len, isModern ? 0.12 : 0.24, 0.07]} />
                <meshStandardMaterial
                  color={isModern ? V58_COLORS.modernSteel : V58_COLORS.steelGirder}
                  roughness={0.48}
                  metalness={0.62}
                />
              </mesh>
            ))}
          </group>
        );
      })}

      {/* Kabel utama catenary (depan & belakang) */}
      {[-cableZ, cableZ].map((cz, ci) => (
        <group key={ci}>
          {/* Bentang tengah */}
          {cablePts.slice(0, -1).map((x0, pi) => {
            const x1 = cablePts[pi + 1];
            const y0 = mainCableY(x0);
            const y1 = mainCableY(x1);
            return (
              <CylinderBetween
                key={`mc-${pi}`}
                a={[x0, y0, cz]}
                b={[x1, y1, cz]}
                radius={isModern ? 0.044 : 0.038}
                color={isModern ? '#475569' : V58_COLORS.steelCable}
                metalness={0.7}
                roughness={0.35}
                radialSegments={6}
              />
            );
          })}
          {/* Bentang samping */}
          {[-1, 1].map((side) =>
            sidePts.slice(0, -1).map((absX0, pi) => {
              const absX1 = sidePts[pi + 1];
              return (
                <CylinderBetween
                  key={`sc-${side}-${pi}`}
                  a={[side * absX0, sideCableY(absX0), cz]}
                  b={[side * absX1, sideCableY(absX1), cz]}
                  radius={isModern ? 0.04 : 0.034}
                  color={isModern ? '#475569' : V58_COLORS.steelCable}
                  metalness={0.7}
                  roughness={0.35}
                  radialSegments={6}
                />
              );
            })
          )}
        </group>
      ))}

      {/* Segmen dek bentang tengah + kabel penggantung vertikal */}
      {segments.map((seg) => {
        const halfW = 0.49;
        const dyEdge = Math.sin(seg.twist) * halfW;
        const dzEdge = Math.cos(seg.twist) * halfW;

        return (
          <group key={seg.idx}>
            {/* Dek segmen */}
            <group
              position={[seg.x, seg.y, 0]}
              rotation={[seg.twist, 0, seg.dropPitch]}
            >
              {/* Pelat jalan raya */}
              <mesh castShadow receiveShadow>
                <boxGeometry args={[segLen + 0.015, isModern ? 0.1 : 0.13, 0.94]} />
                <meshStandardMaterial
                  map={roadTex}
                  color={isModern ? '#64748B' : V58_COLORS.deckAsphalt}
                  roughness={0.82}
                />
              </mesh>
              {isModern ? (
                /* Dek Modern Aerodinamis Berbentuk Boks Heksagonal Miring */
                <>
                  <mesh position={[0, -0.075, 0]} castShadow>
                    <boxGeometry args={[segLen + 0.015, 0.09, 0.72]} />
                    <meshStandardMaterial color={V58_COLORS.modernSteel} roughness={0.38} metalness={0.6} />
                  </mesh>
                  {[-0.46, 0.46].map((fz, fi) => (
                    <mesh key={fi} position={[0, -0.02, fz]} rotation={[fz < 0 ? 0.55 : -0.55, 0, 0]} castShadow>
                      <boxGeometry args={[segLen + 0.015, 0.06, 0.24]} />
                      <meshStandardMaterial color={V58_COLORS.modernSteel} roughness={0.35} metalness={0.65} />
                    </mesh>
                  ))}
                  {/* Rangka truss kecil terbuka di sisi bawah */}
                  <mesh position={[0, 0.09, 0.47]}>
                    <boxGeometry args={[segLen + 0.01, 0.025, 0.025]} />
                    <meshStandardMaterial color={V58_COLORS.modernSteelTrim} metalness={0.7} />
                  </mesh>
                  <mesh position={[0, 0.09, -0.47]}>
                    <boxGeometry args={[segLen + 0.01, 0.025, 0.025]} />
                    <meshStandardMaterial color={V58_COLORS.modernSteelTrim} metalness={0.7} />
                  </mesh>
                </>
              ) : (
                /* Dek Tacoma 1940: Dinding pelat baja pejal tertutup (H-profile!) */
                [-0.49, 0.49].map((gz, gi) => (
                  <mesh key={gi} position={[0, 0.02, gz]} castShadow receiveShadow>
                    <boxGeometry args={[segLen + 0.015, 0.28, 0.075]} />
                    <meshStandardMaterial
                      map={plateTex}
                      color={V58_COLORS.steelGirder}
                      roughness={0.5}
                      metalness={0.68}
                    />
                  </mesh>
                ))
              )}
            </group>

            {/* Kabel penggantung vertikal (depan & belakang) */}
            {seg.idx % 1 === 0 &&
              [-1, 1].map((side) => {
                const topZ = side * cableZ;
                const topY = mainCableY(seg.x);
                const botZ = side * dzEdge;
                const botY = seg.y + (side === 1 ? dyEdge : -dyEdge) + 0.06;
                const cableColor =
                  seg.cableRedT > 0.05 ? V58_COLORS.steelCableSnap : isModern ? '#64748B' : V58_COLORS.steelCable;
                const em = seg.cableRedT > 0.05 ? '#DC2626' : '#000000';
                const emInt = seg.cableRedT * 0.9;

                if (seg.cableSnapT > 0) {
                  // Kabel putus: potongan atas terangkat & potongan bawah jatuh
                  const gap = seg.cableSnapT * 0.55;
                  const midY = (topY + botY) * 0.5;
                  return (
                    <group key={side}>
                      <CylinderBetween
                        a={[seg.x, topY, topZ]}
                        b={[seg.x + seg.cableSnapT * 0.14, Math.min(topY - 0.12, midY + gap), topZ]}
                        radius={0.018}
                        color={V58_COLORS.steelCableSnap}
                        emissive="#EF4444"
                        emissiveIntensity={1.0}
                        radialSegments={5}
                      />
                      <CylinderBetween
                        a={[seg.x - seg.cableSnapT * 0.1, Math.max(botY + 0.1, midY - gap), botZ]}
                        b={[seg.x, botY, botZ]}
                        radius={0.018}
                        color={V58_COLORS.steelCableSnap}
                        emissive="#EF4444"
                        emissiveIntensity={0.8}
                        radialSegments={5}
                      />
                      {/* Kilatan putus kabel */}
                      {seg.cableSnapT < 0.7 && (
                        <mesh position={[seg.x, midY, topZ]} scale={1 - seg.cableSnapT}>
                          <sphereGeometry args={[0.09, 8, 8]} />
                          <meshStandardMaterial color="#FEF08A" emissive="#F59E0B" emissiveIntensity={2.2} />
                        </mesh>
                      )}
                    </group>
                  );
                }

                return (
                  <CylinderBetween
                    key={side}
                    a={[seg.x, topY, topZ]}
                    b={[seg.x, botY, botZ]}
                    radius={isModern ? 0.016 : 0.015}
                    color={cableColor}
                    emissive={em}
                    emissiveIntensity={emInt}
                    radialSegments={5}
                  />
                );
              })}
          </group>
        );
      })}

      {/* Percikan air raksasa saat segmen dek tengah menghantam laut (Scene 3) */}
      {splashProgress > 0 && (
        <group position={[0, waterSurfaceY + 0.02, 0]}>
          {/* Dua cincin gelombang busa air mengembang */}
          {[1, 0.65].map((scaleMul, ri) => {
            const r = 0.55 + splashProgress * 2.1 * scaleMul;
            const op = Math.max(0, 1 - splashProgress * 0.92);
            return (
              <mesh key={ri} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02 + ri * 0.02, 0]}>
                <ringGeometry args={[r - 0.14, r, 28]} />
                <meshStandardMaterial
                  color={V58_COLORS.waterFoam}
                  emissive="#BAE6FD"
                  emissiveIntensity={0.55}
                  transparent
                  opacity={op}
                  side={THREE.DoubleSide}
                />
              </mesh>
            );
          })}
          {/* Tetesan air memancar parabola */}
          {splashDrops.map((d, di) => {
            const px = Math.cos(d.angle) * splashProgress * d.speed * 1.45;
            const pz = Math.sin(d.angle) * splashProgress * d.speed * 1.1;
            const py = Math.sin(splashProgress * Math.PI) * d.h * 1.35;
            return (
              <mesh key={di} position={[px, Math.max(0.05, py), pz]} scale={1 - splashProgress * 0.55}>
                <sphereGeometry args={[0.08, 6, 6]} />
                <meshStandardMaterial
                  color={V58_COLORS.waterFoam}
                  transparent
                  opacity={Math.max(0, 1 - splashProgress)}
                />
              </mesh>
            );
          })}
        </group>
      )}

      {/* Aliran angin visual (melintas sumbu Z menabrak sisi jembatan) */}
      {(showHookWind || showCollapseWind || showModernWind) &&
        [-1.6, -0.5, 0.6, 1.7].map((wx, wi) => {
          const speed = showCollapseWind ? 0.16 : 0.09;
          const zMove = (((frame * speed + wi * 0.9) % 3.6) - 1.8) * 1.0;
          const color = showCollapseWind
            ? V58_COLORS.vortexRed
            : showModernWind
              ? V58_COLORS.flowGreenBright
              : V58_COLORS.windCyan;
          return (
            <group key={wi} rotation={[0, -Math.PI / 2, 0]} position={[wx, 1.72 + (wi % 2) * 0.25, zMove]}>
              <WindArrowRibbon x={0} y={0} z={0} len={showCollapseWind ? 0.95 : 0.72} color={color} opacity={0.78} />
            </group>
          );
        })}
    </group>
  );
};

/* ---------------- Penampang Terowongan Angin (Scene 2: H-Girder, Scene 4: Modern) ---------------- */
export const WindTunnelCrossSection: React.FC<{
  frame: number;
  mode: 'h-girder' | 'modern';
}> = ({ frame, mode }) => {
  const plateTex = getSteelPlateTexture();
  const concTex = getCrossSectionConcreteTexture();
  const roadTex = getRoadDeckTexture();

  // Hitung flutter / goyangan dek H pada akhir Scene 2
  let deckY = 1.98;
  let deckRotZ = 0;
  let plateGlow = 0;
  let vortexActive = 0;

  if (mode === 'h-girder') {
    plateGlow = easeCubic(frame, V58_CUES.S2_PLATE_HIGHLIGHT, V58_CUES.S2_PLATE_HIGHLIGHT + 24);
    const pulse = 0.55 + Math.sin(frame * 0.25) * 0.45;
    plateGlow = plateGlow * (0.65 + pulse * 0.35);

    vortexActive = easeCubic(frame, V58_CUES.S2_VORTEX_START, V58_CUES.S2_VORTEX_START + 22);
    const flutterIn = easeCubic(frame, V58_CUES.S2_FLUTTER_START, V58_CUES.S2_FLUTTER_START + 28);
    const fPhase = (frame - V58_CUES.S2_FLUTTER_START) * 0.22;
    deckY = 1.98 + Math.sin(fPhase) * 0.22 * flutterIn;
    deckRotZ = Math.sin(fPhase - 0.65) * 0.32 * flutterIn;
  }

  // Transisi masuk mulus pada Scene 4
  const modernIn = mode === 'modern' ? easeCubic(frame, V58_CUES.S4_MODERN_SWEEP_IN, V58_CUES.S4_MODERN_SWEEP_IN + 28) : 1;
  const smoothFlowActive =
    mode === 'modern' ? easeCubic(frame, V58_CUES.S4_SMOOTH_FLOW_START, V58_CUES.S4_SMOOTH_FLOW_START + 20) : 0;

  // Geometri boks aerodinamis heksagonal modern (Extrude)
  const aeroShape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-1.45, 0.04); // hidung lancip kiri
    s.lineTo(-0.88, 0.24);
    s.lineTo(0.88, 0.24);
    s.lineTo(1.45, 0.04); // ekor lancip kanan
    s.lineTo(0.88, -0.22);
    s.lineTo(-0.88, -0.22);
    s.closePath();
    return s;
  }, []);

  // Kurva streamline angin untuk H-girder (tertabrak & pecah) dan modern (meluncur mulus)
  const makeArrowZ = (phaseOff: number, speed: number) => ((frame * speed + phaseOff) % 1 + 1) % 1;

  return (
    <group>
      <StudioPlinth width={7.8} depth={4.4} />

      {/* Frame ruang uji terowongan angin studio (rangka tipis modern bersih) */}
      {[-3.45, 3.45].map((fx, fi) => (
        <group key={fi} position={[fx, 0, 0]}>
          {/* Tiang bingkai depan-belakang */}
          <mesh position={[0, 2.02, -1.78]} castShadow>
            <boxGeometry args={[0.14, 3.26, 0.14]} />
            <meshStandardMaterial color="#94A3B8" roughness={0.4} metalness={0.62} />
          </mesh>
          <mesh position={[0, 2.02, 1.78]}>
            <boxGeometry args={[0.1, 3.26, 0.1]} />
            <meshStandardMaterial color="#CBD5E1" transparent opacity={0.45} roughness={0.3} />
          </mesh>
        </group>
      ))}
      {/* Balok atas bingkai wind tunnel */}
      <mesh position={[0, 3.65, -1.78]} castShadow>
        <boxGeometry args={[7.04, 0.16, 0.16]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.4} metalness={0.62} />
      </mesh>
      {/* Dinding belakang kaca-kabut tipis terowongan angin */}
      <mesh position={[0, 2.02, -1.86]} receiveShadow>
        <planeGeometry args={[6.9, 3.22]} />
        <meshStandardMaterial color="#E0F2FE" transparent opacity={0.32} roughness={0.2} />
      </mesh>
      {/* Corong nozzle angin di sisi kiri */}
      <group position={[-3.52, 1.98, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[1.08, 1.38, 0.42, 4]} />
          <meshStandardMaterial color="#64748B" roughness={0.48} metalness={0.55} />
        </mesh>
      </group>

      {/* Dudukan sensor/penguji di lantai plinth (memberi kesan model uji teknik nyata) */}
      <mesh position={[0, PAD_TOP_Y + 0.04, 0]} receiveShadow>
        <boxGeometry args={[4.4, 0.08, 2.8]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.7} metalness={0.18} />
      </mesh>

      {/* ================== MODEL 1: PROFIL H (SOLID PLATE GIRDER) ================== */}
      {mode === 'h-girder' && (
        <group position={[0, deckY, 0]} rotation={[0, 0, deckRotZ]}>
          {/* Batang horizontal H: pelat beton jalan raya */}
          <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.24, 0.22, 2.18]} />
            <meshStandardMaterial map={concTex} color="#CBD5E1" roughness={0.78} />
          </mesh>
          {/* Aspal & marka di atas dek */}
          <mesh position={[0, 0.19, 0]} receiveShadow>
            <boxGeometry args={[2.18, 0.04, 2.18]} />
            <meshStandardMaterial map={roadTex} roughness={0.85} />
          </mesh>
          {/* Gelagar baja I-beam penopang bawah dek */}
          {[-0.65, 0, 0.65].map((gx, gi) => (
            <mesh key={gi} position={[gx, -0.14, 0]} castShadow>
              <boxGeometry args={[0.1, 0.18, 2.18]} />
              <meshStandardMaterial color={V58_COLORS.steelGirderTrim} roughness={0.45} metalness={0.7} />
            </mesh>
          ))}

          {/* Dua kaki vertikal H: DINDING PELAT BAJA TERTUTUP (Solid Plate Girder) */}
          {[-1.18, 1.18].map((px, pi) => (
            <group key={pi} position={[px, 0.02, 0]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[0.16, 1.28, 2.22]} />
                <meshStandardMaterial
                  map={plateTex}
                  color={plateGlow > 0.1 ? '#DC2626' : V58_COLORS.steelGirder}
                  emissive={plateGlow > 0.1 ? '#EF4444' : '#000000'}
                  emissiveIntensity={plateGlow * 0.68}
                  roughness={0.45}
                  metalness={0.68}
                />
              </mesh>
              {/* Flens atas & bawah */}
              <mesh position={[0, 0.65, 0]} castShadow>
                <boxGeometry args={[0.28, 0.07, 2.26]} />
                <meshStandardMaterial color={V58_COLORS.steelGirderTrim} roughness={0.42} metalness={0.72} />
              </mesh>
              <mesh position={[0, -0.65, 0]} castShadow>
                <boxGeometry args={[0.28, 0.07, 2.26]} />
                <meshStandardMaterial color={V58_COLORS.steelGirderTrim} roughness={0.42} metalness={0.72} />
              </mesh>
              {/* Stiffener vertikal */}
              {[-0.8, 0, 0.8].map((sz, si) => (
                <mesh key={si} position={[pi === 0 ? -0.095 : 0.095, 0, sz]}>
                  <boxGeometry args={[0.04, 1.22, 0.05]} />
                  <meshStandardMaterial color={V58_COLORS.steelTowerDark} metalness={0.75} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      )}

      {/* Aliran angin biru dari kiri menabrak dinding pelat H */}
      {mode === 'h-girder' && (
        <group>
          {[-0.65, -0.22, 0.22, 0.65].map((dy, i) => {
            const t = makeArrowZ(i * 0.23, 0.032);
            const x = lerp(-3.1, -1.42, t);
            const z = (i % 2 === 0 ? 0.36 : -0.36);
            return (
              <WindArrowRibbon
                key={`in-${i}`}
                x={x}
                y={1.98 + dy}
                z={z}
                len={0.62}
                color={V58_COLORS.windBlue}
                opacity={0.92}
              />
            );
          })}

          {/* Aliran defleksi menanjak & menukik di atas/bawah pelat */}
          {vortexActive > 0.05 &&
            [-1, 1].map((side) =>
              [0, 1].map((k) => {
                const t = makeArrowZ(k * 0.48 + (side > 0 ? 0.2 : 0), 0.04);
                const x = lerp(-1.25, 0.55, t);
                const y = 1.98 + side * (0.68 + Math.sin(t * Math.PI) * 0.42);
                return (
                  <mesh key={`def-${side}-${k}`} position={[x, y, 0.42]} rotation={[0, 0, side * (0.55 - t * 1.1)]}>
                    <boxGeometry args={[0.52, 0.06, 0.06]} />
                    <meshStandardMaterial
                      color={V58_COLORS.vortexRed}
                      emissive="#EF4444"
                      emissiveIntensity={0.65}
                      transparent
                      opacity={vortexActive * 0.92}
                    />
                  </mesh>
                );
              })
            )}

          {/* Pusaran turbulensi MERAH di belakang & atas-bawah dek H */}
          {vortexActive > 0.05 &&
            [
              { x: 0.45, y: 2.98, dir: -1, r: 0.42, phaseOff: 0 },
              { x: 1.65, y: 2.86, dir: -1, r: 0.52, phaseOff: 1.2 },
              { x: 2.75, y: 3.04, dir: -1, r: 0.46, phaseOff: 2.4 },
              { x: 0.58, y: 1.02, dir: 1, r: 0.4, phaseOff: 0.7 },
              { x: 1.82, y: 1.12, dir: 1, r: 0.54, phaseOff: 1.9 },
              { x: 2.84, y: 0.98, dir: 1, r: 0.48, phaseOff: 3.1 },
            ].map((v, vi) => {
              const drift = Math.sin(frame * 0.09 + v.phaseOff) * 0.14;
              const spin = frame * 0.18 * v.dir + v.phaseOff;
              return (
                <group
                  key={`vtx-${vi}`}
                  position={[v.x + drift, v.y + Math.cos(frame * 0.08 + v.phaseOff) * 0.08, 0.25]}
                  rotation={[0, 0, spin]}
                  scale={vortexActive}
                >
                  {/* Cincin pusaran terbuka (arc 270°) */}
                  <mesh>
                    <torusGeometry args={[v.r, 0.055, 8, 22, Math.PI * 1.55]} />
                    <meshStandardMaterial
                      color={V58_COLORS.vortexRed}
                      emissive={V58_COLORS.vortexDark}
                      emissiveIntensity={0.62}
                      roughness={0.35}
                    />
                  </mesh>
                  {/* Ujung panah spiral */}
                  <mesh
                    position={[Math.cos(Math.PI * 1.55) * v.r, Math.sin(Math.PI * 1.55) * v.r, 0]}
                    rotation={[0, 0, Math.PI * 1.55]}
                  >
                    <coneGeometry args={[0.1, 0.24, 8]} />
                    <meshStandardMaterial
                      color={V58_COLORS.vortexRed}
                      emissive="#EF4444"
                      emissiveIntensity={0.7}
                    />
                  </mesh>
                </group>
              );
            })}
        </group>
      )}

      {/* ================== MODEL 2: DEK AERODINAMIS & RANGKA BERONGGA (SCENE 4) ================== */}
      {mode === 'modern' && (
        <group position={[0, lerp(0.95, 1.98, modernIn), 0]} scale={0.8 + modernIn * 0.2}>
          {/* 1. Bagian Depan: Profil Boks Heksagonal Aerodinamis (Streamlined Fairing) */}
          <group position={[0, 0.18, 0.45]}>
            <mesh position={[0, 0, -0.58]} castShadow receiveShadow>
              <extrudeGeometry args={[aeroShape, { depth: 1.16, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02, bevelSegments: 2 }]} />
              <meshStandardMaterial color={V58_COLORS.modernSteel} roughness={0.3} metalness={0.65} />
            </mesh>
            {/* Lapisan jalan raya atas */}
            <mesh position={[0, 0.29, 0]} receiveShadow>
              <boxGeometry args={[1.76, 0.04, 1.14]} />
              <meshStandardMaterial map={roadTex} roughness={0.82} />
            </mesh>
            {/* Strip aksen hijau modern */}
            <mesh position={[0, 0.04, 0.60]}>
              <boxGeometry args={[2.3, 0.045, 0.025]} />
              <meshStandardMaterial color={V58_COLORS.flowGreen} emissive={V58_COLORS.flowGreen} emissiveIntensity={0.45} />
            </mesh>
          </group>

          {/* 2. Bagian Belakang: Rangka Batang Berongga (Hollow Steel Truss Deck) */}
          <group position={[0, -0.52, -0.78]}>
            {/* Pelat jalan atas tipis */}
            <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.32, 0.09, 0.92]} />
              <meshStandardMaterial color={V58_COLORS.modernDeck} roughness={0.65} metalness={0.4} />
            </mesh>
            {/* Gelagar chord bawah */}
            {[-0.42, 0.42].map((cz, ci) => (
              <group key={ci}>
                <mesh position={[0, -0.32, cz]} castShadow>
                  <boxGeometry args={[2.32, 0.075, 0.075]} />
                  <meshStandardMaterial color={V58_COLORS.modernSteel} roughness={0.38} metalness={0.7} />
                </mesh>
                {/* Batang diagonal Warren truss (berongga agar angin tembus!) */}
                {[-1.08, -0.36, 0.36, 1.08].map((bx, bi) => (
                  <group key={bi}>
                    <CylinderBetween
                      a={[bx, -0.32, cz]}
                      b={[bx, 0.32, cz]}
                      radius={0.032}
                      color={V58_COLORS.modernSteelTrim}
                      metalness={0.75}
                    />
                    {bi < 3 && (
                      <CylinderBetween
                        a={[bx, -0.32, cz]}
                        b={[bx + 0.72, 0.32, cz]}
                        radius={0.028}
                        color={V58_COLORS.modernSteel}
                        metalness={0.72}
                      />
                    )}
                  </group>
                ))}
              </group>
            ))}
          </group>
        </group>
      )}

      {/* Aliran angin HIJAU laminar super mulus meluncur di atas, bawah, & tembus rangka */}
      {mode === 'modern' && smoothFlowActive > 0.05 && (
        <group>
          {/* Streamlines atas & bawah profil heksagonal */}
          {[-0.62, -0.24, 0.52, 0.86].map((yOff, yi) => {
            const t = makeArrowZ(yi * 0.24, 0.036);
            const x = lerp(-3.15, 3.05, t);
            const bell = Math.exp(-(x * x) / 1.9);
            const deflection = yOff > 0 ? bell * 0.16 : -bell * 0.14;
            return (
              <WindArrowRibbon
                key={`sm-${yi}`}
                x={x}
                y={2.12 + yOff + deflection}
                z={0.52}
                len={0.78}
                color={V58_COLORS.flowGreenBright}
                opacity={smoothFlowActive * 0.94}
              />
            );
          })}
          {/* Streamline lurus menembus rongga rangka batang (hollow truss!) */}
          {[1.32, 1.56].map((yVal, yi) => {
            const t = makeArrowZ(yi * 0.45 + 0.1, 0.038);
            const x = lerp(-3.1, 3.0, t);
            return (
              <WindArrowRibbon
                key={`truss-flow-${yi}`}
                x={x}
                y={yVal}
                z={-0.78}
                len={0.72}
                color={V58_COLORS.flowGreen}
                opacity={smoothFlowActive * 0.9}
              />
            );
          })}
        </group>
      )}
    </group>
  );
};
