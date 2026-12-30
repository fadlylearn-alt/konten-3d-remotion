import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  ARCH_DEPTH_Z,
  ARCH_HERO_ORIGIN,
  ARCH_INNER_R,
  ARCH_OUTER_R,
  ARCH_SPRING_Y,
  ARCH_VOUSSOIR_COUNT,
} from './constants';
import {
  getBlueprintGridTexture,
  getLimestoneBlockTexture,
  getTerrainGrassTexture,
  getVoussoirStoneTexture,
  V74_COLORS,
} from './textures';

/** Helper: Extrude a single chiseled radial wedge-shaped voussoir stone block (with subtle bevel!). */
function makeVoussoirGeometry(
  rInner: number,
  rOuter: number,
  a0: number,
  a1: number,
  depth: number,
  inset = 0.014
) {
  const s = new THREE.Shape();
  const sA0 = a0 + inset;
  const sA1 = a1 - inset;
  // Build CCW radial trapezoid with gently curved intrados/extrados
  s.moveTo(Math.cos(sA0) * rInner, Math.sin(sA0) * rInner);
  s.lineTo(Math.cos(sA0) * rOuter, Math.sin(sA0) * rOuter);
  s.absarc(0, 0, rOuter, sA0, sA1, false);
  s.lineTo(Math.cos(sA1) * rInner, Math.sin(sA1) * rInner);
  s.absarc(0, 0, rInner, sA1, sA0, true);
  s.closePath();

  const geom = new THREE.ExtrudeGeometry(s, {
    depth: depth - 0.12,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.04,
    bevelSegments: 1,
    curveSegments: 8,
  });
  geom.translate(0, 0, -(depth - 0.12) / 2);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Scene 4 — Hero Scene 2 (Benchmark ep68 Precision Cutaway):
 * Single Roman Dry-Stone Semicircular Arch Assembly (0% Cement, 6-Ton Limestone Voussoirs).
 * Blocks slide cleanly into place radially from left & right, then the oversized Keystone
 * ("BATU KUNCI") drops into the crown slot and LOCKS tight!
 * Golden compression force-flow arrows then radiate symmetrically from Keystone down into the piers.
 */
export const ArchKeystoneCutaway3D: React.FC<{
  frame: number;
  assembleProgress: number; // 0 -> 1 for outer voussoirs
  keystoneProgress: number; // 0 -> 1 drop into crown slot
  locked: boolean;
  forceArrowMix: number;    // 0 -> 1 golden compression vectors
}> = ({ frame, assembleProgress, keystoneProgress, locked, forceArrowMix }) => {
  const stoneTex = useMemo(() => getLimestoneBlockTexture(2, 2), []);
  const voussoirTex = useMemo(() => getVoussoirStoneTexture(), []);
  const grassTex = useMemo(() => getTerrainGrassTexture(), []);
  const bpTex = useMemo(() => getBlueprintGridTexture(), []);

  const keystoneIdx = Math.floor(ARCH_VOUSSOIR_COUNT / 2); // index 5 of 0..10
  const dAngle = Math.PI / ARCH_VOUSSOIR_COUNT;

  const blocks = useMemo(() => {
    return Array.from({ length: ARCH_VOUSSOIR_COUNT }, (_, i) => {
      const isKey = i === keystoneIdx;
      const a0 = i * dAngle;
      const a1 = (i + 1) * dAngle;
      const midA = (a0 + a1) / 2;
      // Authentic Roman projecting oversized keystone
      const rOut = isKey ? ARCH_OUTER_R + 0.34 : ARCH_OUTER_R;
      const rIn = isKey ? ARCH_INNER_R - 0.10 : ARCH_INNER_R;
      const depth = isKey ? ARCH_DEPTH_Z + 0.30 : ARCH_DEPTH_Z;
      const geom = makeVoussoirGeometry(rIn, rOut, a0, a1, depth, isKey ? 0.010 : 0.016);
      // Slight alternating warm ochre stone tone for natural dry-stone look
      const tone = isKey
        ? '#F6DF9C'
        : i % 3 === 0
        ? '#E3CCA0'
        : i % 3 === 1
        ? '#D6BC8D'
        : '#CBB080';
      return { i, isKey, midA, geom, tone };
    });
  }, [dAngle, keystoneIdx]);

  const pierW = 1.95;
  const pierX = ARCH_INNER_R + pierW / 2;

  return (
    <group position={ARCH_HERO_ORIGIN}>
      {/* Ground limestone terrace */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[48, 42]} />
        <meshStandardMaterial map={grassTex} roughness={0.94} />
      </mesh>
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <boxGeometry args={[14.5, 0.18, 5.2]} />
        <meshStandardMaterial color="#C8B79B" roughness={0.9} />
      </mesh>

      {/* Clean Blueprint Structural Backing Grid behind the cutaway arch */}
      <mesh position={[0, 4.2, -3.4]}>
        <planeGeometry args={[20, 15]} />
        <meshBasicMaterial map={bpTex} transparent opacity={0.42} depthWrite={false} />
      </mesh>
      {/* Subtle ghosted Roman timber centring curve hint behind arch */}
      <mesh position={[0, ARCH_SPRING_Y, -1.65]}>
        <torusGeometry args={[ARCH_INNER_R - 0.14, 0.07, 6, 24, Math.PI]} />
        <meshBasicMaterial color={V74_COLORS.blueprintCyan} transparent opacity={0.55} />
      </mesh>

      {/* Left & Right Massive Dry-Stone Piers with Base Plinths & Impost Capitals */}
      {[-pierX, pierX].map((px, i) => (
        <group key={`hero-pier-${i}`} position={[px, 0, 0]}>
          {/* Stepped stone plinth foundation */}
          <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
            <boxGeometry args={[pierW + 0.55, 0.68, ARCH_DEPTH_Z + 0.62]} />
            <meshStandardMaterial map={stoneTex} roughness={0.88} />
          </mesh>
          {/* Main pier shaft */}
          <mesh position={[0, ARCH_SPRING_Y / 2 + 0.12, 0]} castShadow receiveShadow>
            <boxGeometry args={[pierW, ARCH_SPRING_Y - 0.25, ARCH_DEPTH_Z + 0.16]} />
            <meshStandardMaterial map={stoneTex} roughness={0.86} />
          </mesh>
          {/* Projecting impost cornice ledge supporting arch springing */}
          <mesh position={[0, ARCH_SPRING_Y - 0.12, 0]} castShadow receiveShadow>
            <boxGeometry args={[pierW + 0.38, 0.34, ARCH_DEPTH_Z + 0.42]} />
            <meshStandardMaterial color={V74_COLORS.limestoneLight} roughness={0.82} />
          </mesh>
        </group>
      ))}

      {/* ─── 11 DRY-STONE WEDGE VOUSSOIR BLOCKS + HERO CENTRAL KEYSTONE ─── */}
      <group position={[0, ARCH_SPRING_Y, 0]}>
        {blocks.map((b) => {
          let ox = 0;
          let oy = 0;
          if (b.isKey) {
            // Keystone drops straight down from above into the crown pocket!
            const dropDist = (1 - keystoneProgress) * 3.8;
            oy = dropDist;
          } else {
            // Pair distance from springing up to crown (staggered smooth radial inward slide)
            const distFromSpring = Math.min(b.i, ARCH_VOUSSOIR_COUNT - 1 - b.i); // 0..4
            const localT = Math.max(0, Math.min(1, assembleProgress * 1.38 - distFromSpring * 0.10));
            const eased = 1 - Math.pow(1 - localT, 3);
            const pushOut = (1 - eased) * 2.6;
            ox = Math.cos(b.midA) * pushOut;
            oy = Math.sin(b.midA) * pushOut;
          }

          return (
            <group key={`vous-${b.i}`} position={[ox, oy, 0]}>
              <mesh geometry={b.geom} castShadow receiveShadow>
                <meshStandardMaterial
                  map={voussoirTex}
                  color={b.tone}
                  emissive={b.isKey && locked ? '#D97706' : '#000000'}
                  emissiveIntensity={b.isKey && locked ? 0.32 : 0}
                  roughness={0.78}
                  metalness={0.04}
                />
              </mesh>
              {/* Crisp golden rim indicator on the hero Keystone */}
              {b.isKey && (
                <mesh position={[0, (ARCH_INNER_R + ARCH_OUTER_R) / 2 + 0.08, ARCH_DEPTH_Z / 2 + 0.22]}>
                  <boxGeometry args={[0.92, 0.18, 0.06]} />
                  <meshBasicMaterial color={locked ? V74_COLORS.forceGold : '#FDE68A'} />
                </mesh>
              )}
            </group>
          );
        })}

        {/* ─── SYMMETRICAL GOLDEN COMPRESSION FORCE-FLOW ARROWS (Post-Lock!) ─── */}
        {forceArrowMix > 0.02 && (
          <group position={[0, 0, ARCH_DEPTH_Z / 2 + 0.28]}>
            {/* Downward gravity load arrow pressing right onto the Keystone crown */}
            <group position={[0, ARCH_OUTER_R + 1.35 + Math.sin(frame * 0.16) * 0.14, 0]}>
              <mesh position={[0, 0.45, 0]}>
                <cylinderGeometry args={[0.14, 0.14, 0.9, 8]} />
                <meshBasicMaterial color={V74_COLORS.forceGold} transparent opacity={forceArrowMix} />
              </mesh>
              <mesh position={[0, -0.18, 0]} rotation={[0, 0, Math.PI]}>
                <coneGeometry args={[0.34, 0.56, 8]} />
                <meshBasicMaterial color={V74_COLORS.forceGold} transparent opacity={forceArrowMix} />
              </mesh>
            </group>

            {/* Symmetrical glowing compression pulses flowing down left & right arch rings */}
            {[-1, 1].map((side) => (
              <group key={`force-side-${side}`}>
                {[0.25, 0.5, 0.75, 0.96].map((frac, k) => {
                  const flowFrac = (frac + frame * 0.012) % 1;
                  const ang =
                    side === 1
                      ? Math.PI / 2 - flowFrac * (Math.PI / 2)
                      : Math.PI / 2 + flowFrac * (Math.PI / 2);
                  const midR = (ARCH_INNER_R + ARCH_OUTER_R) / 2;
                  const fx = Math.cos(ang) * midR;
                  const fy = Math.sin(ang) * midR;
                  // Tangent vector pointing downward along the arch toward the pier
                  const tangentAngle = side === 1 ? ang - Math.PI / 2 : ang + Math.PI / 2;
                  return (
                    <mesh
                      key={`f-arrow-${side}-${k}`}
                      position={[fx, fy, 0.04]}
                      rotation={[0, 0, tangentAngle - Math.PI / 2]}
                    >
                      <coneGeometry args={[0.24, 0.52, 6]} />
                      <meshBasicMaterial
                        color={k % 2 === 0 ? V74_COLORS.forceGold : '#FEF08A'}
                        transparent
                        opacity={forceArrowMix * 0.95}
                      />
                    </mesh>
                  );
                })}
                {/* Vertical thrust transfer arrow running straight down into pier foundation */}
                <mesh position={[side * pierX, -1.05, 0.04]} rotation={[0, 0, Math.PI]}>
                  <coneGeometry args={[0.30, 0.62, 6]} />
                  <meshBasicMaterial color={V74_COLORS.safeGreen} transparent opacity={forceArrowMix} />
                </mesh>
                <mesh position={[side * pierX, -0.35, 0.04]}>
                  <boxGeometry args={[0.22, 0.95, 0.08]} />
                  <meshBasicMaterial color={V74_COLORS.safeGreen} transparent opacity={forceArrowMix} />
                </mesh>
              </group>
            ))}
          </group>
        )}
      </group>
    </group>
  );
};
