import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  getAsphaltTexture,
  getFormworkConcreteTexture,
  getSoilStrataTexture,
  getTokyoBuildingTexture,
  getTokyoStormSkyTexture,
  getTunnelRingTexture,
  getWaterFlowTexture,
  V69_COLORS,
} from './textures';

/**
 * Scene 2 — True Front-Open Cutaway Kota Tokyo -> 5 Sumur Silo 70 M -> Terowongan 6,3 KM -> Tangki Utama.
 * - Permukaan jalanan & gedung kota Tokyo modern di atas y = 0 sampai horizon penuh.
 * - Bidang depan tanah dipotong rata terbuka sempurna (tanpa kotak diorama mengambang / tanpa kaca penutup).
 * - 5 sumur silinder beton raksasa terbuka setengah ke kamera (+ siluet skala Patung Liberty di sumur #2).
 * - Terowongan beton melingkar menghubungkan ke-5 sumur menuju tangki pilar utama.
 * - Hujan badai + sungai kecil meluap -> air tersedot berputar masuk ke sumur & mengalir deras di terowongan.
 */

export const SILO_X = [-14.8, -8.8, -2.8, 3.2, 9.2] as const;
const SILO_RADIUS = 2.05;
const SILO_DEPTH = 14.0; // Skala representatif 70 m
const TUNNEL_Y = -12.6;
const TUNNEL_RADIUS = 1.45;

/** Siluet sederhana Patung Liberty untuk perbandingan skala di dalam sumur silinder 70 M. */
const StatueOfLibertyScale: React.FC<{ position: [number, number, number]; opacity: number }> = ({
  position,
  opacity,
}) => {
  if (opacity <= 0.02) return null;
  const matProps = {
    color: '#6EE7B7',
    emissive: '#10B981',
    emissiveIntensity: 0.35,
    transparent: true,
    opacity,
    roughness: 0.45,
  };
  return (
    <group position={position}>
      {/* Alas/Pedestal */}
      <mesh position={[0, 1.35, 0]}>
        <boxGeometry args={[1.55, 2.7, 1.55]} />
        <meshStandardMaterial color="#94A3B8" transparent opacity={opacity * 0.88} roughness={0.75} />
      </mesh>
      {/* Tubuh Jubah */}
      <mesh position={[0, 5.1, 0]}>
        <cylinderGeometry args={[0.38, 0.72, 4.9, 10]} />
        <meshStandardMaterial {...matProps} />
      </mesh>
      {/* Kepala & Mahkota */}
      <mesh position={[0, 7.9, 0]}>
        <sphereGeometry args={[0.36, 10, 10]} />
        <meshStandardMaterial {...matProps} />
      </mesh>
      <mesh position={[0, 8.25, 0]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[0.52, 0.32, 0.25, 7]} />
        <meshStandardMaterial {...matProps} />
      </mesh>
      {/* Lengan Kanan Mengangkat Obor */}
      <mesh position={[0.42, 8.15, 0]} rotation={[0, 0, -0.22]}>
        <cylinderGeometry args={[0.12, 0.16, 2.8, 7]} />
        <meshStandardMaterial {...matProps} />
      </mesh>
      <mesh position={[0.72, 9.75, 0]}>
        <coneGeometry args={[0.24, 0.56, 7]} />
        <meshStandardMaterial
          color="#FDE047"
          emissive="#F59E0B"
          emissiveIntensity={0.85}
          transparent
          opacity={opacity}
        />
      </mesh>
    </group>
  );
};

