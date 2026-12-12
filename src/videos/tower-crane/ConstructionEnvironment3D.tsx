import React from 'react';
import { useCurrentFrame } from 'remotion';

const TrafficCone3D: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.04, 0]}>
      <boxGeometry args={[0.45, 0.08, 0.45]} />
      <meshStandardMaterial color="#1E293B" flatShading roughness={0.85} />
    </mesh>
    <mesh position={[0, 0.34, 0]}>
      <cylinderGeometry args={[0.06, 0.18, 0.56, 10]} />
      <meshStandardMaterial color="#F97316" flatShading roughness={0.6} />
    </mesh>
    <mesh position={[0, 0.36, 0]}>
      <cylinderGeometry args={[0.105, 0.135, 0.14, 10]} />
      <meshStandardMaterial color="#F8FAFC" flatShading roughness={0.4} />
    </mesh>
  </group>
);

export interface SkyscraperProps {
  floors?: number;
}

/**
 * Under-construction mid-poly skyscraper beside the Tower Crane.
 */
export const SkyscraperUnderConstruction3D: React.FC<SkyscraperProps> = ({
  floors = 8,
}) => {
  const floorHeight = 1.65;
  const colsX = [-2.2, 0, 2.2];
  const colsZ = [-1.6, 1.6];
  const totalH = floors * floorHeight;

  return (
    <group position={[-6.0, 0, -2.6]}>
      {/* Base lobby podium */}
      <mesh position={[0, 0.35, 0]}>
        <boxGeometry args={[5.4, 0.7, 4.0]} />
        <meshStandardMaterial color="#64748B" flatShading roughness={0.88} />
      </mesh>

      {/* Stacked reinforced concrete floor slabs */}
      {Array.from({ length: floors }).map((_, idx) => {
        const y = 0.7 + (idx + 1) * floorHeight;
        const isTop = idx === floors - 1;
        return (
          <group key={idx}>
            <mesh position={[0, y, 0]}>
              <boxGeometry args={[5.2, 0.24, 3.8]} />
              <meshStandardMaterial
                color={isTop ? '#94A3B8' : '#CBD5E1'}
                flatShading
                roughness={0.82}
              />
            </mesh>
            {/* Glass curtain wall panels on lower completed floors */}
            {idx < floors - 2 && (
              <mesh position={[0, y - floorHeight * 0.5, 0]}>
                <boxGeometry args={[4.7, floorHeight - 0.28, 3.3]} />
                <meshStandardMaterial color="#38BDF8" flatShading roughness={0.28} metalness={0.18} />
              </mesh>
            )}
            {/* Orange safety barrier rim on top active deck */}
            {idx >= floors - 2 && (
              <mesh position={[0, y + 0.28, 1.82]}>
                <boxGeometry args={[5.1, 0.12, 0.1]} />
                <meshStandardMaterial color="#F97316" flatShading />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Vertical structural concrete columns */}
      {colsX.map((cx) =>
        colsZ.map((cz) => (
          <mesh key={`${cx}-${cz}`} position={[cx, 0.7 + totalH * 0.5, cz]}>
            <boxGeometry args={[0.32, totalH + 0.3, 0.32]} />
            <meshStandardMaterial color="#94A3B8" flatShading roughness={0.85} />
          </mesh>
        ))
      )}
    </group>
  );
};

export interface HelicopterProps {
  position: [number, number, number];
  opacityScale: number; // 0..1 pop & fade
}

/**
 * Cartoon low-poly Helicopter with glowing red 'X' dismissal icon for Scene 1 Hook.
 */
export const HelicopterWithCross3D: React.FC<HelicopterProps> = ({
  position,
  opacityScale,
}) => {
  const frame = useCurrentFrame();
  if (opacityScale <= 0.03) return null;

  const hoverY = Math.sin(frame * 0.22) * 0.18;
  const rotorSpin = frame * 0.95;

  return (
    <group position={[position[0], position[1] + hoverY, position[2]]} scale={opacityScale}>
      {/* Helicopter cartoon cabin */}
      <mesh position={[0, 0, 0]} rotation={[0, 0, -0.08]}>
        <boxGeometry args={[1.9, 1.05, 1.1]} />
        <meshStandardMaterial color="#EF4444" flatShading roughness={0.55} />
      </mesh>
      <mesh position={[0.72, 0.06, 0]}>
        <boxGeometry args={[0.75, 0.68, 0.96]} />
        <meshStandardMaterial color="#BAE6FD" flatShading roughness={0.25} />
      </mesh>
      {/* Tail boom & fin */}
      <mesh position={[-1.65, 0.12, 0]}>
        <boxGeometry args={[1.6, 0.28, 0.28]} />
        <meshStandardMaterial color="#F8FAFC" flatShading roughness={0.6} />
      </mesh>
      <mesh position={[-2.35, 0.42, 0]}>
        <boxGeometry args={[0.35, 0.65, 0.16]} />
        <meshStandardMaterial color="#EF4444" flatShading />
      </mesh>
      {/* Skids */}
      <mesh position={[0, -0.72, 0.45]}>
        <boxGeometry args={[1.8, 0.1, 0.1]} />
        <meshStandardMaterial color="#1E293B" flatShading />
      </mesh>
      <mesh position={[0, -0.72, -0.45]}>
        <boxGeometry args={[1.8, 0.1, 0.1]} />
        <meshStandardMaterial color="#1E293B" flatShading />
      </mesh>
      {/* Spinning Main Rotor */}
      <group position={[0, 0.72, 0]} rotation={[0, rotorSpin, 0]}>
        <mesh>
          <boxGeometry args={[3.4, 0.06, 0.2]} />
          <meshStandardMaterial color="#1E293B" flatShading />
        </mesh>
        <mesh>
          <boxGeometry args={[0.2, 0.06, 3.4]} />
          <meshStandardMaterial color="#1E293B" flatShading />
        </mesh>
      </group>

      {/* Big Red 3D 'X' over helicopter */}
      <group position={[0, 0.15, 0.85]}>
        <mesh rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[2.6, 0.36, 0.22]} />
          <meshStandardMaterial color="#EF4444" emissive="#DC2626" emissiveIntensity={0.8} flatShading />
        </mesh>
        <mesh rotation={[0, 0, -Math.PI / 4]}>
          <boxGeometry args={[2.6, 0.36, 0.22]} />
          <meshStandardMaterial color="#EF4444" emissive="#DC2626" emissiveIntensity={0.8} flatShading />
        </mesh>
      </group>
    </group>
  );
};

export interface MobileCraneProps {
  boomSwingY: number;
  hookEndPos: [number, number, number];
}

/**
 * Simple cartoon Mobile Crane Truck used in Scene 2 to stack lower mast segments onto the foundation.
 */
export const MobileCraneTruck3D: React.FC<MobileCraneProps> = ({
  boomSwingY,
}) => (
  <group position={[-4.6, 0, 2.5]} rotation={[0, 0.38, 0]}>
    {/* Truck Chassis */}
    <mesh position={[0, 0.55, 0]}>
      <boxGeometry args={[3.4, 0.5, 1.5]} />
      <meshStandardMaterial color="#FACC15" flatShading roughness={0.65} />
    </mesh>
    {/* Driver Cab */}
    <mesh position={[1.25, 1.05, 0]}>
      <boxGeometry args={[0.95, 0.85, 1.38]} />
      <meshStandardMaterial color="#F97316" flatShading roughness={0.6} />
    </mesh>
    <mesh position={[1.45, 1.15, 0]}>
      <boxGeometry args={[0.6, 0.42, 1.24]} />
      <meshStandardMaterial color="#BAE6FD" flatShading roughness={0.25} />
    </mesh>
    {/* 6 Wheels */}
    {[-1.15, 0, 1.15].map((wx) => (
      <group key={wx}>
        <mesh position={[wx, 0.32, 0.78]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.32, 0.32, 0.22, 12]} />
          <meshStandardMaterial color="#0F172A" flatShading />
        </mesh>
        <mesh position={[wx, 0.32, -0.78]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.32, 0.32, 0.22, 12]} />
          <meshStandardMaterial color="#0F172A" flatShading />
        </mesh>
      </group>
    ))}
    {/* Turret + Angled Boom */}
    <group position={[-0.35, 0.95, 0]} rotation={[0, boomSwingY, 0]}>
      <mesh position={[0, 0.35, 0]}>
        <boxGeometry args={[1.1, 0.65, 1.1]} />
        <meshStandardMaterial color="#EAB308" flatShading />
      </mesh>
      <group position={[0.2, 0.55, 0]} rotation={[0, 0, 0.78]}>
        <mesh position={[2.6, 0, 0]}>
          <boxGeometry args={[5.4, 0.36, 0.36]} />
          <meshStandardMaterial color="#FACC15" flatShading />
        </mesh>
        <mesh position={[5.2, -1.2, 0]} rotation={[0, 0, -0.78]}>
          <cylinderGeometry args={[0.04, 0.04, 2.2, 6]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
      </group>
    </group>
  </group>
);

/**
 * Construction site pad, thick concrete crane foundation, cones, and neighboring skyscraper.
 */
export const ConstructionEnvironment3D: React.FC<{ skyscraperFloors?: number }> = ({
  skyscraperFloors = 8,
}) => (
  <group>
    {/* Distant grass ground */}
    <mesh position={[0, -0.18, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[90, 90]} />
      <meshStandardMaterial color="#86EFAC" flatShading roughness={0.95} />
    </mesh>

    {/* Concrete construction jobsite pad */}
    <mesh position={[-1.5, -0.05, -0.5]}>
      <boxGeometry args={[20, 0.16, 16]} />
      <meshStandardMaterial color="#CBD5E1" flatShading roughness={0.9} />
    </mesh>

    {/* Thick Reinforced Concrete Foundation Pad under Tower Crane (y = 0 .. 0.65) */}
    <mesh position={[0, 0.3, 0]}>
      <boxGeometry args={[3.1, 0.6, 3.1]} />
      <meshStandardMaterial color="#64748B" flatShading roughness={0.88} />
    </mesh>
    <mesh position={[0, 0.63, 0]}>
      <boxGeometry args={[1.8, 0.12, 1.8]} />
      <meshStandardMaterial color="#475569" flatShading roughness={0.8} />
    </mesh>

    {/* Safety Cones around site */}
    <TrafficCone3D position={[2.2, 0.03, 2.2]} />
    <TrafficCone3D position={[-2.4, 0.03, 2.4]} />
    <TrafficCone3D position={[4.5, 0.03, 1.8]} />
    <TrafficCone3D position={[2.5, 0.03, -2.5]} />

    <SkyscraperUnderConstruction3D floors={skyscraperFloors} />
  </group>
);
