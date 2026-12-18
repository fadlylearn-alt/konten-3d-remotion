import React from 'react';
import * as THREE from 'three';
import {
  getCeramicTileTexture,
  getConcreteTexture,
  getSkyTexture,
  getSoilTexture,
  getWallPlasterTexture,
  V44_COLORS,
} from './textures';
import { CarpenterSquare3D } from './CarpenterSquare3D';

interface Compare44Props {
  frame: number;
  /** 0..1 barisan keramik melenceng menabrak dinding ujung (panel atas) */
  topProgress: number;
  /** 0..1 kunci siku 90° + ubin sejajar mulus (panel bawah) */
  botProgress: number;
}

/**
 * Scene 2 — Split-Screen Atas/Bawah:
 * Atas  : KIRA-KIRA MATA (barisan keramik melenceng menabrak dinding ujung, boros potongan segitiga)
 * Bawah : KUNCI SIKU 90° (barisan ubin sejajar mulus di keempat sisi)
 */
export const Compare44: React.FC<Compare44Props> = ({ frame, topProgress, botProgress }) => {
  const skyTex = getSkyTexture();
  const tileTex0 = getCeramicTileTexture(0);
  const tileTex1 = getCeramicTileTexture(1);
  const concreteTex = getConcreteTexture();
  const soilTex = getSoilTexture();
  const wallTex = getWallPlasterTexture();

  const cols = 5;
  const rows = 3;
  const tileW = 1.02;
  const tileD = 0.92;
  const gap = 0.04;

  const pulseErr = 0.52 + Math.sin(frame * 0.16) * 0.28;
  const pulseOk = 0.6 + Math.sin(frame * 0.12 + 0.8) * 0.24;

  return (
    <group>
      {/* Latar studio */}
      <mesh position={[0, 0, -16]}>
        <planeGeometry args={[44, 48]} />
        <meshBasicMaterial map={skyTex} />
      </mesh>

      {/* ============================= PANEL ATAS: KIRA-KIRA MATA ============================= */}
      <group position={[0, 2.35, -0.4]} rotation={[0.42, -0.18, 0]}>
        {/* Blok cutaway dalam: tanah + beton cor */}
        <mesh position={[0, -0.78, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.6, 0.9, 3.6]} />
          <meshStandardMaterial map={soilTex} roughness={0.95} />
        </mesh>
        <mesh position={[0, -0.16, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.6, 0.34, 3.6]} />
          <meshStandardMaterial map={concreteTex} roughness={0.88} />
        </mesh>

        {/* Dinding belakang & dinding ujung kanan */}
        <mesh position={[0, 0.72, -1.68]} castShadow receiveShadow>
          <boxGeometry args={[6.6, 1.45, 0.24]} />
          <meshStandardMaterial map={wallTex} roughness={0.85} />
        </mesh>
        <mesh position={[3.18, 0.72, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 1.45, 3.6]} />
          <meshStandardMaterial map={wallTex} roughness={0.85} />
        </mesh>

        {/* Barisan keramik miring (~8.5 deg agar langsung terlihat jelas melenceng menabrak dinding ujung) */}
        <group position={[-2.25, 0.05, -1.0]} rotation={[0, 0.145 * Math.min(1, 0.35 + topProgress * 0.65), 0]}>
          {Array.from({ length: rows }).map((_, r) =>
            Array.from({ length: cols }).map((__, c) => {
              const idx = r * cols + c;
              const reveal = THREE.MathUtils.clamp(topProgress * 2.2 - idx * 0.06, 0, 1);
              if (reveal <= 0.02) return null;
              const isEdgeCrash = c === cols - 1;
              return (
                <mesh
                  key={`top-tile-${r}-${c}`}
                  position={[c * (tileW + gap), (1 - reveal) * 0.35, r * (tileD + gap)]}
                  castShadow
                  receiveShadow
                >
                  <boxGeometry args={[tileW, 0.07, tileD]} />
                  <meshStandardMaterial
                    map={idx % 2 === 0 ? tileTex0 : tileTex1}
                    color={isEdgeCrash ? '#FCA5A5' : '#F3F0EA'}
                    roughness={0.25}
                  />
                </mesh>
              );
            }),
          )}
        </group>

        {/* Sorotan merah segitiga menceng di dinding ujung kanan */}
        <mesh position={[2.82, 0.11, 0.15]} rotation={[-Math.PI / 2, 0, 0.14]}>
          <planeGeometry args={[0.62, 2.9]} />
          <meshBasicMaterial color={V44_COLORS.danger} transparent opacity={pulseErr * topProgress} />
        </mesh>

        {/* Potongan keramik sisa patah / terbuang */}
        {Array.from({ length: 5 }).map((_, i) => (
          <mesh
            key={`scrap-${i}`}
            position={[2.4 + (i % 2) * 0.25, 0.14 + i * 0.04, -1.1 + i * 0.45]}
            rotation={[0.2 * i, 0.45 * i, 0.3]}
            castShadow
          >
            <boxGeometry args={[0.28, 0.05, 0.48]} />
            <meshStandardMaterial color="#EF4444" roughness={0.5} />
          </mesh>
        ))}
      </group>

      {/* ============================= PANEL BAWAH: KUNCI SIKU 90° ============================= */}
      <group position={[0, -2.55, -0.4]} rotation={[0.42, -0.18, 0]}>
        {/* Blok cutaway dalam: tanah + beton cor */}
        <mesh position={[0, -0.78, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.6, 0.9, 3.6]} />
          <meshStandardMaterial map={soilTex} roughness={0.95} />
        </mesh>
        <mesh position={[0, -0.16, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.6, 0.34, 3.6]} />
          <meshStandardMaterial map={concreteTex} roughness={0.88} />
        </mesh>

        {/* Dinding belakang & dinding ujung kanan */}
        <mesh position={[0, 0.72, -1.68]} castShadow receiveShadow>
          <boxGeometry args={[6.6, 1.45, 0.24]} />
          <meshStandardMaterial map={wallTex} roughness={0.85} />
        </mesh>
        <mesh position={[3.18, 0.72, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 1.45, 3.6]} />
          <meshStandardMaterial map={wallTex} roughness={0.85} />
        </mesh>

        {/* Garis laser patokan 90° cyan-hijau */}
        <mesh position={[-0.05, 0.03, -1.48]}>
          <boxGeometry args={[5.8, 0.03, 0.045]} />
          <meshBasicMaterial color={V44_COLORS.cyanBright} transparent opacity={0.55 + botProgress * 0.45} />
        </mesh>
        <mesh position={[-2.92, 0.03, 0.0]}>
          <boxGeometry args={[0.045, 0.03, 2.95]} />
          <meshBasicMaterial color={V44_COLORS.ok} transparent opacity={0.55 + botProgress * 0.45} />
        </mesh>

        {/* Penggaris Siku Aluminium mengunci sudut awal */}
        <group position={[-2.82, 0.16, -1.44]} scale={0.72}>
          <CarpenterSquare3D highlightLaser />
        </group>

        {/* Barisan keramik sejajar lurus sempurna */}
        <group position={[-2.32, 0.05, -0.98]}>
          {Array.from({ length: rows }).map((_, r) =>
            Array.from({ length: cols }).map((__, c) => {
              const idx = r * cols + c;
              const reveal = THREE.MathUtils.clamp(botProgress * 2.1 - idx * 0.055, 0, 1);
              if (reveal <= 0.02) return null;
              return (
                <mesh
                  key={`bot-tile-${r}-${c}`}
                  position={[c * (tileW + gap), (1 - reveal) * 0.35, r * (tileD + gap)]}
                  castShadow
                  receiveShadow
                >
                  <boxGeometry args={[tileW, 0.07, tileD]} />
                  <meshStandardMaterial
                    map={idx % 2 === 0 ? tileTex0 : tileTex1}
                    color="#F8FAFC"
                    roughness={0.2}
                    metalness={0.05}
                  />
                </mesh>
              );
            }),
          )}
        </group>

        {/* Garis hijau tanda sejajar presisi di dinding ujung */}
        <mesh position={[2.92, 0.07, 0.0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.14, 2.9]} />
          <meshBasicMaterial color={V44_COLORS.ok} transparent opacity={pulseOk * botProgress} />
        </mesh>
      </group>
    </group>
  );
};
