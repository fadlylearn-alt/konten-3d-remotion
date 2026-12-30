import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  CHORO_BEAM_D,
  CHORO_BEAM_H,
  CHORO_BEAM_LEN,
  CHORO_BEAM_Y,
  CHORO_ORIGIN,
} from './constants';
import {
  getBronzeScaleTexture,
  getLevelingStaffTexture,
  getLimestoneBlockTexture,
  getLimestoneCliffTexture,
  getOakWoodTexture,
  getTerrainGrassTexture,
  V74_COLORS,
} from './textures';

/**
 * Scene 3 — Hero Scene 1 (Benchmark ep68 Mechanical Realism):
 * Authentic Roman CHOROBATES (6 m wooden surveying waterpass bench).
 * Detailed oak joinery, bronze brackets & bolts, mortise-and-tenon diagonal braces,
 * carved top water trough with front cutaway glass strip showing balancing water,
 * 2 hanging turned-bronze plumb bobs aligned against engraved brass zero-line scale plates,
 * brass sighting pins, and a delicate golden horizontal sighting line projecting to a striped leveling staff.
 */
export const ChorobatesHero3D: React.FC<{
  frame: number;
  tiltAngle: number; // initial slight tilt smoothly leveling to 0
  bobSwing: number;  // damped pendulum swing angle (radians)
  sightMix: number;  // golden sight beam reveal 0..1
}> = ({ frame, tiltAngle, bobSwing, sightMix }) => {
  const oakTex = useMemo(() => getOakWoodTexture(), []);
  const stoneTex = useMemo(() => getLimestoneBlockTexture(2, 1), []);
  const cliffTex = useMemo(() => getLimestoneCliffTexture(), []);
  const grassTex = useMemo(() => getTerrainGrassTexture(), []);
  const scaleTex = useMemo(() => getBronzeScaleTexture(), []);
  const staffTex = useMemo(() => getLevelingStaffTexture(), []);

  // Turned lathe profile for authentic Roman conical bronze plumb bob weight
  const bobGeom = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.001, 0.0),   // sharp bottom tip
      new THREE.Vector2(0.06, 0.09),
      new THREE.Vector2(0.115, 0.19),
      new THREE.Vector2(0.11, 0.25),
      new THREE.Vector2(0.075, 0.30),
      new THREE.Vector2(0.04, 0.35),
      new THREE.Vector2(0.045, 0.38),  // brass collar ring
      new THREE.Vector2(0.001, 0.39),
    ];
    return new THREE.LatheGeometry(pts, 16);
  }, []);

  const legX = CHORO_BEAM_LEN / 2 - 0.65;
  const troughLen = 4.6;
  const troughW = 0.26;
  const troughH = 0.22;

  return (
    <group position={CHORO_ORIGIN}>
      {/* ─── Sunlit Hilltop Surveying Terrace Ground ─── */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[52, 46]} />
        <meshStandardMaterial map={grassTex} roughness={0.94} />
      </mesh>
      {/* Distant low valley ridge backdrop for authentic outdoor depth */}
      <mesh position={[-8, 3.0, -18]} scale={[2.4, 0.55, 1.0]} receiveShadow>
        <dodecahedronGeometry args={[12, 1]} />
        <meshStandardMaterial map={grassTex} color="#587043" roughness={0.96} />
      </mesh>
      <mesh position={[12, 2.2, -20]} scale={[2.2, 0.48, 1.0]} receiveShadow>
        <dodecahedronGeometry args={[12, 1]} />
        <meshStandardMaterial map={cliffTex} color="#B8A98E" roughness={0.96} />
      </mesh>

      {/* Dressed limestone pad stones directly beneath legs (grounding contact!) */}
      {[-legX, legX].map((lx, i) => (
        <mesh key={`pad-${i}`} position={[lx, 0.08, 0]} receiveShadow castShadow>
          <boxGeometry args={[1.05, 0.16, 1.1]} />
          <meshStandardMaterial map={stoneTex} roughness={0.88} />
        </mesh>
      ))}

      {/* ─── CHOROBATES MAIN TILTING TIMBER ASSEMBLY (pivots around center base) ─── */}
      <group position={[0, CHORO_BEAM_Y, 0]} rotation={[0, 0, tiltAngle]}>
        {/* Main Horizontal 6 m Oak Beam */}
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[CHORO_BEAM_LEN, CHORO_BEAM_H, CHORO_BEAM_D]} />
          <meshStandardMaterial map={oakTex} roughness={0.78} />
        </mesh>

        {/* Bottom oak reinforcing moulding ledge */}
        <mesh position={[0, -CHORO_BEAM_H / 2 - 0.04, 0]} castShadow>
          <boxGeometry args={[CHORO_BEAM_LEN - 0.2, 0.08, CHORO_BEAM_D + 0.08]} />
          <meshStandardMaterial color={V74_COLORS.oakDark} roughness={0.82} />
        </mesh>

        {/* Left & Right Vertical Heavy Oak Support Legs */}
        {[-legX, legX].map((lx, i) => (
          <group key={`leg-${i}`} position={[lx, -CHORO_BEAM_Y / 2 - 0.04, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.30, CHORO_BEAM_Y - 0.08, 0.36]} />
              <meshStandardMaterial map={oakTex} roughness={0.8} />
            </mesh>
            {/* Crossed foot stabilizing rail along Z */}
            <mesh position={[0, -CHORO_BEAM_Y / 2 + 0.16, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.34, 0.22, 1.05]} />
              <meshStandardMaterial color={V74_COLORS.oakDark} roughness={0.84} />
            </mesh>
            {/* Diagonal mortise-and-tenon knee brace linking leg to main beam */}
            <mesh
              position={[i === 0 ? 0.62 : -0.62, CHORO_BEAM_Y / 2 - 0.64, 0]}
              rotation={[0, 0, i === 0 ? -0.78 : 0.78]}
              castShadow
            >
              <boxGeometry args={[0.20, 1.58, 0.24]} />
              <meshStandardMaterial map={oakTex} roughness={0.8} />
            </mesh>
            {/* Wooden dowel pegs at brace joint */}
            <mesh position={[0, CHORO_BEAM_Y / 2 - 0.18, 0.21]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 0.08, 8]} />
              <meshStandardMaterial color="#3F2612" roughness={0.9} />
            </mesh>

            {/* Aged Bronze Corner Strap Bracket + Bolt Heads */}
            <mesh position={[0, CHORO_BEAM_Y / 2 + 0.04, CHORO_BEAM_D / 2 + 0.03]}>
              <boxGeometry args={[0.46, 0.38, 0.05]} />
              <meshStandardMaterial color={V74_COLORS.bronzeMain} metalness={0.72} roughness={0.34} />
            </mesh>
            {[-0.14, 0.14].map((bx, k) => (
              <mesh key={`bolt-${k}`} position={[bx, CHORO_BEAM_Y / 2 + 0.04, CHORO_BEAM_D / 2 + 0.07]}>
                <cylinderGeometry args={[0.035, 0.035, 0.05, 6]} />
                <meshStandardMaterial color={V74_COLORS.bronzeDark} metalness={0.8} roughness={0.32} />
              </mesh>
            ))}

            {/* ─── Side Hanging Plumb Bob Outrigger Arm + Brass Zero-Line Index Plate ─── */}
            {/* Engraved brass zero-line index plate facing camera on lower leg */}
            <mesh position={[0, 0.15, 0.22]}>
              <boxGeometry args={[0.62, 0.76, 0.04]} />
              <meshStandardMaterial map={scaleTex} metalness={0.55} roughness={0.38} />
            </mesh>
            {/* Horizontal bronze suspension arm protruding forward */}
            <mesh position={[0, CHORO_BEAM_Y / 2 + 0.05, CHORO_BEAM_D / 2 + 0.24]} castShadow>
              <boxGeometry args={[0.10, 0.10, 0.56]} />
              <meshStandardMaterial color={V74_COLORS.bronzeDark} metalness={0.78} roughness={0.3} />
            </mesh>
            {/* Hanging Plumb Bob Assembly (always pulls toward gravity vertical = -tiltAngle + damped swing!) */}
            <group
              position={[0, CHORO_BEAM_Y / 2 + 0.02, CHORO_BEAM_D / 2 + 0.44]}
              rotation={[0, 0, -tiltAngle + bobSwing * (i === 0 ? 1 : -0.88)]}
            >
              {/* Taut vertical suspension cord */}
              <mesh position={[0, -0.78, 0]}>
                <cylinderGeometry args={[0.012, 0.012, 1.56, 6]} />
                <meshStandardMaterial color="#E2D5BA" roughness={0.85} />
              </mesh>
              {/* Turned conical Roman bronze plumb bob weight */}
              <mesh
                geometry={bobGeom}
                position={[0, -1.56 - 0.36, 0]}
                castShadow
              >
                <meshStandardMaterial color={V74_COLORS.bronzeMain} metalness={0.82} roughness={0.26} />
              </mesh>
            </group>
          </group>
        ))}

        {/* ─── CARVED TOP WATER TROUGH ("PARIT AIR" — WATERPASS KUNO) ─── */}
        <group position={[0, CHORO_BEAM_H / 2 + troughH / 2, 0]}>
          {/* Back wood rim wall */}
          <mesh position={[0, 0, -troughW / 2 - 0.04]} castShadow>
            <boxGeometry args={[troughLen, troughH, 0.08]} />
            <meshStandardMaterial color={V74_COLORS.oakDark} roughness={0.76} />
          </mesh>
          {/* Left & right end caps */}
          <mesh position={[-troughLen / 2, 0, 0]} castShadow>
            <boxGeometry args={[0.12, troughH, troughW + 0.16]} />
            <meshStandardMaterial color={V74_COLORS.oakDark} roughness={0.76} />
          </mesh>
          <mesh position={[troughLen / 2, 0, 0]} castShadow>
            <boxGeometry args={[0.12, troughH, troughW + 0.16]} />
            <meshStandardMaterial color={V74_COLORS.oakDark} roughness={0.76} />
          </mesh>
          {/* Trough floor plank */}
          <mesh position={[0, -troughH / 2 + 0.03, 0]}>
            <boxGeometry args={[troughLen, 0.06, troughW + 0.14]} />
            <meshStandardMaterial color="#3E2712" roughness={0.82} />
          </mesh>
          {/* Transparent front cutaway strip so viewer clearly sees water surface leveling! */}
          <mesh position={[0, 0.01, troughW / 2 + 0.03]}>
            <boxGeometry args={[troughLen - 0.14, troughH - 0.02, 0.03]} />
            <meshStandardMaterial color="#BAE6FD" transparent opacity={0.22} roughness={0.12} />
          </mesh>
          {/* Horizontal brass level rim line etched along front trough cutaway */}
          <mesh position={[0, 0.025, troughW / 2 + 0.055]}>
            <boxGeometry args={[troughLen - 0.2, 0.02, 0.02]} />
            <meshBasicMaterial color={V74_COLORS.forceGold} />
          </mesh>

          {/* REAL-TIME GRAVITY-LEVEL WATER BODY (counter-rotates against tiltAngle so it stays horizontal!) */}
          <group rotation={[0, 0, -tiltAngle]}>
            <mesh position={[0, 0.015, 0]}>
              <boxGeometry args={[troughLen - 0.18, 0.11, troughW - 0.02]} />
              <meshStandardMaterial
                color="#38BDF8"
                emissive="#0284C7"
                emissiveIntensity={0.42}
                roughness={0.12}
                metalness={0.2}
                transparent
                opacity={0.92}
              />
            </mesh>
            {/* Bright surface meniscus highlight bar */}
            <mesh position={[0, 0.074, troughW / 2 - 0.02]}>
              <boxGeometry args={[troughLen - 0.22, 0.022, 0.06]} />
              <meshBasicMaterial color="#E0F2FE" />
            </mesh>
          </group>
        </group>

        {/* Brass Sighting Pins (Dioptra) mounted at both ends of the top beam */}
        {[-CHORO_BEAM_LEN / 2 + 0.22, CHORO_BEAM_LEN / 2 - 0.22].map((sx, i) => (
          <group key={`sight-${i}`} position={[sx, CHORO_BEAM_H / 2 + 0.20, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.04, 0.05, 0.42, 8]} />
              <meshStandardMaterial color={V74_COLORS.bronzeMain} metalness={0.82} roughness={0.28} />
            </mesh>
            {/* Top sighting eyelet ring */}
            <mesh position={[0, 0.24, 0]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.09, 0.02, 6, 12]} />
              <meshStandardMaterial color={V74_COLORS.forceGold} metalness={0.86} roughness={0.24} />
            </mesh>
          </group>
        ))}

        {/* Gentle Glowing Sighting Reference Line projecting right toward the Leveling Staff */}
        {sightMix > 0.02 && (
          <group position={[CHORO_BEAM_LEN / 2 + 2.8 * sightMix, CHORO_BEAM_H / 2 + 0.44, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.022, 0.022, 6.2 * sightMix, 6]} />
              <meshBasicMaterial color={V74_COLORS.forceGold} transparent opacity={0.88 * sightMix} />
            </mesh>
            {/* Subtle glowing laser pulse bead sliding down sighting beam */}
            <mesh position={[((frame * 0.14) % 5.6) - 2.8, 0, 0]}>
              <sphereGeometry args={[0.075, 8, 8]} />
              <meshBasicMaterial color="#FEF08A" transparent opacity={sightMix} />
            </mesh>
          </group>
        )}
      </group>

      {/* ─── Classic Roman Striped Leveling Staff ("Rambu Ukur") standing forward-right ─── */}
      <group position={[CHORO_BEAM_LEN / 2 + 5.6, 0, 0]}>
        {/* Limestone mounting stone */}
        <mesh position={[0, 0.12, 0]} receiveShadow>
          <boxGeometry args={[0.8, 0.24, 0.8]} />
          <meshStandardMaterial map={stoneTex} roughness={0.88} />
        </mesh>
        <mesh position={[0, 2.2, 0]} castShadow>
          <boxGeometry args={[0.26, 4.4, 0.14]} />
          <meshStandardMaterial map={staffTex} roughness={0.68} />
        </mesh>
        {/* Glowing cross-hair hit ring when sighting beam locks on! */}
        {sightMix > 0.7 && (
          <mesh position={[0, CHORO_BEAM_Y + CHORO_BEAM_H / 2 + 0.44, 0.12]}>
            <ringGeometry args={[0.16, 0.28, 16]} />
            <meshBasicMaterial color={V74_COLORS.safeGreen} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    </group>
  );
};
