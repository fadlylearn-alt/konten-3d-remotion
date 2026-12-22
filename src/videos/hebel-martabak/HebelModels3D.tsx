import React, { useMemo } from 'react';
import { Easing, interpolate } from 'remotion';
import {
  getBrushedSteelTexture,
  getDrySandMortarTexture,
  getHebelCrackedTexture,
  getHebelMacroPoreTexture,
  getHebelTexture,
  getNotchedMortarTexture,
  getStudioFloorTexture,
  getThickCementTexture,
  V52_COLORS,
} from './textures';
import { V52_CUES, V52_SCENES } from './timeline';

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
    easing: Easing.out(Easing.back(1.5)),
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

export const StudioFloor: React.FC<{ y?: number; size?: number }> = ({ y = 0, size = 60 }) => {
  const floorTex = getStudioFloorTexture();
  return (
    <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[size, size]} />
      <meshStandardMaterial map={floorTex} color="#FFFFFF" roughness={0.9} metalness={0.02} />
    </mesh>
  );
};

/* ------------------------------------------------------------------ */
/* Helper: Lapisan Adukan Semen Pasir Super Tebal ("Martabak")        */
/*         dengan beleberan membulat di depan & samping               */
/* ------------------------------------------------------------------ */
const ThickMartabakMortar: React.FC<{
  width: number;
  height?: number;
  depth: number;
  y: number;
  dryAmount?: number; // 0 = semen basah gelap, 1 = pasir kering pucat
  seed?: number;
  scaleX?: number;
}> = ({ width, height = 0.34, depth, y, dryAmount = 0, seed = 5205, scaleX = 1 }) => {
  const wetTex = getThickCementTexture();
  const dryTex = getDrySandMortarTexture();
  const useDry = dryAmount > 0.45;
  const col = dryAmount > 0.7 ? '#C9BCA3' : dryAmount > 0.35 ? '#8F8A7D' : '#525B66';

  const blobs = useMemo(() => {
    const r = seededRand(seed);
    const items: { x: number; z: number; sx: number; sy: number; sz: number }[] = [];
    const count = Math.max(8, Math.round(width * 2.6));
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count - 0.5;
      items.push({
        x: t * width * 0.96 + (r() - 0.5) * 0.14,
        z: depth * 0.5 + 0.04 + r() * 0.11,
        sx: 0.24 + r() * 0.22,
        sy: height * (0.48 + r() * 0.28),
        sz: 0.12 + r() * 0.11,
      });
    }
    return items;
  }, [width, depth, height, seed]);

  return (
    <group position={[0, y, 0]} scale={[scaleX, 1, 1]}>
      {/* Lapisan inti adukan super tebal */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[width + 0.14, height, depth + 0.12]} />
        <meshStandardMaterial
          map={useDry ? dryTex : wetTex}
          color={col}
          roughness={useDry ? 0.98 : 0.84}
        />
      </mesh>
      {/* Beleberan semen depan seperti selai martabak tumpah */}
      {blobs.map((b, i) => (
        <mesh key={`f-${i}`} position={[b.x, (i % 2 === 0 ? -0.02 : 0.02), b.z]} scale={[b.sx, b.sy, b.sz]} castShadow>
          <sphereGeometry args={[1, 10, 8]} />
          <meshStandardMaterial
            map={useDry ? dryTex : wetTex}
            color={col}
            roughness={useDry ? 0.98 : 0.8}
          />
        </mesh>
      ))}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Helper: Garis Retak Rambut 3D Tajam Menyilang di Wajah Dinding     */
/* ------------------------------------------------------------------ */
const CrackLines3D: React.FC<{ z: number; progress: number; scale?: number }> = ({ z, progress, scale = 1 }) => {
  if (progress <= 0.01) return null;
  const segs = [
    { x: -1.1, y: 1.5, len: 1.6, rot: -0.62, w: 0.055 },
    { x: -0.4, y: 2.3, len: 1.4, rot: 0.78, w: 0.05 },
    { x: 0.55, y: 1.8, len: 1.9, rot: -0.52, w: 0.06 },
    { x: 1.25, y: 2.55, len: 1.35, rot: 0.68, w: 0.048 },
    { x: -0.05, y: 1.15, len: 1.8, rot: 1.48, w: 0.052 },
    { x: 0.2, y: 2.85, len: 1.75, rot: 1.55, w: 0.045 },
    { x: -1.45, y: 2.7, len: 1.25, rot: -0.88, w: 0.042 },
    { x: 1.35, y: 1.1, len: 1.15, rot: 0.55, w: 0.045 },
  ];

  return (
    <group position={[0, 0, z]} scale={[scale, scale, 1]}>
      {segs.map((s, idx) => {
        const localT = interpolate(progress, [idx * 0.09, Math.min(1, idx * 0.09 + 0.35)], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        if (localT <= 0.02) return null;
        return (
          <mesh key={idx} position={[s.x, s.y, 0]} rotation={[0, 0, s.rot]}>
            <boxGeometry args={[s.w, s.len * localT, 0.04]} />
            <meshBasicMaterial color="#0F172A" />
          </mesh>
        );
      })}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Helper: Dinding Hebel "Martabak" (3 Lapis Staggered + Beleberan)   */
/* ------------------------------------------------------------------ */
const MartabakHebelWall: React.FC<{
  crackProgress?: number;
  dryAmount?: number;
  widthScale?: number;
  showPlinth?: boolean;
  plinthColor?: string;
}> = ({ crackProgress = 0, dryAmount = 0, widthScale = 1, showPlinth = true, plinthColor = '#E2E8F0' }) => {
  const hebelTex = getHebelTexture();
  const crackedTex = getHebelCrackedTexture();
  const blockTex = crackProgress > 0.35 ? crackedTex : hebelTex;

  const blockH = 0.88;
  const mortarH = 0.32;
  const depth = 1.25;
  const baseY = 0.28;

  const yC1 = baseY + blockH * 0.5;
  const yM1 = baseY + blockH + mortarH * 0.5;
  const yC2 = baseY + blockH + mortarH + blockH * 0.5;
  const yM2 = baseY + blockH * 2 + mortarH + mortarH * 0.5;
  const yC3 = baseY + blockH * 2 + mortarH * 2 + blockH * 0.5;

  return (
    <group scale={[widthScale, widthScale, widthScale]}>
      {/* Plinth dasar studio terang */}
      {showPlinth && (
        <mesh position={[0, 0.14, 0]} receiveShadow castShadow>
          <boxGeometry args={[5.9, 0.28, 3.0]} />
          <meshStandardMaterial color={plinthColor} roughness={0.74} />
        </mesh>
      )}

      {/* Course 1 (2 blok hebel besar + siar vertikal semen super tebal) */}
      <mesh position={[-1.32, yC1, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.22, blockH, depth]} />
        <meshStandardMaterial map={blockTex} color="#F7F5EE" roughness={0.88} />
      </mesh>
      <mesh position={[0, yC1, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.42, blockH + 0.02, depth + 0.12]} />
        <meshStandardMaterial
          map={dryAmount > 0.45 ? getDrySandMortarTexture() : getThickCementTexture()}
          color={dryAmount > 0.45 ? '#C4B69C' : '#525B66'}
          roughness={0.9}
        />
      </mesh>
      <mesh position={[1.32, yC1, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.22, blockH, depth]} />
        <meshStandardMaterial map={blockTex} color="#F7F5EE" roughness={0.88} />
      </mesh>

      {/* Adukan Horizontal #1 SUPER TEBAL (Martabak!) */}
      <ThickMartabakMortar width={4.92} height={mortarH} depth={depth} y={yM1} dryAmount={dryAmount} seed={5211} />

      {/* Course 2 (staggered 3 blok + 2 siar vertikal tebal) */}
      <mesh position={[-1.82, yC2, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.22, blockH, depth]} />
        <meshStandardMaterial map={blockTex} color="#F5F2EA" roughness={0.88} />
      </mesh>
      <mesh position={[-1.02, yC2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.38, blockH + 0.02, depth + 0.12]} />
        <meshStandardMaterial
          map={dryAmount > 0.45 ? getDrySandMortarTexture() : getThickCementTexture()}
          color={dryAmount > 0.45 ? '#C4B69C' : '#525B66'}
          roughness={0.9}
        />
      </mesh>
      <mesh position={[0, yC2, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.66, blockH, depth]} />
        <meshStandardMaterial map={blockTex} color="#F7F5EE" roughness={0.88} />
      </mesh>
      <mesh position={[1.02, yC2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.38, blockH + 0.02, depth + 0.12]} />
        <meshStandardMaterial
          map={dryAmount > 0.45 ? getDrySandMortarTexture() : getThickCementTexture()}
          color={dryAmount > 0.45 ? '#C4B69C' : '#525B66'}
          roughness={0.9}
        />
      </mesh>
      <mesh position={[1.82, yC2, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.22, blockH, depth]} />
        <meshStandardMaterial map={blockTex} color="#F5F2EA" roughness={0.88} />
      </mesh>

      {/* Adukan Horizontal #2 SUPER TEBAL (Martabak!) */}
      <ThickMartabakMortar width={4.92} height={mortarH} depth={depth} y={yM2} dryAmount={dryAmount} seed={5212} />

      {/* Course 3 (2 blok atas + siar vertikal tebal) */}
      <mesh position={[-1.32, yC3, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.22, blockH, depth]} />
        <meshStandardMaterial map={blockTex} color="#F7F5EE" roughness={0.88} />
      </mesh>
      <mesh position={[0, yC3, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.42, blockH + 0.02, depth + 0.12]} />
        <meshStandardMaterial
          map={dryAmount > 0.45 ? getDrySandMortarTexture() : getThickCementTexture()}
          color={dryAmount > 0.45 ? '#C4B69C' : '#525B66'}
          roughness={0.9}
        />
      </mesh>
      <mesh position={[1.32, yC3, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.22, blockH, depth]} />
        <meshStandardMaterial map={blockTex} color="#F7F5EE" roughness={0.88} />
      </mesh>

      {/* Garis retak rambut menjalar menyilang di wajah depan */}
      <CrackLines3D z={depth * 0.5 + 0.04} progress={crackProgress} />
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Helper: Model 3D Roskam Bergigi (Notched Trowel)                   */
/* ------------------------------------------------------------------ */
const NotchedTrowel3D: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
}> = ({ position, rotation = [0, 0, -0.32] }) => {
  const steelTex = getBrushedSteelTexture();
  const teethCount = 10;
  const bladeDepth = 1.9;
  const toothDepth = bladeDepth / (teethCount * 1.4);

  return (
    <group position={position} rotation={rotation}>
      {/* Pelat bilah baja datar */}
      <mesh position={[0, 0.24, 0]} castShadow>
        <boxGeometry args={[0.06, 0.52, bladeDepth]} />
        <meshStandardMaterial map={steelTex} color="#E2E8F0" roughness={0.28} metalness={0.86} />
      </mesh>

      {/* Gigi-gigi persegi bergerigi di tepi bawah bilah */}
      {Array.from({ length: teethCount }).map((_, i) => {
        const z = -bladeDepth * 0.45 + (bladeDepth * 0.9 * i) / Math.max(1, teethCount - 1);
        return (
          <mesh key={i} position={[0, -0.06, z]} castShadow>
            <boxGeometry args={[0.06, 0.14, toothDepth]} />
            <meshStandardMaterial map={steelTex} color="#CBD5E1" roughness={0.28} metalness={0.86} />
          </mesh>
        );
      })}

      {/* Rel penyangga aluminium atas */}
      <mesh position={[0.18, 0.48, 0]} castShadow>
        <boxGeometry args={[0.36, 0.09, bladeDepth * 0.65]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.35} metalness={0.82} />
      </mesh>

      {/* Gagang ergonomis oranye + grip gelap */}
      <mesh position={[0.42, 0.85, 0]} rotation={[0, 0, -0.18]} castShadow>
        <boxGeometry args={[0.14, 0.58, 0.18]} />
        <meshStandardMaterial color="#64748B" roughness={0.38} metalness={0.78} />
      </mesh>
      <mesh position={[0.52, 1.15, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.16, 1.15, 16]} />
        <meshStandardMaterial color={V52_COLORS.trowelHandle} roughness={0.62} />
      </mesh>
      <mesh position={[0.52, 1.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.168, 0.168, 0.42, 16]} />
        <meshStandardMaterial color={V52_COLORS.trowelGrip} roughness={0.82} />
      </mesh>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 1 · Hook Isometrik Dinding Hebel "Martabak" + Retak Seribu   */
/* ------------------------------------------------------------------ */
export const S1HookMartabak3D: React.FC<{ frame: number }> = ({ frame }) => {
  const crackT = easeOut(frame, V52_CUES.S1_CRACK_START, V52_SCENES.S2_MEME_THICK.start - 6);
  const introPop = easeBounce(frame, 0, 18);

  return (
    <group>
      <StudioFloor />
      <group scale={[1, 0.9 + introPop * 0.1, 1]}>
        <MartabakHebelWall crackProgress={crackT} />
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 2 · Meme #1 Freeze-Frame: "TEBAL = KUAT BOS! 🤡"             */
/* ------------------------------------------------------------------ */
export const S2MemeThickJoint3D: React.FC<{ frame: number }> = ({ frame }) => {
  return (
    <group>
      <StudioFloor />
      <MartabakHebelWall crackProgress={0.55} />
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 3 · Macro X-Ray Cross-Section: Pori Hebel Menyedot Air       */
/* ------------------------------------------------------------------ */
export const S3XrayPoresSuction3D: React.FC<{ frame: number }> = ({ frame }) => {
  const macroPoreTex = getHebelMacroPoreTexture();
  const wetCementTex = getThickCementTexture();
  const drySandTex = getDrySandMortarTexture();

  const suctionT = ease(frame, V52_CUES.S3_SUCTION_START, V52_SCENES.S4_CRUMBLE_DETACH.start - 8);
  const dryBlend = suctionT;

  // Partikel air biru tersedot ke ATAS & BAWAH masuk ke pori-pori spons hebel
  const droplets = useMemo(() => {
    const r = seededRand(5233);
    return Array.from({ length: 48 }).map((_, i) => ({
      x: (r() - 0.5) * 4.5,
      z: 0.72 + (r() - 0.5) * 0.75,
      dir: i % 2 === 0 ? 1 : -1, // 1 = ke atas, -1 = ke bawah
      phase: (i / 48 + r() * 0.25) % 1,
      speed: 0.025 + r() * 0.022,
      size: 0.06 + r() * 0.045,
    }));
  }, []);

  // Rongga pori-pori mikro menonjol/cekung 3D di permukaan depan cutaway
  const pores = useMemo(() => {
    const r = seededRand(5239);
    const list: { x: number; y: number; r: number }[] = [];
    for (let i = 0; i < 36; i++) {
      const upper = i % 2 === 0;
      list.push({
        x: (r() - 0.5) * 4.6,
        y: upper ? 2.45 + r() * 1.15 : 0.72 + r() * 1.05,
        r: 0.07 + r() * 0.09,
      });
    }
    return list;
  }, []);

  const arrowXs = [-1.45, 0, 1.45];
  const arrowPulse = Math.sin(frame * 0.35) * 0.08;

  return (
    <group>
      <StudioFloor />

      {/* Plinth dasar tipis */}
      <mesh position={[0, 0.14, 0]} receiveShadow>
        <boxGeometry args={[5.8, 0.28, 2.8]} />
        <meshStandardMaterial color="#E0F2FE" roughness={0.76} />
      </mesh>

      {/* Blok hebel BAWAH (Macro Cross-Section berpori spons) */}
      <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.0, 1.54, 1.6]} />
        <meshStandardMaterial map={macroPoreTex} color="#F2EFE6" roughness={0.94} />
      </mesh>
      {/* Tinting biru lembap tipis di zona bawah yang kebanjiran air sedotan */}
      {suctionT > 0.05 && (
        <mesh position={[0, 1.62, 0.82]}>
          <planeGeometry args={[4.98, 0.42 + suctionT * 0.65]} />
          <meshBasicMaterial color={V52_COLORS.waterBright} transparent opacity={suctionT * 0.3} />
        </mesh>
      )}

      {/* Adukan SEMEN BIASA BASAH super tebal di tengah (mulai mengering pucat!) */}
      <mesh position={[0, 2.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.15, 0.54, 1.72]} />
        <meshStandardMaterial
          map={dryBlend > 0.55 ? drySandTex : wetCementTex}
          color={dryBlend > 0.65 ? '#B8AC94' : dryBlend > 0.3 ? '#64748B' : '#3E4C59'}
          roughness={dryBlend > 0.55 ? 0.96 : 0.45}
        />
      </mesh>

      {/* Blok hebel ATAS (Macro Cross-Section berpori spons) */}
      <mesh position={[0, 3.12, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.0, 1.54, 1.6]} />
        <meshStandardMaterial map={macroPoreTex} color="#F2EFE6" roughness={0.94} />
      </mesh>
      {suctionT > 0.05 && (
        <mesh position={[0, 2.56, 0.82]}>
          <planeGeometry args={[4.98, 0.42 + suctionT * 0.65]} />
          <meshBasicMaterial color={V52_COLORS.waterBright} transparent opacity={suctionT * 0.3} />
        </mesh>
      )}

      {/* Detail pori-pori spons cekung gelap pada penampang depan */}
      {pores.map((p, i) => (
        <mesh key={i} position={[p.x, p.y, 0.81]}>
          <circleGeometry args={[p.r, 12]} />
          <meshBasicMaterial color="#6D6659" transparent opacity={0.62} />
        </mesh>
      ))}

      {/* Partikel AIR BIRU tersedot deras ke ATAS & BAWAH */}
      {droplets.map((d, i) => {
        const cycle = (d.phase + Math.max(0, frame - V52_SCENES.S3_XRAY_PORES.start) * d.speed) % 1;
        const py = 2.08 + d.dir * (0.14 + cycle * (1.28 + suctionT * 0.25));
        return (
          <mesh key={i} position={[d.x, py, d.z]}>
            <sphereGeometry args={[d.size, 10, 10]} />
            <meshStandardMaterial
              color={V52_COLORS.waterGlow}
              emissive={V52_COLORS.waterBright}
              emissiveIntensity={0.72}
              transparent
              opacity={0.9 * (1 - cycle * 0.35)}
            />
          </mesh>
        );
      })}

      {/* 6 Panah Hisap Biru 3D (3 ke atas, 3 ke bawah) */}
      {frame >= V52_CUES.S3_SUCTION_START - 12 &&
        arrowXs.map((ax, i) => (
          <group key={i}>
            {/* Panah ke ATAS */}
            <group position={[ax, 2.75 + arrowPulse, 1.02]}>
              <mesh position={[0, 0.28, 0]}>
                <coneGeometry args={[0.16, 0.38, 12]} />
                <meshStandardMaterial color={V52_COLORS.waterGlow} emissive={V52_COLORS.waterBright} emissiveIntensity={0.65} />
              </mesh>
              <mesh position={[0, -0.05, 0]}>
                <cylinderGeometry args={[0.065, 0.065, 0.36, 10]} />
                <meshStandardMaterial color={V52_COLORS.waterGlow} emissive={V52_COLORS.waterBright} emissiveIntensity={0.65} />
              </mesh>
            </group>
            {/* Panah ke BAWAH */}
            <group position={[ax, 1.41 - arrowPulse, 1.02]} rotation={[0, 0, Math.PI]}>
              <mesh position={[0, 0.28, 0]}>
                <coneGeometry args={[0.16, 0.38, 12]} />
                <meshStandardMaterial color={V52_COLORS.waterGlow} emissive={V52_COLORS.waterBright} emissiveIntensity={0.65} />
              </mesh>
              <mesh position={[0, -0.05, 0]}>
                <cylinderGeometry args={[0.065, 0.065, 0.36, 10]} />
                <meshStandardMaterial color={V52_COLORS.waterGlow} emissive={V52_COLORS.waterBright} emissiveIntensity={0.65} />
              </mesh>
            </group>
          </group>
        ))}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 4 · Side-Angle Close-Up: Semen Jadi Pasir & Blok Copot       */
/* ------------------------------------------------------------------ */
export const S4CrumbleDetach3D: React.FC<{ frame: number }> = ({ frame }) => {
  const hebelTex = getHebelTexture();
  const dryTex = getDrySandMortarTexture();
  const wetTex = getThickCementTexture();

  const dryT = ease(frame, V52_CUES.S4_DRY_START, V52_CUES.S4_CRUMBLE_START);
  const crumbleT = easeOut(frame, V52_CUES.S4_CRUMBLE_START, V52_SCENES.S5_ASSEMBLY_MORTAR.start - 6);
  const detachT = easeBounce(frame, V52_CUES.S4_DETACH_START, V52_CUES.S4_DETACH_START + 28);

  const grains = useMemo(() => {
    const r = seededRand(5247);
    return Array.from({ length: 44 }).map(() => ({
      x: (r() - 0.5) * 4.5,
      z: 0.72 + (r() - 0.5) * 0.45,
      vx: (r() - 0.5) * 0.85,
      vz: 0.35 + r() * 0.75,
      delay: r() * 0.42,
      size: 0.055 + r() * 0.075,
      rot: r() * 6,
    }));
  }, []);

  return (
    <group>
      <StudioFloor />

      {/* Plinth dasar studio */}
      <mesh position={[0, 0.14, 0]} receiveShadow>
        <boxGeometry args={[5.8, 0.28, 3.0]} />
        <meshStandardMaterial color="#FEE2E2" roughness={0.78} />
      </mesh>

      {/* Blok hebel BAWAH */}
      <mesh position={[0, 0.95, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.6, 1.34, 1.45]} />
        <meshStandardMaterial map={hebelTex} color="#F5F2EA" roughness={0.9} />
      </mesh>

      {/* Lapisan semen di tengah mengering pucat berdebu & retak rapuh */}
      <group position={[0, 1.84, 0]}>
        <ThickMartabakMortar
          width={4.65}
          height={0.44 * (1 - crumbleT * 0.16)}
          depth={1.45}
          y={0}
          dryAmount={0.35 + dryT * 0.65}
          scaleX={1 - crumbleT * 0.06}
          seed={5242}
        />
        {/* Retak gelap di sambungan semen kering */}
        {dryT > 0.3 && (
          <mesh position={[0, 0, 0.82]} rotation={[0, 0, 0.04]}>
            <boxGeometry args={[4.5, 0.08 + crumbleT * 0.1, 0.04]} />
            <meshBasicMaterial color="#443728" />
          </mesh>
        )}
      </group>

      {/* Blok hebel ATAS terlepas miring mudah copot! */}
      <group
        position={[detachT * 0.72, 2.74 + detachT * 0.42, detachT * 0.36]}
        rotation={[detachT * 0.12, -detachT * 0.08, -detachT * 0.18]}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[4.6, 1.34, 1.45]} />
          <meshStandardMaterial
            map={detachT > 0.2 ? getHebelCrackedTexture() : hebelTex}
            color="#F7F5EE"
            roughness={0.9}
          />
        </mesh>
      </group>

      {/* Butiran pasir rapuh rontok jatuh ke lantai */}
      {crumbleT > 0.02 &&
        grains.map((g, i) => {
          const t = Math.max(0, Math.min(1, (crumbleT - g.delay) / (1 - g.delay)));
          if (t <= 0) return null;
          const py = Math.max(0.32, 1.84 - t * t * 2.1);
          return (
            <mesh
              key={i}
              position={[g.x + g.vx * t, py, g.z + g.vz * t]}
              rotation={[t * g.rot, t * g.rot * 0.8, 0]}
            >
              <dodecahedronGeometry args={[g.size, 0]} />
              <meshStandardMaterial
                map={i % 3 === 0 ? wetTex : dryTex}
                color={i % 2 === 0 ? '#C9B99B' : '#9E8E72'}
                roughness={0.98}
              />
            </mesh>
          );
        })}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 5 · Clean 3/4 Isometric Assembly: Mortar 3 mm + Roskam       */
/* ------------------------------------------------------------------ */
export const S5AssemblyMortar3D: React.FC<{ frame: number }> = ({ frame }) => {
  const hebelTex = getHebelTexture();
  const notchedTex = getNotchedMortarTexture();

  const mortarT = easeOut(frame, V52_CUES.S5_MORTAR_START, V52_CUES.S5_MORTAR_START + 26);
  const trowelT = ease(frame, V52_CUES.S5_TROWEL_START, V52_CUES.S5_TROWEL_END);
  const pressT = easeBounce(frame, V52_CUES.S5_PRESS_START, V52_CUES.S5_PRESS_END);

  const wallWidth = 4.9;
  const mortarX = -wallWidth * 0.5 + wallWidth * trowelT * 0.5;
  const showTrowel = frame >= V52_CUES.S5_TROWEL_START - 6 && frame <= V52_CUES.S5_TROWEL_END + 10;
  const trowelX = -wallWidth * 0.52 + wallWidth * 1.04 * trowelT;
  const topBlockY = interpolate(pressT, [0, 1], [3.85, 1.88]);

  return (
    <group>
      <StudioFloor />

      {/* Plinth dasar studio terang hijau lembut */}
      <mesh position={[0, 0.14, 0]} receiveShadow>
        <boxGeometry args={[5.9, 0.28, 3.0]} />
        <meshStandardMaterial color="#DCFCE7" roughness={0.76} />
      </mesh>

      {/* Course bawah: 2 blok hebel putih bersih rapi */}
      <mesh position={[-1.24, 0.82, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.44, 1.08, 1.45]} />
        <meshStandardMaterial map={hebelTex} color="#FAF9F5" roughness={0.86} />
      </mesh>
      {/* Sambungan tipis 3 mm vertikal presisi */}
      <mesh position={[0, 0.82, 0]}>
        <boxGeometry args={[0.045, 1.08, 1.46]} />
        <meshStandardMaterial color={V52_COLORS.mortarFresh} roughness={0.72} />
      </mesh>
      <mesh position={[1.24, 0.82, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.44, 1.08, 1.45]} />
        <meshStandardMaterial map={hebelTex} color="#FAF9F5" roughness={0.86} />
      </mesh>

      {/* Lapisan mortar perekat khusus tipis 3 mm */}
      {frame >= V52_CUES.S5_MORTAR_START && (
        <mesh
          position={[-wallWidth * 0.5 + (wallWidth * mortarT) * 0.5, 1.385, 0]}
          receiveShadow
        >
          <boxGeometry args={[Math.max(0.05, wallWidth * mortarT), 0.052, 1.46]} />
          <meshStandardMaterial color="#64748B" roughness={0.74} />
        </mesh>
      )}

      {/* Alur sisir paralel 3D di belakang sapuan Roskam Bergigi! */}
      {frame >= V52_CUES.S5_TROWEL_START && trowelT > 0.02 && (
        <group position={[mortarX, 1.425, 0]}>
          {Array.from({ length: 7 }).map((_, idx) => {
            const z = -0.58 + (1.16 * idx) / 6;
            return (
              <mesh key={idx} position={[0, 0, z]} receiveShadow>
                <boxGeometry args={[Math.max(0.05, wallWidth * trowelT), 0.036, 0.085]} />
                <meshStandardMaterial map={notchedTex} color="#475569" roughness={0.72} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* Model 3D Roskam Bergigi (Notched Trowel) menyapu mulus kiri -> kanan */}
      {showTrowel && (
        <NotchedTrowel3D
          position={[trowelX, 1.48, 0]}
          rotation={[0, 0, -0.34]}
        />
      )}

      {/* Blok hebel ATAS turun menempel rata penuh tanpa rongga! */}
      {frame >= V52_CUES.S5_PRESS_START - 4 && (
        <group position={[0, topBlockY, 0]}>
          <mesh position={[-1.24, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.44, 0.94, 1.45]} />
            <meshStandardMaterial map={hebelTex} color="#FAF9F5" roughness={0.86} />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.045, 0.94, 1.46]} />
            <meshStandardMaterial color={V52_COLORS.mortarFresh} roughness={0.72} />
          </mesh>
          <mesh position={[1.24, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.44, 0.94, 1.45]} />
            <meshStandardMaterial map={hebelTex} color="#FAF9F5" roughness={0.86} />
          </mesh>
        </group>
      )}

      {/* Halo hijau tipis saat sudah menempel penuh presisi */}
      {pressT > 0.75 && (
        <mesh position={[0, 1.385, 0.76]}>
          <boxGeometry args={[5.02, 0.09, 0.04]} />
          <meshBasicMaterial color={V52_COLORS.ok} transparent opacity={0.85} />
        </mesh>
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 6 · Dynamic Orbit Komparasi 2 Dinding Hebel Berdampingan     */
/* ------------------------------------------------------------------ */
export const S6OrbitCompare3D: React.FC<{ frame: number }> = ({ frame }) => {
  const hebelTex = getHebelTexture();
  const crackedTex = getHebelCrackedTexture();
  const pulse = 1 + Math.sin(frame * 0.22) * 0.04;

  return (
    <group>
      <StudioFloor />

      {/* === KIRI: SEMEN BIASA 💀 (Tebal martabak, retak, rontok, copot!) === */}
      <group position={[-2.35, 0, 0]}>
        <mesh position={[0, 0.14, 0]} receiveShadow castShadow>
          <boxGeometry args={[3.9, 0.28, 2.7]} />
          <meshStandardMaterial color="#FEE2E2" roughness={0.78} />
        </mesh>

        {/* Bawah */}
        <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.2, 0.96, 1.2]} />
          <meshStandardMaterial map={crackedTex} color="#EFECE3" roughness={0.92} />
        </mesh>
        {/* Adukan tebal kering pucat */}
        <ThickMartabakMortar width={3.25} height={0.32} depth={1.2} y={1.42} dryAmount={0.9} seed={5261} />
        {/* Atas agak miring copot */}
        <group position={[0.16, 2.08, 0.08]} rotation={[0.04, 0, -0.07]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[3.2, 0.96, 1.2]} />
            <meshStandardMaterial map={crackedTex} color="#EFECE3" roughness={0.92} />
          </mesh>
        </group>

        <CrackLines3D z={0.64} progress={0.95} scale={0.72} />

        {/* Aura bahaya merah di dasar */}
        <mesh position={[0, 0.3, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[pulse, pulse, 1]}>
          <ringGeometry args={[1.55, 1.76, 32]} />
          <meshBasicMaterial color="#EF4444" transparent opacity={0.5} />
        </mesh>
      </group>

      {/* === KANAN: MORTAR KHUSUS ✅ (Tipis 3 mm presisi, rapi & solid!) === */}
      <group position={[2.35, 0, 0]}>
        <mesh position={[0, 0.14, 0]} receiveShadow castShadow>
          <boxGeometry args={[3.9, 0.28, 2.7]} />
          <meshStandardMaterial color="#DCFCE7" roughness={0.78} />
        </mesh>

        {/* 3 lapis blok hebel presisi dengan siar mortar tipis 3 mm */}
        {[0.74, 1.54, 2.34].map((cy, idx) => (
          <group key={idx}>
            <mesh position={[0, cy, 0]} castShadow receiveShadow>
              <boxGeometry args={[3.2, 0.76, 1.2]} />
              <meshStandardMaterial map={hebelTex} color="#FAF9F5" roughness={0.85} />
            </mesh>
            {idx < 2 && (
              <mesh position={[0, cy + 0.4, 0]}>
                <boxGeometry args={[3.22, 0.045, 1.22]} />
                <meshStandardMaterial color={V52_COLORS.mortarFresh} roughness={0.72} />
              </mesh>
            )}
          </group>
        ))}

        {/* Garis aksen hijau rapi di dasar */}
        <mesh position={[0, 0.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.55, 1.74, 32]} />
          <meshBasicMaterial color="#22C55E" transparent opacity={0.45} />
        </mesh>
      </group>
    </group>
  );
};
