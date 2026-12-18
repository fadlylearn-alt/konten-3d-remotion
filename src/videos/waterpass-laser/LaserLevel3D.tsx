import React from 'react';
import { getLaserBodyTexture, V45_COLORS } from './textures';

interface LaserLevel3DProps {
  /** Mode X-ray semi-transparan untuk memperlihatkan pendulum internal (Scene 3). */
  xrayMode?: boolean;
  /** Kemiringan bodi alat terhadap sumbu Z dalam radian. */
  housingTiltZ?: number;
  /** Sudut ayunan pendulum relatif terhadap vertikal gravitasi (radian). */
  pendulumAngleZ?: number;
  /** Nyala/matinya dioda laser hijau pada 4 menara prisma. */
  laserOn?: boolean;
  /** Kedipan alarm error saat miring >3 derajat (Scene 6). */
  alarmActive?: boolean;
  /** Nilai 0..1 untuk denyut gelombang alarm. */
  alarmPulse?: number;
  /** Tampilkan tripod mini lipat di bawah unit laser. */
  showTripod?: boolean;
}

/**
 * Model 3D Hero: Waterpass Laser 4D 360° (16 Line) + Tripod Mini.
 * Memiliki 4 menara prisma kaca 360° (atas, bawah, kiri, kanan), bodi rugged hitam-hijau,
 * mekanisme pendulum gravitasi internal (saat xrayMode), dan indikator alarm.
 */
