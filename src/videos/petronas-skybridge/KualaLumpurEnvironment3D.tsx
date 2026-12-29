import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getBlueprintGridTexture,
  getCityBuildingTexture,
  getKlccGrassTexture,
  getKlSkyDayTexture,
  getKlSkyGoldenTexture,
  V73_COLORS,
} from './textures';

/**
 * Full Kuala Lumpur Skyline & KLCC Park Environment (V3.5 Architectural Realism).
 * Tropical blue SkyDome transitioning smoothly to Golden Hour in Scene 5,
 * atmospheric fog, lush KLCC Park, Lake Symphony pool (static PBR, NO Reflector),
 * Suria KLCC podium plaza, and low-poly high-rise skyline silhouettes.
 */
export const KualaLumpurEnvironment3D: React.FC<{
  goldenMix: number;
  blueprintMix: number;
}> = ({ goldenMix, blueprintMix }) => {
  const skyDayTex = useMemo(() => getKlSkyDayTexture(), []);
  const skyGoldenTex = useMemo(() => getKlSkyGoldenTexture(), []);
  const grassTex = useMemo(() => getKlccGrassTexture(), []);
  const cityTex = useMemo(() => getCityBuildingTexture(), []);
  const blueprintTex = useMemo(() => getBlueprintGridTexture(), []);

  // Surrounding KLCC high-rise skyline towers arranged cleanly behind & flanking the twin towers
  const skylineTowers: [number, number, number, number, number, string][] = useMemo(
    () => [
      // [x, z, w, d, h, tint]
      [-74, -68, 16, 16, 48, '#6B8299'],
      [-54, -78, 14, 14, 62, '#7D95AB'],
      [-38, -88, 15, 13, 44, '#60768B'],
      [-18, -96, 18, 14, 52, '#70869C'],
      [4, -104, 14, 14, 68, '#5E758C'],
      [26, -92, 16, 14, 46, '#798FA5'],
      [46, -84, 15, 15, 58, '#698096'],
      [66, -72, 17, 15, 42, '#7C93AA'],
      [88, -62, 16, 16, 54, '#667D92'],
      [-92, -40, 14, 14, 36, '#6E859A'],
      [-86, -12, 15, 13, 30, '#788FA4'],
      [90, -34, 15, 15, 38, '#6C8297'],
      [84, -4, 14, 14, 32, '#7A90A6'],
      [-58, -48, 12, 12, 28, '#5D7489'],
      [56, -50, 12, 12, 34, '#5E748A'],
    ],
    []
  );

  // Low-poly tropical rain trees lining KLCC Park (away from camera center view)
  const parkTrees: [number, number, number][] = useMemo(
    () => [
      [-32, 22, 1.3],
      [-24, 28, 1.15],
      [-14, 33, 1.1],
      [14, 33, 1.15],
      [24, 27, 1.25],
      [34, 20, 1.35],
      [-38, 10, 1.2],
      [38, 10, 1.25],
      [-28, -22, 1.3],
      [28, -22, 1.3],
      [-6, -24, 1.1],
      [8, -24, 1.1],
    ],
    []
  );

  const cityTint = useMemo(
    () => new THREE.Color('#FFFFFF').lerp(new THREE.Color('#F3CFA7'), goldenMix * 0.65),
    [goldenMix]
  );

  const grassColor = useMemo(
    () => new THREE.Color('#FFFFFF').lerp(new THREE.Color('#E8C99A'), goldenMix * 0.35),
    [goldenMix]
  );

  return (
    <group>
      {/* SkyDome — Day Tropical Kuala Lumpur */}
      <mesh position={[0, 32, 0]}>
        <sphereGeometry args={[260, 28, 18]} />
        <meshBasicMaterial map={skyDayTex} side={THREE.BackSide} />
      </mesh>
      {/* SkyDome — Golden Hour Overlay (Scene 5) */}
      {goldenMix > 0.01 && (
        <mesh position={[0, 32, 0]}>
          <sphereGeometry args={[254, 28, 18]} />
          <meshBasicMaterial
            map={skyGoldenTex}
            side={THREE.BackSide}
            transparent
            opacity={goldenMix}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* KL City Ground Plane extending cleanly to fog horizon */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, -10]} receiveShadow>
        <planeGeometry args={[460, 460]} />
        <meshStandardMaterial color={goldenMix > 0.25 ? '#6B747E' : '#586775'} roughness={0.94} />
      </mesh>

      {/* Lush KLCC Park Lawn */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 4]} receiveShadow>
        <planeGeometry args={[128, 96]} />
        <meshStandardMaterial map={grassTex} color={grassColor} roughness={0.92} />
      </mesh>

      {/* Suria KLCC Plaza Stone Apron directly beneath Twin Towers */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <boxGeometry args={[52, 0.16, 26]} />
        <meshStandardMaterial color={V73_COLORS.plazaStone} roughness={0.78} />
      </mesh>

      {/* Lake Symphony Reflecting Pool (static PBR water, zero Reflector cost) */}
      <mesh position={[0, 0.06, 23]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[44, 15]} />
        <meshStandardMaterial
          color={goldenMix > 0.3 ? '#8C7A68' : V73_COLORS.poolWater}
          roughness={0.22}
          metalness={0.28}
        />
      </mesh>
      {/* Pool stone coping rim */}
      <mesh position={[0, 0.14, 15.3]}>
        <boxGeometry args={[44.8, 0.18, 0.6]} />
        <meshStandardMaterial color="#DCD5C9" roughness={0.76} />
      </mesh>
      <mesh position={[0, 0.14, 30.7]}>
        <boxGeometry args={[44.8, 0.18, 0.6]} />
        <meshStandardMaterial color="#DCD5C9" roughness={0.76} />
      </mesh>

      {/* Surrounding Kuala Lumpur Skyline Silhouettes */}
      {skylineTowers.map(([tx, tz, tw, td, th, tint], idx) => (
        <group key={`kl-bldg-${idx}`} position={[tx, 0, tz]}>
          <mesh position={[0, th / 2, 0]} receiveShadow>
            <boxGeometry args={[tw, th, td]} />
            <meshStandardMaterial
              map={cityTex}
              color={new THREE.Color(tint).multiply(cityTint)}
              roughness={0.55}
              metalness={0.32}
            />
          </mesh>
          {/* Rooftop parapet cap */}
          <mesh position={[0, th + 0.6, 0]}>
            <boxGeometry args={[tw * 0.86, 1.2, td * 0.86]} />
            <meshStandardMaterial color="#475569" roughness={0.62} metalness={0.38} />
          </mesh>
        </group>
      ))}

      {/* Tropical KLCC Park Trees */}
      {parkTrees.map(([tx, tz, s], idx) => (
        <group key={`park-tree-${idx}`} position={[tx, 0, tz]} scale={s}>
          <mesh position={[0, 1.5, 0]} castShadow>
            <cylinderGeometry args={[0.22, 0.34, 3.0, 6]} />
            <meshStandardMaterial color="#5B422E" roughness={0.92} />
          </mesh>
          <mesh position={[0, 3.9, 0]} castShadow>
            <dodecahedronGeometry args={[1.9, 0]} />
            <meshStandardMaterial color={V73_COLORS.parkGrass} roughness={0.86} />
          </mesh>
          <mesh position={[0.7, 3.4, 0.4]} castShadow>
            <dodecahedronGeometry args={[1.25, 0]} />
            <meshStandardMaterial color={V73_COLORS.parkGrassDark} roughness={0.88} />
          </mesh>
        </group>
      ))}

      {/* Subtle Floating Blueprint Schematic Backdrop for Scene 5 Closing */}
      {blueprintMix > 0.02 && (
        <group position={[0, 38.5, -14]}>
          <mesh>
            <planeGeometry args={[52, 34]} />
            <meshBasicMaterial
              map={blueprintTex}
              transparent
              opacity={blueprintMix * 0.36}
              depthWrite={false}
            />
          </mesh>
          {/* Crisp blueprint outer frame lines */}
          <mesh position={[0, 17.0, 0.05]}>
            <boxGeometry args={[52.4, 0.22, 0.06]} />
            <meshBasicMaterial color={V73_COLORS.blueprintCyan} transparent opacity={blueprintMix * 0.78} />
          </mesh>
          <mesh position={[0, -17.0, 0.05]}>
            <boxGeometry args={[52.4, 0.22, 0.06]} />
            <meshBasicMaterial color={V73_COLORS.blueprintCyan} transparent opacity={blueprintMix * 0.78} />
          </mesh>
          <mesh position={[-26.1, 0, 0.05]}>
            <boxGeometry args={[0.22, 34.2, 0.06]} />
            <meshBasicMaterial color={V73_COLORS.blueprintCyan} transparent opacity={blueprintMix * 0.78} />
          </mesh>
          <mesh position={[26.1, 0, 0.05]}>
            <boxGeometry args={[0.22, 34.2, 0.06]} />
            <meshBasicMaterial color={V73_COLORS.blueprintCyan} transparent opacity={blueprintMix * 0.78} />
          </mesh>
        </group>
      )}
    </group>
  );
};
