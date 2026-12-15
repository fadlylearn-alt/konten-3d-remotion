import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getConcreteTexture,
  getElastomerTexture,
  getSteelPlateTexture,
  getTowerFacadeTexture,
} from './textures';
import { QUAKE } from './timeline';

/* ------------------------------------------------------------------ */
/* 1. Gedung Modern 11-Lantai di atas Pelat Dasar Isolasi              */
/* ------------------------------------------------------------------ */
export const ModernBuilding3D: React.FC<{
  shiftX: number;
  tiltZ?: number;
  scale?: number;
  cracked?: number;
}> = ({ shiftX, tiltZ = 0, scale = 1, cracked = 0 }) => {
  const facadeTex = getTowerFacadeTexture();
  const concreteTex = getConcreteTexture();

  return (
    <group position={[shiftX, 0, 0]} rotation={[0, 0, tiltZ]} scale={scale}>
      {/* Pelat Beton Dasar Gedung (y = -0.4 .. +0.12) di atas bantalan */}
      <mesh position={[0, -0.14, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.8, 0.52, 4.2]} />
        <meshStandardMaterial map={concreteTex} roughness={0.85} />
      </mesh>

      {/* Podium Lantai 1-2 */}
      <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.1, 2.05, 3.6]} />
        <meshStandardMaterial map={facadeTex} roughness={0.45} metalness={0.2} />
      </mesh>

      {/* Menara Utama Lantai 3-9 */}
      <mesh position={[0, 5.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.0, 6.5, 3.1]} />
        <meshStandardMaterial map={facadeTex} roughness={0.4} metalness={0.25} />
      </mesh>

      {/* Mahkota Lantai 10-11 + Antena Atap */}
      <mesh position={[0, 9.75, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.9, 2.2, 2.5]} />
        <meshStandardMaterial map={facadeTex} roughness={0.38} metalness={0.28} />
      </mesh>
      <mesh position={[0, 11.0, 0]}>
        <boxGeometry args={[4.1, 0.25, 2.65]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.5} />
      </mesh>
      <mesh position={[0, 12.1, 0]}>
        <cylinderGeometry args={[0.05, 0.12, 2.0, 8]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.6} />
      </mesh>

      {/* Retakan Merah (khusus panel atas Scene 2 pondasi kaku) */}
      {cracked > 0.05 &&
        [
          [-1.3, 3.5, 1.58, 0.55],
          [0.9, 5.2, 1.58, -0.6],
          [-0.4, 7.2, 1.58, 0.45],
        ].map(([cx, cy, cz, rot], i) => (
          <mesh key={i} position={[cx, cy, cz]} rotation={[0, 0, rot]} scale={[cracked, 1, 1]}>
            <boxGeometry args={[2.1, 0.14, 0.06]} />
            <meshBasicMaterial color="#EF4444" />
          </mesh>
        ))}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* 2. Deretan Bantalan Karet-Baja + Cutaway Hero Bearing dengan Timbal */
/* ------------------------------------------------------------------ */
export interface BearingsRowProps {
  frame: number;
  bottomShiftX: number;
  topShiftX: number;
  explodeHero: number;     // 0..1 memisahkan lapisan baja & karet secara vertikal (Scene 4)
  leadHeatGlow: number;    // 0..1 pendaran panas amber pada inti timbal (Scene 5-6)
  showHeatParticles: boolean;
}

