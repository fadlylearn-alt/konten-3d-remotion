import React, { useMemo } from 'react';
import {
  getFormworkConcreteTexture,
  getIndustrialSteelTexture,
  getWaterFlowTexture,
  getWetFloorConcreteTexture,
  V69_COLORS,
} from './textures';

/**
 * Scene 4 — Ruang Mesin 4 Pompa Turbin Mesin Jet -> Sungai Edo (200 Ton Air / Detik).
 * - Baja industrial gelap dengan flanged pipe rings, catwalk ber-railing kuning, lampu plafon.
 * - 4 rumah turbin raksasa dengan bilah impeller berputar cepat.
 * - Semburan air bertekanan tinggi menyemprot keluar menuju saluran Sungai Edo.
 */

const TurbineUnit: React.FC<{
  x: number;
  frame: number;
  spinFactor: number;
  idx: number;
}> = ({ x, frame, spinFactor, idx }) => {
  const steelTex = useMemo(() => getIndustrialSteelTexture(2, 1), []);
  const waterTex = useMemo(() => getWaterFlowTexture(3, 1), []);
  const bladeAngle = frame * 0.58 * spinFactor + idx * 0.7;

  return (
    <group position={[x, 0, -2.5]}>
      {/* Pedestal Beton Turbin */}
      <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.4, 2.0, 4.4]} />
        <meshStandardMaterial color="#4B5563" roughness={0.8} />
      </mesh>
      {/* Pelat dasar baja kuning keselamatan */}
      <mesh position={[0, 2.06, 0]}>
        <boxGeometry args={[3.6, 0.14, 4.6]} />
        <meshStandardMaterial color={V69_COLORS.warningYellow} roughness={0.55} />
      </mesh>

      {/* Rumah Volute Turbin Baja Silinder Besar */}
      <mesh position={[0, 4.2, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[1.9, 1.9, 2.4, 20]} />
        <meshStandardMaterial map={steelTex} color="#334155" roughness={0.38} metalness={0.78} />
      </mesh>
      {/* Bukaan Dalam Gelap tempat Impeller Berputar (z = 1.23 > cap 1.20 agar tidak tertutup!) */}
      <mesh position={[0, 4.2, 1.23]}>
        <circleGeometry args={[1.64, 20]} />
        <meshStandardMaterial color="#0F172A" roughness={0.72} />
      </mesh>
      {/* Ring Flange Baut Depan */}
      <mesh position={[0, 4.2, 1.28]}>
        <torusGeometry args={[1.76, 0.18, 8, 22]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.3} metalness={0.84} />
      </mesh>

      {/* Bilah Impeller Turbin Mesin Jet (6 Bilah Berputar Kencang!) */}
      <group position={[0, 4.2, 1.38]} rotation={[0, 0, bladeAngle]}>
        {/* Hub tengah logam */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.42, 0.5, 0.35, 12]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.28} metalness={0.86} />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((bi) => {
          const ang = (bi / 6) * Math.PI * 2;
          return (
            <mesh
              key={`blade-${bi}`}
              position={[Math.cos(ang) * 0.96, Math.sin(ang) * 0.96, 0]}
              rotation={[0.35, 0, ang]}
            >
              <boxGeometry args={[1.05, 0.36, 0.1]} />
              <meshStandardMaterial
                color="#7DD3FC"
                emissive="#0284C7"
                emissiveIntensity={0.25 * spinFactor}
                roughness={0.25}
                metalness={0.82}
              />
            </mesh>
          );
        })}
      </group>

      {/* Pipa Hisap Vertikal (Atas) & Flange */}
      <mesh position={[0, 7.6, -0.3]} castShadow>
        <cylinderGeometry args={[0.92, 0.92, 4.8, 16]} />
        <meshStandardMaterial map={steelTex} color="#3B4958" roughness={0.4} metalness={0.76} />
      </mesh>
      <mesh position={[0, 6.2, -0.3]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.02, 0.12, 8, 18]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.34} metalness={0.82} />
      </mesh>

      {/* Nozzle Pembuangan Air Bertekanan Tinggi ke Depan Menuju Sungai Edo */}
      <mesh position={[0, 3.3, 2.75]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.88, 1.05, 2.8, 16]} />
        <meshStandardMaterial color="#475569" roughness={0.4} metalness={0.74} />
      </mesh>
      {/* Semburan Air Jet Berbuih Keluar ke Sungai Edo */}
      {spinFactor > 0.1 && (
        <group position={[0, 3.05, 4.1]}>
          <mesh position={[0, -0.65, 2.25]} rotation={[Math.PI / 2 + 0.24, 0, 0]}>
            <cylinderGeometry args={[0.62, 1.18, 4.9, 14]} />
            <meshStandardMaterial
              map={waterTex}
              color="#7DD3FC"
              emissive="#0EA5E9"
              emissiveIntensity={0.32}
              transparent
              opacity={0.88}
              roughness={0.14}
            />
          </mesh>
          {/* Lingkaran buih putih tepat di permukaan Sungai Edo */}
          <mesh position={[0, -1.85, 4.35]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.3, 1.3 + Math.sin(frame * 0.4 + idx) * 0.28, 16]} />
            <meshBasicMaterial color="#F0F9FF" transparent opacity={0.75} />
          </mesh>
        </group>
      )}
    </group>
  );
};

