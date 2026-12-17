import React, { useMemo } from 'react';
import {
  getBrickCutawayTexture,
  getDampMoldTexture,
  getFiberMeshTexture,
  getMembraneTexture,
  getPlasterTexture,
  getPorousConcreteTexture,
  V39_COLORS,
} from './textures';

/**
 * Scene 2 — Perbandingan Split-Screen Atas vs Bawah:
 * - Panel atas : BETON POLOS (hujan meresap lewat pori -> cat bawah menggelembung gelap & rembes)
 * - Panel bawah: LAPISAN MEMBRAN (membran elastomer + fiber utuh -> tetesan hujan memantul licin, cat bawah bersih)
 */
export interface Compare3DProps {
  frame: number;
  /** 0..1 — air merembes menembus dak & cat bawah menggelembung */
  badSeep: number;
  /** 0..1 — fokus ke panel bawah (tetesan air memantul licin) */
  goodFocus: number;
}

const PANEL_W = 8.4;
const PANEL_D = 2.6;
const TOP_SLAB_Y = 2.9;
const BOTTOM_SLAB_Y = -2.1;

const RoofWallSection: React.FC<{ slabTopY: number }> = ({ slabTopY }) => {
  const concreteTex = getPorousConcreteTexture();
  const plasterTex = getPlasterTexture();
  const brickTex = getBrickCutawayTexture();

  return (
    <group>
      {/* Dak beton bertulang atas */}
      <mesh position={[0, slabTopY - 0.45, -PANEL_D / 2]} castShadow receiveShadow>
        <boxGeometry args={[PANEL_W, 0.9, PANEL_D]} />
        <meshStandardMaterial map={concreteTex} roughness={0.88} />
      </mesh>
      {/* Plesteran acian atas dak */}
      <mesh position={[0, slabTopY + 0.06, -PANEL_D / 2]} receiveShadow>
        <boxGeometry args={[PANEL_W, 0.12, PANEL_D]} />
        <meshStandardMaterial map={plasterTex} roughness={0.82} />
      </mesh>
      {/* Besi tulangan tampak di potongan depan z = 0 */}
      {[-3.2, -1.6, 0, 1.6, 3.2].map((rx, i) => (
        <mesh key={`cmp-rebar-${i}`} position={[rx, slabTopY - 0.45, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.055, 0.055, 0.08, 12]} />
          <meshStandardMaterial color={V39_COLORS.rebarClean} metalness={0.78} roughness={0.28} />
        </mesh>
      ))}
      {/* Dinding bata cutaway di kiri & kanan */}
      <mesh position={[-PANEL_W / 2 + 0.45, slabTopY - 1.55, -PANEL_D / 2]} receiveShadow>
        <boxGeometry args={[0.9, 1.3, PANEL_D]} />
        <meshStandardMaterial map={brickTex} roughness={0.92} />
      </mesh>
      <mesh position={[PANEL_W / 2 - 0.45, slabTopY - 1.55, -PANEL_D / 2]} receiveShadow>
        <boxGeometry args={[0.9, 1.3, PANEL_D]} />
        <meshStandardMaterial map={brickTex} roughness={0.92} />
      </mesh>
      {/* Ruang dalam dinding belakang dicat terang */}
      <mesh position={[0, slabTopY - 1.55, -PANEL_D + 0.12]} receiveShadow>
        <boxGeometry args={[PANEL_W - 1.8, 1.3, 0.24]} />
        <meshStandardMaterial color={V39_COLORS.interiorPaint} roughness={0.72} />
      </mesh>
    </group>
  );
};

