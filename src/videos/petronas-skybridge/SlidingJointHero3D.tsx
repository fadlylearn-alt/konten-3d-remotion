import React, { useMemo } from 'react';
import {
  POCKET_BACK_X,
  POCKET_FLOOR_Y,
  POCKET_INNER_X,
  SKYBRIDGE_LEVEL41_Y,
} from './constants';
import {
  getBrushedSteelTexture,
  getDarkStructuralSteelTexture,
  getPocketConcreteTexture,
  V73_COLORS,
} from './textures';

/**
 * Hero Scene 2 — True Front-Open Cutaway Sliding Expansion Joint Pocket (Benchmark ep68!)
 * Located inside Tower 1's right facade wall at Level 41 (`x ≈ -8.45 .. -11.05`).
 *
 * Visually crystal-clear engineering anatomy:
 * - Solid reinforced concrete tower shear wall enclosing an open expansion chamber
 * - Crisp highlighted cutaway edge plane (`z >= 0.03`, zero Z-fighting!)
 * - Hardened stainless steel sliding bed rails fixed to Tower 1
 * - Distinct bright teal-blue PTFE/Teflon low-friction bearing pad under the Skybridge girder
 * - Skybridge steel box girder end smoothly sliding horizontally ±0.55 units (±30 CM!)
 * - Corrugated dark elastomer dust seal accordions compressing/expanding cleanly
 * - Calm, level interior floor slab transition plate above
 * - Emerald-green vernier ticks & bidirectional sliding arrow moving in sync!
 */
