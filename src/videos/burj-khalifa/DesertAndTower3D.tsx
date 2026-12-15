import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  getBurjGlassTexture,
  getCloudTexture,
  getDesertSedimentTexture,
  getDesertSurfaceTexture,
  getSkyTexture,
  getStructuralConcreteTexture,
} from './textures';
import { DESERT } from './timeline';

const WING_ANGLES = [Math.PI / 6, Math.PI / 6 + (2 * Math.PI) / 3, Math.PI / 6 + (4 * Math.PI) / 3];

/* ------------------------------------------------------------------ */
/* 1. Langit Gurun Cerah & Awan Tipis                                 */
/* ------------------------------------------------------------------ */
export const SkyAndWind3D: React.FC<{ frame: number; showWindLines: boolean }> = ({
  frame,
  showWindLines,
}) => {
  const skyTex = getSkyTexture();
  const cloudTex = getCloudTexture();

  const clouds = useMemo(
    () => [
      { basePos: [-14, 15, -24] as [number, number, number], scale: [13, 4.8, 1] as [number, number, number], speed: 0.022 },
      { basePos: [2, 18, -26] as [number, number, number], scale: [15, 5.4, 1] as [number, number, number], speed: 0.016 },
      { basePos: [16, 14, -23] as [number, number, number], scale: [11, 4.2, 1] as [number, number, number], speed: 0.028 },
    ],
    []
  );

  return (
    <group>
      <mesh position={[0, 8, -30]}>
        <planeGeometry args={[86, 62]} />
        <meshBasicMaterial map={skyTex} depthWrite={false} />
      </mesh>
      {clouds.map((c, i) => {
        const driftX = ((c.basePos[0] + frame * c.speed + 42) % 84) - 42;
        return (
          <mesh key={i} position={[driftX, c.basePos[1], c.basePos[2]]} scale={c.scale}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial map={cloudTex} transparent opacity={0.58} depthWrite={false} />
          </mesh>
        );
      })}

      {/* Scene 7: Garis angin gurun halus berhembus melintasi menara */}
      {showWindLines &&
        [4.5, 7.5, 10.5, 13.5].map((wy, idx) => {
          const wx = (((frame * 0.28 + idx * 5.2) % 24) - 12);
          return (
            <mesh key={idx} position={[wx, wy, 1.4]}>
              <boxGeometry args={[3.4, 0.06, 0.06]} />
              <meshBasicMaterial color="#FEF3C7" transparent opacity={0.65} />
            </mesh>
          );
        })}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* 2. Menara Pencakar Langit Berbentuk Y (Siluet Burj Khalifa 828m)   */
/* ------------------------------------------------------------------ */
export const BurjTower3D: React.FC<{
  baseY?: number;
  tiltZ?: number;
  scale?: number;
  showRuler828?: boolean;
}> = ({ baseY = 0, tiltZ = 0, scale = 1, showRuler828 = false }) => {
  const glassTex = getBurjGlassTexture();

  // 7 tapering stepped setbacks mimicking Burj Khalifa's spiraling Y-profile
  const tiers = [
    { y0: 0, h: 2.6, wingLen: 2.35, wingW: 0.72 },
    { y0: 2.6, h: 2.4, wingLen: 1.9, wingW: 0.65 },
    { y0: 5.0, h: 2.3, wingLen: 1.45, wingW: 0.58 },
    { y0: 7.3, h: 2.2, wingLen: 1.05, wingW: 0.5 },
    { y0: 9.5, h: 2.1, wingLen: 0.68, wingW: 0.42 },
    { y0: 11.6, h: 2.0, wingLen: 0.35, wingW: 0.34 },
  ];

  return (
    <group position={[0, baseY, 0]} rotation={[0, 0, tiltZ]} scale={scale}>
      {/* Central Hexagonal Spine */}
      <mesh position={[0, 7.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.38, 0.65, 14.4, 6]} />
        <meshStandardMaterial map={glassTex} roughness={0.32} metalness={0.35} />
      </mesh>

      {/* 3 Spiraling Y-Wings */}
      {tiers.map((t, ti) =>
        WING_ANGLES.map((ang, wi) => {
          const effectiveH = t.h - wi * 0.28;
          const r = t.wingLen * 0.55;
          return (
            <group key={`${ti}-${wi}`} rotation={[0, ang, 0]}>
              <mesh position={[r, t.y0 + effectiveH / 2, 0]} castShadow receiveShadow>
                <boxGeometry args={[t.wingLen, effectiveH, t.wingW]} />
                <meshStandardMaterial map={glassTex} roughness={0.32} metalness={0.38} />
              </mesh>
              <mesh position={[r, t.y0 + effectiveH + 0.05, 0]}>
                <boxGeometry args={[t.wingLen * 0.94, 0.1, t.wingW * 0.92]} />
                <meshStandardMaterial color="#E2E8F0" roughness={0.4} metalness={0.5} />
              </mesh>
            </group>
          );
        })
      )}

      {/* Slender Top Spire (up to y = 17.6) */}
      <mesh position={[0, 15.8, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.24, 3.6, 8]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.65} roughness={0.25} />
      </mesh>

      {/* 828 METER Glowing Vertical Ruler */}
      {showRuler828 && (
        <group position={[3.3, 0, 1.0]}>
          <mesh position={[0, 8.8, 0]}>
            <boxGeometry args={[0.14, 17.6, 0.14]} />
            <meshBasicMaterial color="#F59E0B" />
          </mesh>
          <mesh position={[-0.45, 0.06, 0]}>
            <boxGeometry args={[0.9, 0.14, 0.14]} />
            <meshBasicMaterial color="#F59E0B" />
          </mesh>
          <mesh position={[-0.45, 17.6, 0]}>
            <boxGeometry args={[0.9, 0.14, 0.14]} />
            <meshBasicMaterial color="#F59E0B" />
          </mesh>
        </group>
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* 3. Pelat Beton Rakit Raksasa Berbentuk Huruf Y (3,7m - 4m)         */
/* ------------------------------------------------------------------ */
export const YRaftPlate3D: React.FC<{ yOffset: number; glowIntensity?: number }> = ({
  yOffset,
  glowIntensity = 0,
}) => {
  const concreteTex = getStructuralConcreteTexture();

  return (
    <group position={[0, DESERT.PILE_TOP_Y + yOffset, 0]}>
      {/* Central Hex Core Pad */}
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[1.18, 1.24, DESERT.RAFT_THICKNESS, 6]} />
        <meshStandardMaterial
          map={concreteTex}
          emissive="#F59E0B"
          emissiveIntensity={glowIntensity * 0.35}
          roughness={0.82}
        />
      </mesh>
      {/* 3 Thick Concrete Y-Wings tying all 192 piles together */}
      {WING_ANGLES.map((ang, wi) => (
        <group key={wi} rotation={[0, ang, 0]}>
          <mesh position={[1.45, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.55, DESERT.RAFT_THICKNESS, 1.15]} />
            <meshStandardMaterial
              map={concreteTex}
              emissive="#F59E0B"
              emissiveIntensity={glowIntensity * 0.35}
              roughness={0.82}
            />
          </mesh>
          {/* Steel Rebar Reinforcement Rim */}
          <mesh position={[1.45, DESERT.RAFT_THICKNESS / 2 + 0.04, 0]}>
            <boxGeometry args={[2.45, 0.06, 1.05]} />
            <meshStandardMaterial color="#64748B" metalness={0.5} roughness={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* 4. 192 Tiang Bor Beton Silinder (InstancedMesh)                    */
/* ------------------------------------------------------------------ */
function generate192PileCoords(): [number, number][] {
  const coords: [number, number][] = [];
  // Central hexagonal core: 24 piles (inner 6 + mid 18)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    coords.push([Math.cos(a) * 0.35, Math.sin(a) * 0.35]);
  }
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    coords.push([Math.cos(a) * 0.72, Math.sin(a) * 0.72]);
  }
  // 3 Y-wings: 56 piles per wing (3 * 56 = 168; total 24 + 168 = 192 exact!)
  for (const ang of WING_ANGLES) {
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    for (let row = 0; row < 14; row++) {
      const dist = 0.92 + row * 0.135; // 0.92 .. 2.67 along wing
      for (let col = 0; col < 4; col++) {
        const perp = -0.39 + col * 0.26;
        const wx = cosA * dist - sinA * perp;
        const wz = sinA * dist + cosA * perp;
        coords.push([wx, wz]);
      }
    }
  }
  return coords;
}

export const Piles192Instanced3D: React.FC<{
  drillProgress: number; // 0..1 staggered downward drill-in
  glowFriction?: boolean;
}> = ({ drillProgress, glowFriction = false }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const coords = useMemo(() => generate192PileCoords(), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorObj = useMemo(() => new THREE.Color(), []);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    for (let i = 0; i < coords.length; i++) {
      const [px, pz] = coords[i];
      // Staggered drill delay across piles
      const delay = (i / coords.length) * 0.55;
      const localP = Math.max(0.001, Math.min(1, (drillProgress - delay) / 0.45));
      const h = DESERT.PILE_LEN * localP;
      const centerY = DESERT.PILE_TOP_Y - h / 2;

      dummy.position.set(px, centerY, pz);
      dummy.scale.set(1, h, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      // Slightly brighter foreground cutaway piles for readability
      colorObj.set(pz > 0.6 ? '#E2E8F0' : '#CBD5E1');
      mesh.setColorAt(i, colorObj);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [coords, drillProgress, dummy, colorObj]);

  if (drillProgress <= 0.01) return null;

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, coords.length]} frustumCulled={false}>
      <cylinderGeometry args={[0.048, 0.048, 1, 8]} />
      <meshStandardMaterial
        color="#FFFFFF"
        emissive={glowFriction ? '#F59E0B' : '#000000'}
        emissiveIntensity={glowFriction ? 0.18 : 0}
        roughness={0.75}
      />
    </instancedMesh>
  );
};

/* ------------------------------------------------------------------ */
/* 5. Diorama Gurun + Penampang Sedimen Dalam + Kota Belakang        */
/* ------------------------------------------------------------------ */
export const DesertCutawayAndCity3D: React.FC<{
  frontSoilOpacity: number; // semi-transparent cutaway front to reveal 192 piles & skin friction
}> = ({ frontSoilOpacity }) => {
  const sedimentTex = getDesertSedimentTexture();
  const surfaceTex = getDesertSurfaceTexture();
  const glassTex = getBurjGlassTexture();

  const totalH = Math.abs(DESERT.SOIL_BOTTOM_Y); // 11.5 (fills bottom frame!)
  const width = DESERT.X_MAX - DESERT.X_MIN; // 23

  return (
    <group>
      {/* Permukaan Gurun Pasir di y = 0 */}
      <mesh position={[0, 0.01, -3.1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[width, 10.6]} />
        <meshStandardMaterial map={surfaceTex} roughness={0.95} />
      </mesh>

      {/* Siluet Gedung Rendah Pembanding di Latar Belakang */}
      {[
        { x: -7.5, h: 3.4, w: 2.2, z: -6.5 },
        { x: -4.2, h: 4.5, w: 2.0, z: -6.8 },
        { x: 4.6, h: 3.8, w: 2.3, z: -6.6 },
        { x: 8.2, h: 2.9, w: 2.4, z: -6.4 },
      ].map((b, i) => (
        <mesh key={i} position={[b.x, b.h / 2, b.z]} castShadow receiveShadow>
          <boxGeometry args={[b.w, b.h, 2.0]} />
          <meshStandardMaterial map={glassTex} roughness={0.7} />
        </mesh>
      ))}

      {/* Blok Sedimen Belakang (z = -8.5 .. -1.4) selalu padat & dalam */}
      <mesh position={[0, -totalH / 2, -4.95]} receiveShadow>
        <boxGeometry args={[width, totalH, 7.1]} />
        <meshStandardMaterial map={sedimentTex} roughness={0.96} />
      </mesh>

      {/* Sayap Tanah Kiri & Kanan Solid (mengapit area pondasi agar tidak bocor samping) */}
      <mesh position={[-7.5, -totalH / 2, 0.4]} receiveShadow>
        <boxGeometry args={[8.0, totalH, 3.6]} />
        <meshStandardMaterial map={sedimentTex} roughness={0.96} />
      </mesh>
      <mesh position={[7.5, -totalH / 2, 0.4]} receiveShadow>
        <boxGeometry args={[8.0, totalH, 3.6]} />
        <meshStandardMaterial map={sedimentTex} roughness={0.96} />
      </mesh>

      {/* Lapisan Batu Keras Bawah Solid di dasar terbawah (y = -9.2 .. -11.5) JAUH di bawah ujung tiang */}
      <mesh position={[0, -10.35, 0.4]} receiveShadow>
        <boxGeometry args={[7.2, 2.3, 3.6]} />
        <meshStandardMaterial color="#4D4740" roughness={0.95} />
      </mesh>

      {/* Penampang Pasir Depan Semi-Transparan di depan 192 Tiang (z = +1.85) */}
      <mesh position={[0, -4.6, 1.9]}>
        <boxGeometry args={[7.2, 9.2, 0.45]} />
        <meshStandardMaterial
          map={sedimentTex}
          transparent
          opacity={frontSoilOpacity}
          depthWrite={false}
          roughness={0.95}
        />
      </mesh>

      {/* Garis batas tepi potongan tanah atas */}
      <mesh position={[0, -0.04, 2.21]}>
        <boxGeometry args={[width, 0.09, 0.05]} />
        <meshBasicMaterial color="#1E293B" />
      </mesh>
    </group>
  );
};
