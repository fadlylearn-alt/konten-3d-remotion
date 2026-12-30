import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  T1_ARCH_R,
  T1_BASE_Y,
  T1_BAY,
  T1_COUNT,
  T1_DECK_Y,
  T1_DEPTH_Z,
  T1_PIER_W,
  T1_SPRING_Y,
  T2_ARCH_R,
  T2_BASE_Y,
  T2_BAY,
  T2_COUNT,
  T2_DECK_Y,
  T2_DEPTH_Z,
  T2_PIER_W,
  T2_SPRING_Y,
  T3_ARCH_R,
  T3_BASE_Y,
  T3_BAY,
  T3_COUNT,
  T3_DEPTH_Z,
  T3_SPECUS_FLOOR_Y,
  T3_SPECUS_TOP_Y,
  T3_SPRING_Y,
} from './constants';
import { getLimestoneBlockTexture, V74_COLORS } from './textures';

/** Helper: Extrude a single Roman spandrel bay with a true semicircular arch cutout. */
function makeArchBayGeometry(bayW: number, archR: number, springH: number, topH: number, depth: number) {
  const hw = bayW / 2;
  const s = new THREE.Shape();
  s.moveTo(-hw, 0);
  s.lineTo(-archR, 0);
  s.lineTo(-archR, springH);
  // Semicircular intrados arch clockwise from (-archR, springH) over top to (+archR, springH)
  s.absarc(0, springH, archR, Math.PI, 0, true);
  s.lineTo(archR, 0);
  s.lineTo(hw, 0);
  s.lineTo(hw, topH);
  s.lineTo(-hw, topH);
  s.closePath();

  const geom = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: false,
    curveSegments: 16,
  });
  geom.translate(0, 0, -depth / 2);
  geom.computeVertexNormals();

  // Clean planar UV projection scaled nicely for limestone ashlar blocks
  const pos = geom.attributes.position;
  const uv = geom.attributes.uv;
  const scale = 0.16;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = Math.abs(geom.attributes.normal.getX(i));
    if (nx > 0.6) {
      uv.setXY(i, z * scale, y * scale);
    } else {
      uv.setXY(i, x * scale, y * scale);
    }
  }
  uv.needsUpdate = true;
  return geom;
}

/**
 * Monumental 3-Tier Roman Aqueduct: Pont du Gard (49 m real height).
 * Features authentic dry-stone ashlar limestone courses, river cutwater starlings,
 * protruding stone scaffolding bosses, projecting cornice ledges, and the crown specus water channel.
 */
