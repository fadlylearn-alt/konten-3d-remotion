import React, { useMemo } from 'react';
import * as THREE from 'three';
import { getCloudTexture, getConcreteTexture, getSeismicSoilTexture, getSkyTexture, V34_COLORS } from './textures';
import { QUAKE } from './timeline';

export const SkyAndClouds3D: React.FC<{ frame: number }> = ({ frame }) => {
  const skyTex = getSkyTexture();
  const cloudTex = getCloudTexture();

  const clouds = useMemo(
    () => [
      { basePos: [-13, 13.0, -24] as [number, number, number], scale: [12, 4.6, 1] as [number, number, number], speed: 0.022 },
      { basePos: [1, 16.0, -26] as [number, number, number], scale: [15, 5.4, 1] as [number, number, number], speed: 0.015 },
      { basePos: [14, 13.5, -23] as [number, number, number], scale: [11, 4.2, 1] as [number, number, number], speed: 0.025 },
    ],
    []
  );

  return (
    <group>
      <mesh position={[0, 7.5, -29]}>
        <planeGeometry args={[86, 60]} />
        <meshBasicMaterial map={skyTex} depthWrite={false} />
      </mesh>
      {clouds.map((c, i) => {
        const driftX = ((c.basePos[0] + frame * c.speed + 40) % 80) - 40;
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

export interface ShakingEarthProps {
  frame: number;
  groundShiftX: number;
  seismicWaveIntensity: number; // 0..1 orange-red seismic wave particles rippling in soil
  showMoatGapArrows: boolean;   // Scene 3 glowing 2-way arrows across seismic moat gap
}

export const ShakingEarthCutaway3D: React.FC<ShakingEarthProps> = ({
  frame,
  groundShiftX,
  seismicWaveIntensity,
  showMoatGapArrows,
}) => {
  const soilTex = getSeismicSoilTexture();
  const concreteTex = getConcreteTexture();

  const totalW = QUAKE.X_MAX - QUAKE.X_MIN; // 24
  const underChamberH = Math.abs(QUAKE.SOIL_BOTTOM_Y - QUAKE.CHAMBER_FLOOR_Y); // 8.6
  const totalSoilH = Math.abs(QUAKE.SOIL_BOTTOM_Y); // 10.8
  const sideW = 7.7; // outer ground wings x = +-4.3 .. +-12.0

  // Orange-red seismic wave dots pulsing laterally through the underground soil
  const waveGeo = useMemo(() => {
    const count = 110;
    const pos = new Float32Array(count * 3);
    const phase = (frame * 0.1) % 1;
    for (let i = 0; i < count; i++) {
      const t = ((i / count) + phase) % 1;
      const wx = -11 + t * 22;
      const laneY = -3.8 - (i % 4) * 1.45 + Math.sin(wx * 1.2 + frame * 0.28) * 0.35;
      pos[i * 3] = wx;
      pos[i * 3 + 1] = laneY;
      pos[i * 3 + 2] = 2.25;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geo;
  }, [frame]);

  return (
    <group position={[groundShiftX, 0, 0]}>
      {/* 1. Deep Airtight Back Soil Block behind Basement Chamber (z = -8.2 .. -2.3) */}
      <mesh position={[0, -totalSoilH / 2, -5.25]} receiveShadow>
        <boxGeometry args={[totalW, totalSoilH, 5.9]} />
        <meshStandardMaterial map={soilTex} roughness={0.96} />
      </mesh>

      {/* 2. Deep Soil Directly Beneath Isolation Pit (y = -10.8 .. -2.2, z = -2.3 .. +2.1) */}
      <mesh position={[0, (QUAKE.SOIL_BOTTOM_Y + QUAKE.CHAMBER_FLOOR_Y) / 2, -0.1]} receiveShadow>
        <boxGeometry args={[8.8, underChamberH, 4.4]} />
        <meshStandardMaterial map={soilTex} roughness={0.96} />
      </mesh>

      {/* 3. Left & Right Flanking Soil + Asphalt City Streets (forming crisp Seismic Moat at +-4.3!) */}
      <mesh position={[-8.2, -totalSoilH / 2, -0.1]} receiveShadow>
        <boxGeometry args={[sideW, totalSoilH, 4.4]} />
        <meshStandardMaterial map={soilTex} roughness={0.96} />
      </mesh>
      <mesh position={[8.2, -totalSoilH / 2, -0.1]} receiveShadow>
        <boxGeometry args={[sideW, totalSoilH, 4.4]} />
        <meshStandardMaterial map={soilTex} roughness={0.96} />
      </mesh>

      {/* Concrete Retaining Walls bordering the Seismic Moat */}
      {[-4.38, 4.38].map((rx, i) => (
        <mesh key={i} position={[rx, -1.1, -0.1]} receiveShadow>
          <boxGeometry args={[0.32, 2.25, 4.42]} />
          <meshStandardMaterial map={concreteTex} roughness={0.85} />
        </mesh>
      ))}

      {/* Asphalt Roads & Sidewalk Curbs beside the Seismic Moat */}
      {[-8.2, 8.2].map((sx, i) => (
        <group key={i} position={[sx, 0.04, -1.5]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[sideW, 6.8]} />
            <meshStandardMaterial color="#334155" roughness={0.9} />
          </mesh>
          {/* Low-poly city trees on street */}
          <group position={[sx > 0 ? 1.8 : -1.8, 0, 1.2]}>
            <mesh position={[0, 0.45, 0]}>
              <cylinderGeometry args={[0.1, 0.14, 0.9, 7]} />
              <meshStandardMaterial color="#78350F" />
            </mesh>
            <mesh position={[0, 1.25, 0]}>
              <coneGeometry args={[0.65, 1.2, 7]} />
              <meshStandardMaterial color="#16A34A" flatShading />
            </mesh>
          </group>
        </group>
      ))}

      {/* Orange-Red Seismic Wave Particles rippling through Underground Soil */}
      {seismicWaveIntensity > 0.05 && (
        <points geometry={waveGeo}>
          <pointsMaterial
            color="#F97316"
            size={0.22}
            transparent
            opacity={Math.min(1, seismicWaveIntensity)}
            depthWrite={false}
          />
        </points>
      )}

      {/* Scene 3: Two-Way Amber Arrows across Right Seismic Moat Gap (x = +3.9) */}
      {showMoatGapArrows && (
        <group position={[3.9, 0.35, 1.75]}>
          <mesh>
            <boxGeometry args={[0.9, 0.12, 0.12]} />
            <meshBasicMaterial color={V34_COLORS.amber} />
          </mesh>
          <mesh position={[-0.45, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <coneGeometry args={[0.2, 0.35, 8]} />
            <meshBasicMaterial color={V34_COLORS.amber} />
          </mesh>
          <mesh position={[0.45, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <coneGeometry args={[0.2, 0.35, 8]} />
            <meshBasicMaterial color={V34_COLORS.amber} />
          </mesh>
        </group>
      )}
    </group>
  );
};
