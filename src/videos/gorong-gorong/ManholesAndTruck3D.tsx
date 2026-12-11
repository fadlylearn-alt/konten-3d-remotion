import React from 'react';
import { useCurrentFrame } from 'remotion';

export const HologramSquareGhost: React.FC<{
  position: [number, number, number];
  opacity?: number;
}> = ({ position, opacity = 1 }) => {
  const frame = useCurrentFrame();
  if (opacity <= 0.02) return null;
  const hoverY = Math.sin(frame * 0.12) * 0.08;
  const rotY = frame * 0.035;

  return (
    <group position={[position[0], position[1] + hoverY, position[2]]} scale={opacity}>
      {/* Floating translucent square lid */}
      <mesh rotation={[0.25, rotY, 0.15]}>
        <boxGeometry args={[0.96, 0.08, 0.96]} />
        <meshStandardMaterial
          color="#38BDF8"
          emissive="#0284C7"
          emissiveIntensity={0.45}
          transparent
          opacity={0.72}
          flatShading
        />
      </mesh>
      {/* Glowing red floating 3D Question Mark stem + dot */}
      <group position={[0, 0.68, 0]} rotation={[0, -rotY * 0.7, 0]}>
        <mesh position={[0, 0.2, 0]}>
          <boxGeometry args={[0.14, 0.38, 0.14]} />
          <meshStandardMaterial color="#EF4444" emissive="#DC2626" emissiveIntensity={0.6} flatShading />
        </mesh>
        <mesh position={[0.1, 0.36, 0]}>
          <boxGeometry args={[0.22, 0.12, 0.14]} />
          <meshStandardMaterial color="#EF4444" emissive="#DC2626" emissiveIntensity={0.6} flatShading />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <boxGeometry args={[0.14, 0.14, 0.14]} />
          <meshStandardMaterial color="#EF4444" emissive="#DC2626" emissiveIntensity={0.6} flatShading />
        </mesh>
      </group>
    </group>
  );
};

export interface SquareManholeProps {
  /** Height of square lid above road (0 = flush, >0 lifted, <0 fallen into pit) */
  lidY: number;
  lidRotX: number;
  lidRotY: number;
  lidRotZ: number;
  showSideMeasure: boolean;
  showDiagonalMeasure: boolean;
  showFallAlert: boolean;
}

/**
 * Square Manhole Assembly with deep underground pit, concrete collar,
 * 1.12m square iron cover (diagonal pit width 1.47m > lid 1.12m -> geometrically falls through!).
 */
