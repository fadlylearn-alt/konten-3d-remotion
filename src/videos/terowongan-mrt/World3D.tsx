import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getAsphaltTexture,
  getCloudTexture,
  getConcreteTexture,
  getFacadeTexture,
  getSkyTexture,
  getSoilTexture,
  V30_COLORS,
} from './textures';
import { WORLD } from './timeline';

/* ------------------------------------------------------------------ */
/* 1. Langit & Awan Berjalan                                           */
/* ------------------------------------------------------------------ */
export const SkyAndClouds3D: React.FC<{ frame: number }> = ({ frame }) => {
  const skyTex = getSkyTexture();
  const cloudTex = getCloudTexture();

  const clouds = useMemo(
    () => [
      { basePos: [-12, 10, -22] as [number, number, number], scale: [12, 5, 1] as [number, number, number], speed: 0.02 },
      { basePos: [0, 13, -24] as [number, number, number], scale: [15, 6, 1] as [number, number, number], speed: 0.015 },
      { basePos: [14, 11, -21] as [number, number, number], scale: [11, 4.5, 1] as [number, number, number], speed: 0.025 },
    ],
    [],
  );

  return (
    <group>
      {/* Plane langit gradien besar di background */}
      <mesh position={[0, 4, -28]}>
        <planeGeometry args={[70, 50]} />
        <meshBasicMaterial map={skyTex} depthWrite={false} />
      </mesh>

      {/* Awan billboard lembut drifting pelan */}
      {clouds.map((c, i) => {
        const driftX = ((c.basePos[0] + frame * c.speed + 35) % 70) - 35;
        return (
          <mesh key={`cloud-${i}`} position={[driftX, c.basePos[1], c.basePos[2]]} scale={c.scale}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial map={cloudTex} transparent opacity={0.65} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* 2. Potongan Blok Kota di Permukaan Tanah (y = 0)                   */
/* ------------------------------------------------------------------ */
export const CityBlock3D: React.FC<{ frame: number }> = ({ frame }) => {
  const roadTex = getAsphaltTexture();
  const glassTex = getFacadeTexture('glass');
  const concreteTex = getFacadeTexture('concrete');

  // 4 gedung modern di belakang jalan raya (z antara -8.5 dan -4.5)
  const buildings = useMemo(
    () => [
      { x: -7.5, h: 4.8, w: 2.8, d: 2.5, z: -6.5, tex: glassTex, capColor: '#64748B' },
      { x: -2.8, h: 6.2, w: 3.2, d: 2.8, z: -6.8, tex: concreteTex, capColor: '#475569' },
      { x: 2.6, h: 5.4, w: 3.0, d: 2.6, z: -6.6, tex: glassTex, capColor: '#64748B' },
      { x: 7.8, h: 3.9, w: 2.6, d: 2.4, z: -6.4, tex: concreteTex, capColor: '#475569' },
    ],
    [glassTex, concreteTex],
  );

  // 4 mobil mini bergerak di sepanjang jalan (z = -2.2)
  const carColors = ['#EF4444', '#3B82F6', '#F59E0B', '#10B981'];

  return (
    <group>
      {/* Permukaan jalan aspal dengan marka (lebar X: 22, tebal Z: 9) */}
      <mesh position={[0, 0.01, -4.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[22, 9]} />
        <meshStandardMaterial map={roadTex} roughness={0.88} />
      </mesh>

      {/* Trotoar / pembatas jalan di dekat tepi potongan (z = -0.3) */}
      <mesh position={[0, 0.08, -0.3]} castShadow receiveShadow>
        <boxGeometry args={[22, 0.14, 0.4]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.9} />
      </mesh>

      {/* Gedung-gedung bertingkat modern */}
      {buildings.map((b, i) => (
        <group key={`bldg-${i}`} position={[b.x, b.h / 2, b.z]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[b.w, b.h, b.d]} />
            <meshStandardMaterial map={b.tex} roughness={0.7} />
          </mesh>
          {/* Atap gedung / parapet */}
          <mesh position={[0, b.h / 2 + 0.1, 0]}>
            <boxGeometry args={[b.w * 0.92, 0.2, b.d * 0.92]} />
            <meshStandardMaterial color={b.capColor} roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* Mobil mini lalu lintas */}
      {carColors.map((color, idx) => {
        const laneZ = idx % 2 === 0 ? -1.8 : -2.8;
        const dir = idx % 2 === 0 ? 1 : -1;
        const speed = 0.08 + idx * 0.02;
        const carX = ((((frame * speed * dir + idx * 6.5) % 24) + 24) % 24) - 12;

        return (
          <group key={`car-${idx}`} position={[carX, 0.2, laneZ]}>
            {/* Badan bawah mobil */}
            <mesh castShadow>
              <boxGeometry args={[1.1, 0.32, 0.65]} />
              <meshStandardMaterial color={color} roughness={0.4} />
            </mesh>
            {/* Kabin mobil */}
            <mesh position={[-0.05, 0.25, 0]} castShadow>
              <boxGeometry args={[0.6, 0.24, 0.58]} />
              <meshStandardMaterial color="#1E293B" roughness={0.3} metalness={0.5} />
            </mesh>
            {/* Lampu depan */}
            <mesh position={[dir > 0 ? 0.56 : -0.56, 0.05, 0]}>
              <boxGeometry args={[0.04, 0.1, 0.45]} />
              <meshBasicMaterial color="#FEF08A" />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* 3. Penampang Tanah Berlapis (Cutaway 3D)                            */
/* ------------------------------------------------------------------ */
export const SoilCutaway3D: React.FC = () => {
  const soilTex = getSoilTexture();

  const totalW = WORLD.X_MAX - WORLD.X_MIN; // 22
  const cavityW = WORLD.FACE_X - WORLD.X_MIN; // 20
  const cavityMidX = (WORLD.X_MIN + WORLD.FACE_X) / 2; // -1
  const solidW = WORLD.X_MAX - WORLD.FACE_X; // 2
  const solidMidX = (WORLD.FACE_X + WORLD.X_MAX) / 2; // 10

  const backDepth = Math.abs(WORLD.Z_BACK - (-WORLD.RING_OUTER)); // 9 - 1.25 = 7.75
  const backMidZ = (WORLD.Z_BACK + -WORLD.RING_OUTER) / 2; // (-9 + -1.25)/2 = -5.125

  const frontDepth = WORLD.RING_OUTER; // 1.25
  const frontMidZ = -WORLD.RING_OUTER / 2; // -0.625

  const topH = Math.abs(WORLD.TUNNEL_Y + WORLD.RING_OUTER); // |-4.2 + 1.25| = 2.95
  const topMidY = -(topH / 2); // -1.475

  const bottomH = Math.abs(WORLD.SOIL_BOTTOM_Y - (WORLD.TUNNEL_Y - WORLD.RING_OUTER)); // |-7 - (-5.45)| = 1.55
  const bottomMidY = (WORLD.SOIL_BOTTOM_Y + (WORLD.TUNNEL_Y - WORLD.RING_OUTER)) / 2; // (-7 + -5.45)/2 = -6.225

  const totalSoilH = Math.abs(WORLD.SOIL_BOTTOM_Y); // 7.0

  return (
    <group>
      {/* 1. Blok belakang penuh (di belakang terowongan, z: -9 .. -1.25) */}
      <mesh position={[0, -totalSoilH / 2, backMidZ]} receiveShadow>
        <boxGeometry args={[totalW, totalSoilH, backDepth]} />
        <meshStandardMaterial map={soilTex} roughness={0.96} />
      </mesh>

      {/* 2. Blok atas terowongan (z: -1.25 .. 0, y: -2.95 .. 0) */}
      <mesh position={[cavityMidX, topMidY, frontMidZ]} receiveShadow>
        <boxGeometry args={[cavityW, topH, frontDepth]} />
        <meshStandardMaterial map={soilTex} roughness={0.96} />
      </mesh>

      {/* 3. Blok bawah terowongan (z: -1.25 .. 0, y: -7.0 .. -5.45) */}
      <mesh position={[cavityMidX, bottomMidMidSafe(bottomMidY), frontDepth / -2]} receiveShadow>
        <boxGeometry args={[cavityW, bottomH, frontDepth]} />
        <meshStandardMaterial map={soilTex} roughness={0.96} />
      </mesh>

      {/* 4. Blok tanah utuh di depan muka galian TBM (x: 9.0 .. 11.0, y: -7 .. 0, z: -1.25 .. 0) */}
      <mesh position={[solidMidX, -totalSoilH / 2, frontMidZ]} receiveShadow>
        <boxGeometry args={[solidW, totalSoilH, frontDepth]} />
        <meshStandardMaterial map={soilTex} roughness={0.96} />
      </mesh>

      {/* Garis batas potongan tepi atas (aksen visual tajam di z = 0) */}
      <mesh position={[0, -0.05, 0.01]}>
        <boxGeometry args={[totalW, 0.1, 0.04]} />
        <meshBasicMaterial color="#1E293B" />
      </mesh>
    </group>
  );
};

function bottomMidMidSafe(val: number) {
  return val;
}

/* ------------------------------------------------------------------ */
/* 4. Cincin Beton Precast Terowongan (Tunnel Lining 3D)              */
/* ------------------------------------------------------------------ */
export const TunnelLining3D: React.FC<{ builtRings: number; ringProgress: number }> = ({
  builtRings,
  ringProgress,
}) => {
  const concreteTex = getConcreteTexture();

  // Terowongan di belakang TBM dari x = WORLD.TBM_X0 (1.5) mundur ke x = WORLD.X_MIN (-11)
  const maxRings = 11;
  const ringWidth = WORLD.RING_WIDTH; // 1.2
  const rOuter = WORLD.RING_OUTER; // 1.25
  const rInner = WORLD.RING_INNER; // 1.05

  const ringIndices = useMemo(() => Array.from({ length: maxRings }, (_, i) => i), []);

  return (
    <group position={[0, WORLD.TUNNEL_Y, WORLD.TUNNEL_Z]}>
      {ringIndices.map((i) => {
        const ringX = WORLD.TBM_X0 - (i + 0.5) * ringWidth;
        const isBuilt = i < builtRings;
        const isAssembling = i === builtRings;

        if (!isBuilt && !isAssembling) return null;

        const scaleY = isAssembling ? Math.max(0.01, ringProgress) : 1;
        const glow = isAssembling && ringProgress > 0.85;

        return (
          <group key={`ring-${i}`} position={[ringX, 0, 0]} scale={[1, scaleY, 1]}>
            {/* Dinding lengkung setengah silinder (buka ke depan +Z agar dalamnya tampak) */}
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[rOuter, rOuter, ringWidth * 0.98, 28, 1, true, Math.PI / 2, Math.PI]} />
              <meshStandardMaterial
                map={concreteTex}
                roughness={0.88}
                side={THREE.DoubleSide}
                emissive={glow ? V30_COLORS.amber : '#000000'}
                emissiveIntensity={glow ? 0.35 : 0}
              />
            </mesh>

            {/* Tulang / sambungan antar segmen melingkar */}
            <mesh position={[ringWidth * 0.48, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[rOuter * 1.01, rOuter * 1.01, 0.05, 24, 1, true, Math.PI / 2, Math.PI]} />
              <meshStandardMaterial color="#475569" side={THREE.DoubleSide} />
            </mesh>

            {/* Lantai track beton dasar terowongan */}
            <mesh position={[0, -rInner + 0.15, -rOuter / 2]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[ringWidth, rOuter]} />
              <meshStandardMaterial color="#64748B" roughness={0.9} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* 5. Kereta MRT Mini Bercahaya (MrtTrain3D)                           */
/* ------------------------------------------------------------------ */
export const MrtTrain3D: React.FC<{ x: number }> = ({ x }) => {
  const carLength = 2.4;
  const carHeight = 1.0;
  const carWidth = 1.1;

  const cars = [-carLength - 0.2, 0, carLength + 0.2];

  return (
    <group position={[x, WORLD.TUNNEL_Y - 0.35, -0.2]}>
      {cars.map((cx, i) => (
        <group key={`mrt-car-${i}`} position={[cx, 0, 0]}>
          {/* Badan gerbong MRT */}
          <mesh castShadow>
            <boxGeometry args={[carLength, carHeight, carWidth]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.3} metalness={0.4} />
          </mesh>

          {/* Garis aksen biru MRT Jakarta */}
          <mesh position={[0, -0.1, carWidth / 2 + 0.01]}>
            <planeGeometry args={[carLength * 0.98, 0.2]} />
            <meshBasicMaterial color="#0284C7" />
          </mesh>
          <mesh position={[0, -0.25, carWidth / 2 + 0.01]}>
            <planeGeometry args={[carLength * 0.98, 0.08]} />
            <meshBasicMaterial color="#F59E0B" />
          </mesh>

          {/* Jendela bercahaya */}
          {[-0.7, 0, 0.7].map((wx, wi) => (
            <mesh key={`win-${wi}`} position={[wx, 0.15, carWidth / 2 + 0.01]}>
              <planeGeometry args={[0.45, 0.35]} />
              <meshBasicMaterial color="#38BDF8" />
            </mesh>
          ))}

          {/* Lampu depan untuk gerbong paling depan */}
          {i === 2 && (
            <group position={[carLength / 2 + 0.02, -0.1, 0]}>
              <mesh position={[0, 0, 0.3]}>
                <boxGeometry args={[0.04, 0.14, 0.2]} />
                <meshBasicMaterial color="#FEF08A" />
              </mesh>
              <mesh position={[0, 0, -0.3]}>
                <boxGeometry args={[0.04, 0.14, 0.2]} />
                <meshBasicMaterial color="#FEF08A" />
              </mesh>
              {/* Berkas cahaya lampu */}
              <mesh position={[1.5, -0.1, 0]} rotation={[0, 0, -Math.PI / 2]}>
                <coneGeometry args={[0.6, 3.0, 16]} />
                <meshBasicMaterial color="#FEF08A" transparent opacity={0.25} />
              </mesh>
            </group>
          )}
        </group>
      ))}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* 6. Lapisan Injeksi Semen Grouting (GroutLayer3D)                   */
/* ------------------------------------------------------------------ */
export const GroutLayer3D: React.FC<{ progress: number; hardened: number }> = ({ progress, hardened }) => {
  if (progress <= 0.01) return null;

  const rOuter = WORLD.RING_OUTER; // 1.25
  const groutThickness = 0.14;
  const length = 2.4;
  const posX = WORLD.TBM_X0 - length / 2;

  // Warna cairan awal cyan-amber -> mengeras abu-abu beton kokoh
  const activeColor = hardened > 0.5 ? '#64748B' : '#38BDF8';
  const emissiveColor = hardened > 0.5 ? '#000000' : '#0284C7';
  const opacity = Math.min(0.85, progress * (0.55 + hardened * 0.3));

  return (
    <group position={[posX, WORLD.TUNNEL_Y, WORLD.TUNNEL_Z]} scale={[progress, 1, 1]}>
      {/* Selubung cincin grouting mengisi celah di luar dinding beton */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry
          args={[rOuter + groutThickness, rOuter + groutThickness, length, 24, 1, true, Math.PI / 2, Math.PI]}
        />
        <meshStandardMaterial
          color={activeColor}
          emissive={emissiveColor}
          emissiveIntensity={hardened > 0.5 ? 0 : 0.4}
          roughness={hardened > 0.5 ? 0.9 : 0.3}
          metalness={hardened > 0.5 ? 0.1 : 0.3}
          transparent
          opacity={opacity}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};
