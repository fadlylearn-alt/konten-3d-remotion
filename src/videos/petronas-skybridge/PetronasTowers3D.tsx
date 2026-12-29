import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  BEARING_CENTER_Y,
  FLOOR29_ANCHOR_X,
  FLOOR29_ANCHOR_Y,
  SKYBRIDGE_DEPTH_Z,
  SKYBRIDGE_HALF_SPAN,
  SKYBRIDGE_LEVEL41_Y,
  SKYBRIDGE_LEVEL42_Y,
  SKYBRIDGE_ROOF_Y,
  TOWER_BASE_RADIUS,
  TOWER_SPACING_X,
  TOWER_TIER1_TOP_Y,
  TOWER_TIER2_TOP_Y,
  TOWER_TIER3_TOP_Y,
  TOWER_TIER4_TOP_Y,
} from './constants';
import {
  getBrushedSteelTexture,
  getDarkStructuralSteelTexture,
  getPetronasFacadeTexture,
  V73_COLORS,
} from './textures';

/**
 * Reusable 8-pointed Rub el Hizb star tier forming the unmistakable Petronas Towers silhouette:
 * - Two overlapping squares rotated 0° & 45° (8 triangular points)
 * - 8 semicircular brushed stainless steel columns/lobes between points
 * - Horizontal stainless steel sunshade ribbon bands wrapping every tier
 */
