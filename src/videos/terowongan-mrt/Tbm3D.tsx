import React, { useMemo } from 'react';
import * as THREE from 'three';
import { getConcreteTexture, getSteelTexture, V30_COLORS } from './textures';
import { WORLD } from './timeline';

export interface Tbm3DProps {
  frame: number;
  shellOpacity: number;
  cutterAngle: number;
  screwAngle: number;
  screwFlow: number;
  erectorAngle: number;
  erectorReach: number;
  erectorHasSegment: boolean;
  pressureArrows: number;
  faceSparks: number;
}

export const Tbm3D: React.FC<Tbm3DProps> = ({
  frame,
  shellOpacity,
  cutterAngle,
  screwAngle,
  screwFlow,
  erectorAngle,
  erectorReach,
  erectorHasSegment,
  pressureArrows,
  faceSparks,
}) => {
  const steelTex = getSteelTexture();
  const concreteTex = getConcreteTexture();

  const length = WORLD.TBM_X1 - WORLD.TBM_X0; // 7.5
  const midX = (WORLD.TBM_X0 + WORLD.TBM_X1) / 2; // 5.25
  const radius = WORLD.TBM_R; // 1.2

  /* ---------------------------------------------------------------- */
  /* Partikel tanah di dalam Screw Conveyor                          */
  /* ---------------------------------------------------------------- */
  const screwPoints = useMemo(() => {
    const count = 75;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const t = i / count;
      // Posisi di sepanjang garis miring pipa ulir dari x=7.8 ke x=4.2
      const px = 7.8 - t * 3.6;
      const py = -0.5 + t * 1.0 + (Math.sin(i * 1.7) * 0.08);
      const pz = Math.cos(i * 2.3) * 0.12;
      pos[i * 3] = px;
      pos[i * 3 + 1] = py;
      pos[i * 3 + 2] = pz;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geo;
  }, []);

  /* ---------------------------------------------------------------- */
  /* Partikel percikan galian di muka Cutterhead                      */
  /* ---------------------------------------------------------------- */
  const sparkPoints = useMemo(() => {
    const count = 60;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const r = 0.4 + (i % 5) * 0.18;
      pos[i * 3] = WORLD.TBM_X1 + 0.15;
      pos[i * 3 + 1] = Math.sin(angle) * r;
      pos[i * 3 + 2] = Math.cos(angle) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geo;
  }, []);

  return (
    <group position={[0, WORLD.TUNNEL_Y, WORLD.TUNNEL_Z]}>
      {/* ------------------------------------------------------------ */}
      {/* 1. Silinder Pelindung Baja TBM (Shield Body)                 */}
      {/* ------------------------------------------------------------ */}
      {/* Paruh belakang silinder (z <= 0): selalu solid baja kuning */}
      <mesh position={[midX, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[radius, radius, length, 32, 1, true, Math.PI / 2, Math.PI]} />
        <meshStandardMaterial
          map={steelTex}
          roughness={0.5}
          metalness={0.3}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Paruh depan silinder (z >= 0): transparan saat mode tembus pandang (Scene 4) */}
      <mesh position={[midX, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[radius, radius, length, 32, 1, true, -Math.PI / 2, Math.PI]} />
        <meshStandardMaterial
          map={steelTex}
          roughness={0.5}
          metalness={0.3}
          transparent={shellOpacity < 0.99}
          opacity={shellOpacity}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Ring-ring penguat baja di badan luar TBM */}
      {[WORLD.TBM_X0 + 0.2, midX - 1.2, midX + 1.2, WORLD.TBM_X1 - 0.4].map((rx, idx) => (
        <mesh key={`rib-${idx}`} position={[rx, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[radius * 1.02, radius * 1.02, 0.18, 28, 1, true]} />
          <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.4} />
        </mesh>
      ))}

      {/* ------------------------------------------------------------ */}
      {/* 2. Kepala Bor Raksasa (Cutterhead 3D) di x = TBM_X1          */}
      {/* ------------------------------------------------------------ */}
      <group position={[WORLD.TBM_X1, 0, 0]} rotation={[cutterAngle, 0, 0]}>
        {/* Piringan utama pemotong */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[radius * 1.04, radius * 1.04, 0.32, 32]} />
          <meshStandardMaterial color="#D97706" roughness={0.45} metalness={0.4} />
        </mesh>

        {/* Hub poros tengah */}
        <mesh position={[0.22, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.38, 0.38, 0.2, 20]} />
          <meshStandardMaterial color="#1E293B" metalness={0.7} roughness={0.3} />
        </mesh>

        {/* 6 Lengan kisi-kisi radial */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2;
          return (
            <group key={`spoke-${i}`} rotation={[a, 0, 0]}>
              <mesh position={[0.18, radius * 0.52, 0]}>
                <boxGeometry args={[0.12, radius * 0.9, 0.18]} />
                <meshStandardMaterial color="#F59E0B" metalness={0.5} roughness={0.4} />
              </mesh>
              {/* Mata bor cakram keras (cutter discs) */}
              {[0.35, 0.65, 0.95].map((dr, di) => (
                <mesh key={`disc-${di}`} position={[0.26, radius * dr, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.11, 0.11, 0.08, 16]} />
                  <meshStandardMaterial color="#F1F5F9" metalness={0.8} roughness={0.2} />
                </mesh>
              ))}
            </group>
          );
        })}
      </group>

      {/* ------------------------------------------------------------ */}
      {/* 3. Dinding Sekat Tekanan (Pressure Bulkhead) di x = 7.6       */}
      {/* ------------------------------------------------------------ */}
      <mesh position={[7.6, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[radius * 0.98, radius * 0.98, 0.22, 28]} />
        <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.4} />
      </mesh>

      {/* ------------------------------------------------------------ */}
      {/* 4. Konveyor Pipa Ulir (Screw Conveyor)                        */}
      {/* ------------------------------------------------------------ */}
      {/* Pipa silinder luar transparan */}
      <group position={[6.0, 0.0, 0]} rotation={[0, 0, 0.28]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.26, 0.26, 3.8, 18, 1, true]} />
          <meshStandardMaterial
            color="#94A3B8"
            transparent
            opacity={0.45}
            roughness={0.2}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Poros tengah & bilah spiral ulir berputar */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.07, 0.07, 3.75, 12]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Daun ulir spiral disimulasikan dengan cincin berputar */}
        {[-1.5, -1.0, -0.5, 0, 0.5, 1.0, 1.5].map((sx, idx) => (
          <mesh
            key={`screw-fin-${idx}`}
            position={[sx, 0, 0]}
            rotation={[screwAngle + idx * 0.8, 0, 0.4]}
          >
            <cylinderGeometry args={[0.23, 0.23, 0.04, 14]} />
            <meshStandardMaterial color="#F59E0B" roughness={0.4} />
          </mesh>
        ))}
      </group>

      {/* Aliran partikel tanah bercahaya di dalam pipa ulir */}
      {screwFlow > 0.05 && (
        <points geometry={screwPoints}>
          <pointsMaterial
            color="#D97706"
            size={0.12}
            transparent
            opacity={Math.min(0.95, screwFlow * 1.2)}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </points>
      )}

      {/* ------------------------------------------------------------ */}
      {/* 5. Lengan Robot Pemasang Segmen Beton (Segment Erector)      */}
      {/* ------------------------------------------------------------ */}
      <group position={[WORLD.TBM_X0 + 1.2, 0, 0]} rotation={[erectorAngle, 0, 0]}>
        {/* Poros pangkal lengan */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.22, 0.22, 0.35, 16]} />
          <meshStandardMaterial color="#1E293B" metalness={0.7} roughness={0.3} />
        </mesh>

        {/* Tiang lengan teleskopik (memanjang sesuai erectorReach) */}
        <mesh position={[0, 0.4 + erectorReach * 0.25, 0]}>
          <boxGeometry args={[0.18, 0.7 + erectorReach * 0.5, 0.22]} />
          <meshStandardMaterial color="#EAB308" roughness={0.4} metalness={0.5} />
        </mesh>

        {/* Kepala cakar penghisap hidrolik */}
        <mesh position={[0, 0.85 + erectorReach * 0.45, 0]}>
          <boxGeometry args={[0.3, 0.12, 0.42]} />
          <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.2} />
        </mesh>

        {/* Segmen beton lengkung precast yang sedang dipegang & dipasang */}
        {erectorHasSegment && (
          <group position={[0, 0.98 + erectorReach * 0.45, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry
                args={[radius * 0.99, radius * 0.99, 1.1, 16, 1, true, Math.PI * 0.35, Math.PI * 0.3]}
              />
              <meshStandardMaterial
                map={concreteTex}
                roughness={0.85}
                side={THREE.DoubleSide}
                emissive={V30_COLORS.amber}
                emissiveIntensity={0.2}
              />
            </mesh>
          </group>
        )}
      </group>

      {/* Silinder hidrolik pendorong (Thrust Jacks) di ekor TBM */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((j) => {
        const ja = (j / 8) * Math.PI * 2;
        const jx = WORLD.TBM_X0 + 0.35;
        const jy = Math.sin(ja) * (radius * 0.85);
        const jz = Math.cos(ja) * (radius * 0.85);
        return (
          <mesh key={`jack-${j}`} position={[jx, jy, jz]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.07, 0.07, 0.65, 10]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.7} roughness={0.3} />
          </mesh>
        );
      })}

      {/* ------------------------------------------------------------ */}
      {/* 6. Panah Keseimbangan Tekanan (Scene 3 - Pressure Arrows)     */}
      {/* ------------------------------------------------------------ */}
      {pressureArrows > 0.01 && (
        <group>
          {/* Panah oranye: Tekanan tanah asli dari depan (+X) mendorong mundur (-X) */}
          {[-0.6, 0, 0.6].map((py, i) =>
            [-0.5, 0, 0.5].map((pz, j) => {
              const pulse = Math.sin(frame * 0.2 + i + j) * 0.08;
              const arrowX = WORLD.TBM_X1 + 1.6 + pulse;
              return (
                <group key={`soil-arrow-${i}-${j}`} position={[arrowX, py, pz]} rotation={[0, 0, Math.PI / 2]}>
                  {/* Batang panah */}
                  <mesh position={[0, 0.35, 0]}>
                    <cylinderGeometry args={[0.05, 0.05, 0.7, 8]} />
                    <meshBasicMaterial color="#EA580C" />
                  </mesh>
                  {/* Kepala panah */}
                  <mesh position={[0, -0.05, 0]} rotation={[Math.PI, 0, 0]}>
                    <coneGeometry args={[0.13, 0.3, 10]} />
                    <meshBasicMaterial color="#EA580C" />
                  </mesh>
                </group>
              );
            }),
          )}

          {/* Panah biru-hijau / teal: Tekanan mesin dari dalam (+X) mendorong maju setara */}
          {[-0.6, 0, 0.6].map((py, i) =>
            [-0.5, 0, 0.5].map((pz, j) => {
              const pulse = -Math.sin(frame * 0.2 + i + j) * 0.08;
              const arrowX = WORLD.TBM_X1 - 0.7 + pulse;
              return (
                <group key={`mach-arrow-${i}-${j}`} position={[arrowX, py, pz]} rotation={[0, 0, -Math.PI / 2]}>
                  {/* Batang panah */}
                  <mesh position={[0, 0.35, 0]}>
                    <cylinderGeometry args={[0.05, 0.05, 0.7, 8]} />
                    <meshBasicMaterial color="#06B6D4" />
                  </mesh>
                  {/* Kepala panah */}
                  <mesh position={[0, -0.05, 0]} rotation={[Math.PI, 0, 0]}>
                    <coneGeometry args={[0.13, 0.3, 10]} />
                    <meshBasicMaterial color="#06B6D4" />
                  </mesh>
                </group>
              );
            }),
          )}
        </group>
      )}

      {/* Percikan / serpihan galian di muka */}
      {faceSparks > 0.05 && (
        <points geometry={sparkPoints}>
          <pointsMaterial
            color="#F59E0B"
            size={0.15}
            transparent
            opacity={Math.min(1, faceSparks * 0.9)}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </points>
      )}
    </group>
  );
};
