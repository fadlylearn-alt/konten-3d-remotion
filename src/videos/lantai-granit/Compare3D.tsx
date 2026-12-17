import React from 'react';
import { Leveler3D } from './Leveler3D';
import {
  getConcreteSlabTexture,
  getGraniteTexture,
  getMortarTexture,
  getNotchedMortarTexture,
  getSoilTexture,
  V38_COLORS,
} from './textures';

/**
 * Scene 2 — Perbandingan Split-Screen Atas vs Bawah:
 * - Panel atas : ADUKAN TOTOL (rongga gelap kosong di bawah ubin, tanpa nat, mulai terangkat)
 * - Panel bawah: FULL BED + PERATA (perekat penuh bergerigi, celah nat seragam + alat perata)
 */
export interface Compare3DProps {
  frame: number;
  /** 0..1 — rongga menyala merah & ubin mulai melengkung naik ("bom waktu") */
  badStress: number;
  /** 0..1 — fokus ke panel bawah (alat perata mengunci rata sempurna) */
  goodFocus: number;
}

const PANEL_W = 8.4;
const PANEL_D = 2.6;
const TOP_SLAB_Y = 3.2;
const BOTTOM_SLAB_Y = -1.7;

const SubLayers: React.FC<{ slabTopY: number }> = ({ slabTopY }) => {
  const concreteTex = getConcreteSlabTexture();
  const soilTex = getSoilTexture();
  return (
    <group>
      {/* Pelat beton struktur */}
      <mesh position={[0, slabTopY - 0.55, -PANEL_D / 2]} receiveShadow>
        <boxGeometry args={[PANEL_W, 1.1, PANEL_D]} />
        <meshStandardMaterial map={concreteTex} roughness={0.88} />
      </mesh>
      {/* Besi tulangan tampak pada sisi cutaway */}
      {[-3.2, -1.6, 0, 1.6, 3.2].map((rx, i) => (
        <mesh key={`rebar-${i}`} position={[rx, slabTopY - 0.55, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.08, 12]} />
          <meshStandardMaterial color={V38_COLORS.rebar} metalness={0.75} roughness={0.3} />
        </mesh>
      ))}
      {/* Lapisan tanah padat bawah */}
      <mesh position={[0, slabTopY - 1.85, -PANEL_D / 2]} receiveShadow>
        <boxGeometry args={[PANEL_W, 1.5, PANEL_D]} />
        <meshStandardMaterial map={soilTex} roughness={0.96} />
      </mesh>
    </group>
  );
};

export const Compare3D: React.FC<Compare3DProps> = ({ frame, badStress, goodFocus }) => {
  const graniteA = getGraniteTexture(0);
  const graniteB = getGraniteTexture(1);
  const mortarTex = getMortarTexture();
  const notchedTex = getNotchedMortarTexture();

  const badLift = badStress * 0.26;
  const badTilt = badStress * 0.095;
  const voidPulse = 0.4 + Math.sin(frame * 0.22) * 0.25;

  const tileW = 3.8;
  const tileH = 0.22;

  return (
    <group>
      {/* ============================================================ */}
      {/* PANEL ATAS: ADUKAN TOTOL (TANPA NAT)                         */}
      {/* ============================================================ */}
      <SubLayers slabTopY={TOP_SLAB_Y} />

      {/* Gundukan adukan semen ditotol terpisah (menyisakan rongga gelap) */}
      {[-3.1, -1.1, 1.1, 3.1].map((mx, i) => (
        <mesh key={`totol-${i}`} position={[mx, TOP_SLAB_Y + 0.14, -PANEL_D / 2]} castShadow>
          <cylinderGeometry args={[0.52, 0.68, 0.28, 18]} />
          <meshStandardMaterial map={mortarTex} roughness={0.95} />
        </mesh>
      ))}

      {/* Rongga udara kosong gelap + glow peringatan */}
      {[-2.1, 0, 2.1].map((vx, i) => (
        <mesh key={`void-${i}`} position={[vx, TOP_SLAB_Y + 0.13, -PANEL_D / 2 + 0.1]}>
          <boxGeometry args={[0.92, 0.22, PANEL_D * 0.72]} />
          <meshStandardMaterial
            color="#1A0909"
            emissive={V38_COLORS.danger}
            emissiveIntensity={badStress * voidPulse * 1.1 + 0.15}
            transparent
            opacity={0.78}
          />
        </mesh>
      ))}

      {/* Dua ubin granit rapat tanpa celah nat -> mulai terangkat akibat tegangan */}
      <group position={[-tileW / 2 - 0.005, TOP_SLAB_Y + 0.39 + badLift * 0.5, -PANEL_D / 2]} rotation={[0, 0, badTilt]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[tileW, tileH, PANEL_D * 0.92]} />
          <meshStandardMaterial map={graniteA} roughness={0.16} metalness={0.08} />
        </mesh>
      </group>
      <group position={[tileW / 2 + 0.005, TOP_SLAB_Y + 0.39 + badLift * 0.5, -PANEL_D / 2]} rotation={[0, 0, -badTilt]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[tileW, tileH, PANEL_D * 0.92]} />
          <meshStandardMaterial map={graniteB} roughness={0.16} metalness={0.08} />
        </mesh>
      </group>

      {/* ============================================================ */}
      {/* PANEL BAWAH: FULL BED BERGERIGI + ALAT PERATA                */}
      {/* ============================================================ */}
      <SubLayers slabTopY={BOTTOM_SLAB_Y} />

      {/* Lapisan perekat penuh bergerigi merata tanpa rongga */}
      <mesh position={[0, BOTTOM_SLAB_Y + 0.12, -PANEL_D / 2]} receiveShadow>
        <boxGeometry args={[PANEL_W * 0.96, 0.24, PANEL_D * 0.94]} />
        <meshStandardMaterial map={notchedTex} roughness={0.9} />
      </mesh>

      {/* Dua ubin granit duduk rata sempurna dengan celah nat seragam 2 mm */}
      <mesh position={[-tileW / 2 - 0.07, BOTTOM_SLAB_Y + 0.35, -PANEL_D / 2]} castShadow receiveShadow>
        <boxGeometry args={[tileW, tileH, PANEL_D * 0.92]} />
        <meshStandardMaterial
          map={graniteA}
          roughness={0.14}
          metalness={0.08}
          emissive={V38_COLORS.ok}
          emissiveIntensity={goodFocus * 0.06}
        />
      </mesh>
      <mesh position={[tileW / 2 + 0.07, BOTTOM_SLAB_Y + 0.35, -PANEL_D / 2]} castShadow receiveShadow>
        <boxGeometry args={[tileW, tileH, PANEL_D * 0.92]} />
        <meshStandardMaterial
          map={graniteB}
          roughness={0.14}
          metalness={0.08}
          emissive={V38_COLORS.ok}
          emissiveIntensity={goodFocus * 0.06}
        />
      </mesh>

      {/* Alat Perata Keramik mengunci celah sambungan */}
      <Leveler3D
        position={[0, BOTTOM_SLAB_Y + 0.46, -PANEL_D / 2 + 0.45]}
        scale={1.35}
        pinLockProgress={1}
        nutTightenProgress={0.5 + goodFocus * 0.5}
        highlight={goodFocus > 0.3}
      />
    </group>
  );
};