const PetronasStarTier: React.FC<{
  yBottom: number;
  height: number;
  radius: number;
  facadeTex: THREE.CanvasTexture;
  steelTex: THREE.CanvasTexture;
  tintColor: THREE.Color;
  ringCount: number;
}> = ({ yBottom, height, radius, facadeTex, steelTex, tintColor, ringCount }) => {
  const cy = yBottom + height / 2;
  const sqSize = radius * 1.44;
  const lobeDist = radius * 0.72;
  const lobeR = radius * 0.25;

  const lobeAngles = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (i * Math.PI) / 4);
  const rings = Array.from({ length: ringCount }, (_, i) => yBottom + ((i + 1) / ringCount) * height);

  return (
    <group>
      {/* Square core 0° */}
      <mesh position={[0, cy, 0]} castShadow receiveShadow>
        <boxGeometry args={[sqSize, height, sqSize]} />
        <meshStandardMaterial
          map={facadeTex}
          color={tintColor}
          roughness={0.28}
          metalness={0.58}
        />
      </mesh>
      {/* Square core 45° (Rub el Hizb 8-pointed star plan) */}
      <mesh position={[0, cy, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <boxGeometry args={[sqSize, height, sqSize]} />
        <meshStandardMaterial
          map={facadeTex}
          color={tintColor}
          roughness={0.28}
          metalness={0.58}
        />
      </mesh>
      {/* 8 iconic semicircular vertical stainless-steel lobes */}
      {lobeAngles.map((ang, i) => (
        <mesh
          key={`lobe-${i}`}
          position={[Math.cos(ang) * lobeDist, cy, Math.sin(ang) * lobeDist]}
          castShadow
          receiveShadow
        >
          <cylinderGeometry args={[lobeR, lobeR, height, 10]} />
          <meshStandardMaterial
            map={facadeTex}
            color={tintColor}
            roughness={0.26}
            metalness={0.62}
          />
        </mesh>
      ))}
      {/* Horizontal bright stainless-steel architectural sunshade collars */}
      {rings.map((ry, idx) => (
        <mesh key={`ring-${idx}`} position={[0, ry, 0]} receiveShadow>
          <cylinderGeometry args={[radius * 1.045, radius * 1.045, 0.32, 16]} />
          <meshStandardMaterial
            map={steelTex}
            color={V73_COLORS.steelBright}
            roughness={0.24}
            metalness={0.82}
          />
        </mesh>
      ))}
    </group>
  );
};

/** Full 88-story Petronas Tower + crown pinnacle spire. */
const SinglePetronasTower: React.FC<{
  facadeTex: THREE.CanvasTexture;
  steelTex: THREE.CanvasTexture;
  tintColor: THREE.Color;
  side: -1 | 1;
  swayRotZ: number;
  swayRotX: number;
  pocketCutoutOpacity: number;
}> = ({ facadeTex, steelTex, tintColor, side, swayRotZ, swayRotX, pocketCutoutOpacity }) => {
  const towerX = side * TOWER_SPACING_X;

  return (
    <group position={[towerX, 0, 0]} rotation={[swayRotX, 0, swayRotZ]}>
      {/* Tier 1: L1 - L60 (Main body up to skybridge & beyond) */}
      <PetronasStarTier
        yBottom={0}
        height={TOWER_TIER1_TOP_Y}
        radius={TOWER_BASE_RADIUS}
        facadeTex={facadeTex}
        steelTex={steelTex}
        tintColor={tintColor}
        ringCount={6}
      />
      {/* Tier 2: L61 - L73 */}
      <PetronasStarTier
        yBottom={TOWER_TIER1_TOP_Y}
        height={TOWER_TIER2_TOP_Y - TOWER_TIER1_TOP_Y}
        radius={5.55}
        facadeTex={facadeTex}
        steelTex={steelTex}
        tintColor={tintColor}
        ringCount={3}
      />
      {/* Tier 3: L74 - L82 */}
      <PetronasStarTier
        yBottom={TOWER_TIER2_TOP_Y}
        height={TOWER_TIER3_TOP_Y - TOWER_TIER2_TOP_Y}
        radius={4.3}
        facadeTex={facadeTex}
        steelTex={steelTex}
        tintColor={tintColor}
        ringCount={2}
      />
      {/* Tier 4: L83 - L86 */}
      <PetronasStarTier
        yBottom={TOWER_TIER3_TOP_Y}
        height={TOWER_TIER4_TOP_Y - TOWER_TIER3_TOP_Y}
        radius={3.15}
        facadeTex={facadeTex}
        steelTex={steelTex}
        tintColor={tintColor}
        ringCount={1}
      />
      {/* Crown dome & iconic tapered steel pinnacle spire */}
      <mesh position={[0, 86.2, 0]} castShadow>
        <cylinderGeometry args={[2.0, 2.9, 2.6, 12]} />
        <meshStandardMaterial
          map={steelTex}
          color={V73_COLORS.steelBright}
          roughness={0.22}
          metalness={0.86}
        />
      </mesh>
      {/* Ring collar below spire */}
      <mesh position={[0, 88.2, 0]}>
        <torusGeometry args={[1.65, 0.24, 8, 16]} />
        <meshStandardMaterial color={V73_COLORS.steelBright} roughness={0.22} metalness={0.88} />
      </mesh>
      {/* Main pinnacle needle */}
      <mesh position={[0, 99.0, 0]} castShadow>
        <cylinderGeometry args={[0.16, 1.38, 22.0, 10]} />
        <meshStandardMaterial
          map={steelTex}
          color={V73_COLORS.steelBright}
          roughness={0.20}
          metalness={0.88}
        />
      </mesh>
      {/* Spire tip globe */}
      <mesh position={[0, 109.8, 0]}>
        <sphereGeometry args={[0.38, 10, 8]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.18} metalness={0.9} />
      </mesh>

      {/* Reinforced structural buttress collar where Skybridge enters Tower at L41/L42 */}
      {pocketCutoutOpacity > 0.05 && (
        <mesh position={[-side * 6.95, 41.8, 0]}>
          <boxGeometry args={[1.2, 5.2, 3.6]} />
          <meshStandardMaterial
            color={V73_COLORS.steelDark}
            roughness={0.34}
            metalness={0.78}
            transparent={pocketCutoutOpacity < 0.99}
            opacity={pocketCutoutOpacity}
          />
        </mesh>
      )}
    </group>
  );
};

/** Inclined Steel Arch V-Leg connecting Tower Floor 29 to the central Spherical Bearing. */
const InclinedSteelLeg: React.FC<{
  from: [number, number, number];
  to: [number, number, number];
  steelTex: THREE.CanvasTexture;
  stressMix: number;
}> = ({ from, to, steelTex, stressMix }) => {
  const start = useMemo(() => new THREE.Vector3(...from), [from]);
  const end = useMemo(() => new THREE.Vector3(...to), [to]);
  const mid = useMemo(() => start.clone().add(end).multiplyScalar(0.5), [start, end]);
  const len = useMemo(() => start.distanceTo(end), [start, end]);
  const quat = useMemo(() => {
    const dir = end.clone().sub(start).normalize();
    return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  }, [start, end]);

  const color = useMemo(
    () => new THREE.Color(V73_COLORS.darkGirder).lerp(new THREE.Color('#B91C1C'), stressMix * 0.55),
    [stressMix]
  );

  return (
    <group position={mid} quaternion={quat}>
      {/* Main hollow cylindrical/octagonal steel leg */}
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.48, 0.62, len, 12]} />
        <meshStandardMaterial
          map={steelTex}
          color={color}
          roughness={0.36}
          metalness={0.76}
        />
      </mesh>
      {/* Mid-span welded stiffener flange rings */}
      {[-0.28, 0.0, 0.28].map((frac, idx) => (
        <mesh key={`leg-ring-${idx}`} position={[0, len * frac, 0]}>
          <cylinderGeometry args={[0.64, 0.64, 0.26, 12]} />
          <meshStandardMaterial color={V73_COLORS.steelMid} roughness={0.3} metalness={0.82} />
        </mesh>
      ))}
    </group>
  );
};

