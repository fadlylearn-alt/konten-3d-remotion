import React, { useMemo } from 'react';
import { Easing, interpolate } from 'remotion';
import {
  getCreamWallTexture,
  getDampMoldTexture,
  getPlasterTexture,
  getRedBrickTexture,
  getStudioFloorTexture,
  getTileFloorTexture,
  getTrasramTexture,
  getWaterproofingTexture,
  getWetSoilTexture,
  V54_COLORS,
} from './textures';
import { V54_CUES, V54_SCENES } from './timeline';

const ease = (f: number, a: number, b: number, outA = 0, outB = 1) =>
  interpolate(f, [a, b], [outA, outB], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

const easeOut = (f: number, a: number, b: number, outA = 0, outB = 1) =>
  interpolate(f, [a, b], [outA, outB], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

const easeBack = (f: number, a: number, b: number, outA = 0, outB = 1) =>
  interpolate(f, [a, b], [outA, outB], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.back(1.35)),
  });

function seededRand(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Lantai studio terang bersih di y = 0. Semua diorama dimulai dari y >= 0.03 agar bebas Z-fighting. */
export const StudioFloor: React.FC<{ size?: number }> = ({ size = 66 }) => {
  const floorTex = getStudioFloorTexture();
  return (
    <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[size, size]} />
      <meshStandardMaterial map={floorTex} color="#FFFFFF" roughness={0.92} metalness={0.02} />
    </mesh>
  );
};

/* Helper: Panah 3D sederhana (batang + kerucut) */
const Arrow3D: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  color: string;
  length?: number;
  thickness?: number;
  opacity?: number;
}> = ({ position, rotation = [0, 0, 0], color, length = 0.6, thickness = 0.045, opacity = 1 }) => {
  const shaftLen = length * 0.65;
  const headLen = length * 0.35;
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, shaftLen * 0.5, 0]}>
        <cylinderGeometry args={[thickness, thickness, shaftLen, 10]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.28}
          transparent={opacity < 1}
          opacity={opacity}
          roughness={0.35}
        />
      </mesh>
      <mesh position={[0, shaftLen + headLen * 0.5, 0]}>
        <coneGeometry args={[thickness * 2.5, headLen, 12]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.35}
          transparent={opacity < 1}
          opacity={opacity}
          roughness={0.3}
        />
      </mesh>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 1: HOOK — Dinding Rapi -> Lembap Gelap -> Jamur -> Cat Rontok */