export const LaserLevel3D: React.FC<LaserLevel3DProps> = ({
  xrayMode = false,
  housingTiltZ = 0,
  pendulumAngleZ = 0,
  laserOn = true,
  alarmActive = false,
  alarmPulse = 0,
  showTripod = true,
}) => {
  const bodyTex = getLaserBodyTexture();
  const diodeColor = alarmActive ? V45_COLORS.danger : V45_COLORS.laser;
  const diodeEmissive = laserOn ? (alarmActive ? 1.5 : 1.35) : 0.08;

  // Tinggi dudukan tripod mini
  const baseY = showTripod ? 0.44 : 0.0;

  return (
    <group>
      {/* =========================== TRIPOD MINI =========================== */}
      {showTripod && (
        <group position={[0, 0, 0]}>
          {/* Hub tengah & kolom ulir elevasi */}
          <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.13, 0.16, 0.12, 16]} />
            <meshStandardMaterial color="#1E293B" metalness={0.55} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.38, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.055, 0.14, 16]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.75} roughness={0.25} />
          </mesh>
          {/* Cincin pengunci fine-tune emas/amber */}
          <mesh position={[0, 0.34, 0]} castShadow>
            <cylinderGeometry args={[0.105, 0.105, 0.045, 20]} />
            <meshStandardMaterial color={V45_COLORS.amber} metalness={0.45} roughness={0.35} />
          </mesh>

          {/* 3 Kaki tripod miring presisi dengan sepatu karet */}
          {[0, 1, 2].map((i) => {
            const angle = (i * Math.PI * 2) / 3 + Math.PI / 6;
            const spread = 0.24;
            return (
              <group key={`leg-${i}`} rotation={[0, angle, 0]}>
                <group position={[spread * 0.52, 0.14, 0]} rotation={[0, 0, 0.68]}>
                  <mesh castShadow receiveShadow>
                    <cylinderGeometry args={[0.032, 0.024, 0.42, 10]} />
                    <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
                  </mesh>
                  {/* Sepatu karet anti-slip */}
                  <mesh position={[0, -0.21, 0]}>
                    <sphereGeometry args={[0.034, 10, 10]} />
                    <meshStandardMaterial color="#0F172A" roughness={0.85} />
                  </mesh>
                </group>
              </group>
            );
          })}
        </group>
      )}

      {/* ====================== UNIT LASER WATERPASS 4D ====================== */}
      <group position={[0, baseY, 0]} rotation={[0, 0, housingTiltZ]}>
        {/* Pelat dasar pengatur putaran 360° */}
        <mesh position={[0, 0.03, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.27, 0.29, 0.06, 24]} />
          <meshStandardMaterial color="#1E293B" metalness={0.45} roughness={0.4} />
        </mesh>

        {/* Bodi utama unit (mode solid atau X-ray semi-transparan) */}
        <mesh position={[0, 0.28, 0]} castShadow={!xrayMode} receiveShadow>
          <boxGeometry args={[0.42, 0.42, 0.36]} />
          <meshStandardMaterial
            map={bodyTex}
            color={xrayMode ? '#334155' : '#1E2633'}
            roughness={0.42}
            metalness={0.28}
            transparent={xrayMode}
            opacity={xrayMode ? 0.28 : 1}
            depthWrite={!xrayMode}
          />
        </mesh>

        {/* Bumper karet hijau-hitam di keempat sudut bodi */}
        {[
          [-0.2, -0.17],
          [0.2, -0.17],
          [-0.2, 0.17],
          [0.2, 0.17],
        ].map(([bx, bz], idx) => (
          <mesh key={`bumper-${idx}`} position={[bx, 0.28, bz]} castShadow={!xrayMode}>
            <boxGeometry args={[0.055, 0.43, 0.055]} />
            <meshStandardMaterial
              color={V45_COLORS.laserRubber}
              roughness={0.65}
              transparent={xrayMode}
              opacity={xrayMode ? 0.45 : 1}
            />
          </mesh>
        ))}

        {/* Keypad kontrol di sisi depan atas & tombol power */}
        <mesh position={[0, 0.26, 0.186]}>
          <boxGeometry args={[0.24, 0.16, 0.015]} />
          <meshStandardMaterial color="#0F172A" roughness={0.5} transparent={xrayMode} opacity={xrayMode ? 0.35 : 1} />
        </mesh>
        {[-0.06, 0, 0.06].map((kx, idx) => (
          <mesh key={`btn-${idx}`} position={[kx, 0.26, 0.197]}>
            <cylinderGeometry args={[0.02, 0.02, 0.01, 12]} />
            <meshStandardMaterial
              color={idx === 1 ? (alarmActive ? V45_COLORS.danger : V45_COLORS.laser) : V45_COLORS.amber}
              emissive={idx === 1 ? (alarmActive ? V45_COLORS.danger : V45_COLORS.laser) : V45_COLORS.amber}
              emissiveIntensity={0.65}
            />
          </mesh>
        ))}

        {/* Indikator LED status alarm di puncak bodi */}
        <mesh position={[0.14, 0.505, 0.11]}>
          <sphereGeometry args={[0.026, 12, 12]} />
          <meshStandardMaterial
            color={alarmActive ? V45_COLORS.danger : V45_COLORS.laser}
            emissive={alarmActive ? V45_COLORS.danger : V45_COLORS.laser}
            emissiveIntensity={alarmActive ? 1.6 * (0.4 + alarmPulse * 0.6) : 0.9}
          />
        </mesh>

        {/* ---------------- 4 MENARA KACA PRISMA LASER 360° ---------------- */}
        {/* 1. Menara Atas (Horizontal Ceiling 360°) */}
        <group position={[0, 0.56, 0]}>
          <mesh castShadow={!xrayMode}>
            <cylinderGeometry args={[0.105, 0.115, 0.13, 16]} />
            <meshStandardMaterial color="#111827" metalness={0.5} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.01, 0]}>
            <cylinderGeometry args={[0.095, 0.095, 0.065, 16]} />
            <meshStandardMaterial
              color={diodeColor}
              emissive={diodeColor}
              emissiveIntensity={diodeEmissive}
              roughness={0.15}
            />
          </mesh>
          <mesh position={[0, 0.075, 0]}>
            <cylinderGeometry args={[0.11, 0.11, 0.025, 16]} />
            <meshStandardMaterial color={V45_COLORS.laserRubber} roughness={0.5} />
          </mesh>
        </group>

        {/* 2. Menara Bawah (Horizontal Floor 360°) */}
        <group position={[0, 0.09, 0]}>
          <mesh>
            <cylinderGeometry args={[0.14, 0.14, 0.055, 16]} />
            <meshStandardMaterial
              color={diodeColor}
              emissive={diodeColor}
              emissiveIntensity={diodeEmissive * 0.9}
              roughness={0.15}
            />
          </mesh>
        </group>

        {/* 3. Menara Sisi Kanan (Vertical 360°) */}
        <group position={[0.26, 0.31, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <mesh>
            <cylinderGeometry args={[0.088, 0.095, 0.11, 16]} />
            <meshStandardMaterial color="#111827" metalness={0.5} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.008, 0]}>
            <cylinderGeometry args={[0.078, 0.078, 0.058, 16]} />
            <meshStandardMaterial
              color={diodeColor}
              emissive={diodeColor}
              emissiveIntensity={diodeEmissive}
              roughness={0.15}
            />
          </mesh>
        </group>

        {/* 4. Menara Sisi Kiri (Vertical 360°) */}
        <group position={[-0.26, 0.31, 0]} rotation={[0, 0, Math.PI / 2]}>
          <mesh>
            <cylinderGeometry args={[0.088, 0.095, 0.11, 16]} />
            <meshStandardMaterial color="#111827" metalness={0.5} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.008, 0]}>
            <cylinderGeometry args={[0.078, 0.078, 0.058, 16]} />
            <meshStandardMaterial
              color={diodeColor}
              emissive={diodeColor}
              emissiveIntensity={diodeEmissive}
              roughness={0.15}
            />
          </mesh>
        </group>

        {/* -------------- MEKANISME PENDULUM GRAVITASI (X-RAY) -------------- */}
        {xrayMode && (
          <group position={[0, 0.42, 0]}>
            {/* Cincin gimbal atas */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.075, 0.012, 8, 24]} />
              <meshStandardMaterial color="#CBD5E1" metalness={0.8} roughness={0.25} />
            </mesh>

            {/* Busur panduan batas kemiringan ±3° di bawah */}
            <mesh position={[0, -0.26, 0]} rotation={[0, 0, 0]}>
              <torusGeometry args={[0.14, 0.009, 8, 28, Math.PI * 0.42]} />
              <meshBasicMaterial color={V45_COLORS.amber2} />
            </mesh>

            {/* Rakitan pendulum yang mengayun & stabil mengikuti gravitasi */}
            <group rotation={[0, 0, -housingTiltZ + pendulumAngleZ]}>
              {/* Batang poros vertikal presisi */}
              <mesh position={[0, -0.14, 0]}>
                <cylinderGeometry args={[0.016, 0.016, 0.28, 12]} />
                <meshStandardMaterial color="#E2E8F0" metalness={0.85} roughness={0.2} />
              </mesh>
              {/* Modul optik laser di tengah pendulum */}
              <mesh position={[0, -0.09, 0]}>
                <boxGeometry args={[0.12, 0.08, 0.12]} />
                <meshStandardMaterial
                  color={V45_COLORS.laserRubber}
                  emissive={V45_COLORS.laser}
                  emissiveIntensity={0.45}
                  metalness={0.4}
                  roughness={0.3}
                />
              </mesh>
              {/* Bandul pemberat kuningan (brass plumb weight) di ujung bawah */}
              <mesh position={[0, -0.27, 0]}>
                <cylinderGeometry args={[0.068, 0.052, 0.08, 18]} />
                <meshStandardMaterial
                  color={V45_COLORS.amber2}
                  emissive={V45_COLORS.amber}
                  emissiveIntensity={0.25}
                  metalness={0.75}
                  roughness={0.25}
                />
              </mesh>
              {/* Panah gravitasi cyan-amber ke bawah */}
              <mesh position={[0, -0.37, 0]}>
                <cylinderGeometry args={[0.012, 0.012, 0.11, 10]} />
                <meshBasicMaterial color={V45_COLORS.cyanBright} />
              </mesh>
              <mesh position={[0, -0.44, 0]} rotation={[Math.PI, 0, 0]}>
                <coneGeometry args={[0.036, 0.065, 12]} />
                <meshBasicMaterial color={V45_COLORS.cyanBright} />
              </mesh>
            </group>
          </group>
        )}

        {/* -------------- GELOMBANG ALARM MERAH-AMBER (SCENE 6) -------------- */}
        {alarmActive && (
          <group position={[0, 0.36, 0]}>
            {[0, 1, 2].map((ringIdx) => {
              const phase = (alarmPulse + ringIdx * 0.33) % 1;
              const radius = 0.42 + phase * 0.85;
              const alpha = (1 - phase) * 0.78;
              return (
                <mesh key={`alarm-ring-${ringIdx}`} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[radius, 0.022, 10, 48]} />
                  <meshBasicMaterial
                    color={ringIdx % 2 === 0 ? V45_COLORS.danger : V45_COLORS.amber2}
                    transparent
                    opacity={alpha}
                  />
                </mesh>
              );
            })}
          </group>
        )}
      </group>
    </group>
  );
};
