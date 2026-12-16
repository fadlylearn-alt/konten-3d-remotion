import React, { useMemo } from 'react';
import { getDamConcreteTexture, V36_COLORS } from './textures';
import { DAM } from './timeline';

export interface ArchDam3DProps {
  frame: number;
  cutRightHalf?: boolean;
  showHydrostaticArrows: boolean;
  showArchCompression: boolean;
  showAbutmentReaction: boolean;
  clampGlow: number;
  spillwayFlow: number;
  waterLevelBoost: number;
}

/**
 * Bendungan Lengkung Beton Ramping (Double-tapered Arch Dam) +
 * Visualisasi gaya fisika per scene (Tekanan Hidrostatis, Gaya Tekan Busur, Abutment Tebing, Efek Jepit, Spillway).
 */
export const ArchDam3D: React.FC<ArchDam3DProps> = ({
  frame,
  cutRightHalf = false,
  showHydrostaticArrows,
  showArchCompression,
  showAbutmentReaction,
  clampGlow,
  spillwayFlow,
  waterLevelBoost,
}) => {
  const concreteTex = getDamConcreteTexture();
  const waterSurfaceY = DAM.WATER_Y + waterLevelBoost;

  // Build 26 tapered vertical monolith slices arranged along the upstream-convex circular arc.
  // Also compute 3 vertical bands per slice so thickness tapers smoothly from 1.50 at base to 0.56 at crest.
  const slices = useMemo(() => {
    const arr: {
      i: number;
      theta: number;
      x: number;
      z: number;
      segW: number;
      rotY: number;
    }[] = [];
    const totalAngle = DAM.HALF_ANGLE * 2;
    const step = totalAngle / DAM.SEGMENTS;
    for (let i = 0; i < DAM.SEGMENTS; i++) {
      const theta = -DAM.HALF_ANGLE + (i + 0.5) * step;
      const x = DAM.ARCH_RADIUS * Math.sin(theta);
      const z = DAM.ARCH_CENTER_Z - DAM.ARCH_RADIUS * Math.cos(theta);
      const segW = DAM.ARCH_RADIUS * step * 1.12; // slight overlap avoids gaps on curves
      const rotY = -theta; // tangent perpendicular faces toward center
      arr.push({ i, theta, x, z, segW, rotY });
    }
    return arr;
  }, []);

  // Tapered vertical layers (from BASE_Y = -3.6 up to CREST_Y = 5.4, total height = 9.0)
  const layers = [
    { y0: -3.6, h: 3.0, thick: 1.5, leanZ: 0.48 },  // thick lower base
    { y0: -0.6, h: 3.0, thick: 1.0, leanZ: 0.18 },  // mid wall
    { y0: 2.4, h: 3.0, thick: 0.58, leanZ: -0.08 }, // slender upper crest
  ];

  // Hydrostatic pressure levels for Scene 3 triangular diagram
  const pressureLevels = [
    { y: 3.8, len: 0.65 },
    { y: 2.4, len: 1.2 },
    { y: 1.0, len: 1.8 },
    { y: -0.4, len: 2.45 },
    { y: -1.8, len: 3.1 },
    { y: -3.0, len: 3.65 },
  ];

  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.2);

  return (
    <group>
      {/* 1. Concrete Foundation Plinth anchored into canyon floor */}
      {slices.map((s) => {
        if (cutRightHalf && s.theta > 0.06) return null;
        return (
          <mesh
            key={`plinth-${s.i}`}
            position={[s.x, DAM.BASE_Y - 0.12, s.z + 0.35]}
            rotation={[0, s.rotY, 0]}
            receiveShadow
            castShadow
          >
            <boxGeometry args={[s.segW * 1.04, 0.5, 2.0]} />
            <meshStandardMaterial map={concreteTex} color={V36_COLORS.concreteDark} roughness={0.86} />
          </mesh>
        );
      })}

      {/* 2. Tapered Concrete Arch Dam Monoliths */}
      {slices.map((s) => {
        if (cutRightHalf && s.theta > 0.06) return null;
        const isSpillwayNotch = Math.abs(s.theta) > 0.08 && Math.abs(s.theta) < 0.28;
        return (
          <group key={`slice-${s.i}`} position={[s.x, 0, s.z]} rotation={[0, s.rotY, 0]}>
            {layers.map((L, li) => {
              const hAdj = li === 2 && isSpillwayNotch ? L.h - 0.35 : L.h;
              const yCenter = L.y0 + hAdj / 2;
              return (
                <mesh
                  key={li}
                  position={[0, yCenter, L.leanZ]}
                  castShadow
                  receiveShadow
                >
                  <boxGeometry args={[s.segW, hAdj + 0.03, L.thick]} />
                  <meshStandardMaterial
                    map={concreteTex}
                    roughness={0.78}
                    emissive={clampGlow > 0 ? '#F59E0B' : '#000000'}
                    emissiveIntensity={clampGlow * (0.28 + 0.2 * pulse)}
                  />
                </mesh>
              );
            })}

            {/* Crest walkway cap & parapet lip (skip inside spillway notches) */}
            {!isSpillwayNotch && (
              <mesh position={[0, DAM.CREST_Y + 0.12, -0.08]} castShadow>
                <boxGeometry args={[s.segW * 1.01, 0.24, 0.72]} />
                <meshStandardMaterial color="#E7E5E4" roughness={0.72} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* 2b. World-aligned upstream water fill columns conforming to curved arch without entering cliffs */}
      {slices.map((s) => {
        if (cutRightHalf && s.theta > 0.06) return null;
        const upstreamFaceZ = s.z - 0.34 * Math.cos(s.theta);
        const gapDepth = upstreamFaceZ - -2.15;
        if (gapDepth <= 0.05) return null;
        const waterH = waterSurfaceY - DAM.BASE_Y;
        const colW = s.segW * Math.cos(s.theta) + 0.12;
        return (
          <mesh
            key={`water-fill-${s.i}`}
            position={[s.x, DAM.BASE_Y + waterH / 2, -2.15 + gapDepth / 2]}
          >
            <boxGeometry args={[colW, waterH, gapDepth]} />
            <meshStandardMaterial
              color={V36_COLORS.reservoir}
              transparent
              opacity={0.65}
              roughness={0.14}
              depthWrite={false}
            />
          </mesh>
        );
      })}

      {/* 3. Scene 3: Hydrostatic Triangular Pressure Arrows on Center Cutaway */}
      {showHydrostaticArrows && (
        <group>
          {pressureLevels.map((lv, idx) => {
            const animShift = ((frame * 0.08 + idx * 0.25) % 0.5) * 0.4;
            const zTip = -2.25;
            const shaftLen = lv.len;
            return (
              <group key={idx} position={[0.45, lv.y, zTip - shaftLen / 2 + animShift * 0.2]}>
                {/* Glowing cyan arrow shaft pointing +Z toward upstream dam face */}
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.16, 0.16, shaftLen, 10]} />
                  <meshStandardMaterial
                    color="#38BDF8"
                    emissive="#0EA5E9"
                    emissiveIntensity={1.1 + idx * 0.2}
                  />
                </mesh>
                {/* Cone tip pressing against dam face */}
                <mesh position={[0, 0, shaftLen / 2 + 0.26]} rotation={[Math.PI / 2, 0, 0]}>
                  <coneGeometry args={[0.34, 0.58, 10]} />
                  <meshStandardMaterial
                    color="#BAE6FD"
                    emissive="#38BDF8"
                    emissiveIntensity={1.3 + idx * 0.2}
                  />
                </mesh>
              </group>
            );
          })}
        </group>
      )}

      {/* 4. Scene 4: Arch Compression Flow (Water push deflected into Amber Arch Stress) */}
      {showArchCompression && (
        <group>
          {/* Incoming water push vectors skimming above reservoir surface */}
          {[-1.8, 0, 1.8].map((xOff, i) => (
            <group key={`in-${i}`} position={[xOff, 4.95, -3.55]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.15, 0.15, 1.35, 8]} />
                <meshStandardMaterial color="#38BDF8" emissive="#0284C7" emissiveIntensity={1.2} />
              </mesh>
              <mesh position={[0, 0, 0.85]} rotation={[Math.PI / 2, 0, 0]}>
                <coneGeometry args={[0.32, 0.55, 8]} />
                <meshStandardMaterial color="#BAE6FD" emissive="#38BDF8" emissiveIntensity={1.4} />
              </mesh>
            </group>
          ))}

          {/* Symmetrical glowing amber compression pulses riding ON TOP of arch crest */}
          {[-1, 1].map((side) =>
            [0, 1, 2, 3].map((p) => {
              const t = ((frame * 0.024 + p * 0.25) % 1);
              const theta = side * (0.06 + t * (DAM.HALF_ANGLE - 0.04));
              const px = DAM.ARCH_RADIUS * Math.sin(theta);
              const pz = DAM.ARCH_CENTER_Z - DAM.ARCH_RADIUS * Math.cos(theta);
              const rotY = -theta;
              return (
                <group
                  key={`arc-pulse-${side}-${p}`}
                  position={[px, DAM.CREST_Y + 0.42, pz - 0.08]}
                  rotation={[0, rotY, 0]}
                >
                  <mesh rotation={[0, 0, -side * (Math.PI / 2)]}>
                    <coneGeometry args={[0.34, 0.72, 10]} />
                    <meshStandardMaterial
                      color="#FBBF24"
                      emissive="#F59E0B"
                      emissiveIntensity={1.45}
                    />
                  </mesh>
                  <mesh position={[-side * 0.45, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.15, 0.15, 0.75, 8]} />
                    <meshStandardMaterial color="#F59E0B" emissive="#D97706" emissiveIntensity={1.2} />
                  </mesh>
                </group>
              );
            })
          )}
        </group>
      )}

      {/* 5. Scene 5: Abutment Force Transfer Into Granite Cliffs & Mountain Reaction */}
      {showAbutmentReaction && (
        <group>
          {[-1, 1].map((side) => {
            const wingTheta = side * (DAM.HALF_ANGLE - 0.04);
            const wx = DAM.ARCH_RADIUS * Math.sin(wingTheta);
            const wz = DAM.ARCH_CENTER_Z - DAM.ARCH_RADIUS * Math.cos(wingTheta);
            const dirX = side * Math.cos(wingTheta);
            const dirZ = Math.sin(Math.abs(wingTheta));
            return (
              <group key={`abut-${side}`}>
                {[3.6, 5.75].map((hY, hi) => (
                  <group key={hi}>
                    {/* Outward Amber thrust arrow plunging deep into mountain abutment */}
                    <group
                      position={[wx + dirX * 1.1, hY, wz + dirZ * 1.1]}
                      rotation={[0, -wingTheta, -side * (Math.PI / 2)]}
                    >
                      <mesh position={[0, -0.5, 0]}>
                        <cylinderGeometry args={[0.18, 0.18, 1.7, 10]} />
                        <meshStandardMaterial color="#FDE047" emissive="#F59E0B" emissiveIntensity={1.45} />
                      </mesh>
                      <mesh position={[0, 0.55, 0]}>
                        <coneGeometry args={[0.38, 0.72, 10]} />
                        <meshStandardMaterial color="#FEF08A" emissive="#F59E0B" emissiveIntensity={1.6} />
                      </mesh>
                    </group>

                    {/* Opposite Green-Cyan Mountain Reaction Arrow pushing back */}
                    <group
                      position={[wx + dirX * 3.15, hY + 0.72, wz + dirZ * 3.15]}
                      rotation={[0, -wingTheta, side * (Math.PI / 2)]}
                    >
                      <mesh position={[0, -0.45, 0]}>
                        <cylinderGeometry args={[0.18, 0.18, 1.5, 10]} />
                        <meshStandardMaterial color="#34D399" emissive="#10B981" emissiveIntensity={1.35} />
                      </mesh>
                      <mesh position={[0, 0.5, 0]}>
                        <coneGeometry args={[0.38, 0.7, 10]} />
                        <meshStandardMaterial color="#A7F3D0" emissive="#22C55E" emissiveIntensity={1.5} />
                      </mesh>
                    </group>
                  </group>
                ))}
              </group>
            );
          })}
        </group>
      )}

      {/* 6. Scene 6: Compression Glow Rings Along Arch Crest & Base */}
      {clampGlow > 0.05 && (
        <group>
          {[-0.55, 0, 0.55].map((ang, i) => {
            const rx = DAM.ARCH_RADIUS * Math.sin(ang);
            const rz = DAM.ARCH_CENTER_Z - DAM.ARCH_RADIUS * Math.cos(ang);
            return (
              <mesh
                key={i}
                position={[rx, 4.9, rz]}
                rotation={[0, -ang, 0]}
                scale={[1 + pulse * 0.08, 1, 1 + pulse * 0.08]}
              >
                <boxGeometry args={[0.25, 1.1, 0.85]} />
                <meshStandardMaterial
                  color="#FDE047"
                  emissive="#F59E0B"
                  emissiveIntensity={1.3 * clampGlow}
                />
              </mesh>
            );
          })}
        </group>
      )}

      {/* 7. Scene 7: Twin Spillway Water Chutes & Downstream Foam Pool */}
      {spillwayFlow > 0.05 && (
        <group>
          {[-1, 1].map((side) => {
            const theta = side * 0.18;
            const sx = DAM.ARCH_RADIUS * Math.sin(theta);
            const sz = DAM.ARCH_CENTER_Z - DAM.ARCH_RADIUS * Math.cos(theta);
            const steps = 8;
            return (
              <group key={`spill-${side}`} position={[sx, 0, sz]} rotation={[0, -theta, 0]}>
                {Array.from({ length: steps }).map((_, k) => {
                  const t = (k + ((frame * 0.15) % 1)) / steps;
                  const y = DAM.CREST_Y - 0.35 - t * (DAM.CREST_Y - 0.35 - DAM.TAILWATER_Y);
                  const zOut = 0.25 + Math.pow(t, 0.8) * 3.1;
                  return (
                    <mesh key={k} position={[0, y, zOut]} rotation={[0.45, 0, 0]}>
                      <boxGeometry args={[1.05, 0.95, 0.28]} />
                      <meshStandardMaterial
                        color={k % 2 === 0 ? '#7DD3FC' : '#E0F2FE'}
                        emissive="#38BDF8"
                        emissiveIntensity={0.35}
                        transparent
                        opacity={0.82 * spillwayFlow}
                      />
                    </mesh>
                  );
                })}
                {/* Foaming splash ring where spillway meets river */}
                <mesh
                  position={[0, DAM.BASE_Y + 0.52, 3.35]}
                  rotation={[-Math.PI / 2, 0, 0]}
                  scale={[1 + pulse * 0.16, 1 + pulse * 0.16, 1]}
                >
                  <ringGeometry args={[0.45, 0.95, 18]} />
                  <meshBasicMaterial color="#F0F9FF" transparent opacity={0.85 * spillwayFlow} />
                </mesh>
              </group>
            );
          })}
        </group>
      )}
    </group>
  );
};
