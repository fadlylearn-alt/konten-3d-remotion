import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getConcreteTexture,
  getSkyTexture,
  getSoilTexture,
  getWallPlasterTexture,
  V45_COLORS,
} from './textures';
import { LaserLevel3D } from './LaserLevel3D';

interface Compare45Props {
  frame: number;
  /** 0..1 animasi selang air manual & gelembung udara (panel atas) */
  topProgress: number;
  /** 0..1 animasi garis laser hijau 360° lurus sempurna (panel bawah) */
  botProgress: number;
}

/**
 * Scene 2 — Split-Screen Atas/Bawah:
 * Atas  : SELANG AIR MANUAL (gelembung udara terjebak bikin tanda kiri-kanan tidak sejajar)
 * Bawah : LASER 360° OTOMATIS (garis laser hijau lurus sempurna keliling ruang)
 */
export const Compare45: React.FC<Compare45Props> = ({ frame, topProgress, botProgress }) => {
  const skyTex = getSkyTexture();
  const concreteTex = getConcreteTexture();
  const soilTex = getSoilTexture();
  const wallTex = getWallPlasterTexture();

  // Kurva selang air fleksibel dari dinding kiri ke dinding kanan
  const hoseGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.78, 1.48, -0.25),
      new THREE.Vector3(-2.55, 0.32, -0.15),
      new THREE.Vector3(-1.35, 0.08, 0.42),
      new THREE.Vector3(0.0, 0.14, 0.55),
      new THREE.Vector3(1.35, 0.09, 0.32),
      new THREE.Vector3(2.55, 0.25, -0.12),
      new THREE.Vector3(2.78, 1.15, -0.22),
    ]);
    return new THREE.TubeGeometry(curve, 48, 0.068, 12, false);
  }, []);

  const waterCoreGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.78, 1.24, -0.25),
      new THREE.Vector3(-2.55, 0.32, -0.15),
      new THREE.Vector3(-1.35, 0.08, 0.42),
      new THREE.Vector3(0.0, 0.14, 0.55),
      new THREE.Vector3(1.35, 0.09, 0.32),
      new THREE.Vector3(2.55, 0.25, -0.12),
      new THREE.Vector3(2.78, 0.76, -0.22),
    ]);
    return new THREE.TubeGeometry(curve, 48, 0.046, 10, false);
  }, []);

  const pulseErr = 0.55 + Math.sin(frame * 0.18) * 0.32;
  const laserPulse = 0.8 + Math.sin(frame * 0.2) * 0.2;
  const bubbleShift = Math.sin(frame * 0.12) * 0.16;

  return (
    <group>
      {/* Latar studio */}
      <mesh position={[0, 0, -16]}>
        <planeGeometry args={[46, 52]} />
        <meshBasicMaterial map={skyTex} />
      </mesh>

      {/* ======================== PANEL ATAS: SELANG AIR MANUAL ======================== */}
      <group position={[0, 2.25, -0.4]} rotation={[0.36, 0.0, 0]}>
        {/* Blok cutaway dalam */}
        <mesh position={[0, -0.82, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.4, 0.96, 3.4]} />
          <meshStandardMaterial map={soilTex} roughness={0.95} />
        </mesh>
        <mesh position={[0, -0.18, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.4, 0.34, 3.4]} />
          <meshStandardMaterial map={concreteTex} roughness={0.88} />
        </mesh>

        {/* 3 Dinding ruang terbuka */}
        <mesh position={[0, 0.9, -1.58]} castShadow receiveShadow>
          <boxGeometry args={[6.4, 1.84, 0.22]} />
          <meshStandardMaterial map={wallTex} roughness={0.85} />
        </mesh>
        <mesh position={[-3.08, 0.9, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.22, 1.84, 3.4]} />
          <meshStandardMaterial map={wallTex} roughness={0.85} />
        </mesh>
        <mesh position={[3.08, 0.9, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.22, 1.84, 3.4]} />
          <meshStandardMaterial map={wallTex} roughness={0.85} />
        </mesh>

        {/* Selang air transparan & isi air biru */}
        <mesh geometry={hoseGeo} castShadow>
          <meshStandardMaterial color="#E2E8F0" transparent opacity={0.42} roughness={0.18} />
        </mesh>
        <mesh geometry={waterCoreGeo}>
          <meshStandardMaterial color="#0284C7" emissive="#0369A1" emissiveIntensity={0.28} roughness={0.2} />
        </mesh>

        {/* Gelembung udara terjebak di dalam selang */}
        {[
          [-1.35 + bubbleShift, 0.09, 0.42],
          [-0.25 + bubbleShift * 0.7, 0.14, 0.54],
          [0.45 - bubbleShift * 0.6, 0.13, 0.5],
          [1.45 + bubbleShift * 0.5, 0.09, 0.3],
        ].map(([bx, by, bz], idx) => (
          <mesh key={`bubble-${idx}`} position={[bx, by, bz]}>
            <sphereGeometry args={[0.075 + (idx % 2) * 0.02, 12, 12]} />
            <meshStandardMaterial
              color="#FFFFFF"
              emissive="#BAE6FD"
              emissiveIntensity={0.75}
              roughness={0.1}
            />
          </mesh>
        ))}

        {/* Tanda level merah KIRI (tinggi) vs KANAN (rendah) -> TIDAK SEJAJAR! */}
        <mesh position={[-2.94, 1.24, -0.25]}>
          <boxGeometry args={[0.05, 0.08, 0.75]} />
          <meshBasicMaterial color={V45_COLORS.danger} transparent opacity={0.35 + topProgress * 0.65} />
        </mesh>
        <mesh position={[2.94, 0.76, -0.22]}>
          <boxGeometry args={[0.05, 0.08, 0.75]} />
          <meshBasicMaterial color={V45_COLORS.danger} transparent opacity={0.35 + topProgress * 0.65} />
        </mesh>

        {/* Garis bantu miring merah di dinding belakang mempertegas meleset */}
        <mesh position={[0, 1.0, -1.44]} rotation={[0, 0, -0.082]}>
          <boxGeometry args={[5.85, 0.045, 0.03]} />
          <meshBasicMaterial color={V45_COLORS.danger} transparent opacity={pulseErr * Math.max(0.35, topProgress)} />
        </mesh>
      </group>

      {/* ======================== PANEL BAWAH: LASER 360° OTOMATIS ======================== */}
      <group position={[0, -2.55, -0.4]} rotation={[0.36, 0.0, 0]}>
        {/* Blok cutaway dalam */}
        <mesh position={[0, -0.82, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.4, 0.96, 3.4]} />
          <meshStandardMaterial map={soilTex} roughness={0.95} />
        </mesh>
        <mesh position={[0, -0.18, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.4, 0.34, 3.4]} />
          <meshStandardMaterial map={concreteTex} roughness={0.88} />
        </mesh>

        {/* 3 Dinding ruang terbuka */}
        <mesh position={[0, 0.9, -1.58]} castShadow receiveShadow>
          <boxGeometry args={[6.4, 1.84, 0.22]} />
          <meshStandardMaterial map={wallTex} roughness={0.85} />
        </mesh>
        <mesh position={[-3.08, 0.9, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.22, 1.84, 3.4]} />
          <meshStandardMaterial map={wallTex} roughness={0.85} />
        </mesh>
        <mesh position={[3.08, 0.9, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.22, 1.84, 3.4]} />
          <meshStandardMaterial map={wallTex} roughness={0.85} />
        </mesh>

        {/* Unit Waterpass Laser 360° di tengah ruangan */}
        <group position={[0, 0.0, 0.1]} scale={1.15}>
          <LaserLevel3D laserOn showTripod />
        </group>

        {/* Sinar laser hijau 360° lurus sempurna di keliling 3 dinding (ketinggian sama persis!) */}
        {/* Garis dinding belakang */}
        <mesh position={[0, 0.92, -1.45]}>
          <boxGeometry args={[5.92 * Math.max(0.25, botProgress), 0.04, 0.035]} />
          <meshStandardMaterial
            color={V45_COLORS.laser}
            emissive={V45_COLORS.laser}
            emissiveIntensity={1.25 * laserPulse}
          />
        </mesh>
        {/* Garis dinding kiri */}
        <mesh position={[-2.95, 0.92, 0]}>
          <boxGeometry args={[0.035, 0.04, 3.05 * Math.max(0.25, botProgress)]} />
          <meshStandardMaterial
            color={V45_COLORS.laser}
            emissive={V45_COLORS.laser}
            emissiveIntensity={1.25 * laserPulse}
          />
        </mesh>
        {/* Garis dinding kanan */}
        <mesh position={[2.95, 0.92, 0]}>
          <boxGeometry args={[0.035, 0.04, 3.05 * Math.max(0.25, botProgress)]} />
          <meshStandardMaterial
            color={V45_COLORS.laser}
            emissive={V45_COLORS.laser}
            emissiveIntensity={1.25 * laserPulse}
          />
        </mesh>
        {/* Garis vertikal silang di dinding belakang */}
        <mesh position={[0, 0.92, -1.45]}>
          <boxGeometry args={[0.035, 1.75 * Math.max(0.25, botProgress), 0.035]} />
          <meshStandardMaterial
            color={V45_COLORS.laser}
            emissive={V45_COLORS.laser}
            emissiveIntensity={1.15 * laserPulse}
          />
        </mesh>
        {/* Bidang cakram laser tipis semi-transparan 360° */}
        <mesh position={[0, 0.92, 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.25, 3.1 * Math.max(0.15, botProgress), 48]} />
          <meshBasicMaterial color={V45_COLORS.laser} transparent opacity={0.14 * botProgress} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
};
