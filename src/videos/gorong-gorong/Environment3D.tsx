import React from 'react';

interface ConeProps {
  position: [number, number, number];
}

const TrafficCone: React.FC<ConeProps> = ({ position }) => (
  <group position={position}>
    {/* Heavy dark rubber base */}
    <mesh position={[0, 0.03, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.42, 0.06, 0.42]} />
      <meshStandardMaterial color="#1E293B" flatShading roughness={0.8} />
    </mesh>
    {/* Bright orange cone body */}
    <mesh position={[0, 0.36, 0]} castShadow>
      <cylinderGeometry args={[0.05, 0.17, 0.62, 14]} />
      <meshStandardMaterial color="#F97316" flatShading roughness={0.6} />
    </mesh>
    {/* Reflective white band */}
    <mesh position={[0, 0.38, 0]}>
      <cylinderGeometry args={[0.098, 0.128, 0.14, 14]} />
      <meshStandardMaterial color="#F8FAFC" flatShading roughness={0.4} />
    </mesh>
  </group>
);

interface LowPolyTreeProps {
  position: [number, number, number];
  scale?: number;
}

const LowPolyTree: React.FC<LowPolyTreeProps> = ({ position, scale = 1 }) => (
  <group position={position} scale={scale}>
    <mesh position={[0, 0.65, 0]} castShadow>
      <cylinderGeometry args={[0.14, 0.2, 1.3, 8]} />
      <meshStandardMaterial color="#78350F" flatShading roughness={0.9} />
    </mesh>
    <mesh position={[0, 1.75, 0]} castShadow>
      <coneGeometry args={[0.85, 1.5, 7]} />
      <meshStandardMaterial color="#16A34A" flatShading roughness={0.75} />
    </mesh>
    <mesh position={[0, 2.5, 0]} castShadow>
      <coneGeometry args={[0.62, 1.2, 7]} />
      <meshStandardMaterial color="#22C55E" flatShading roughness={0.75} />
    </mesh>
  </group>
);

/**
 * Clean daytime low-to-mid poly cartoon street environment.
 * Uses >= 0.03m vertical height separation between ground layers to avoid z-fighting.
 */
export const StreetEnvironment3D: React.FC = () => {
  const dashedMarkers = [-10, -7, -4, -1.8, 1.8, 4, 7, 10];
  const buildingBlocks: {
    pos: [number, number, number];
    size: [number, number, number];
    color: string;
  }[] = [
    { pos: [-7.5, 2.2, -5.6], size: [3.2, 4.4, 2.8], color: '#E2E8F0' },
    { pos: [-3.2, 3.0, -5.8], size: [3.8, 6.0, 3.0], color: '#CBD5E1' },
    { pos: [1.5, 2.4, -5.6], size: [3.4, 4.8, 2.8], color: '#F1F5F9' },
    { pos: [6.2, 3.4, -5.9], size: [4.2, 6.8, 3.2], color: '#CBD5E1' },
    { pos: [10.8, 2.0, -5.6], size: [3.4, 4.0, 2.8], color: '#E2E8F0' },
  ];

  return (
    <group>
      {/* Distant Grassy Ground Plane below road */}
      <mesh position={[0, -0.18, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 40]} />
        <meshStandardMaterial color="#86EFAC" flatShading roughness={0.95} />
      </mesh>

      {/* Main Asphalt Road Strip (z: -2.4 .. +2.4, top at y = 0) */}
      <mesh position={[0, -0.08, 0]} receiveShadow>
        <boxGeometry args={[34, 0.16, 4.8]} />
        <meshStandardMaterial color="#334155" flatShading roughness={0.85} />
      </mesh>

      {/* White Road Edge Stripes (y = 0.015 > 0) */}
      <mesh position={[0, 0.015, -2.18]}>
        <boxGeometry args={[32, 0.02, 0.14]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.015, 2.18]}>
        <boxGeometry args={[32, 0.02, 0.14]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
      </mesh>

      {/* Center Dashed Lane Markings (avoiding center manhole zone at x=0) */}
      {dashedMarkers.map((mx) => (
        <mesh key={mx} position={[mx, 0.018, 0]}>
          <boxGeometry args={[1.4, 0.02, 0.16]} />
          <meshStandardMaterial color="#FACC15" roughness={0.5} />
        </mesh>
      ))}

      {/* North & South Concrete Sidewalks (y = 0 .. 0.16) */}
      <mesh position={[0, 0.08, -3.45]} receiveShadow>
        <boxGeometry args={[34, 0.16, 2.1]} />
        <meshStandardMaterial color="#CBD5E1" flatShading roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.08, 3.45]} receiveShadow>
        <boxGeometry args={[34, 0.16, 2.1]} />
        <meshStandardMaterial color="#CBD5E1" flatShading roughness={0.85} />
      </mesh>

      {/* Curbs with subtle bevel contrast */}
      <mesh position={[0, 0.09, -2.44]} receiveShadow>
        <boxGeometry args={[34, 0.18, 0.16]} />
        <meshStandardMaterial color="#94A3B8" flatShading roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.09, 2.44]} receiveShadow>
        <boxGeometry args={[34, 0.18, 0.16]} />
        <meshStandardMaterial color="#94A3B8" flatShading roughness={0.8} />
      </mesh>

      {/* Low-Poly City Buildings along far sidewalk */}
      {buildingBlocks.map((b, idx) => (
        <group key={idx} position={b.pos}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={b.size} />
            <meshStandardMaterial color={b.color} flatShading roughness={0.85} />
          </mesh>
          {/* Accent roof trim */}
          <mesh position={[0, b.size[1] / 2 + 0.08, 0]}>
            <boxGeometry args={[b.size[0] + 0.12, 0.16, b.size[2] + 0.12]} />
            <meshStandardMaterial color="#64748B" flatShading />
          </mesh>
        </group>
      ))}

      {/* Cartoon Trees along sidewalk */}
      <LowPolyTree position={[-5.4, 0.16, -3.6]} scale={0.95} />
      <LowPolyTree position={[4.1, 0.16, -3.6]} scale={1.05} />
      <LowPolyTree position={[8.6, 0.16, -3.6]} scale={0.9} />

      {/* Orange Project Traffic Cones flanking work area */}
      <TrafficCone position={[-1.85, 0.0, -1.55]} />
      <TrafficCone position={[1.85, 0.0, -1.55]} />
      <TrafficCone position={[-1.85, 0.0, 1.55]} />
    </group>
  );
};