export const SquareManholeAssembly: React.FC<SquareManholeProps> = ({
  lidY,
  lidRotX,
  lidRotY,
  lidRotZ,
  showSideMeasure,
  showDiagonalMeasure,
  showFallAlert,
}) => {
  const frame = useCurrentFrame();
  const pulse = 0.65 + 0.35 * Math.sin(frame * 0.35);

  return (
    <group position={[0, 0, 0]}>
      {/* Outer Concrete Collar Framing (4 sides around 1.04m clear opening) */}
      {/* North, South, West, East collar bars at y = 0.025 */}
      <mesh position={[0, 0.025, -0.62]} receiveShadow>
        <boxGeometry args={[1.48, 0.04, 0.22]} />
        <meshStandardMaterial color="#94A3B8" flatShading />
      </mesh>
      <mesh position={[0, 0.025, 0.62]} receiveShadow>
        <boxGeometry args={[1.48, 0.04, 0.22]} />
        <meshStandardMaterial color="#94A3B8" flatShading />
      </mesh>
      <mesh position={[-0.62, 0.025, 0]} receiveShadow>
        <boxGeometry args={[0.22, 0.04, 1.04]} />
        <meshStandardMaterial color="#94A3B8" flatShading />
      </mesh>
      <mesh position={[0.62, 0.025, 0]} receiveShadow>
        <boxGeometry args={[0.22, 0.04, 1.04]} />
        <meshStandardMaterial color="#94A3B8" flatShading />
      </mesh>

      {/* Dark Deep Underground Square Pit Shaft (y: -2.2 .. 0.02) */}
      <mesh position={[0, -1.1, 0]}>
        <boxGeometry args={[1.04, 2.2, 1.04]} />
        <meshStandardMaterial color="#090D16" roughness={0.95} />
      </mesh>
      {/* Pit inner wall contrast rim */}
      <mesh position={[0, -0.35, -0.51]}>
        <boxGeometry args={[1.02, 0.7, 0.04]} />
        <meshStandardMaterial color="#1E293B" flatShading />
      </mesh>

      {/* Glowing Side Dimension Bar: S = 60 CM (Cyan) */}
      {showSideMeasure && (
        <group position={[0, 0.09, 0.56]}>
          <mesh>
            <boxGeometry args={[1.08, 0.04, 0.05]} />
            <meshStandardMaterial color="#38BDF8" emissive="#0284C7" emissiveIntensity={0.85} />
          </mesh>
          <mesh position={[-0.54, 0, 0]}>
            <boxGeometry args={[0.04, 0.06, 0.16]} />
            <meshStandardMaterial color="#38BDF8" emissive="#0284C7" emissiveIntensity={0.85} />
          </mesh>
          <mesh position={[0.54, 0, 0]}>
            <boxGeometry args={[0.04, 0.06, 0.16]} />
            <meshStandardMaterial color="#38BDF8" emissive="#0284C7" emissiveIntensity={0.85} />
          </mesh>
        </group>
      )}

      {/* Glowing Red Diagonal Line across Square Opening: DIAGONAL = 85 CM */}
      {showDiagonalMeasure && (
        <group position={[0, 0.095, 0]} rotation={[0, Math.PI / 4, 0]}>
          <mesh>
            <boxGeometry args={[1.44, 0.045, 0.06]} />
            <meshStandardMaterial
              color="#EF4444"
              emissive="#DC2626"
              emissiveIntensity={0.7 + pulse * 0.4}
            />
          </mesh>
        </group>
      )}

      {/* 100 KG Square Cast-Iron Manhole Cover (1.12 x 0.07 x 1.12) */}
      <group
        position={[0, lidY, 0]}
        rotation={[lidRotX, lidRotY, lidRotZ]}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.12, 0.07, 1.12]} />
          <meshStandardMaterial color="#475569" flatShading metalness={0.45} roughness={0.55} />
        </mesh>
        {/* Cast-iron embossed grip rim */}
        <mesh position={[0, 0.045, 0]}>
          <boxGeometry args={[0.92, 0.02, 0.92]} />
          <meshStandardMaterial color="#64748B" flatShading metalness={0.5} />
        </mesh>
        {/* Cross rib detail */}
        <mesh position={[0, 0.055, 0]}>
          <boxGeometry args={[0.78, 0.015, 0.1]} />
          <meshStandardMaterial color="#334155" flatShading />
        </mesh>
        <mesh position={[0, 0.055, 0]}>
          <boxGeometry args={[0.1, 0.015, 0.78]} />
          <meshStandardMaterial color="#334155" flatShading />
        </mesh>
      </group>

      {/* Red Exclamation Warning Icon above Pit when Cover Falls (Scene 3) */}
      {showFallAlert && (
        <group position={[0, 0.95 + Math.sin(frame * 0.35) * 0.08, 0]} scale={0.9 + pulse * 0.15}>
          <mesh position={[0, 0.25, 0]}>
            <boxGeometry args={[0.16, 0.48, 0.16]} />
            <meshStandardMaterial color="#EF4444" emissive="#DC2626" emissiveIntensity={0.85} />
          </mesh>
          <mesh position={[0, -0.14, 0]}>
            <boxGeometry args={[0.16, 0.16, 0.16]} />
            <meshStandardMaterial color="#EF4444" emissive="#DC2626" emissiveIntensity={0.85} />
          </mesh>
        </group>
      )}
    </group>
  );
};

export interface RoundManholeProps {
  /** Position offset of round cover [x, y, z] */
  lidPos: [number, number, number];
  lidRotX: number;
  lidRotY: number;
  lidRotZ: number;
  showDiameterBar: boolean;
  /** Expanding green 360-degree load distribution rings progress (0..1) in Scene 5a */
  loadWaveProgress: number;
  /** Hide pit at center when Scene 5b rolls cover down the road? Keep pit open visibly behind! */
  showPitOpen?: boolean;
}

/**
 * Circular Manhole Assembly with stepped concrete/iron seating lip.
 * Lid radius = 0.62m > inner pit radius 0.54m -> geometrically impossible to drop into hole!
 */
