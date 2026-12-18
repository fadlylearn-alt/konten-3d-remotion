import React from 'react';
import * as THREE from 'three';
import { DrillBit3D, WallScanner5in1 } from './WallScanner3D';
import {
  getConcreteTexture,
  getModernPaintTexture,
  getPlasterTexture,
  getRedBrickTexture,
  getSkyTexture,
  V42_COLORS,
} from './textures';

interface Compare3DProps {
  frame: number;
  /** 0..1 animasi mata bor menembus pipa & kabel pada panel atas */
  topProgress: number;
  /** 0..1 animasi Wall Scanner 5-in-1 memindai & menemukan titik hijau aman pada panel bawah */
  botProgress: number;
}

/**
 * Scene 2: Split-Screen Atas–Bawah (TEBAK-TEBAKAN vs PINDAI DULU)
 * - Panel Atas (y ≈ +2.05): Mata bor asal masuk menembus pipa air & kabel AC -> semburan air + percikan listrik!
 * - Panel Bawah (y ≈ -2.05): Wall Scanner 5-in-1 menyapu dinding & menandai titik aman hijau presisi.
 */
export const Compare3D: React.FC<Compare3DProps> = ({ frame, topProgress, botProgress }) => {
  const skyTex = getSkyTexture();
  const paintTex = getModernPaintTexture();
  const plasterTex = getPlasterTexture();
  const brickTex = getRedBrickTexture();
  const concreteTex = getConcreteTexture();

  const drillZ = THREE.MathUtils.lerp(1.1, 0.08, topProgress);
  const impactActive = topProgress > 0.55 ? (topProgress - 0.55) / 0.45 : 0;
  const scannerX = THREE.MathUtils.lerp(-2.1, -0.35, botProgress);
  const botMode: 'danger' | 'safe' = botProgress < 0.58 ? 'danger' : 'safe';

  return (
    <group>
      {/* Latar Studio Gradien */}
      <mesh position={[0, 0, -14]}>
        <planeGeometry args={[42, 46]} />
        <meshBasicMaterial map={skyTex} />
      </mesh>

      {/* ============================================================ */}
      {/* PANEL ATAS: TEBAK-TEBAKAN (BOCOR & KORSLET!)                 */}
      {/* ============================================================ */}
      <group position={[0, 2.08, -0.4]}>
        {/* Balok lantai/sloof dasar */}
        <mesh position={[0, -1.32, 0]} castShadow receiveShadow>
          <boxGeometry args={[7.4, 0.54, 1.4]} />
          <meshStandardMaterial map={concreteTex} roughness={0.86} />
        </mesh>

        {/* Bata merah belakang */}
        <mesh position={[0, 0.02, -0.22]} castShadow receiveShadow>
          <boxGeometry args={[6.9, 2.16, 0.52]} />
          <meshStandardMaterial map={brickTex} roughness={0.88} />
        </mesh>

        {/* Pipa air biru & konduit kabel kuning tersembunyi di tengah */}
        <mesh position={[0.18, 0.02, 0.08]}>
          <cylinderGeometry args={[0.075, 0.075, 2.1, 16]} />
          <meshStandardMaterial color={V42_COLORS.pipeBlue} roughness={0.28} />
        </mesh>
        <mesh position={[-0.18, 0.02, 0.08]}>
          <cylinderGeometry args={[0.05, 0.05, 2.1, 14]} />
          <meshStandardMaterial
            color="#FACC15"
            emissive="#F59E0B"
            emissiveIntensity={0.4 + impactActive * 0.9}
          />
        </mesh>

        {/* Lapisan plester & cat semi-transparan di area tengah agar tumbukan terlihat jelas */}
        <mesh position={[0, 0.02, 0.2]} receiveShadow>
          <boxGeometry args={[6.9, 2.16, 0.14]} />
          <meshStandardMaterial map={plasterTex} transparent opacity={0.42} depthWrite={false} />
        </mesh>
        <mesh position={[0, 0.02, 0.3]} receiveShadow>
          <boxGeometry args={[6.9, 2.16, 0.06]} />
          <meshStandardMaterial map={paintTex} transparent opacity={0.45} depthWrite={false} />
        </mesh>

        {/* Mata Bor menembus tepat di persimpangan kabel & pipa -> semburan air + percikan listrik */}
        <DrillBit3D
          position={[0.02, 0.05, drillZ]}
          rotation={[0.05, -0.2, 0]}
          scale={0.82}
          spinAngle={frame * 0.72}
          sparkIntensity={impactActive}
          waterSprayIntensity={impactActive}
          frame={frame}
        />

        {/* Pendar kilatan korslet merah-kuning di titik bor */}
        {impactActive > 0.1 && (
          <mesh position={[0.02, 0.05, 0.34]}>
            <ringGeometry args={[0.16, 0.28 + Math.sin(frame * 0.5) * 0.06, 24]} />
            <meshBasicMaterial color="#EF4444" transparent opacity={impactActive * 0.9} side={2} />
          </mesh>
        )}
      </group>

      {/* ============================================================ */}
      {/* PANEL BAWAH: PINDAI DULU (TITIK AMAN TERBACA)                */}
      {/* ============================================================ */}
      <group position={[0, -2.08, -0.4]}>
        {/* Balok lantai/sloof dasar */}
        <mesh position={[0, -1.32, 0]} castShadow receiveShadow>
          <boxGeometry args={[7.4, 0.54, 1.4]} />
          <meshStandardMaterial map={concreteTex} roughness={0.86} />
        </mesh>

        {/* Bata merah belakang */}
        <mesh position={[0, 0.02, -0.22]} castShadow receiveShadow>
          <boxGeometry args={[6.9, 2.16, 0.52]} />
          <meshStandardMaterial map={brickTex} roughness={0.88} />
        </mesh>

        {/* Kabel AC & Pipa air di sisi kiri (terdeteksi oleh scanner lalu dihindari) */}
        <mesh position={[-1.95, 0.02, 0.08]}>
          <cylinderGeometry args={[0.05, 0.05, 2.1, 14]} />
          <meshStandardMaterial color="#FACC15" emissive="#F59E0B" emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[1.75, 0.02, 0.08]}>
          <cylinderGeometry args={[0.075, 0.075, 2.1, 16]} />
          <meshStandardMaterial color={V42_COLORS.pipeBlue} roughness={0.28} />
        </mesh>

        {/* Lapisan plester & cat semi-transparan X-Ray */}
        <mesh position={[0, 0.02, 0.2]} receiveShadow>
          <boxGeometry args={[6.9, 2.16, 0.14]} />
          <meshStandardMaterial map={plasterTex} transparent opacity={0.34} depthWrite={false} />
        </mesh>
        <mesh position={[0, 0.02, 0.3]} receiveShadow>
          <boxGeometry args={[6.9, 2.16, 0.06]} />
          <meshStandardMaterial map={paintTex} transparent opacity={0.38} depthWrite={false} />
        </mesh>

        {/* Wall Scanner 5-in-1 menyapu mendatar memancarkan gelombang cyan */}
        <WallScanner5in1
          position={[scannerX, 0.12, 0.44]}
          rotation={[0, 0, 0]}
          scale={0.75}
          mode={botMode}
          scanWaveIntensity={1}
          frame={frame}
        />

        {/* Titik target hijau aman setelah scanner berhenti di zona bata bersih */}
        {botProgress >= 0.65 && (
          <group position={[-0.35, 0.24, 0.36]}>
            <mesh>
              <ringGeometry args={[0.13, 0.19, 28]} />
              <meshBasicMaterial color="#22C55E" side={2} />
            </mesh>
            <mesh>
              <circleGeometry args={[0.055, 16]} />
              <meshBasicMaterial color="#22C55E" side={2} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
};