/** 3D Red/Green Force Arrow helper (reusable, lightweight). */
const ForceArrow3D: React.FC<{
  position: [number, number, number];
  direction: 'left' | 'right' | 'up' | 'down' | 'in' | 'out';
  length: number;
  color: string;
  opacity: number;
  frame: number;
  pulseOffset?: number;
}> = ({ position, direction, length, color, opacity, frame, pulseOffset = 0 }) => {
  if (opacity <= 0.02) return null;
  const bob = Math.sin(frame * 0.24 + pulseOffset) * 0.22;
  let rot: [number, number, number] = [0, 0, 0];
  let dx = 0;
  let dy = 0;
  let dz = 0;
  if (direction === 'left') {
    rot = [0, 0, Math.PI / 2];
    dx = -Math.abs(bob);
  } else if (direction === 'right') {
    rot = [0, 0, -Math.PI / 2];
    dx = Math.abs(bob);
  } else if (direction === 'down') {
    rot = [0, 0, Math.PI];
    dy = -Math.abs(bob);
  } else if (direction === 'up') {
    rot = [0, 0, 0];
    dy = Math.abs(bob);
  } else if (direction === 'out') {
    rot = [Math.PI / 2, 0, 0];
    dz = Math.abs(bob);
  } else {
    rot = [-Math.PI / 2, 0, 0];
    dz = -Math.abs(bob);
  }

  return (
    <group position={[position[0] + dx, position[1] + dy, position[2] + dz]} rotation={rot}>
      <mesh position={[0, length * 0.42, 0]}>
        <cylinderGeometry args={[0.16, 0.16, length * 0.84, 8]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.68}
          transparent
          opacity={opacity}
          roughness={0.3}
        />
      </mesh>
      <mesh position={[0, length * 0.94, 0]}>
        <coneGeometry args={[0.42, 0.86, 8]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.82}
          transparent
          opacity={opacity}
          roughness={0.3}
        />
      </mesh>
    </group>
  );
};

