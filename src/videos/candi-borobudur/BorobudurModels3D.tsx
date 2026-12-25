import React, { useMemo } from 'react';
import { Easing, interpolate } from 'remotion';
import * as THREE from 'three';
import {
  getAndesiteBlocksTexture,
  getAndesiteTexture,
  getConcreteTexture,
  getPlinthTopTexture,
  getSoilCoreTexture,
  getStudioFloorTexture,
  V57_COLORS,
} from './textures';
import { V57_CUES, V57_SCENES } from './timeline';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const easeCubic = (f: number, a: number, b: number, outA = 0, outB = 1) =>
  interpolate(f, [a, b], [outA, outB], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

const easeOutBack = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.back(1.25)),
  });

const PLINTH_BASE_Y = 0.04; // Y >= 0.03 agar bebas Z-fighting di atas lantai studio y = 0
const PLINTH_TOP_Y = 0.36;
const PAD_TOP_Y = 0.39; // Permukaan kerja diorama

/* ---------------- Lantai & Plinth Studio Bersih ---------------- */
export const StudioFloor: React.FC = () => {
  const floorTex = getStudioFloorTexture();
  return (
    <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[84, 84]} />
      <meshStandardMaterial map={floorTex} roughness={0.94} metalness={0.02} />
    </mesh>
  );
};

const StudioPlinth: React.FC<{ width?: number; depth?: number }> = ({ width = 6.2, depth = 6.2 }) => {
  const topTex = getPlinthTopTexture();
  const bodyH = PLINTH_TOP_Y - PLINTH_BASE_Y;
  return (
    <group>
      {/* Lis bawah gelap */}
      <mesh position={[0, PLINTH_BASE_Y + 0.035, 0]} receiveShadow>
        <boxGeometry args={[width + 0.22, 0.07, depth + 0.22]} />
        <meshStandardMaterial color={V57_COLORS.plinthDark} roughness={0.82} metalness={0.08} />
      </mesh>
      {/* Badan plinth terang */}
      <mesh position={[0, PLINTH_BASE_Y + bodyH * 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, bodyH, depth]} />
        <meshStandardMaterial color={V57_COLORS.plinth} roughness={0.78} metalness={0.05} />
      </mesh>
      {/* Top pad travertine terang */}
      <mesh position={[0, PLINTH_TOP_Y + 0.015, 0]} receiveShadow>
        <boxGeometry args={[width - 0.14, 0.03, depth - 0.14]} />
        <meshStandardMaterial map={topTex} roughness={0.62} metalness={0.04} />
      </mesh>
    </group>
  );
};

/* ---------------- Komponen Stupa Borobudur ---------------- */
const MiniStupa: React.FC<{ position: [number, number, number]; scale?: number; color?: string }> = ({
  position,
  scale = 1,
  color = V57_COLORS.andesiteLight,
}) => {
  return (
    <group position={position} scale={scale}>
      {/* Alas padma */}
      <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.11, 0.13, 0.08, 12]} />
        <meshStandardMaterial color={V57_COLORS.andesiteDark} roughness={0.92} />
      </mesh>
      {/* Badan lonceng stupa */}
      <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.068, 0.105, 0.16, 12]} />
        <meshStandardMaterial color={color} roughness={0.88} />
      </mesh>
      {/* Kubah atas stupa */}
      <mesh position={[0, 0.23, 0]} castShadow>
        <sphereGeometry args={[0.068, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        <meshStandardMaterial color={color} roughness={0.88} />
      </mesh>
      {/* Harmika kotak kecil */}
      <mesh position={[0, 0.305, 0]} castShadow>
        <boxGeometry args={[0.052, 0.04, 0.052]} />
        <meshStandardMaterial color={V57_COLORS.andesiteDark} roughness={0.9} />
      </mesh>
      {/* Puncak yasthi */}
      <mesh position={[0, 0.375, 0]} castShadow>
        <cylinderGeometry args={[0.012, 0.022, 0.11, 8]} />
        <meshStandardMaterial color={V57_COLORS.andesiteDark} roughness={0.9} />
      </mesh>
    </group>
  );
};