export const IsolationBearings3D: React.FC<BearingsRowProps> = ({
  frame,
  bottomShiftX,
  topShiftX,
  explodeHero,
  leadHeatGlow,
  showHeatParticles,
}) => {
  const rubberTex = getElastomerTexture();
  const steelTex = getSteelPlateTexture();

  // 4 posisi bantalan lainnya (-2.6, -1.3, +1.3, +2.6) + Hero Cutaway di tengah (x = 0)
  const sideXs = [-2.55, -1.28, 1.28, 2.55];
  const layerCount = 9; // selang-seling karet (genap) dan baja (ganjil)
  const totalH = QUAKE.BEARING_TOP_Y - QUAKE.BEARING_BASE_Y; // 1.5

  // Partikel energi panas naik dari inti timbal (Scene 5)
  const heatGeo = useMemo(() => {
    const count = 44;
    const pos = new Float32Array(count * 3);
    const phase = (frame * 0.07) % 1;
    for (let i = 0; i < count; i++) {
      const t = ((i / count) + phase) % 1;
      const a = (i / count) * Math.PI * 2;
      const r = 0.25 + t * 0.55;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = QUAKE.BEARING_BASE_Y + 0.25 + t * 1.45;
      pos[i * 3 + 2] = 0.75 + Math.sin(a) * 0.3;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geo;
  }, [frame]);

  return (
    <group>
      {/* Pelat Pondasi Bawah yang bergeser penuh bersama tanah */}
      <mesh position={[bottomShiftX, QUAKE.CHAMBER_FLOOR_Y + 0.15, 0]} receiveShadow>
        <boxGeometry args={[7.2, 0.3, 4.4]} />
        <meshStandardMaterial color="#64748B" roughness={0.9} />
      </mesh>

      {/* Bantalan Elastomer Karet-Baja Kiri & Kanan (melentur selaras geseran tanah vs gedung) */}
      {sideXs.map((bx) => (
        <group key={bx}>
          {Array.from({ length: layerCount }).map((_, li) => {
            const frac = (li + 0.5) / layerCount;
            const lx = bx + bottomShiftX + (topShiftX - bottomShiftX) * frac;
            const ly = QUAKE.BEARING_BASE_Y + frac * totalH;
            const isSteel = li % 2 === 1;
            return (
              <mesh key={li} position={[lx, ly, 0.9]}>
                <cylinderGeometry args={[0.42, 0.42, totalH / layerCount - 0.015, 16]} />
                <meshStandardMaterial
                  map={isSteel ? steelTex : rubberTex}
                  roughness={isSteel ? 0.3 : 0.75}
                  metalness={isSteel ? 0.65 : 0.05}
                />
              </mesh>
            );
          })}
        </group>
      ))}

      {/* HERO CUTAWAY BEARING di Tengah (x = 0, z = +1.15) — terbelah separuh agar inti timbal tampak jelas! */}
      <group position={[0, 0, 1.15]}>
        {/* Lapisan luar terbelah (thetaStart = PI/2, thetaLength = PI -> hadap belakang agar dalamnya terbuka ke kamera +Z!) */}
        {Array.from({ length: layerCount }).map((_, li) => {
          const frac = (li + 0.5) / layerCount;
          const explodeOffset = explodeHero * (frac - 0.5) * 0.95;
          const lx = bottomShiftX + (topShiftX - bottomShiftX) * frac;
          const ly = QUAKE.BEARING_BASE_Y + frac * totalH + explodeOffset;
          const isSteel = li % 2 === 1;

          return (
            <mesh key={li} position={[lx, ly, 0]}>
              <cylinderGeometry
                args={[0.56, 0.56, (totalH / layerCount) * 0.88, 24, 1, false, Math.PI / 2, Math.PI]}
              />
              <meshStandardMaterial
                map={isSteel ? steelTex : rubberTex}
                roughness={isSteel ? 0.25 : 0.75}
                metalness={isSteel ? 0.7 : 0.05}
                side={THREE.DoubleSide}
              />
            </mesh>
          );
        })}

        {/* Inti Timbal Padat di Tengah (Lead Core) ikut melentur dan berpendar panas oranye-amber */}
        {Array.from({ length: 7 }).map((_, si) => {
          const frac = (si + 0.5) / 7;
          const lx = bottomShiftX + (topShiftX - bottomShiftX) * frac;
          const ly = QUAKE.BEARING_BASE_Y + frac * totalH;
          return (
            <mesh key={si} position={[lx, ly, 0.06]}>
              <cylinderGeometry args={[0.2, 0.2, totalH / 7 + 0.02, 16]} />
              <meshStandardMaterial
                color={leadHeatGlow > 0.2 ? '#F59E0B' : '#94A3B8'}
                emissive="#EA580C"
                emissiveIntensity={leadHeatGlow * 0.85}
                metalness={0.6}
                roughness={0.3}
              />
            </mesh>
          );
        })}

        {/* Partikel Energi Panas Keluar dari Inti Timbal (Scene 5) */}
        {showHeatParticles && (
          <points geometry={heatGeo}>
            <pointsMaterial color="#FB923C" size={0.14} transparent opacity={0.92} depthWrite={false} />
          </points>
        )}
      </group>
    </group>
  );
};
