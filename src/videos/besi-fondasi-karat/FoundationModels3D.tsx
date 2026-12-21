import React, { useMemo } from 'react';
import { Easing, interpolate } from 'remotion';
import {
  getConcreteTexture,
  getDeckingConcreteTexture,
  getLeanConcreteTexture,
  getRebarTexture,
  getRustTexture,
  getSoilStrataTexture,
  getStudioFloorTexture,
  getWetSoilTexture,
  V51_COLORS,
} from './textures';
import { V51_CUES, V51_SCENES } from './timeline';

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

const easeBounce = (f: number, a: number, b: number, outA = 0, outB = 1) =>
  interpolate(f, [a, b], [outA, outB], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.back(1.6)),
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

export const StudioFloor: React.FC<{ y?: number; size?: number }> = ({ y = 0, size = 56 }) => {
  const floorTex = getStudioFloorTexture();
  return (
    <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[size, size]} />
      <meshStandardMaterial map={floorTex} color="#FFFFFF" roughness={0.9} metalness={0.02} />
    </mesh>
  );
};

/* ------------------------------------------------------------------ */
/* Helper: Blok Cutaway Galian Tanah Basah                            */
/* ------------------------------------------------------------------ */
const ExcavationPit3D: React.FC<{ width?: number; depth?: number; wallHeight?: number; wetGloss?: number }> = ({
  width = 5.4,
  depth = 4.6,
  wallHeight = 1.65,
  wetGloss = 0.25,
}) => {
  const wetSoilTex = getWetSoilTexture();
  const strataTex = getSoilStrataTexture();
  const puddles = useMemo(() => {
    const r = seededRand(5109);
    return Array.from({ length: 7 }).map(() => ({
      x: (r() - 0.5) * width * 0.68,
      z: (r() - 0.5) * depth * 0.68,
      rx: 0.45 + r() * 0.55,
      rz: 0.35 + r() * 0.48,
    }));
  }, [width, depth]);

  return (
    <group>
      {/* Plinth dasar studio terang */}
      <mesh position={[0, 0.14, 0]} receiveShadow castShadow>
        <boxGeometry args={[width + 1.0, 0.28, depth + 1.0]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.72} />
      </mesh>

      {/* Lapisan dasar tanah becek */}
      <mesh position={[0, 0.58, 0]} receiveShadow castShadow>
        <boxGeometry args={[width + 0.4, 0.6, depth + 0.4]} />
        <meshStandardMaterial map={strataTex} color="#FFFFFF" roughness={0.92} />
      </mesh>

      {/* Permukaan lumpur basah berkilau */}
      <mesh position={[0, 0.89, 0]} receiveShadow>
        <boxGeometry args={[width - 0.04, 0.05, depth - 0.04]} />
        <meshStandardMaterial map={wetSoilTex} color="#6B4A32" roughness={Math.max(0.18, 0.55 - wetGloss)} metalness={0.08} />
      </mesh>

      {/* Genangan air tanah becek mengilap */}
      {puddles.map((p, i) => (
        <mesh key={i} position={[p.x, 0.925, p.z]} rotation={[-Math.PI / 2, 0, 0]} scale={[p.rx, p.rz, 1]}>
          <circleGeometry args={[0.7, 20]} />
          <meshStandardMaterial
            color="#38BDF8"
            transparent
            opacity={0.34}
            roughness={0.06}
            metalness={0.28}
          />
        </mesh>
      ))}

      {/* Dinding belakang cutaway */}
      <mesh position={[0, 0.88 + wallHeight * 0.5, -(depth * 0.5 + 0.12)]} receiveShadow castShadow>
        <boxGeometry args={[width + 0.4, wallHeight, 0.28]} />
        <meshStandardMaterial map={strataTex} roughness={0.92} />
      </mesh>
      {/* Dinding kiri cutaway */}
      <mesh position={[-(width * 0.5 + 0.12), 0.88 + wallHeight * 0.5, 0]} receiveShadow castShadow>
        <boxGeometry args={[0.28, wallHeight, depth + 0.4]} />
        <meshStandardMaterial map={strataTex} roughness={0.92} />
      </mesh>
      {/* Tepian rumput/tanah kering atas dinding belakang & kiri */}
      <mesh position={[0, 0.88 + wallHeight + 0.06, -(depth * 0.5 + 0.12)]} receiveShadow>
        <boxGeometry args={[width + 0.44, 0.12, 0.34]} />
        <meshStandardMaterial color="#8B6239" roughness={0.88} />
      </mesh>
      <mesh position={[-(width * 0.5 + 0.12), 0.88 + wallHeight + 0.06, 0]} receiveShadow>
        <boxGeometry args={[0.34, 0.12, depth + 0.44]} />
        <meshStandardMaterial color="#8B6239" roughness={0.88} />
      </mesh>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Helper: Anyaman Besi Cakar Ayam (Footplate + Starter Columns)      */
/* ------------------------------------------------------------------ */
const FootplateRebarCage: React.FC<{
  width?: number;
  depth?: number;
  y?: number;
  rustAmount?: number; // 0 = baja bersih, 1 = karat oranye penuh di bawah
  withStarter?: boolean;
  starterHeight?: number;
  barRadius?: number;
  barsCount?: number;
}> = ({
  width = 3.9,
  depth = 3.5,
  y = 0,
  rustAmount = 0,
  withStarter = true,
  starterHeight = 1.9,
  barRadius = 0.075,
  barsCount = 5,
}) => {
  const rebarTex = getRebarTexture();
  const rustTex = getRustTexture();
  const rusted = rustAmount > 0.12;
  const barColor = rustAmount > 0.55 ? '#EA580C' : rustAmount > 0.2 ? '#B45309' : '#64748B';

  return (
    <group position={[0, y, 0]}>
      {/* Batang arah X (bawah — paling dulu kena tanah becek!) */}
      {Array.from({ length: barsCount }).map((_, i) => {
        const z = -depth * 0.42 + (depth * 0.84 * i) / Math.max(1, barsCount - 1);
        return (
          <group key={`bx-${i}`}>
            <mesh position={[0, barRadius, z]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[barRadius, barRadius, width, 12]} />
              <meshStandardMaterial
                map={rusted ? rustTex : rebarTex}
                color={rusted ? barColor : '#64748B'}
                roughness={rusted ? 0.92 : 0.34}
                metalness={rusted ? 0.18 : 0.82}
              />
            </mesh>
            {/* Tekukan kait ujung kiri & kanan ke atas */}
            <mesh position={[-width * 0.5, barRadius + 0.26, z]} castShadow>
              <cylinderGeometry args={[barRadius, barRadius, 0.52, 10]} />
              <meshStandardMaterial
                map={rustAmount > 0.7 ? rustTex : rebarTex}
                color={rustAmount > 0.7 ? '#C2410C' : '#64748B'}
                roughness={rustAmount > 0.7 ? 0.9 : 0.34}
                metalness={rustAmount > 0.7 ? 0.2 : 0.82}
              />
            </mesh>
            <mesh position={[width * 0.5, barRadius + 0.26, z]} castShadow>
              <cylinderGeometry args={[barRadius, barRadius, 0.52, 10]} />
              <meshStandardMaterial
                map={rustAmount > 0.7 ? rustTex : rebarTex}
                color={rustAmount > 0.7 ? '#C2410C' : '#64748B'}
                roughness={rustAmount > 0.7 ? 0.9 : 0.34}
                metalness={rustAmount > 0.7 ? 0.2 : 0.82}
              />
            </mesh>
          </group>
        );
      })}

      {/* Batang arah Z (di atas batang X) */}
      {Array.from({ length: barsCount }).map((_, i) => {
        const x = -width * 0.42 + (width * 0.84 * i) / Math.max(1, barsCount - 1);
        return (
          <group key={`bz-${i}`}>
            <mesh position={[x, barRadius * 2.5, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[barRadius, barRadius, depth, 12]} />
              <meshStandardMaterial
                map={rustAmount > 0.35 ? rustTex : rebarTex}
                color={rustAmount > 0.35 ? barColor : '#64748B'}
                roughness={rustAmount > 0.35 ? 0.88 : 0.34}
                metalness={rustAmount > 0.35 ? 0.22 : 0.82}
              />
            </mesh>
            {/* Tekukan kait ujung depan & belakang */}
            <mesh position={[x, barRadius * 2.5 + 0.26, -depth * 0.5]} castShadow>
              <cylinderGeometry args={[barRadius, barRadius, 0.52, 10]} />
              <meshStandardMaterial
                map={rebarTex}
                color="#64748B"
                roughness={0.34}
                metalness={0.82}
              />
            </mesh>
            <mesh position={[x, barRadius * 2.5 + 0.26, depth * 0.5]} castShadow>
              <cylinderGeometry args={[barRadius, barRadius, 0.52, 10]} />
              <meshStandardMaterial
                map={rebarTex}
                color="#64748B"
                roughness={0.34}
                metalness={0.82}
              />
            </mesh>
          </group>
        );
      })}

      {/* Tiang besi stek kolom tengah (pedestal) + begel */}
      {withStarter && (
        <group position={[0, barRadius * 2.5, 0]}>
          {[
            [-0.42, -0.42],
            [0.42, -0.42],
            [-0.42, 0.42],
            [0.42, 0.42],
          ].map(([cx, cz], idx) => (
            <mesh key={`col-${idx}`} position={[cx, starterHeight * 0.5, cz]} castShadow>
              <cylinderGeometry args={[barRadius * 1.05, barRadius * 1.05, starterHeight, 10]} />
              <meshStandardMaterial map={rebarTex} color="#475569" roughness={0.32} metalness={0.84} />
            </mesh>
          ))}
          {[0.38, 0.88, 1.38].map((sy, idx) => (
            <group key={`stirrup-${idx}`} position={[0, sy, 0]}>
              <mesh position={[0, 0, -0.42]}>
                <boxGeometry args={[0.92, 0.06, 0.06]} />
                <meshStandardMaterial color="#94A3B8" roughness={0.35} metalness={0.8} />
              </mesh>
              <mesh position={[0, 0, 0.42]}>
                <boxGeometry args={[0.92, 0.06, 0.06]} />
                <meshStandardMaterial color="#94A3B8" roughness={0.35} metalness={0.8} />
              </mesh>
              <mesh position={[-0.42, 0, 0]}>
                <boxGeometry args={[0.06, 0.06, 0.92]} />
                <meshStandardMaterial color="#94A3B8" roughness={0.35} metalness={0.8} />
              </mesh>
              <mesh position={[0.42, 0, 0]}>
                <boxGeometry args={[0.06, 0.06, 0.92]} />
                <meshStandardMaterial color="#94A3B8" roughness={0.35} metalness={0.8} />
              </mesh>
            </group>
          ))}
        </group>
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Helper: 4 Balok Kecil Tahu Beton (Concrete Decking)                */
/* ------------------------------------------------------------------ */
const DeckingBlocks3D: React.FC<{
  y: number;
  offsetX?: number;
  offsetZ?: number;
  height?: number;
  scale?: number;
}> = ({ y, offsetX = 1.45, offsetZ = 1.25, height = 0.28, scale = 1 }) => {
  const deckTex = getDeckingConcreteTexture();
  const coords: [number, number][] = [
    [-offsetX, -offsetZ],
    [offsetX, -offsetZ],
    [-offsetX, offsetZ],
    [offsetX, offsetZ],
  ];
  return (
    <group>
      {coords.map(([x, z], idx) => (
        <mesh
          key={idx}
          position={[x, y + (height * scale) * 0.5, z]}
          scale={[scale, scale, scale]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.42, height, 0.42]} />
          <meshStandardMaterial map={deckTex} color="#F5F5F4" roughness={0.78} />
        </mesh>
      ))}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 1 · Hook Isometrik Galian Fondasi + Besi Jatuh ke Lumpur     */
/* ------------------------------------------------------------------ */
export const S1HookExcavation3D: React.FC<{ frame: number }> = ({ frame }) => {
  const dropT = easeBounce(frame, V51_CUES.S1_DROP_START, V51_CUES.S1_DROP_END);
  const cageY = interpolate(dropT, [0, 1], [3.6, 0.91]);
  const rustT = ease(frame, V51_CUES.S1_RUST_START, V51_SCENES.S2_MEME_COVER.start);

  // Semburan kecil air lumpur saat besi jatuh di frame ~30
  const splashT = interpolate(frame, [26, 48], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const splashes = useMemo(() => {
    const r = seededRand(5130);
    return Array.from({ length: 14 }).map(() => ({
      x: (r() - 0.5) * 3.8,
      z: (r() - 0.5) * 3.2,
      vx: (r() - 0.5) * 1.1,
      vz: (r() - 0.5) * 1.1,
      vy: 0.7 + r() * 0.7,
    }));
  }, []);

  return (
    <group>
      <StudioFloor />
      <ExcavationPit3D wetGloss={0.35} />
      <FootplateRebarCage y={cageY} rustAmount={rustT} starterHeight={2.1} />

      {/* Cahaya/glow merah-oranye halus di permukaan kontak besi & lumpur saat berkarat */}
      {rustT > 0.05 && (
        <mesh position={[0, 0.94, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4.1, 3.7]} />
          <meshBasicMaterial color={V51_COLORS.rustBright} transparent opacity={rustT * 0.42} />
        </mesh>
      )}

      {/* Percikan lumpur saat besi menghantam dasar galian */}
      {frame >= 26 && frame <= 50 && (
        <group>
          {splashes.map((s, i) => (
            <mesh
              key={i}
              position={[
                s.x + s.vx * splashT,
                0.96 + s.vy * splashT - 1.3 * splashT * splashT,
                s.z + s.vz * splashT,
              ]}
            >
              <sphereGeometry args={[0.08 * (1 - splashT * 0.6), 8, 8]} />
              <meshStandardMaterial color="#3E2717" roughness={0.35} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 2 · Beton Menutupi Atas + Meme #1 Freeze-Frame               */
/* ------------------------------------------------------------------ */
export const S2MemeCoverScene3D: React.FC<{ frame: number }> = ({ frame }) => {
  const concreteTex = getConcreteTexture();
  const pourT = easeOut(frame, V51_CUES.S2_POUR_START, V51_CUES.S2_POUR_END);
  const concreteH = 0.08 + pourT * 0.92;

  return (
    <group>
      <StudioFloor />
      <ExcavationPit3D wetGloss={0.35} />
      <FootplateRebarCage y={0.91} rustAmount={0.82} starterHeight={2.2} />

      {/* Beton cor yang seakan "menutupi" padahal bawahnya besi telanjang nempel lumpur! */}
      <mesh position={[0, 0.91 + concreteH * 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.55, concreteH, 4.05]} />
        <meshStandardMaterial
          map={concreteTex}
          color="#94A3B8"
          roughness={0.62}
          transparent
          opacity={0.78}
        />
      </mesh>
      {/* Garis karat oranye mencolok di celah paling bawah yang masih nempel lumpur */}
      <mesh position={[0, 0.95, 2.04]}>
        <boxGeometry args={[4.1, 0.14, 0.06]} />
        <meshStandardMaterial color={V51_COLORS.rustBright} emissive="#9A3412" emissiveIntensity={0.45} roughness={0.85} />
      </mesh>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 3 · Low-Angle Macro X-Ray: Air Tanah Meresap Naik            */
/* ------------------------------------------------------------------ */
export const S3XraySeepScene3D: React.FC<{ frame: number }> = ({ frame }) => {
  const wetSoilTex = getWetSoilTexture();
  const strataTex = getSoilStrataTexture();
  const concreteTex = getConcreteTexture();
  const seepT = ease(frame, V51_CUES.S3_SEEP_START, V51_SCENES.S4_RUST_SPALL.start - 10);

  const droplets = useMemo(() => {
    const r = seededRand(5140);
    return Array.from({ length: 42 }).map((_, i) => ({
      x: (r() - 0.5) * 4.4,
      z: -1.4 + r() * 3.1,
      phase: (i / 42 + r() * 0.25) % 1,
      speed: 0.022 + r() * 0.018,
      size: 0.065 + r() * 0.045,
    }));
  }, []);

  return (
    <group>
      <StudioFloor />

      {/* Penampang tanah cutaway di bawah (fokus macro batas tanah & beton) */}
      <mesh position={[0, 0.55, 0]} receiveShadow castShadow>
        <boxGeometry args={[6.2, 1.1, 4.4]} />
        <meshStandardMaterial map={strataTex} roughness={0.92} />
      </mesh>
      <mesh position={[0, 1.12, 0]} receiveShadow>
        <boxGeometry args={[6.18, 0.08, 4.38]} />
        <meshStandardMaterial map={wetSoilTex} color="#4A2E1B" roughness={0.28} metalness={0.12} />
      </mesh>

      {/* Beton cor semi-transparan X-Ray (NOL selimut beton bawah!) */}
      <mesh position={[0, 1.14 + 0.72, 0]}>
        <boxGeometry args={[4.8, 1.44, 3.8]} />
        <meshStandardMaterial
          map={concreteTex}
          color="#CBD5E1"
          transparent
          opacity={0.32}
          roughness={0.4}
          depthWrite={false}
        />
      </mesh>
      {/* Frame wireframe tipis agar siluet beton X-ray terbaca tegas */}
      <mesh position={[0, 1.14 + 0.72, 0]}>
        <boxGeometry args={[4.82, 1.46, 3.82]} />
        <meshBasicMaterial color="#64748B" wireframe transparent opacity={0.3} />
      </mesh>

      {/* Besi tulangan telanjang tepat di batas y = 1.14 (menempel tanah!) */}
      <FootplateRebarCage y={1.15} rustAmount={0.25 + seepT * 0.65} withStarter={false} barRadius={0.11} barsCount={5} />

      {/* Pita air tanah biru terang di dalam tanah */}
      <mesh position={[0, 0.85, 2.22]}>
        <boxGeometry args={[6.0, 0.45, 0.06]} />
        <meshBasicMaterial color={V51_COLORS.waterBright} transparent opacity={0.55} />
      </mesh>

      {/* Partikel titik air tanah biru merangkak naik menembus dasar ke besi */}
      {droplets.map((d, i) => {
        const cycle = (d.phase + Math.max(0, frame - S3_SEEP_START_SAFE) * d.speed) % 1;
        const py = 0.45 + cycle * (0.98 + seepT * 0.35);
        return (
          <mesh key={i} position={[d.x, py, d.z]}>
            <sphereGeometry args={[d.size, 10, 10]} />
            <meshStandardMaterial
              color={V51_COLORS.waterGlow}
              emissive={V51_COLORS.waterBright}
              emissiveIntensity={0.65}
              transparent
              opacity={0.85}
            />
          </mesh>
        );
      })}
    </group>
  );
};

// Safe alias constant used inside S3 particle loop
const S3_SEEP_START_SAFE = V51_SCENES.S3_XRAY_SEEP.start;

/* ------------------------------------------------------------------ */
/* SCENE 4 · Macro Close-Up Karat Melar 4× Meledakkan Beton           */
/* ------------------------------------------------------------------ */
export const S4RustSpallScene3D: React.FC<{ frame: number }> = ({ frame }) => {
  const rebarTex = getRebarTexture();
  const rustTex = getRustTexture();
  const concreteTex = getConcreteTexture();

  const rustGrow = ease(frame, V51_CUES.S4_RUST_START, V51_CUES.S4_CRACK_SNAP);
  const expandT = easeBounce(frame, V51_CUES.S4_EXPAND_START, V51_CUES.S4_CRACK_SNAP + 12);
  const spallT = easeOut(frame, V51_CUES.S4_CRACK_SNAP, V51_CUES.S4_CRACK_SNAP + 50);

  // Skala cincin karat oranye mengembang drastis (melar 4×!)
  const rustOuterRadius = 0.46 + expandT * 0.68;

  // Serpihan beton yang terkelupas jatuh ke bawah saat pecah (spalling)
  const chunks = useMemo(() => {
    const r = seededRand(5151);
    return Array.from({ length: 18 }).map((_, i) => {
      const ang = (i / 18) * Math.PI * 2 + (r() - 0.5) * 0.3;
      return {
        ang,
        dist: 1.05 + r() * 0.65,
        z: 1.35 + r() * 0.5,
        size: 0.16 + r() * 0.18,
        rotSpeed: (r() - 0.5) * 6,
      };
    });
  }, []);

  // 8 panah tekanan merah keluar ke segala arah
  const arrowAngles = Array.from({ length: 8 }).map((_, i) => (i / 8) * Math.PI * 2);

  return (
    <group position={[0, 1.8, 0]}>
      <StudioFloor y={-1.8} />

      {/* Blok penampang beton besar yang mengelilingi 1 batang besi */}
      {/* Kiri atas */}
      <mesh
        position={[-1.02 - spallT * 0.35, 0.85 + spallT * 0.25, 0]}
        rotation={[0, 0, spallT * 0.14]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[2.0, 1.65, 2.4]} />
        <meshStandardMaterial map={concreteTex} color="#9AA5B1" roughness={0.82} />
      </mesh>
      {/* Kanan atas */}
      <mesh
        position={[1.02 + spallT * 0.35, 0.85 + spallT * 0.25, 0]}
        rotation={[0, 0, -spallT * 0.14]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[2.0, 1.65, 2.4]} />
        <meshStandardMaterial map={concreteTex} color="#9AA5B1" roughness={0.82} />
      </mesh>
      {/* Bawah kiri & kanan (retak terbuka & terkelupas ke bawah!) */}
      <mesh
        position={[-1.02 - spallT * 0.52, -0.85 - spallT * 0.42, 0]}
        rotation={[0, 0, -spallT * 0.24]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[2.0, 1.65, 2.4]} />
        <meshStandardMaterial map={concreteTex} color="#8B95A1" roughness={0.86} />
      </mesh>
      <mesh
        position={[1.02 + spallT * 0.52, -0.85 - spallT * 0.42, 0]}
        rotation={[0, 0, spallT * 0.24]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[2.0, 1.65, 2.4]} />
        <meshStandardMaterial map={concreteTex} color="#8B95A1" roughness={0.86} />
      </mesh>

      {/* Garis retakan gelap menjalar di celah */}
      {expandT > 0.25 && (
        <>
          <mesh position={[0, 0, 1.22]} rotation={[0, 0, 0]}>
            <boxGeometry args={[0.12 + spallT * 0.45, 3.6, 0.08]} />
            <meshBasicMaterial color="#0F172A" />
          </mesh>
          <mesh position={[0, 0, 1.22]} rotation={[0, 0, Math.PI / 2]}>
            <boxGeometry args={[0.12 + spallT * 0.45, 4.1, 0.08]} />
            <meshBasicMaterial color="#0F172A" />
          </mesh>
        </>
      )}

      {/* Inti batang besi baja ulir menghadap kamera */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.42, 0.42, 2.85, 24]} />
        <meshStandardMaterial map={rebarTex} color="#475569" roughness={0.32} metalness={0.85} />
      </mesh>

      {/* Lapisan KARAT oranye-cokelat kasar yang MELAR 4×! */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[rustOuterRadius, rustOuterRadius, 2.65, 24]} />
        <meshStandardMaterial
          map={rustTex}
          color="#EA580C"
          emissive="#9A3412"
          emissiveIntensity={0.28 + rustGrow * 0.35}
          roughness={0.94}
          metalness={0.1}
        />
      </mesh>

      {/* Panah tekanan merah keluar ke segala arah */}
      {expandT > 0.15 &&
        arrowAngles.map((ang, i) => {
          const push = rustOuterRadius + 0.18 + expandT * 0.42;
          return (
            <group key={i} rotation={[0, 0, ang]} position={[0, 0, 1.38]}>
              <mesh position={[push, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
                <coneGeometry args={[0.16, 0.42, 10]} />
                <meshStandardMaterial color="#EF4444" emissive="#B91C1C" emissiveIntensity={0.55} />
              </mesh>
              <mesh position={[push - 0.32, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.06, 0.06, 0.36, 8]} />
                <meshStandardMaterial color="#EF4444" emissive="#B91C1C" emissiveIntensity={0.55} />
              </mesh>
            </group>
          );
        })}

      {/* Serpihan beton pecah berhamburan jatuh */}
      {spallT > 0.02 &&
        chunks.map((c, i) => (
          <mesh
            key={i}
            position={[
              Math.cos(c.ang) * (c.dist + spallT * 1.1),
              Math.sin(c.ang) * (c.dist + spallT * 0.5) - spallT * spallT * 2.1,
              c.z + spallT * 0.6,
            ]}
            rotation={[spallT * c.rotSpeed, spallT * c.rotSpeed * 0.7, 0]}
          >
            <dodecahedronGeometry args={[c.size, 0]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#94A3B8' : '#64748B'} roughness={0.9} />
          </mesh>
        ))}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 5 · 3D Step-Up Assembly: Lantai Kerja 5 cm + Tahu Beton      */
/* ------------------------------------------------------------------ */
export const S5AssemblyScene3D: React.FC<{ frame: number }> = ({ frame }) => {
  const leanTex = getLeanConcreteTexture();
  const concreteTex = getConcreteTexture();

  const leanT = easeBounce(frame, V51_CUES.S5_LEAN_START, V51_CUES.S5_LEAN_START + 28);
  const deckT = easeBounce(frame, V51_CUES.S5_DECKING_START, V51_CUES.S5_DECKING_START + 26);
  const rebarT = easeOut(frame, V51_CUES.S5_REBAR_START, V51_CUES.S5_REBAR_START + 28);
  const coverT = easeOut(frame, V51_CUES.S5_COVER_START, V51_SCENES.S6_ORBIT_COMPARE.start - 18);

  const rebarY = interpolate(rebarT, [0, 1], [3.6, 1.46]);

  return (
    <group>
      <StudioFloor />
      <ExcavationPit3D wetGloss={0.05} />

      {/* 1. Lantai Kerja 5 cm rata di atas tanah (spring rise) */}
      {frame >= V51_CUES.S5_LEAN_START && (
        <mesh
          position={[0, 0.91 + 0.14 * leanT, 0]}
          scale={[1, Math.max(0.05, leanT), 1]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[5.1, 0.28, 4.35]} />
          <meshStandardMaterial map={leanTex} color="#D8DDE3" roughness={0.78} />
        </mesh>
      )}

      {/* 2. 4 balok kecil Tahu Beton (Concrete Decking) mendarat pas di sudut */}
      {frame >= V51_CUES.S5_DECKING_START && (
        <DeckingBlocks3D
          y={1.19 + (1 - deckT) * 1.4}
          offsetX={1.45}
          offsetZ={1.25}
          height={0.28}
          scale={Math.max(0.1, deckT)}
        />
      )}

      {/* 3. Anyaman besi fondasi turun mengambang rapi di atas tahu beton (bersih berkilau!) */}
      {frame >= V51_CUES.S5_REBAR_START && (
        <FootplateRebarCage y={rebarY} rustAmount={0} starterHeight={2.0} />
      )}

      {/* 4. Beton cor semi-transparan mengisi penuh membungkus atas maupun bawah */}
      {frame >= V51_CUES.S5_COVER_START && (
        <>
          <mesh position={[0, 1.19 + 0.62 * coverT, 0]} castShadow>
            <boxGeometry args={[4.45, Math.max(0.05, 1.24 * coverT), 3.95]} />
            <meshStandardMaterial
              map={concreteTex}
              color="#86EFAC"
              transparent
              opacity={0.34}
              roughness={0.35}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, 1.19 + 0.62 * coverT, 0]}>
            <boxGeometry args={[4.47, Math.max(0.06, 1.26 * coverT), 3.97]} />
            <meshBasicMaterial color="#16A34A" wireframe transparent opacity={0.42} />
          </mesh>
        </>
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 6 · Dynamic Orbit Komparasi 2 Fondasi Berdampingan           */
/* ------------------------------------------------------------------ */
export const S6OrbitCompareScene3D: React.FC<{ frame: number }> = ({ frame }) => {
  const wetSoilTex = getWetSoilTexture();
  const strataTex = getSoilStrataTexture();
  const leanTex = getLeanConcreteTexture();
  const concreteTex = getConcreteTexture();
  const pulse = 1 + Math.sin(frame * 0.22) * 0.04;

  return (
    <group>
      <StudioFloor />

      {/* === KIRI: CIUM TANAH 💀 (Besi nempel tanah becek penuh karat!) === */}
      <group position={[-2.45, 0, 0]}>
        <mesh position={[0, 0.14, 0]} receiveShadow castShadow>
          <boxGeometry args={[4.1, 0.28, 3.9]} />
          <meshStandardMaterial color="#FEE2E2" roughness={0.78} />
        </mesh>
        {/* Tanah strata basah */}
        <mesh position={[0, 0.56, 0]} receiveShadow castShadow>
          <boxGeometry args={[3.7, 0.56, 3.5]} />
          <meshStandardMaterial map={strataTex} roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.85, 0]} receiveShadow>
          <boxGeometry args={[3.68, 0.04, 3.48]} />
          <meshStandardMaterial map={wetSoilTex} color="#4A2E1B" roughness={0.28} />
        </mesh>
        {/* Besi langsung nempel lumpur & FULL KARAT */}
        <FootplateRebarCage width={2.9} depth={2.7} y={0.86} rustAmount={0.95} starterHeight={1.65} barsCount={4} />
        {/* Beton retak transparan tipis */}
        <mesh position={[0, 1.38, 0]}>
          <boxGeometry args={[3.25, 1.04, 3.05]} />
          <meshStandardMaterial map={concreteTex} color="#FCA5A5" transparent opacity={0.28} depthWrite={false} />
        </mesh>
        <mesh position={[0, 1.38, 0]}>
          <boxGeometry args={[3.27, 1.06, 3.07]} />
          <meshBasicMaterial color="#DC2626" wireframe transparent opacity={0.48} />
        </mesh>
        {/* Aura bahaya merah di dasar */}
        <mesh position={[0, 0.89, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[pulse, pulse, 1]}>
          <ringGeometry args={[1.4, 1.62, 32]} />
          <meshBasicMaterial color="#EF4444" transparent opacity={0.5} />
        </mesh>
      </group>

      {/* === KANAN: STANDAR SIPIL ✅ (Lantai kerja 5 cm + Tahu Beton + Besi bersih!) === */}
      <group position={[2.45, 0, 0]}>
        <mesh position={[0, 0.14, 0]} receiveShadow castShadow>
          <boxGeometry args={[4.1, 0.28, 3.9]} />
          <meshStandardMaterial color="#DCFCE7" roughness={0.78} />
        </mesh>
        {/* Tanah strata rapi */}
        <mesh position={[0, 0.56, 0]} receiveShadow castShadow>
          <boxGeometry args={[3.7, 0.56, 3.5]} />
          <meshStandardMaterial map={strataTex} roughness={0.92} />
        </mesh>
        {/* Lantai kerja 5 cm */}
        <mesh position={[0, 0.96, 0]} receiveShadow castShadow>
          <boxGeometry args={[3.5, 0.24, 3.3]} />
          <meshStandardMaterial map={leanTex} color="#DDE2E7" roughness={0.76} />
        </mesh>
        {/* 4 Tahu Beton (Decking) */}
        <DeckingBlocks3D y={1.08} offsetX={1.05} offsetZ={0.98} height={0.24} scale={0.85} />
        {/* Besi baja ulir bersih terbungkus rapat! */}
        <FootplateRebarCage width={2.9} depth={2.7} y={1.32} rustAmount={0} starterHeight={1.65} barsCount={4} />
        {/* Beton pelindung transparan hijau */}
        <mesh position={[0, 1.62, 0]}>
          <boxGeometry args={[3.25, 1.08, 3.05]} />
          <meshStandardMaterial map={concreteTex} color="#86EFAC" transparent opacity={0.3} depthWrite={false} />
        </mesh>
        <mesh position={[0, 1.62, 0]}>
          <boxGeometry args={[3.27, 1.1, 3.07]} />
          <meshBasicMaterial color="#16A34A" wireframe transparent opacity={0.48} />
        </mesh>
      </group>
    </group>
  );
};
