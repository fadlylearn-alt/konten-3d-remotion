import React from 'react';
import { getTunnelConcreteTexture } from './textures';
import { SEA } from './timeline';

export interface TunnelSegmentProps {
  x: number;
  y: number;
  length?: number;
  frontShellOpacity?: number; // 1 = normal cutaway view, 0.35 = ballast view
  showEndBulkheads?: boolean; // orange temporary watertight bulkheads on both ends
  airCoreGlow?: number;       // glowing internal buoyancy air pocket (Scene 4)
  ballastWaterLevel?: number; // 0..1 internal ballast water fill (Scene 5)
  showGinaLeft?: boolean;     // black-amber Gina rubber seal on left end
  ginaCompressed?: number;    // 0..1 rubber compression highlight
}

/**
 * Hollow 2-Lane Concrete Immersed Tube Tunnel Segment:
 * - Cutaway front lets viewer see asphalt dual roadway + warm LED lighting + ballast tanks + cars!
 */
export const TunnelSegment3D: React.FC<TunnelSegmentProps> = ({
  x,
  y,
  length = SEA.SEG_LEN,
  frontShellOpacity = 0.2,
  showEndBulkheads = false,
  airCoreGlow = 0,
  ballastWaterLevel = 0,
  showGinaLeft = false,
  ginaCompressed = 0,
}) => {
  const concreteTex = getTunnelConcreteTexture();
  const h = SEA.SEG_H;
  const d = SEA.SEG_D;

  return (
    <group position={[x, y, 0]}>
      {/* Bottom Concrete Floor Slab */}
      <mesh position={[0, -h / 2 + 0.14, 0]} castShadow receiveShadow>
        <boxGeometry args={[length, 0.28, d]} />
        <meshStandardMaterial map={concreteTex} roughness={0.85} />
      </mesh>
      {/* Top Concrete Roof Slab */}
      <mesh position={[0, h / 2 - 0.14, 0]} castShadow receiveShadow>
        <boxGeometry args={[length, 0.28, d]} />
        <meshStandardMaterial map={concreteTex} roughness={0.85} />
      </mesh>
      {/* Back Concrete Wall (-Z) */}
      <mesh position={[0, 0, -d / 2 + 0.14]} castShadow receiveShadow>
        <boxGeometry args={[length, h, 0.28]} />
        <meshStandardMaterial map={concreteTex} roughness={0.85} />
      </mesh>

      {/* Interior 2-Lane Asphalt Roadway + Center Divider + Warm LED Ceiling Lights */}
      <mesh position={[0, -h / 2 + 0.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[length - 0.08, d - 0.56]} />
        <meshStandardMaterial color="#334155" roughness={0.9} />
      </mesh>
      {/* White center lane dashed line */}
      {[-1.8, -0.6, 0.6, 1.8].map((lx, i) => (
        <mesh key={i} position={[lx, -h / 2 + 0.31, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.65, 0.08]} />
          <meshBasicMaterial color="#F8FAFC" />
        </mesh>
      ))}
      {/* Glowing warm ceiling strips inside tunnel */}
      {[-1.6, 0, 1.6].map((lx, i) => (
        <mesh key={i} position={[lx, h / 2 - 0.3, 0]}>
          <boxGeometry args={[0.9, 0.06, 0.22]} />
          <meshBasicMaterial color="#FEF08A" />
        </mesh>
      ))}

      {/* Internal Buoyancy Air Pocket Glow (Scene 4) */}
      {airCoreGlow > 0.03 && (
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[length - 0.4, h - 0.62, d - 0.62]} />
          <meshBasicMaterial color="#FDE68A" transparent opacity={airCoreGlow * 0.38} depthWrite={false} />
        </mesh>
      )}

      {/* Ballast Tank Water Fill inside Segment (Scene 5) */}
      {ballastWaterLevel > 0.02 && (
        <mesh position={[0, -h / 2 + 0.32 + ((h - 0.65) * ballastWaterLevel) / 2, 0]}>
          <boxGeometry args={[length - 0.35, (h - 0.65) * ballastWaterLevel, d - 0.6]} />
          <meshStandardMaterial color="#0EA5E9" transparent opacity={0.62} depthWrite={false} />
        </mesh>
      )}

      {/* Front Cutaway Wall (semi-transparent shell) */}
      {frontShellOpacity > 0.02 && (
        <mesh position={[0, 0, d / 2 - 0.1]}>
          <boxGeometry args={[length, h, 0.2]} />
          <meshStandardMaterial
            map={concreteTex}
            transparent
            opacity={frontShellOpacity}
            depthWrite={false}
            roughness={0.65}
          />
        </mesh>
      )}

      {/* Orange Temporary Watertight Steel Bulkheads at both ends */}
      {showEndBulkheads && (
        <>
          <mesh position={[-length / 2 + 0.08, 0, 0]}>
            <boxGeometry args={[0.14, h - 0.16, d - 0.16]} />
            <meshStandardMaterial color="#F97316" roughness={0.5} metalness={0.35} />
          </mesh>
          <mesh position={[length / 2 - 0.08, 0, 0]}>
            <boxGeometry args={[0.14, h - 0.16, d - 0.16]} />
            <meshStandardMaterial color="#F97316" roughness={0.5} metalness={0.35} />
          </mesh>
        </>
      )}

      {/* Black-Amber Gina Rubber Gasket Seal at Left Joint */}
      {showGinaLeft && (
        <group position={[-length / 2 - 0.06, 0, 0]} scale={[1 - ginaCompressed * 0.45, 1, 1]}>
          <mesh>
            <boxGeometry args={[0.24, h + 0.08, d + 0.08]} />
            <meshStandardMaterial color="#0F172A" roughness={0.6} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.12, h + 0.12, d + 0.12]} />
            <meshStandardMaterial
              color="#F59E0B"
              emissive="#F59E0B"
              emissiveIntensity={0.25 + ginaCompressed * 0.75}
            />
          </mesh>
        </group>
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Mini Cars with Glowing Headlights inside Subsea Tunnel             */
/* ------------------------------------------------------------------ */
export const TunnelCars3D: React.FC<{ frame: number; tunnelY: number }> = ({ frame, tunnelY }) => {
  const carColors = ['#EF4444', '#F59E0B', '#38BDF8', '#10B981', '#F8FAFC'];
  return (
    <group>
      {carColors.map((color, idx) => {
        const laneZ = idx % 2 === 0 ? 0.42 : -0.42;
        const dir = idx % 2 === 0 ? 1 : -1;
        const speed = 0.09 + (idx % 3) * 0.025;
        const carX = ((((frame * speed * dir + idx * 5.2) % 22) + 22) % 22) - 11;

        return (
          <group key={idx} position={[carX, tunnelY - 0.48, laneZ]}>
            <mesh>
              <boxGeometry args={[0.92, 0.28, 0.52]} />
              <meshStandardMaterial color={color} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.2, 0]}>
              <boxGeometry args={[0.52, 0.2, 0.46]} />
              <meshStandardMaterial color="#1E293B" roughness={0.25} />
            </mesh>
            <mesh position={[dir * 0.48, 0.03, 0]}>
              <boxGeometry args={[0.05, 0.12, 0.4]} />
              <meshBasicMaterial color="#FEF08A" />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Dredger Vessel (Scene 3), Twin Pontoons (S4-S5), Cargo Ship (S1/S7)*/
/* ------------------------------------------------------------------ */
export const DredgerVessel3D: React.FC<{ x: number; armAngle: number }> = ({ x, armAngle }) => (
  <group position={[x, SEA.SURFACE_Y + 0.15, -0.4]}>
    <mesh castShadow>
      <boxGeometry args={[4.2, 0.72, 1.9]} />
      <meshStandardMaterial color="#EAB308" roughness={0.55} />
    </mesh>
    <mesh position={[-1.2, 0.65, 0]}>
      <boxGeometry args={[1.2, 0.75, 1.4]} />
      <meshStandardMaterial color="#1E293B" roughness={0.5} />
    </mesh>
    {/* Excavator Boom reaching down into seabed trench */}
    <group position={[1.4, 0.45, 0.4]} rotation={[0, 0, armAngle]}>
      <mesh position={[0, -3.1, 0]}>
        <boxGeometry args={[0.28, 6.2, 0.28]} />
        <meshStandardMaterial color="#F59E0B" roughness={0.45} />
      </mesh>
      <mesh position={[0.25, -6.2, 0]}>
        <boxGeometry args={[0.85, 0.65, 0.9]} />
        <meshStandardMaterial color="#334155" metalness={0.5} />
      </mesh>
    </group>
  </group>
);

export const TwinPontoonsAndCables3D: React.FC<{
  x: number;
  segmentY: number;
  showCables: boolean;
}> = ({ x, segmentY, showCables }) => {
  const cableLen = Math.max(0.4, SEA.SURFACE_Y - (segmentY + SEA.SEG_H / 2));
  const cableMidY = segmentY + SEA.SEG_H / 2 + cableLen / 2;

  return (
    <group position={[x, 0, 0]}>
      {[-1.9, 1.9].map((px, i) => (
        <group key={i} position={[px, SEA.SURFACE_Y + 0.12, -0.1]}>
          <mesh castShadow>
            <boxGeometry args={[1.5, 0.55, 2.2]} />
            <meshStandardMaterial color="#F97316" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.48, 0]}>
            <boxGeometry args={[0.6, 0.45, 0.7]} />
            <meshStandardMaterial color="#1E293B" />
          </mesh>
          {showCables && (
            <mesh position={[0, cableMidY - (SEA.SURFACE_Y + 0.12), 0.1]}>
              <cylinderGeometry args={[0.05, 0.05, cableLen, 6]} />
              <meshStandardMaterial color="#334155" />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
};

export const SurfaceCargoShip3D: React.FC<{ x: number; frame: number }> = ({ x, frame }) => (
  <group position={[x, SEA.SURFACE_Y + Math.sin(frame * 0.12) * 0.04, -0.8]}>
    <mesh position={[0, -0.12, 0]} castShadow>
      <boxGeometry args={[3.8, 0.65, 1.4]} />
      <meshStandardMaterial color="#1E293B" roughness={0.6} />
    </mesh>
    <mesh position={[-1.2, 0.45, 0]} castShadow>
      <boxGeometry args={[0.75, 0.68, 1.1]} />
      <meshStandardMaterial color="#F8FAFC" />
    </mesh>
    {[
      [0.3, 0.35, 0.28, '#EA580C'],
      [0.3, 0.35, -0.28, '#0284C7'],
      [1.1, 0.35, 0.28, '#16A34A'],
      [1.1, 0.35, -0.28, '#EAB308'],
    ].map(([cx, cy, cz, col], i) => (
      <mesh key={i} position={[cx as number, cy as number, cz as number]}>
        <boxGeometry args={[0.7, 0.35, 0.5]} />
        <meshStandardMaterial color={col as string} />
      </mesh>
    ))}
  </group>
);
