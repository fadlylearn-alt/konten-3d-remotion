import React from 'react';
import {
  getAbsPlasticTexture,
  getRebarMetalTexture,
  getScannerLcdTexture,
  V42_COLORS,
} from './textures';

type Vec3 = [number, number, number];

export interface WallScanner5in1Props {
  position?: Vec3;
  rotation?: Vec3;
  scale?: number;
  /** Mode tampilan layar LCD & LED indikator atas */
  mode?: 'danger' | 'safe' | 'showcase';
  /** 0..1 intensitas gelombang sensor cyan menembus dinding dari sisi belakang scanner */
  scanWaveIntensity?: number;
  frame?: number;
}

/**
 * Model 3D Wall Scanner 5-in-1:
 * Bodi ergonomis ABS hitam-kuning-abu, layar LCD menyala dengan ikon sinyal & panah pusat,
 * lampu indikator LED di atas layar, serta pemancar gelombang sensor cyan.
 */
export const WallScanner5in1: React.FC<WallScanner5in1Props> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  mode = 'showcase',
  scanWaveIntensity = 0,
  frame = 0,
}) => {
  const absBlack = getAbsPlasticTexture('black');
  const absYellow = getAbsPlasticTexture('yellow');
  const lcdTex = getScannerLcdTexture(mode);

  const ledColor =
    mode === 'danger' ? '#EF4444' : mode === 'safe' ? '#22C55E' : '#22D3EE';
  const ledPulse =
    mode === 'danger'
      ? 1.15 + Math.sin(frame * 0.45) * 0.65
      : mode === 'safe'
      ? 1.35
      : 1.0 + Math.sin(frame * 0.14) * 0.25;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Badan utama ABS hitam-abu ergonomis */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.56, 1.08, 0.22]} />
        <meshStandardMaterial map={absBlack} color="#1E293B" roughness={0.48} metalness={0.14} />
      </mesh>

      {/* Kepala sensor atas melebar + lekukan penanda pusat (center notch) */}
      <mesh position={[-0.17, 0.56, 0]} castShadow>
        <boxGeometry args={[0.24, 0.14, 0.22]} />
        <meshStandardMaterial map={absYellow} color="#F59E0B" roughness={0.38} metalness={0.08} />
      </mesh>
      <mesh position={[0.17, 0.56, 0]} castShadow>
        <boxGeometry args={[0.24, 0.14, 0.22]} />
        <meshStandardMaterial map={absYellow} color="#F59E0B" roughness={0.38} metalness={0.08} />
      </mesh>
      {/* Penanda pusat atas (V-groove bridge) */}
      <mesh position={[0, 0.51, 0]}>
        <boxGeometry args={[0.12, 0.08, 0.2]} />
        <meshStandardMaterial color="#0F172A" roughness={0.55} />
      </mesh>

      {/* Grip karet samping kiri & kanan (ergonomis abu gelap bergerigi) */}
      {[-0.295, 0.295].map((gx, gi) => (
        <group key={`grip-${gi}`} position={[gx, -0.06, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.055, 0.78, 0.18]} />
            <meshStandardMaterial color="#334155" roughness={0.78} metalness={0.05} />
          </mesh>
          {[-0.24, -0.12, 0, 0.12, 0.24].map((ry, ri) => (
            <mesh key={`rib-${ri}`} position={[gx > 0 ? 0.025 : -0.025, ry, 0]}>
              <boxGeometry args={[0.02, 0.035, 0.16]} />
              <meshStandardMaterial color="#F59E0B" roughness={0.45} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Bingkai bezel kuning-amber di depan layar */}
      <mesh position={[0, 0.11, 0.112]} castShadow>
        <boxGeometry args={[0.46, 0.56, 0.024]} />
        <meshStandardMaterial map={absYellow} color="#F59E0B" roughness={0.36} metalness={0.1} />
      </mesh>

      {/* Lampu indikator LED menyala di atas layar */}
      <mesh position={[0, 0.34, 0.128]}>
        <boxGeometry args={[0.26, 0.048, 0.018]} />
        <meshStandardMaterial
          color={ledColor}
          emissive={ledColor}
          emissiveIntensity={ledPulse}
          roughness={0.2}
        />
      </mesh>

      {/* Layar LCD bercahaya dengan ikon sinyal & panah pusat */}
      <mesh position={[0, 0.07, 0.127]}>
        <planeGeometry args={[0.38, 0.42]} />
        <meshStandardMaterial
          map={lcdTex}
          emissiveMap={lcdTex}
          emissive="#FFFFFF"
          emissiveIntensity={0.85}
          roughness={0.18}
        />
      </mesh>

      {/* Panel tombol kontrol bawah (MODE / POWER / CAL) */}
      <mesh position={[0, -0.32, 0.115]}>
        <boxGeometry args={[0.42, 0.22, 0.018]} />
        <meshStandardMaterial color="#0F172A" roughness={0.5} />
      </mesh>
      {/* Tombol utama kuning */}
      <mesh position={[0, -0.29, 0.128]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.055, 0.055, 0.022, 20]} />
        <meshStandardMaterial color="#F59E0B" roughness={0.35} />
      </mesh>
      {/* Tombol kiri & kanan abu */}
      {[-0.13, 0.13].map((bx, bi) => (
        <mesh key={`btn-${bi}`} position={[bx, -0.34, 0.126]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.036, 0.036, 0.02, 16]} />
          <meshStandardMaterial color="#64748B" roughness={0.4} />
        </mesh>
      ))}

      {/* Pad sensor karet di belakang scanner (menempel tembok) */}
      <mesh position={[0, 0.12, -0.116]}>
        <boxGeometry args={[0.44, 0.68, 0.016]} />
        <meshStandardMaterial color="#0F172A" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.22, -0.125]}>
        <ringGeometry args={[0.09, 0.14, 24]} />
        <meshBasicMaterial color={V42_COLORS.cyanBright} side={2} />
      </mesh>

      {/* Gelombang sensor cyan menembus dinding saat pemindaian aktif */}
      {scanWaveIntensity > 0.02 && (
        <group position={[0, 0.16, -0.16]}>
          {[0, 1, 2].map((wi) => {
            const cyc = ((frame * 0.055 + wi * 0.33) % 1);
            const ringScale = 0.45 + cyc * 1.45;
            const ringZ = -cyc * 0.58;
            const op = (1 - cyc) * 0.85 * scanWaveIntensity;
            const waveColor = mode === 'danger' ? '#EF4444' : mode === 'safe' ? '#22C55E' : '#22D3EE';
            return (
              <mesh
                key={`wave-${wi}`}
                position={[0, 0, ringZ]}
                scale={[ringScale, ringScale, 1]}
              >
                <torusGeometry args={[0.26, 0.018, 10, 32]} />
                <meshStandardMaterial
                  color={waveColor}
                  emissive={waveColor}
                  emissiveIntensity={1.4}
                  transparent
                  opacity={op}
                />
              </mesh>
            );
          })}
          {/* Kerucut sorotan pindai cyan menembus plester */}
          <mesh position={[0, 0, -0.26]} rotation={[-Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.42, 0.52, 24, 1, true]} />
            <meshBasicMaterial
              color={mode === 'danger' ? '#EF4444' : mode === 'safe' ? '#22C55E' : '#06B6D4'}
              transparent
              opacity={0.18 * scanWaveIntensity}
              side={2}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}
    </group>
  );
};

