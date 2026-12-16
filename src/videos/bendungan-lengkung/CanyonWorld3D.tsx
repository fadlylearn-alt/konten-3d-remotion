import React, { useMemo } from 'react';
import {
  getCloudTexture,
  getGraniteCliffTexture,
  getRiverbedTexture,
  getSkyTexture,
  V36_COLORS,
} from './textures';
import { DAM } from './timeline';

export const SkyAndClouds3D: React.FC<{ frame: number }> = ({ frame }) => {
  const skyTex = getSkyTexture();
  const cloudTex = getCloudTexture();

  const clouds = useMemo(
    () => [
      { basePos: [-15, 13.5, -27] as [number, number, number], scale: [12, 4.6, 1] as [number, number, number], speed: 0.02 },
      { basePos: [2, 16.0, -29] as [number, number, number], scale: [16, 5.6, 1] as [number, number, number], speed: 0.014 },
      { basePos: [16, 13.2, -26] as [number, number, number], scale: [11, 4.2, 1] as [number, number, number], speed: 0.025 },
    ],
    []
  );

  return (
    <group>
      <mesh position={[0, 7.0, -34]}>
        <planeGeometry args={[105, 72]} />
        <meshBasicMaterial map={skyTex} depthWrite={false} />
      </mesh>
      {clouds.map((c, i) => {
        const driftX = ((c.basePos[0] + frame * c.speed + 45) % 90) - 45;
        return (
          <mesh key={i} position={[driftX, c.basePos[1], c.basePos[2]]} scale={c.scale}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial map={cloudTex} transparent opacity={0.6} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * Diorama Ngarai V-Gorge Granit + Waduk Semi-Transparan (opacity 0.65) + Sungai Hilir Berbatu.
 * Polesan #2: Blok dasar granit dalam hingga y = -10.8 agar memenuhi frame vertikal bawah.
 * Scene 3 Cutaway: sideCutawayMode membuka sisi kanan waduk agar segitiga tekanan terlihat jelas.
 * Scene 5 X-ray: abutmentOpacity < 1 membuat tepi tebing granit transparan untuk menampilkan aliran gaya.
 */
export const CanyonWorld3D: React.FC<{
  frame: number;
  abutmentOpacity: number;
  sideCutawayMode: boolean;
  waterLevelBoost: number;
}> = ({ frame, abutmentOpacity, sideCutawayMode, waterLevelBoost }) => {
  const cliffTex = getGraniteCliffTexture();
  const riverbedTex = getRiverbedTexture();
  const isXrayAbutment = abutmentOpacity < 0.99;

  const waterSurfaceY = DAM.WATER_Y + waterLevelBoost;
  const waterHeight = waterSurfaceY - DAM.BASE_Y;
  const shimmer = Math.sin(frame * 0.14) * 0.04;
  const flowZ = (frame * 0.09) % 3.2;

  // V-gorge stepped granite slopes (inner walls from x=+-4.5 to +-14.5)
  const canyonSteps = [
    // Inner low granite bench (abutment base)
    { cx: 6.2, w: 3.4, topY: 1.8, z: -0.6, d: 21.0, isAbutment: true },
    // Mid granite gorge cliff holding upper dam wings
    { cx: 9.2, w: 4.0, topY: 6.4, z: -0.6, d: 21.0, isAbutment: true },
    // Outer mountain peak shoulder
    { cx: 12.6, w: 4.8, topY: 8.6, z: -0.6, d: 21.0, isAbutment: false },
  ];

  // Downstream riverbed boulders
  const boulders = useMemo(
    () => [
      [-1.8, DAM.BASE_Y + 0.18, 4.2, 0.45],
      [2.1, DAM.BASE_Y + 0.2, 5.5, 0.52],
      [-2.7, DAM.BASE_Y + 0.16, 7.0, 0.4],
      [1.2, DAM.BASE_Y + 0.15, 8.2, 0.36],
      [-0.6, DAM.BASE_Y + 0.14, 6.2, 0.3],
    ],
    []
  );

  return (
    <group>
      {/* 1. Deep Bedrock Foundation filling bottom of portrait frame (y = -10.8 .. -3.6) */}
      <mesh position={[0, (DAM.BASE_Y + DAM.BOTTOM_Y) / 2, -0.6]} receiveShadow>
        <boxGeometry args={[30.0, DAM.BASE_Y - DAM.BOTTOM_Y, 21.0]} />
        <meshStandardMaterial map={cliffTex} roughness={0.95} />
      </mesh>

      {/* Rocky downstream & upstream riverbed cap at y = -3.6 */}
      <mesh position={[0, DAM.BASE_Y + 0.02, -0.6]} receiveShadow>
        <boxGeometry args={[10.5, 0.06, 21.0]} />
        <meshStandardMaterial map={riverbedTex} roughness={0.92} />
      </mesh>

      {/* Downstream boulders */}
      {boulders.map(([bx, by, bz, br], idx) => (
        <mesh key={idx} position={[bx, by, bz]} castShadow receiveShadow>
          <dodecahedronGeometry args={[br, 0]} />
          <meshStandardMaterial color="#78716C" roughness={0.9} />
        </mesh>
      ))}

      {/* Distant upstream mountain backdrop closing reservoir horizon */}
      <mesh position={[0, 1.5, -11.4]} receiveShadow>
        <boxGeometry args={[30.0, 14.0, 1.4]} />
        <meshStandardMaterial map={cliffTex} roughness={0.95} />
      </mesh>

      {/* 2. Stepped V-Gorge Granite Cliffs (Left & Right) */}
      {canyonSteps.map((s, idx) =>
        [-1, 1].map((sign) => {
          // In Scene 3 side-cutaway, hide right outer/mid cliff on foreground so camera sees inside reservoir cleanly
          if (sideCutawayMode && sign === 1 && idx >= 1) {
            return null;
          }
          const h = s.topY - DAM.BASE_Y;
          const matOpacity = s.isAbutment ? abutmentOpacity : 1;
          const matTransparent = s.isAbutment && isXrayAbutment;
          return (
            <group key={`${idx}-${sign}`}>
              <mesh position={[sign * s.cx, DAM.BASE_Y + h / 2, s.z]} receiveShadow castShadow>
                <boxGeometry args={[s.w, h, s.d]} />
                <meshStandardMaterial
                  map={cliffTex}
                  roughness={0.94}
                  transparent={matTransparent}
                  opacity={matOpacity}
                  depthWrite={!matTransparent}
                />
              </mesh>
              {/* Mossy green cliff cap on upper shoulders */}
              {idx >= 1 && !matTransparent && (
                <mesh position={[sign * s.cx, s.topY + 0.14, s.z]}>
                  <boxGeometry args={[s.w + 0.04, 0.28, s.d + 0.04]} />
                  <meshStandardMaterial color={V36_COLORS.graniteTop} roughness={0.9} />
                </mesh>
              )}
            </group>
          );
        })
      )}

      {/* Low-poly mountain pines on upper granite shoulders */}
      {[
        [-12.2, 8.85, -5.0],
        [-10.8, 8.85, 2.2],
        [-9.2, 6.65, -3.6],
        [12.0, 8.85, -4.5],
        [10.8, 8.85, 3.0],
      ].map(([tx, ty, tz], i) => {
        if (sideCutawayMode && tx > 0) return null;
        return (
          <group key={i} position={[tx, ty, tz]}>
            <mesh position={[0, 0.42, 0]}>
              <cylinderGeometry args={[0.1, 0.14, 0.85, 7]} />
              <meshStandardMaterial color="#78350F" />
            </mesh>
            <mesh position={[0, 1.18, 0]} castShadow>
              <coneGeometry args={[0.62, 1.35, 7]} />
              <meshStandardMaterial color="#15803D" roughness={0.88} />
            </mesh>
          </group>
        );
      })}

      {/* 3. Upstream Reservoir Water Body (Semi-Transparent opacity=0.65 so lower dam curve stays visible!) */}
      <group>
        <mesh position={[0, DAM.BASE_Y + waterHeight / 2, -6.4]}>
          <boxGeometry args={[16.2, waterHeight, 9.6]} />
          <meshStandardMaterial
            color={V36_COLORS.reservoir}
            transparent
            opacity={0.65}
            roughness={0.14}
            metalness={0.08}
            depthWrite={false}
          />
        </mesh>
        {/* Top reservoir bright water skin */}
        <mesh position={[0, waterSurfaceY + shimmer, -6.4]}>
          <boxGeometry args={[16.1, 0.08, 9.5]} />
          <meshStandardMaterial color="#38BDF8" transparent opacity={0.48} roughness={0.12} depthWrite={false} />
        </mesh>
        {/* Cutaway glass rim accent on front-right reservoir when sideCutawayMode is active */}
        {sideCutawayMode && (
          <mesh position={[4.8, DAM.BASE_Y + waterHeight / 2, -3.5]}>
            <boxGeometry args={[0.08, waterHeight, 6.0]} />
            <meshStandardMaterial color="#BAE6FD" emissive="#0284C7" emissiveIntensity={0.3} transparent opacity={0.45} />
          </mesh>
        )}
      </group>

      {/* 4. Downstream Shallow River Channel (z = 1.6 .. 9.6) */}
      <mesh position={[0, DAM.BASE_Y + 0.25, 5.6]}>
        <boxGeometry args={[7.4, 0.45, 8.2]} />
        <meshStandardMaterial color="#0EA5E9" transparent opacity={0.6} roughness={0.18} depthWrite={false} />
      </mesh>
      {/* Animated downstream water flow streaks */}
      {[0, 1, 2].map((i) => {
        const zStreak = 2.4 + ((i * 2.5 + flowZ) % 7.2);
        return (
          <mesh key={i} position={[(i - 1) * 1.4, DAM.BASE_Y + 0.5, zStreak]}>
            <boxGeometry args={[0.22, 0.05, 1.3]} />
            <meshBasicMaterial color="#E0F2FE" transparent opacity={0.75} />
          </mesh>
        );
      })}
    </group>
  );
};
