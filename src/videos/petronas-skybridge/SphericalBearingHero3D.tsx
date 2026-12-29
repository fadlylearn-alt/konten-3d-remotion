import React, { useMemo } from 'react';
import * as THREE from 'three';
import { BEARING_BALL_RADIUS, BEARING_CENTER_Y } from './constants';
import {
  getBrushedSteelTexture,
  getDarkStructuralSteelTexture,
  getMachinedBallTexture,
  V73_COLORS,
} from './textures';

/**
 * Hero Scene 1 — Central Spherical Bearing ("Bantalan Bola Raksasa")
 * Located at (0, BEARING_CENTER_Y, 0) where the twin inclined arch legs from Floor 29 meet
 * directly beneath the center of the Petronas Skybridge.
 *
 * True Front-Open Cutaway:
 * When `cutawayMix` approaches 1, the front half-shell of the steel saddle housing glides forward
 * and fades out cleanly, exposing the forged machined spherical bearing ball, bronze PTFE liner,
 * bolted upper saddle flanges, and heavy lower Y-node cradle. Zero Z-fighting (offsets >= 0.03).
 */
export const SphericalBearingHero3D: React.FC<{
  frame: number;
  cutawayMix: number;
  rotZ: number;
  rotX: number;
  highlightMix: number;
}> = ({ frame, cutawayMix, rotZ, rotX, highlightMix }) => {
  const ballTex = useMemo(() => getMachinedBallTexture(), []);
  const steelTex = useMemo(() => getBrushedSteelTexture(), []);
  const darkTex = useMemo(() => getDarkStructuralSteelTexture(), []);

  // Hex bolt ring positions around upper & lower flange collars
  const bolts = useMemo(
    () => [-1.35, -0.78, -0.26, 0.26, 0.78, 1.35],
    []
  );

  const frontOpacity = Math.max(0, 1 - cutawayMix);
  const frontSlideZ = cutawayMix * 1.4;
  const glowPulse = highlightMix * (0.55 + Math.sin(frame * 0.26) * 0.45);

  return (
    <group position={[0, BEARING_CENTER_Y, 0]}>
      {/* === UPPER SADDLE GIRDER PLATE (bolted to underside of Skybridge) === */}
      <group rotation={[rotX * 0.45, 0, rotZ * 0.55]}>
        <mesh position={[0, 1.42, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 0.42, 2.3]} />
          <meshStandardMaterial
            map={darkTex}
            color={V73_COLORS.darkGirder}
            roughness={0.34}
            metalness={0.78}
          />
        </mesh>
        {/* Cut-edge highlight on front edge when cutaway opens */}
        {cutawayMix > 0.05 && (
          <mesh position={[0, 1.42, 1.18]}>
            <boxGeometry args={[3.42, 0.44, 0.04]} />
            <meshStandardMaterial
              color={V73_COLORS.concreteCutEdge}
              transparent
              opacity={cutawayMix * 0.9}
              roughness={0.32}
            />
          </mesh>
        )}
        {/* Upper gusset stiffener ribs (left & right) */}
        {[-1.25, 1.25].map((gx) => (
          <mesh key={`ugus-${gx}`} position={[gx, 0.92, -0.25]} castShadow>
            <boxGeometry args={[0.24, 0.92, 1.7]} />
            <meshStandardMaterial
              map={darkTex}
              color={V73_COLORS.darkGirder}
              roughness={0.36}
              metalness={0.74}
            />
          </mesh>
        ))}
        {/* Upper bolted flange hex bolts & washers */}
        {bolts.map((bx, i) => (
          <group key={`ubolt-${i}`} position={[bx, 1.66, 0.85]}>
            <mesh>
              <cylinderGeometry args={[0.13, 0.13, 0.06, 12]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.26} metalness={0.85} />
            </mesh>
            <mesh position={[0, 0.08, 0]}>
              <cylinderGeometry args={[0.095, 0.095, 0.12, 6]} />
              <meshStandardMaterial color="#94A3B8" roughness={0.28} metalness={0.82} />
            </mesh>
          </group>
        ))}
      </group>

      {/* === BACK HALF OF BEARING HOUSING SOCKET (remains solid for cutaway depth) === */}
      <mesh position={[0, 0, -0.58]} castShadow receiveShadow>
        <boxGeometry args={[2.95, 2.25, 1.12]} />
        <meshStandardMaterial
          map={darkTex}
          color={V73_COLORS.gunmetal}
          roughness={0.44}
          metalness={0.72}
        />
      </mesh>
      {/* Machined bronze/PTFE low-friction concave liner ring framing the steel ball */}
      <mesh position={[0, 0, -0.02]} rotation={[0, 0, 0]}>
        <torusGeometry args={[BEARING_BALL_RADIUS + 0.10, 0.14, 12, 28]} />
        <meshStandardMaterial
          color={V73_COLORS.bronzeLiner}
          roughness={0.30}
          metalness={0.78}
        />
      </mesh>
      {/* Outer emerald-green indicator ring when Hero Scene 1 highlights free rotation */}
      {highlightMix > 0.02 && (
        <mesh position={[0, 0, 0.14]}>
          <torusGeometry args={[BEARING_BALL_RADIUS + 0.34, 0.06, 10, 32]} />
          <meshStandardMaterial
            color={V73_COLORS.safeGreen}
            emissive={V73_COLORS.safeGreen}
            emissiveIntensity={0.65 * glowPulse + 0.25}
            transparent
            opacity={highlightMix}
          />
        </mesh>
      )}

      {/* === MASSIVE FORGED CHROME SPHERICAL BEARING BALL (Rotates freely!) === */}
      <mesh rotation={[rotX * 2.2, frame * 0.015, rotZ * 2.4]} castShadow receiveShadow>
        <sphereGeometry args={[BEARING_BALL_RADIUS, 26, 20]} />
        <meshStandardMaterial
          map={ballTex}
          color={V73_COLORS.chromeBall}
          roughness={0.18}
          metalness={0.88}
        />
      </mesh>

      {/* === LOWER Y-NODE CRADLE JOINING TWIN INCLINED V-LEGS === */}
      <mesh position={[0, -1.24, -0.04]} castShadow receiveShadow>
        <boxGeometry args={[3.15, 0.56, 2.15]} />
        <meshStandardMaterial
          map={darkTex}
          color={V73_COLORS.darkGirder}
          roughness={0.38}
          metalness={0.76}
        />
      </mesh>
      {/* Central heavy pin collar */}
      <mesh position={[0, -1.56, 0]} castShadow>
        <cylinderGeometry args={[0.92, 0.72, 0.52, 16]} />
        <meshStandardMaterial
          map={steelTex}
          color={V73_COLORS.steelMid}
          roughness={0.28}
          metalness={0.82}
        />
      </mesh>
      {/* Lower flange bolts */}
      {bolts.map((bx, i) => (
        <group key={`lbolt-${i}`} position={[bx, -0.92, 0.85]}>
          <mesh>
            <cylinderGeometry args={[0.13, 0.13, 0.06, 12]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.26} metalness={0.85} />
          </mesh>
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.095, 0.095, 0.12, 6]} />
            <meshStandardMaterial color="#94A3B8" roughness={0.28} metalness={0.82} />
          </mesh>
        </group>
      ))}

      {/* === SIDE CHEEK PLATES & CUT-EDGE HIGHLIGHT === */}
      {([-1, 1] as const).map((side) => (
        <group key={`cheek-${side}`}>
          <mesh position={[side * 1.48, 0, -0.10]} castShadow>
            <boxGeometry args={[0.32, 2.38, 1.95]} />
            <meshStandardMaterial
              map={darkTex}
              color={V73_COLORS.darkGirder}
              roughness={0.38}
              metalness={0.76}
            />
          </mesh>
          {cutawayMix > 0.05 && (
            <mesh position={[side * 1.48, 0, 0.90]}>
              <boxGeometry args={[0.34, 2.40, 0.04]} />
              <meshStandardMaterial
                color={V73_COLORS.concreteCutEdge}
                transparent
                opacity={cutawayMix * 0.92}
                roughness={0.3}
              />
            </mesh>
          )}
        </group>
      ))}

      {/* === CURVED ROTATION ARROWS (Green — Free Hinge Rotation!) === */}
      {highlightMix > 0.04 && (
        <group position={[0, 0, 1.15]}>
          {/* Upper curved arc arrow */}
          <mesh rotation={[0, 0, 0.65 + Math.sin(frame * 0.14) * 0.2]}>
            <torusGeometry args={[1.48, 0.07, 8, 22, Math.PI * 0.52]} />
            <meshStandardMaterial
              color={V73_COLORS.safeGreen}
              emissive={V73_COLORS.safeGreen}
              emissiveIntensity={0.75}
              transparent
              opacity={highlightMix}
            />
          </mesh>
          {/* Lower counter arc arrow */}
          <mesh rotation={[0, 0, Math.PI + 0.65 - Math.sin(frame * 0.14) * 0.2]}>
            <torusGeometry args={[1.48, 0.07, 8, 22, Math.PI * 0.52]} />
            <meshStandardMaterial
              color={V73_COLORS.safeGreen}
              emissive={V73_COLORS.safeGreen}
              emissiveIntensity={0.75}
              transparent
              opacity={highlightMix}
            />
          </mesh>
        </group>
      )}

      {/* === REMOVABLE FRONT HOUSING CAP (Peels open smoothly for true front-open cutaway!) === */}
      {frontOpacity > 0.02 && (
        <mesh position={[0, 0, 0.85 + frontSlideZ]} castShadow>
          <boxGeometry args={[3.16, 2.38, 0.56]} />
          <meshStandardMaterial
            map={steelTex}
            color={V73_COLORS.steelDark}
            roughness={0.36}
            metalness={0.78}
            transparent={frontOpacity < 0.99}
            opacity={frontOpacity}
          />
        </mesh>
      )}
    </group>
  );
};
