import React, { useMemo } from 'react';
import { getCanyonCliffTexture, getCloudTexture, getSkyTexture, V35_COLORS } from './textures';
import { BRIDGE } from './timeline';

export const SkyAndClouds3D: React.FC<{ frame: number }> = ({ frame }) => {
  const skyTex = getSkyTexture();
  const cloudTex = getCloudTexture();

  const clouds = useMemo(
    () => [
      { basePos: [-14, 12.0, -24] as [number, number, number], scale: [12, 4.6, 1] as [number, number, number], speed: 0.022 },
      { basePos: [1, 14.5, -26] as [number, number, number], scale: [15, 5.4, 1] as [number, number, number], speed: 0.015 },
      { basePos: [15, 12.2, -23] as [number, number, number], scale: [11, 4.2, 1] as [number, number, number], speed: 0.026 },
    ],
    []
  );

  return (
    <group>
      <mesh position={[0, 6.5, -30]}>
        <planeGeometry args={[92, 64]} />
        <meshBasicMaterial map={skyTex} depthWrite={false} />
      </mesh>
      {clouds.map((c, i) => {
        const driftX = ((c.basePos[0] + frame * c.speed + 44) % 88) - 44;
        return (
          <mesh key={i} position={[driftX, c.basePos[1], c.basePos[2]]} scale={c.scale}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial map={cloudTex} transparent opacity={0.62} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * Penampang Jurang V-Gorge Dalam + Tebing Berlapis + Sungai Semi-Transparan di Dasar.
 */
export const GorgeWorld3D: React.FC<{
  frame: number;
  showDepthRuler: boolean;
}> = ({ frame, showDepthRuler }) => {
  const cliffTex = getCanyonCliffTexture();
  const riverWave = Math.sin(frame * 0.16) * 0.05;
  const riverFlowOffset = (frame * 0.08) % 3;

  // Stepped V-gorge terraces on Left & Right slopes (deep & airtight down to BOTTOM_Y = -11.2)
  const terraces = [
    { cx: 11.4, w: 5.2, topY: BRIDGE.DECK_Y, z: -2.0, d: 9.2 }, // high cliff rim (+-8.8 .. +-14.0)
    { cx: 7.4, w: 4.2, topY: -2.6, z: -2.0, d: 9.2 },           // mid rock slope supporting piers (+-5.3 .. +-9.5)
  ];

  return (
    <group>
      {/* 1. Deep Airtight Riverbed Foundation spanning full X (-14 .. +14, y = -11.2 .. -7.2) */}
      <mesh position={[0, -9.2, -2.0]} receiveShadow>
        <boxGeometry args={[28.4, 4.0, 9.2]} />
        <meshStandardMaterial map={cliffTex} roughness={0.96} />
      </mesh>

      {/* Distant Gorge Back Wall closing canyon horizon nicely behind river */}
      <mesh position={[0, -3.5, -6.2]} receiveShadow>
        <boxGeometry args={[28.4, 15.4, 1.0]} />
        <meshStandardMaterial color="#4B443E" roughness={0.95} />
      </mesh>

      {/* 2. Stepped V-Gorge Terraces (Left & Right Slopes) */}
      {terraces.map((t, idx) =>
        [-1, 1].map((sign) => {
          const h = t.topY - -7.2;
          return (
            <group key={`${idx}-${sign}`}>
              <mesh position={[sign * t.cx, -7.2 + h / 2, t.z]} receiveShadow>
                <boxGeometry args={[t.w, h, t.d]} />
                <meshStandardMaterial map={cliffTex} roughness={0.95} />
              </mesh>
              {/* Lush green cliff rim cap on top terrace */}
              {idx === 0 && (
                <mesh position={[sign * t.cx, t.topY + 0.12, t.z]}>
                  <boxGeometry args={[t.w + 0.05, 0.25, t.d + 0.05]} />
                  <meshStandardMaterial color={V35_COLORS.cliffTop} roughness={0.9} />
                </mesh>
              )}
            </group>
          );
        })
      )}

      {/* Low-Poly Cliff Trees on Both High Rims */}
      {[
        [-11.8, BRIDGE.DECK_Y + 0.25, -3.5],
        [-10.2, BRIDGE.DECK_Y + 0.25, 1.2],
        [11.6, BRIDGE.DECK_Y + 0.25, -3.2],
        [10.0, BRIDGE.DECK_Y + 0.25, 1.4],
      ].map(([tx, ty, tz], i) => (
        <group key={i} position={[tx, ty, tz]}>
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.1, 0.14, 0.9, 7]} />
            <meshStandardMaterial color="#78350F" />
          </mesh>
          <mesh position={[0, 1.25, 0]}>
            <coneGeometry args={[0.65, 1.2, 7]} />
            <meshStandardMaterial color="#16A34A" flatShading />
          </mesh>
          <mesh position={[0, 1.85, 0]}>
            <coneGeometry args={[0.45, 0.9, 7]} />
            <meshStandardMaterial color="#22C55E" flatShading />
          </mesh>
        </group>
      ))}

      {/* 3. Semi-Transparent Deep River Flowing at Bottom of Chasm (y = -7.2 .. -5.6) */}
      <mesh position={[0, -6.4, -1.6]}>
        <boxGeometry args={[11.0, 1.6, 8.2]} />
        <meshStandardMaterial
          color={V35_COLORS.river}
          transparent
          opacity={0.62}
          roughness={0.18}
          metalness={0.12}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, BRIDGE.RIVER_Y + riverWave, -1.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[11.0, 8.2]} />
        <meshBasicMaterial color="#38BDF8" transparent opacity={0.45} depthWrite={false} />
      </mesh>
      {/* Animated white river foam streaks */}
      {[-3.0, -0.5, 2.0].map((rz, ri) => {
        const fx = -3.8 + ((riverFlowOffset + ri * 1.1) % 3);
        return (
          <mesh key={ri} position={[fx, BRIDGE.RIVER_Y + 0.05, rz]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.6, 0.16]} />
            <meshBasicMaterial color="#E0F2FE" transparent opacity={0.7} />
          </mesh>
        );
      })}

      {/* 4. Scene 1 Depth Ruler: JURANG > 100 METER (from River -5.6 to Deck +4.8) */}
      {showDepthRuler && (
        <group position={[0, 0, 1.85]}>
          <mesh position={[0, (BRIDGE.RIVER_Y + BRIDGE.DECK_Y) / 2, 0]}>
            <boxGeometry args={[0.16, BRIDGE.DECK_Y - BRIDGE.RIVER_Y, 0.16]} />
            <meshBasicMaterial color="#F59E0B" />
          </mesh>
          <mesh position={[0.45, BRIDGE.RIVER_Y, 0]}>
            <boxGeometry args={[0.95, 0.14, 0.14]} />
            <meshBasicMaterial color="#F59E0B" />
          </mesh>
          <mesh position={[0.45, BRIDGE.DECK_Y, 0]}>
            <boxGeometry args={[0.95, 0.14, 0.14]} />
            <meshBasicMaterial color="#F59E0B" />
          </mesh>
        </group>
      )}
    </group>
  );
};
