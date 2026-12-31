import React, { useMemo } from 'react';
import * as THREE from 'three';
import { BackgroundBuildingV4, OrganicTreeV4 } from '../../components/v4';
import { mulberry32, Vec3 } from '../../utils/v4Realism';
import { getStormSkyTexture, getTaipeiAsphaltMaps } from './textures';

/**
 * Partikel hujan & kabut angin topan 100% deterministik (seeded PRNG + murni `frame`).
 * Diadaptasi dari prinsip V4 `DebrisAndDustV4` agar sapuan badai melintas dramatis
 * di luar fasad kaca Taipei 101 tanpa `Math.random()`.
 */
export const StormRainAndWindV4: React.FC<{
  frame: number;
  intensity?: number;
  center?: Vec3;
  spreadX?: number;
  spreadY?: number;
  spreadZ?: number;
  streakCount?: number;
  windDir?: number;
  seed?: number;
}> = ({
  frame,
  intensity = 1,
  center = [0, 12, 0],
  spreadX = 46,
  spreadY = 30,
  spreadZ = 22,
  streakCount = 68,
  windDir = 1,
  seed = 7690,
}) => {
  const streaks = useMemo(() => {
    const rand = mulberry32(seed);
    return Array.from({ length: streakCount }, (_, i) => ({
      id: i,
      x0: (rand() - 0.5) * spreadX,
      y0: (rand() - 0.5) * spreadY,
      z0: (rand() - 0.5) * spreadZ,
      speed: 22 + rand() * 34,
      length: 1.4 + rand() * 2.6,
      opacity: 0.16 + rand() * 0.24,
      isMist: i % 6 === 0,
    }));
  }, [seed, spreadX, spreadY, spreadZ, streakCount]);

  if (intensity <= 0.01) return null;
  const t = frame / 30;

  return (
    <group position={center}>
      {streaks.map((s) => {
        const travelX = ((s.x0 + t * s.speed * windDir * intensity) % spreadX + spreadX) % spreadX - spreadX / 2;
        const travelY = ((s.y0 - t * s.speed * 0.28 * intensity) % spreadY + spreadY) % spreadY - spreadY / 2;
        if (s.isMist) {
          return (
            <mesh
              key={`mist-${s.id}`}
              position={[travelX, travelY, s.z0]}
              scale={[s.length * 1.4, 0.35, 0.6]}
            >
              <dodecahedronGeometry args={[0.9, 0]} />
              <meshBasicMaterial
                color="#CBD5E1"
                transparent
                opacity={s.opacity * 0.38 * intensity}
                depthWrite={false}
              />
            </mesh>
          );
        }
        return (
          <mesh
            key={`rain-${s.id}`}
            position={[travelX, travelY, s.z0]}
            rotation={[0, 0, Math.PI / 2 - 0.22 * windDir]}
          >
            <boxGeometry args={[0.045, s.length * (0.65 + intensity * 0.6), 0.045]} />
            <meshBasicMaterial
              color="#DCEBF8"
              transparent
              opacity={s.opacity * intensity}
              depthWrite={false}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * Lingkungan cakrawala kota Taipei dalam badai topan (STANDAR V4).
 * Wajib memakai `BackgroundBuildingV4` + `OrganicTreeV4` + PBR aspal & kanstin trotoar.
 */
export const TaipeiEnvironment3D: React.FC<{
  visible: boolean;
  frame: number;
  windIntensity?: number;
}> = ({ visible, frame, windIntensity = 1 }) => {
  const skyTex = useMemo(() => getStormSkyTexture(), []);
  const asphaltMaps = useMemo(() => getTaipeiAsphaltMaps(), []);

  if (!visible) return null;

  const cityBuildings: Array<{ pos: Vec3; w: number; h: number; d: number; seed: number; color: string }> = [
    { pos: [-28, 0, -24], w: 11, h: 24, d: 10, seed: 711, color: '#6E7C8B' },
    { pos: [-14, 0, -30], w: 12, h: 31, d: 11, seed: 712, color: '#7D8B99' },
    { pos: [14, 0, -28], w: 12, h: 27, d: 10, seed: 713, color: '#647282' },
    { pos: [30, 0, -22], w: 13, h: 22, d: 11, seed: 714, color: '#748292' },
    { pos: [-38, 0, -8], w: 11, h: 18, d: 12, seed: 715, color: '#697786' },
    { pos: [39, 0, -6], w: 12, h: 20, d: 12, seed: 716, color: '#7B8897' },
    { pos: [-22, 0, -52], w: 16, h: 36, d: 13, seed: 717, color: '#586675' },
    { pos: [2, 0, -58], w: 18, h: 32, d: 14, seed: 718, color: '#526070' },
    { pos: [28, 0, -50], w: 15, h: 39, d: 13, seed: 719, color: '#5C6A79' },
    { pos: [-46, 0, -36], w: 14, h: 28, d: 12, seed: 720, color: '#596776' },
    { pos: [48, 0, -34], w: 15, h: 30, d: 12, seed: 721, color: '#617080' },
  ];

  const trees: Array<{ pos: Vec3; seed: number; scale: number }> = [
    { pos: [-11.5, 0.2, 8.8], seed: 801, scale: 0.72 },
    { pos: [-6.8, 0.2, 9.2], seed: 802, scale: 0.68 },
    { pos: [6.8, 0.2, 9.2], seed: 803, scale: 0.7 },
    { pos: [11.5, 0.2, 8.8], seed: 804, scale: 0.75 },
    { pos: [-15.5, 0.2, -3.5], seed: 805, scale: 0.66 },
    { pos: [15.5, 0.2, -3.5], seed: 806, scale: 0.66 },
  ];

  const lamps: Array<[number, number, number]> = [
    [-9.2, 11.4, 0],
    [9.2, 11.4, Math.PI],
    [-16.5, 11.4, 0],
    [16.5, 11.4, Math.PI],
  ];

  return (
    <group>
      {/* SkyDome badai topan penuh */}
      <mesh position={[0, 18, 0]}>
        <sphereGeometry args={[145, 24, 16]} />
        <meshBasicMaterial map={skyTex} side={THREE.BackSide} />
      </mesh>

      {/* Aspal jalan kota Taipei berbutir PBR */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[240, 240]} />
        <meshStandardMaterial
          map={asphaltMaps.map}
          bumpMap={asphaltMaps.bumpMap}
          bumpScale={0.04}
          roughnessMap={asphaltMaps.roughnessMap}
          roughness={0.86}
          metalness={0.06}
        />
      </mesh>

      {/* Plaza & kanstin trotoar Taipei 101 */}
      <mesh position={[0, 0.1, 0]} receiveShadow castShadow>
        <boxGeometry args={[28, 0.2, 20]} />
        <meshStandardMaterial color="#7C8590" roughness={0.84} />
      </mesh>
      {/* Kanstin tepi trotoar */}
      <mesh position={[0, 0.16, 10.15]} receiveShadow>
        <boxGeometry args={[28.4, 0.14, 0.34]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.78} />
      </mesh>
      {/* Marka jalan boulevard */}
      {[-28, -20, -12, -4, 4, 12, 20, 28].map((lx) => (
        <mesh key={`lane-${lx}`} position={[lx, 0.025, 15.2]}>
          <boxGeometry args={[3.6, 0.02, 0.24]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.72} />
        </mesh>
      ))}

      {/* Cakrawala Gedung Kota Taipei V4 */}
      {cityBuildings.map((b) => (
        <BackgroundBuildingV4
          key={`cb-${b.seed}`}
          position={b.pos}
          width={b.w}
          height={b.h}
          depth={b.d}
          seed={b.seed}
          facadeColor={b.color}
        />
      ))}

      {/* Pepohonan boulevard organik V4 */}
      {trees.map((t) => (
        <OrganicTreeV4 key={`tr-${t.seed}`} position={t.pos} seed={t.seed} scale={t.scale} />
      ))}

      {/* Tiang lampu boulevard tipis */}
      {lamps.map(([lx, lz, rotY], i) => (
        <group key={`lamp-${i}`} position={[lx, 0.2, lz]} rotation={[0, rotY, 0]}>
          <mesh position={[0, 2.2, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.085, 4.4, 6]} />
            <meshStandardMaterial color="#334155" roughness={0.42} metalness={0.72} />
          </mesh>
          <mesh position={[0, 4.35, 0.48]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.95, 6]} />
            <meshStandardMaterial color="#334155" roughness={0.42} metalness={0.72} />
          </mesh>
          <mesh position={[0, 4.26, 0.9]}>
            <boxGeometry args={[0.26, 0.1, 0.44]} />
            <meshStandardMaterial color="#FEF3C7" emissive="#FDE68A" emissiveIntensity={0.65} />
          </mesh>
        </group>
      ))}

      {/* Sapuan angin & hujan badai topan di sekitar menara */}
      <StormRainAndWindV4
        frame={frame}
        intensity={windIntensity}
        center={[0, 26, 4]}
        spreadX={64}
        spreadY={52}
        spreadZ={30}
        streakCount={76}
      />
    </group>
  );
};