/* ------------------------------------------------------------------ */
export const S1HookWall3D: React.FC<{ frame: number }> = ({ frame }) => {
  const wallTex = getCreamWallTexture();
  const dampTex = getDampMoldTexture();
  const tileTex = getTileFloorTexture();

  const dampProgress = ease(frame, V54_CUES.S1_DAMP_START, V54_CUES.S1_DAMP_END, 0, 1);
  const moldProgress = ease(frame, V54_CUES.S1_MOLD_START, V54_CUES.S1_MOLD_END, 0, 1);
  const peelProgress = easeOut(frame, V54_CUES.S1_PEEL_START, V54_CUES.S1_PEEL_START + 42, 0, 1);

  const moldSpots = useMemo(() => {
    const r = seededRand(5411);
    return Array.from({ length: 24 }, (_, i) => ({
      id: i,
      x: -2.0 + r() * 4.0,
      y: 0.72 + r() * 1.12,
      s: 0.08 + r() * 0.16,
      delay: r() * 0.55,
      color: r() > 0.35 ? V54_COLORS.moldGreen : V54_COLORS.moldDark,
    }));
  }, []);

  const flakes = useMemo(() => {
    const r = seededRand(5412);
    return Array.from({ length: 18 }, (_, i) => ({
      id: i,
      x: -1.75 + r() * 3.5,
      y: 0.78 + r() * 0.92,
      w: 0.22 + r() * 0.28,
      h: 0.16 + r() * 0.24,
      delay: r() * 0.38,
      fallDist: 0.36 + r() * 0.65,
      pushZ: 0.32 + r() * 0.55,
      rotX: 0.8 + r() * 2.1,
      rotY: (r() - 0.5) * 1.6,
      rotZ: (r() - 0.5) * 2.2,
    }));
  }, []);

  const blisters = useMemo(() => {
    const r = seededRand(5413);
    return Array.from({ length: 10 }, (_, i) => ({
      id: i,
      x: -1.65 + (i / 9) * 3.3 + (r() - 0.5) * 0.18,
      y: 0.84 + r() * 0.68,
      rad: 0.11 + r() * 0.11,
      delay: r() * 0.3,
    }));
  }, []);

  // Plinth duduk bersih di y = 0.03 (span 0.03 .. 0.39)
  // Lantai keramik span 0.39 .. 0.48
  // Dinding mulai dari y = 0.48 .. 4.08
  const dampH = Math.max(0.01, dampProgress * 1.52);

  return (
    <group>
      <StudioFloor />

      {/* Plinth dasar modern */}
      <mesh position={[0, 0.21, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.8, 0.36, 3.6]} />
        <meshStandardMaterial color="#DCE3EC" roughness={0.78} />
      </mesh>

      {/* Lantai keramik interior */}
      <mesh position={[0, 0.435, 0.02]} receiveShadow>
        <boxGeometry args={[5.3, 0.09, 3.1]} />
        <meshStandardMaterial map={tileTex} color="#FFFFFF" roughness={0.28} metalness={0.05} />
      </mesh>

      {/* Dinding utama cat krem rapi */}
      <mesh position={[0, 2.28, -0.78]} castShadow receiveShadow>
        <boxGeometry args={[5.2, 3.6, 0.34]} />
        <meshStandardMaterial map={wallTex} color="#FAF6EF" roughness={0.86} />
      </mesh>

      {/* Dinding samping kiri untuk efek sudut ruangan minimalis */}
      <mesh position={[-2.43, 2.28, 0.32]} castShadow receiveShadow>
        <boxGeometry args={[0.34, 3.6, 2.5]} />
        <meshStandardMaterial map={wallTex} color="#F2ECE0" roughness={0.88} />
      </mesh>

      {/* Bingkai foto minimalis di atas agar skala rumah terbaca natural */}
      <group position={[0.15, 3.12, -0.57]}>
        <mesh castShadow>
          <boxGeometry args={[1.38, 0.92, 0.06]} />
          <meshStandardMaterial color="#334155" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0, 0.036]}>
          <planeGeometry args={[1.2, 0.74]} />
          <meshStandardMaterial color="#E0F2FE" roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.06, 0.042]}>
          <boxGeometry args={[0.72, 0.34, 0.01]} />
          <meshStandardMaterial color="#7DD3FC" roughness={0.8} />
        </mesh>
      </group>

      {/* Plin lantai / skirting kayu */}
      <mesh position={[0, 0.56, -0.575]} castShadow receiveShadow>
        <boxGeometry args={[5.12, 0.16, 0.07]} />
        <meshStandardMaterial color={V54_COLORS.woodSkirt} roughness={0.62} />
      </mesh>
      <mesh position={[-2.23, 0.56, 0.42]} castShadow receiveShadow>
        <boxGeometry args={[0.07, 0.16, 2.02]} />
        <meshStandardMaterial color={V54_COLORS.woodSkirt} roughness={0.62} />
      </mesh>

      {/* Lapisan Lembap Gelap Naik dari Bawah (offset Z +0.045 bebas Z-fighting) */}
      {dampProgress > 0.01 && (
        <mesh position={[0, 0.64 + dampH * 0.5, -0.565]}>
          <boxGeometry args={[5.02, dampH, 0.025]} />
          <meshStandardMaterial
            map={dampTex}
            transparent
            opacity={Math.min(0.92, 0.35 + dampProgress * 0.62)}
            roughness={0.95}
          />
        </mesh>
      )}

      {/* Bercak Jamur 3D Timbul di Permukaan Bawah */}
      {moldProgress > 0.01 &&
        moldSpots.map((sp) => {
          const t = Math.max(0, Math.min(1, (moldProgress - sp.delay) / 0.45));
          if (t <= 0.01) return null;
          return (
            <mesh
              key={sp.id}
              position={[sp.x, sp.y, -0.53]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[t, 1, t]}
            >
              <cylinderGeometry args={[sp.s, sp.s * 1.1, 0.022, 10]} />
              <meshStandardMaterial color={sp.color} roughness={1.0} />
            </mesh>
          );
        })}

      {/* Gelembung Cat Menggelembung (Blisters) */}
      {peelProgress > 0.01 &&
        blisters.map((b) => {
          const t = Math.max(0, Math.min(1, (peelProgress - b.delay) / 0.5));
          if (t <= 0.01) return null;
          return (
            <mesh
              key={b.id}
              position={[b.x, b.y, -0.545 + t * 0.04]}
              scale={[1, 1, 0.2 + t * 0.75]}
              castShadow
            >
              <sphereGeometry args={[b.rad, 12, 10]} />
              <meshStandardMaterial color="#EFE8DA" roughness={0.78} />
            </mesh>
          );
        })}

      {/* Serpihan Cat Mengelupas & Rontok ke Lantai */}
      {peelProgress > 0.05 &&
        flakes.map((fl) => {
          const t = Math.max(0, Math.min(1, (peelProgress - fl.delay) / 0.58));
          if (t <= 0.01) return null;
          const drop = t * t * fl.fallDist;
          const cy = Math.max(0.51, fl.y - drop);
          const cz = -0.51 + t * fl.pushZ;
          return (
            <mesh
              key={fl.id}
              position={[fl.x, cy, cz]}
              rotation={[fl.rotX * t, fl.rotY * t, fl.rotZ * t]}
              castShadow
            >
              <boxGeometry args={[fl.w, fl.h, 0.025]} />
              <meshStandardMaterial color={t > 0.65 ? '#E5DEC9' : '#F4EEE2'} roughness={0.75} />
            </mesh>
          );
        })}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 2: X-RAY KAPILARITAS — Pori Mikro, Air & Garam Naik, Blister */