export const PontDuGardAqueduct3D: React.FC<{
  frame: number;
  goldenMix: number;
  rulerMix: number;
}> = ({ frame, goldenMix, rulerMix }) => {
  const stoneTex = useMemo(() => getLimestoneBlockTexture(1, 1), []);

  const t1Geom = useMemo(
    () => makeArchBayGeometry(T1_BAY, T1_ARCH_R, T1_SPRING_Y - T1_BASE_Y, T1_DECK_Y - T1_BASE_Y, T1_DEPTH_Z),
    []
  );
  const t2Geom = useMemo(
    () => makeArchBayGeometry(T2_BAY, T2_ARCH_R, T2_SPRING_Y - T2_BASE_Y, T2_DECK_Y - T2_BASE_Y, T2_DEPTH_Z),
    []
  );
  const t3Geom = useMemo(
    () => makeArchBayGeometry(T3_BAY, T3_ARCH_R, T3_SPRING_Y - T3_BASE_Y, T3_SPECUS_FLOOR_Y - T3_BASE_Y, T3_DEPTH_Z),
    []
  );

  const stoneTint = useMemo(
    () => new THREE.Color('#FFFFFF').lerp(new THREE.Color('#FFCA8F'), goldenMix * 0.45),
    [goldenMix]
  );

  const t1Width = T1_COUNT * T1_BAY;
  const t2Width = T2_COUNT * T2_BAY;
  const t3Width = T3_COUNT * T3_BAY;

  const t1Positions = useMemo(
    () => Array.from({ length: T1_COUNT }, (_, i) => -t1Width / 2 + T1_BAY / 2 + i * T1_BAY),
    [t1Width]
  );
  const t2Positions = useMemo(
    () => Array.from({ length: T2_COUNT }, (_, i) => -t2Width / 2 + T2_BAY / 2 + i * T2_BAY),
    [t2Width]
  );
  const t3Positions = useMemo(
    () => Array.from({ length: T3_COUNT }, (_, i) => -t3Width / 2 + T3_BAY / 2 + i * T3_BAY),
    [t3Width]
  );

  // Authentic Pont du Gard stone cutwater starlings under Tier 1 river piers
  const starlingXs = useMemo(
    () => Array.from({ length: T1_COUNT + 1 }, (_, i) => -t1Width / 2 + i * T1_BAY),
    [t1Width]
  );

  // Animated flowing water pulse beads inside the top open-side specus channel
  const waterBeads = useMemo(() => Array.from({ length: 24 }, (_, i) => i), []);

  return (
    <group>
      {/* ─── TIER 1: Grand River Arches ─── */}
      {t1Positions.map((bx, i) => (
        <group key={`t1-bay-${i}`} position={[bx, T1_BASE_Y, 0]}>
          <mesh geometry={t1Geom} castShadow receiveShadow>
            <meshStandardMaterial map={stoneTex} color={stoneTint} roughness={0.86} metalness={0.02} />
          </mesh>
          {/* Protruding decorative voussoir ring frame (front & back, >= 0.08 offset) */}
          <mesh position={[0, T1_SPRING_Y - T1_BASE_Y, T1_DEPTH_Z / 2 + 0.10]}>
            <torusGeometry args={[T1_ARCH_R + 0.34, 0.24, 6, 18, Math.PI]} />
            <meshStandardMaterial color={V74_COLORS.limestoneLight} roughness={0.84} />
          </mesh>
          {/* Authentic Roman protruding scaffolding corbel bosses on spandrel face */}
          {[-T1_ARCH_R * 0.72, T1_ARCH_R * 0.72].map((ox, k) => (
            <mesh key={`boss1-${k}`} position={[ox, T1_SPRING_Y - T1_BASE_Y + 2.8, T1_DEPTH_Z / 2 + 0.22]} castShadow>
              <boxGeometry args={[0.55, 0.45, 0.44]} />
              <meshStandardMaterial color={V74_COLORS.limestoneDark} roughness={0.88} />
            </mesh>
          ))}
        </group>
      ))}

      {/* River Cutwater Starlings (Triangular upstream/downstream breakers at pier bases) */}
      {starlingXs.map((px, i) => (
        <group key={`starling-${i}`} position={[px, 0.9, 0]}>
          {/* Triangular upstream/front cutwater */}
          <mesh position={[0, 0, T1_DEPTH_Z / 2 + 0.65]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
            <boxGeometry args={[T1_PIER_W * 0.72, 3.6, T1_PIER_W * 0.72]} />
            <meshStandardMaterial map={stoneTex} color={stoneTint} roughness={0.88} />
          </mesh>
          {/* Small sloped stone cap on cutwater */}
          <mesh position={[0, 2.05, T1_DEPTH_Z / 2 + 0.45]} rotation={[0.45, Math.PI / 4, 0]} castShadow>
            <boxGeometry args={[T1_PIER_W * 0.62, 0.6, T1_PIER_W * 0.62]} />
            <meshStandardMaterial color={V74_COLORS.limestoneLight} roughness={0.84} />
          </mesh>
        </group>
      ))}

      {/* Tier 1 Projecting Stone Cornice Ledge / Walkway */}
      <mesh position={[0, T1_DECK_Y + 0.24, 0]} castShadow receiveShadow>
        <boxGeometry args={[t1Width + 1.8, 0.56, T1_DEPTH_Z + 0.9]} />
        <meshStandardMaterial color={V74_COLORS.limestoneLight} roughness={0.82} />
      </mesh>

      {/* ─── TIER 2: Medium Arches ─── */}
      {t2Positions.map((bx, i) => (
        <group key={`t2-bay-${i}`} position={[bx, T2_BASE_Y, 0]}>
          <mesh geometry={t2Geom} castShadow receiveShadow>
            <meshStandardMaterial map={stoneTex} color={stoneTint} roughness={0.85} metalness={0.02} />
          </mesh>
          <mesh position={[0, T2_SPRING_Y - T2_BASE_Y, T2_DEPTH_Z / 2 + 0.09]}>
            <torusGeometry args={[T2_ARCH_R + 0.26, 0.19, 6, 16, Math.PI]} />
            <meshStandardMaterial color={V74_COLORS.limestoneLight} roughness={0.84} />
          </mesh>
          {/* Authentic scaffolding bosses */}
          <mesh position={[0, T2_SPRING_Y - T2_BASE_Y + 2.8, T2_DEPTH_Z / 2 + 0.19]} castShadow>
            <boxGeometry args={[0.48, 0.40, 0.36]} />
            <meshStandardMaterial color={V74_COLORS.limestoneDark} roughness={0.88} />
          </mesh>
        </group>
      ))}

      {/* Tier 2 Projecting Stone Cornice Ledge */}
      <mesh position={[0, T2_DECK_Y + 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[t2Width + 1.4, 0.46, T2_DEPTH_Z + 0.72]} />
        <meshStandardMaterial color={V74_COLORS.limestoneLight} roughness={0.82} />
      </mesh>

      {/* ─── TIER 3: Compact Closely-Spaced Arch Arcade ─── */}
      {t3Positions.map((bx, i) => (
        <group key={`t3-bay-${i}`} position={[bx, T3_BASE_Y, 0]}>
          <mesh geometry={t3Geom} castShadow receiveShadow>
            <meshStandardMaterial map={stoneTex} color={stoneTint} roughness={0.85} metalness={0.02} />
          </mesh>
          {/* Tiny arch ring accent */}
          <mesh position={[0, T3_SPRING_Y - T3_BASE_Y, T3_DEPTH_Z / 2 + 0.06]}>
            <torusGeometry args={[T3_ARCH_R + 0.12, 0.09, 5, 12, Math.PI]} />
            <meshStandardMaterial color={V74_COLORS.limestoneLight} roughness={0.84} />
          </mesh>
        </group>
      ))}

      {/* Pier abutments extending softly into left/right cliffs */}
      <mesh position={[-(t2Width / 2) - 4.0, T2_BASE_Y + 5.8, 0]} receiveShadow>
        <boxGeometry args={[8.5, 11.6, T2_DEPTH_Z]} />
        <meshStandardMaterial map={stoneTex} color={stoneTint} roughness={0.86} />
      </mesh>
      <mesh position={[(t2Width / 2) + 4.0, T2_BASE_Y + 5.8, 0]} receiveShadow>
        <boxGeometry args={[8.5, 11.6, T2_DEPTH_Z]} />
        <meshStandardMaterial map={stoneTex} color={stoneTint} roughness={0.86} />
      </mesh>
      {/* Side coping of Tier 3 top parapet */}
      <mesh position={[0, T3_SPECUS_FLOOR_Y + 0.12, 0]} castShadow receiveShadow>
        <boxGeometry args={[t3Width + 10.0, 0.32, T3_DEPTH_Z + 0.56]} />
        <meshStandardMaterial color={V74_COLORS.limestoneLight} roughness={0.82} />
      </mesh>

      {/* ─── TOP WATER CHANNEL (SPECUS) WITH CLEAR BLUE FLOWING WATER ─── */}
      {/* Back stone wall of specus */}
      <mesh position={[0, (T3_SPECUS_FLOOR_Y + T3_SPECUS_TOP_Y) / 2, -0.78]} castShadow receiveShadow>
        <boxGeometry args={[t3Width + 10.0, T3_SPECUS_TOP_Y - T3_SPECUS_FLOOR_Y, 0.34]} />
        <meshStandardMaterial map={stoneTex} color={stoneTint} roughness={0.84} />
      </mesh>
      {/* Front low parapet wall leaving flowing water clearly visible from camera climb! */}
      <mesh position={[0, T3_SPECUS_FLOOR_Y + 0.56, 0.78]} castShadow receiveShadow>
        <boxGeometry args={[t3Width + 10.0, 0.72, 0.30]} />
        <meshStandardMaterial map={stoneTex} color={stoneTint} roughness={0.84} />
      </mesh>
      {/* Clear sparkling water stream inside the specus */}
      <mesh position={[0, T3_SPECUS_FLOOR_Y + 0.84, 0]}>
        <boxGeometry args={[t3Width + 9.8, 0.42, 1.24]} />
        <meshStandardMaterial
          color={V74_COLORS.waterClear}
          emissive="#0EA5E9"
          emissiveIntensity={0.28}
          roughness={0.18}
          metalness={0.15}
          transparent
          opacity={0.92}
        />
      </mesh>
      {/* Animated directional water crests sliding smoothly left -> right toward Nîmes */}
      {waterBeads.map((idx) => {
        const span = t3Width + 6.0;
        const px = -span / 2 + (((idx * span) / waterBeads.length + frame * 0.14) % span);
        return (
          <mesh key={`crest-${idx}`} position={[px, T3_SPECUS_FLOOR_Y + 1.12, 0.02]}>
            <boxGeometry args={[1.15, 0.12, 0.62]} />
            <meshBasicMaterial color="#E0F2FE" transparent opacity={0.86} />
          </mesh>
        );
      })}

      {/* ─── GLOWING 49 M VERTICAL DIMENSION RULER (Scene 4 Beat 1) ─── */}
      {rulerMix > 0.02 && (
        <group position={[T1_BAY * 0.5 + 1.2, 0, T1_DEPTH_Z / 2 + 1.2]}>
          {/* Main glowing vertical dimension bar */}
          <mesh position={[0, T3_SPECUS_TOP_Y / 2, 0]}>
            <boxGeometry args={[0.24, T3_SPECUS_TOP_Y * rulerMix, 0.16]} />
            <meshBasicMaterial color={V74_COLORS.forceGold} transparent opacity={rulerMix} />
          </mesh>
          {/* Top tick */}
          <mesh position={[0, T3_SPECUS_TOP_Y, 0]}>
            <boxGeometry args={[2.2, 0.24, 0.18]} />
            <meshBasicMaterial color={V74_COLORS.forceGold} transparent opacity={rulerMix} />
          </mesh>
          {/* Base tick */}
          <mesh position={[0, 0.4, 0]}>
            <boxGeometry args={[2.2, 0.24, 0.18]} />
            <meshBasicMaterial color={V74_COLORS.forceGold} transparent opacity={rulerMix} />
          </mesh>
          {/* Subtle tier break markers (22m, 42m, 49m) */}
          <mesh position={[-0.75, T1_DECK_Y, 0]}>
            <boxGeometry args={[1.4, 0.16, 0.14]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={rulerMix * 0.85} />
          </mesh>
          <mesh position={[-0.75, T2_DECK_Y, 0]}>
            <boxGeometry args={[1.4, 0.16, 0.14]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={rulerMix * 0.85} />
          </mesh>
        </group>
      )}
    </group>
  );
};
