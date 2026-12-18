import React from 'react';
import * as THREE from 'three';
import { Easing, interpolate, spring } from 'remotion';
import { LaserLevel3D } from './LaserLevel3D';
import {
  getCeramicTileTexture,
  getConcreteTexture,
  getHollowSteelTexture,
  getSoilTexture,
  getWallPlasterTexture,
  getWoodTexture,
  V45_COLORS,
} from './textures';
import { ROOM_WORLD, V45_CUES, V45_SCENES } from './timeline';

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

/** Garis laser neon hijau 3D antara dua titik. */
const LaserBeam: React.FC<{
  from: Vec3;
  to: Vec3;
  progress?: number;
  color?: string;
  radius?: number;
  opacity?: number;
  visible?: boolean;
}> = ({
  from,
  to,
  progress = 1,
  color = V45_COLORS.laser,
  radius = 0.024,
  opacity = 1,
  visible = true,
}) => {
  if (!visible || progress <= 0.01 || opacity <= 0.01) return null;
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
        <cylinderGeometry args={[radius, radius, len, 10]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1.35}
          roughness={0.18}
          transparent={opacity < 0.99}
          opacity={opacity}
        />
      </mesh>
      <mesh position={[from[0] + dx, from[1] + dy, from[2] + dz]}>
        <sphereGeometry args={[radius * 1.75, 10, 10]} />
        <meshBasicMaterial color={color} transparent opacity={Math.min(1, opacity)} />
      </mesh>
    </group>
  );
};