export const SlidingJointHero3D: React.FC<{
  frame: number;
  visibleMix: number;
  slideX: number; // -0.55 .. +0.55
}> = ({ frame, visibleMix, slideX }) => {
  const concreteTex = useMemo(() => getPocketConcreteTexture(), []);
  const steelTex = useMemo(() => getBrushedSteelTexture(), []);
  const darkTex = useMemo(() => getDarkStructuralSteelTexture(), []);

  if (visibleMix <= 0.02) return null;

  const wallW = 2.85;
  const chamberCenterX = (POCKET_BACK_X + POCKET_INNER_X) / 2; // -9.75
  const chamberH = 3.15;
  const chamberD = 3.2;
  const floorY = POCKET_FLOOR_Y; // 39.25

  // Exact dynamic expansion gap between fixed back shear wall (-11.05) and moving girder cap (-10.37 + slideX)
  const gapLeftX = POCKET_BACK_X;
  const gapRightX = -10.37 + slideX;
  const gapCenterX = (gapLeftX + gapRightX) / 2;
  const gapWidth = Math.max(0.18, gapRightX - gapLeftX);
  const arrowPulse = 0.65 + Math.sin(frame * 0.28) * 0.35;

  return (
    <group>
      {/* ==================== REINFORCED CONCRETE POCKET SHELL (BACK, TOP, BOTTOM, LEFT) ==================== */}
      {/* Back dark inner wall inside chamber (high contrast against chrome & teal pad!) */}
      <mesh position={[chamberCenterX - 0.15, floorY + chamberH / 2, -chamberD / 2 + 0.25]} receiveShadow>
        <boxGeometry args={[wallW + 0.3, chamberH + 1.1, 0.5]} />
        <meshStandardMaterial color="#1E293B" roughness={0.78} metalness={0.18} />
      </mesh>

      {/* Solid left concrete shear wall (stops extreme over-travel) */}
      <mesh position={[POCKET_BACK_X - 0.45, floorY + chamberH / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.9, chamberH + 1.4, chamberD]} />
        <meshStandardMaterial map={concreteTex} color="#94A3B8" roughness={0.78} />
      </mesh>
      {/* Towering Petronas stainless-steel structural wall continuation on left (frames Hero Close-Up seamlessly!) */}
      <mesh position={[POCKET_BACK_X - 2.35, floorY + chamberH / 2, -0.35]} castShadow receiveShadow>
        <boxGeometry args={[3.1, 16.0, 2.7]} />
        <meshStandardMaterial map={steelTex} color={V73_COLORS.steelMid} roughness={0.30} metalness={0.72} />
      </mesh>
      {/* Subtle architectural window bands on left tower wall continuation */}
      {[-5.0, -2.6, 5.2, 7.6].map((wy, idx) => (
        <mesh key={`wall-win-${idx}`} position={[POCKET_BACK_X - 2.35, floorY + wy, 1.02]}>
          <boxGeometry args={[2.8, 1.15, 0.08]} />
          <meshStandardMaterial color={V73_COLORS.glassBlue} roughness={0.22} metalness={0.55} />
        </mesh>
      ))}
      {/* Lower & upper facade columns continuing cleanly above/below pocket */}
      <mesh position={[chamberCenterX + 0.1, floorY - 5.2, -0.25]} receiveShadow>
        <boxGeometry args={[wallW + 1.2, 8.6, 2.7]} />
        <meshStandardMaterial map={concreteTex} color="#7F8B98" roughness={0.72} />
      </mesh>
      <mesh position={[chamberCenterX - 0.1, floorY + chamberH + 5.2, -0.25]} receiveShadow>
        <boxGeometry args={[wallW + 0.75, 8.6, 2.7]} />
        <meshStandardMaterial map={concreteTex} color="#7F8B98" roughness={0.72} />
      </mesh>

      {/* Solid lower concrete corbel shelf supporting the sliding rails */}
      <mesh position={[chamberCenterX + 0.15, floorY - 0.48, 0]} castShadow receiveShadow>
        <boxGeometry args={[wallW + 1.25, 0.96, chamberD]} />
        <meshStandardMaterial map={concreteTex} color="#94A3B8" roughness={0.76} />
      </mesh>

      {/* Upper concrete header wall above expansion gap */}
      <mesh position={[chamberCenterX - 0.1, floorY + chamberH + 0.48, 0]} castShadow receiveShadow>
        <boxGeometry args={[wallW + 0.75, 0.96, chamberD]} />
        <meshStandardMaterial map={concreteTex} color="#94A3B8" roughness={0.76} />
      </mesh>

      {/* Bright cut-edge architectural section outlines on front face (z = +1.63, zero Z-fighting!) */}
      <group position={[0, 0, chamberD / 2 + 0.03]}>
        <mesh position={[POCKET_BACK_X - 0.45, floorY + chamberH / 2, 0]}>
          <boxGeometry args={[0.92, chamberH + 1.42, 0.05]} />
          <meshStandardMaterial color={V73_COLORS.concreteCutEdge} roughness={0.34} />
        </mesh>
        <mesh position={[chamberCenterX + 0.15, floorY - 0.48, 0]}>
          <boxGeometry args={[wallW + 1.28, 0.98, 0.05]} />
          <meshStandardMaterial color={V73_COLORS.concreteCutEdge} roughness={0.34} />
        </mesh>
        <mesh position={[chamberCenterX - 0.1, floorY + chamberH + 0.48, 0]}>
          <boxGeometry args={[wallW + 0.78, 0.98, 0.05]} />
          <meshStandardMaterial color={V73_COLORS.concreteCutEdge} roughness={0.34} />
        </mesh>
      </group>

      {/* ==================== HARDENED STAINLESS STEEL GUIDE RAIL BED ==================== */}
      <mesh position={[chamberCenterX + 0.18, floorY + 0.12, 0]} castShadow receiveShadow>
        <boxGeometry args={[wallW + 0.35, 0.24, 2.2]} />
        <meshStandardMaterial
          map={steelTex}
          color={V73_COLORS.chromeBall}
          roughness={0.20}
          metalness={0.88}
        />
      </mesh>
      {/* Front & back lateral guide keeper rails (prevent sideways derailment) */}
      {[-0.95, 0.95].map((kz) => (
        <mesh key={`keeper-${kz}`} position={[chamberCenterX + 0.18, floorY + 0.34, kz]}>
          <boxGeometry args={[wallW + 0.3, 0.22, 0.22]} />
          <meshStandardMaterial color="#475569" roughness={0.34} metalness={0.78} />
        </mesh>
      ))}
      {/* Bolt studs securing steel bed plate into concrete */}
      {[-10.6, -9.9, -9.2, -8.5].map((bx, i) => (
        <mesh key={`bed-bolt-${i}`} position={[bx, floorY + 0.25, 0.85]}>
          <cylinderGeometry args={[0.07, 0.07, 0.08, 6]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.28} metalness={0.84} />
        </mesh>
      ))}

      {/* ==================== SLIDING BRIDGE GIRDER END + PTFE TEFLON BEARING PAD ==================== */}
      <group position={[slideX, 0, 0]}>
        {/* Bright teal-blue PTFE / Teflon low-friction sliding pad */}
        <mesh position={[-9.52, floorY + 0.33, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 0.18, 1.56]} />
          <meshStandardMaterial
            color={V73_COLORS.ptfeBlue}
            emissive="#0891B2"
            emissiveIntensity={0.28}
            roughness={0.22}
            metalness={0.25}
          />
        </mesh>

        {/* Stainless sliding shoe plate mounted under box girder */}
        <mesh position={[-9.42, floorY + 0.49, 0]} castShadow>
          <boxGeometry args={[1.9, 0.14, 1.66]} />
          <meshStandardMaterial
            map={steelTex}
            color="#E2E8F0"
            roughness={0.20}
            metalness={0.88}
          />
        </mesh>

        {/* Main cantilevered steel box girder entering pocket from Skybridge (+X -> -X) */}
        <mesh position={[-8.35, floorY + 1.02, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.95, 0.92, 1.68]} />
          <meshStandardMaterial
            map={darkTex}
            color={V73_COLORS.darkGirder}
            roughness={0.34}
            metalness={0.78}
          />
        </mesh>
        {/* Steel end stiffener flange cap with bolted face */}
        <mesh position={[-10.30, floorY + 1.02, 0]}>
          <boxGeometry args={[0.14, 1.04, 1.82]} />
          <meshStandardMaterial color={V73_COLORS.steelMid} roughness={0.28} metalness={0.84} />
        </mesh>
        {/* Rivets / bolts visible on front web of sliding girder */}
        {[-10.0, -9.45, -8.9, -8.35].map((rx, i) => (
          <React.Fragment key={`girder-bolt-${i}`}>
            <mesh position={[rx, floorY + 1.24, 0.87]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.06, 0.06, 0.07, 6]} />
              <meshStandardMaterial color="#CBD5E1" roughness={0.26} metalness={0.86} />
            </mesh>
            <mesh position={[rx, floorY + 0.80, 0.87]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.06, 0.06, 0.07, 6]} />
              <meshStandardMaterial color="#CBD5E1" roughness={0.26} metalness={0.86} />
            </mesh>
          </React.Fragment>
        ))}

        {/* Dynamic green pointer triangle mounted directly onto moving girder end */}
        <mesh position={[-9.52, floorY - 0.10, chamberD / 2 + 0.16]} rotation={[0, 0, Math.PI]}>
          <coneGeometry args={[0.18, 0.34, 6]} />
          <meshStandardMaterial
            color={V73_COLORS.safeGreen}
            emissive={V73_COLORS.safeGreen}
            emissiveIntensity={0.75 * arrowPulse}
          />
        </mesh>
      </group>

      {/* ==================== FLEXIBLE ELASTOMER ACCORDION SEAL (inside exact expansion gap) ==================== */}
      <group position={[gapCenterX, floorY + 1.02, 0]}>
        {[-0.3, 0.0, 0.3].map((frac, idx) => (
          <mesh key={`seal-${idx}`} position={[frac * gapWidth, 0, 0]}>
            <boxGeometry args={[Math.min(0.10, gapWidth * 0.22), 1.02, 1.54]} />
            <meshStandardMaterial color={V73_COLORS.elastomerSeal} roughness={0.72} metalness={0.12} />
          </mesh>
        ))}
      </group>

      {/* ==================== CALM LEVEL INTERIOR TRANSITION FLOOR SLAB ABOVE ==================== */}
      <mesh position={[-9.25, SKYBRIDGE_LEVEL41_Y + 0.86, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.45, 0.22, 2.3]} />
        <meshStandardMaterial color="#DCE4EC" roughness={0.42} metalness={0.35} />
      </mesh>
      {/* Subtle architectural floor handrail / window hint above */}
      <mesh position={[-9.15, SKYBRIDGE_LEVEL41_Y + 1.62, 0.95]}>
        <boxGeometry args={[3.2, 0.08, 0.08]} />
        <meshStandardMaterial color={V73_COLORS.steelBright} roughness={0.28} metalness={0.82} />
      </mesh>

      {/* ==================== BIDIRECTIONAL ±30 CM GREEN SLIDING INDICATOR & VERNIER RULER ==================== */}
      <group position={[-9.52, floorY - 0.45, chamberD / 2 + 0.14]}>
        {/* Ruler base track */}
        <mesh>
          <boxGeometry args={[2.1, 0.08, 0.06]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.35} />
        </mesh>
        {/* Ruler ticks (-30, 0, +30) */}
        {[-0.85, -0.42, 0, 0.42, 0.85].map((tx, idx) => (
          <mesh key={`tick-${idx}`} position={[tx, 0.10, 0]}>
            <boxGeometry args={[0.05, idx === 0 || idx === 2 || idx === 4 ? 0.26 : 0.14, 0.06]} />
            <meshStandardMaterial
              color={idx === 2 ? '#FACC15' : V73_COLORS.safeGreen}
              emissive={idx === 2 ? '#FACC15' : V73_COLORS.safeGreen}
              emissiveIntensity={0.45}
            />
          </mesh>
        ))}

        {/* Left & right glowing green sliding arrows */}
        <mesh position={[-1.08, -0.34, 0]} rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[0.16, 0.34, 8]} />
          <meshStandardMaterial
            color={V73_COLORS.safeGreen}
            emissive={V73_COLORS.safeGreen}
            emissiveIntensity={0.8 * arrowPulse}
          />
        </mesh>
        <mesh position={[0, -0.34, 0]}>
          <boxGeometry args={[1.95, 0.10, 0.08]} />
          <meshStandardMaterial
            color={V73_COLORS.safeGreen}
            emissive={V73_COLORS.safeGreen}
            emissiveIntensity={0.75 * arrowPulse}
          />
        </mesh>
        <mesh position={[1.08, -0.34, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <coneGeometry args={[0.16, 0.34, 8]} />
          <meshStandardMaterial
            color={V73_COLORS.safeGreen}
            emissive={V73_COLORS.safeGreen}
            emissiveIntensity={0.8 * arrowPulse}
          />
        </mesh>
      </group>
    </group>
  );
};
