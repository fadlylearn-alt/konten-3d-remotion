import React, { useMemo } from 'react';
import * as THREE from 'three';
import { ELEV_ORIGIN, ELEV_SPAN } from './constants';
import {
  getBlueprintGridTexture,
  getLimestoneBlockTexture,
  getLimestoneCliffTexture,
  getTerrainGrassTexture,
  V74_COLORS,
} from './textures';

/**
 * Scene 2 — True Front-Open Cutaway Longitudinal Elevation Profile (50 KM -> 17 M -> 34 CM / 1 KM).
 * Demonstrates Roman gravitational precision:
 *   - Ideal slope (green): gentle steady flow
 *   - Too steep (red): rapid destructive flow & wall erosion spray particles
 *   - Too flat (amber/red): stalled stagnant water pool
 * Placed cleanly at ELEV_ORIGIN so camera frame is crisp, unobstructed, and Z-fighting free.
 */
export const ElevationProfile3D: React.FC<{
  frame: number;
  slopeAngle: number; // radians: ideal ≈ -0.055, steep ≈ -0.26, flat ≈ 0.0
  mode: 'ideal' | 'steep' | 'flat';
  dropLineMix: number; // reveals vertical 17 m datum line
}> = ({ frame, slopeAngle, mode, dropLineMix }) => {
  const stoneTex = useMemo(() => getLimestoneBlockTexture(4, 1), []);
  const cliffTex = useMemo(() => getLimestoneCliffTexture(), []);
  const grassTex = useMemo(() => getTerrainGrassTexture(), []);
  const bpTex = useMemo(() => getBlueprintGridTexture(), []);

  // Rolling French countryside cutaway hill profile shape (back layer behind channel)
  const hillShape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-11.5, -5.0);
    s.lineTo(-11.5, 1.8);
    s.quadraticCurveTo(-8.2, 2.2, -5.0, 0.2);
    s.quadraticCurveTo(-2.5, -1.6, 0.0, -2.1); // Gardon valley dip
    s.quadraticCurveTo(2.8, -1.8, 5.2, 0.1);
    s.quadraticCurveTo(8.5, 1.4, 11.5, 0.6);
    s.lineTo(11.5, -5.0);
    s.closePath();
    return s;
  }, []);

  const hillGeom = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(hillShape, { depth: 3.4, bevelEnabled: false });
    g.translate(0, 0, -3.9);
    return g;
  }, [hillShape]);

  const accentColor =
    mode === 'steep'
      ? V74_COLORS.dangerRed
      : mode === 'flat'
      ? V74_COLORS.warnAmber
      : V74_COLORS.safeGreen;

  const waterSpeed = mode === 'steep' ? 0.34 : mode === 'flat' ? 0.0 : 0.095;
  const particles = useMemo(() => Array.from({ length: 18 }, (_, i) => i), []);
  const erosionDrops = useMemo(() => Array.from({ length: 12 }, (_, i) => i), []);

  // Vertical drop between left & right end of the aqueduct channel
  const halfLen = ELEV_SPAN / 2;
  const leftY = Math.sin(-slopeAngle) * halfLen;
  const rightY = -leftY;
  const dropH = Math.max(0.18, Math.abs(leftY - rightY));

  return (
    <group position={ELEV_ORIGIN}>
      {/* Subtle Blueprint Elevation Backdrop Panel behind hillside */}
      <mesh position={[0, 1.2, -5.2]}>
        <planeGeometry args={[28, 19]} />
        <meshBasicMaterial map={bpTex} transparent opacity={0.48} depthWrite={false} />
      </mesh>
      {/* Crisp Cyan Grid Border */}
      <mesh position={[0, 10.7, -5.12]}>
        <boxGeometry args={[28.2, 0.14, 0.06]} />
        <meshBasicMaterial color={V74_COLORS.blueprintCyan} />
      </mesh>
      <mesh position={[0, -8.3, -5.12]}>
        <boxGeometry args={[28.2, 0.14, 0.06]} />
        <meshBasicMaterial color={V74_COLORS.blueprintCyan} />
      </mesh>

      {/* Open-front hillside cross-section terrain (southern France profile) */}
      <mesh geometry={hillGeom} receiveShadow castShadow>
        <meshStandardMaterial map={cliffTex} roughness={0.92} />
      </mesh>
      {/* Lush green top turf rim behind the cutaway face */}
      <mesh position={[-7.8, 1.72, -2.2]} rotation={[0, 0, -0.18]} receiveShadow>
        <boxGeometry args={[7.4, 0.42, 3.6]} />
        <meshStandardMaterial map={grassTex} roughness={0.9} />
      </mesh>
      <mesh position={[8.0, 0.85, -2.2]} rotation={[0, 0, -0.05]} receiveShadow>
        <boxGeometry args={[7.2, 0.42, 3.6]} />
        <meshStandardMaterial map={grassTex} roughness={0.9} />
      </mesh>

      {/* Horizontal zero-datum reference line from Source (Uzès) height */}
      <group>
        {Array.from({ length: 18 }, (_, i) => (
          <mesh key={`dash-${i}`} position={[-halfLen + 0.5 + i * 1.0, leftY + 0.55, 0.35]}>
            <boxGeometry args={[0.56, 0.07, 0.05]} />
            <meshBasicMaterial color="#BAE6FD" transparent opacity={0.78 * dropLineMix} />
          </mesh>
        ))}
        {/* Vertical drop arrow bar on right end showing TOTAL 17 M drop */}
        {dropLineMix > 0.05 && (
          <group position={[halfLen + 0.65, (leftY + rightY) / 2 + 0.55, 0.38]}>
            <mesh>
              <boxGeometry args={[0.14, dropH * dropLineMix, 0.08]} />
              <meshBasicMaterial color={accentColor} />
            </mesh>
            <mesh position={[0, dropH / 2, 0]}>
              <boxGeometry args={[0.85, 0.12, 0.08]} />
              <meshBasicMaterial color={accentColor} />
            </mesh>
            <mesh position={[0, -dropH / 2, 0]}>
              <boxGeometry args={[0.85, 0.12, 0.08]} />
              <meshBasicMaterial color={accentColor} />
            </mesh>
          </group>
        )}
      </group>

      {/* Mini Pont du Gard support arcade standing in the center valley dip */}
      <group position={[0, -1.7, -0.45]}>
        {[-1.5, 0, 1.5].map((px, i) => (
          <mesh key={`mini-pier-${i}`} position={[px, 0.9, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.52, 2.3, 1.4]} />
            <meshStandardMaterial map={stoneTex} roughness={0.88} />
          </mesh>
        ))}
      </group>

      {/* ─── TILTING FRONT-OPEN CUTAWAY AQUEDUCT CHANNEL (50 KM) ─── */}
      <group position={[0, 0.55, 0]} rotation={[0, 0, slopeAngle]}>
        {/* Back stone masonry wall */}
        <mesh position={[0, 0.1, -0.78]} castShadow receiveShadow>
          <boxGeometry args={[ELEV_SPAN, 1.25, 0.36]} />
          <meshStandardMaterial map={stoneTex} roughness={0.84} />
        </mesh>
        {/* Bottom stone channel bed (flattens/colors subtly for state feedback) */}
        <mesh position={[0, -0.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[ELEV_SPAN, 0.34, 1.9]} />
          <meshStandardMaterial
            map={stoneTex}
            color={mode === 'steep' ? '#FCA5A5' : '#FFFFFF'}
            roughness={0.82}
          />
        </mesh>
        {/* Front glass cutaway rim so water depth & flow remain 100% readable */}
        <mesh position={[0, 0.1, 0.88]}>
          <boxGeometry args={[ELEV_SPAN, 0.86, 0.08]} />
          <meshStandardMaterial color="#BAE6FD" transparent opacity={0.22} roughness={0.18} />
        </mesh>
        {/* Glowing slope indicator bar underneath channel */}
        <mesh position={[0, -0.72, 0.55]}>
          <boxGeometry args={[ELEV_SPAN, 0.16, 0.16]} />
          <meshBasicMaterial color={accentColor} />
        </mesh>

        {/* Continuous translucent water layer inside specus */}
        <mesh position={[0, mode === 'flat' ? 0.14 : -0.02, 0.04]}>
          <boxGeometry args={[ELEV_SPAN - 0.15, mode === 'flat' ? 0.66 : 0.44, 1.22]} />
          <meshStandardMaterial
            color={mode === 'steep' ? '#38BDF8' : mode === 'flat' ? '#D97706' : '#0EA5E9'}
            emissive={mode === 'flat' ? '#92400E' : '#0284C7'}
            emissiveIntensity={mode === 'flat' ? 0.25 : 0.36}
            transparent
            opacity={0.86}
            roughness={0.22}
          />
        </mesh>

        {/* Animated flow chevrons / beads along the channel */}
        {particles.map((idx) => {
          const offset = mode === 'flat' ? 0 : frame * waterSpeed;
          const x = -halfLen + 0.5 + (((idx * (ELEV_SPAN - 1)) / particles.length + offset) % (ELEV_SPAN - 1));
          const bob = mode === 'flat' ? Math.sin(frame * 0.08 + idx) * 0.02 : 0;
          return (
            <mesh key={`flow-${idx}`} position={[x, 0.08 + bob, 0.68]}>
              <boxGeometry args={[mode === 'steep' ? 0.95 : 0.55, 0.14, 0.12]} />
              <meshBasicMaterial color={mode === 'steep' ? '#FEF08A' : mode === 'flat' ? '#FDE68A' : '#E0F2FE'} />
            </mesh>
          );
        })}

        {/* Erosion splash debris particles when TOO STEEP! */}
        {mode === 'steep' &&
          erosionDrops.map((idx) => {
            const t = ((frame * 0.09 + idx * 0.27) % 1);
            const sx = -halfLen + 1.5 + idx * 1.3;
            const sy = -0.25 + Math.sin(t * Math.PI) * 1.15;
            return (
              <mesh key={`erode-${idx}`} position={[sx + t * 0.8, sy, 0.72]}>
                <boxGeometry args={[0.24, 0.22, 0.22]} />
                <meshBasicMaterial color={idx % 2 === 0 ? '#EF4444' : '#D97706'} transparent opacity={1 - t * 0.6} />
              </mesh>
            );
          })}
      </group>

      {/* Left Source Tower (Uzès Spring) & Right City Outlet (Nîmes) */}
      <mesh position={[-halfLen - 0.8, leftY + 0.5, -0.3]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 2.8, 2.2]} />
        <meshStandardMaterial map={stoneTex} roughness={0.86} />
      </mesh>
      <mesh position={[halfLen + 0.8, rightY + 0.2, -0.3]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 2.2, 2.2]} />
        <meshStandardMaterial map={stoneTex} roughness={0.86} />
      </mesh>
    </group>
  );
};