/** Partikel debu laser bercahaya hijau melayang di dalam ruangan. */
const LaserParticles: React.FC<{ frame: number; active: boolean; color?: string }> = ({
  frame,
  active,
  color = V45_COLORS.laserSoft,
}) => {
  if (!active) return null;
  return (
    <group>
      {Array.from({ length: 18 }).map((_, i) => {
        const angle = (i / 18) * Math.PI * 2 + frame * 0.012;
        const r = 1.0 + (i % 4) * 0.68;
        const y = 0.38 + ((i * 0.37 + frame * 0.008) % 2.15);
        const pulse = 0.45 + Math.sin(frame * 0.14 + i * 1.1) * 0.35;
        return (
          <mesh key={`lp-${i}`} position={[Math.cos(angle) * r, y, Math.sin(angle) * r * 0.72]}>
            <sphereGeometry args={[0.026, 8, 8]} />
            <meshBasicMaterial color={color} transparent opacity={pulse} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Proyeksi jaring garis laser 360° (lantai, dinding, dan plafon) dari unit di tengah ruangan. */
const LaserGrid360: React.FC<{
  progress: number;
  visible?: boolean;
  dense16Line?: boolean;
  pulse?: number;
}> = ({ progress, visible = true, dense16Line = false, pulse = 1 }) => {
  if (!visible || progress <= 0.02) return null;
  const W2 = ROOM_WORLD.WIDTH / 2 - ROOM_WORLD.WALL_T - 0.02; // ~3.50
  const D2 = ROOM_WORLD.DEPTH / 2 - ROOM_WORLD.WALL_T - 0.02; // ~2.60
  const frontZ = ROOM_WORLD.DEPTH / 2 - 0.05; // ~2.85
  const topY = ROOM_WORLD.CEILING_Y - 0.16; // ~2.52
  const midY = 1.25;
  const lowY = 0.14;

  const p = Math.min(1, progress);
  const discAlpha = 0.11 * p * pulse;

  return (
    <group>
      {/* 1. Cakram bidang sinar laser horizontal 360° */}
      <mesh position={[0, midY, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.28, 3.35 * p, 48]} />
        <meshBasicMaterial color={V45_COLORS.laser} transparent opacity={discAlpha} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, lowY, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.24, 3.25 * p, 48]} />
        <meshBasicMaterial color={V45_COLORS.laser} transparent opacity={discAlpha * 0.8} side={THREE.DoubleSide} />
      </mesh>

      {/* 2. Garis horizontal tengah dinding (360° 3 dinding) */}
      <LaserBeam from={[-W2, midY, -D2]} to={[W2, midY, -D2]} progress={p} radius={0.024} />
      <LaserBeam from={[-W2, midY, -D2]} to={[-W2, midY, frontZ]} progress={p} radius={0.024} />
      <LaserBeam from={[W2, midY, -D2]} to={[W2, midY, frontZ]} progress={p} radius={0.024} />

      {/* 3. Garis horizontal keliling lantai (untuk keramik) */}
      <LaserBeam from={[-W2, lowY, -D2]} to={[W2, lowY, -D2]} progress={p} radius={0.022} />
      <LaserBeam from={[-W2, lowY, -D2]} to={[-W2, lowY, frontZ]} progress={p} radius={0.022} />
      <LaserBeam from={[W2, lowY, -D2]} to={[W2, lowY, frontZ]} progress={p} radius={0.022} />

      {/* 4. Garis horizontal keliling atas (untuk rangka plafon hollow) */}
      <LaserBeam from={[-W2, topY, -D2]} to={[W2, topY, -D2]} progress={p} radius={0.022} />
      <LaserBeam from={[-W2, topY, -D2]} to={[-W2, topY, frontZ]} progress={p} radius={0.022} />
      <LaserBeam from={[W2, topY, -D2]} to={[W2, topY, frontZ]} progress={p} radius={0.022} />

      {/* 5. Lingkaran garis vertikal 360° sumbu X (dinding belakang + lantai + plafon) */}
      <LaserBeam from={[0, 0.04, -D2]} to={[0, topY + 0.14, -D2]} progress={p} radius={0.024} />
      <LaserBeam from={[0, 0.04, -D2]} to={[0, 0.04, frontZ]} progress={p} radius={0.022} />
      <LaserBeam from={[0, topY + 0.14, -D2]} to={[0, topY + 0.14, frontZ]} progress={p} radius={0.022} />

      {/* 6. Lingkaran garis vertikal 360° sumbu Z (dinding kiri + kanan + lantai + plafon) */}
      <LaserBeam from={[-W2, 0.04, 0]} to={[-W2, topY + 0.14, 0]} progress={p} radius={0.024} />
      <LaserBeam from={[W2, 0.04, 0]} to={[W2, topY + 0.14, 0]} progress={p} radius={0.024} />
      <LaserBeam from={[-W2, 0.04, 0]} to={[W2, 0.04, 0]} progress={p} radius={0.022} />
      <LaserBeam from={[-W2, topY + 0.14, 0]} to={[W2, topY + 0.14, 0]} progress={p} radius={0.022} />

      {/* 7. Sinar tambahan 12–16 line (Scene 4) menuju sudut & kusen */}
      {dense16Line && (
        <>
          <LaserBeam from={[-2.1, 0.04, -D2]} to={[-2.1, topY + 0.14, -D2]} progress={p} radius={0.02} />
          <LaserBeam from={[2.1, 0.04, -D2]} to={[2.1, topY + 0.14, -D2]} progress={p} radius={0.02} />
          <LaserBeam from={[0, 0.85, 0]} to={[-W2, midY, -D2]} progress={p} radius={0.015} opacity={0.65} />
          <LaserBeam from={[0, 0.85, 0]} to={[W2, midY, -D2]} progress={p} radius={0.015} opacity={0.65} />
          <LaserBeam from={[0, 0.85, 0]} to={[-W2, topY, 0]} progress={p} radius={0.015} opacity={0.6} />
          <LaserBeam from={[0, 0.85, 0]} to={[W2, topY, 0]} progress={p} radius={0.015} opacity={0.6} />
          <LaserBeam from={[0, 0.55, 0]} to={[-W2, lowY, 1.4]} progress={p} radius={0.015} opacity={0.55} />
          <LaserBeam from={[0, 0.55, 0]} to={[W2, lowY, 1.4]} progress={p} radius={0.015} opacity={0.55} />
        </>
      )}
    </group>
  );
};

/** Blok cutaway ruangan dalam (tanah berlapis + kerikil + beton cor + besi tulangan + 3 dinding + rangka plafon). */
const RoomCutawayBase: React.FC<{
  showCeilingPerimeter?: boolean;
  showDoorFrame?: boolean;
}> = ({ showCeilingPerimeter = true, showDoorFrame = true }) => {
  const soilTex = getSoilTexture();
  const concreteTex = getConcreteTexture();
  const wallTex = getWallPlasterTexture();
  const steelTex = getHollowSteelTexture();
  const woodTex = getWoodTexture();

  const W = ROOM_WORLD.WIDTH; // 7.6
  const D = ROOM_WORLD.DEPTH; // 5.8
  const wallH = ROOM_WORLD.WALL_H; // 2.75
  const wallT = ROOM_WORLD.WALL_T; // 0.28

  return (
    <group>
      {/* Lapisan Tanah Bawah Dalam (memenuhi bagian bawah frame proporsional) */}
      <mesh
        position={[0, -ROOM_WORLD.SLAB_H - ROOM_WORLD.GRAVEL_H - ROOM_WORLD.SOIL_H / 2, 0]}
        receiveShadow
      >
        <boxGeometry args={[W, ROOM_WORLD.SOIL_H, D]} />
        <meshStandardMaterial map={soilTex} roughness={0.96} />
      </mesh>

      {/* Strip strata tanah bagian depan untuk kedalaman arsitektur cutaway */}
      <mesh position={[0, -ROOM_WORLD.SLAB_H - ROOM_WORLD.GRAVEL_H - ROOM_WORLD.SOIL_H * 0.65, D / 2 + 0.01]}>
        <boxGeometry args={[W - 0.04, 0.16, 0.02]} />
        <meshStandardMaterial color="#3B2918" roughness={0.95} />
      </mesh>

      {/* Lapisan Kerikil / Sirtu Padat */}
      <mesh position={[0, -ROOM_WORLD.SLAB_H - ROOM_WORLD.GRAVEL_H / 2, 0]} receiveShadow>
        <boxGeometry args={[W, ROOM_WORLD.GRAVEL_H, D]} />
        <meshStandardMaterial color={V45_COLORS.gravel} roughness={0.94} />
      </mesh>

      {/* Lapisan Cor Beton / Screed Lantai */}
      <mesh position={[0, -ROOM_WORLD.SLAB_H / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[W, ROOM_WORLD.SLAB_H, D]} />
        <meshStandardMaterial map={concreteTex} roughness={0.86} />
      </mesh>

      {/* Ujung besi tulangan cutaway di sisi depan slab */}
      {[-2.85, -1.71, -0.57, 0.57, 1.71, 2.85].map((rx, idx) => (
        <mesh key={`rebar-${idx}`} position={[rx, -0.36, D / 2 + 0.04]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.038, 0.038, 0.14, 10]} />
          <meshStandardMaterial color="#475569" metalness={0.65} roughness={0.35} />
        </mesh>
      ))}

      {/* Dinding Belakang */}
      <mesh position={[0, wallH / 2, -D / 2 + wallT / 2]} castShadow receiveShadow>
        <boxGeometry args={[W, wallH, wallT]} />
        <meshStandardMaterial map={wallTex} roughness={0.84} />
      </mesh>

      {/* Dinding Sisi Kiri */}
      <mesh position={[-W / 2 + wallT / 2, wallH / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[wallT, wallH, D]} />
        <meshStandardMaterial map={wallTex} roughness={0.84} />
      </mesh>

      {/* Dinding Sisi Kanan */}
      <mesh position={[W / 2 - wallT / 2, wallH / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[wallT, wallH, D]} />
        <meshStandardMaterial map={wallTex} roughness={0.84} />
      </mesh>

      {/* Plint dasar dinding */}
      <mesh position={[0, 0.08, -D / 2 + wallT + 0.02]}>
        <boxGeometry args={[W - wallT * 2, 0.16, 0.04]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.45} />
      </mesh>

      {/* Rangka perimeter besi hollow plafon (wall angle) */}
      {showCeilingPerimeter && (
        <group position={[0, ROOM_WORLD.CEILING_Y - 0.14, 0]}>
          <mesh position={[0, 0, -D / 2 + wallT + 0.06]} castShadow>
            <boxGeometry args={[W - wallT * 2, 0.08, 0.08]} />
            <meshStandardMaterial map={steelTex} metalness={0.55} roughness={0.35} />
          </mesh>
          <mesh position={[-W / 2 + wallT + 0.06, 0, 0]} castShadow>
            <boxGeometry args={[0.08, 0.08, D - wallT]} />
            <meshStandardMaterial map={steelTex} metalness={0.55} roughness={0.35} />
          </mesh>
          <mesh position={[W / 2 - wallT - 0.06, 0, 0]} castShadow>
            <boxGeometry args={[0.08, 0.08, D - wallT]} />
            <meshStandardMaterial map={steelTex} metalness={0.55} roughness={0.35} />
          </mesh>
        </group>
      )}

      {/* Kusen kayu di dinding belakang kiri */}
      {showDoorFrame && (
        <group position={[-2.1, 0, -D / 2 + wallT + 0.02]}>
          <mesh position={[-0.65, 1.02, 0]} castShadow>
            <boxGeometry args={[0.12, 2.04, 0.16]} />
            <meshStandardMaterial map={woodTex} roughness={0.62} />
          </mesh>
          <mesh position={[0.65, 1.02, 0]} castShadow>
            <boxGeometry args={[0.12, 2.04, 0.16]} />
            <meshStandardMaterial map={woodTex} roughness={0.62} />
          </mesh>
          <mesh position={[0, 1.98, 0]} castShadow>
            <boxGeometry args={[1.42, 0.12, 0.16]} />
            <meshStandardMaterial map={woodTex} roughness={0.62} />
          </mesh>
        </group>
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Main World Diorama: Scenes 1, 3, 4, 5, 6, 7A                       */
/* ------------------------------------------------------------------ */

export const World45: React.FC<{ frame: number }> = ({ frame }) => {
  const tileTex0 = getCeramicTileTexture(0);
  const tileTex1 = getCeramicTileTexture(1);
  const steelTex = getHollowSteelTexture();

  const inS1 = frame < V45_SCENES.S1_HOOK.end;
  const inS3 = frame >= V45_SCENES.S3_PENDULUM.start && frame < V45_SCENES.S3_PENDULUM.end;
  const inS4 = frame >= V45_SCENES.S4_LASER360.start && frame < V45_SCENES.S4_LASER360.end;
  const inS5 = frame >= V45_SCENES.S5_SIKU90.start && frame < V45_SCENES.S5_SIKU90.end;
  const inS6 = frame >= V45_SCENES.S6_ALARM.start && frame < V45_SCENES.S6_ALARM.end;
  const inS7 = frame >= V45_SCENES.S7_RESULT.start && frame < V45_CUES.CTA_START;

  const laserPulse = 0.85 + Math.sin(frame * 0.22) * 0.15;

  /* --- Scene 1: Hook — Unit laser menyapu 360° serentak ke seluruh ruangan --- */
  const s1UnitPop = inS1 ? spr(frame, 8, 13, 170) : 1;
  const s1LaserSweep = inS1 ? ease(frame, 24, 155) : 1;

  /* --- Scene 3: Langkah 1 — Pendulum X-ray self-leveling ±3° --- */
  const s3Local = frame - V45_SCENES.S3_PENDULUM.start;
  // Bodi alat dimiringkan secara halus ±2.8° untuk menunjukkan pendulum tetap tegak lurus
  const s3TiltDeg = inS3
    ? s3Local < 85
      ? ease(frame, V45_SCENES.S3_PENDULUM.start + 10, V45_SCENES.S3_PENDULUM.start + 70, 0, 2.8)
      : ease(frame, V45_SCENES.S3_PENDULUM.start + 85, V45_SCENES.S3_PENDULUM.start + 150, 2.8, -2.5)
    : 0;
  const s3HousingTilt = THREE.MathUtils.degToRad(s3TiltDeg);
  // Pendulum berayun teredam (damped oscillation) lalu berhenti stabil pada garis gravitasi
  const s3PendulumOsc = inS3
    ? Math.sin(s3Local * 0.24) * Math.exp(-Math.max(0, s3Local - 20) * 0.025) * THREE.MathUtils.degToRad(4.2)
    : 0;
  const s3LaserAfterLock = inS3 ? ease(frame, V45_SCENES.S3_PENDULUM.start + 145, V45_SCENES.S3_PENDULUM.start + 200) : 0;

  /* --- Scene 4: Langkah 2 — 12-16 garis laser hijau menyapu penuh 360° --- */
  const s4LaserGrow = inS4 ? ease(frame, V45_SCENES.S4_LASER360.start + 10, V45_SCENES.S4_LASER360.start + 120, 0.25, 1) : 1;

  /* --- Scene 5: Langkah 3 — Silang siku 90° + rangka plafon & keramik masuk mengunci --- */
  const s5Start = V45_SCENES.S5_SIKU90.start;
  const s5CrossProgress = inS5 ? ease(frame, s5Start + 10, s5Start + 80) : 1;

  /* --- Scene 6: Langkah 4 — Tersenggol miring >3° -> Alarm bunyi & laser berkedip --- */
  const s6TiltActive =
    inS6 && frame >= V45_CUES.S6_TILT_START && frame < V45_CUES.S6_RECOVER_START + 35;
  const s6TiltDeg = inS6
    ? frame < V45_CUES.S6_TILT_START
      ? 0
      : frame < V45_CUES.S6_TILT_START + 25
      ? ease(frame, V45_CUES.S6_TILT_START, V45_CUES.S6_TILT_START + 25, 0, 6.2)
      : frame < V45_CUES.S6_RECOVER_START
      ? 6.2 + Math.sin((frame - V45_CUES.S6_TILT_START) * 0.25) * 0.25
      : ease(frame, V45_CUES.S6_RECOVER_START, V45_CUES.S6_RECOVER_START + 35, 6.2, 0)
    : 0;
  const s6AlarmOn = inS6 && s6TiltDeg > 3.1;
  const s6BlinkVisible = !s6AlarmOn || Math.sin(frame * 0.95) > -0.1;
  const s6AlarmPulse = (frame * 0.045) % 1;

  /* --- Scene 7A: Hasil — Seluruh ruangan selesai rapi & kilap cahaya --- */
  const s7GlossX = inS7 ? ease(frame, V45_SCENES.S7_RESULT.start + 15, V45_CUES.CTA_START - 20, -3.4, 3.4) : 0;

  // Grid keramik lantai 6 x 4
  const floorCols = 6;
  const floorRows = 4;
  const tileW = 1.08;
  const tileD = 1.18;
  const gap = 0.04;
  const floorStartX = -2.8;
  const floorStartZ = -1.94;

  const hollowCrossX = [-2.2, -0.75, 0.75, 2.2];

  return (
    <group>
      {/* Base cutaway ruangan rumah */}
      <RoomCutawayBase showCeilingPerimeter={!inS3} showDoorFrame={!inS3} />

      {/* ============================================================ */}
      {/* SCENE 1: Hook — Unit laser menyala & jaring 360° serentak     */}
      {/* ============================================================ */}
      {inS1 && (
        <group>
          {/* Ubin keramik awal di sisi kiri-tengah + rangka plafon */}
          {hollowCrossX.map((hx, idx) => (
            <mesh key={`s1-hollow-${idx}`} position={[hx, ROOM_WORLD.CEILING_Y - 0.14, 0]} castShadow>
              <boxGeometry args={[0.075, 0.075, ROOM_WORLD.DEPTH - 0.4]} />
              <meshStandardMaterial map={steelTex} metalness={0.55} roughness={0.35} />
            </mesh>
          ))}

          {/* Keramik lantai awal bagian belakang */}
          {Array.from({ length: floorCols }).map((_, c) => (
            <mesh
              key={`s1-tile-${c}`}
              position={[floorStartX + c * (tileW + gap), 0.04, floorStartZ]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[tileW, 0.08, tileD]} />
              <meshStandardMaterial map={c % 2 === 0 ? tileTex0 : tileTex1} roughness={0.22} />
            </mesh>
          ))}

          {/* Unit Waterpass Laser 360° di tengah ruangan */}
          <group position={[0, (1 - s1UnitPop) * 0.6, 0.1]} scale={1.15 * s1UnitPop}>
            <LaserLevel3D laserOn showTripod />
          </group>

          <LaserGrid360 progress={s1LaserSweep} pulse={laserPulse} />
          <LaserParticles frame={frame} active={s1LaserSweep > 0.35} />
        </group>
      )}

      {/* ============================================================ */}
      {/* SCENE 3: Langkah 1 — Close-up X-Ray Pendulum Gravitasi ±3°   */}
      {/* ============================================================ */}
      {inS3 && (
        <group>
          {/* Unit Waterpass Laser 360° mode X-Ray di tengah */}
          <group position={[0, 0.0, 0.0]} scale={2.05}>
            <LaserLevel3D
              xrayMode
              housingTiltZ={s3HousingTilt}
              pendulumAngleZ={s3PendulumOsc}
              laserOn={s3LaserAfterLock > 0.05}
              showTripod
            />
          </group>

          {/* Sinar laser keluar rata sempurna dari modul pendulum yang telah stabil */}
          {s3LaserAfterLock > 0.05 && (
            <>
              <LaserBeam
                from={[0, 1.48, 0]}
                to={[-3.45, 1.48, 0]}
                progress={s3LaserAfterLock}
                radius={0.025}
              />
              <LaserBeam
                from={[0, 1.48, 0]}
                to={[3.45, 1.48, 0]}
                progress={s3LaserAfterLock}
                radius={0.025}
              />
            </>
          )}
        </group>
      )}

      {/* ============================================================ */}
      {/* SCENE 4: Langkah 2 — Dioda Laser Hijau 12–16 Line 360°       */}
      {/* ============================================================ */}
      {inS4 && (
        <group>
          {/* Rangka plafon hollow terpasang untuk menunjukkan laser menyapu plafon */}
          {hollowCrossX.map((hx, idx) => (
            <mesh key={`s4-hollow-${idx}`} position={[hx, ROOM_WORLD.CEILING_Y - 0.14, 0]} castShadow>
              <boxGeometry args={[0.075, 0.075, ROOM_WORLD.DEPTH - 0.4]} />
              <meshStandardMaterial map={steelTex} metalness={0.55} roughness={0.35} />
            </mesh>
          ))}

          <group position={[0, 0, 0.05]} scale={1.18}>
            <LaserLevel3D laserOn showTripod />
          </group>

          <LaserGrid360 progress={s4LaserGrow} dense16Line pulse={laserPulse} />
          <LaserParticles frame={frame} active />
        </group>
      )}

      {/* ============================================================ */}
      {/* SCENE 5: Langkah 3 — Silang Siku 90° Plafon & Keramik        */}
      {/* ============================================================ */}
      {inS5 && (
        <group>
          {/* Unit Laser di tengah ruangan */}
          <group position={[0, 0, 0.1]} scale={1.12}>
            <LaserLevel3D laserOn showTripod />
          </group>

          {/* Garis silang laser horizontal & vertikal membentuk sudut siku 90° tajam di sudut kanan-belakang */}
          <LaserBeam
            from={[-3.45, 1.25, -2.58]}
            to={[3.48, 1.25, -2.58]}
            progress={s5CrossProgress}
            radius={0.026}
          />
          <LaserBeam
            from={[3.48, 1.25, -2.58]}
            to={[3.48, 1.25, 2.75]}
            progress={s5CrossProgress}
            radius={0.026}
          />
          <LaserBeam
            from={[2.1, 0.04, -2.58]}
            to={[2.1, ROOM_WORLD.CEILING_Y - 0.04, -2.58]}
            progress={s5CrossProgress}
            radius={0.026}
          />
          <LaserBeam
            from={[3.48, 0.04, -1.2]}
            to={[3.48, ROOM_WORLD.CEILING_Y - 0.04, -1.2]}
            progress={s5CrossProgress}
            radius={0.026}
          />
          <LaserBeam
            from={[-3.45, ROOM_WORLD.CEILING_Y - 0.16, -2.58]}
            to={[3.48, ROOM_WORLD.CEILING_Y - 0.16, -2.58]}
            progress={s5CrossProgress}
            radius={0.022}
          />
          <LaserBeam
            from={[3.48, ROOM_WORLD.CEILING_Y - 0.16, -2.58]}
            to={[3.48, ROOM_WORLD.CEILING_Y - 0.16, 2.75]}
            progress={s5CrossProgress}
            radius={0.022}
          />

          {/* Rangka plafon hollow turun mengunci sejajar garis laser atas (staggered spring) */}
          {hollowCrossX.map((hx, idx) => {
            const pHollow = spr(frame, s5Start + 25 + idx * 14, 13, 175);
            if (pHollow <= 0.02) return null;
            return (
              <mesh
                key={`s5-hollow-${idx}`}
                position={[hx, ROOM_WORLD.CEILING_Y - 0.14 + (1 - pHollow) * 0.7, 0]}
                castShadow
              >
                <boxGeometry args={[0.075, 0.075, ROOM_WORLD.DEPTH - 0.4]} />
                <meshStandardMaterial map={steelTex} metalness={0.55} roughness={0.35} />
              </mesh>
            );
          })}

          {/* Ubin keramik dinding & lantai kanan-belakang masuk mengunci rapi di garis silang 90° */}
          {[0, 1, 2].map((col) =>
            [0, 1].map((row) => {
              const idx = row * 3 + col;
              const pTile = spr(frame, s5Start + 48 + idx * 10, 14, 180);
              if (pTile <= 0.02) return null;
              return (
                <mesh
                  key={`s5-walltile-${col}-${row}`}
                  position={[
                    0.85 + col * 0.92,
                    0.62 + row * 0.72 + (1 - pTile) * 0.35,
                    -2.57,
                  ]}
                  castShadow
                  receiveShadow
                >
                  <boxGeometry args={[0.88, 0.68, 0.06]} />
                  <meshStandardMaterial map={idx % 2 === 0 ? tileTex0 : tileTex1} roughness={0.2} />
                </mesh>
              );
            }),
          )}

          {/* Keramik lantai kanan mengunci */}
          {[3, 4, 5].map((c) =>
            [0, 1, 2].map((r) => {
              const idx = r * 3 + (c - 3);
              const pFloor = spr(frame, s5Start + 60 + idx * 8, 13, 180);
              if (pFloor <= 0.02) return null;
              return (
                <mesh
                  key={`s5-floortile-${c}-${r}`}
                  position={[floorStartX + c * (tileW + gap), 0.04 + (1 - pFloor) * 0.45, floorStartZ + r * (tileD + gap)]}
                  castShadow
                  receiveShadow
                >
                  <boxGeometry args={[tileW, 0.08, tileD]} />
                  <meshStandardMaterial map={idx % 2 === 0 ? tileTex0 : tileTex1} roughness={0.18} />
                </mesh>
              );
            }),
          )}
        </group>
      )}

      {/* ============================================================ */}
      {/* SCENE 6: Langkah 4 — Miring >3° -> Alarm Bunyi & Berkedip    */}
      {/* ============================================================ */}
      {inS6 && (
        <group>
          <group position={[0, 0, 0.1]} scale={1.48}>
            <LaserLevel3D
              housingTiltZ={THREE.MathUtils.degToRad(s6TiltDeg)}
              laserOn={s6BlinkVisible}
              alarmActive={s6AlarmOn}
              alarmPulse={s6AlarmPulse}
              showTripod
            />
          </group>

          {/* Jaring laser 360° ikut miring & berkedip saat >3°, lalu stabil saat diratakan lagi */}
          <group rotation={[0, 0, s6TiltActive ? THREE.MathUtils.degToRad(s6TiltDeg) : 0]}>
            <LaserGrid360
              progress={1}
              visible={s6BlinkVisible}
              pulse={s6AlarmOn ? 0.65 : laserPulse}
            />
          </group>
        </group>
      )}

      {/* ============================================================ */}
      {/* SCENE 7A: Hasil — Plafon, Kusen & Keramik Terpasang Sempurna */}
      {/* ============================================================ */}
      {inS7 && (
        <group>
          {/* Rangka plafon hollow lengkap + sebagian panel plafon terpasang rapi */}
          {hollowCrossX.map((hx, idx) => (
            <mesh key={`s7-hollow-${idx}`} position={[hx, ROOM_WORLD.CEILING_Y - 0.14, 0]} castShadow>
              <boxGeometry args={[0.075, 0.075, ROOM_WORLD.DEPTH - 0.4]} />
              <meshStandardMaterial map={steelTex} metalness={0.55} roughness={0.35} />
            </mesh>
          ))}
          {[-1.5, 0, 1.5].map((hz, idx) => (
            <mesh key={`s7-hollow-z-${idx}`} position={[0, ROOM_WORLD.CEILING_Y - 0.14, hz]} castShadow>
              <boxGeometry args={[ROOM_WORLD.WIDTH - 0.6, 0.07, 0.07]} />
              <meshStandardMaterial map={steelTex} metalness={0.55} roughness={0.35} />
            </mesh>
          ))}
          {/* Cutaway lembaran papan gipsum plafon di separuh belakang */}
          <mesh position={[0, ROOM_WORLD.CEILING_Y - 0.06, -1.35]} castShadow receiveShadow>
            <boxGeometry args={[ROOM_WORLD.WIDTH - 0.56, 0.06, 2.55]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.75} />
          </mesh>

          {/* Keramik dinding kanan & belakang sisi kanan lurus presisi */}
          {[0, 1, 2, 3].map((col) =>
            [0, 1].map((row) => (
              <mesh
                key={`s7-walltile-${col}-${row}`}
                position={[0.3 + col * 0.92, 0.62 + row * 0.72, -2.57]}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[0.88, 0.68, 0.06]} />
                <meshStandardMaterial map={(col + row) % 2 === 0 ? tileTex0 : tileTex1} roughness={0.18} />
              </mesh>
            )),
          )}

          {/* Keramik lantai penuh mengkilap */}
          {Array.from({ length: floorRows }).map((_, r) =>
            Array.from({ length: floorCols }).map((__, c) => {
              const idx = r * floorCols + c;
              return (
                <mesh
                  key={`s7-tile-${r}-${c}`}
                  position={[floorStartX + c * (tileW + gap), 0.04, floorStartZ + r * (tileD + gap)]}
                  castShadow
                  receiveShadow
                >
                  <boxGeometry args={[tileW, 0.08, tileD]} />
                  <meshStandardMaterial map={idx % 2 === 0 ? tileTex0 : tileTex1} roughness={0.15} metalness={0.07} />
                </mesh>
              );
            }),
          )}

          {/* Pita kilap cahaya menyapu permukaan lantai */}
          <mesh position={[s7GlossX, 0.086, 0]} rotation={[-Math.PI / 2, 0, 0.2]}>
            <planeGeometry args={[1.1, 5.2]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={0.28} />
          </mesh>

          {/* Unit laser & garis panduan hijau presisi */}
          <group position={[0, 0.08, 0.1]} scale={1.1}>
            <LaserLevel3D laserOn showTripod />
          </group>
          <LaserGrid360 progress={1} pulse={laserPulse} />
        </group>
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* CTA Affiliate Turntable 3D: Waterpass Laser 4D 360° + Tripod Mini  */
/* ------------------------------------------------------------------ */

export const ProductTurntable45: React.FC<{ frame: number }> = ({ frame }) => {
  const spin = frame * 0.025;
  return (
    <group>
      {/* Cincin pedestal glow neon hijau & amber */}
      <mesh position={[0, 1.92, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.25, 0.036, 10, 64]} />
        <meshStandardMaterial
          color={V45_COLORS.laser}
          emissive={V45_COLORS.laser}
          emissiveIntensity={0.95}
          roughness={0.25}
        />
      </mesh>
      <mesh position={[0, 1.88, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.65, 0.024, 8, 64]} />
        <meshStandardMaterial
          color={V45_COLORS.amber}
          emissive={V45_COLORS.amber}
          emissiveIntensity={0.7}
          roughness={0.35}
          transparent
          opacity={0.65}
        />
      </mesh>

      {/* Turntable Waterpass Laser 4D 360° + Tripod Mini berputar elegan di atas-tengah */}
      <group position={[0, 2.02, 0]} rotation={[0.12, spin, 0]} scale={2.35}>
        <LaserLevel3D laserOn showTripod />
      </group>
    </group>
  );
};
