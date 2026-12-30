import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  RIVER_SPAN_X,
  RIVER_Y,
  T1_BAY,
  T1_COUNT,
  T1_DECK_Y,
  T2_DECK_Y,
  T3_SPECUS_TOP_Y,
} from './constants';
import {
  getBlueprintGridTexture,
  getLimestoneCliffTexture,
  getMedSkyDayTexture,
  getMedSkyGoldenTexture,
  getRiverWaterTexture,
  getTerrainGrassTexture,
  V74_COLORS,
} from './textures';

/**
 * Full outdoor Mediterranean Gardon River valley environment (V3.5 Architectural Realism).
 * SkyDome (Day -> Golden Hour crossfade), atmospheric fog, stratified Provence limestone cliffs,
 * pine/cypress forested hills, sparkling Gardon River (static PBR + animated UV, NO Reflector),
 * and subtle architectural blueprint arch geometry backdrop in Scene 5.
 */
export const GardonValleyEnvironment3D: React.FC<{
  frame: number;
  goldenMix: number;
  blueprintMix: number;
  skyCenterY?: number;
}> = ({ frame, goldenMix, blueprintMix, skyCenterY = 18 }) => {
  const skyDayTex = useMemo(() => getMedSkyDayTexture(), []);
  const skyGoldenTex = useMemo(() => getMedSkyGoldenTexture(), []);
  const cliffTex = useMemo(() => getLimestoneCliffTexture(), []);
  const grassTex = useMemo(() => getTerrainGrassTexture(), []);
  const blueprintTex = useMemo(() => getBlueprintGridTexture(), []);

  // Clone river texture so UV offset animation never mutates shared cached instance
  const riverTex = useMemo(() => {
    const t = getRiverWaterTexture().clone();
    t.needsUpdate = true;
    t.repeat.set(2, 6);
    return t;
  }, []);
  riverTex.offset.y = -(frame * 0.0045) % 1;

  // Low-poly Mediterranean umbrella pines & tall slender cypress trees across banks & cliffs
  const trees = useMemo<Array<{ x: number; y: number; z: number; s: number; cypress: boolean }>>(
    () => [
      // Left bank foreground & mid-ground
      { x: -21, y: 2.2, z: 16, s: 1.25, cypress: false },
      { x: -26, y: 4.5, z: 10, s: 1.35, cypress: true },
      { x: -29, y: 8.2, z: 4, s: 1.4, cypress: false },
      { x: -34, y: 12.4, z: -8, s: 1.5, cypress: true },
      { x: -24, y: 5.5, z: -16, s: 1.3, cypress: false },
      { x: -38, y: 15.0, z: -24, s: 1.65, cypress: false },
      { x: -20, y: 3.1, z: 24, s: 1.15, cypress: true },
      // Right bank foreground & mid-ground
      { x: 20, y: 2.0, z: 14, s: 1.2, cypress: false },
      { x: 25, y: 4.8, z: 9, s: 1.35, cypress: true },
      { x: 30, y: 9.0, z: -3, s: 1.45, cypress: false },
      { x: 35, y: 13.0, z: -14, s: 1.55, cypress: true },
      { x: 23, y: 4.2, z: -18, s: 1.25, cypress: false },
      { x: 40, y: 16.0, z: -26, s: 1.7, cypress: false },
      { x: 22, y: 3.0, z: 26, s: 1.1, cypress: true },
      // Distant gorge slopes behind aqueduct
      { x: -16, y: 9.5, z: -42, s: 1.6, cypress: false },
      { x: 14, y: 8.8, z: -46, s: 1.55, cypress: false },
      { x: -2, y: 13.5, z: -64, s: 1.9, cypress: false },
      { x: -32, y: 18.0, z: -56, s: 1.8, cypress: true },
      { x: 34, y: 17.0, z: -52, s: 1.8, cypress: true },
    ],
    []
  );

  // Pebble/rock boulders along the gravel riverbanks
  const boulders = useMemo<Array<{ x: number; y: number; z: number; sx: number; sy: number; sz: number }>>(
    () => [
      { x: -14.2, y: 0.35, z: 10.5, sx: 2.2, sy: 0.9, sz: 1.8 },
      { x: -13.0, y: 0.25, z: 19.0, sx: 1.7, sy: 0.7, sz: 1.4 },
      { x: -14.5, y: 0.4, z: -7.5, sx: 2.5, sy: 1.0, sz: 2.0 },
      { x: 13.8, y: 0.32, z: 8.2, sx: 2.1, sy: 0.85, sz: 1.6 },
      { x: 13.1, y: 0.28, z: 17.5, sx: 1.8, sy: 0.75, sz: 1.5 },
      { x: 14.8, y: 0.42, z: -9.0, sx: 2.6, sy: 1.1, sz: 2.1 },
    ],
    []
  );

  const halfBridge = (T1_COUNT * T1_BAY) / 2;

  const waterTint = useMemo(
    () => new THREE.Color('#FFFFFF').lerp(new THREE.Color('#E8B480'), goldenMix * 0.45),
    [goldenMix]
  );
  const rockTint = useMemo(
    () => new THREE.Color('#FFFFFF').lerp(new THREE.Color('#F2C899'), goldenMix * 0.42),
    [goldenMix]
  );

  return (
    <group>
      {/* SkyDome — Day */}
      <mesh position={[0, skyCenterY, 0]}>
        <sphereGeometry args={[280, 28, 18]} />
        <meshBasicMaterial map={skyDayTex} side={THREE.BackSide} />
      </mesh>
      {/* SkyDome — Golden Hour (Scene 5) */}
      {goldenMix > 0.01 && (
        <mesh position={[0, skyCenterY, 0]}>
          <sphereGeometry args={[274, 28, 18]} />
          <meshBasicMaterial
            map={skyGoldenTex}
            side={THREE.BackSide}
            transparent
            opacity={goldenMix}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Valley Ground Plane stretching to atmospheric fog horizon */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.9, -20]} receiveShadow>
        <planeGeometry args={[460, 460]} />
        <meshStandardMaterial map={grassTex} color={rockTint} roughness={0.94} />
      </mesh>

      {/* Sparkling Turquoise Gardon River Channel */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, RIVER_Y, -6]} receiveShadow>
        <planeGeometry args={[RIVER_SPAN_X, 220]} />
        <meshStandardMaterial
          map={riverTex}
          color={waterTint}
          roughness={0.22}
          metalness={0.18}
        />
      </mesh>

      {/* Left & Right Gravel Riverbanks */}
      <mesh position={[-RIVER_SPAN_X / 2 - 4.5, 0.25, -4]} rotation={[0, 0, -0.14]} receiveShadow>
        <boxGeometry args={[12, 1.4, 200]} />
        <meshStandardMaterial color="#C8B99B" roughness={0.92} />
      </mesh>
      <mesh position={[RIVER_SPAN_X / 2 + 4.5, 0.25, -4]} rotation={[0, 0, 0.14]} receiveShadow>
        <boxGeometry args={[12, 1.4, 200]} />
        <meshStandardMaterial color="#C8B99B" roughness={0.92} />
      </mesh>

      {/* Left Limestone Cliff / Gorge Abutment cradling the aqueduct */}
      <group position={[-halfBridge - 14, 0, -2]}>
        <mesh position={[0, 14, 0]} castShadow receiveShadow>
          <boxGeometry args={[34, 30, 38]} />
          <meshStandardMaterial map={cliffTex} color={rockTint} roughness={0.94} />
        </mesh>
        {/* Stepped upper green plateau cap */}
        <mesh position={[-3, 29.4, 0]} receiveShadow>
          <boxGeometry args={[36, 1.4, 40]} />
          <meshStandardMaterial map={grassTex} color={rockTint} roughness={0.95} />
        </mesh>
        {/* Forward sloping cliff shoulder */}
        <mesh position={[14, 6.5, 22]} rotation={[0.18, 0.25, -0.12]} castShadow receiveShadow>
          <dodecahedronGeometry args={[11, 1]} />
          <meshStandardMaterial map={cliffTex} color={rockTint} roughness={0.95} />
        </mesh>
      </group>

      {/* Right Limestone Cliff / Gorge Abutment cradling the aqueduct */}
      <group position={[halfBridge + 14, 0, -2]}>
        <mesh position={[0, 14, 0]} castShadow receiveShadow>
          <boxGeometry args={[34, 30, 38]} />
          <meshStandardMaterial map={cliffTex} color={rockTint} roughness={0.94} />
        </mesh>
        <mesh position={[3, 29.4, 0]} receiveShadow>
          <boxGeometry args={[36, 1.4, 40]} />
          <meshStandardMaterial map={grassTex} color={rockTint} roughness={0.95} />
        </mesh>
        <mesh position={[-14, 6.2, 22]} rotation={[0.14, -0.22, 0.14]} castShadow receiveShadow>
          <dodecahedronGeometry args={[10.5, 1]} />
          <meshStandardMaterial map={cliffTex} color={rockTint} roughness={0.95} />
        </mesh>
      </group>

      {/* Rolling Distant Provence Hills behind the gorge */}
      <mesh position={[-42, 8, -78]} scale={[1.8, 0.85, 1.2]} receiveShadow>
        <dodecahedronGeometry args={[28, 1]} />
        <meshStandardMaterial map={grassTex} color="#5E7A4B" roughness={0.95} />
      </mesh>
      <mesh position={[38, 10, -86]} scale={[2.0, 0.9, 1.3]} receiveShadow>
        <dodecahedronGeometry args={[30, 1]} />
        <meshStandardMaterial map={grassTex} color="#627E4E" roughness={0.95} />
      </mesh>
      <mesh position={[2, 12, -112]} scale={[2.6, 0.85, 1.2]} receiveShadow>
        <dodecahedronGeometry args={[32, 1]} />
        <meshStandardMaterial map={grassTex} color="#728B62" roughness={0.95} />
      </mesh>

      {/* Riverbank Limestone Boulders */}
      {boulders.map((b, i) => (
        <mesh
          key={`boulder-${i}`}
          position={[b.x, b.y, b.z]}
          scale={[b.sx, b.sy, b.sz]}
          castShadow
          receiveShadow
        >
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial map={cliffTex} color={rockTint} roughness={0.92} />
        </mesh>
      ))}

      {/* Mediterranean Pines & Slender Cypresses */}
      {trees.map((tr, i) => (
        <group key={`tree-${i}`} position={[tr.x, tr.y, tr.z]} scale={tr.s}>
          <mesh position={[0, 1.2, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.28, 2.4, 6]} />
            <meshStandardMaterial color="#593E28" roughness={0.94} />
          </mesh>
          {tr.cypress ? (
            <mesh position={[0, 3.8, 0]} castShadow>
              <coneGeometry args={[0.92, 4.6, 7]} />
              <meshStandardMaterial color="#2E4C2D" roughness={0.9} />
            </mesh>
          ) : (
            <>
              <mesh position={[0, 2.9, 0]} scale={[1.35, 0.7, 1.25]} castShadow>
                <dodecahedronGeometry args={[1.55, 0]} />
                <meshStandardMaterial color={V74_COLORS.pineGreen} roughness={0.88} />
              </mesh>
              <mesh position={[0.6, 2.55, 0.4]} scale={[1.0, 0.65, 1.0]} castShadow>
                <dodecahedronGeometry args={[1.15, 0]} />
                <meshStandardMaterial color={V74_COLORS.oliveGreen} roughness={0.9} />
              </mesh>
            </>
          )}
        </group>
      ))}

      {/* Subtle Floating Blueprint Schematic Backdrop for Scene 5 Golden Hour Closing */}
      {blueprintMix > 0.02 && (
        <group position={[0, T3_SPECUS_TOP_Y * 0.56, -12.5]}>
          <mesh>
            <planeGeometry args={[64, 34]} />
            <meshBasicMaterial
              map={blueprintTex}
              transparent
              opacity={blueprintMix * 0.34}
              depthWrite={false}
            />
          </mesh>
          {/* Crisp blueprint outer frame */}
          <mesh position={[0, 17, 0.06]}>
            <boxGeometry args={[64.4, 0.24, 0.06]} />
            <meshBasicMaterial color={V74_COLORS.blueprintCyan} transparent opacity={blueprintMix * 0.8} />
          </mesh>
          <mesh position={[0, -17, 0.06]}>
            <boxGeometry args={[64.4, 0.24, 0.06]} />
            <meshBasicMaterial color={V74_COLORS.blueprintCyan} transparent opacity={blueprintMix * 0.8} />
          </mesh>
          {/* Horizontal elevation datum guide lines aligned with Tier 1 & Tier 2 cornices */}
          <mesh position={[0, T1_DECK_Y - T3_SPECUS_TOP_Y * 0.56, 0.08]}>
            <boxGeometry args={[62, 0.14, 0.05]} />
            <meshBasicMaterial color="#BAE6FD" transparent opacity={blueprintMix * 0.65} />
          </mesh>
          <mesh position={[0, T2_DECK_Y - T3_SPECUS_TOP_Y * 0.56, 0.08]}>
            <boxGeometry args={[62, 0.14, 0.05]} />
            <meshBasicMaterial color="#BAE6FD" transparent opacity={blueprintMix * 0.65} />
          </mesh>
        </group>
      )}
    </group>
  );
};
