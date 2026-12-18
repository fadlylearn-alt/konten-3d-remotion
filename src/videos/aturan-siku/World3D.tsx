import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Easing, interpolate, spring } from 'remotion';
import { CarpenterSquare3D } from './CarpenterSquare3D';
import {
  getCeramicTileTexture,
  getConcreteTexture,
  getSoilTexture,
  getWallPlasterTexture,
  getWoodTexture,
  V44_COLORS,
} from './textures';
import { ROOM_WORLD, V44_CUES, V44_SCENES } from './timeline';

const FPS = 30;
type Vec3 = [number, number, number];

const ease = (frame: number, from: number, to: number, a = 0, b = 1) =>
  interpolate(frame, [from, to], [a, b], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

const spr = (frame: number, start: number, damping = 14, stiffness = 150) =>
  frame < start
    ? 0
    : spring({
        frame: frame - start,
        fps: FPS,
        config: { damping, stiffness, mass: 0.8 },
      });

/** Partikel laser / percikan bercahaya di titik tertentu. */
const SparkBurst: React.FC<{
  origin: Vec3;
  progress: number;
  color: string;
  count?: number;
}> = ({ origin, progress, color, count = 10 }) => {
  if (progress <= 0.02 || progress >= 0.99) return null;
  const alpha = Math.sin(progress * Math.PI);
  return (
    <group position={origin}>
      {Array.from({ length: count }).map((_, i) => {
        const a = (i / count) * Math.PI * 2;
        const r = 0.12 + progress * (0.45 + (i % 3) * 0.14);
        const y = Math.sin(progress * Math.PI) * (0.14 + (i % 2) * 0.1);
        return (
          <mesh key={`sp-${i}`} position={[Math.cos(a) * r, y, Math.sin(a) * r]}>
            <sphereGeometry args={[0.032 * (1 - progress * 0.5), 8, 8]} />
            <meshBasicMaterial color={color} transparent opacity={alpha * 0.9} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Garis laser neon 3D antara dua titik di bidang lantai. */
const LaserBeam: React.FC<{
  from: Vec3;
  to: Vec3;
  progress?: number;
  color: string;
  radius?: number;
  opacity?: number;
}> = ({ from, to, progress = 1, color, radius = 0.032, opacity = 1 }) => {
  if (progress <= 0.01) return null;
  const dx = (to[0] - from[0]) * progress;
  const dy = (to[1] - from[1]) * progress;
  const dz = (to[2] - from[2]) * progress;
  const len = Math.hypot(dx, dy, dz);
  if (len < 0.01) return null;

  const mid: Vec3 = [from[0] + dx / 2, from[1] + dy / 2, from[2] + dz / 2];
  const dir = new THREE.Vector3(dx, dy, dz).normalize();
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  const euler = new THREE.Euler().setFromQuaternion(quat);

  return (
    <group>
      <mesh position={mid} rotation={euler}>
        <cylinderGeometry args={[radius, radius, len, 12]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1.1}
          roughness={0.2}
          transparent={opacity < 0.99}
          opacity={opacity}
        />
      </mesh>
      {/* Ujung sinar bercahaya */}
      <mesh position={[from[0] + dx, from[1] + dy, from[2] + dz]}>
        <sphereGeometry args={[radius * 1.9, 12, 12]} />
        <meshBasicMaterial color={color} transparent opacity={Math.min(1, opacity + 0.1)} />
      </mesh>
    </group>
  );
};

/** Blok cutaway ruangan dalam (tanah + kerikil + beton cor + besi tulangan + dinding sudut). */
const RoomCutawayBase: React.FC<{
  showLeftWall?: boolean;
  showPlinth?: boolean;
}> = ({ showLeftWall = true, showPlinth = true }) => {
  const soilTex = getSoilTexture();
  const concreteTex = getConcreteTexture();
  const wallTex = getWallPlasterTexture();

  const W = ROOM_WORLD.WIDTH; // 7.4
  const D = ROOM_WORLD.DEPTH; // 5.8

  return (
    <group>
      {/* Lapisan Tanah Bawah (dalam & proporsional memenuhi bagian bawah frame) */}
      <mesh position={[0, -ROOM_WORLD.SLAB_H - ROOM_WORLD.GRAVEL_H - ROOM_WORLD.SOIL_H / 2, 0]} receiveShadow>
        <boxGeometry args={[W, ROOM_WORLD.SOIL_H, D]} />
        <meshStandardMaterial map={soilTex} roughness={0.96} />
      </mesh>

      {/* Lapisan Kerikil / Sirtu Padat */}
      <mesh position={[0, -ROOM_WORLD.SLAB_H - ROOM_WORLD.GRAVEL_H / 2, 0]} receiveShadow>
        <boxGeometry args={[W, ROOM_WORLD.GRAVEL_H, D]} />
        <meshStandardMaterial color={V44_COLORS.gravel} roughness={0.94} />
      </mesh>

      {/* Lapisan Cor Beton / Screed Lantai */}
      <mesh position={[0, -ROOM_WORLD.SLAB_H / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[W, ROOM_WORLD.SLAB_H, D]} />
        <meshStandardMaterial map={concreteTex} roughness={0.86} />
      </mesh>

      {/* Ujung besi tulangan cutaway di sisi depan slab agar detail sipil terasa nyata */}
      {[-2.8, -1.68, -0.56, 0.56, 1.68, 2.8].map((rx, idx) => (
        <mesh key={`rebar-${idx}`} position={[rx, -0.36, D / 2 + 0.04]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.038, 0.038, 0.14, 10]} />
          <meshStandardMaterial color="#475569" metalness={0.65} roughness={0.35} />
        </mesh>
      ))}

      {/* Dinding Belakang */}
      <mesh position={[0, ROOM_WORLD.WALL_H / 2, -D / 2 + ROOM_WORLD.WALL_T / 2]} castShadow receiveShadow>
        <boxGeometry args={[W, ROOM_WORLD.WALL_H, ROOM_WORLD.WALL_T]} />
        <meshStandardMaterial map={wallTex} roughness={0.84} />
      </mesh>

      {/* Dinding Ujung Kanan */}
      <mesh position={[W / 2 - ROOM_WORLD.WALL_T / 2, ROOM_WORLD.WALL_H / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[ROOM_WORLD.WALL_T, ROOM_WORLD.WALL_H, D]} />
        <meshStandardMaterial map={wallTex} roughness={0.84} />
      </mesh>

      {/* Dinding Awal Kiri (dipotong lebih rendah agar tidak menghalangi kamera) */}
      {showLeftWall && (
        <mesh position={[-W / 2 + ROOM_WORLD.WALL_T / 2, 0.72, -0.35]} castShadow receiveShadow>
          <boxGeometry args={[ROOM_WORLD.WALL_T, 1.44, D - 0.7]} />
          <meshStandardMaterial map={wallTex} roughness={0.84} />
        </mesh>
      )}

      {/* Plint dinding halus */}
      {showPlinth && (
        <>
          <mesh position={[0, 0.09, -D / 2 + ROOM_WORLD.WALL_T + 0.02]}>
            <boxGeometry args={[W - 0.3, 0.18, 0.04]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.45} />
          </mesh>
          <mesh position={[W / 2 - ROOM_WORLD.WALL_T - 0.02, 0.09, 0]}>
            <boxGeometry args={[0.04, 0.18, D - 0.3]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.45} />
          </mesh>
        </>
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Main World Diorama: Scenes 1, 3, 4, 5, 6, 7A                       */
/* ------------------------------------------------------------------ */

export const World44: React.FC<{ frame: number }> = ({ frame }) => {
  const tileTex0 = getCeramicTileTexture(0);
  const tileTex1 = getCeramicTileTexture(1);
  const woodTex = getWoodTexture();

  const inS1 = frame < V44_SCENES.S1_HOOK.end;
  const inS3 = frame >= V44_SCENES.S3_MIRING.start && frame < V44_SCENES.S3_MIRING.end;
  const inS4 = frame >= V44_SCENES.S4_PYTHAGORAS.start && frame < V44_SCENES.S4_PYTHAGORAS.end;
  const inS5 = frame >= V44_SCENES.S5_SIKU.start && frame < V44_SCENES.S5_SIKU.end;
  const inS6 = frame >= V44_SCENES.S6_PRESISI.start && frame < V44_SCENES.S6_PRESISI.end;
  const inS7 = frame >= V44_SCENES.S7_RESULT.start && frame < V44_CUES.CTA_START;

  // Grid keramik presisi 6 kolom x 4 baris (memenuhi seluruh luas ruang 6.84 x 5.18)
  const cols = 6;
  const rows = 4;
  const tileW = 1.07;
  const tileD = 1.18;
  const gap = 0.045;
  const startX = -2.84;
  const startZ = -1.96;

  /* --- Scene 1: Hook (miring ke kanan, potongan menceng meruncing tajam) --- */
  const s1Reveal = inS1 ? ease(frame, 10, 150) : 1;
  const s1ErrPulse = 0.55 + Math.sin(frame * 0.16) * 0.3;

  /* --- Scene 3: Miring 2° melebar menjadi ±21 cm di ujung ruang 6m --- */
  const s3Start = V44_SCENES.S3_MIRING.start;
  const s3Beam = inS3 ? spr(frame, s3Start + 16, 16, 90) : 1;
  const s3GapPulse = 0.6 + Math.sin(frame * 0.18) * 0.3;
  // Geometri wedge segitiga antara garis 90° (z = -2.15) dan garis meleset (z = -2.15 + 0.85)
  const wedgeGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-2.95, 2.15);
    shape.lineTo(3.15, 2.15);
    shape.lineTo(3.15, 1.15);
    shape.closePath();
    const g = new THREE.ShapeGeometry(shape);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);

  /* --- Scene 4: Aturan Pythagoras 3-4-5 --- */
  const s4Start = V44_SCENES.S4_PYTHAGORAS.start;
  const s4Leg3 = inS4 ? spr(frame, s4Start + 36, 15, 110) : 0;
  const s4Leg4 = inS4 ? spr(frame, s4Start + 92, 15, 110) : 0;
  const s4Hyp5 = inS4 ? spr(frame, s4Start + 150, 15, 110) : 0;
  const s4Locked = inS4 ? spr(frame, V44_CUES.S4_LOCK, 11, 180) : 0;
  const p0: Vec3 = [-2.2, 0.06, -1.95];
  const p1: Vec3 = [-2.2, 0.06, 0.9]; // panjang = 2.85 (3m)
  const p2: Vec3 = [1.6, 0.06, -1.95]; // panjang = 3.80 (4m), hipotenusa = 4.75 (5m)

  const pythTriGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-2.2, 1.95);
    shape.lineTo(-2.2, -0.9);
    shape.lineTo(1.6, 1.95);
    shape.closePath();
    const g = new THREE.ShapeGeometry(shape);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);

  /* --- Scene 5: Penggaris Siku Aluminium mengunci sudut ubin pertama & kusen --- */
  const s5Start = V44_SCENES.S5_SIKU.start;
  const s5TileIn = inS5 ? spr(frame, s5Start + 10, 14, 150) : 1;
  const s5RulerSnap = inS5 ? spr(frame, s5Start + 44, 12, 165) : 1;
  const s5Laser = inS5 ? spr(frame, s5Start + 92, 16, 120) : 0;

  /* --- Scene 6: Barisan keramik tersusun rapi bergelombang (staggered spring) --- */
  const s6Start = V44_SCENES.S6_PRESISI.start;

  /* --- Scene 7A: Kilap cahaya menyapu lantai presisi --- */
  const s7Start = V44_SCENES.S7_RESULT.start;
  const s7GlossX = inS7 ? interpolate(frame, [s7Start, V44_CUES.CTA_START - 12], [-4.2, 4.2], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : -4.2;

  return (
    <group position={[0, 1.15, 0]}>
      <RoomCutawayBase showLeftWall={inS1 || inS7} showPlinth={inS1 || inS6 || inS7} />

      {/* ============================================================ */}
      {/* SCENE 1: Hook — Nat awal rapi, ke ujung menceng tajam        */}
      {/* ============================================================ */}
      {inS1 && (
        <group>
          {/* Seluruh lantai ubin berputar miring ~5.5 deg dari sudut kiri belakang */}
          <group position={[-2.85, 0.045, -1.96]} rotation={[0, 0.098, 0]}>
            {Array.from({ length: rows }).map((_, r) =>
              Array.from({ length: cols }).map((__, c) => {
                const idx = r * cols + c;
                const isLastCol = c === cols - 1;
                const isEdgeSkew = c >= cols - 2 && r >= rows - 2;
                const tDrop = THREE.MathUtils.clamp(s1Reveal * 3.0 - c * 0.25, 0, 1);
                if (tDrop <= 0.02) return null;
                return (
                  <mesh
                    key={`s1-tile-${r}-${c}`}
                    position={[c * (tileW + gap), (1 - tDrop) * 0.25, r * (tileD + gap)]}
                    castShadow
                    receiveShadow
                  >
                    <boxGeometry args={[isLastCol ? tileW * 0.62 : tileW, 0.08, tileD]} />
                    <meshStandardMaterial
                      map={idx % 2 === 0 ? tileTex0 : tileTex1}
                      color={isEdgeSkew ? '#FEE2E2' : '#F3F0EA'}
                      roughness={0.24}
                    />
                  </mesh>
                );
              }),
            )}
          </group>

          {/* Celah segitiga merah menceng meruncing tajam di dinding ujung kanan */}
          <mesh position={[3.04, 0.09, -0.1]} rotation={[-Math.PI / 2, 0, 0.098]}>
            <planeGeometry args={[0.58, 4.9]} />
            <meshBasicMaterial color={V44_COLORS.danger} transparent opacity={s1ErrPulse} />
          </mesh>

          {/* Garis laser merah memperlihatkan garis ubin melenceng vs dinding */}
          <LaserBeam from={[-3.3, 0.11, -2.55]} to={[3.2, 0.11, -1.92]} color={V44_COLORS.danger} radius={0.028} />

          {/* Potongan segitiga kecil terbuang di pojok kanan depan */}
          {[0, 1, 2].map((i) => (
            <mesh
              key={`s1-wedge-${i}`}
              position={[2.75 + i * 0.16, 0.14 + i * 0.03, 1.85 - i * 0.36]}
              rotation={[0.08 * i, 0.55 + i * 0.25, 0.12]}
              castShadow
            >
              <boxGeometry args={[0.24, 0.05, 0.52]} />
              <meshStandardMaterial color="#EF4444" roughness={0.45} />
            </mesh>
          ))}
        </group>
      )}

      {/* ============================================================ */}
      {/* SCENE 3: Langkah 1 — Meleset 2° di awal -> ±21 cm di ujung   */}
      {/* ============================================================ */}
      {inS3 && (
        <group>
          {/* Garis referensi sejajar 90° (Cyan putus-putus) */}
          {Array.from({ length: 12 }).map((_, i) => (
            <mesh key={`dash-ref-${i}`} position={[-2.7 + i * 0.52, 0.04, -2.15]}>
              <boxGeometry args={[0.32, 0.025, 0.055]} />
              <meshBasicMaterial color={V44_COLORS.cyanBright} />
            </mesh>
          ))}
          <LaserBeam from={[-2.95, 0.04, -2.15]} to={[-2.95, 0.04, 2.25]} color={V44_COLORS.cyanBright} radius={0.028} />

          {/* Area segitiga error menyala merah */}
          <mesh geometry={wedgeGeo} position={[0, 0.022, 0]}>
            <meshBasicMaterial
              color={V44_COLORS.danger}
              transparent
              opacity={0.18 + 0.14 * s3Beam + Math.sin(frame * 0.14) * 0.06}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Sinar laser merah meleset 2° memanjang 6 meter ke kanan */}
          <LaserBeam
            from={[-2.95, 0.06, -2.15]}
            to={[3.15, 0.06, -1.15]}
            progress={s3Beam}
            color={V44_COLORS.danger}
            radius={0.038}
          />

          {/* Busur sudut kecil 2° di titik awal */}
          <mesh position={[-2.95, 0.07, -2.15]} rotation={[-Math.PI / 2, 0, -0.18]}>
            <ringGeometry args={[0.68, 0.78, 24, 1, 0, 0.22]} />
            <meshBasicMaterial color={V44_COLORS.amber2} side={THREE.DoubleSide} />
          </mesh>

          {/* Batang ukur selisih melebar (±21 cm) di ujung kanan */}
          {s3Beam > 0.7 && (
            <group position={[3.15, 0.07, -1.65]}>
              <mesh>
                <boxGeometry args={[0.12, 0.06, 1.0]} />
                <meshStandardMaterial
                  color={V44_COLORS.danger}
                  emissive={V44_COLORS.danger}
                  emissiveIntensity={s3GapPulse}
                />
              </mesh>
              <mesh position={[0, 0.02, -0.5]}>
                <boxGeometry args={[0.38, 0.04, 0.06]} />
                <meshBasicMaterial color={V44_COLORS.amber2} />
              </mesh>
              <mesh position={[0, 0.02, 0.5]}>
                <boxGeometry args={[0.38, 0.04, 0.06]} />
                <meshBasicMaterial color={V44_COLORS.amber2} />
              </mesh>
            </group>
          )}
          <SparkBurst origin={[3.15, 0.1, -1.15]} progress={Math.max(0, (s3Beam - 0.7) * 3.3)} color={V44_COLORS.danger} />
        </group>
      )}

      {/* ============================================================ */}
      {/* SCENE 4: Langkah 2 — Aturan Pythagoras 3-4-5 pasti 90°       */}
      {/* ============================================================ */}
      {inS4 && (
        <group>
          {/* Isi segitiga redup saat hipotenusa terkunci */}
          {s4Locked > 0.02 && (
            <mesh geometry={pythTriGeo} position={[0, 0.02, 0]}>
              <meshBasicMaterial
                color={V44_COLORS.ok}
                transparent
                opacity={0.14 * s4Locked}
                side={THREE.DoubleSide}
              />
            </mesh>
          )}

          {/* Sisi 3 m (Cyan) */}
          <LaserBeam from={p0} to={p1} progress={s4Leg3} color={V44_COLORS.cyanBright} radius={0.042} />
          {/* Sisi 4 m (Cyan) */}
          <LaserBeam from={p0} to={p2} progress={s4Leg4} color={V44_COLORS.cyanBright} radius={0.042} />
          {/* Garis miring 5 m (Amber) */}
          <LaserBeam from={p1} to={p2} progress={s4Hyp5} color={V44_COLORS.amber} radius={0.046} />

          {/* Patok sudut bercahaya di P0, P1, P2 */}
          {[
            { pos: p0, show: 1, col: V44_COLORS.ok },
            { pos: p1, show: s4Leg3, col: V44_COLORS.cyanBright },
            { pos: p2, show: s4Leg4, col: V44_COLORS.cyanBright },
          ].map((pt, i) =>
            pt.show > 0.1 ? (
              <mesh key={`peg-${i}`} position={[pt.pos[0], 0.18, pt.pos[2]]} castShadow>
                <cylinderGeometry args={[0.075, 0.075, 0.36, 16]} />
                <meshStandardMaterial color={pt.col} emissive={pt.col} emissiveIntensity={0.45} roughness={0.3} />
              </mesh>
            ) : null,
          )}

          {/* Kotak simbol sudut siku hijau 90° PAS! di P0 */}
          {s4Locked > 0.02 && (
            <group position={[-1.9, 0.065, -1.65]} scale={[s4Locked, 1, s4Locked]}>
              <mesh position={[0.25, 0, 0.25]}>
                <boxGeometry args={[0.5, 0.03, 0.055]} />
                <meshStandardMaterial color={V44_COLORS.ok} emissive={V44_COLORS.ok} emissiveIntensity={0.9} />
              </mesh>
              <mesh position={[0.47, 0, 0.0]}>
                <boxGeometry args={[0.055, 0.03, 0.52]} />
                <meshStandardMaterial color={V44_COLORS.ok} emissive={V44_COLORS.ok} emissiveIntensity={0.9} />
              </mesh>
              <mesh position={[0.22, -0.01, 0.0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.45, 0.45]} />
                <meshBasicMaterial color={V44_COLORS.ok} transparent opacity={0.28} />
              </mesh>
            </group>
          )}
          <SparkBurst origin={p0} progress={Math.min(0.98, s4Locked * 0.9)} color={V44_COLORS.ok} count={14} />
        </group>
      )}

      {/* ============================================================ */}
      {/* SCENE 5: Langkah 3 — Kunci dengan Penggaris Siku Aluminium   */}
      {/* ============================================================ */}
      {inS5 && (
        <group>
          {/* Rangka kusen pintu kayu terpasang tegak lurus di dinding belakang */}
          <group position={[-1.4, 0, -2.55]}>
            <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.16, 1.84, 0.2]} />
              <meshStandardMaterial map={woodTex} roughness={0.65} />
            </mesh>
            <mesh position={[0.85, 1.76, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.86, 0.16, 0.2]} />
              <meshStandardMaterial map={woodTex} roughness={0.65} />
            </mesh>
            <mesh position={[1.7, 0.92, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.16, 1.84, 0.2]} />
              <meshStandardMaterial map={woodTex} roughness={0.65} />
            </mesh>
          </group>

          {/* Ubin pertama + ubin tetangga di area kerja tengah-kiri slab (bebas dari dinding) */}
          {[
            [0, 0],
            [1, 0],
            [0, 1],
          ].map(([c, r], idx) => (
            <mesh
              key={`s5-tile-${idx}`}
              position={[
                -2.06 + c * (tileW + gap),
                0.04 + (1 - s5TileIn) * 0.55,
                -1.02 + r * (tileD + gap),
              ]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[tileW, 0.08, tileD]} />
              <meshStandardMaterial map={idx % 2 === 0 ? tileTex0 : tileTex1} roughness={0.22} />
            </mesh>
          ))}

          {/* Penggaris Siku Tukang Aluminium menempel presisi (spring snap) di sudut ubin pertama */}
          <group
            position={[
              -2.595 + (1 - s5RulerSnap) * 0.45,
              0.11 + (1 - s5RulerSnap) * 0.85,
              -2.042 + (1 - s5RulerSnap) * 0.2,
            ]}
            scale={1.08}
          >
            <CarpenterSquare3D highlightLaser />
          </group>

          {/* Garis laser lurus sejajar sepanjang baris nat (0 mm bergeser!) */}
          <LaserBeam
            from={[-2.595, 0.095, -1.61]}
            to={[3.15, 0.095, -1.61]}
            progress={s5Laser}
            color={V44_COLORS.cyanBright}
            radius={0.026}
          />
          <LaserBeam
            from={[-2.595, 0.095, -1.61]}
            to={[-2.595, 0.095, 2.55]}
            progress={s5Laser}
            color={V44_COLORS.amber}
            radius={0.026}
          />
          <SparkBurst
            origin={[-2.595, 0.14, -1.61]}
            progress={Math.min(0.98, Math.max(0, (s5RulerSnap - 0.6) * 2.4))}
            color={V44_COLORS.amber2}
          />
        </group>
      )}

      {/* ============================================================ */}
      {/* SCENE 6: Langkah 4 — Seluruh barisan keramik sejajar rapi    */}
      {/* ============================================================ */}
      {inS6 && (
        <group>
          {/* Garis patokan laser lurus sempurna */}
          <LaserBeam from={[-3.38, 0.095, -2.56]} to={[3.22, 0.095, -2.56]} color={V44_COLORS.cyanBright} radius={0.026} />
          <LaserBeam from={[-3.38, 0.095, -2.56]} to={[-3.38, 0.095, 2.52]} color={V44_COLORS.ok} radius={0.026} />

          {Array.from({ length: rows }).map((_, r) =>
            Array.from({ length: cols }).map((__, c) => {
              const idx = r * cols + c;
              const drop = spr(frame, s6Start + idx * 4.5, 13, 185);
              if (drop <= 0.01) return null;
              return (
                <mesh
                  key={`s6-tile-${r}-${c}`}
                  position={[startX + c * (tileW + gap), 0.04 + (1 - drop) * 0.9, startZ + r * (tileD + gap)]}
                  scale={[0.9 + drop * 0.1, 1, 0.9 + drop * 0.1]}
                  castShadow
                  receiveShadow
                >
                  <boxGeometry args={[tileW, 0.08, tileD]} />
                  <meshStandardMaterial map={idx % 2 === 0 ? tileTex0 : tileTex1} roughness={0.18} metalness={0.06} />
                </mesh>
              );
            }),
          )}
        </group>
      )}

      {/* ============================================================ */}
      {/* SCENE 7A: Hasil — Ruangan lantai keramik berkilau rata       */}
      {/* ============================================================ */}
      {inS7 && (
        <group>
          {Array.from({ length: rows }).map((_, r) =>
            Array.from({ length: cols }).map((__, c) => {
              const idx = r * cols + c;
              return (
                <mesh
                  key={`s7-tile-${r}-${c}`}
                  position={[startX + c * (tileW + gap), 0.04, startZ + r * (tileD + gap)]}
                  castShadow
                  receiveShadow
                >
                  <boxGeometry args={[tileW, 0.08, tileD]} />
                  <meshStandardMaterial map={idx % 2 === 0 ? tileTex0 : tileTex1} roughness={0.15} metalness={0.08} />
                </mesh>
              );
            }),
          )}

          {/* Pita kilap cahaya menyapu permukaan lantai */}
          <mesh position={[s7GlossX, 0.086, 0]} rotation={[-Math.PI / 2, 0, 0.2]}>
            <planeGeometry args={[1.1, 5.3]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={0.28} />
          </mesh>

          {/* Indikator sudut siku hijau sempurna */}
          <LaserBeam from={[-3.38, 0.095, -2.56]} to={[3.22, 0.095, -2.56]} color={V44_COLORS.ok} radius={0.024} opacity={0.85} />
          <LaserBeam from={[-3.38, 0.095, -2.56]} to={[-3.38, 0.095, 2.52]} color={V44_COLORS.ok} radius={0.024} opacity={0.85} />
        </group>
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* CTA Affiliate Turntable 3D: Penggaris Siku Tukang Aluminium        */
/* ------------------------------------------------------------------ */

export const ProductTurntable44: React.FC<{ frame: number }> = ({ frame }) => {
  const spin = frame * 0.022;
  return (
    <group>
      {/* Cincin pedestal glow (tetap) */}
      <mesh position={[0, 1.98, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.28, 0.036, 10, 64]} />
        <meshStandardMaterial
          color={V44_COLORS.cyanBright}
          emissive={V44_COLORS.cyanBright}
          emissiveIntensity={0.85}
          roughness={0.3}
        />
      </mesh>
      <mesh position={[0, 1.95, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.68, 0.024, 8, 64]} />
        <meshStandardMaterial
          color={V44_COLORS.amber}
          emissive={V44_COLORS.amber}
          emissiveIntensity={0.65}
          roughness={0.35}
          transparent
          opacity={0.6}
        />
      </mesh>

      {/* Penggaris Siku Tukang Aluminium diposisikan miring elegan di turntable */}
      <group position={[0, 2.86, 0]} rotation={[0.18, spin, 0]} scale={0.95}>
        <group position={[-0.9, 0.15, -0.45]} rotation={[0.62, 0.15, -0.22]}>
          <CarpenterSquare3D />
        </group>
      </group>
    </group>
  );
};
