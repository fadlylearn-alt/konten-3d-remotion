import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getChillerSteelTexture,
  getConcreteCrackTexture,
  getConcreteMatteTexture,
  getSampoongFacadeTexture,
  getSeoulSkyTexture,
  V75_COLORS,
} from './textures';

/**
 * Scene 3 — Pelanggaran 3: Menyeret 3 Unit Chiller AC Raksasa (45 Ton) di Atas Pelat Atap.
 * Lengkap dengan casing baja bergaris/berkisi, shroud kipas berputar, pipa tembaga/baja,
 * silinder rol baja di bawah unit, serta retakan struktural gelap menyala merah di atas
 * titik kepala kolom yang terlihat di potongan depan pelat atap!
 */
export const RoofChillerDrag3D: React.FC<{
  visible: boolean;
  /** 0..1: 3 chiller AC bergeser terseret kasar melintasi atap */
  dragT: number;
  /** 0..1: retakan beton menyebar mengelilingi titik kepala kolom */
  crackT: number;
  frame: number;
}> = ({ visible, dragT, crackT, frame }) => {
  const skyTex = useMemo(() => getSeoulSkyTexture(), []);
  const concreteTex = useMemo(() => getConcreteMatteTexture(4, 3), []);
  const facadeTex = useMemo(() => getSampoongFacadeTexture(), []);
  const chillerTex = useMemo(() => getChillerSteelTexture(), []);
  const crackTex = useMemo(() => getConcreteCrackTexture(), []);

  if (!visible) return null;

  // Jarak seret kasar dari kanan (+4.6) ke kiri (-1.4) melintasi bentang atap di atas kolom x = -2.6 & +2.2
  const groupOffsetX = 4.6 - dragT * 6.0;
  // Sedikit getaran kasar saat diseret di atas rol (bukan diangkat crane!)
  const dragJoltY = dragT > 0.02 && dragT < 0.98 ? Math.sin(frame * 1.15) * 0.05 : 0;
  const fanRot = frame * 0.24;
  const pulseCrack = 0.65 + Math.sin(frame * 0.3) * 0.35;

  const colHeadsX = [-5.0, 0.2, 5.4];

  return (
    <group>
      {/* SkyDome Seoul Sore Mendung */}
      <mesh position={[0, 4, 0]}>
        <sphereGeometry args={[120, 20, 14]} />
        <meshBasicMaterial map={skyTex} side={THREE.BackSide} />
      </mesh>

      {/* Siluet Gedung Kota Seoul di Jauh Belakang (Depth) */}
      {[
        [-22, -26, 12, 18, 10],
        [-4, -30, 14, 24, 12],
        [15, -27, 13, 20, 11],
        [32, -24, 11, 16, 10],
      ].map(([bx, bz, bw, bh, bd], idx) => (
        <mesh key={`rbg-${idx}`} position={[bx, -6 + bh / 2, bz]}>
          <boxGeometry args={[bw, bh, bd]} />
          <meshStandardMaterial color={idx % 2 === 0 ? '#94A0AD' : '#A9B2BC'} roughness={0.85} />
        </mesh>
      ))}

      {/* Pelat Atap Beton Tebal (Potongan Depan Terbuka Agar Kolom di Bawahnya Terlihat!) */}
      <mesh position={[0, -0.45, -1.5]} castShadow receiveShadow>
        <boxGeometry args={[22, 0.9, 15]} />
        <meshStandardMaterial map={concreteTex} color="#AEAAA2" roughness={0.84} />
      </mesh>
      {/* Tepi potongan pelat beton menghadap kamera */}
      <mesh position={[0, -0.45, 6.02]}>
        <boxGeometry args={[22, 0.9, 0.08]} />
        <meshStandardMaterial color="#D6D3CD" roughness={0.7} />
      </mesh>

      {/* Kolom-Kolom Beton di Bawah Pelat Atap (Transparan Konteks Tepi Depan) */}
      {colHeadsX.map((cx) => (
        <group key={`rc-${cx}`} position={[cx, -3.5, 0.4]}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.72, 0.72, 5.2, 16]} />
            <meshStandardMaterial
              map={concreteTex}
              color={crackT > 0.2 ? '#B89B9B' : '#9E9A92'}
              roughness={0.82}
            />
          </mesh>
          {/* Penanda cincin merah tipis di permukaan atap tepat di atas kepala kolom */}
          <mesh position={[0, 3.53, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.68, 0.88, 20]} />
            <meshBasicMaterial
              color={crackT > 0.15 ? V75_COLORS.dangerRed : '#F59E0B'}
              transparent
              opacity={0.42 + crackT * 0.45}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}

      {/* Dinding Parapet Belakang & Samping */}
      <mesh position={[0, 0.68, -8.8]} castShadow receiveShadow>
        <boxGeometry args={[22.4, 1.4, 0.45]} />
        <meshStandardMaterial map={facadeTex} roughness={0.76} />
      </mesh>
      <mesh position={[-10.9, 0.68, -1.5]} castShadow>
        <boxGeometry args={[0.45, 1.4, 15.0]} />
        <meshStandardMaterial map={facadeTex} roughness={0.76} />
      </mesh>
      <mesh position={[10.9, 0.68, -1.5]} castShadow>
        <boxGeometry args={[0.45, 1.4, 15.0]} />
        <meshStandardMaterial map={facadeTex} roughness={0.76} />
      </mesh>

      {/* RETAKAN STRUKTURAL GELAP MENYALA MERAH DI ATAS PELAT ATAP (y = 0.035, bebas Z-fighting!) */}
      {crackT > 0.02 && (
        <group>
          {colHeadsX.slice(0, 2).map((cx, ci) => {
            const localScale = Math.min(1, Math.max(0.05, crackT * 1.25 - ci * 0.25));
            return (
              <mesh
                key={`crack-${cx}`}
                position={[cx, 0.035, 0.4]}
                rotation={[-Math.PI / 2, 0, ci * 0.7]}
                scale={localScale * 5.6}
              >
                <planeGeometry args={[1, 1]} />
                <meshBasicMaterial
                  map={crackTex}
                  transparent
                  opacity={Math.min(0.96, localScale * 0.95) * (0.82 + 0.18 * pulseCrack)}
                  depthWrite={false}
                />
              </mesh>
            );
          })}
          {/* Jejak goresan rol baja saat unit AC diseret */}
          {([-1.4, 1.4] as const).map((gz) => (
            <mesh key={`drag-mark-${gz}`} position={[2.2 + (1 - dragT) * 2.4, 0.03, 0.4 + gz]}>
              <boxGeometry args={[Math.max(0.2, dragT * 6.4), 0.02, 0.28]} />
              <meshBasicMaterial color="#1F2937" transparent opacity={0.62 * dragT} />
            </mesh>
          ))}
        </group>
      )}

      {/* ================= 3 UNIT CHILLER AC INDUSTRIAL (TOTAL 45 TON) ================= */}
      <group position={[groupOffsetX, dragJoltY, 0.4]}>
        {/* Balok Skid Baja Pengikat 3 Unit + Rol Silinder di Bawahnya */}
        {([-1.4, 1.4] as const).map((rz) => (
          <mesh key={`skid-${rz}`} position={[0, 0.34, rz]} castShadow>
            <boxGeometry args={[8.4, 0.18, 0.34]} />
            <meshStandardMaterial color="#334155" roughness={0.42} metalness={0.72} />
          </mesh>
        ))}
        {/* Silinder Rol Baja Tempat Menyeret (berputar sesuai dragT!) */}
        {[-3.4, -1.7, 0, 1.7, 3.4].map((rx) => (
          <mesh
            key={`roller-${rx}`}
            position={[rx, 0.14, 0]}
            rotation={[Math.PI / 2, 0, dragT * Math.PI * 6]}
            castShadow
          >
            <cylinderGeometry args={[0.14, 0.14, 3.6, 12]} />
            <meshStandardMaterial color="#64748B" roughness={0.32} metalness={0.82} />
          </mesh>
        ))}

        {/* 3 Unit Chiller AC Baja Berdetail */}
        {[-2.85, 0, 2.85].map((ux, idx) => (
          <group key={`chiller-${idx}`} position={[ux, 1.56, 0]}>
            {/* Casing Baja Utama */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[2.45, 2.28, 3.9]} />
              <meshStandardMaterial map={chillerTex} roughness={0.42} metalness={0.62} />
            </mesh>
            {/* Trim Topi Baja Atas */}
            <mesh position={[0, 1.18, 0]} castShadow>
              <boxGeometry args={[2.56, 0.12, 4.02]} />
              <meshStandardMaterial color={V75_COLORS.chillerDark} roughness={0.44} metalness={0.68} />
            </mesh>
            {/* 2 Kisi Kipas Sirkular di Atap Unit Chiller */}
            {[-0.95, 0.95].map((fz, fi) => (
              <group key={`fan-${fi}`} position={[0, 1.29, fz]}>
                {/* Shroud silinder gelap */}
                <mesh castShadow>
                  <cylinderGeometry args={[0.72, 0.78, 0.24, 16]} />
                  <meshStandardMaterial color="#2A3340" roughness={0.48} metalness={0.66} />
                </mesh>
                {/* Bilah kipas berputar */}
                <group position={[0, 0.08, 0]} rotation={[0, fanRot + idx * 0.8 + fi * 1.1, 0]}>
                  <mesh>
                    <boxGeometry args={[1.22, 0.05, 0.18]} />
                    <meshStandardMaterial color="#CBD5E1" roughness={0.36} metalness={0.7} />
                  </mesh>
                  <mesh rotation={[0, Math.PI / 2, 0]}>
                    <boxGeometry args={[1.22, 0.05, 0.18]} />
                    <meshStandardMaterial color="#CBD5E1" roughness={0.36} metalness={0.7} />
                  </mesh>
                </group>
              </group>
            ))}
            {/* Kotak Panel Kontrol Listrik Samping Depan */}
            <mesh position={[0, 0.25, 1.98]} castShadow>
              <boxGeometry args={[0.76, 0.92, 0.12]} />
              <meshStandardMaterial color="#475569" roughness={0.4} metalness={0.55} />
            </mesh>
            <mesh position={[0.18, 0.45, 2.05]}>
              <boxGeometry args={[0.16, 0.12, 0.04]} />
              <meshStandardMaterial color="#EF4444" emissive="#EF4444" emissiveIntensity={0.6} />
            </mesh>
          </group>
        ))}

        {/* Pipa Refrigeran Baja & Tembaga Penghubung Antar 3 Unit */}
        <mesh position={[0, 0.92, 2.15]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.12, 0.12, 8.2, 10]} />
          <meshStandardMaterial color={V75_COLORS.pipeCopper} roughness={0.32} metalness={0.78} />
        </mesh>
        <mesh position={[0, 1.24, 2.15]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.09, 0.09, 8.2, 10]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.36} metalness={0.76} />
        </mesh>

        {/* Panah Gaya Seret Horizontal Merah Saat Diseret Paksa */}
        {dragT > 0.02 && dragT < 0.98 && (
          <group position={[-4.8, 1.4, 0.5]} rotation={[0, 0, Math.PI / 2]}>
            <mesh position={[0, 1.0, 0]}>
              <cylinderGeometry args={[0.16, 0.16, 2.0, 8]} />
              <meshStandardMaterial
                color={V75_COLORS.dangerRed}
                emissive={V75_COLORS.dangerRed}
                emissiveIntensity={0.75}
              />
            </mesh>
            <mesh position={[0, 2.2, 0]}>
              <coneGeometry args={[0.45, 0.92, 8]} />
              <meshStandardMaterial
                color={V75_COLORS.dangerRed}
                emissive={V75_COLORS.dangerRed}
                emissiveIntensity={0.85}
              />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
};
