import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Leveler3D } from './Leveler3D';
import {
  getBackdropTexture,
  getConcreteSlabTexture,
  getGraniteTexture,
  getMortarTexture,
  getNotchedMortarTexture,
  getSoilTexture,
  V38_COLORS,
} from './textures';
import { FLOOR_WORLD } from './timeline';

type Vec3 = [number, number, number];

export interface World3DProps {
  frame: number;
  /** 0..1 — popping tenda segitiga di tengah depan (Scene 1 & Scene 5) */
  poppingAmount: number;
  /** 0..1 — transparansi ubin granit agar terlihat 5 totol semen di bawahnya (Scene 3) */
  xrayAmount: number;
  /** 0..1 — nyala merah-oranye rongga udara kopong (Scene 3) */
  voidGlow: number;
  /** 0..1 — efek suhu naik + partikel gelombang panas + ekspansi horizontal (Scene 4) */
  thermalHeat: number;
  /** 0..1 — panah gaya horizontal saling dorong (Scene 4 & 5) */
  horizontalForce: number;
  /** 0..1 — panah gaya vertikal melompat ke atas (Scene 5) */
  verticalForce: number;
  /** 0..1 — apakah mode solusi Scene 6 aktif (perekat bergerigi + alat perata) */
  solutionMode: number;
  /** 0..1 — progres perataan perekat bergerigi (Scene 6) */
  notchedProgress: number;
  /** 0..1 — progres turunnya ubin ke perekat (Scene 6) */
  tileDropProgress: number;
  /** 0..1 — progres turunnya alat perata ke celah nat (Scene 6) */
  levelerDropProgress: number;
  /** 0..1 — putaran 90 derajat pin T (Scene 6) */
  pinLockProgress: number;
  /** 0..1 — putaran mur hitam mengunci rata 0 mm (Scene 6) */
  nutTightenProgress: number;
  /** 0..1 — garis laser hijau rata sempurna (Scene 6) */
  laserLevelProgress: number;
  /** 0..1 — kilap cahaya menyapu permukaan lantai final (Scene 7A) */
  glossSweep: number;
  /** 0..1 — latar redup + turntable 3D alat perata di atas-tengah layar (Scene 7B) */
  ctaMix: number;
  /** Posisi & target kamera aktif untuk menempelkan bidang redup & turntable */
  camPos: Vec3;
  lookAt: Vec3;
}

/** Panah 3D gaya tekan (batang + kerucut kepala) */
const ForceArrow3D: React.FC<{
  position: Vec3;
  rotation: Vec3;
  length: number;
  color: string;
  opacity?: number;
  scale?: number;
}> = ({ position, rotation, length, color, opacity = 1, scale = 1 }) => {
  if (opacity <= 0.02) return null;
  const shaftLen = Math.max(0.2, length - 0.36);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, shaftLen / 2, 0]}>
        <cylinderGeometry args={[0.075, 0.075, shaftLen, 14]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.65}
          transparent={opacity < 0.99}
          opacity={opacity}
        />
      </mesh>
      <mesh position={[0, shaftLen + 0.18, 0]}>
        <coneGeometry args={[0.19, 0.42, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.85}
          transparent={opacity < 0.99}
          opacity={opacity}
        />
      </mesh>
    </group>
  );
};

