import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getAsphaltTexture,
  getCityBuildingTexture,
  getConcreteMatteTexture,
  getSeoulSkyTexture,
  V75_COLORS,
} from './textures';

/**
 * Lingkungan Kota Seoul Sore Cerah-Mendung (Standar Visual V3.5).
 * Jalan aspal bermarka, trotoar, lampu jalan, pepohonan low-poly, blok gedung kota Seoul,
 * dan SkyDome penuh sampai horizon + fog cakrawala. Ramah CPU runner --gl=swangle.
 */
export const SeoulEnvironment3D: React.FC<{ visible: boolean }> = ({ visible }) => {
  const skyTex = useMemo(() => getSeoulSkyTexture(), []);
  const asphaltTex = useMemo(() => getAsphaltTexture(), []);
  const sidewalkTex = useMemo(() => getConcreteMatteTexture(4, 4), []);
  const cityTex0 = useMemo(() => getCityBuildingTexture(0), []);
  const cityTex1 = useMemo(() => getCityBuildingTexture(1), []);
  const cityTex2 = useMemo(() => getCityBuildingTexture(2), []);
  const cityTex3 = useMemo(() => getCityBuildingTexture(3), []);
  const cityTextures = [cityTex0, cityTex1, cityTex2, cityTex3];

  if (!visible) return null;

  // Gedung-gedung kota Seoul mengelilingi blok Mal Sampoong (x, z, w, h, d, variant)
  const cityBlocks: [number, number, number, number, number, number][] = [
    // Latar belakang
    [-34, -36, 16, 28, 14, 0],
    [-14, -40, 18, 36, 15, 1],
    [8, -42, 16, 24, 14, 2],
    [28, -36, 18, 32, 15, 3],
    [46, -28, 14, 22, 16, 0],
    [-50, -24, 14, 26, 16, 2],
    // Sisi kiri
    [-34, -10, 14, 18, 16, 1],
    [-36, 12, 13, 21, 14, 3],
    [-34, 34, 15, 16, 15, 0],
    // Sisi kanan
    [34, -12, 14, 20, 15, 2],
    [36, 10, 15, 25, 16, 0],
    [34, 32, 14, 17, 15, 1],
    // Jauh di horizon belakang
    [-26, -68, 22, 42, 18, 3],
    [4, -72, 24, 48, 20, 1],
    [34, -66, 20, 38, 18, 2],
  ];

  // Pohon tepi jalan trotoar
  const trees: [number, number][] = [
    [-17, 15.2],
    [-9.5, 15.2],
    [9.5, 15.2],
    [17, 15.2],
    [-17, -14.2],
    [17, -14.2],
    [-20.5, 2],
    [20.5, 2],
  ];

  // Tiang lampu jalan
  const lamps: [number, number, number][] = [
    [-14.5, 17.8, 0],
    [14.5, 17.8, Math.PI],
    [-14.5, 28.2, 0],
    [14.5, 28.2, Math.PI],
    [-23.5, 0, Math.PI / 2],
    [23.5, 0, -Math.PI / 2],
  ];

  return (
    <group>
      {/* SkyDome Seoul Sore Cerah-Mendung */}
      <mesh position={[0, 12, 0]}>
        <sphereGeometry args={[145, 24, 16]} />
        <meshBasicMaterial map={skyTex} side={THREE.BackSide} />
      </mesh>

      {/* Hamparan Aspal Dasar Kota Seoul (y = 0) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[260, 260]} />
        <meshStandardMaterial map={asphaltTex} color="#CBD5E1" roughness={0.92} metalness={0.04} />
      </mesh>

      {/* Pelataran Trotoar Mal Sampoong (y top = 0.16, offset aman anti Z-fighting) */}
      <mesh position={[0, 0.08, 0]} receiveShadow castShadow>
        <boxGeometry args={[42, 0.16, 33]} />
        <meshStandardMaterial map={sidewalkTex} color={V75_COLORS.sidewalk} roughness={0.86} />
      </mesh>

      {/* Marka Garis Putus-Putus Jalan Depan (z = 23) */}
      {[-36, -28, -20, -12, -4, 4, 12, 20, 28, 36].map((mx) => (
        <mesh key={`lane-${mx}`} position={[mx, 0.03, 23]} receiveShadow>
          <boxGeometry args={[4.2, 0.02, 0.28]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.75} />
        </mesh>
      ))}
      {/* Garis Tepi Kuning Trotoar */}
      <mesh position={[0, 0.04, 16.85]}>
        <boxGeometry args={[42.4, 0.03, 0.22]} />
        <meshStandardMaterial color="#EAB308" roughness={0.72} />
      </mesh>
      {/* Zebra Cross Depan Pintu Masuk */}
      {[-3.6, -2.4, -1.2, 0, 1.2, 2.4, 3.6].map((zx) => (
        <mesh key={`zebra-${zx}`} position={[zx, 0.035, 23]}>
          <boxGeometry args={[0.65, 0.02, 8.2]} />
          <meshStandardMaterial color="#F1F5F9" roughness={0.78} />
        </mesh>
      ))}

      {/* Trotoar Seberang Jalan (z = 32) */}
      <mesh position={[0, 0.08, 36]} receiveShadow>
        <boxGeometry args={[120, 0.16, 14]} />
        <meshStandardMaterial map={sidewalkTex} color="#AEB6C0" roughness={0.88} />
      </mesh>

      {/* Blok Gedung Kota Seoul Low-Poly Realistis */}
      {cityBlocks.map(([bx, bz, bw, bh, bd, variant], idx) => (
        <group key={`city-${idx}`} position={[bx, bh / 2, bz]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[bw, bh, bd]} />
            <meshStandardMaterial map={cityTextures[variant]} roughness={0.78} metalness={0.08} />
          </mesh>
          {/* Atap parapet kotak sederhana */}
          <mesh position={[0, bh / 2 + 0.35, 0]}>
            <boxGeometry args={[bw + 0.35, 0.7, bd + 0.35]} />
            <meshStandardMaterial color={V75_COLORS.cityRoof} roughness={0.84} />
          </mesh>
        </group>
      ))}

      {/* Pepohonan Tepi Trotoar */}
      {trees.map(([tx, tz], idx) => (
        <group key={`tree-${idx}`} position={[tx, 0.16, tz]}>
          <mesh position={[0, 1.35, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.24, 2.7, 7]} />
            <meshStandardMaterial color={V75_COLORS.treeTrunk} roughness={0.92} />
          </mesh>
          <mesh position={[0, 3.2, 0]} castShadow receiveShadow>
            <dodecahedronGeometry args={[1.35, 0]} />
            <meshStandardMaterial color={V75_COLORS.treeGreen} roughness={0.86} />
          </mesh>
          <mesh position={[0.45, 3.85, 0.2]} castShadow>
            <dodecahedronGeometry args={[0.88, 0]} />
            <meshStandardMaterial color="#557A56" roughness={0.86} />
          </mesh>
          {/* Bak tanam beton */}
          <mesh position={[0, 0.16, 0]}>
            <boxGeometry args={[1.5, 0.32, 1.5]} />
            <meshStandardMaterial color="#8E96A0" roughness={0.85} />
          </mesh>
        </group>
      ))}

      {/* Tiang Lampu Jalan Kota */}
      {lamps.map(([lx, lz, rotY], idx) => (
        <group key={`lamp-${idx}`} position={[lx, 0.16, lz]} rotation={[0, rotY, 0]}>
          <mesh position={[0, 3.4, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.12, 6.8, 6]} />
            <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.62} />
          </mesh>
          <mesh position={[0, 6.75, 0.72]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 1.45, 6]} />
            <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.62} />
          </mesh>
          <mesh position={[0, 6.62, 1.38]}>
            <boxGeometry args={[0.38, 0.14, 0.62]} />
            <meshStandardMaterial color="#E2E8F0" emissive="#FEF3C7" emissiveIntensity={0.28} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