export const GCansPumpStation3D: React.FC<{
  frame: number;
  pumpMix: number;
}> = ({ frame, pumpMix }) => {
  const concreteTex = useMemo(() => getFormworkConcreteTexture(5, 2), []);
  const floorTex = useMemo(() => getWetFloorConcreteTexture(6, 4), []);
  const riverTex = useMemo(() => getWaterFlowTexture(5, 2), []);
  const steelTex = useMemo(() => getIndustrialSteelTexture(3, 1), []);

  // Animasi deras aliran Sungai Edo
  riverTex.offset.x = -((frame * 0.042) % 1);
  const turbineX = [-7.2, -2.4, 2.4, 7.2];

  return (
    <group>
      {/* Lantai Beton Ruang Mesin Pompa */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2.5]} receiveShadow>
        <planeGeometry args={[32, 16]} />
        <meshStandardMaterial map={floorTex} roughness={0.44} metalness={0.14} />
      </mesh>

      {/* Dinding Beton Belakang & Samping Ruang Mesin */}
      <mesh position={[0, 6.2, -6.5]} receiveShadow>
        <boxGeometry args={[30, 13.0, 0.9]} />
        <meshStandardMaterial map={concreteTex} color="#58616B" roughness={0.84} />
      </mesh>
      <mesh position={[-14.5, 6.2, -1.0]} receiveShadow>
        <boxGeometry args={[0.9, 13.0, 12.0]} />
        <meshStandardMaterial map={concreteTex} color="#58616B" roughness={0.84} />
      </mesh>
      <mesh position={[14.5, 6.2, -1.0]} receiveShadow>
        <boxGeometry args={[0.9, 13.0, 12.0]} />
        <meshStandardMaterial map={concreteTex} color="#58616B" roughness={0.84} />
      </mesh>

      {/* Plafon & Rangka Baja Industrial (I-Beam Ceiling) */}
      <mesh position={[0, 11.4, -2.5]}>
        <boxGeometry args={[30, 0.8, 12]} />
        <meshStandardMaterial color="#27303A" roughness={0.78} />
      </mesh>
      {[-9, -3, 3, 9].map((tx) => (
        <mesh key={`pbeam-${tx}`} position={[tx, 10.6, -2.5]} castShadow>
          <boxGeometry args={[0.55, 0.9, 11.6]} />
          <meshStandardMaterial map={steelTex} color="#334155" roughness={0.46} metalness={0.72} />
        </mesh>
      ))}
      {/* Lampu Sorot Plafon Industrial */}
      {[-7.2, -2.4, 2.4, 7.2].map((lx, i) => (
        <group key={`plamp-${i}`} position={[lx, 10.1, 0.2]}>
          <mesh>
            <boxGeometry args={[2.2, 0.16, 0.6]} />
            <meshStandardMaterial color="#1F2937" roughness={0.5} />
          </mesh>
          <mesh position={[0, -0.1, 0]}>
            <boxGeometry args={[1.9, 0.06, 0.44]} />
            <meshStandardMaterial color="#E0F2FE" emissive="#BAE6FD" emissiveIntensity={1.25} />
          </mesh>
        </group>
      ))}

      {/* Catwalk Inspeksi Baja + Railing Kuning di Belakang Turbin */}
      <group position={[0, 7.2, -4.7]}>
        <mesh castShadow>
          <boxGeometry args={[27.8, 0.22, 1.9]} />
          <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.68} />
        </mesh>
        <mesh position={[0, 0.95, 0.88]}>
          <boxGeometry args={[27.8, 0.09, 0.09]} />
          <meshStandardMaterial color={V69_COLORS.warningYellow} roughness={0.48} />
        </mesh>
        {[-12, -8, -4, 0, 4, 8, 12].map((rx) => (
          <mesh key={`cw-p-${rx}`} position={[rx, 0.48, 0.88]}>
            <boxGeometry args={[0.08, 0.95, 0.08]} />
            <meshStandardMaterial color={V69_COLORS.warningYellow} roughness={0.48} />
          </mesh>
        ))}
      </group>

      {/* Pipa Header Penghubung Horizontal Raksasa di Atas */}
      <mesh position={[0, 9.2, -2.8]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[1.05, 1.05, 25.0, 18]} />
        <meshStandardMaterial map={steelTex} color="#3B4958" roughness={0.4} metalness={0.78} />
      </mesh>

      {/* ==================== 4 POMPA TURBIN MESIN JET ==================== */}
      {turbineX.map((tx, idx) => (
        <TurbineUnit key={`turb-${idx}`} x={tx} frame={frame} spinFactor={pumpMix} idx={idx} />
      ))}

      {/* ==================== SALURAN PEMBUANGAN & SUNGAI EDO ==================== */}
      <group position={[0, 0.65, 5.2]}>
        {/* Dinding beton tanggul pemisah ruang pompa -> Sungai Edo */}
        <mesh position={[0, 0.9, -3.2]} receiveShadow>
          <boxGeometry args={[32, 3.0, 0.6]} />
          <meshStandardMaterial color="#64748B" roughness={0.8} />
        </mesh>
        {/* Aliran deras Sungai Edo melebar ke depan kamera */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.35, 3.4]}>
          <planeGeometry args={[56, 14]} />
          <meshStandardMaterial
            map={riverTex}
            color="#1E6F94"
            emissive="#0C4A6E"
            emissiveIntensity={0.22}
            roughness={0.18}
            metalness={0.28}
          />
        </mesh>
        {/* Tanggul tepi jauh Sungai Edo (memanjang ke horizon) */}
        <mesh position={[0, 1.25, 10.6]}>
          <boxGeometry args={[56, 2.5, 1.6]} />
          <meshStandardMaterial color="#475569" roughness={0.86} />
        </mesh>
      </group>
    </group>
  );
};