/* ------------------------------------------------------------------ */
export const S2CapillaryXray3D: React.FC<{ frame: number }> = ({ frame }) => {
  const soilTex = getWetSoilTexture();
  const brickTex = getRedBrickTexture();
  const plasterTex = getPlasterTexture();
  const wallTex = getCreamWallTexture();

  const isSaltPhase = frame >= V54_CUES.S2_SALT_PHASE;
  const waterActive = ease(frame, V54_CUES.S2_WATER_RISE_START - 20, V54_CUES.S2_WATER_RISE_START + 30, 0, 1);
  const contactWarn = ease(frame, V54_CUES.S2_SOIL_WARN - 8, V54_CUES.S2_SOIL_WARN + 20, 0, 1);
  const saltGrow = ease(frame, V54_CUES.S2_SALT_PHASE, V54_CUES.S2_PRESSURE_ARROWS + 20, 0, 1);
  const arrowPush = ease(frame, V54_CUES.S2_PRESSURE_ARROWS, V54_CUES.S2_BLISTER_POP + 10, 0, 1);
  const popProgress = easeOut(frame, V54_CUES.S2_BLISTER_POP, V54_CUES.S2_BLISTER_POP + 42, 0, 1);

  // Partikel air biru + kristal garam putih naik vertikal di pori-pori
  const capillaryTubes = [-1.45, -0.78, -0.1, 0.56, 1.24];
  const waterDrops = useMemo(() => {
    const r = seededRand(5421);
    return Array.from({ length: 30 }, (_, i) => ({
      id: i,
      tubeIdx: i % 5,
      phase: r(),
      speed: 0.012 + r() * 0.008,
      xJit: (r() - 0.5) * 0.09,
      size: 0.055 + r() * 0.032,
      isSalt: i % 3 === 0,
    }));
  }, []);

  // Kristal garam permukaan & serpihan rontok Phase 2B
  const surfaceSalts = useMemo(() => {
    const r = seededRand(5422);
    return Array.from({ length: 28 }, (_, i) => ({
      id: i,
      x: 0.72 + (r() - 0.5) * 0.14,
      y: 1.55 + r() * 1.45,
      z: -0.75 + r() * 1.5,
      s: 0.05 + r() * 0.055,
      delay: r() * 0.4,
    }));
  }, []);

  const popFlakes = useMemo(() => {
    const r = seededRand(5423);
    return Array.from({ length: 14 }, (_, i) => ({
      id: i,
      y: 1.65 + r() * 1.25,
      z: -0.68 + r() * 1.36,
      w: 0.24 + r() * 0.24,
      h: 0.2 + r() * 0.22,
      delay: r() * 0.35,
      pushX: 0.36 + r() * 0.52,
      fallY: 0.5 + r() * 0.7,
      rotZ: (r() - 0.5) * 2.5,
      rotY: (r() - 0.5) * 1.8,
    }));
  }, []);

  const pulseWarn = 0.55 + 0.45 * Math.sin(frame * 0.35);

  return (
    <group>
      <StudioFloor />

      {/* Plinth dasar tipis di y = 0.03 .. 0.23 */}
      <mesh position={[0, 0.13, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.8, 0.2, 3.0]} />
        <meshStandardMaterial color="#D6DFE9" roughness={0.78} />
      </mesh>

      {/* Lapisan Tanah Lembap & Air Tanah (y = 0.23 .. 1.05) */}
      <mesh position={[0, 0.64, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.2, 0.82, 2.35]} />
        <meshStandardMaterial map={soilTex} roughness={0.95} />
      </mesh>

      {/* Genangan Muka Air Tanah Biru di Dasar Cutaway */}
      <mesh position={[0, 0.36, 0.01]}>
        <boxGeometry args={[5.26, 0.22, 2.38]} />
        <meshStandardMaterial
          color={V54_COLORS.soilWater}
          transparent
          opacity={0.42}
          roughness={0.2}
          metalness={0.1}
        />
      </mesh>

      {/* Sloof / Batu Dasar Tanpa Penghalang Kedap Air (tipis, langsung kena tanah basah) */}
      <mesh position={[0, 1.09, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.08, 1.86]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.85} />
      </mesh>

      {/* Garis Peringatan Kontak Tanah - Tembok Tanpa Trasram */}
      {contactWarn > 0.01 && (
        <mesh position={[0, 1.135, 0.99]} scale={[contactWarn, 1, 1]}>
          <boxGeometry args={[2.4, 0.055, 0.06]} />
          <meshStandardMaterial
            color={V54_COLORS.danger}
            emissive={V54_COLORS.danger}
            emissiveIntensity={0.45 + pulseWarn * 0.55}
            roughness={0.3}
          />
        </mesh>
      )}

      {/* Inti Dinding Bata Merah Cutaway (y = 1.13 .. 3.93, tebal x = 0.92) */}
      <mesh position={[0, 2.53, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.92, 2.8, 1.82]} />
        <meshStandardMaterial map={brickTex} roughness={0.88} />
      </mesh>

      {/* Lapisan Plesteran di Sisi Kanan (+X) & Kiri (-X) */}
      <mesh position={[0.56, 2.53, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.2, 2.8, 1.82]} />
        <meshStandardMaterial map={plasterTex} roughness={0.84} />
      </mesh>
      <mesh position={[-0.56, 2.53, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.2, 2.8, 1.82]} />
        <meshStandardMaterial map={plasterTex} roughness={0.84} />
      </mesh>

      {/* Lapisan Cat Sisi Kiri (Utuh) */}
      <mesh position={[-0.695, 2.53, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.07, 2.8, 1.82]} />
        <meshStandardMaterial map={wallTex} color="#FAF6EE" roughness={0.78} />
      </mesh>

      {/* Lapisan Cat Sisi Kanan (Akan Menggelembung & Rontok pada Phase 2B) */}
      <mesh
        position={[0.715 + arrowPush * 0.06, 2.53, 0]}
        castShadow
        receiveShadow
        visible={popProgress < 0.88}
      >
        <boxGeometry args={[0.07, 2.8, 1.82]} />
        <meshStandardMaterial map={wallTex} color="#F7F2E8" roughness={0.78} />
      </mesh>

      {/* Pembuluh Pori-Pori Mikro Vertikal (terlihat di muka depan X-Ray cutaway z = +0.94) */}
      {capillaryTubes.map((tz, i) => (
        <mesh key={i} position={[(i - 2) * 0.17, 2.38, 0.945]}>
          <cylinderGeometry args={[0.036, 0.036, 2.5, 10]} />
          <meshStandardMaterial
            color="#E0F2FE"
            transparent
            opacity={0.44 + waterActive * 0.25}
            roughness={0.2}
          />
        </mesh>
      ))}

      {/* Animasi Partikel Air Biru & Garam Putih Merambat Naik Melawan Gravitasi */}
      {waterActive > 0.01 &&
        waterDrops.map((d) => {
          const cycle = (d.phase + frame * d.speed) % 1;
          const x = (d.tubeIdx - 2) * 0.17 + d.xJit;
          const y = 0.55 + cycle * 2.95;
          const z = 0.985;
          return (
            <mesh key={d.id} position={[x, y, z]} scale={[waterActive, waterActive, waterActive]}>
              {d.isSalt ? (
                <octahedronGeometry args={[d.size * 0.85, 0]} />
              ) : (
                <sphereGeometry args={[d.size, 10, 8]} />
              )}
              <meshStandardMaterial
                color={d.isSalt ? V54_COLORS.saltWhite : V54_COLORS.soilWater}
                emissive={d.isSalt ? '#E2E8F0' : '#0284C9'}
                emissiveIntensity={d.isSalt ? 0.35 : 0.48}
                roughness={0.22}
              />
            </mesh>
          );
        })}

      {/* Panah Aliran Air Naik (Sisi Depan Bawah -> Atas) */}
      {waterActive > 0.2 && (
        <group>
          <Arrow3D
            position={[-0.96, 1.3 + ((frame * 0.028) % 1.4), 0.72]}
            color={V54_COLORS.soilWater}
            length={0.72}
            thickness={0.055}
            opacity={waterActive}
          />
          <Arrow3D
            position={[0.96, 1.55 + ((frame * 0.028 + 0.7) % 1.4), 0.72]}
            color={V54_COLORS.soilWater}
            length={0.62}
            thickness={0.05}
            opacity={isSaltPhase ? 0.2 : waterActive}
          />
        </group>
      )}

      {/* Phase 2B: Kristal Garam Putih Menumpuk di Balik Lapisan Cat */}
      {saltGrow > 0.01 &&
        surfaceSalts.map((sc) => {
          const t = Math.max(0, Math.min(1, (saltGrow - sc.delay) / 0.55));
          if (t <= 0.01) return null;
          return (
            <mesh
              key={sc.id}
              position={[sc.x, sc.y, sc.z]}
              scale={[t, t, t]}
              rotation={[t * 0.8, t * 1.2, 0]}
            >
              <octahedronGeometry args={[sc.s, 0]} />
              <meshStandardMaterial
                color="#FFFFFF"
                emissive="#E2E8F0"
                emissiveIntensity={0.35}
                roughness={0.25}
              />
            </mesh>
          );
        })}

      {/* Phase 2B: Panah Tekanan Garam Merah Mendorong Cat Keluar (+X) */}
      {arrowPush > 0.02 &&
        [1.82, 2.35, 2.88].map((ay, idx) => (
          <Arrow3D
            key={idx}
            position={[0.62 + arrowPush * 0.14, ay, 0.99]}
            rotation={[0, 0, -Math.PI / 2]}
            color={V54_COLORS.danger}
            length={0.62}
            thickness={0.055}
            opacity={arrowPush}
          />
        ))}

      {/* Phase 2B: Gelembung Cat Mengembang & Serpihan Rontok ke Samping */}
      {arrowPush > 0.2 && popProgress < 0.7 && (
        <mesh position={[0.78 + arrowPush * 0.08, 2.32, 0.05]} scale={[0.35 + arrowPush * 0.45, 1, 1]}>
          <sphereGeometry args={[0.52, 16, 12]} />
          <meshStandardMaterial color="#EFE7D8" roughness={0.76} />
        </mesh>
      )}
      {popProgress > 0.05 &&
        popFlakes.map((pf) => {
          const t = Math.max(0, Math.min(1, (popProgress - pf.delay) / 0.58));
          if (t <= 0.01) return null;
          return (
            <mesh
              key={pf.id}
              position={[0.84 + t * pf.pushX, Math.max(1.08, pf.y - t * t * pf.fallY), pf.z]}
              rotation={[0.2 * t, pf.rotY * t, pf.rotZ * t]}
              castShadow
            >
              <boxGeometry args={[0.032, pf.h, pf.w]} />
              <meshStandardMaterial color="#F2ECE0" roughness={0.78} />
            </mesh>
          );
        })}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 3: SOLUSI TRASRAM 1:2 (30-50 cm) & WATERPROOFING RENOVASI    */
/* ------------------------------------------------------------------ */
export const S3SolutionTrasram3D: React.FC<{ frame: number }> = ({ frame }) => {
  const soilTex = getWetSoilTexture();
  const brickTex = getRedBrickTexture();
  const trasramTex = getTrasramTexture();
  const plasterTex = getPlasterTexture();
  const wpTex = getWaterproofingTexture();
  const wallTex = getCreamWallTexture();

  const isRenov = frame >= V54_CUES.S3_RENOV_START;
  const trasramIn = easeBack(frame, V54_CUES.S3_TRASRAM_IN, V54_CUES.S3_TRASRAM_IN + 28, 0, 1);
  const rulerIn = easeOut(frame, V54_CUES.S3_RULER_IN, V54_CUES.S3_RULER_IN + 24, 0, 1);

  // Animasi Renovasi Phase 3B
  const stripT = easeOut(frame, V54_CUES.S3_STRIP_START, V54_CUES.S3_STRIP_START + 36, 0, 1);
  const wpSweep = ease(frame, V54_CUES.S3_WP_SWEEP_START, V54_CUES.S3_ACIAN_START - 6, 0, 1);
  const acianSweep = ease(frame, V54_CUES.S3_ACIAN_START, V54_CUES.S3_ACIAN_START + 36, 0, 1);

  // Partikel air tanah yang memantul turun saat menabrak lapisan Trasram/Waterproofing
  const bounceDrops = useMemo(() => {
    const r = seededRand(5431);
    return Array.from({ length: 24 }, (_, i) => ({
      id: i,
      x: -1.6 + (i / 23) * 3.2 + (r() - 0.5) * 0.14,
      phase: r(),
      speed: 0.018 + r() * 0.008,
      size: 0.058 + r() * 0.025,
    }));
  }, []);

  return (
    <group>
      <StudioFloor />

      {/* Plinth dasar modern y = 0.03 .. 0.23 */}
      <mesh position={[0, 0.13, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.0, 0.2, 3.0]} />
        <meshStandardMaterial color="#D6DFE9" roughness={0.78} />
      </mesh>

      {/* Tanah Lembap di Bawah (y = 0.23 .. 1.05) */}
      <mesh position={[0, 0.64, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.4, 0.82, 2.4]} />
        <meshStandardMaterial map={soilTex} roughness={0.95} />
      </mesh>
      {/* Muka air tanah biru */}
      <mesh position={[0, 0.36, 0.01]}>
        <boxGeometry args={[5.46, 0.2, 2.44]} />
        <meshStandardMaterial color={V54_COLORS.soilWater} transparent opacity={0.44} roughness={0.2} />
      </mesh>

      {!isRenov ? (
        /* -------- PHASE 3A: BANGUN BARU — PASANGAN TRASRAM 1:2 (30-50 CM) -------- */
        <group>
          {/* Sloof beton bertulang */}
          <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.4, 0.2, 1.55]} />
            <meshStandardMaterial color="#64748B" roughness={0.8} />
          </mesh>

          {/* Lapisan Pasangan TRASRAM 1:2 Kedap Air (Tinggi 0.96 = representasi 30-50 cm) */}
          <group
            position={[0, 1.25 + 0.48 - (1 - trasramIn) * 0.9, 0]}
            scale={[1, Math.max(0.01, trasramIn), 1]}
          >
            <mesh castShadow receiveShadow>
              <boxGeometry args={[3.2, 0.96, 1.24]} />
              <meshStandardMaterial map={trasramTex} color="#CBD5E1" roughness={0.55} metalness={0.08} />
            </mesh>
            {/* Pita tegas kedap air biru-slate di tepi atas & bawah trasram */}
            <mesh position={[0, 0.495, 0.64]}>
              <boxGeometry args={[3.24, 0.048, 0.06]} />
              <meshStandardMaterial
                color={V54_COLORS.ok}
                emissive={V54_COLORS.ok}
                emissiveIntensity={0.42}
                roughness={0.3}
              />
            </mesh>
            <mesh position={[0, -0.495, 0.64]}>
              <boxGeometry args={[3.24, 0.052, 0.06]} />
              <meshStandardMaterial
                color={V54_COLORS.wpEdge}
                emissive={V54_COLORS.wpEdge}
                emissiveIntensity={0.5}
                roughness={0.3}
              />
            </mesh>
          </group>

          {/* Pasangan Bata Merah Atas — 100% KERING & BERSIH (y = 2.21 .. 3.91) */}
          <mesh position={[-0.78, 3.06, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.64, 1.7, 1.18]} />
            <meshStandardMaterial map={brickTex} roughness={0.86} />
          </mesh>
          {/* Cat Krem Bersih Kering Sebelah Kanan */}
          <mesh position={[0.84, 3.06, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.56, 1.7, 1.26]} />
            <meshStandardMaterial map={wallTex} color="#FCF9F2" roughness={0.78} />
          </mesh>
          {/* Garis nat halus di depan muka plester atas */}
          <mesh position={[0.84, 3.06, 0.655]}>
            <boxGeometry args={[1.48, 1.66, 0.03]} />
            <meshStandardMaterial map={wallTex} color="#FFFFFF" roughness={0.74} />
          </mesh>

          {/* Penggaris Dimensi 3D Setinggi Trasram (30-50 CM) */}
          {rulerIn > 0.01 && (
            <group position={[-2.08, 1.73, 0.72]} scale={[1, rulerIn, 1]}>
              <mesh>
                <boxGeometry args={[0.07, 0.96, 0.07]} />
                <meshStandardMaterial
                  color={V54_COLORS.yellow}
                  emissive={V54_COLORS.yellow}
                  emissiveIntensity={0.35}
                />
              </mesh>
              <mesh position={[0, 0.48, 0]}>
                <boxGeometry args={[0.42, 0.06, 0.08]} />
                <meshStandardMaterial
                  color={V54_COLORS.yellow}
                  emissive={V54_COLORS.yellow}
                  emissiveIntensity={0.35}
                />
              </mesh>
              <mesh position={[0, -0.48, 0]}>
                <boxGeometry args={[0.42, 0.06, 0.08]} />
                <meshStandardMaterial
                  color={V54_COLORS.yellow}
                  emissive={V54_COLORS.yellow}
                  emissiveIntensity={0.35}
                />
              </mesh>
            </group>
          )}

          {/* Partikel Air Tanah Memantul Turun di Bawah Trasram */}
          {bounceDrops.map((d) => {
            const c = (d.phase + frame * d.speed) % 1;
            // Naik dari 0.46 ke 1.05, lalu memantul turun kembali ke 0.46
            const tri = c < 0.5 ? c * 2 : (1 - c) * 2;
            const y = 0.48 + tri * 0.56;
            const z = 1.24 + (c >= 0.5 ? 0.14 : 0.0);
            return (
              <mesh key={d.id} position={[d.x, y, z]}>
                <sphereGeometry args={[d.size, 8, 8]} />
                <meshStandardMaterial
                  color={V54_COLORS.soilWater}
                  emissive="#0284C9"
                  emissiveIntensity={0.45}
                  roughness={0.22}
                />
              </mesh>
            );
          })}

          {/* Panah Pantulan Air Memantul ke Bawah */}
          <Arrow3D
            position={[-0.78, 0.88 - ((frame * 0.015) % 0.18), 1.32]}
            rotation={[0, 0, Math.PI]}
            color={V54_COLORS.soilWater}
            length={0.46}
            thickness={0.048}
          />
          <Arrow3D
            position={[0.78, 0.88 - ((frame * 0.015) % 0.18), 1.32]}
            rotation={[0, 0, Math.PI]}
            color={V54_COLORS.soilWater}
            length={0.46}
            thickness={0.048}
          />
        </group>
      ) : (
        /* -------- PHASE 3B: RENOVASI — KUPAS PLESTER -> WATERPROOFING SEMEN -> ACI ULANG -------- */
        <group>
          {/* Sloof dasar */}
          <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.4, 0.2, 1.55]} />
            <meshStandardMaterial color="#64748B" roughness={0.8} />
          </mesh>

          {/* Inti Bata Merah Bagian Bawah (Terbuka saat plester dikupas) */}
          <mesh position={[0, 1.88, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.2, 1.26, 1.12]} />
            <meshStandardMaterial map={brickTex} roughness={0.88} />
          </mesh>

          {/* Dinding Atas Sudah Bercat Krem Bersih */}
          <mesh position={[0, 3.22, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.2, 1.42, 1.24]} />
            <meshStandardMaterial map={wallTex} color="#FCF9F2" roughness={0.78} />
          </mesh>

          {/* Plesteran Lama Rusak yang Dikupas & Jatuh ke Bawah */}
          {[-1.08, 0, 1.08].map((px, i) => {
            const delay = i * 0.14;
            const t = Math.max(0, Math.min(1, (stripT - delay) / 0.6));
            if (t >= 0.99) return null;
            return (
              <mesh
                key={i}
                position={[px, 1.88 - t * t * 0.85, 0.61 + t * 0.78]}
                rotation={[t * 1.15, (i - 1) * t * 0.3, (i - 1) * t * 0.15]}
                castShadow
              >
                <boxGeometry args={[1.02, 1.24, 0.08]} />
                <meshStandardMaterial map={plasterTex} color="#8D8677" roughness={0.92} />
              </mesh>
            );
          })}

          {/* Lapisan WATERPROOFING BERBAHAN SEMEN (Biru-Abu menyapu naik dari bawah!) */}
          {wpSweep > 0.01 && (
            <group>
              <mesh position={[0, 1.25 + (wpSweep * 1.24) * 0.5, 0.595]}>
                <boxGeometry args={[3.24, Math.max(0.02, wpSweep * 1.24), 0.06]} />
                <meshStandardMaterial map={wpTex} color="#FFFFFF" roughness={0.48} metalness={0.12} />
              </mesh>
              {/* Garis kuas/sapuan tipis menyala */}
              {wpSweep < 0.98 && (
                <mesh position={[0, 1.25 + wpSweep * 1.24, 0.64]}>
                  <boxGeometry args={[3.32, 0.06, 0.04]} />
                  <meshStandardMaterial
                    color="#38BDF8"
                    emissive="#38BDF8"
                    emissiveIntensity={0.8}
                  />
                </mesh>
              )}
            </group>
          )}

          {/* Lapisan Acian Halus + Cat Krem Bersih Kembali di Atas Waterproofing */}
          {acianSweep > 0.01 && (
            <mesh position={[0, 1.25 + (acianSweep * 1.26) * 0.5, 0.645]}>
              <boxGeometry args={[3.24, Math.max(0.02, acianSweep * 1.26), 0.04]} />
              <meshStandardMaterial map={wallTex} color="#FAF7F0" roughness={0.72} />
            </mesh>
          )}
        </group>
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 4: CLOSING — Orbit Lembut Dinding Bersih + Cutaway Lapisan   */
/* ------------------------------------------------------------------ */
export const S4ClosingCleanWall3D: React.FC<{ frame: number }> = ({ frame }) => {
  const soilTex = getWetSoilTexture();
  const brickTex = getRedBrickTexture();
  const trasramTex = getTrasramTexture();
  const wpTex = getWaterproofingTexture();
  const wallTex = getCreamWallTexture();
  const tileTex = getTileFloorTexture();

  const waterDrops = useMemo(() => {
    const r = seededRand(5441);
    return Array.from({ length: 18 }, (_, i) => ({
      id: i,
      x: -1.55 + (i / 17) * 3.1,
      phase: r(),
      speed: 0.015 + r() * 0.008,
    }));
  }, []);

  return (
    <group>
      <StudioFloor />

      {/* Plinth dasar modern y = 0.03 .. 0.23 */}
      <mesh position={[0, 0.13, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.0, 0.2, 3.2]} />
        <meshStandardMaterial color="#DCE3EC" roughness={0.78} />
      </mesh>

      {/* Tanah Lembap Base */}
      <mesh position={[0, 0.58, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.4, 0.7, 2.5]} />
        <meshStandardMaterial map={soilTex} roughness={0.95} />
      </mesh>

      {/* Lantai Keramik Depan Bersih */}
      <mesh position={[0, 0.96, 0.85]} receiveShadow>
        <boxGeometry args={[5.2, 0.08, 0.88]} />
        <meshStandardMaterial map={tileTex} color="#FFFFFF" roughness={0.28} />
      </mesh>

      {/* Sloof Beton */}
      <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.8, 0.24, 1.38]} />
        <meshStandardMaterial color="#64748B" roughness={0.78} />
      </mesh>

      {/* Lapisan TRASRAM 1:2 (30-50 cm) */}
      <mesh position={[0, 1.62, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.72, 0.92, 1.18]} />
        <meshStandardMaterial map={trasramTex} color="#CBD5E1" roughness={0.55} />
      </mesh>

      {/* Strip Waterproofing Semen Biru-Abu Terlihat di Setengah Kiri Muka Cutaway */}
      <mesh position={[-0.93, 1.62, 0.625]} castShadow>
        <boxGeometry args={[1.82, 0.92, 0.07]} />
        <meshStandardMaterial map={wpTex} color="#FFFFFF" roughness={0.44} />
      </mesh>
      {/* Garis aksen hijau batas aman kering */}
      <mesh position={[0, 2.1, 0.64]}>
        <boxGeometry args={[3.76, 0.05, 0.06]} />
        <meshStandardMaterial color={V54_COLORS.ok} emissive={V54_COLORS.ok} emissiveIntensity={0.42} />
      </mesh>

      {/* Pasangan Bata Merah Kering di Atas (Kiri Cutaway) */}
      <mesh position={[-0.92, 2.98, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.8, 1.72, 1.1]} />
        <meshStandardMaterial map={brickTex} roughness={0.86} />
      </mesh>

      {/* Permukaan Dinding Cat Krem Mulus Kering 100% (Kanan Hero) */}
      <mesh position={[0.93, 2.98, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.82, 1.72, 1.24]} />
        <meshStandardMaterial map={wallTex} color="#FCF9F2" roughness={0.72} />
      </mesh>
      <mesh position={[0.93, 1.62, 0.625]} castShadow receiveShadow>
        <boxGeometry args={[1.82, 0.92, 0.07]} />
        <meshStandardMaterial map={wallTex} color="#FCF9F2" roughness={0.72} />
      </mesh>

      {/* Plin Kayu Bersih di Sisi Dinding Jadi */}
      <mesh position={[0.93, 1.07, 0.68]} castShadow>
        <boxGeometry args={[1.82, 0.16, 0.06]} />
        <meshStandardMaterial color={V54_COLORS.woodSkirt} roughness={0.6} />
      </mesh>

      {/* Partikel Air Tanah Tertahan & Memantul Lembut di Bawah */}
      {waterDrops.map((d) => {
        const c = (d.phase + frame * d.speed) % 1;
        const tri = c < 0.5 ? c * 2 : (1 - c) * 2;
        return (
          <mesh key={d.id} position={[d.x, 0.34 + tri * 0.52, 1.28]}>
            <sphereGeometry args={[0.052, 8, 8]} />
            <meshStandardMaterial
              color={V54_COLORS.soilWater}
              emissive="#0284C9"
              emissiveIntensity={0.4}
            />
          </mesh>
        );
      })}
    </group>
  );
};

export const V54_SCENE_BOUNDS = V54_SCENES;