/* ---------------- Gelombang Seismik Merah ---------------- */
const SeismicRings: React.FC<{
  frame: number;
  startFrame: number;
  endFrame: number;
  y?: number;
  maxRadius?: number;
  intensity?: number;
}> = ({ frame, startFrame, endFrame, y = PAD_TOP_Y + 0.04, maxRadius = 4.4, intensity = 1 }) => {
  if (frame < startFrame || frame > endFrame + 24) return null;
  const globalFade =
    frame > endFrame
      ? clamp01(1 - (frame - endFrame) / 24)
      : clamp01((frame - startFrame) / 10);

  return (
    <group position={[0, y, 0]}>
      {[0, 1, 2].map((i) => {
        const cycle = ((frame - startFrame + i * 14) % 42) / 42;
        const radius = lerp(0.7, maxRadius, cycle);
        const opacity = (1 - cycle) * 0.72 * globalFade * intensity;
        return (
          <mesh key={i} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[Math.max(0.05, radius - 0.13), radius, 36]} />
            <meshBasicMaterial
              color={V57_COLORS.seismicRed}
              transparent
              opacity={opacity}
              side={THREE.DoubleSide}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/* ---------------- Tetes Hujan Tropis ---------------- */
const RainField: React.FC<{
  frame: number;
  startFrame: number;
  endFrame: number;
  spreadX?: number;
  spreadZ?: number;
  topY?: number;
  bottomY?: number;
  count?: number;
}> = ({
  frame,
  startFrame,
  endFrame,
  spreadX = 5.4,
  spreadZ = 4.4,
  topY = 5.8,
  bottomY = PAD_TOP_Y + 0.1,
  count = 44,
}) => {
  const drops = useMemo(() => {
    const arr: { x: number; z: number; phase: number; speed: number; len: number }[] = [];
    for (let i = 0; i < count; i++) {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 43758.5453;
      const s3 = Math.sin(i * 39.425) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);
      arr.push({
        x: (r1 - 0.5) * spreadX,
        z: (r2 - 0.5) * spreadZ,
        phase: r3,
        speed: 0.055 + (i % 5) * 0.008,
        len: 0.34 + (i % 3) * 0.12,
      });
    }
    return arr;
  }, [count, spreadX, spreadZ]);

  if (frame < startFrame || frame > endFrame + 20) return null;
  const fadeIn = clamp01((frame - startFrame) / 14);
  const fadeOut = frame > endFrame ? clamp01(1 - (frame - endFrame) / 20) : 1;
  const opacity = fadeIn * fadeOut * 0.65;

  return (
    <group>
      {drops.map((d, idx) => {
        const t = (d.phase + (frame - startFrame) * d.speed) % 1;
        const y = lerp(topY, bottomY, t);
        const x = d.x - t * 0.35;
        return (
          <mesh key={idx} position={[x, y, d.z]} rotation={[0, 0, -0.09]}>
            <cylinderGeometry args={[0.014, 0.014, d.len, 6]} />
            <meshBasicMaterial color={V57_COLORS.rainStreak} transparent opacity={opacity} />
          </mesh>
        );
      })}
    </group>
  );
};

/* ---------------- 1. DIORAMA CANDI BOROBUDUR UTUH (Scene 1 & Scene 5) ---------------- */
export const BorobudurDiorama: React.FC<{ frame: number; showRainAndQuake?: boolean }> = ({
  frame,
  showRainAndQuake = true,
}) => {
  const blockTex = getAndesiteBlocksTexture();
  const andesiteTex = getAndesiteTexture();

  // Getar halus mikro saat narasi gempa di Scene 1
  const quakeActive =
    showRainAndQuake && frame >= V57_CUES.S1_QUAKE_START && frame <= V57_CUES.S1_QUAKE_END;
  const quakeFade = quakeActive
    ? Math.sin(clamp01((frame - V57_CUES.S1_QUAKE_START) / (V57_CUES.S1_QUAKE_END - V57_CUES.S1_QUAKE_START)) * Math.PI)
    : 0;
  const swayX = quakeActive ? Math.sin(frame * 1.45) * 0.045 * quakeFade : 0;
  const swayZ = quakeActive ? Math.cos(frame * 1.1) * 0.025 * quakeFade : 0;

  const squareTiers = [
    { w: 4.85, h: 0.32, y: 0.0 },
    { w: 4.22, h: 0.30, y: 0.32 },
    { w: 3.58, h: 0.28, y: 0.62 },
    { w: 2.98, h: 0.26, y: 0.90 },
    { w: 2.42, h: 0.24, y: 1.16 },
  ];

  const circularTiers = [
    { r: 1.06, h: 0.16, y: 1.40, stupas: 12, sr: 0.91, sc: 0.56 },
    { r: 0.78, h: 0.16, y: 1.56, stupas: 8, sr: 0.66, sc: 0.52 },
    { r: 0.52, h: 0.16, y: 1.72, stupas: 6, sr: 0.42, sc: 0.48 },
  ];

  const stupaPositions = useMemo(() => {
    const list: { pos: [number, number, number]; scale: number }[] = [];
    circularTiers.forEach((tier) => {
      for (let i = 0; i < tier.stupas; i++) {
        const angle = (i / tier.stupas) * Math.PI * 2;
        list.push({
          pos: [Math.cos(angle) * tier.sr, tier.y + tier.h, Math.sin(angle) * tier.sr],
          scale: tier.sc,
        });
      }
    });
    return list;
  }, []);

  return (
    <group>
      <StudioPlinth width={6.0} depth={6.0} />

      <group position={[swayX, PAD_TOP_Y, swayZ]}>
        {/* Alas kaki lebar Kamadhatu */}
        <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.28, 0.16, 5.28]} />
          <meshStandardMaterial color={V57_COLORS.andesiteDark} map={andesiteTex} roughness={0.92} />
        </mesh>

        {/* 5 Teras Persegi Berundak (Rupadhatu) */}
        {squareTiers.map((t, idx) => (
          <group key={idx} position={[0, 0.16 + t.y, 0]}>
            {/* Badan teras */}
            <mesh position={[0, t.h * 0.5, 0]} castShadow receiveShadow>
              <boxGeometry args={[t.w, t.h, t.w]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? '#68707A' : '#58606A'}
                map={blockTex}
                roughness={0.9}
              />
            </mesh>
            {/* Sabuk cornice atas teras */}
            <mesh position={[0, t.h - 0.03, 0]} castShadow receiveShadow>
              <boxGeometry args={[t.w + 0.08, 0.06, t.w + 0.08]} />
              <meshStandardMaterial color={V57_COLORS.andesiteDark} roughness={0.92} />
            </mesh>
            {/* Stupa sudut hias di 4 penjuru */}
            {[
              [-1, -1],
              [1, -1],
              [-1, 1],
              [1, 1],
            ].map(([sx, sz], ci) => (
              <MiniStupa
                key={ci}
                position={[sx * (t.w * 0.5 - 0.14), t.h, sz * (t.w * 0.5 - 0.14)]}
                scale={0.38}
                color={V57_COLORS.andesiteLight}
              />
            ))}
          </group>
        ))}

        {/* 4 Tangga Utama di Tengah Keempat Sisi */}
        {[0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2].map((rot, si) => (
          <group key={si} rotation={[0, rot, 0]}>
            {[0, 1, 2, 3, 4].map((step) => (
              <mesh
                key={step}
                position={[0, 0.25 + step * 0.28, 2.38 - step * 0.30]}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[0.52, 0.24, 0.42]} />
                <meshStandardMaterial color={V57_COLORS.andesiteWarm} roughness={0.9} />
              </mesh>
            ))}
            {/* Pintu gerbang kala kecil di dasar tangga */}
            <mesh position={[0, 0.42, 2.52]} castShadow>
              <boxGeometry args={[0.66, 0.42, 0.18]} />
              <meshStandardMaterial color={V57_COLORS.andesiteDark} roughness={0.92} />
            </mesh>
          </group>
        ))}

        {/* 3 Teras Bundar (Arupadhatu) */}
        {circularTiers.map((tier, idx) => (
          <mesh key={idx} position={[0, 0.16 + tier.y + tier.h * 0.5, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[tier.r, tier.r + 0.06, tier.h, 32]} />
            <meshStandardMaterial color={idx % 2 === 0 ? '#707882' : '#5E6670'} roughness={0.88} />
          </mesh>
        ))}

        {/* Stupa-stupa kecil melingkari teras bundar */}
        {stupaPositions.map((st, idx) => (
          <MiniStupa
            key={idx}
            position={[st.pos[0], 0.16 + st.pos[1], st.pos[2]]}
            scale={st.scale}
          />
        ))}

        {/* Stupa Induk Raksasa di Puncak */}
        <MiniStupa position={[0, 0.16 + 1.88, 0]} scale={2.25} color="#767E8A" />
      </group>

      {showRainAndQuake && (
        <>
          <RainField
            frame={frame}
            startFrame={V57_CUES.S1_RAIN_START}
            endFrame={V57_CUES.S1_RAIN_END}
            spreadX={5.8}
            spreadZ={5.8}
            topY={5.8}
          />
          <SeismicRings
            frame={frame}
            startFrame={V57_CUES.S1_QUAKE_START}
            endFrame={V57_CUES.S1_QUAKE_END}
            maxRadius={4.3}
            intensity={0.85}
          />
        </>
      )}
    </group>
  );
};

/* ---------------- 2. EXPLODED VIEW EKOR BURUNG & PURUS-LUBANG (Scene 2) ---------------- */
function makeDovetailMaleGeometry(): THREE.ExtrudeGeometry {
  // Tampak atas (di bidang XY lalu diputar agar extrude jadi ketebalan Y)
  const s = new THREE.Shape();
  s.moveTo(-1.35, -0.78);
  s.lineTo(0.0, -0.78);
  s.lineTo(0.0, -0.22);
  // Lidah ekor burung melebar ke +X
  s.lineTo(0.42, -0.44);
  s.lineTo(0.42, 0.44);
  s.lineTo(0.0, 0.22);
  s.lineTo(0.0, 0.78);
  s.lineTo(-1.35, 0.78);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.72,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function makeDovetailFemaleGeometry(): THREE.ExtrudeGeometry {
  // Balok kanan dengan takik negatif ekor burung di sisi -X
  const s = new THREE.Shape();
  s.moveTo(0.0, -0.78);
  s.lineTo(1.35, -0.78);
  s.lineTo(1.35, 0.78);
  s.lineTo(0.0, 0.78);
  s.lineTo(0.0, 0.24);
  // Takik trapesium negatif ke arah +X
  s.lineTo(0.45, 0.46);
  s.lineTo(0.45, -0.46);
  s.lineTo(0.0, -0.24);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.72,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

export const ExplodedJointAssembly: React.FC<{ frame: number }> = ({ frame }) => {
  const andesiteTex = getAndesiteTexture();

  const maleGeo = useMemo(() => makeDovetailMaleGeometry(), []);
  const femaleGeo = useMemo(() => makeDovetailFemaleGeometry(), []);

  // Progres penguncian 2 tahap:
  // Tahap A: Ekor burung kiri-kanan mengunci rapat (X)
  const lockX = easeCubic(frame, V57_CUES.S2_LOCK_START, V57_CUES.S2_LOCK_DOVETAIL_END);
  // Tahap B: Purus atas turun mengunci ke lubang bawah (Y)
  const lockY = easeCubic(frame, V57_CUES.S2_LOCK_START + 26, V57_CUES.S2_LOCK_TENON_END);

  const explodeX = lerp(0.58, 0.02, lockX);
  const explodeY = lerp(1.05, 0.0, lockY);

  // Highlight fase penjelasan
  const dovetailGlow =
    frame >= V57_CUES.S2_DOVETAIL_FOCUS && frame < V57_CUES.S2_MORTISE_FOCUS + 35
      ? 0.5 + Math.sin(frame * 0.26) * 0.35
      : frame >= V57_CUES.S2_LOCK_DOVETAIL_END - 8
        ? 0.32
        : 0.06;

  const mortiseGlow =
    frame >= V57_CUES.S2_MORTISE_FOCUS && frame < V57_CUES.S2_LOCK_TENON_END + 10
      ? 0.55 + Math.sin(frame * 0.28) * 0.35
      : 0.08;

  const baseLevelY = PAD_TOP_Y + 0.14;
  const upperLevelY = baseLevelY + 0.78 + explodeY;

  const leftBlockX = -explodeX;
  const rightBlockX = explodeX;

  return (
    <group>
      <StudioPlinth width={5.8} depth={4.4} />

      {/* Bayangan bantalan tipis agar balok bawah mengambang sangat rapi (exploded) */}
      <mesh position={[0, PAD_TOP_Y + 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[4.4, 2.2]} />
        <meshBasicMaterial color="#94A3B8" transparent opacity={0.18} />
      </mesh>

      {/* -------- BALOK 1: BAWAH KIRI (Lidah Ekor Burung Male + Lubang Mortise Atas) -------- */}
      <group position={[leftBlockX, baseLevelY, 0]}>
        <mesh geometry={maleGeo} castShadow receiveShadow>
          <meshStandardMaterial color="#5E6570" map={andesiteTex} roughness={0.86} metalness={0.04} />
        </mesh>

        {/* Aksen emas pada lidah ekor burung */}
        <mesh position={[0.21, 0.37, 0]}>
          <boxGeometry args={[0.42, 0.74, 0.64]} />
          <meshStandardMaterial
            color={V57_COLORS.goldAccent}
            emissive={V57_COLORS.goldAccent}
            emissiveIntensity={dovetailGlow}
            transparent
            opacity={dovetailGlow * 0.35}
            depthWrite={false}
          />
        </mesh>

        {/* Visual lubang mortise (bingkai gelap + bibir cyan) */}
        <mesh position={[-0.72, 0.752, 0]}>
          <boxGeometry args={[0.44, 0.04, 0.44]} />
          <meshStandardMaterial color="#181C22" roughness={0.98} />
        </mesh>
        <mesh position={[-0.72, 0.765, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.23, 0.30, 4]} />
          <meshBasicMaterial
            color={V57_COLORS.water}
            transparent
            opacity={clamp01(0.2 + mortiseGlow)}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* -------- BALOK 2: BAWAH KANAN (Takik Ekor Burung Female + Lubang Mortise Atas) -------- */}
      <group position={[rightBlockX, baseLevelY, 0]}>
        <mesh geometry={femaleGeo} castShadow receiveShadow>
          <meshStandardMaterial color="#505761" map={andesiteTex} roughness={0.86} metalness={0.04} />
        </mesh>

        {/* Indikator garis takik ekor burung */}
        <mesh position={[0.22, 0.37, 0]}>
          <boxGeometry args={[0.44, 0.75, 0.66]} />
          <meshStandardMaterial
            color={V57_COLORS.goldAccent}
            emissive={V57_COLORS.goldAccent}
            emissiveIntensity={dovetailGlow}
            wireframe
            transparent
            opacity={clamp01(dovetailGlow * 0.75)}
          />
        </mesh>

        {/* Visual lubang mortise */}
        <mesh position={[0.88, 0.752, 0]}>
          <boxGeometry args={[0.44, 0.04, 0.44]} />
          <meshStandardMaterial color="#181C22" roughness={0.98} />
        </mesh>
        <mesh position={[0.88, 0.765, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.23, 0.30, 4]} />
          <meshBasicMaterial
            color={V57_COLORS.water}
            transparent
            opacity={clamp01(0.2 + mortiseGlow)}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* -------- BALOK 3: ATAS KIRI (Pasak Purus/Tenon ke Bawah) -------- */}
      <group position={[leftBlockX, upperLevelY, 0]}>
        <mesh position={[-0.72, 0.34, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.30, 0.68, 1.52]} />
          <meshStandardMaterial color="#6C7480" map={andesiteTex} roughness={0.84} metalness={0.04} />
        </mesh>
        {/* Pasak Purus (Tenon) di sisi bawah tepat di atas lubang mortise */}
        <mesh position={[-0.72, -0.14, 0]} castShadow>
          <boxGeometry args={[0.38, 0.32, 0.38]} />
          <meshStandardMaterial
            color={V57_COLORS.water}
            emissive={V57_COLORS.waterDeep}
            emissiveIntensity={mortiseGlow * 0.85}
            roughness={0.42}
          />
        </mesh>
        {/* Garis bantu vertikal putus-putus saat exploded */}
        {lockY < 0.88 && (
          <mesh position={[-0.72, -explodeY * 0.5 - 0.14, 0]}>
            <cylinderGeometry args={[0.022, 0.022, Math.max(0.08, explodeY), 8]} />
            <meshBasicMaterial color={V57_COLORS.water} transparent opacity={(1 - lockY) * 0.65} />
          </mesh>
        )}
      </group>

      {/* -------- BALOK 4: ATAS KANAN (Pasak Purus/Tenon ke Bawah + Kunci Tengah) -------- */}
      <group position={[rightBlockX, upperLevelY, 0]}>
        <mesh position={[0.74, 0.34, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.32, 0.68, 1.52]} />
          <meshStandardMaterial color="#5A616C" map={andesiteTex} roughness={0.84} metalness={0.04} />
        </mesh>
        {/* Lidah pengunci atas tengah agar ke-4 balok jadi 1 kesatuan */}
        <mesh position={[-0.08, 0.34, 0]} castShadow>
          <boxGeometry args={[0.34, 0.42, 0.62]} />
          <meshStandardMaterial
            color={V57_COLORS.goldAccent}
            emissive={V57_COLORS.goldAccent}
            emissiveIntensity={dovetailGlow * 0.65}
            roughness={0.55}
          />
        </mesh>
        {/* Pasak Purus (Tenon) kanan */}
        <mesh position={[0.88, -0.14, 0]} castShadow>
          <boxGeometry args={[0.38, 0.32, 0.38]} />
          <meshStandardMaterial
            color={V57_COLORS.water}
            emissive={V57_COLORS.waterDeep}
            emissiveIntensity={mortiseGlow * 0.85}
            roughness={0.42}
          />
        </mesh>
        {/* Garis bantu vertikal */}
        {lockY < 0.88 && (
          <mesh position={[0.88, -explodeY * 0.5 - 0.14, 0]}>
            <cylinderGeometry args={[0.022, 0.022, Math.max(0.08, explodeY), 8]} />
            <meshBasicMaterial color={V57_COLORS.water} transparent opacity={(1 - lockY) * 0.65} />
          </mesh>
        )}
      </group>

      {/* Garis bantu horizontal ekor burung saat exploded */}
      {lockX < 0.86 && (
        <mesh position={[0, baseLevelY + 0.36, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.025, 0.025, Math.max(0.1, explodeX * 2 + 0.2), 8]} />
          <meshBasicMaterial color={V57_COLORS.goldAccent} transparent opacity={(1 - lockX) * 0.72} />
        </mesh>
      )}
    </group>
  );
};

/* ---------------- 3. SIMULASI REDAM GEMPA (Scene 3) ---------------- */
export const SeismicDampingSimulation: React.FC<{ frame: number }> = ({ frame }) => {
  const andesiteTex = getAndesiteTexture();
  const concreteTex = getConcreteTexture();

  // Pergeseran posisi dinding andesit saat blok beton pembanding muncul
  const splitT = easeCubic(frame, V57_CUES.S3_COMPARE_IN, V57_CUES.S3_COMPARE_IN + 28);
  const borobudurX = lerp(0, -1.28, splitT);
  const concreteX = lerp(3.8, 1.28, splitT);
  const concreteVisible = frame >= V57_CUES.S3_COMPARE_IN - 4;

  // Gelombang guncangan gempa
  const quakeIntensity = clamp01((frame - V57_CUES.S3_WAVE_START) / 14);
  const dampGlow =
    frame >= V57_CUES.S3_DAMP_GLOW_START
      ? 0.55 + Math.sin((frame - V57_CUES.S3_DAMP_GLOW_START) * 0.28) * 0.32
      : 0;

  // Retak pada tembok beton kaku
  const crackProgress = easeOutBack(frame, V57_CUES.S3_CRACK_START, V57_CUES.S3_CRACK_START + 22);
  const crackOpen = clamp01((frame - V57_CUES.S3_CRACK_START) / 18);

  const courses = 4;
  const cols = 3;
  const bw = 0.68;
  const bh = 0.58;
  const bd = 1.05;

  return (
    <group>
      <StudioPlinth width={6.2} depth={4.4} />

      {/* Gelombang seismik merah */}
      <SeismicRings
        frame={frame}
        startFrame={V57_CUES.S3_WAVE_START}
        endFrame={V57_SCENES.S3_QUAKE.end}
        maxRadius={4.2}
        intensity={1.0}
      />

      {/* -------- KIRI / UTAMA: Tumpukan Dinding Batu Andesit Borobudur (Tanpa Semen) -------- */}
      <group position={[borobudurX, PAD_TOP_Y, 0]}>
        {Array.from({ length: courses }).map((_, r) => {
          // Pergerakan mikro elastis berbeda fase tiap lapis (meredam energi geser gempa!)
          const phaseLag = r * 0.65;
          const microShiftX =
            Math.sin((frame - V57_CUES.S3_WAVE_START) * 0.42 - phaseLag) *
            0.065 *
            quakeIntensity *
            (1 + r * 0.14);

          return (
            <group key={r} position={[microShiftX, r * (bh + 0.045), 0]}>
              {/* Pelat pendar hijau di celah sambungan (menunjukkan redam getaran) */}
              {r > 0 && dampGlow > 0.05 && (
                <mesh position={[0, -0.022, 0]}>
                  <boxGeometry args={[bw * 3 + 0.14, 0.036, bd + 0.08]} />
                  <meshBasicMaterial
                    color={V57_COLORS.dampGreen}
                    transparent
                    opacity={clamp01(dampGlow * 0.78)}
                  />
                </mesh>
              )}

              {Array.from({ length: cols }).map((__, c) => {
                const stagger = (r % 2 === 1 ? 0.08 : -0.08) * 0.5;
                const x = (c - 1) * (bw + 0.045) + stagger;
                const tone = (r + c) % 2 === 0 ? '#5D646E' : '#4C525C';
                return (
                  <mesh key={c} position={[x, bh * 0.5, 0]} castShadow receiveShadow>
                    <boxGeometry args={[bw, bh, bd]} />
                    <meshStandardMaterial color={tone} map={andesiteTex} roughness={0.88} />
                  </mesh>
                );
              })}
            </group>
          );
        })}

        {/* Pelat status hijau di dasar dinding Borobudur */}
        <mesh position={[0, 0.02, 0]}>
          <boxGeometry args={[2.35, 0.04, 1.32]} />
          <meshBasicMaterial
            color={V57_COLORS.dampGlow}
            transparent
            opacity={0.35 + dampGlow * 0.4}
          />
        </mesh>
      </group>

      {/* -------- KANAN: Blok Tembok Beton Modern Kaku (Retak Diagonal!) -------- */}
      {concreteVisible && (
        <group position={[concreteX, PAD_TOP_Y, 0]}>
          {/* Alas status merah */}
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[2.15, 0.04, 1.32]} />
            <meshBasicMaterial color={V57_COLORS.seismicDark} transparent opacity={0.45 + crackOpen * 0.35} />
          </mesh>

          {/* Bagian bawah kanan beton */}
          <mesh
            position={[
              Math.sin(frame * 0.55) * 0.02 * quakeIntensity,
              0.92,
              0,
            ]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[1.88, 1.84, 0.96]} />
            <meshStandardMaterial color={V57_COLORS.concreteWall} map={concreteTex} roughness={0.78} />
          </mesh>

          {/* Bagian atas beton yang sedikit tergeser/miring saat retak */}
          <mesh
            position={[
              crackOpen * 0.12 + Math.sin(frame * 0.55) * 0.025 * quakeIntensity,
              2.16 - crackOpen * 0.04,
              0,
            ]}
            rotation={[0, 0, -crackOpen * 0.075]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[1.88, 0.64, 0.96]} />
            <meshStandardMaterial color="#B5BCC6" map={concreteTex} roughness={0.8} />
          </mesh>

          {/* Garis retak diagonal tajam berwarna merah-gelap di permukaan depan */}
          {crackProgress > 0.02 && (
            <group position={[0, 1.24, 0.495]}>
              <mesh rotation={[0, 0, -0.58]} scale={[1, crackProgress, 1]}>
                <boxGeometry args={[0.10, 2.52, 0.04]} />
                <meshStandardMaterial
                  color="#111827"
                  emissive={V57_COLORS.seismicRed}
                  emissiveIntensity={0.45}
                />
              </mesh>
              {/* Cabang retak sekunder */}
              <mesh position={[-0.36, 0.25, 0.01]} rotation={[0, 0, 0.52]} scale={[1, crackProgress, 1]}>
                <boxGeometry args={[0.055, 0.95, 0.04]} />
                <meshStandardMaterial
                  color="#111827"
                  emissive={V57_COLORS.seismicRed}
                  emissiveIntensity={0.4}
                />
              </mesh>
              <mesh position={[0.38, -0.34, 0.01]} rotation={[0, 0, 0.42]} scale={[1, crackProgress, 1]}>
                <boxGeometry args={[0.055, 0.85, 0.04]} />
                <meshStandardMaterial
                  color="#111827"
                  emissive={V57_COLORS.seismicRed}
                  emissiveIntensity={0.4}
                />
              </mesh>
            </group>
          )}

          {/* Serpihan kecil jatuh dari retakan */}
          {crackOpen > 0.1 &&
            [0, 1, 2, 3, 4].map((di) => {
              const dt = clamp01((frame - V57_CUES.S3_CRACK_START - di * 3) / 26);
              const px = -0.3 + di * 0.22;
              const py = lerp(1.65 - (di % 2) * 0.35, 0.08, dt * dt);
              const pz = 0.56 + (di % 3) * 0.12;
              return (
                <mesh key={di} position={[px, py, pz]} rotation={[dt * 3, dt * 2.2, dt * 4]}>
                  <boxGeometry args={[0.11, 0.09, 0.09]} />
                  <meshStandardMaterial color="#94A3B8" roughness={0.9} />
                </mesh>
              );
            })}
        </group>
      )}
    </group>
  );
};

/* ---------------- 4. X-RAY DRAINASE JALADWARA (Scene 4) ---------------- */
const JaladwaraSpout: React.FC<{
  position: [number, number, number];
  frame: number;
  flowStart: number;
}> = ({ position, frame, flowStart }) => {
  const active = frame >= flowStart;
  const flowFade = active ? clamp01((frame - flowStart) / 16) : 0;

  // 8 partikel/tetes air mengalir dalam kurva parabola keluar dari mulut jaladwara
  const jetDrops = [0, 1, 2, 3, 4, 5, 6, 7];

  return (
    <group position={position}>
      {/* Badan pancuran batu andesit (corong makara sederhana) */}
      <mesh position={[0.28, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.62, 0.22, 0.34]} />
        <meshStandardMaterial color={V57_COLORS.andesiteDark} roughness={0.88} />
      </mesh>
      {/* Ujung mulut pancuran melengkung ke atas khas makara */}
      <mesh position={[0.58, 0.07, 0]} castShadow>
        <boxGeometry args={[0.16, 0.14, 0.38]} />
        <meshStandardMaterial color="#707882" roughness={0.86} />
      </mesh>
      {/* Saluran air biru di atas corong */}
      <mesh position={[0.28, 0.12, 0]}>
        <boxGeometry args={[0.66, 0.05, 0.16]} />
        <meshStandardMaterial
          color={V57_COLORS.water}
          emissive={V57_COLORS.waterDeep}
          emissiveIntensity={0.45 * flowFade}
          transparent
          opacity={0.3 + 0.65 * flowFade}
        />
      </mesh>

      {/* Semburan parabola air hujan keluar dari pancuran jaladwara */}
      {flowFade > 0.02 &&
        jetDrops.map((idx) => {
          const t = ((frame - flowStart) * 0.065 + idx / jetDrops.length) % 1;
          const x = 0.62 + t * 1.18;
          const y = 0.06 - t * t * 1.32;
          const size = lerp(0.085, 0.055, t);
          return (
            <mesh key={idx} position={[x, y, 0]}>
              <sphereGeometry args={[size, 10, 8]} />
              <meshStandardMaterial
                color={V57_COLORS.water}
                emissive={V57_COLORS.waterDeep}
                emissiveIntensity={0.35}
                transparent
                opacity={(1 - t * 0.35) * flowFade * 0.92}
              />
            </mesh>
          );
        })}
    </group>
  );
};

export const JaladwaraDrainageCutaway: React.FC<{ frame: number }> = ({ frame }) => {
  const andesiteTex = getAndesiteBlocksTexture();
  const soilTex = getSoilCoreTexture();

  const channelFlow = clamp01((frame - V57_CUES.S4_CHANNEL_FLOW_START) / 24);
  const dryGlow =
    frame >= V57_CUES.S4_DRY_CORE_BADGE_IN
      ? 0.4 + Math.sin((frame - V57_CUES.S4_DRY_CORE_BADGE_IN) * 0.25) * 0.25
      : 0;

  return (
    <group>
      <StudioPlinth width={6.4} depth={4.2} />

      <group position={[-0.35, PAD_TOP_Y, 0]}>
        {/* -------- Inti Bukit Tanah Kering di Sisi Kiri-Dalam -------- */}
        <mesh position={[-1.45, 1.35, -0.05]} castShadow receiveShadow>
          <boxGeometry args={[2.1, 2.7, 2.1]} />
          <meshStandardMaterial color={V57_COLORS.soilCore} map={soilTex} roughness={0.96} />
        </mesh>
        <mesh position={[-0.55, 0.9, -0.05]} castShadow receiveShadow>
          <boxGeometry args={[1.6, 1.8, 2.1]} />
          <meshStandardMaterial color={V57_COLORS.soilCoreDark} map={soilTex} roughness={0.96} />
        </mesh>

        {/* Pendar hijau kering-stabil pada inti bukit tanah saat akhir Scene 4 */}
        {dryGlow > 0.05 && (
          <mesh position={[-1.45, 1.36, 1.02]}>
            <boxGeometry args={[2.02, 2.58, 0.04]} />
            <meshBasicMaterial
              color={V57_COLORS.dampGreen}
              transparent
              opacity={dryGlow * 0.26}
            />
          </mesh>
        )}

        {/* -------- Dinding Teras Batu Andesit (3 Tingkat Potongan X-Ray) -------- */}
        {/* Teras bawah */}
        <mesh position={[0.42, 0.56, -0.05]} castShadow receiveShadow>
          <boxGeometry args={[1.3, 1.12, 2.16]} />
          <meshStandardMaterial color="#58606A" map={andesiteTex} roughness={0.9} />
        </mesh>
        {/* Teras tengah */}
        <mesh position={[-0.08, 1.62, -0.05]} castShadow receiveShadow>
          <boxGeometry args={[1.1, 1.04, 2.16]} />
          <meshStandardMaterial color="#666E78" map={andesiteTex} roughness={0.9} />
        </mesh>
        {/* Teras atas */}
        <mesh position={[-0.62, 2.66, -0.05]} castShadow receiveShadow>
          <boxGeometry args={[1.05, 1.04, 2.16]} />
          <meshStandardMaterial color="#707882" map={andesiteTex} roughness={0.88} />
        </mesh>

        {/* -------- Saluran Drainase Batu Tersembunyi (Cutaway di sisi depan +Z) -------- */}
        {[
          { x1: -1.1, y1: 3.12, x2: -0.02, y2: 2.80 },
          { x1: -0.55, y1: 2.08, x2: 0.52, y2: 1.76 },
          { x1: 0.0, y1: 1.04, x2: 1.10, y2: 0.72 },
        ].map((ch, idx) => (
          <group key={idx}>
            {/* Pipa saluran transparan biru */}
            <mesh
              position={[(ch.x1 + ch.x2) * 0.5, (ch.y1 + ch.y2) * 0.5, 1.08]}
              rotation={[0, 0, -0.26]}
            >
              <boxGeometry args={[1.28, 0.16, 0.24]} />
              <meshStandardMaterial
                color={V57_COLORS.water}
                emissive={V57_COLORS.waterDeep}
                emissiveIntensity={0.45 * channelFlow}
                transparent
                opacity={0.38 + 0.5 * channelFlow}
              />
            </mesh>
            {/* Aliran butir air bergerak cepat di dalam saluran */}
            {channelFlow > 0.02 &&
              [0, 1, 2, 3].map((bi) => {
                const bt = ((frame - V57_CUES.S4_CHANNEL_FLOW_START) * 0.05 + bi * 0.25) % 1;
                const bx = lerp(ch.x1, ch.x2, bt);
                const by = lerp(ch.y1, ch.y2, bt);
                return (
                  <mesh key={bi} position={[bx, by, 1.14]}>
                    <sphereGeometry args={[0.075, 8, 8]} />
                    <meshBasicMaterial color={V57_COLORS.waterFoam} transparent opacity={channelFlow} />
                  </mesh>
                );
              })}
          </group>
        ))}

        {/* -------- 3 Pancuran Batu Jaladwara Menyemburkan Air Hujan -------- */}
        <JaladwaraSpout
          position={[-0.08, 2.74, 0.48]}
          frame={frame}
          flowStart={V57_CUES.S4_JALADWARA_BADGE_IN - 22}
        />
        <JaladwaraSpout
          position={[0.45, 1.70, 0.48]}
          frame={frame}
          flowStart={V57_CUES.S4_JALADWARA_BADGE_IN - 12}
        />
        <JaladwaraSpout
          position={[1.05, 0.66, 0.48]}
          frame={frame}
          flowStart={V57_CUES.S4_JALADWARA_BADGE_IN - 4}
        />

        {/* Genangan saluran buang rapi di kaki teras */}
        <mesh position={[1.92, 0.03, 0.48]} receiveShadow>
          <boxGeometry args={[1.45, 0.06, 1.25]} />
          <meshStandardMaterial
            color={V57_COLORS.waterDeep}
            transparent
            opacity={0.35 + channelFlow * 0.45}
            roughness={0.18}
          />
        </mesh>
      </group>

      {/* Hujan tropis turun di atas teras */}
      <RainField
        frame={frame}
        startFrame={V57_CUES.S4_RAIN_START}
        endFrame={V57_SCENES.S4_DRAINAGE.end - 18}
        spreadX={4.4}
        spreadZ={2.8}
        topY={5.8}
        bottomY={1.8}
        count={34}
      />
    </group>
  );
};