export const PetronasTowers3D: React.FC<{
  frame: number;
  goldenMix: number;
  windMix: number;
  t1Dx: number;
  t1Dz: number;
  t2Dx: number;
  t2Dz: number;
  rigidModeMix: number;
  crackMix: number;
  bridgeSlideX: number;
  hidePocketFacade?: boolean;
}> = ({
  frame,
  goldenMix,
  windMix,
  t1Dx,
  t1Dz,
  t2Dx,
  t2Dz,
  rigidModeMix,
  crackMix,
  bridgeSlideX,
  hidePocketFacade = false,
}) => {
  const facadeTex = useMemo(() => getPetronasFacadeTexture(), []);
  const steelTex = useMemo(() => getBrushedSteelTexture(), []);
  const darkSteelTex = useMemo(() => getDarkStructuralSteelTexture(), []);

  // Subtle warm gold reflection during golden hour closing
  const towerTint = useMemo(
    () => new THREE.Color('#FFFFFF').lerp(new THREE.Color('#FBE0BD'), goldenMix * 0.55),
    [goldenMix]
  );

  // Convert top displacement (at Y ≈ 41) to subtle base pivot angle around Y = 0
  const t1RotZ = -t1Dx / SKYBRIDGE_LEVEL41_Y;
  const t1RotX = t1Dz / SKYBRIDGE_LEVEL41_Y;
  const t2RotZ = -t2Dx / SKYBRIDGE_LEVEL41_Y;
  const t2RotX = t2Dz / SKYBRIDGE_LEVEL41_Y;

  // Inner leg anchors follow their respective tower's sway at Floor 29
  const legFrac = FLOOR29_ANCHOR_Y / SKYBRIDGE_LEVEL41_Y;
  const leftAnchor: [number, number, number] = [
    -FLOOR29_ANCHOR_X + t1Dx * legFrac,
    FLOOR29_ANCHOR_Y,
    t1Dz * legFrac,
  ];
  const rightAnchor: [number, number, number] = [
    FLOOR29_ANCHOR_X + t2Dx * legFrac,
    FLOOR29_ANCHOR_Y,
    t2Dz * legFrac,
  ];

  // Rigid-mode failure splits the Skybridge slightly at mid-span for dramatic fracture cue
  const splitDrop = crackMix * 1.15;
  const splitTilt = crackMix * 0.14;
  const redPulse = rigidModeMix * (0.6 + Math.sin(frame * 0.36) * 0.4);

  // Wind streamlines sweeping past both towers
  const windBands = useMemo(
    () => [
      { y: 28, z: 4.5, len: 14, speed: 0.72, phase: 0.0 },
      { y: 36, z: -2.0, len: 18, speed: 0.85, phase: 14.0 },
      { y: 42, z: 5.5, len: 16, speed: 0.78, phase: 26.0 },
      { y: 49, z: -3.5, len: 19, speed: 0.90, phase: 8.0 },
      { y: 58, z: 3.0, len: 15, speed: 0.75, phase: 33.0 },
      { y: 66, z: -1.5, len: 17, speed: 0.82, phase: 20.0 },
    ],
    []
  );

  // Half bridge span geometry when showing crack split
  const halfLen = SKYBRIDGE_HALF_SPAN;
  const bridgeCenterY = (SKYBRIDGE_LEVEL41_Y + SKYBRIDGE_ROOF_Y) / 2;
  const bridgeTotalH = SKYBRIDGE_ROOF_Y - SKYBRIDGE_LEVEL41_Y + 0.6;

  return (
    <group>
      {/* Suria KLCC Podium Base connecting the lower floors */}
      <group position={[0, 3.0, -0.5]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[44, 6.0, 18]} />
          <meshStandardMaterial
            map={facadeTex}
            color={towerTint}
            roughness={0.34}
            metalness={0.5}
          />
        </mesh>
        {/* Podium overhanging stainless steel canopy */}
        <mesh position={[0, 3.1, 1.5]} castShadow>
          <boxGeometry args={[46, 0.55, 21]} />
          <meshStandardMaterial
            map={steelTex}
            color={V73_COLORS.steelBright}
            roughness={0.28}
            metalness={0.8}
          />
        </mesh>
      </group>

      {/* Tower 1 (Left, -X) */}
      <group visible={!hidePocketFacade}>
        <SinglePetronasTower
          facadeTex={facadeTex}
          steelTex={steelTex}
          tintColor={towerTint}
          side={-1}
          swayRotZ={t1RotZ}
          swayRotX={t1RotX}
          pocketCutoutOpacity={1}
        />
      </group>

      {/* Tower 2 (Right, +X) */}
      <SinglePetronasTower
        facadeTex={facadeTex}
        steelTex={steelTex}
        tintColor={towerTint}
        side={1}
        swayRotZ={t2RotZ}
        swayRotX={t2RotX}
        pocketCutoutOpacity={1}
      />

      {/* Twin Inclined Arch V-Legs (Floor 29 -> Central Spherical Bearing at x=0, y=38.45) */}
      <InclinedSteelLeg
        from={leftAnchor}
        to={[-0.38, BEARING_CENTER_Y - 0.15, 0]}
        steelTex={darkSteelTex}
        stressMix={rigidModeMix}
      />
      <InclinedSteelLeg
        from={rightAnchor}
        to={[0.38, BEARING_CENTER_Y - 0.15, 0]}
        steelTex={darkSteelTex}
        stressMix={rigidModeMix}
      />

      {/* Double-Decker Skybridge (Left & Right halves allow clean fracture animation if crackMix > 0) */}
      {([-1, 1] as const).map((side) => {
        const segX = side * (halfLen / 2);
        const segPivotX = side * halfLen;
        const localTilt = side * splitTilt;
        const segShiftX = crackMix > 0.01 ? side * crackMix * 0.25 : bridgeSlideX;
        const localBridgeZ = (t1Dz + t2Dz) * 0.5;

        return (
          <group
            key={`skybridge-half-${side}`}
            position={[segPivotX + segShiftX, -splitDrop * 0.25, localBridgeZ]}
            rotation={[0, 0, localTilt]}
          >
            <group position={[-segPivotX + segX, 0, 0]}>
              {/* Twin Lower Steel Box Girders */}
              <mesh position={[0, SKYBRIDGE_LEVEL41_Y - 0.35, 0.92]} castShadow receiveShadow>
                <boxGeometry args={[halfLen, 0.65, 0.55]} />
                <meshStandardMaterial
                  map={darkSteelTex}
                  color={rigidModeMix > 0.25 ? '#991B1B' : V73_COLORS.darkGirder}
                  roughness={0.38}
                  metalness={0.76}
                />
              </mesh>
              <mesh position={[0, SKYBRIDGE_LEVEL41_Y - 0.35, -0.92]} castShadow receiveShadow>
                <boxGeometry args={[halfLen, 0.65, 0.55]} />
                <meshStandardMaterial
                  map={darkSteelTex}
                  color={rigidModeMix > 0.25 ? '#991B1B' : V73_COLORS.darkGirder}
                  roughness={0.38}
                  metalness={0.76}
                />
              </mesh>

              {/* Level 41 floor slab */}
              <mesh position={[0, SKYBRIDGE_LEVEL41_Y + 0.06, 0]} castShadow receiveShadow>
                <boxGeometry args={[halfLen, 0.28, SKYBRIDGE_DEPTH_Z]} />
                <meshStandardMaterial color={V73_COLORS.steelMid} roughness={0.34} metalness={0.7} />
              </mesh>

              {/* Level 42 floor slab */}
              <mesh position={[0, SKYBRIDGE_LEVEL42_Y + 0.04, 0]} castShadow receiveShadow>
                <boxGeometry args={[halfLen, 0.26, SKYBRIDGE_DEPTH_Z]} />
                <meshStandardMaterial color={V73_COLORS.steelMid} roughness={0.34} metalness={0.7} />
              </mesh>

              {/* Subtle warm interior glow core (reads beautifully at golden hour) */}
              <mesh position={[0, bridgeCenterY - 0.12, 0]}>
                <boxGeometry args={[halfLen - 0.2, 3.0, SKYBRIDGE_DEPTH_Z - 0.65]} />
                <meshStandardMaterial
                  color={goldenMix > 0.2 ? '#FFE7B3' : '#CBE5F6'}
                  emissive={goldenMix > 0.2 ? '#FDBA74' : '#38BDF8'}
                  emissiveIntensity={goldenMix * 0.65 + 0.10}
                  roughness={0.5}
                />
              </mesh>

              {/* Glass curtain wall front & back */}
              {([-1, 1] as const).map((fz) => (
                <mesh key={`glass-${fz}`} position={[0, bridgeCenterY - 0.05, fz * (SKYBRIDGE_DEPTH_Z / 2 - 0.04)]}>
                  <boxGeometry args={[halfLen, bridgeTotalH - 0.9, 0.08]} />
                  <meshStandardMaterial
                    color={V73_COLORS.skybridgeGlass}
                    transparent
                    opacity={0.44}
                    roughness={0.14}
                    metalness={0.32}
                  />
                </mesh>
              ))}

              {/* Vertical stainless-steel facade mullions */}
              {[-3.4, -1.7, 0, 1.7, 3.4].map((mx, mi) => (
                <React.Fragment key={`mull-${mi}`}>
                  <mesh position={[mx, bridgeCenterY - 0.05, SKYBRIDGE_DEPTH_Z / 2 + 0.02]}>
                    <boxGeometry args={[0.14, bridgeTotalH - 0.85, 0.10]} />
                    <meshStandardMaterial color={V73_COLORS.steelBright} roughness={0.25} metalness={0.85} />
                  </mesh>
                  <mesh position={[mx, bridgeCenterY - 0.05, -SKYBRIDGE_DEPTH_Z / 2 - 0.02]}>
                    <boxGeometry args={[0.14, bridgeTotalH - 0.85, 0.10]} />
                    <meshStandardMaterial color={V73_COLORS.steelBright} roughness={0.25} metalness={0.85} />
                  </mesh>
                </React.Fragment>
              ))}

              {/* Curved silver roof cap */}
              <mesh position={[0, SKYBRIDGE_ROOF_Y, 0]} castShadow receiveShadow>
                <boxGeometry args={[halfLen + 0.06, 0.42, SKYBRIDGE_DEPTH_Z + 0.28]} />
                <meshStandardMaterial
                  map={steelTex}
                  color={V73_COLORS.steelBright}
                  roughness={0.22}
                  metalness={0.84}
                />
              </mesh>
              <mesh position={[0, SKYBRIDGE_ROOF_Y + 0.26, 0]}>
                <boxGeometry args={[halfLen + 0.04, 0.16, SKYBRIDGE_DEPTH_Z * 0.65]} />
                <meshStandardMaterial color={V73_COLORS.steelMid} roughness={0.24} metalness={0.86} />
              </mesh>

              {/* Rigid Connection Red Weld Collar overlay at both ends during danger sim */}
              {rigidModeMix > 0.05 && (
                <mesh position={[side * (halfLen / 2 - 0.9), bridgeCenterY - 0.3, 0]}>
                  <boxGeometry args={[1.35, 4.9, SKYBRIDGE_DEPTH_Z + 0.75]} />
                  <meshStandardMaterial
                    color={V73_COLORS.dangerRed}
                    emissive={V73_COLORS.dangerRed}
                    emissiveIntensity={0.45 * redPulse}
                    transparent
                    opacity={rigidModeMix * 0.72}
                    roughness={0.38}
                  />
                </mesh>
              )}
            </group>
          </group>
        );
      })}

      {/* Center Rigid Fracture Jagged Crack Flash (Scene 2 — "PATAH TERKOYAK!") */}
      {crackMix > 0.05 && (
        <group position={[0, bridgeCenterY - 0.4, SKYBRIDGE_DEPTH_Z / 2 + 0.45]}>
          {[
            [0.0, 1.5, 0.18],
            [-0.25, 0.5, -0.32],
            [0.22, -0.5, 0.28],
            [-0.18, -1.5, -0.25],
          ].map(([cx, cy, rz], idx) => (
            <mesh key={`crack-${idx}`} position={[cx, cy, 0]} rotation={[0, 0, rz]}>
              <boxGeometry args={[0.24, 1.35, 0.18]} />
              <meshStandardMaterial
                color="#FEF08A"
                emissive={V73_COLORS.dangerRed}
                emissiveIntensity={1.2}
                transparent
                opacity={crackMix}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* Scene 2 Red Tension & Torsion Force Arrows during Rigid Connection Simulation */}
      {rigidModeMix > 0.05 && (
        <group>
          <ForceArrow3D
            position={[-6.8, SKYBRIDGE_LEVEL42_Y + 2.8, 2.2]}
            direction="left"
            length={3.2}
            color={V73_COLORS.dangerRed}
            opacity={rigidModeMix}
            frame={frame}
            pulseOffset={0}
          />
          <ForceArrow3D
            position={[6.8, SKYBRIDGE_LEVEL42_Y + 2.8, 2.2]}
            direction="right"
            length={3.2}
            color={V73_COLORS.dangerRed}
            opacity={rigidModeMix}
            frame={frame}
            pulseOffset={1.1}
          />
          <ForceArrow3D
            position={[-3.2, SKYBRIDGE_LEVEL41_Y - 1.6, 2.2]}
            direction="out"
            length={2.6}
            color={V73_COLORS.dangerRed}
            opacity={rigidModeMix}
            frame={frame}
            pulseOffset={0.5}
          />
          <ForceArrow3D
            position={[3.2, SKYBRIDGE_LEVEL41_Y - 1.6, 2.2]}
            direction="in"
            length={2.6}
            color={V73_COLORS.dangerRed}
            opacity={rigidModeMix}
            frame={frame}
            pulseOffset={1.6}
          />
        </group>
      )}

      {/* Animated Wind Streamline Ribbons sweeping across both towers (Scene 2) */}
      {windMix > 0.02 && (
        <group>
          {windBands.map((wb, idx) => {
            const xCycle = ((frame * wb.speed + wb.phase) % 72) - 36;
            return (
              <mesh key={`wind-${idx}`} position={[xCycle, wb.y, wb.z]}>
                <boxGeometry args={[wb.len, 0.22, 0.14]} />
                <meshBasicMaterial
                  color={V73_COLORS.windWhite}
                  transparent
                  opacity={windMix * 0.62}
                  depthWrite={false}
                />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};