export interface DrillBit3DProps {
  position?: Vec3;
  rotation?: Vec3;
  scale?: number;
  spinAngle?: number;
  /** 0..1 intensitas percikan api kuning (korslet / kena besi) */
  sparkIntensity?: number;
  /** 0..1 intensitas semburan partikel air (pipa bocor) */
  waterSprayIntensity?: number;
  frame?: number;
}

/**
 * Model 3D Mesin Bor (moncong + chuck bergigi + mata bor beton spiral berputar)
 * Titik nol (0, 0, 0) berada tepat di ujung lancip mata bor (arah -Z menembus tembok).
 */
export const DrillBit3D: React.FC<DrillBit3DProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  spinAngle = 0,
  sparkIntensity = 0,
  waterSprayIntensity = 0,
  frame = 0,
}) => {
  const rebarTex = getRebarMetalTexture();
  const absYellow = getAbsPlasticTexture('yellow');

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Bagian berputar: Mata bor spiral + Chuck */}
      <group rotation={[0, 0, spinAngle]}>
        {/* Ujung lancip karbida (di z = 0 .. +0.10) */}
        <mesh position={[0, 0, 0.05]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
          <coneGeometry args={[0.042, 0.1, 8]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.22} metalness={0.85} />
        </mesh>

        {/* Batang mata bor logam ulir (z = +0.10 .. +0.74) */}
        <mesh position={[0, 0, 0.42]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.036, 0.036, 0.64, 14]} />
          <meshStandardMaterial map={rebarTex} color="#CBD5E1" roughness={0.28} metalness={0.82} />
        </mesh>

        {/* Alur spiral ulir mata bor agar putaran terlihat tegas di kamera */}
        {[0.14, 0.24, 0.34, 0.44, 0.54, 0.64].map((fz, fi) => (
          <mesh
            key={`flute-${fi}`}
            position={[0, 0, fz]}
            rotation={[0.35, 0, fi * 1.1]}
          >
            <torusGeometry args={[0.038, 0.011, 8, 16]} />
            <meshStandardMaterial color="#475569" roughness={0.35} metalness={0.75} />
          </mesh>
        ))}

        {/* Chuck penjepit mata bor hitam bergerigi (z = +0.74 .. +1.08) */}
        <mesh position={[0, 0, 0.91]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.115, 0.085, 0.34, 18]} />
          <meshStandardMaterial color="#0F172A" roughness={0.42} metalness={0.55} />
        </mesh>
        {/* Cincin merah/kuning pada chuck untuk penanda rotasi */}
        <mesh position={[0, 0, 0.88]}>
          <boxGeometry args={[0.24, 0.03, 0.14]} />
          <meshStandardMaterial color="#F59E0B" roughness={0.35} />
        </mesh>
      </group>

      {/* Moncong bodi bor listrik kuning-hitam (tidak ikut berputar) */}
      <mesh position={[0, 0, 1.36]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.13, 0.56, 20]} />
        <meshStandardMaterial map={absYellow} color="#F59E0B" roughness={0.38} metalness={0.12} />
      </mesh>
      <mesh position={[0, 0, 1.56]} castShadow>
        <boxGeometry args={[0.28, 0.28, 0.38]} />
        <meshStandardMaterial color="#1E293B" roughness={0.5} />
      </mesh>
      {/* Pegangan bor mengarah ke bawah */}
      <mesh position={[0, -0.34, 1.54]} rotation={[0.2, 0, 0]} castShadow>
        <boxGeometry args={[0.14, 0.52, 0.18]} />
        <meshStandardMaterial color="#0F172A" roughness={0.65} />
      </mesh>

      {/* Percikan api listrik kuning menyala saat mengenai kabel AC / besi tulangan */}
      {sparkIntensity > 0.05 && (
        <group position={[0, 0, 0.02]}>
          {Array.from({ length: 12 }, (_, si) => {
            const ang = si * ((Math.PI * 2) / 12) + frame * 0.18;
            const cyc = (frame * 0.16 + si * 0.13) % 1;
            const r = 0.06 + cyc * 0.48 * sparkIntensity;
            const sx = Math.cos(ang) * r;
            const sy = Math.sin(ang) * r - cyc * cyc * 0.18;
            const sz = 0.05 + cyc * 0.24;
            return (
              <mesh key={`spark-${si}`} position={[sx, sy, sz]} rotation={[0, 0, ang]}>
                <boxGeometry args={[0.08 * (1 - cyc * 0.5), 0.022, 0.022]} />
                <meshStandardMaterial
                  color="#FEF08A"
                  emissive="#FACC15"
                  emissiveIntensity={2.2 * sparkIntensity}
                  transparent
                  opacity={(1 - cyc) * sparkIntensity}
                />
              </mesh>
            );
          })}
        </group>
      )}

      {/* Semprotan partikel air bertekanan saat bor menembus pipa PVC */}
      {waterSprayIntensity > 0.05 && (
        <group position={[0, 0, 0.02]}>
          {Array.from({ length: 18 }, (_, wi) => {
            const cyc = (frame * 0.11 + wi * 0.09) % 1;
            const spreadAng = ((wi % 6) - 2.5) * 0.34;
            const lift = 0.18 + (wi % 3) * 0.12;
            const wx = Math.sin(spreadAng) * cyc * 0.72;
            const wy = lift * cyc - cyc * cyc * 0.55;
            const wz = cyc * 0.95;
            return (
              <mesh key={`spray-${wi}`} position={[wx, wy, wz]}>
                <sphereGeometry args={[0.036 * (1 - cyc * 0.4), 8, 8]} />
                <meshStandardMaterial
                  color="#38BDF8"
                  emissive="#0EA5E9"
                  emissiveIntensity={0.75}
                  transparent
                  opacity={(1 - cyc * 0.7) * waterSprayIntensity}
                />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};
