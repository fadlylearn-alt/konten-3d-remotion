import React from 'react';
import { useCurrentFrame } from 'remotion';

export const MAST_H = 2.0;
export const FOUNDATION_TOP_Y = 0.68;

export interface MastSectionProps {
  position: [number, number, number];
  scale?: number;
  highlight?: boolean;
}

/**
 * Iconic Yellow Truss Mast Section (height = 2.0m, width = 1.15m).
 * Open lattice with 4 corner legs and diagonal braces.
 */
export const MastSection3D: React.FC<MastSectionProps> = ({
  position,
  scale = 1,
  highlight = false,
}) => {
  const halfW = 0.52;
  const colColor = highlight ? '#FDE047' : '#FACC15';
  const braceColor = highlight ? '#FEF08A' : '#EAB308';
  const emissive = highlight ? '#CA8A04' : '#000000';
  const emissiveIntensity = highlight ? 0.35 : 0;

  return (
    <group position={position} scale={scale}>
      {/* 4 vertical corner posts */}
      {[-halfW, halfW].map((cx) =>
        [-halfW, halfW].map((cz) => (
          <mesh key={`${cx}-${cz}`} position={[cx, MAST_H * 0.5, cz]}>
            <boxGeometry args={[0.13, MAST_H, 0.13]} />
            <meshStandardMaterial
              color={colColor}
              emissive={emissive}
              emissiveIntensity={emissiveIntensity}
              flatShading
              roughness={0.55}
            />
          </mesh>
        ))
      )}

      {/* Top & bottom horizontal perimeter collars */}
      {[0.08, MAST_H - 0.08].map((ry) => (
        <group key={ry} position={[0, ry, 0]}>
          <mesh position={[0, 0, halfW]}>
            <boxGeometry args={[halfW * 2, 0.11, 0.09]} />
            <meshStandardMaterial color={braceColor} flatShading />
          </mesh>
          <mesh position={[0, 0, -halfW]}>
            <boxGeometry args={[halfW * 2, 0.11, 0.09]} />
            <meshStandardMaterial color={braceColor} flatShading />
          </mesh>
          <mesh position={[halfW, 0, 0]}>
            <boxGeometry args={[0.09, 0.11, halfW * 2]} />
            <meshStandardMaterial color={braceColor} flatShading />
          </mesh>
          <mesh position={[-halfW, 0, 0]}>
            <boxGeometry args={[0.09, 0.11, halfW * 2]} />
            <meshStandardMaterial color={braceColor} flatShading />
          </mesh>
        </group>
      ))}

      {/* Diagonal X-braces on Z faces & X faces */}
      {[0.5, 1.5].map((cy, idx) => (
        <group key={idx} position={[0, cy, 0]}>
          <mesh position={[0, 0, halfW]} rotation={[0, 0, idx === 0 ? 0.68 : -0.68]}>
            <boxGeometry args={[0.08, 1.32, 0.07]} />
            <meshStandardMaterial color={braceColor} flatShading />
          </mesh>
          <mesh position={[0, 0, -halfW]} rotation={[0, 0, idx === 0 ? -0.68 : 0.68]}>
            <boxGeometry args={[0.08, 1.32, 0.07]} />
            <meshStandardMaterial color={braceColor} flatShading />
          </mesh>
          <mesh position={[-halfW, 0, 0]} rotation={[idx === 0 ? 0.68 : -0.68, 0, 0]}>
            <boxGeometry args={[0.07, 1.32, 0.08]} />
            <meshStandardMaterial color={braceColor} flatShading />
          </mesh>
          <mesh position={[halfW, 0, 0]} rotation={[idx === 0 ? -0.68 : 0.68, 0, 0]}>
            <boxGeometry args={[0.07, 1.32, 0.08]} />
            <meshStandardMaterial color={braceColor} flatShading />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export interface ClimbingCageProps {
  baseY: number;
  jackExtend: number;        // 0..2.0 hydraulic extension pushing upper frame & head upward
  boltSlide: number;         // 0 = locked in, 1 = slid out unlocked
  boltTone: 'default' | 'unlockRed' | 'lockGreen';
  cageHighlight: boolean;    // Scene 3 glowing climbing cage callout
}

/**
 * Blue-Orange Hydraulic Climbing Frame (Sangkar Hidrolik) wrapping the top mast.
 * Open on +X face so new mast sections slide cleanly into the gap!
 */
export const ClimbingFrame3D: React.FC<ClimbingCageProps> = ({
  baseY,
  jackExtend,
  boltSlide,
  boltTone,
  cageHighlight,
}) => {
  const frame = useCurrentFrame();
  const cageHalfW = 0.82;
  const cageH = 2.55;
  const pulse = cageHighlight ? 0.45 + Math.sin(frame * 0.25) * 0.25 : 0;

  const boltColor =
    boltTone === 'unlockRed'
      ? '#EF4444'
      : boltTone === 'lockGreen'
      ? '#10B981'
      : '#FACC15';
  const boltEmissive =
    boltTone === 'unlockRed'
      ? '#DC2626'
      : boltTone === 'lockGreen'
      ? '#059669'
      : '#000000';

  return (
    <group position={[0, baseY, 0]}>
      {/* Lower Anchored Cage Frame (4 corner vertical guides, open +X insertion bay) */}
      {[-cageHalfW, cageHalfW].map((cx) =>
        [-cageHalfW, cageHalfW].map((cz) => (
          <mesh key={`${cx}-${cz}`} position={[cx, cageH * 0.5, cz]}>
            <boxGeometry args={[0.18, cageH, 0.18]} />
            <meshStandardMaterial
              color="#2563EB"
              emissive={cageHighlight ? '#38BDF8' : '#000000'}
              emissiveIntensity={pulse}
              flatShading
              roughness={0.5}
            />
          </mesh>
        ))
      )}

      {/* Lower Orange Collar (leaves +X open) */}
      <mesh position={[0, 0.14, cageHalfW]}>
        <boxGeometry args={[cageHalfW * 2 + 0.16, 0.24, 0.18]} />
        <meshStandardMaterial
          color="#F97316"
          emissive={cageHighlight ? '#F97316' : '#000000'}
          emissiveIntensity={pulse * 0.8}
          flatShading
        />
      </mesh>
      <mesh position={[0, 0.14, -cageHalfW]}>
        <boxGeometry args={[cageHalfW * 2 + 0.16, 0.24, 0.18]} />
        <meshStandardMaterial
          color="#F97316"
          emissive={cageHighlight ? '#F97316' : '#000000'}
          emissiveIntensity={pulse * 0.8}
          flatShading
        />
      </mesh>
      <mesh position={[-cageHalfW, 0.14, 0]}>
        <boxGeometry args={[0.18, 0.24, cageHalfW * 2 + 0.16]} />
        <meshStandardMaterial
          color="#F97316"
          emissive={cageHighlight ? '#F97316' : '#000000'}
          emissiveIntensity={pulse * 0.8}
          flatShading
        />
      </mesh>

      {/* Hydraulic Cylinder Barrel anchored on -X side of lower cage */}
      <mesh position={[-cageHalfW - 0.16, 0.95, 0]}>
        <cylinderGeometry args={[0.15, 0.17, 1.85, 10]} />
        <meshStandardMaterial color="#334155" flatShading roughness={0.4} metalness={0.35} />
      </mesh>

      {/* Telescoping Chrome Hydraulic Ram Piston pushing upward */}
      <mesh position={[-cageHalfW - 0.16, 1.3 + jackExtend * 0.5, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 1.5 + jackExtend, 10]} />
        <meshStandardMaterial color="#E2E8F0" flatShading roughness={0.2} metalness={0.65} />
      </mesh>

      {/* Upper Moving Collar & Guide Sleeves (lifts up with jackExtend!) */}
      <group position={[0, jackExtend, 0]}>
        <mesh position={[0, cageH - 0.12, cageHalfW]}>
          <boxGeometry args={[cageHalfW * 2 + 0.2, 0.26, 0.2]} />
          <meshStandardMaterial
            color="#F97316"
            emissive={cageHighlight ? '#F97316' : '#000000'}
            emissiveIntensity={pulse * 0.8}
            flatShading
          />
        </mesh>
        <mesh position={[0, cageH - 0.12, -cageHalfW]}>
          <boxGeometry args={[cageHalfW * 2 + 0.2, 0.26, 0.2]} />
          <meshStandardMaterial
            color="#F97316"
            emissive={cageHighlight ? '#F97316' : '#000000'}
            emissiveIntensity={pulse * 0.8}
            flatShading
          />
        </mesh>
        <mesh position={[-cageHalfW, cageH - 0.12, 0]}>
          <boxGeometry args={[0.2, 0.26, cageHalfW * 2 + 0.2]} />
          <meshStandardMaterial
            color="#F97316"
            emissive={cageHighlight ? '#F97316' : '#000000'}
            emissiveIntensity={pulse * 0.8}
            flatShading
          />
        </mesh>
        {/* Top locking support beam on +X above gap */}
        <mesh position={[cageHalfW, cageH - 0.12, 0]}>
          <boxGeometry args={[0.2, 0.26, cageHalfW * 2 + 0.2]} />
          <meshStandardMaterial color="#2563EB" flatShading />
        </mesh>

        {/* 4 Prominent Locking Bolts / Pins (slide horizontally outward/inward) */}
        {[
          [-0.58, cageH - 0.12, 0.62, -1],
          [-0.58, cageH - 0.12, -0.62, -1],
          [0.58, cageH - 0.12, 0.62, 1],
          [0.58, cageH - 0.12, -0.62, 1],
        ].map(([bx, by, bz, dir], idx) => (
          <mesh
            key={idx}
            position={[bx + dir * (0.12 + boltSlide * 0.45), by, bz]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.11, 0.11, 0.48, 8]} />
            <meshStandardMaterial
              color={boltColor}
              emissive={boltEmissive}
              emissiveIntensity={boltTone === 'default' ? 0 : 0.85}
              flatShading
            />
          </mesh>
        ))}
      </group>
    </group>
  );
};

export interface UpperCraneHeadProps {
  baseY: number;
  yaw?: number;
  trolleyX: number;       // trolley distance along +X jib (e.g. 1.5 .. 8.5)
  hookDrop: number;       // cable length hanging below trolley
  carryMastAttached?: boolean; // when true, carries a new MastSection3D under the hook
}

/**
 * Slewing Upper Tower Crane Head: Operator Cab, Cathead A-frame, Jib, Counterweight, Trolley & Hook.
 */
export const UpperCraneHead3D: React.FC<UpperCraneHeadProps> = ({
  baseY,
  yaw = 0,
  trolleyX,
  hookDrop,
  carryMastAttached = false,
}) => (
  <group position={[0, baseY, 0]} rotation={[0, yaw, 0]}>
    {/* Slewing Ring Turntable */}
    <mesh position={[0, 0.18, 0]}>
      <cylinderGeometry args={[0.78, 0.82, 0.36, 12]} />
      <meshStandardMaterial color="#1E293B" flatShading />
    </mesh>

    {/* Operator Cab attached at side (+Z) */}
    <group position={[0.35, 0.92, 0.92]}>
      <mesh>
        <boxGeometry args={[1.15, 1.25, 0.95]} />
        <meshStandardMaterial color="#F8FAFC" flatShading roughness={0.5} />
      </mesh>
      <mesh position={[0.15, 0.08, 0.05]}>
        <boxGeometry args={[0.92, 0.85, 0.92]} />
        <meshStandardMaterial color="#38BDF8" flatShading roughness={0.22} metalness={0.2} />
      </mesh>
      <mesh position={[0, -0.66, 0]}>
        <boxGeometry args={[1.22, 0.12, 1.02]} />
        <meshStandardMaterial color="#F97316" flatShading />
      </mesh>
    </group>

    {/* Center Mast Core + A-frame Cathead Peak */}
    <mesh position={[0, 1.0, 0]}>
      <boxGeometry args={[1.05, 1.35, 1.05]} />
      <meshStandardMaterial color="#FACC15" flatShading />
    </mesh>
    <mesh position={[0, 2.55, 0]}>
      <coneGeometry args={[0.72, 2.0, 4]} />
      <meshStandardMaterial color="#EAB308" flatShading />
    </mesh>

    {/* Tension Stay Cables from Peak to Jib & Counter-jib */}
    <mesh position={[3.1, 2.55, 0]} rotation={[0, 0, -0.34]}>
      <cylinderGeometry args={[0.04, 0.04, 6.4, 6]} />
      <meshStandardMaterial color="#94A3B8" />
    </mesh>
    <mesh position={[-1.9, 2.65, 0]} rotation={[0, 0, 0.48]}>
      <cylinderGeometry args={[0.04, 0.04, 4.1, 6]} />
      <meshStandardMaterial color="#94A3B8" />
    </mesh>

    {/* Main Horizontal Jib (+X) */}
    <group position={[5.2, 1.55, 0]}>
      <mesh position={[0, 0.25, 0]}>
        <boxGeometry args={[11.0, 0.18, 0.85]} />
        <meshStandardMaterial color="#FACC15" flatShading />
      </mesh>
      <mesh position={[0, -0.25, 0]}>
        <boxGeometry args={[11.0, 0.16, 0.92]} />
        <meshStandardMaterial color="#EAB308" flatShading />
      </mesh>
      {/* Lattice uprights along jib */}
      {[-4.2, -2.6, -1.0, 0.6, 2.2, 3.8, 5.1].map((jx) => (
        <mesh key={jx} position={[jx, 0, 0]}>
          <boxGeometry args={[0.14, 0.62, 0.88]} />
          <meshStandardMaterial color="#CA8A04" flatShading />
        </mesh>
      ))}
    </group>

    {/* Counter-Jib (-X) + Grey Concrete Counterweights */}
    <group position={[-2.35, 1.55, 0]}>
      <mesh>
        <boxGeometry args={[4.4, 0.42, 0.92]} />
        <meshStandardMaterial color="#EAB308" flatShading />
      </mesh>
      {[-1.55, -1.0, -0.45].map((cx, i) => (
        <mesh key={i} position={[cx, 0.25, 0]}>
          <boxGeometry args={[0.45, 1.45, 1.25]} />
          <meshStandardMaterial color={i === 1 ? '#475569' : '#64748B'} flatShading roughness={0.88} />
        </mesh>
      ))}
    </group>

    {/* Sliding Trolley + Hoist Cable + Hook + Optional Carried Mast Section */}
    <group position={[trolleyX, 1.25, 0]}>
      <mesh>
        <boxGeometry args={[0.78, 0.28, 0.98]} />
        <meshStandardMaterial color="#F97316" flatShading />
      </mesh>
      {/* Vertical Hoist Cable */}
      <mesh position={[0, -hookDrop * 0.5, 0]}>
        <cylinderGeometry args={[0.04, 0.04, Math.max(0.2, hookDrop), 6]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      {/* Hook Block */}
      <group position={[0, -hookDrop, 0]}>
        <mesh>
          <boxGeometry args={[0.38, 0.34, 0.38]} />
          <meshStandardMaterial color="#EF4444" flatShading />
        </mesh>
        <mesh position={[0, -0.25, 0]}>
          <boxGeometry args={[0.14, 0.24, 0.14]} />
          <meshStandardMaterial color="#1E293B" flatShading />
        </mesh>
        {carryMastAttached && (
          <MastSection3D position={[0, -2.35, 0]} highlight />
        )}
      </group>
    </group>
  </group>
);
