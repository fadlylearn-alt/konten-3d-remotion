import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getCanalConcreteTexture,
  getCloudTexture,
  getPanamaSoilTexture,
  getSkyTexture,
  V31_COLORS,
} from './textures';
import { CANAL } from './timeline';

/* ------------------------------------------------------------------ */
/* 1. Langit Gradien & Awan Tipis                                     */
/* ------------------------------------------------------------------ */
export const SkyAndClouds3D: React.FC<{ frame: number }> = ({ frame }) => {
  const skyTex = getSkyTexture();
  const cloudTex = getCloudTexture();

  const clouds = useMemo(
    () => [
      { basePos: [-13, 10.5, -23] as [number, number, number], scale: [12, 4.8, 1] as [number, number, number], speed: 0.022 },
      { basePos: [1, 13.5, -25] as [number, number, number], scale: [15, 5.5, 1] as [number, number, number], speed: 0.015 },
      { basePos: [15, 11.2, -22] as [number, number, number], scale: [11, 4.2, 1] as [number, number, number], speed: 0.026 },
    ],
    []
  );

  return (
    <group>
      <mesh position={[1, 4.5, -29]}>
        <planeGeometry args={[76, 52]} />
        <meshBasicMaterial map={skyTex} depthWrite={false} />
      </mesh>
      {clouds.map((c, i) => {
        const driftX = ((c.basePos[0] + frame * c.speed + 38) % 76) - 38;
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

/* ------------------------------------------------------------------ */
/* 2. Gerbang Baja Berbentuk Huruf V (Miter Gate)                      */
/* ------------------------------------------------------------------ */
const MiterGatePair3D: React.FC<{
  gateX: number;
  floorY: number;
  topY: number;
  openProgress: number; // 0 = V-closed (pointing +X upstream), 1 = open flush to walls
  highlightV?: boolean;
}> = ({ gateX, floorY, topY, openProgress, highlightV = false }) => {
  const gateH = topY - floorY;
  const centerY = floorY + gateH / 2;
  const leafLen = 1.74;

  const closedAngle = 0.36;
  const openAngle = -1.48;
  const aLeft = closedAngle + (openAngle - closedAngle) * openProgress;

  return (
    <group>
      {/* Left leaf hinged at z = -HALF_W */}
      <group position={[gateX, centerY, -CANAL.HALF_W]} rotation={[0, -Math.PI / 2 + aLeft, 0]}>
        <mesh position={[leafLen / 2, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[leafLen, gateH, 0.22]} />
          <meshStandardMaterial
            color={highlightV ? '#F59E0B' : '#334155'}
            emissive={highlightV ? '#D97706' : '#000000'}
            emissiveIntensity={highlightV ? 0.35 : 0}
            roughness={0.45}
            metalness={0.5}
          />
        </mesh>
        {[-0.3, 0, 0.3].map((f, idx) => (
          <mesh key={idx} position={[leafLen / 2, f * gateH, 0.12]}>
            <boxGeometry args={[leafLen * 0.96, 0.11, 0.06]} />
            <meshStandardMaterial color="#1E293B" metalness={0.6} roughness={0.35} />
          </mesh>
        ))}
      </group>

      {/* Right leaf hinged at z = +HALF_W */}
      <group position={[gateX, centerY, CANAL.HALF_W]} rotation={[0, Math.PI / 2 - aLeft, 0]}>
        <mesh position={[leafLen / 2, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[leafLen, gateH, 0.22]} />
          <meshStandardMaterial
            color={highlightV ? '#F59E0B' : '#334155'}
            emissive={highlightV ? '#D97706' : '#000000'}
            emissiveIntensity={highlightV ? 0.35 : 0}
            roughness={0.45}
            metalness={0.5}
          />
        </mesh>
        {[-0.3, 0, 0.3].map((f, idx) => (
          <mesh key={idx} position={[leafLen / 2, f * gateH, -0.12]}>
            <boxGeometry args={[leafLen * 0.96, 0.11, 0.06]} />
            <meshStandardMaterial color="#1E293B" metalness={0.6} roughness={0.35} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* 3. Air Semi-Transparan per Segmen Kanal                            */
/* ------------------------------------------------------------------ */
const WaterBlock3D: React.FC<{
  x0: number;
  x1: number;
  bottomY: number;
  topY: number;
  frame: number;
  seed?: number;
}> = ({ x0, x1, bottomY, topY, frame, seed = 0 }) => {
  const height = Math.max(0.15, topY - bottomY);
  const length = x1 - x0;
  const cx = (x0 + x1) / 2;
  const cy = bottomY + height / 2;
  const waveY = Math.sin(frame * 0.14 + seed) * 0.03;

  return (
    <group>
      <mesh position={[cx, cy, 0]}>
        <boxGeometry args={[length, height, CANAL.HALF_W * 2 - 0.04]} />
        <meshStandardMaterial
          color={V31_COLORS.waterSurface}
          transparent
          opacity={0.64}
          roughness={0.18}
          metalness={0.12}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[cx, topY + waveY, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[length, CANAL.HALF_W * 2 - 0.08]} />
        <meshBasicMaterial color="#38BDF8" transparent opacity={0.45} depthWrite={false} />
      </mesh>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* 4. Diorama Utama Cutaway Terusan Panama + Culvert + Partikel       */
/* ------------------------------------------------------------------ */
export interface CanalWorld3DProps {
  frame: number;
  chamber1WaterY: number;
  chamber2WaterY: number;
  gateAOpen: number;
  gateBOpen: number;
  gateCOpen: number;
  highlightGateA: boolean;
  frontWallOpacity: number; // 0.18..0.38 cutaway glass wall so ship, water & culvert stay clear
  valveOpen: number;
  showElevationRuler: boolean;
}

export const CanalWorld3D: React.FC<CanalWorld3DProps> = ({
  frame,
  chamber1WaterY,
  chamber2WaterY,
  gateAOpen,
  gateBOpen,
  gateCOpen,
  highlightGateA,
  frontWallOpacity,
  valveOpen,
  showElevationRuler,
}) => {
  const concreteTex = getCanalConcreteTexture();
  const soilTex = getPanamaSoilTexture();

  // Animated glowing cyan water particles flowing along underground culvert & rising through floor ports
  const flowPointsGeo = useMemo(() => {
    const count = 140;
    const pos = new Float32Array(count * 3);
    const phase = (frame * 0.045) % 1;
    for (let i = 0; i < count; i++) {
      const t = ((i / count) + phase) % 1;
      const jitterZ = 0.75 + Math.sin(i * 4.1) * 0.45; // placed cleanly toward cutaway front (z=+0.3..+1.2)
      if (t < 0.68) {
        const u = t / 0.68;
        pos[i * 3] = 7.6 - u * 11.8;
        pos[i * 3 + 1] = CANAL.CULVERT_Y + Math.cos(i * 2.7) * 0.16;
        pos[i * 3 + 2] = jitterZ;
      } else {
        const u = (t - 0.68) / 0.32;
        const portXs = [-3.8, -2.3, -0.8];
        const px = portXs[i % portXs.length] + Math.sin(i * 3.3) * 0.25;
        pos[i * 3] = px;
        pos[i * 3 + 1] = CANAL.CULVERT_Y + u * (chamber1WaterY - CANAL.CULVERT_Y);
        pos[i * 3 + 2] = jitterZ * 0.7;
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geo;
  }, [frame, chamber1WaterY]);

  return (
    <group>
      {/* 1. Airtight Lower Bedrock Base (below culvert y = -4.9 .. -3.45) + Back Soil (behind culvert z = -7.6 .. -0.3) */}
      <mesh position={[1.0, -4.18, -2.8]} receiveShadow>
        <boxGeometry args={[25.5, 1.45, 9.6]} />
        <meshStandardMaterial map={soilTex} roughness={0.95} />
      </mesh>
      <mesh position={[1.0, -2.85, -3.9]} receiveShadow>
        <boxGeometry args={[25.5, 1.4, 7.2]} />
        <meshStandardMaterial map={soilTex} roughness={0.95} />
      </mesh>

      {/* Sloped Back Hillside behind canal (z = -7.6 .. -2.7) */}
      <mesh position={[-7.5, -0.1, -5.2]} receiveShadow>
        <boxGeometry args={[8.4, 4.8, 4.9]} />
        <meshStandardMaterial map={soilTex} roughness={0.95} />
      </mesh>
      <mesh position={[-1.0, 1.3, -5.2]} receiveShadow>
        <boxGeometry args={[7.0, 7.6, 4.9]} />
        <meshStandardMaterial map={soilTex} roughness={0.95} />
      </mesh>
      <mesh position={[8.2, 2.3, -5.2]} receiveShadow>
        <boxGeometry args={[11.2, 9.6, 4.9]} />
        <meshStandardMaterial map={soilTex} roughness={0.95} />
      </mesh>

      {/* Lush Tropical Hilltop Grass & Trees */}
      <mesh position={[-1.0, 5.15, -5.2]}>
        <boxGeometry args={[7.1, 0.25, 4.95]} />
        <meshStandardMaterial color="#4D7C0F" roughness={0.9} />
      </mesh>
      <mesh position={[8.2, 7.15, -5.2]}>
        <boxGeometry args={[11.3, 0.28, 4.95]} />
        <meshStandardMaterial color="#3F6212" roughness={0.9} />
      </mesh>
      {[
        [-3.2, 5.25, -4.4],
        [0.4, 5.25, -5.8],
        [4.8, 7.25, -4.6],
        [8.4, 7.25, -5.5],
        [11.4, 7.25, -4.2],
      ].map(([tx, ty, tz], idx) => (
        <group key={`tree-${idx}`} position={[tx, ty, tz]}>
          <mesh position={[0, 0.4, 0]}>
            <cylinderGeometry args={[0.1, 0.14, 0.8, 7]} />
            <meshStandardMaterial color="#78350F" flatShading />
          </mesh>
          <mesh position={[0, 1.15, 0]}>
            <coneGeometry args={[0.68, 1.2, 7]} />
            <meshStandardMaterial color="#16A34A" flatShading />
          </mesh>
          <mesh position={[0, 1.72, 0]}>
            <coneGeometry args={[0.48, 0.95, 7]} />
            <meshStandardMaterial color="#22C55E" flatShading />
          </mesh>
        </group>
      ))}

      {/* 2. Stepped Concrete Lock Floors (recessed above Culvert level y = -2.4 .. +2.6) */}
      {/* Zone 0 & 1 lower bed (y = -2.1) */}
      <mesh position={[-5.45, -2.25, -0.35]} receiveShadow>
        <boxGeometry args={[12.1, 0.35, 3.9]} />
        <meshStandardMaterial map={concreteTex} roughness={0.88} />
      </mesh>
      {/* Zone 2 mid stepped bed (y = -2.1 .. +0.25, leaving front culvert tunnel open below y=-2.1) */}
      <mesh position={[3.5, -0.92, -0.35]} receiveShadow>
        <boxGeometry args={[5.8, 2.35, 3.9]} />
        <meshStandardMaterial map={concreteTex} roughness={0.88} />
      </mesh>
      {/* Zone 3 high Gatun Lake bed (y = -2.1 .. +2.6) */}
      <mesh position={[9.95, 0.25, -0.35]} receiveShadow>
        <boxGeometry args={[7.1, 4.7, 3.9]} />
        <meshStandardMaterial map={concreteTex} roughness={0.88} />
      </mesh>

      {/* Dark Cutaway Underground Gravity Culvert Channel along front cutaway (y = -2.95, z = +0.55) */}
      <mesh position={[1.8, CANAL.CULVERT_Y, 0.55]}>
        <boxGeometry args={[13.2, 0.85, 1.85]} />
        <meshStandardMaterial color="#0F172A" roughness={0.85} />
      </mesh>
      {/* Concrete base lip under culvert */}
      <mesh position={[1.8, -3.48, 0.55]}>
        <boxGeometry args={[13.6, 0.22, 2.05]} />
        <meshStandardMaterial map={concreteTex} roughness={0.9} />
      </mesh>
      {/* Vertical Intake Drop Shaft from Gatun Lake into Culvert */}
      <mesh position={[7.6, -0.25, 0.65]}>
        <boxGeometry args={[0.85, 5.7, 1.55]} />
        <meshStandardMaterial color="#0F172A" roughness={0.85} />
      </mesh>
      {/* 3 Floor Upwelling Ports into Chamber 1 */}
      {[-3.8, -2.3, -0.8].map((px) => (
        <mesh key={px} position={[px, -2.35, 0.65]}>
          <boxGeometry args={[0.56, 0.8, 1.35]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
      ))}

      {/* Vertical Sliding Steel Sluice Valve at x = +0.6, y = -2.95 (front cutaway face!) */}
      <mesh position={[0.6, CANAL.CULVERT_Y + valveOpen * 0.85, 1.48]}>
        <boxGeometry args={[0.28, 0.92, 0.24]} />
        <meshStandardMaterial
          color={valveOpen > 0.1 ? '#22C55E' : '#EF4444'}
          emissive={valveOpen > 0.1 ? '#16A34A' : '#DC2626'}
          emissiveIntensity={0.55}
          metalness={0.5}
          roughness={0.35}
        />
      </mesh>

      {/* Glowing Cyan-Blue Gravity Flow Particles inside Culvert & Chamber 1 */}
      {valveOpen > 0.05 && (
        <points geometry={flowPointsGeo}>
          <pointsMaterial
            color="#38BDF8"
            size={0.22}
            transparent
            opacity={Math.min(1, valveOpen * 1.1)}
            depthWrite={false}
          />
        </points>
      )}

      {/* 3. Back Concrete Lock Wall (z = -2.7 .. -1.6, stepped accurately to water height!) */}
      <mesh position={[-5.45, 0.35, -2.15]} castShadow receiveShadow>
        <boxGeometry args={[12.1, 5.1, 1.1]} />
        <meshStandardMaterial map={concreteTex} roughness={0.85} />
      </mesh>
      <mesh position={[6.95, 1.5, -2.15]} castShadow receiveShadow>
        <boxGeometry args={[12.9, 7.4, 1.1]} />
        <meshStandardMaterial map={concreteTex} roughness={0.85} />
      </mesh>
      {/* Yellow safety coping edge along back lock wall */}
      <mesh position={[-5.45, 2.94, -1.7]}>
        <boxGeometry args={[12.1, 0.1, 0.18]} />
        <meshStandardMaterial color="#F59E0B" />
      </mesh>
      <mesh position={[6.95, 5.24, -1.7]}>
        <boxGeometry args={[12.9, 0.1, 0.18]} />
        <meshStandardMaterial color="#F59E0B" />
      </mesh>

      {/* 4. Front Cutaway Glass-Concrete Lock Wall (always semi-transparent cutaway so water, ship & gates show clearly!) */}
      <group>
        <mesh position={[-5.45, 0.25, 1.75]}>
          <boxGeometry args={[12.1, 4.9, 0.28]} />
          <meshStandardMaterial
            map={concreteTex}
            roughness={0.6}
            transparent
            opacity={frontWallOpacity}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[6.95, 1.4, 1.75]}>
          <boxGeometry args={[12.9, 7.2, 0.28]} />
          <meshStandardMaterial
            map={concreteTex}
            roughness={0.6}
            transparent
            opacity={frontWallOpacity}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* 5. Three Pairs of Steel Miter V-Gates */}
      <MiterGatePair3D
        gateX={CANAL.GATE_A_X}
        floorY={CANAL.BED_LOW}
        topY={CANAL.MID_Y + 0.45}
        openProgress={gateAOpen}
        highlightV={highlightGateA}
      />
      <MiterGatePair3D
        gateX={CANAL.GATE_B_X}
        floorY={CANAL.BED_LOW}
        topY={CANAL.HIGH_Y + 0.45}
        openProgress={gateBOpen}
      />
      <MiterGatePair3D
        gateX={CANAL.GATE_C_X}
        floorY={CANAL.BED_MID}
        topY={CANAL.HIGH_Y + 0.45}
        openProgress={gateCOpen}
      />

      {/* 6. Four Canal Water Volumes (Semi-Transparent 0.64) */}
      <WaterBlock3D x0={CANAL.X_MIN} x1={CANAL.GATE_A_X} bottomY={CANAL.BED_LOW} topY={CANAL.SEA_Y} frame={frame} seed={0} />
      <WaterBlock3D x0={CANAL.GATE_A_X} x1={CANAL.GATE_B_X} bottomY={CANAL.BED_LOW} topY={chamber1WaterY} frame={frame} seed={1.5} />
      <WaterBlock3D x0={CANAL.GATE_B_X} x1={CANAL.GATE_C_X} bottomY={CANAL.BED_MID} topY={chamber2WaterY} frame={frame} seed={3.1} />
      <WaterBlock3D x0={CANAL.GATE_C_X} x1={CANAL.X_MAX} bottomY={CANAL.BED_HIGH} topY={CANAL.HIGH_Y} frame={frame} seed={4.7} />

      {/* 7. Scene 1 Elevation Ruler (+-26 Meter / 8 Lantai) */}
      {showElevationRuler && (
        <group position={[-5.8, 0, 2.15]}>
          <mesh position={[0, CANAL.HIGH_Y / 2, 0]}>
            <boxGeometry args={[0.16, CANAL.HIGH_Y, 0.16]} />
            <meshBasicMaterial color="#F59E0B" />
          </mesh>
          <mesh position={[0.45, CANAL.SEA_Y, 0]}>
            <boxGeometry args={[0.95, 0.14, 0.14]} />
            <meshBasicMaterial color="#F59E0B" />
          </mesh>
          <mesh position={[0.45, CANAL.HIGH_Y, 0]}>
            <boxGeometry args={[0.95, 0.14, 0.14]} />
            <meshBasicMaterial color="#F59E0B" />
          </mesh>
        </group>
      )}
    </group>
  );
};
