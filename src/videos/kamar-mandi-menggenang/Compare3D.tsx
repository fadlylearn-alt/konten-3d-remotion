import React, { useMemo } from 'react';
import {
  getBathroomFloorTileTexture,
  getConcreteSlabTexture,
  getScreedTexture,
  getSkyTexture,
  V40_COLORS,
} from './textures';

interface Compare3DProps {
  frame: number;
  flatStuck: number; // 0..1 progress genangan berhenti di panel atas
  slopeFlow: number; // 0..1 progress aliran lancar di panel bawah
}

/**
 * Scene 2: Split-Screen Perbandingan Atas-Bawah (DATAR 0° vs SLOPE 1–2%)
 * - Atas (y ≈ +2.05): Penampang lantai datar 0° — air menggenang diam tanpa gravitasi aliran
 * - Bawah (y ≈ -2.05): Penampang lantai miring 1–2% — air meluncur cepat turun ke floor drain & pipa PVC
 */
export const Compare3D: React.FC<Compare3DProps> = ({ frame, flatStuck, slopeFlow }) => {
  const skyTex = getSkyTexture();
  const concreteTex = getConcreteSlabTexture();
  const screedTex = getScreedTexture();
  const tileTex = getBathroomFloorTileTexture();

  const droplets = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        xBase: -3.2 + (i % 9) * 0.68 + ((i * 7) % 3) * 0.08,
        zOffset: -0.65 + (i % 3) * 0.55,
        phase: (i * 0.19) % 1,
      })),
    [],
  );

  // Kemiringan visual jelas (sekitar 4.2° diorama agar terbaca tajam pada split-screen)
  const slopeAngle = -0.072;

  return (
    <group>
      {/* Latar Studio Gradien */}
      <mesh position={[0, 0, -14]}>
        <planeGeometry args={[40, 44]} />
        <meshBasicMaterial map={skyTex} />
      </mesh>

      {/* ============================================================ */}
      {/* PANEL ATAS: LANTAI DATAR 0° (AIR TERJEBAK)                   */}
      {/* ============================================================ */}
      <group position={[0, 2.05, -0.5]}>
        {/* Dinding belakang kamar mandi panel atas */}
        <mesh position={[0, 1.05, -1.25]} receiveShadow>
          <boxGeometry args={[7.8, 2.2, 0.22]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.65} />
        </mesh>

        {/* Pelat beton bertulang dalam (tebal proporsional) */}
        <mesh position={[0, -0.78, -0.15]} castShadow receiveShadow>
          <boxGeometry args={[7.8, 1.15, 2.2]} />
          <meshStandardMaterial map={concreteTex} roughness={0.88} />
        </mesh>
        {/* Besi tulangan cutaway di sisi depan pelat beton */}
        {[-3.0, -2.0, -1.0, 0, 1.0, 2.0, 3.0].map((rx, idx) => (
          <mesh key={`top-rebar-${idx}`} position={[rx, -0.78, 0.96]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.08, 10]} />
            <meshStandardMaterial color="#475569" metalness={0.75} roughness={0.35} />
          </mesh>
        ))}

        {/* Lapisan screed datar 0° */}
        <mesh position={[0, -0.08, -0.15]} receiveShadow>
          <boxGeometry args={[7.8, 0.26, 2.2]} />
          <meshStandardMaterial map={screedTex} roughness={0.85} />
        </mesh>

        {/* Ubin keramik datar 0° */}
        <mesh position={[-0.25, 0.1, -0.15]} receiveShadow>
          <boxGeometry args={[7.25, 0.1, 2.2]} />
          <meshStandardMaterial map={tileTex} roughness={0.32} metalness={0.05} />
        </mesh>

        {/* Floor drain stainless di kanan tapi air gagal mengalir ke sana */}
        <mesh position={[3.55, 0.11, -0.15]}>
          <boxGeometry args={[0.38, 0.08, 0.55]} />
          <meshStandardMaterial color={V40_COLORS.stainless} metalness={0.78} roughness={0.22} />
        </mesh>
        {/* Pipa PVC pembuangan bawah kering/kosong */}
        <mesh position={[3.55, -0.68, -0.15]}>
          <cylinderGeometry args={[0.14, 0.14, 1.5, 16]} />
          <meshStandardMaterial color={V40_COLORS.pvcPipe} roughness={0.4} />
        </mesh>

        {/* Lapisan genangan air diam mengkilap di atas lantai datar */}
        <mesh position={[-0.65, 0.175 + flatStuck * 0.025, -0.15]}>
          <boxGeometry args={[6.1, 0.07 + flatStuck * 0.04, 1.9]} />
          <meshStandardMaterial
            color={V40_COLORS.water}
            transparent
            opacity={0.65}
            roughness={0.08}
            metalness={0.12}
          />
        </mesh>

        {/* Garis referensi merah datar 0° */}
        <mesh position={[0, 0.28, 0.96]}>
          <boxGeometry args={[7.6, 0.035, 0.03]} />
          <meshBasicMaterial color={V40_COLORS.danger} />
        </mesh>

        {/* Partikel air diam bergetar pelan di tempat (tidak bergerak ke drainase) */}
        {droplets.map((d, i) => {
          const bob = Math.sin(frame * 0.08 + i * 1.1) * 0.018;
          const jitterX = Math.sin(frame * 0.06 + i * 2.1) * 0.035;
          return (
            <mesh key={`top-drop-${i}`} position={[d.xBase + jitterX, 0.22 + bob, d.zOffset]}>
              <sphereGeometry args={[0.075, 12, 10]} />
              <meshStandardMaterial
                color="#7DD3FC"
                emissive="#0284C7"
                emissiveIntensity={0.28}
                transparent
                opacity={0.78}
                roughness={0.1}
              />
            </mesh>
          );
        })}
      </group>

      {/* ============================================================ */}
      {/* PANEL BAWAH: LANTAI SLOPE 1–2% (LANCAR KE DRAINASE)         */}
      {/* ============================================================ */}
      <group position={[0, -2.05, -0.5]}>
        {/* Dinding belakang kamar mandi panel bawah */}
        <mesh position={[0, 1.05, -1.25]} receiveShadow>
          <boxGeometry args={[7.8, 2.2, 0.22]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.65} />
        </mesh>

        {/* Pelat beton bertulang dalam */}
        <mesh position={[0, -0.82, -0.15]} castShadow receiveShadow>
          <boxGeometry args={[7.8, 1.25, 2.2]} />
          <meshStandardMaterial map={concreteTex} roughness={0.88} />
        </mesh>
        {[-3.0, -2.0, -1.0, 0, 1.0, 2.0, 3.0].map((rx, idx) => (
          <mesh key={`bot-rebar-${idx}`} position={[rx, -0.82, 0.96]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.08, 10]} />
            <meshStandardMaterial color="#475569" metalness={0.75} roughness={0.35} />
          </mesh>
        ))}

        {/* Lapisan screed pembentuk kemiringan (lebih tebal di kiri, tipis di kanan) */}
        <mesh position={[0, -0.06, -0.15]} rotation={[0, 0, slopeAngle * 0.45]} receiveShadow>
          <boxGeometry args={[7.8, 0.34, 2.2]} />
          <meshStandardMaterial map={screedTex} roughness={0.85} />
        </mesh>

        {/* Ubin keramik miring terarah menuju lubang floor drain */}
        <group position={[0, 0.16, -0.15]} rotation={[0, 0, slopeAngle]}>
          <mesh position={[-0.2, 0, 0]} receiveShadow>
            <boxGeometry args={[7.35, 0.1, 2.2]} />
            <meshStandardMaterial map={tileTex} roughness={0.32} metalness={0.05} />
          </mesh>
          {/* Garis referensi kemiringan hijau-amber */}
          <mesh position={[0, 0.12, 1.11]}>
            <boxGeometry args={[7.6, 0.035, 0.03]} />
            <meshBasicMaterial color={V40_COLORS.ok} />
          </mesh>
        </group>

        {/* Floor drain stainless di titik terendah kanan */}
        <mesh position={[3.55, -0.1, -0.15]}>
          <boxGeometry args={[0.42, 0.09, 0.58]} />
          <meshStandardMaterial color={V40_COLORS.stainless} metalness={0.82} roughness={0.2} />
        </mesh>
        {/* Pipa PVC pembuangan bawah + belokan P-trap */}
        <mesh position={[3.55, -0.78, -0.15]}>
          <cylinderGeometry args={[0.15, 0.15, 1.35, 16]} />
          <meshStandardMaterial color={V40_COLORS.pvcPipe} roughness={0.35} transparent opacity={0.65} />
        </mesh>
        <mesh position={[4.15, -1.38, -0.15]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.15, 0.15, 1.25, 16]} />
          <meshStandardMaterial color={V40_COLORS.pvcPipe} roughness={0.35} transparent opacity={0.65} />
        </mesh>

        {/* Partikel air meluncur cepat searah kemiringan lalu jatuh masuk ke pipa PVC */}
        {droplets.map((d, i) => {
          const speed = 0.022 + slopeFlow * 0.012;
          const cyc = (frame * speed + d.phase) % 1;
          // 0..0.78 meluncur di lantai miring, 0.78..1.0 jatuh ke dalam pipa PVC
          if (cyc < 0.78) {
            const t = cyc / 0.78;
            const px = -3.4 + t * 6.95;
            const py = 0.44 + px * Math.tan(slopeAngle) + 0.06;
            return (
              <mesh key={`bot-drop-${i}`} position={[px, py, d.zOffset]} scale={[1.45, 0.75, 0.9]}>
                <sphereGeometry args={[0.075, 12, 10]} />
                <meshStandardMaterial
                  color="#38BDF8"
                  emissive="#0EA5E9"
                  emissiveIntensity={0.45}
                  transparent
                  opacity={0.78}
                  roughness={0.08}
                />
              </mesh>
            );
          } else {
            const t = (cyc - 0.78) / 0.22;
            const py = -0.12 - t * 1.25;
            return (
              <mesh key={`bot-drop-${i}`} position={[3.55, py, -0.15]} scale={[0.8, 1.5, 0.8]}>
                <sphereGeometry args={[0.07, 10, 8]} />
                <meshStandardMaterial
                  color="#38BDF8"
                  emissive="#0EA5E9"
                  emissiveIntensity={0.55}
                  transparent
                  opacity={0.85}
                />
              </mesh>
            );
          }
        })}
      </group>
    </group>
  );
};
