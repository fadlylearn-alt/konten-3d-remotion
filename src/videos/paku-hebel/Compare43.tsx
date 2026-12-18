import React from 'react';
import * as THREE from 'three';
import { getHebelTexture, getSkyTexture, V43_COLORS } from './textures';
import { FischerSleeve, ForceArrow, PlainNail, SteelScrew } from './World3D';

interface Compare43Props {
  frame: number;
  /** 0..1 paku polos tercabut dari lubang remuk (panel atas) */
  topProgress: number;
  /** 0..1 fischer + sekrup mekar mengunci (panel bawah) */
  botProgress: number;
}

/**
 * Scene 2 — Split-screen Atas/Bawah:
 * Atas  : PAKU POLOS (mudah copot, lubang remuk)
 * Bawah : FISCHER + SEKRUP (mekar mengunci kuat di 4 sisi)
 */
export const Compare43: React.FC<Compare43Props> = ({ frame, topProgress, botProgress }) => {
  const hebelTex = getHebelTexture();
  const skyTex = getSkyTexture();
  const exp = 0.2 + 0.8 * botProgress;

  return (
    <group>
      {/* Latar studio */}
      <mesh position={[0, 0, -14]}>
        <planeGeometry args={[42, 46]} />
        <meshBasicMaterial map={skyTex} />
      </mesh>

      {/* ============================= PANEL ATAS: PAKU POLOS ============================= */}
      <group position={[0, 2.08, -0.4]}>
        <mesh position={[0, -1.32, 0]} castShadow receiveShadow>
          <boxGeometry args={[7.4, 0.54, 1.4]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.02, -0.2]} castShadow receiveShadow>
          <boxGeometry args={[6.8, 2.16, 0.5]} />
          <meshStandardMaterial map={hebelTex} roughness={0.95} />
        </mesh>
        {/* Lubang remuk */}
        <mesh position={[0.05, 0.2, 0.06]}>
          <ringGeometry args={[0.12, 0.3 + topProgress * 0.12, 30]} />
          <meshBasicMaterial color="#111827" side={THREE.DoubleSide} transparent opacity={0.92} />
        </mesh>
        <mesh position={[0.05, 0.2, 0.07]}>
          <ringGeometry args={[0.34, 0.39, 36]} />
          <meshBasicMaterial
            color={V43_COLORS.danger}
            side={THREE.DoubleSide}
            transparent
            opacity={0.55 + Math.sin(frame * 0.14) * 0.25}
          />
        </mesh>
        {/* Paku polos tercabut & melorot */}
        <group
          position={[0.05, 0.2 - topProgress * 0.26, 0.28 + topProgress * 1.05]}
          rotation={[0, 0, -topProgress * 0.48]}
          scale={1.25}
        >
          <PlainNail />
        </group>
        {/* serpihan runtuh */}
        {Array.from({ length: 7 }).map((_, i) => {
          const cyc = (frame * 1.5 + i * 23) % 120;
          const y = 0.1 - cyc / 100;
          const x = (i - 3) * 0.22;
          return (
            <mesh key={`cmp-debris-${i}`} position={[x, y, 0.4]} rotation={[frame * 0.05 + i, i, 0]}>
              <boxGeometry args={[0.07, 0.06, 0.06]} />
              <meshStandardMaterial color="#C9C7BD" roughness={1} />
            </mesh>
          );
        })}
      </group>

      {/* ============================= PANEL BAWAH: FISCHER + SEKRUP ============================= */}
      <group position={[0, -2.08, -0.4]}>
        <mesh position={[0, -1.32, 0]} castShadow receiveShadow>
          <boxGeometry args={[7.4, 0.54, 1.4]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.02, -0.2]} castShadow receiveShadow>
          <boxGeometry args={[6.8, 2.16, 0.5]} />
          <meshStandardMaterial map={hebelTex} roughness={0.95} />
        </mesh>
        {/* Lubang bor presisi + cincin cyan */}
        <mesh position={[-0.2, 0.16, 0.06]}>
          <ringGeometry args={[0.14, 0.23, 28]} />
          <meshBasicMaterial color="#111827" side={THREE.DoubleSide} transparent opacity={0.9} />
        </mesh>
        <mesh position={[-0.2, 0.16, 0.075]}>
          <ringGeometry args={[0.3, 0.35, 36]} />
          <meshBasicMaterial
            color={V43_COLORS.cyanBright}
            side={THREE.DoubleSide}
            transparent
            opacity={0.5 + Math.sin(frame * 0.12 + 0.8) * 0.25}
          />
        </mesh>
        {/* Assembly fischer + sekrup */}
        <group position={[-0.2, 0.16, -0.42]} scale={1.25}>
          <FischerSleeve expansion={exp} />
          <group position={[0, 0, 0.06 + (1 - botProgress) * 0.9]} rotation={[0, 0, frame * 0.4]}>
            <SteelScrew />
          </group>
          {[45, 135, 225, 315].map((deg, i) => {
            const a = (deg * Math.PI) / 180;
            const r = 0.34 + botProgress * 0.1;
            return (
              <ForceArrow
                key={`cmp-arrow-${deg}`}
                position={[Math.cos(a) * r, Math.sin(a) * r, 0.46]}
                rotationZ={a - Math.PI / 2}
                length={0.26 + botProgress * 0.36}
                color={i % 2 === 0 ? V43_COLORS.cyanBright : V43_COLORS.amber2}
                opacity={Math.min(1, botProgress * 1.2) * 0.9}
              />
            );
          })}
        </group>
      </group>
    </group>
  );
};