export const GCansCutawaySystem3D: React.FC<{
  frame: number;
  floodMix: number;
  libertyMix: number;
}> = ({ frame, floodMix, libertyMix }) => {
  const skyTex = useMemo(() => getTokyoStormSkyTexture(), []);
  const strataTex = useMemo(() => getSoilStrataTexture(4, 1), []);
  const concreteTex = useMemo(() => getFormworkConcreteTexture(2, 2), []);
  const tunnelTex = useMemo(() => getTunnelRingTexture(6, 2), []);
  const asphaltTex = useMemo(() => getAsphaltTexture(), []);
  const waterTex = useMemo(() => getWaterFlowTexture(5, 1), []);
  const riverTex = useMemo(() => getWaterFlowTexture(4, 1), []);

  const bldgTex0 = useMemo(() => getTokyoBuildingTexture(0), []);
  const bldgTex1 = useMemo(() => getTokyoBuildingTexture(1), []);
  const bldgTex2 = useMemo(() => getTokyoBuildingTexture(2), []);
  const bldgTex3 = useMemo(() => getTokyoBuildingTexture(3), []);
  const bldgTexes = [bldgTex0, bldgTex1, bldgTex2, bldgTex3];

  // Animasi arus air mengalir di terowongan & sungai permukaan
  waterTex.offset.x = -((frame * 0.035) % 1);
  riverTex.offset.x = -((frame * 0.018) % 1);

  // Gedung kota Tokyo di belakang garis cutaway (z = -5 .. -24)
  const buildings = useMemo(
    () => [
      { x: -24, z: -13, w: 4.5, h: 11.0, d: 4.2, t: 0 },
      { x: -18.5, z: -11, w: 4.0, h: 15.5, d: 4.0, t: 1 },
      { x: -13, z: -15, w: 5.0, h: 19.0, d: 4.8, t: 2 },
      { x: -7.5, z: -12, w: 4.4, h: 13.0, d: 4.0, t: 3 },
      { x: -1.8, z: -16, w: 5.2, h: 22.0, d: 5.0, t: 1 },
      { x: 4.0, z: -13, w: 4.2, h: 14.5, d: 4.2, t: 0 },
      { x: 9.8, z: -15.5, w: 5.0, h: 18.0, d: 4.6, t: 2 },
      { x: 16.0, z: -12, w: 4.8, h: 12.5, d: 4.2, t: 3 },
      { x: 22.5, z: -14, w: 5.4, h: 16.5, d: 4.8, t: 1 },
      { x: -20, z: -21, w: 6.0, h: 23.0, d: 5.0, t: 2 },
      { x: -8, z: -22, w: 6.5, h: 26.0, d: 5.5, t: 0 },
      { x: 4.5, z: -22, w: 6.0, h: 24.0, d: 5.5, t: 3 },
      { x: 17.5, z: -21, w: 6.2, h: 20.0, d: 5.0, t: 1 },
    ],
    []
  );

  // Hujan badai ringan (InstancedMesh untuk performa tinggi --gl=swangle)
  const rainCount = 90;
  const rainGeo = useMemo(() => new THREE.BoxGeometry(0.05, 1.35, 0.05), []);
  const rainRef = useRef<THREE.InstancedMesh>(null);
  const rainSeeds = useMemo(
    () =>
      Array.from({ length: rainCount }, (_, i) => ({
        x: ((i * 19.3) % 52) - 24,
        yOff: (i * 7.1) % 24,
        z: ((i * 13.7) % 18) - 10,
        spd: 0.45 + (i % 5) * 0.08,
      })),
    []
  );

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    for (let i = 0; i < rainCount; i++) {
      const s = rainSeeds[i];
      const y = 22 - (((frame * s.spd) + s.yOff) % 22);
      dummy.position.set(s.x, y, s.z);
      dummy.rotation.set(0, 0, 0.14);
      dummy.updateMatrix();
      rainRef.current?.setMatrixAt(i, dummy.matrix);
    }
    if (rainRef.current) rainRef.current.instanceMatrix.needsUpdate = true;
  }, [frame, rainSeeds]);

  return (
    <group>
      {/* SkyDome badai Tokyo (horizon penuh) */}
      <mesh position={[0, 6, -12]}>
        <sphereGeometry args={[120, 22, 14]} />
        <meshBasicMaterial map={skyTex} side={THREE.BackSide} />
      </mesh>

      {/* Permukaan Daratan Horizon Penuh di Belakang Cutaway (z <= 0) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -42]} receiveShadow>
        <planeGeometry args={[160, 84]} />
        <meshStandardMaterial color={V69_COLORS.grassUrban} roughness={0.9} />
      </mesh>
      {/* Perluasan daratan kiri & kanan agar tidak tampak mengambang */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-52, -0.02, -4]} receiveShadow>
        <planeGeometry args={[62, 62]} />
        <meshStandardMaterial color="#3A424D" roughness={0.92} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[56, -0.02, -4]} receiveShadow>
        <planeGeometry args={[62, 62]} />
        <meshStandardMaterial color="#3A424D" roughness={0.92} />
      </mesh>

      {/* Jalan Raya Aspal Kota Tokyo di Atas Tepi Cutaway (z = -6.8) */}
      <mesh position={[0, 0.05, -6.8]} receiveShadow>
        <boxGeometry args={[76, 0.1, 4.2]} />
        <meshStandardMaterial map={asphaltTex} roughness={0.85} />
      </mesh>
      {/* Trotoar belakang */}
      <mesh position={[0, 0.14, -9.2]} receiveShadow>
        <boxGeometry args={[76, 0.18, 0.9]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.8} />
      </mesh>

      {/* Saluran Sungai Kecil Kota yang Meluap (z = -3.8) */}
      <group position={[-2.8, 0.06, -3.9]}>
        {/* Dinding tanggul beton sungai */}
        <mesh position={[0, 0.18, -1.25]}>
          <boxGeometry args={[52, 0.56, 0.35]} />
          <meshStandardMaterial color="#64748B" roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.18, 1.25]}>
          <boxGeometry args={[52, 0.56, 0.35]} />
          <meshStandardMaterial color="#64748B" roughness={0.78} />
        </mesh>
        {/* Air sungai meluap */}
        <mesh position={[0, 0.12 + floodMix * 0.28, 0]}>
          <boxGeometry args={[52, 0.24 + floodMix * 0.32, 2.2]} />
          <meshStandardMaterial
            map={riverTex}
            color="#38BDF8"
            emissive="#0C4A6E"
            emissiveIntensity={0.22}
            transparent
            opacity={0.88}
            roughness={0.22}
          />
        </mesh>
      </group>

      {/* Deretan Gedung Kota Tokyo Modern */}
      {buildings.map((b, i) => (
        <group key={`tokyo-bldg-${i}`} position={[b.x, b.h / 2, b.z]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[b.w, b.h, b.d]} />
            <meshStandardMaterial map={bldgTexes[b.t]} roughness={0.62} metalness={0.18} />
          </mesh>
          {/* Atap parapet & unit AC */}
          <mesh position={[0, b.h / 2 + 0.18, 0]}>
            <boxGeometry args={[b.w + 0.16, 0.36, b.d + 0.16]} />
            <meshStandardMaterial color="#475569" roughness={0.75} />
          </mesh>
          <mesh position={[b.w * 0.2, b.h / 2 + 0.65, 0]}>
            <boxGeometry args={[b.w * 0.35, 0.65, b.d * 0.4]} />
            <meshStandardMaterial color="#64748B" roughness={0.68} />
          </mesh>
        </group>
      ))}

      {/* Hujan Badai */}
      {floodMix > 0.05 && (
        <instancedMesh ref={rainRef} args={[rainGeo, undefined, rainCount]}>
          <meshBasicMaterial color="#BAE6FD" transparent opacity={0.42 * floodMix} />
        </instancedMesh>
      )}

      {/* ==================== BLOK TANAH CUTAWAY TERBUKA PENUH (y = -18 .. 0) ==================== */}
      {/* Dinding belakang tanah cutaway (z = -3.8) — sumur & terowongan menonjol jelas di depannya! */}
      <mesh position={[1.8, -9.0, -3.9]} receiveShadow>
        <boxGeometry args={[52, 18.0, 1.4]} />
        <meshStandardMaterial map={strataTex} roughness={0.94} />
      </mesh>
      {/* Dinding bawah tanah (bedrock floor y = -18.0) */}
      <mesh position={[1.8, -18.2, -1.8]}>
        <boxGeometry args={[52, 1.2, 6.2]} />
        <meshStandardMaterial color={V69_COLORS.bedrock} roughness={0.95} />
      </mesh>
      {/* Dinding samping kiri */}
      <mesh position={[-24.2, -9.0, -1.8]}>
        <boxGeometry args={[1.4, 18.0, 5.8]} />
        <meshStandardMaterial map={strataTex} roughness={0.94} />
      </mesh>
      {/* Dinding samping kanan */}
      <mesh position={[27.8, -9.0, -1.8]}>
        <boxGeometry args={[1.4, 18.0, 5.8]} />
        <meshStandardMaterial map={strataTex} roughness={0.94} />
      </mesh>
      {/* Pita Air Tanah Biru Halus di Lapisan Dalam (y = -14.5 .. -10.0) */}
      <mesh position={[1.8, -12.6, -3.12]}>
        <planeGeometry args={[50.5, 4.6]} />
        <meshBasicMaterial color={V69_COLORS.groundwaterGlow} transparent opacity={0.14} />
      </mesh>

      {/* ==================== 5 SUMUR SILINDER RAKSASA (DALAM 70 M — OPEN FRONT) ==================== */}
      {SILO_X.map((sx, idx) => (
        <group key={`silo-${idx}`} position={[sx, 0, -1.1]}>
          {/* Setengah silinder belakang menghadap kamera (+Z terbuka penuh!) */}
          <mesh position={[0, -SILO_DEPTH / 2, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[SILO_RADIUS, SILO_RADIUS, SILO_DEPTH, 20, 1, true, Math.PI * 0.5, Math.PI]} />
            <meshStandardMaterial
              map={concreteTex}
              color="#7B8590"
              roughness={0.82}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Tepi beton tebal cutaway kiri & kanan sumur (z = 0.04 bebas Z-fighting) */}
          {([-SILO_RADIUS, SILO_RADIUS] as const).map((ex) => (
            <mesh key={`rim-${ex}`} position={[ex, -SILO_DEPTH / 2, 0.04]}>
              <boxGeometry args={[0.34, SILO_DEPTH + 0.1, 0.45]} />
              <meshStandardMaterial color={V69_COLORS.concreteCutEdge} roughness={0.55} />
            </mesh>
          ))}
          {/* Kerah atas sumur beton di permukaan jalan */}
          <mesh position={[0, 0.25, 0]} castShadow>
            <cylinderGeometry args={[SILO_RADIUS + 0.45, SILO_RADIUS + 0.45, 0.6, 20, 1, true, Math.PI * 0.5, Math.PI]} />
            <meshStandardMaterial color="#94A3B8" roughness={0.72} side={THREE.DoubleSide} />
          </mesh>
          {/* Ring pengaku horizontal setiap ~3.5m di dalam sumur */}
          {[-3.2, -6.6, -10.0].map((ry) => (
            <mesh key={`sring-${ry}`} position={[0, ry, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[SILO_RADIUS - 0.06, 0.09, 6, 18, Math.PI]} />
              <meshStandardMaterial color="#475569" roughness={0.62} />
            </mesh>
          ))}
          {/* Dasar sumur */}
          <mesh position={[0, -SILO_DEPTH, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[SILO_RADIUS + 0.15, 18]} />
            <meshStandardMaterial color="#334155" roughness={0.85} />
          </mesh>

          {/* Siluet Skala Patung Liberty di Sumur #2 */}
          {idx === 1 && (
            <StatueOfLibertyScale position={[0, -SILO_DEPTH + 0.15, -0.25]} opacity={libertyMix} />
          )}

          {/* Air Hujan Tersedot Berputar Jatuh ke Dalam Sumur */}
          {floodMix > 0.04 && (
            <group>
              {/* Vortex ring permukaan */}
              <mesh position={[0, -0.25, 0]} rotation={[Math.PI / 2, 0, frame * 0.12 + idx]}>
                <torusGeometry args={[SILO_RADIUS * 0.68, 0.18, 6, 18]} />
                <meshStandardMaterial
                  color="#7DD3FC"
                  emissive="#0284C7"
                  emissiveIntensity={0.35}
                  transparent
                  opacity={floodMix * 0.82}
                />
              </mesh>
              {/* Tirai air terjun vertikal di dalam sumur */}
              <mesh position={[0, -SILO_DEPTH * 0.48, -0.35]}>
                <cylinderGeometry
                  args={[SILO_RADIUS * 0.42, SILO_RADIUS * 0.65, SILO_DEPTH * 0.94 * floodMix, 12, 1, true]}
                />
                <meshStandardMaterial
                  map={waterTex}
                  color="#38BDF8"
                  emissive="#0369A1"
                  emissiveIntensity={0.28}
                  transparent
                  opacity={0.62 * floodMix}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>
          )}
        </group>
      ))}

      {/* ==================== TEROWONGAN BETON MELINGKAR 6,3 KM (x = -16.8 .. +16.2) ==================== */}
      <group position={[-0.3, TUNNEL_Y, -1.1]}>
        {/* Setengah pipa terowongan bagian belakang terbuka ke depan kamera */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[TUNNEL_RADIUS, TUNNEL_RADIUS, 33.4, 20, 1, true, Math.PI, Math.PI]} />
          <meshStandardMaterial
            map={tunnelTex}
            color="#85909B"
            roughness={0.78}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Bibir potongan beton terowongan atas & bawah (zero Z-fighting) */}
        <mesh position={[0, TUNNEL_RADIUS, 0.08]}>
          <boxGeometry args={[33.4, 0.28, 0.42]} />
          <meshStandardMaterial color={V69_COLORS.concreteCutEdge} roughness={0.55} />
        </mesh>
        <mesh position={[0, -TUNNEL_RADIUS, 0.08]}>
          <boxGeometry args={[33.4, 0.28, 0.42]} />
          <meshStandardMaterial color={V69_COLORS.concreteCutEdge} roughness={0.55} />
        </mesh>

        {/* Air Banjir Mengalir Deras di Dalam Terowongan 6,3 KM */}
        {floodMix > 0.04 && (
          <mesh position={[0, -0.45 + floodMix * 0.28, 0.05]}>
            <boxGeometry args={[33.2, 0.85 + floodMix * 0.72, 2.25]} />
            <meshStandardMaterial
              map={waterTex}
              color="#0EA5E9"
              emissive="#0369A1"
              emissiveIntensity={0.35}
              transparent
              opacity={0.86 * floodMix}
              roughness={0.18}
            />
          </mesh>
        )}
      </group>

      {/* ==================== MINI TANGKI PENAMPUNG RAKSASA (Sisi Kanan x = 16.0 .. 25.4) ==================== */}
      <group position={[20.7, -11.4, -1.1]}>
        {/* Dinding belakang tangki */}
        <mesh position={[0, 0, -2.1]} receiveShadow>
          <boxGeometry args={[9.2, 7.6, 0.6]} />
          <meshStandardMaterial map={concreteTex} color="#64707C" roughness={0.84} />
        </mesh>
        {/* Atap & Lantai tangki */}
        <mesh position={[0, 3.85, 0]}>
          <boxGeometry args={[9.6, 0.7, 4.6]} />
          <meshStandardMaterial color={V69_COLORS.concreteCutEdge} roughness={0.62} />
        </mesh>
        <mesh position={[0, -3.85, 0]}>
          <boxGeometry args={[9.6, 0.7, 4.6]} />
          <meshStandardMaterial color={V69_COLORS.concreteCutEdge} roughness={0.62} />
        </mesh>
        {/* Dinding kanan */}
        <mesh position={[4.7, 0, 0]}>
          <boxGeometry args={[0.6, 8.2, 4.6]} />
          <meshStandardMaterial color={V69_COLORS.concreteDark} roughness={0.78} />
        </mesh>
        {/* Mini deretan pilar beton di dalam tangki */}
        {[-3.0, -1.0, 1.0, 3.0].map((px) => (
          <mesh key={`mt-p-${px}`} position={[px, 0, -0.4]}>
            <boxGeometry args={[0.62, 7.2, 1.1]} />
            <meshStandardMaterial color="#9BA3AC" roughness={0.78} />
          </mesh>
        ))}
        {/* Air mulai mengisi tangki penampung */}
        {floodMix > 0.05 && (
          <mesh position={[0, -3.45 + floodMix * 1.4, -0.1]}>
            <boxGeometry args={[8.8, floodMix * 2.8, 3.6]} />
            <meshStandardMaterial
              map={waterTex}
              color="#0284C7"
              emissive="#0C4A6E"
              emissiveIntensity={0.28}
              transparent
              opacity={0.78}
              roughness={0.2}
            />
          </mesh>
        )}
      </group>
    </group>
  );
};