export const World3D: React.FC<World3DProps> = ({
  frame,
  poppingAmount,
  xrayAmount,
  voidGlow,
  thermalHeat,
  horizontalForce,
  verticalForce,
  solutionMode,
  notchedProgress,
  tileDropProgress,
  levelerDropProgress,
  pinLockProgress,
  nutTightenProgress,
  laserLevelProgress,
  glossSweep,
  ctaMix,
  camPos,
  lookAt,
}) => {
  const soilTex = getSoilTexture();
  const concreteTex = getConcreteSlabTexture();
  const graniteTex0 = getGraniteTexture(0);
  const graniteTex1 = getGraniteTexture(1);
  const mortarTex = getMortarTexture();
  const notchedTex = getNotchedMortarTexture();
  const backdropTex = getBackdropTexture();

  const totalW = FLOOR_WORLD.X_MAX - FLOOR_WORLD.X_MIN; // 12.4
  const totalD = Math.abs(FLOOR_WORLD.Z_BACK - FLOOR_WORLD.Z_CUT); // 7.2
  const midZ = (FLOOR_WORLD.Z_BACK + FLOOR_WORLD.Z_CUT) / 2; // -3.6

  const soilH = FLOOR_WORLD.SOIL_TOP_Y - FLOOR_WORLD.SOIL_BOTTOM_Y; // 3.95
  const soilMidY = (FLOOR_WORLD.SOIL_TOP_Y + FLOOR_WORLD.SOIL_BOTTOM_Y) / 2;

  const slabH = FLOOR_WORLD.SLAB_TOP_Y - FLOOR_WORLD.SLAB_BOTTOM_Y; // 1.45
  const slabMidY = (FLOOR_WORLD.SLAB_TOP_Y + FLOOR_WORLD.SLAB_BOTTOM_Y) / 2;

  // Grid ubin 4 kolom x 3 baris (ukuran ubin 2.75 -> total lebar ~11.1, kedalaman ~8.3 di dalam diorama)
  const tileSize = 2.68;
  const tileH = FLOOR_WORLD.TILE_THICKNESS;
  const useNormalGap = solutionMode > 0.2 || glossSweep > 0.1;
  const gap = useNormalGap ? FLOOR_WORLD.TILE_GAP_NORMAL : FLOOR_WORLD.TILE_GAP_TIGHT;
  const stepX = tileSize + gap;
  const stepZ = tileSize * 0.86 + gap;

  const colCenters = [-1.5 * stepX, -0.5 * stepX, 0.5 * stepX, 1.5 * stepX];
  const rowCenters = [-1.18, -1.18 - stepZ, -1.18 - 2 * stepZ];

  /* ---------------------------------------------------------------- */
  /* Partikel gelombang panas merah-oranye (Scene 4)                   */
  /* ---------------------------------------------------------------- */
  const heatParticles = useMemo(() => {
    return Array.from({ length: 28 }, (_, i) => ({
      x: -4.6 + (i % 7) * 1.52 + Math.sin(i * 2.1) * 0.35,
      z: -0.6 - Math.floor(i / 7) * 1.55,
      phase: i * 0.43,
      speed: 0.045 + (i % 4) * 0.012,
    }));
  }, []);

  /* ---------------------------------------------------------------- */
  /* Partikel debu retak saat popping (Scene 1 & 5)                   */
  /* ---------------------------------------------------------------- */
  const dustParticles = useMemo(() => {
    return Array.from({ length: 22 }, (_, i) => {
      const a = (i / 22) * Math.PI * 2;
      return {
        vx: Math.cos(a) * (0.4 + (i % 3) * 0.35),
        vz: Math.sin(a) * 0.45,
        vy: 0.6 + (i % 4) * 0.38,
        size: 0.04 + (i % 3) * 0.025,
      };
    });
  }, []);

  /* ---------------------------------------------------------------- */
  /* Geometri basis kamera untuk bidang redup & turntable CTA         */
  /* ---------------------------------------------------------------- */
  const ctaBasis = useMemo(() => {
    const camV = new THREE.Vector3(...camPos);
    const lookV = new THREE.Vector3(...lookAt);
    const forward = lookV.clone().sub(camV).normalize();
    const worldUp = new THREE.Vector3(0, 1, 0);
    const right = new THREE.Vector3().crossVectors(forward, worldUp).normalize();
    const up = new THREE.Vector3().crossVectors(right, forward).normalize();

    const mat = new THREE.Matrix4().makeBasis(right, up, forward.clone().negate());
    const quat = new THREE.Quaternion().setFromRotationMatrix(mat);
    const euler = new THREE.Euler().setFromQuaternion(quat);

    const bgCenter = camV.clone().add(forward.clone().multiplyScalar(6.6));
    const toolCenter = camV
      .clone()
      .add(forward.clone().multiplyScalar(4.0))
      .add(up.clone().multiplyScalar(0.88));
    const lightCenter = camV
      .clone()
      .add(forward.clone().multiplyScalar(2.4))
      .add(right.clone().multiplyScalar(1.4))
      .add(up.clone().multiplyScalar(1.8));

    return {
      bgPos: [bgCenter.x, bgCenter.y, bgCenter.z] as Vec3,
      bgRot: [euler.x, euler.y, euler.z] as Vec3,
      toolPos: [toolCenter.x, toolCenter.y, toolCenter.z] as Vec3,
      lightPos: [lightCenter.x, lightCenter.y, lightCenter.z] as Vec3,
    };
  }, [camPos, lookAt]);

  // Animasi Scene 6 untuk dua ubin tengah depan (col 1 & col 2, row 0)
  const rightTileLippage = solutionMode > 0.05 ? (1 - nutTightenProgress) * 0.16 : 0;
  const frontPairDropOffset = solutionMode > 0.05 ? (1 - tileDropProgress) * 1.15 : 0;
  const levelerY = FLOOR_WORLD.TILE_TOP_Y + (1 - levelerDropProgress) * 1.35;

  const tileOpacity = 1 - xrayAmount * 0.64;
  const thermalExpandX = 1 + thermalHeat * 0.016;
  const pulseVoid = 0.55 + Math.sin(frame * 0.2) * 0.35;

  return (
    <group>
      {/* 1. Latar studio arsitektur besar */}
      <mesh position={[0, 4, -20]}>
        <planeGeometry args={[52, 42]} />
        <meshBasicMaterial map={backdropTex} depthWrite={false} />
      </mesh>

      {/* Dinding ruangan interior belakang & kiri agar terasa seperti lantai rumah asli */}
      <group>
        {/* Dinding belakang */}
        <mesh position={[0, 2.5, FLOOR_WORLD.Z_BACK - 0.18]} receiveShadow>
          <boxGeometry args={[totalW + 0.4, 5.2, 0.36]} />
          <meshStandardMaterial color={V38_COLORS.wallLight} roughness={0.85} />
        </mesh>
        {/* Plint / baseboard gelap di kaki dinding */}
        <mesh position={[0, 0.44 + 0.18, FLOOR_WORLD.Z_BACK + 0.02]}>
          <boxGeometry args={[totalW, 0.36, 0.08]} />
          <meshStandardMaterial color="#334155" roughness={0.6} />
        </mesh>
        {/* Dinding samping kiri cutaway */}
        <mesh position={[FLOOR_WORLD.X_MIN - 0.18, 2.5, midZ]} receiveShadow>
          <boxGeometry args={[0.36, 5.2, totalD]} />
          <meshStandardMaterial color="#DDD8CE" roughness={0.88} />
        </mesh>
      </group>

      {/* 2. Lapisan Tanah Padat Dalam (mengisi bagian bawah frame 9:16 secara proporsional) */}
      <mesh position={[0, soilMidY, midZ]} receiveShadow>
        <boxGeometry args={[totalW, soilH, totalD]} />
        <meshStandardMaterial map={soilTex} roughness={0.96} />
      </mesh>

      {/* Alas plinth tipis di dasar tanah */}
      <mesh position={[0, FLOOR_WORLD.SOIL_BOTTOM_Y - 0.12, midZ]}>
        <boxGeometry args={[totalW + 0.16, 0.24, totalD + 0.16]} />
        <meshStandardMaterial color="#1E293B" roughness={0.85} />
      </mesh>

      {/* 3. Pelat Beton Struktur Bertulang (y: -1.45 .. 0.0) */}
      <mesh position={[0, slabMidY, midZ]} receiveShadow castShadow>
        <boxGeometry args={[totalW, slabH, totalD]} />
        <meshStandardMaterial map={concreteTex} roughness={0.88} />
      </mesh>

      {/* Tulangan baja beton (rebar) terlihat di bidang potong z = 0 */}
      {[-5.2, -3.9, -2.6, -1.3, 0, 1.3, 2.6, 3.9, 5.2].map((rx, idx) => (
        <group key={`rebar-row-${idx}`}>
          <mesh position={[rx, slabMidY + 0.32, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.065, 0.065, 0.12, 12]} />
            <meshStandardMaterial color={V38_COLORS.rebar} metalness={0.78} roughness={0.28} />
          </mesh>
          <mesh position={[rx, slabMidY - 0.32, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.065, 0.065, 0.12, 12]} />
            <meshStandardMaterial color={V38_COLORS.rebar} metalness={0.78} roughness={0.28} />
          </mesh>
        </group>
      ))}
      {/* Besi tulangan melintang horizontal */}
      <mesh position={[0, slabMidY, 0.025]}>
        <boxGeometry args={[totalW - 0.3, 0.06, 0.04]} />
        <meshStandardMaterial color="#475569" metalness={0.75} roughness={0.32} />
      </mesh>

      {/* 4. Lapisan Perekat / Adukan Semen di atas pelat beton */}
      {solutionMode < 0.5 && glossSweep <= 0.05 ? (
        /* Mode bermasalah (Scene 1, 3, 4, 5): Adukan Semen Ditotol 5 titik per ubin + Rongga Kosong */
        <group>
          {rowCenters.map((rz, rIdx) =>
            colCenters.map((cx, cIdx) => {
              const offsets: [number, number][] = [
                [0, 0],
                [-0.85, -0.72],
                [0.85, -0.72],
                [-0.85, 0.72],
                [0.85, 0.72],
              ];
              return (
                <group key={`totol-tile-${rIdx}-${cIdx}`}>
                  {offsets.map(([ox, oz], oi) => (
                    <mesh
                      key={`blob-${oi}`}
                      position={[cx + ox, FLOOR_WORLD.SLAB_TOP_Y + 0.11, rz + oz]}
                      receiveShadow
                    >
                      <cylinderGeometry args={[0.34, 0.44, 0.22, 16]} />
                      <meshStandardMaterial map={mortarTex} roughness={0.95} />
                    </mesh>
                  ))}
                  {/* Rongga udara menyala merah-oranye di sekeliling totolan saat Scene 3 */}
                  {voidGlow > 0.02 && (
                    <mesh position={[cx, FLOOR_WORLD.SLAB_TOP_Y + 0.09, rz]}>
                      <boxGeometry args={[tileSize * 0.92, 0.12, tileSize * 0.8]} />
                      <meshStandardMaterial
                        color="#7F1D1D"
                        emissive="#EF4444"
                        emissiveIntensity={voidGlow * pulseVoid * 1.4}
                        transparent
                        opacity={voidGlow * 0.52}
                      />
                    </mesh>
                  )}
                </group>
              );
            }),
          )}
        </group>
      ) : (
        /* Mode solusi (Scene 6 & 7): Perekat Penuh Bergerigi Rata (Notched Trowel) */
        <group>
          {/* Perekat penuh untuk barisan belakang & samping */}
          <mesh position={[0, FLOOR_WORLD.SLAB_TOP_Y + 0.11, midZ]} receiveShadow>
            <boxGeometry args={[totalW - 0.8, 0.22, totalD - 0.35]} />
            <meshStandardMaterial map={notchedTex} roughness={0.88} />
          </mesh>

          {/* Alur 3D bergerigi jelas di area depan (Scene 6) */}
          {solutionMode > 0.05 && (
            <group position={[0, FLOOR_WORLD.SLAB_TOP_Y + 0.22, -1.18]} scale={[notchedProgress, 1, 1]}>
              {Array.from({ length: 24 }, (_, idx) => {
                const rx = -2.65 + idx * 0.23;
                return (
                  <mesh key={`ridge-${idx}`} position={[rx, 0.02, 0]} receiveShadow>
                    <boxGeometry args={[0.1, 0.05, 2.3]} />
                    <meshStandardMaterial color="#646966" roughness={0.9} />
                  </mesh>
                );
              })}
            </group>
          )}

          {/* Nat pengisi seragam tipis di Scene 7A */}
          {glossSweep > 0.05 && (
            <mesh position={[0, FLOOR_WORLD.TILE_TOP_Y - 0.04, -3.5]}>
              <boxGeometry args={[stepX * 3.9, 0.06, stepZ * 2.9]} />
              <meshStandardMaterial color="#CBD5E1" roughness={0.75} />
            </mesh>
          )}
        </group>
      )}

      {/* 5. Grid Ubin Granit 60x60 cm (4 x 3) */}
      <group>
        {rowCenters.map((rz, rIdx) =>
          colCenters.map((cx, cIdx) => {
            const isFrontLeftCenter = rIdx === 0 && cIdx === 1;
            const isFrontRightCenter = rIdx === 0 && cIdx === 2;
            const isPoppingPair = isFrontLeftCenter || isFrontRightCenter;

            // Hitung angkat tenda segitiga untuk popping di Scene 1 & Scene 5
            let posY = FLOOR_WORLD.MORTAR_TOP_Y + tileH / 2;
            let rotZ = 0;
            let posX = cx;

            if (isPoppingPair && poppingAmount > 0.005) {
              // Tumpuan luar tetap di bawah, sisi tengah (x = 0) terangkat tajam membentuk tenda /\
              const dir = isFrontLeftCenter ? 1 : -1;
              const angle = poppingAmount * 0.36; // ~20.6 deg
              rotZ = dir * angle;
              // Naikkan pusat ubin sesuai pivot di tepi luar (half = tileSize / 2)
              posY += Math.sin(angle) * (tileSize / 2);
              posX += dir * (1 - Math.cos(angle)) * (tileSize / 2);
            } else if (isPoppingPair && solutionMode > 0.05) {
              posY += frontPairDropOffset + (isFrontRightCenter ? rightTileLippage : 0);
            }

            const tex = (rIdx + cIdx) % 2 === 0 ? graniteTex0 : graniteTex1;

            return (
              <group key={`tile-${rIdx}-${cIdx}`} position={[posX, posY, rz]} rotation={[0, 0, rotZ]}>
                <mesh castShadow receiveShadow scale={[thermalExpandX, 1, 1]}>
                  <boxGeometry args={[tileSize, tileH, tileSize * 0.84]} />
                  <meshStandardMaterial
                    map={tex}
                    roughness={0.14}
                    metalness={0.09}
                    transparent={tileOpacity < 0.99}
                    opacity={tileOpacity}
                    emissive={thermalHeat > 0.1 ? '#DC2626' : '#000000'}
                    emissiveIntensity={thermalHeat * 0.14}
                  />
                </mesh>

                {/* Garis retak menyala di sambungan yang popping */}
                {isFrontLeftCenter && poppingAmount > 0.25 && (
                  <mesh position={[tileSize / 2, tileH / 2 + 0.015, 0]}>
                    <boxGeometry args={[0.1, 0.05, tileSize * 0.85]} />
                    <meshStandardMaterial
                      color="#FEF08A"
                      emissive="#EF4444"
                      emissiveIntensity={1.6 * poppingAmount}
                    />
                  </mesh>
                )}
              </group>
            );
          }),
        )}
      </group>

      {/* 6. Efek Partikel Debu & Retak Saat Popping (Scene 1 & Scene 5) */}
      {poppingAmount > 0.15 && (
        <group position={[0, FLOOR_WORLD.TILE_TOP_Y + poppingAmount * 0.48, -0.35]}>
          {dustParticles.map((p, i) => {
            const burst = Math.min(1, poppingAmount * 1.1);
            return (
              <mesh
                key={`dust-${i}`}
                position={[p.vx * burst * 1.2, p.vy * burst * 0.95, p.vz * burst]}
              >
                <dodecahedronGeometry args={[p.size * (1.2 - burst * 0.4), 0]} />
                <meshStandardMaterial
                  color={i % 3 === 0 ? '#FCA5A5' : '#D6D3D1'}
                  emissive={i % 3 === 0 ? '#EF4444' : '#000000'}
                  emissiveIntensity={0.6}
                  transparent
                  opacity={Math.max(0, 1 - burst * 0.45)}
                />
              </mesh>
            );
          })}
        </group>
      )}

      {/* 7. Efek Gelombang Panas & Panah Gaya Ekspansi Horizontal (Scene 4) */}
      {thermalHeat > 0.05 && (
        <group>
          {/* Lapisan cahaya panas di permukaan lantai */}
          <mesh position={[0, FLOOR_WORLD.TILE_TOP_Y + 0.03, -2.5]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[10.5, 6.2]} />
            <meshBasicMaterial color="#F97316" transparent opacity={thermalHeat * 0.16} depthWrite={false} />
          </mesh>

          {/* Partikel suhu naik merah-oranye */}
          {heatParticles.map((hp, i) => {
            const cycle = (frame * hp.speed + hp.phase) % 1;
            const py = FLOOR_WORLD.TILE_TOP_Y + 0.15 + cycle * 2.1;
            const px = hp.x + Math.sin(frame * 0.12 + hp.phase) * 0.14;
            const alpha = Math.sin(cycle * Math.PI) * thermalHeat;
            return (
              <mesh key={`heat-${i}`} position={[px, py, hp.z]}>
                <sphereGeometry args={[0.065, 8, 8]} />
                <meshBasicMaterial
                  color={i % 2 === 0 ? '#EF4444' : '#F59E0B'}
                  transparent
                  opacity={alpha * 0.85}
                />
              </mesh>
            );
          })}
        </group>
      )}

      {/* Panah Gaya Dorong Horizontal Saling Bertabrakan di Sambungan (Scene 4 & 5) */}
      {horizontalForce > 0.05 && (
        <group position={[0, FLOOR_WORLD.TILE_TOP_Y + 0.32, -0.35]}>
          <ForceArrow3D
            position={[-2.15 + horizontalForce * 0.65, 0, 0]}
            rotation={[0, 0, -Math.PI / 2]}
            length={1.35}
            color="#EF4444"
            opacity={horizontalForce}
          />
          <ForceArrow3D
            position={[2.15 - horizontalForce * 0.65, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
            length={1.35}
            color="#F59E0B"
            opacity={horizontalForce}
          />
        </group>
      )}

      {/* Panah Gaya Vertikal Besar Melompat Ke Atas (Scene 5) */}
      {verticalForce > 0.05 && (
        <group position={[0, FLOOR_WORLD.TILE_TOP_Y + 0.1, -0.22]}>
          <ForceArrow3D
            position={[0, 0, 0]}
            rotation={[0, 0, 0]}
            length={1.55 * verticalForce + 0.45}
            color="#EF4444"
            opacity={verticalForce}
            scale={1.3}
          />
        </group>
      )}

      {/* 8. Alat Perata Keramik + Garis Laser Hijau Rata 0 mm (Scene 6) */}
      {solutionMode > 0.05 && levelerDropProgress > 0.05 && (
        <group>
          <Leveler3D
            position={[0, levelerY, -0.65]}
            scale={1.22}
            pinLockProgress={pinLockProgress}
            nutTightenProgress={nutTightenProgress}
            highlight={nutTightenProgress > 0.7}
          />
          {/* Alat kedua di sambungan belakang agar terlihat terpasang berbaris rapi */}
          <Leveler3D
            position={[0, levelerY, -2.05]}
            scale={1.22}
            pinLockProgress={pinLockProgress}
            nutTightenProgress={nutTightenProgress}
          />

          {/* Garis laser hijau rata 0 mm */}
          {laserLevelProgress > 0.05 && (
            <mesh
              position={[0, FLOOR_WORLD.TILE_TOP_Y + 0.03, -0.02]}
              scale={[laserLevelProgress, 1, 1]}
            >
              <boxGeometry args={[5.4, 0.035, 0.04]} />
              <meshStandardMaterial
                color="#22C55E"
                emissive="#22C55E"
                emissiveIntensity={1.6}
                transparent
                opacity={0.92}
              />
            </mesh>
          )}
        </group>
      )}

      {/* 9. Sapuan Kilap Cahaya Halus di Atas Lantai Mulus (Scene 7A) */}
      {glossSweep > 0.02 && glossSweep < 0.98 && (
        <mesh
          position={[-5.5 + glossSweep * 11, FLOOR_WORLD.TILE_TOP_Y + 0.02, -3.2]}
          rotation={[-Math.PI / 2, 0, 0.25]}
        >
          <planeGeometry args={[1.6, 8.2]} />
          <meshBasicMaterial
            color="#FFFFFF"
            transparent
            opacity={Math.sin(glossSweep * Math.PI) * 0.28}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* 10. Latar Redup Gelap + Turntable 3D Alat Perata Keramik (Scene 7B / CTA) */}
      {ctaMix > 0.01 && (
        <group>
          {/* Plane gelap atmosferik meredupkan diorama latar belakang */}
          <mesh position={ctaBasis.bgPos} rotation={ctaBasis.bgRot}>
            <planeGeometry args={[28, 36]} />
            <meshBasicMaterial color="#05080D" transparent opacity={ctaMix * 0.84} depthWrite={false} />
          </mesh>

          {/* Lampu studio khusus menyorot model 3D turntable agar mengkilap tajam */}
          <pointLight position={ctaBasis.lightPos} intensity={ctaMix * 16} distance={14} color="#FFFBEB" />

          {/* Model 3D Alat Perata Keramik berputar perlahan di atas-tengah layar */}
          <group position={ctaBasis.toolPos} rotation={[0.24, 0, 0]} scale={ctaMix * 1.18}>
            {/* Cincin alas turntable tipis bernuansa amber */}
            <mesh position={[0, -0.52, 0]}>
              <cylinderGeometry args={[0.92, 0.98, 0.06, 36]} />
              <meshStandardMaterial color="#111827" roughness={0.4} metalness={0.5} />
            </mesh>
            <mesh position={[0, -0.49, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.94, 0.022, 12, 48]} />
              <meshStandardMaterial color="#F59E0B" emissive="#F59E0B" emissiveIntensity={0.8} />
            </mesh>

            {/* Alat perata berputar mulus */}
            <Leveler3D
              position={[0, -0.08, 0]}
              rotation={[0, frame * 0.045, 0]}
              scale={1.08}
              pinLockProgress={1}
              nutTightenProgress={0.78}
              highlight
            />
          </group>
        </group>
      )}
    </group>
  );
};
