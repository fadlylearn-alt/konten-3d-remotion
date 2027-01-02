import React, { useMemo } from 'react';
import { FakeAoShadow } from '../../components/v4';
import { mulberry32, Vec3 } from '../../utils/v4Realism';
import { V77_COLORS } from './textures';

export interface JaguarSedan3DProps {
  position: Vec3;
  rotationY?: number;
  frame: number;
  /** 0 = normal glossy mirror, 1 = visibly melted/drooping mirror with heat glow. */
  melt01?: number;
  /** 0 = no heat smoke, 1 = active thin wispy smoke rising from mirror & hood. */
  smokeIntensity?: number;
  /** Optional scale multiplier (default 1.0 realistic proportions). */
  scale?: number;
}

/**
 * Dark metallic luxury sedan (Jaguar XJ-inspired) parked tightly on Eastcheap road (Y = 0).
 * Every wheel bottom sits strictly at local Y = 0 (center Y = 0.34, radius = 0.34).
 * Left wing mirror (facing -X / Walkie-Talkie facade) droops & emits deterministic heat smoke!
 */
export const JaguarSedan3D: React.FC<JaguarSedan3DProps> = ({
  position,
  rotationY = 0,
  frame,
  melt01 = 0,
  smokeIntensity = 0,
  scale = 1,
}) => {
  const smokePuffs = useMemo(() => {
    const rand = mulberry32(7741);
    return Array.from({ length: 16 }, (_, i) => ({
      id: i,
      originX: i < 10 ? -0.96 + (rand() - 0.5) * 0.14 : -0.45 + (rand() - 0.5) * 0.5,
      originY: i < 10 ? 0.94 : 0.78,
      originZ: i < 10 ? 0.52 + (rand() - 0.5) * 0.16 : 1.05 + (rand() - 0.5) * 0.65,
      phase: rand(),
      speed: 0.018 + rand() * 0.014,
      driftX: (rand() - 0.5) * 0.55,
      driftZ: (rand() - 0.5) * 0.45,
      baseR: 0.09 + rand() * 0.09,
    }));
  }, []);

  const m = Math.max(0, Math.min(1, melt01));
  const sInt = Math.max(0, Math.min(1, smokeIntensity));
  const wheelY = 0.34;
  const wheelPositions: [number, number, number][] = [
    [-0.86, wheelY, 1.38],
    [0.86, wheelY, 1.38],
    [-0.86, wheelY, -1.36],
    [0.86, wheelY, -1.36],
  ];

  // Mirror shell heat color shift (gloss black -> blistered amber/red edge)
  const mirrorEmissive = m > 0.05 ? '#F97316' : '#000000';

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Grounding Fake AO directly beneath chassis at asphalt surface */}
      <FakeAoShadow position={[0, 0.016, 0]} width={2.55} depth={5.35} opacity={0.82} strength={0.76} />

      {/* Lower dark underbody pan (bridges wheels cleanly) */}
      <mesh position={[0, 0.30, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.66, 0.18, 4.35]} />
        <meshStandardMaterial color="#0F141A" roughness={0.78} metalness={0.25} />
      </mesh>

      {/* Main sculpted sedan body */}
      <mesh position={[0, 0.58, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.86, 0.44, 4.62]} />
        <meshStandardMaterial
          color={V77_COLORS.jaguarPaint}
          roughness={0.18}
          metalness={0.86}
          envMapIntensity={1.25}
        />
      </mesh>

      {/* Gently sloped front hood catching the reflected glare */}
      <mesh position={[0, 0.78, 1.38]} rotation={[0.06, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.72, 0.11, 1.62]} />
        <meshStandardMaterial
          color={V77_COLORS.jaguarPaint}
          roughness={0.14}
          metalness={0.92}
          envMapIntensity={1.4}
          emissive="#FF8A2B"
          emissiveIntensity={m * 0.22}
        />
      </mesh>

      {/* Rear trunk deck */}
      <mesh position={[0, 0.80, -1.68]} rotation={[-0.04, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.72, 0.12, 1.04]} />
        <meshStandardMaterial
          color={V77_COLORS.jaguarPaint}
          roughness={0.18}
          metalness={0.88}
          envMapIntensity={1.25}
        />
      </mesh>

      {/* Sleek cabin greenhouse */}
      <mesh position={[0, 1.08, -0.22]} castShadow receiveShadow>
        <boxGeometry args={[1.56, 0.54, 2.32]} />
        <meshStandardMaterial
          color="#1D2733"
          roughness={0.09}
          metalness={0.85}
          envMapIntensity={1.45}
        />
      </mesh>

      {/* Roof panel */}
      <mesh position={[0, 1.36, -0.26]} castShadow receiveShadow>
        <boxGeometry args={[1.48, 0.08, 2.02]} />
        <meshStandardMaterial
          color={V77_COLORS.jaguarPaint}
          roughness={0.16}
          metalness={0.88}
          envMapIntensity={1.3}
        />
      </mesh>

      {/* Sloped front windshield */}
      <mesh position={[0, 1.07, 0.99]} rotation={[-0.56, 0, 0]}>
        <boxGeometry args={[1.44, 0.62, 0.06]} />
        <meshStandardMaterial
          color="#24384B"
          roughness={0.06}
          metalness={0.92}
          envMapIntensity={1.6}
        />
      </mesh>

      {/* Sloped rear windshield */}
      <mesh position={[0, 1.06, -1.42]} rotation={[0.58, 0, 0]}>
        <boxGeometry args={[1.42, 0.56, 0.06]} />
        <meshStandardMaterial
          color="#203142"
          roughness={0.08}
          metalness={0.9}
          envMapIntensity={1.5}
        />
      </mesh>

      {/* Signature chrome side window trim */}
      {[-0.79, 0.79].map((sx, idx) => (
        <mesh key={`trim-${idx}`} position={[sx, 0.85, -0.20]}>
          <boxGeometry args={[0.025, 0.04, 2.28]} />
          <meshStandardMaterial color={V77_COLORS.jaguarChrome} roughness={0.18} metalness={0.92} />
        </mesh>
      ))}

      {/* Front chrome grille & bumper */}
      <mesh position={[0, 0.52, 2.315]}>
        <boxGeometry args={[0.88, 0.24, 0.05]} />
        <meshStandardMaterial color="#232B34" roughness={0.45} metalness={0.7} />
      </mesh>
      <mesh position={[0, 0.52, 2.33]}>
        <boxGeometry args={[0.92, 0.04, 0.04]} />
        <meshStandardMaterial color={V77_COLORS.jaguarChrome} roughness={0.2} metalness={0.95} />
      </mesh>
      {/* Headlights */}
      {[-0.64, 0.64].map((hx, idx) => (
        <mesh key={`hl-${idx}`} position={[hx, 0.60, 2.315]}>
          <boxGeometry args={[0.32, 0.12, 0.04]} />
          <meshStandardMaterial color="#EFF6FF" emissive="#DCEBFF" emissiveIntensity={0.45} roughness={0.15} />
        </mesh>
      ))}
      {/* Taillights */}
      {[-0.64, 0.64].map((tx, idx) => (
        <mesh key={`tl-${idx}`} position={[tx, 0.62, -2.315]}>
          <boxGeometry args={[0.34, 0.11, 0.04]} />
          <meshStandardMaterial color="#991B1B" emissive="#DC2626" emissiveIntensity={0.35} roughness={0.2} />
        </mesh>
      ))}

      {/* Right wing mirror (away from building, unaffected) */}
      <group position={[0.91, 0.90, 0.52]}>
        <mesh position={[-0.06, -0.02, 0]} rotation={[0, 0, 0.35]}>
          <boxGeometry args={[0.14, 0.06, 0.07]} />
          <meshStandardMaterial color={V77_COLORS.jaguarPaint} roughness={0.2} metalness={0.85} />
        </mesh>
        <mesh position={[0.06, 0.01, -0.01]} castShadow>
          <boxGeometry args={[0.20, 0.13, 0.12]} />
          <meshStandardMaterial color={V77_COLORS.jaguarPaint} roughness={0.18} metalness={0.88} />
        </mesh>
      </group>

      {/* LEFT WING MIRROR (facing Walkie-Talkie -X) — MELTS & DROOPS UNDER 91°C GLARE! */}
      <group position={[-0.91, 0.90, 0.52]}>
        {/* Mounting stalk tightly attached to door */}
        <mesh position={[0.07, -0.02, 0]} rotation={[0, 0, -0.35]}>
          <boxGeometry args={[0.15, 0.06, 0.08]} />
          <meshStandardMaterial color={V77_COLORS.jaguarPaint} roughness={0.22} metalness={0.85} />
        </mesh>
        {/* Drooping melted mirror housing */}
        <group
          position={[-0.05, 0.01 - m * 0.09, -0.01]}
          rotation={[m * 0.42, 0, m * 0.68]}
          scale={[1 + m * 0.12, 1 - m * 0.24, 1 + m * 0.28]}
        >
          <mesh castShadow>
            <boxGeometry args={[0.22, 0.13, 0.12]} />
            <meshStandardMaterial
              color={m > 0.3 ? '#2B1F1B' : V77_COLORS.jaguarPaint}
              roughness={0.18 + m * 0.42}
              metalness={0.85 - m * 0.45}
              emissive={mirrorEmissive}
              emissiveIntensity={m * 0.72}
            />
          </mesh>
          {/* Melted drip bead under housing */}
          {m > 0.15 && (
            <mesh position={[-0.05, -0.08 - m * 0.06, 0.01]} scale={[0.7, 0.9 + m * 0.85, 0.7]}>
              <sphereGeometry args={[0.048, 8, 6]} />
              <meshStandardMaterial
                color="#1E1715"
                roughness={0.25}
                metalness={0.35}
                emissive="#FB923C"
                emissiveIntensity={m * 0.6}
              />
            </mesh>
          )}
        </group>
      </group>

      {/* 4 Wheels & alloy rims seated strictly at Y = 0 */}
      {wheelPositions.map(([wx, wy, wz], idx) => (
        <group key={`wh-${idx}`} position={[wx, wy, wz]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
            <cylinderGeometry args={[wheelY, wheelY, 0.24, 18]} />
            <meshStandardMaterial color="#181A1F" roughness={0.88} metalness={0.08} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.21, 0.21, 0.255, 10]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.24} metalness={0.88} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.08, 0.08, 0.265, 8]} />
            <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.85} />
          </mesh>
        </group>
      ))}

      {/* Deterministic wispy heat smoke rising from the melted mirror & hood */}
      {sInt > 0.02 &&
        smokePuffs.map((p) => {
          const u = ((frame * p.speed + p.phase) % 1 + 1) % 1;
          const rise = u * 2.25;
          const sc = (0.65 + u * 2.65) * (0.65 + sInt * 0.55);
          const alpha = Math.sin(u * Math.PI) * 0.26 * sInt;
          return (
            <mesh
              key={`sm-${p.id}`}
              position={[
                p.originX + Math.sin(frame * 0.05 + p.id) * 0.14 + p.driftX * u,
                p.originY + rise,
                p.originZ + p.driftZ * u,
              ]}
              scale={[sc, sc * 0.92, sc]}
            >
              <dodecahedronGeometry args={[p.baseR, 0]} />
              <meshStandardMaterial
                color="#ECE9E2"
                transparent
                opacity={alpha}
                roughness={1}
                depthWrite={false}
              />
            </mesh>
          );
        })}
    </group>
  );
};