export const Compare3D: React.FC<Compare3DProps> = ({ frame, badSeep, goodFocus }) => {
  const dampTex = getDampMoldTexture();
  const membraneTex = getMembraneTexture();
  const fiberTex = getFiberMeshTexture();

  const rainDrops = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        x: -3.6 + (i % 8) * 1.02,
        z: -0.35 - Math.floor(i / 8) * 1.2,
        phase: i * 0.37,
      })),
    [],
  );

  const poreFlowStreams = useMemo(
    () => [-2.2, -0.9, 0.4, 1.9].map((x, idx) => ({ x, phase: idx * 0.45 })),
    [],
  );

  return (
    <group>
      {/* ============================================================ */}
      {/* PANEL ATAS: BETON POLOS (TANPA WATERPROOFING)                */}
      {/* ============================================================ */}
      <RoofWallSection slabTopY={TOP_SLAB_Y} />

      {/* Rintik hujan turun di panel atas */}
      {rainDrops.map((d, i) => {
        const cyc = (frame * 0.055 + d.phase) % 1;
        const py = TOP_SLAB_Y + 1.55 - cyc * 1.45;
        return (
          <mesh key={`top-rain-${i}`} position={[d.x, py, d.z]}>
            <cylinderGeometry args={[0.018, 0.025, 0.22, 6]} />
            <meshBasicMaterial color={V39_COLORS.waterBlue} transparent opacity={0.82} />
          </mesh>
        );
      })}

      {/* Genangan air tipis di atas beton polos */}
      <mesh position={[0, TOP_SLAB_Y + 0.135, -PANEL_D / 2]}>
        <boxGeometry args={[PANEL_W * 0.94, 0.03, PANEL_D * 0.88]} />
        <meshStandardMaterial color={V39_COLORS.waterDeep} roughness={0.18} transparent opacity={0.62} />
      </mesh>

      {/* Jalur air biru merembes menembus pori beton di potongan depan z = 0.02 */}
      {poreFlowStreams.map((s, idx) => {
        const seepDepth = badSeep;
        return (
          <group key={`top-seep-${idx}`}>
            {/* Saluran pori basah */}
            <mesh position={[s.x, TOP_SLAB_Y - 0.45 * seepDepth, 0.04]}>
              <cylinderGeometry args={[0.032, 0.032, Math.max(0.05, 0.95 * seepDepth), 8]} />
              <meshStandardMaterial
                color={V39_COLORS.waterBlue}
                emissive={V39_COLORS.waterBlue}
                emissiveIntensity={0.65}
                transparent
                opacity={0.9}
              />
            </mesh>
            {/* Gelembung cat gelap menggelembung di bawah dak */}
            {badSeep > 0.35 && (
              <mesh
                position={[s.x, TOP_SLAB_Y - 0.92, -0.55]}
                scale={[1, 0.45 + (badSeep - 0.35) * 0.8, 1]}
              >
                <sphereGeometry args={[0.32, 16, 12]} />
                <meshStandardMaterial color="#92400E" roughness={0.75} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Bercak lembap cokelat di sisi bawah plafon atas */}
      {badSeep > 0.25 && (
        <mesh position={[0, TOP_SLAB_Y - 0.915, -PANEL_D / 2]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[PANEL_W - 2.0, PANEL_D * 0.8]} />
          <meshBasicMaterial
            map={dampTex}
            transparent
            opacity={Math.min(0.92, (badSeep - 0.25) * 1.25)}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* ============================================================ */}
      {/* PANEL BAWAH: LAPISAN MEMBRAN ELASTOMER + SERAT FIBER         */}
      {/* ============================================================ */}
      <RoofWallSection slabTopY={BOTTOM_SLAB_Y} />

      {/* Lapisan Jaring Serat Fiber + Membran Karet Waterproofing */}
      <mesh position={[0, BOTTOM_SLAB_Y + 0.145, -PANEL_D / 2]} receiveShadow>
        <boxGeometry args={[PANEL_W * 0.98, 0.045, PANEL_D * 0.96]} />
        <meshStandardMaterial map={fiberTex} color="#FFFFFF" transparent opacity={0.85} />
      </mesh>
      <mesh position={[0, BOTTOM_SLAB_Y + 0.19, -PANEL_D / 2]} receiveShadow castShadow>
        <boxGeometry args={[PANEL_W * 0.99, 0.075, PANEL_D * 0.98]} />
        <meshStandardMaterial
          map={membraneTex}
          roughness={0.28}
          metalness={0.08}
          emissive={V39_COLORS.ok}
          emissiveIntensity={goodFocus * 0.08}
        />
      </mesh>

      {/* Tetesan hujan memantul licin ke samping di atas membran */}
      {rainDrops.map((d, i) => {
        const cyc = (frame * 0.06 + d.phase) % 1;
        const hitT = cyc < 0.55 ? cyc / 0.55 : (cyc - 0.55) / 0.45;
        const isBounce = cyc >= 0.55;
        const px = isBounce ? d.x + Math.sign(d.x || 1) * hitT * 0.7 : d.x;
        const py = isBounce
          ? BOTTOM_SLAB_Y + 0.26 + Math.sin(hitT * Math.PI) * 0.34
          : BOTTOM_SLAB_Y + 1.5 - hitT * 1.24;

        return (
          <mesh key={`bot-rain-${i}`} position={[px, py, d.z]}>
            <sphereGeometry args={[isBounce ? 0.045 : 0.032, 8, 8]} />
            <meshStandardMaterial
              color="#7DD3FC"
              emissive="#38BDF8"
              emissiveIntensity={0.45}
              transparent
              opacity={0.9}
            />
          </mesh>
        );
      })}
    </group>
  );
};
