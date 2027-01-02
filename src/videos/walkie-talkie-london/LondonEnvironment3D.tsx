import React, { useMemo } from 'react';
import {
  BackgroundBuildingV4,
  FakeAoShadow,
  HumanScaleSilhouetteV4,
  OrganicTreeV4,
} from '../../components/v4';
import { createPbrMaterialMaps, mulberry32 } from '../../utils/v4Realism';
import { WT_STREET } from './optics';
import {
  createLondonBrickTexture,
  createLondonPavingTexture,
  V77_COLORS,
} from './textures';

export interface LondonEnvironment3DProps {
  /** Hide the foreground (+Z) side buildings/trees during S3 side-profile optics diagram for crystal-clear view. */
  profileMode?: boolean;
  /** Show sizzling fried egg on opposite sidewalk (subtle visual story detail). */
  showFriedEgg?: boolean;
  /** Optional heat intensity 0..1 to warm sidewalk glow slightly. */
  heat01?: number;
}

/**
 * Seamless infinite London street environment (Eastcheap / Fenchurch Street)
 * extending far into atmospheric fog — ZERO diorama square base board (ep76 lesson #1)!
 */
export const LondonEnvironment3D: React.FC<LondonEnvironment3DProps> = ({
  profileMode = false,
  showFriedEgg = true,
  heat01 = 0.5,
}) => {
  const asphaltMaps = useMemo(
    () =>
      createPbrMaterialMaps('asphalt', {
        repeatX: 4,
        repeatY: 38,
        seed: 7751,
        tintHex: V77_COLORS.asphalt,
      }),
    [],
  );

  const groundMaps = useMemo(
    () =>
      createPbrMaterialMaps('asphalt', {
        repeatX: 30,
        repeatY: 30,
        seed: 7752,
        tintHex: '#474D56',
      }),
    [],
  );

  const pavingTex = useMemo(() => createLondonPavingTexture(4, 24), []);
  const brickA = useMemo(() => createLondonBrickTexture(V77_COLORS.brickLondonA, 7761), []);
  const brickB = useMemo(() => createLondonBrickTexture(V77_COLORS.brickLondonB, 7762), []);
  const brickC = useMemo(() => createLondonBrickTexture(V77_COLORS.brickLondonC, 7763), []);

  // Deterministic surrounding skyline towers (East London / City of London context)
  const bgTowers = useMemo(() => {
    const rand = mulberry32(7788);
    const items: Array<{
      id: number;
      pos: [number, number, number];
      w: number;
      h: number;
      d: number;
      color: string;
      seed: number;
    }> = [];
    const palette = ['#8FA0B2', '#7E90A3', '#9BA9B8', '#8998A8', '#A5B1BD'];

    // Deep skyline behind Walkie-Talkie (-X)
    const backCoords: [number, number, number, number, number][] = [
      [-48, -28, 16, 46, 15],
      [-52, -4, 15, 38, 18],
      [-46, 22, 14, 42, 14],
      [-68, -16, 18, 56, 16],
      [-70, 12, 17, 50, 16],
      [-32, -46, 16, 36, 15],
      [-14, -52, 18, 40, 14],
      [8, -56, 16, 44, 16],
      [30, -52, 18, 34, 16],
      [48, -32, 16, 32, 16],
      [48, -4, 15, 28, 18],
      [46, 24, 16, 34, 16],
      [-34, -76, 22, 62, 18],
      [-4, -84, 20, 58, 20],
      [26, -80, 22, 48, 18],
    ];

    backCoords.forEach(([x, z, w, h, d], idx) => {
      items.push({
        id: idx,
        pos: [x, 0, z],
        w,
        h,
        d,
        color: palette[Math.floor(rand() * palette.length)],
        seed: 7800 + idx * 17,
      });
    });

    // Forward (+Z) skyline only outside profileMode so camera never gets occluded
    if (!profileMode) {
      const fwdCoords: [number, number, number, number, number][] = [
        [-30, 52, 16, 30, 14],
        [24, 54, 16, 28, 15],
        [-50, 46, 18, 40, 16],
        [46, 48, 17, 36, 16],
      ];
      fwdCoords.forEach(([x, z, w, h, d], idx) => {
        items.push({
          id: 100 + idx,
          pos: [x, 0, z],
          w,
          h,
          d,
          color: palette[Math.floor(rand() * palette.length)],
          seed: 7900 + idx * 19,
        });
      });
    }
    return items;
  }, [profileMode]);

  // Opposite Eastcheap brick storefronts (shifted back past sidewalk so they frame nicely without blocking rays!)
  const brickBlocks = useMemo(
    () => [
      { id: 0, x: 14.2, z: -26, w: 9.2, h: 14.5, d: 12.0, tex: brickA },
      { id: 1, x: 14.2, z: -13.5, w: 9.2, h: 16.0, d: 12.2, tex: brickB },
      { id: 2, x: 14.2, z: -1.0, w: 9.2, h: 13.8, d: 11.8, tex: brickC },
      { id: 3, x: 14.2, z: 11.5, w: 9.2, h: 15.2, d: 12.2, tex: brickA },
      ...(profileMode
        ? []
        : [{ id: 4, x: 14.2, z: 24.0, w: 9.2, h: 14.0, d: 12.0, tex: brickB }]),
    ],
    [brickA, brickB, brickC, profileMode],
  );

  // Classic London street lamp posts mounted tightly on sidewalk curb (Y = 0.16)
  const lampPositions: [number, number, number][] = [
    [-4.45, WT_STREET.sidewalkY, -10.5],
    [-4.45, WT_STREET.sidewalkY, 10.5],
    [4.45, WT_STREET.sidewalkY, -7.8],
    ...(profileMode ? [] : [[4.45, WT_STREET.sidewalkY, 7.8] as [number, number, number]]),
  ];

  const streetLength = 340;
  const roadWidth = WT_STREET.oppositeCurbX - WT_STREET.towerCurbX; // 8.0m

  return (
    <group>
      {/* Massive continuous urban ground plane seamlessly fading into London fog (NO square diorama base!) */}
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[480, 480]} />
        <meshStandardMaterial
          map={groundMaps.map}
          roughnessMap={groundMaps.roughnessMap}
          color="#636972"
          roughness={0.94}
        />
      </mesh>

      {/* Main Two-Lane Eastcheap Asphalt Road extending smoothly into fog */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[roadWidth, streetLength]} />
        <meshStandardMaterial
          map={asphaltMaps.map}
          bumpMap={asphaltMaps.bumpMap}
          bumpScale={0.04}
          roughnessMap={asphaltMaps.roughnessMap}
          roughness={0.9}
        />
      </mesh>

      {/* Dashed center lane markings */}
      {Array.from({ length: 24 }, (_, i) => {
        const z = -92 + i * 8;
        return (
          <mesh key={`dash-${i}`} position={[0, 0.012, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.16, 3.6]} />
            <meshBasicMaterial color="#E5E7EB" transparent opacity={0.78} />
          </mesh>
        );
      })}

      {/* Signature London double-yellow curb parking lines along both edges */}
      {[-3.62, -3.44, 3.44, 3.62].map((lx, idx) => (
        <mesh key={`dy-${idx}`} position={[lx, 0.013, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.1, streetLength * 0.7]} />
          <meshBasicMaterial color={V77_COLORS.yellowLine} transparent opacity={0.85} />
        </mesh>
      ))}

      {/* West Sidewalk & Plaza beneath Walkie-Talkie (tightly seated on Y=0..0.16) */}
      <mesh position={[-12.5, WT_STREET.sidewalkY * 0.5, 0]} receiveShadow>
        <boxGeometry args={[17.0, WT_STREET.sidewalkY, streetLength]} />
        <meshStandardMaterial map={pavingTex} roughness={0.88} />
      </mesh>
      {/* West granite kerb */}
      <mesh position={[WT_STREET.towerCurbX - 0.12, WT_STREET.sidewalkY * 0.5 + 0.01, 0]} receiveShadow>
        <boxGeometry args={[0.24, WT_STREET.sidewalkY + 0.02, streetLength]} />
        <meshStandardMaterial color={V77_COLORS.kerb} roughness={0.84} />
      </mesh>

      {/* East Opposite Sidewalk (where egg fries & pedestrians walk) */}
      <mesh position={[9.2, WT_STREET.sidewalkY * 0.5, 0]} receiveShadow>
        <boxGeometry args={[10.4, WT_STREET.sidewalkY, streetLength]} />
        <meshStandardMaterial map={pavingTex} roughness={0.88} />
      </mesh>
      {/* East granite kerb */}
      <mesh position={[WT_STREET.oppositeCurbX + 0.12, WT_STREET.sidewalkY * 0.5 + 0.01, 0]} receiveShadow>
        <boxGeometry args={[0.24, WT_STREET.sidewalkY + 0.02, streetLength]} />
        <meshStandardMaterial color={V77_COLORS.kerb} roughness={0.84} />
      </mesh>
      <FakeAoShadow
        position={[WT_STREET.oppositeCurbX - 0.18, 0.012, 0]}
        width={0.65}
        depth={70}
        mode="linear"
        opacity={0.36}
      />

      {/* Sizzling fried egg & small cast-iron skillet prop on opposite sidewalk */}
      {showFriedEgg && (
        <group position={[5.15, WT_STREET.sidewalkY, 1.35]}>
          <FakeAoShadow position={[0, 0.012, 0]} width={0.82} depth={0.82} opacity={0.48} />
          {/* Cast-iron skillet pan sitting flat */}
          <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.32, 0.27, 0.08, 16]} />
            <meshStandardMaterial color="#1F242B" roughness={0.58} metalness={0.65} />
          </mesh>
          <mesh position={[0.42, 0.06, 0]} rotation={[0, 0, -0.08]}>
            <boxGeometry args={[0.36, 0.035, 0.07]} />
            <meshStandardMaterial color="#1F242B" roughness={0.58} metalness={0.65} />
          </mesh>
          {/* Egg white */}
          <mesh position={[-0.02, 0.085, 0.01]} scale={[1.1, 0.25, 0.92]}>
            <sphereGeometry args={[0.18, 12, 8]} />
            <meshStandardMaterial color="#FAF8F2" roughness={0.35} />
          </mesh>
          {/* Bright sunny-side-up yolk */}
          <mesh position={[0.02, 0.105, -0.02]} scale={[1, 0.55, 1]}>
            <sphereGeometry args={[0.075, 10, 8]} />
            <meshStandardMaterial
              color="#F59E0B"
              emissive="#F59E0B"
              emissiveIntensity={0.18 + heat01 * 0.22}
              roughness={0.22}
            />
          </mesh>
        </group>
      )}

      {/* Opposite London Victorian / brick buildings */}
      {!profileMode &&
        brickBlocks.map((b) => (
          <group key={`bk-${b.id}`} position={[b.x, WT_STREET.sidewalkY, b.z]}>
            <FakeAoShadow
              position={[-b.w * 0.5 - 0.15, 0.015, 0]}
              width={1.2}
              depth={b.d + 0.8}
              opacity={0.45}
            />
            <mesh position={[0, b.h * 0.5, 0]} castShadow receiveShadow>
              <boxGeometry args={[b.w, b.h, b.d]} />
              <meshStandardMaterial map={b.tex} roughness={0.82} metalness={0.06} />
            </mesh>
            {/* Dark stone roof cornice */}
            <mesh position={[0, b.h + 0.28, 0]} castShadow>
              <boxGeometry args={[b.w + 0.4, 0.56, b.d + 0.4]} />
              <meshStandardMaterial color="#4D5057" roughness={0.88} />
            </mesh>
          </group>
        ))}

      {/* Street trees using OrganicTreeV4 (NEVER sphere/icosahedron balls!) */}
      <OrganicTreeV4 position={[-6.0, WT_STREET.sidewalkY, -13.5]} seed={771} scale={1.1} />
      {!profileMode && (
        <>
          <OrganicTreeV4 position={[-6.0, WT_STREET.sidewalkY, 13.8]} seed={772} scale={1.05} />
          <OrganicTreeV4 position={[6.5, WT_STREET.sidewalkY, -9.5]} seed={773} scale={0.92} />
        </>
      )}

      {/* Classic London street lamps tightly seated on sidewalk */}
      {lampPositions.map((lp, idx) => (
        <group key={`lp-${idx}`} position={lp}>
          <FakeAoShadow position={[0, 0.012, 0]} width={0.9} depth={0.9} opacity={0.4} />
          <mesh position={[0, 0.35, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.19, 0.7, 8]} />
            <meshStandardMaterial color="#1F2937" roughness={0.45} metalness={0.78} />
          </mesh>
          <mesh position={[0, 2.55, 0]} castShadow>
            <cylinderGeometry args={[0.065, 0.1, 3.8, 8]} />
            <meshStandardMaterial color="#1F2937" roughness={0.45} metalness={0.78} />
          </mesh>
          <mesh position={[0, 4.55, 0]}>
            <cylinderGeometry args={[0.22, 0.12, 0.36, 6]} />
            <meshStandardMaterial color="#374151" roughness={0.4} metalness={0.75} />
          </mesh>
          <mesh position={[0, 4.55, 0]}>
            <sphereGeometry args={[0.14, 8, 6]} />
            <meshStandardMaterial color="#FEF3C7" emissive="#FDE68A" emissiveIntensity={0.28} />
          </mesh>
        </group>
      ))}

      {/* Proportional human silhouettes as instant scale anchors beside the car & tower */}
      <HumanScaleSilhouetteV4
        position={[5.75, WT_STREET.sidewalkY, 2.3]}
        rotationY={-1.85}
        color="#1E293B"
      />
      <HumanScaleSilhouetteV4
        position={[-6.4, WT_STREET.sidewalkY, 3.2]}
        rotationY={1.1}
        color="#334155"
      />

      {/* Surrounding City of London background towers fading cleanly into atmospheric fog */}
      {bgTowers.map((t) => (
        <BackgroundBuildingV4
          key={`bgt-${t.id}`}
          position={t.pos}
          width={t.w}
          height={t.h}
          depth={t.d}
          seed={t.seed}
          facadeColor={t.color}
        />
      ))}
    </group>
  );
};