export const RoundManholeAssembly: React.FC<RoundManholeProps> = ({
  lidPos,
  lidRotX,
  lidRotY,
  lidRotZ,
  showDiameterBar,
  loadWaveProgress,
}) => {
  const frame = useCurrentFrame();

  return (
    <group position={[0, 0, 0]}>
      {/* Outer Concrete Collar Ring (y = 0.028) */}
      <mesh position={[0, 0.028, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry args={[0.62, 0.84, 32]} />
        <meshStandardMaterial color="#94A3B8" flatShading />
      </mesh>

      {/* Stepped Cast-Iron Seating Lip Ring (radius 0.54 .. 0.64 at y = 0.036) */}
      <mesh position={[0, 0.036, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry args={[0.53, 0.64, 32]} />
        <meshStandardMaterial color="#1E293B" flatShading metalness={0.5} />
      </mesh>

      {/* Dark Deep Circular Pit Shaft */}
      <mesh position={[0, -0.55, 0]}>
        <cylinderGeometry args={[0.53, 0.53, 1.14, 28]} />
        <meshStandardMaterial color="#090D16" roughness={0.95} />
      </mesh>

      {/* Round Cast-Iron Cover Disk (radius 0.62m = 60 CM scaled visual) */}
      <group position={lidPos} rotation={[lidRotX, lidRotY, lidRotZ]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.62, 0.62, 0.07, 32]} />
          <meshStandardMaterial color="#475569" flatShading metalness={0.45} roughness={0.55} />
        </mesh>
        {/* Outer raised iron flange ring */}
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.46, 0.57, 32]} />
          <meshStandardMaterial color="#64748B" flatShading metalness={0.5} />
        </mesh>
        {/* Inner center bolt/emblem */}
        <mesh position={[0, 0.042, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.02, 20]} />
          <meshStandardMaterial color="#334155" flatShading />
        </mesh>

        {/* Glowing Green Diameter Bar attached to lid showing constant diameter at every angle */}
        {showDiameterBar && (
          <group position={[0, 0.075, 0]} rotation={[0, frame * 0.06, 0]}>
            <mesh>
              <boxGeometry args={[1.22, 0.04, 0.06]} />
              <meshStandardMaterial color="#10B981" emissive="#059669" emissiveIntensity={0.85} />
            </mesh>
            <mesh position={[-0.6, 0, 0]}>
              <boxGeometry args={[0.04, 0.07, 0.16]} />
              <meshStandardMaterial color="#10B981" emissive="#059669" emissiveIntensity={0.85} />
            </mesh>
            <mesh position={[0.6, 0, 0]}>
              <boxGeometry args={[0.04, 0.07, 0.16]} />
              <meshStandardMaterial color="#10B981" emissive="#059669" emissiveIntensity={0.85} />
            </mesh>
          </group>
        )}
      </group>

      {/* Scene 5a: 360-degree Expanding Green Load Distribution Wave Rings */}
      {loadWaveProgress > 0.02 &&
        [0, 0.33, 0.66].map((offset, idx) => {
          const cycle = (loadWaveProgress * 2.2 + offset) % 1;
          const r = 0.55 + cycle * 0.85;
          const opacity = (1 - cycle) * 0.85;
          return (
            <mesh
              key={idx}
              position={[0, 0.07, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <ringGeometry args={[r - 0.05, r + 0.02, 36]} />
              <meshStandardMaterial
                color="#10B981"
                emissive="#059669"
                emissiveIntensity={0.9}
                transparent
                opacity={opacity}
              />
            </mesh>
          );
        })}
    </group>
  );
};

export interface HeavyTruck3DProps {
  position: [number, number, number];
}

/**
 * Low-poly cartoon heavy construction truck driving along +X across the manhole.
 */
export const HeavyTruck3D: React.FC<HeavyTruck3DProps> = ({ position }) => {
  const wheelSpin = -position[0] / 0.34;
  const wheelOffsets: [number, number, number][] = [
    [-0.95, 0.34, 0.72],
    [-0.95, 0.34, -0.72],
    [0.85, 0.34, 0.72],
    [0.85, 0.34, -0.72],
  ];

  return (
    <group position={position}>
      {/* Chassis */}
      <mesh position={[-0.1, 0.42, 0]} castShadow>
        <boxGeometry args={[2.9, 0.18, 1.32]} />
        <meshStandardMaterial color="#1E293B" flatShading />
      </mesh>
      {/* Heavy Cargo Bed */}
      <mesh position={[-0.62, 1.02, 0]} castShadow>
        <boxGeometry args={[1.85, 1.05, 1.42]} />
        <meshStandardMaterial color="#EA580C" flatShading roughness={0.6} />
      </mesh>
      {/* Front Cab */}
      <mesh position={[0.88, 0.94, 0]} castShadow>
        <boxGeometry args={[0.92, 0.92, 1.32]} />
        <meshStandardMaterial color="#FACC15" flatShading roughness={0.5} />
      </mesh>
      {/* Cab Windshield */}
      <mesh position={[1.28, 1.08, 0]}>
        <boxGeometry args={[0.14, 0.42, 1.12]} />
        <meshStandardMaterial color="#0F172A" roughness={0.2} metalness={0.3} />
      </mesh>

      {/* 4 Chunky Spinning Tires */}
      {wheelOffsets.map((wp, idx) => (
        <group key={idx} position={wp} rotation={[0, 0, wheelSpin]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.34, 0.34, 0.24, 16]} />
            <meshStandardMaterial color="#0F172A" flatShading />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.16, 0.16, 0.26, 12]} />
            <meshStandardMaterial color="#CBD5E1" flatShading />
          </mesh>
        </group>
      ))}
    </group>
  );
};
