import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { Easing, interpolate } from 'remotion';
import * as THREE from 'three';
import { getFoundationTexture, getMarbleTexture, V60_COLORS } from './textures';
import { V60_CUES } from './timeline';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeCubic = (f: number, a: number, b: number, outA = 0, outB = 1) =>
  interpolate(f, [a, b], [outA, outB], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

/** Hitung sudut kemiringan visual menara (radian, positif = miring ke kanan/selatan +X).
 *  Diperbesar secara proporsional (~2.0x) agar perubahan sudut 5.5° -> ~4° terbaca dramatis di 9:16. */
export function getTowerTiltRad(frame: number): number {
  const deg = (() => {
    if (frame < V60_CUES.S3_CRISIS_TILT_START) {
      // Miring stabil di ~9.2° visual (mewakili kemiringan parah sejak abad pertengahan)
      return lerp(8.8, 9.4, easeCubic(frame, 0, V60_CUES.S2_CUTAWAY_OPEN));
    }
    if (frame < V60_CUES.S4_RIGHTING_START) {
      // Krisis 1990: sudut tembus 5,5° (11.5° visual dramatis)
      return easeCubic(frame, V60_CUES.S3_CRISIS_TILT_START, V60_CUES.S3_CRISIS_TILT_END, 9.4, 11.6);
    }
    // Operasi penyelamatan geoteknik: tertarik balik oleh gravitasi +45 cm (turun ke ~8.1° visual / ~4° asli)
    return easeCubic(frame, V60_CUES.S4_RIGHTING_START, V60_CUES.S4_RIGHTING_END, 11.6, 8.1);
  })();
  return (deg * Math.PI) / 180;
}

/** Menara Miring Pisa 8 tingkat (InstancedMesh untuk 72 pilar galeri agar super ringan di --gl=swangle). */
const LeaningTowerStructure: React.FC<{ tiltRad: number; frame: number }> = ({ tiltRad, frame }) => {
  const marbleTex = getMarbleTexture();
  const foundTex = getFoundationTexture();
  const pillarsRef = useRef<THREE.InstancedMesh>(null);
  const belfryPillarsRef = useRef<THREE.InstancedMesh>(null);

  const floors = 6;
  const pillarsPerFloor = 12;
  const totalPillars = floors * pillarsPerFloor;
  const belfryCount = 8;

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useLayoutEffect(() => {
    const mesh = pillarsRef.current;
    if (mesh) {
      let idx = 0;
      for (let fl = 0; fl < floors; fl++) {
        const yCenter = 1.48 + fl * 0.96 + 0.44;
        for (let p = 0; p < pillarsPerFloor; p++) {
          const ang = (p / pillarsPerFloor) * Math.PI * 2;
          dummy.position.set(Math.cos(ang) * 1.14, yCenter, Math.sin(ang) * 1.14);
          dummy.rotation.set(0, -ang, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          mesh.setMatrixAt(idx++, dummy.matrix);
        }
      }
      mesh.instanceMatrix.needsUpdate = true;
    }

    const bMesh = belfryPillarsRef.current;
    if (bMesh) {
      for (let p = 0; p < belfryCount; p++) {
        const ang = (p / belfryCount) * Math.PI * 2;
        dummy.position.set(Math.cos(ang) * 0.86, 7.98, Math.sin(ang) * 0.86);
        dummy.rotation.set(0, -ang, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        bMesh.setMatrixAt(p, dummy.matrix);
      }
      bMesh.instanceMatrix.needsUpdate = true;
    }
  }, [dummy]);

  // Bendera Italia kecil berkibar halus di puncak
  const flagWave = Math.sin(frame * 0.16) * 0.08;

  return (
    <group position={[0, -0.14, 0]} rotation={[0, 0, -tiltRad]}>
      {/* ---- FONDASI CINCIN DANGKAL (3 M) ---- */}
      <mesh position={[0, -0.26, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.56, 1.62, 0.72, 24]} />
        <meshStandardMaterial map={foundTex} roughness={0.92} metalness={0.04} />
      </mesh>
      {/* Plinth cincin batas tanah */}
      <mesh position={[0, 0.16, 0]} receiveShadow>
        <cylinderGeometry args={[1.38, 1.46, 0.18, 24]} />
        <meshStandardMaterial color={V60_COLORS.marbleDark} roughness={0.78} />
      </mesh>

      {/* ---- LANTAI DASAR (BASE DRUM DENGAN BLIND ARCADE) ---- */}
      <mesh position={[0, 0.84, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.24, 1.28, 1.24, 24]} />
        <meshStandardMaterial map={marbleTex} color={V60_COLORS.marbleMain} roughness={0.62} />
      </mesh>
      {/* Cincin dekoratif bawah & atas lantai dasar */}
      <mesh position={[0, 1.44, 0]}>
        <cylinderGeometry args={[1.32, 1.28, 0.14, 24]} />
        <meshStandardMaterial color={V60_COLORS.marbleBand} roughness={0.68} />
      </mesh>

      {/* ---- 6 TINGKAT GALERI MELINGKAR (LOGGIA) ---- */}
      {Array.from({ length: floors }, (_, fl) => {
        const yBase = 1.48 + fl * 0.96;
        return (
          <group key={fl}>
            {/* Inti silinder dalam */}
            <mesh position={[0, yBase + 0.44, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.92, 0.94, 0.86, 20]} />
              <meshStandardMaterial map={marbleTex} color="#E6DEC8" roughness={0.68} />
            </mesh>
            {/* Lantai/cincin cornice di atas tiap galeri */}
            <mesh position={[0, yBase + 0.88, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[1.26, 1.22, 0.15, 24]} />
              <meshStandardMaterial color={V60_COLORS.marbleTrim} roughness={0.64} />
            </mesh>
            {/* Pagar tipis bayangan galeri */}
            <mesh position={[0, yBase + 0.14, 0]}>
              <cylinderGeometry args={[1.19, 1.19, 0.08, 22, 1, true]} />
              <meshStandardMaterial color={V60_COLORS.marbleBand} roughness={0.72} side={THREE.DoubleSide} />
            </mesh>
          </group>
        );
      })}

      {/* 72 Pilar ramping loggia (1 draw call via InstancedMesh!) */}
      <instancedMesh ref={pillarsRef} args={[undefined, undefined, totalPillars]} castShadow>
        <cylinderGeometry args={[0.055, 0.068, 0.78, 8]} />
        <meshStandardMaterial color={V60_COLORS.marbleMain} roughness={0.56} />
      </instancedMesh>

      {/* ---- LANTAI PUNCAK: BELFRY / RUANG LONCENG ---- */}
      <mesh position={[0, 7.92, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.64, 0.66, 1.18, 16]} />
        <meshStandardMaterial map={marbleTex} color={V60_COLORS.marbleMain} roughness={0.65} />
      </mesh>
      {/* 8 Pilar ruang lonceng (1 draw call) */}
      <instancedMesh ref={belfryPillarsRef} args={[undefined, undefined, belfryCount]} castShadow>
        <cylinderGeometry args={[0.055, 0.068, 1.12, 8]} />
        <meshStandardMaterial color={V60_COLORS.marbleMain} roughness={0.56} />
      </instancedMesh>
      {/* Atap & pagar batu melingkar puncak */}
      <mesh position={[0, 8.58, 0]} castShadow>
        <cylinderGeometry args={[0.98, 0.94, 0.22, 20]} />
        <meshStandardMaterial color={V60_COLORS.marbleTrim} roughness={0.66} />
      </mesh>
      <mesh position={[0, 8.76, 0]}>
        <torusGeometry args={[0.88, 0.06, 6, 20]} />
        <meshStandardMaterial color={V60_COLORS.marbleMain} roughness={0.68} />
      </mesh>
      {/* Lonceng perunggu kecil di dalam belfry */}
      <mesh position={[0.42, 7.95, 0.42]} rotation={[0, 0, tiltRad * 0.6]}>
        <coneGeometry args={[0.16, 0.28, 10]} />
        <meshStandardMaterial color={V60_COLORS.bronzeBell} roughness={0.35} metalness={0.78} />
      </mesh>

      {/* Tiang bendera Italia minimalis di puncak */}
      <group position={[0, 8.7, 0]}>
        <mesh position={[0, 0.52, 0]}>
          <cylinderGeometry args={[0.024, 0.028, 1.04, 6]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.7} roughness={0.3} />
        </mesh>
        <group position={[0.28, 0.86, 0]} rotation={[0, flagWave, 0]}>
          <mesh position={[-0.18, 0, 0]}>
            <boxGeometry args={[0.18, 0.3, 0.025]} />
            <meshStandardMaterial color="#009246" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.18, 0.3, 0.025]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.8} />
          </mesh>
          <mesh position={[0.18, 0, 0]}>
            <boxGeometry args={[0.18, 0.3, 0.025]} />
            <meshStandardMaterial color="#CE2B37" roughness={0.8} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

/** Busur derajat 3D & garis plumb-line vertikal di samping menara (Merah kritis -> Hijau aman). */
const TiltProtractor3D: React.FC<{ frame: number; tiltRad: number }> = ({ frame, tiltRad }) => {
  // Hijau setelah operasi penyelamatan selesai
  const safeMix = easeCubic(frame, V60_CUES.S5_SAFE_GREEN_IN - 20, V60_CUES.S5_SAFE_GREEN_IN + 20);
  const arcColor = new THREE.Color(V60_COLORS.dangerRed)
    .lerp(new THREE.Color(V60_COLORS.safeGreen), safeMix)
    .getStyle();

  // Muncul sejak awal Hook & selama krisis/penyelamatan, meredup halus di ujung closing
  const visOpacity =
    frame < V60_CUES.S5_GOLDEN_START
      ? 0.92
      : interpolate(frame, [V60_CUES.S5_GOLDEN_END + 60, V60_CUES.S5_GOLDEN_END + 110], [0.92, 0.0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

  if (visOpacity <= 0.02) return null;

  const lineLen = 8.4;
  return (
    <group position={[0, -0.14, 0.95]}>
      {/* Garis referensi vertikal 0° (putih-kuning tipis putus-putus) */}
      {Array.from({ length: 12 }, (_, i) => (
        <mesh key={i} position={[0, 0.7 + i * 0.68, 0]}>
          <boxGeometry args={[0.055, 0.38, 0.035]} />
          <meshStandardMaterial
            color="#FFFFFF"
            emissive="#F8FAFC"
            emissiveIntensity={0.4}
            transparent
            opacity={visOpacity * 0.85}
          />
        </mesh>
      ))}

      {/* Garis sumbu menara miring saat ini */}
      <group rotation={[0, 0, -tiltRad]}>
        <mesh position={[0, lineLen / 2, 0.02]}>
          <boxGeometry args={[0.075, lineLen, 0.035]} />
          <meshStandardMaterial
            color={arcColor}
            emissive={arcColor}
            emissiveIntensity={0.75}
            transparent
            opacity={visOpacity}
          />
        </mesh>
      </group>

      {/* Busur derajat menyala antara 0° dan sudut kemiringan */}
      <mesh position={[0, 0, 0.02]} rotation={[0, 0, Math.PI / 2 - tiltRad]}>
        <torusGeometry args={[7.4, 0.095, 8, 22, tiltRad]} />
        <meshStandardMaterial
          color={arcColor}
          emissive={arcColor}
          emissiveIntensity={0.9}
          transparent
          opacity={visOpacity}
        />
      </mesh>
      {/* Ujung penanda titik puncak busur */}
      <mesh position={[Math.sin(tiltRad) * 7.4, Math.cos(tiltRad) * 7.4, 0.03]}>
        <sphereGeometry args={[0.16, 10, 8]} />
        <meshStandardMaterial
          color={arcColor}
          emissive={arcColor}
          emissiveIntensity={1.0}
          transparent
          opacity={visOpacity}
        />
      </mesh>
    </group>
  );
};

/** Panah beban gravitasi merah keluar pusat fondasi saat krisis 1990. */
const GravityDangerArrow: React.FC<{ frame: number; tiltRad: number }> = ({ frame, tiltRad }) => {
  const show = frame >= V60_CUES.S3_GRAVITY_ARROW_IN && frame < V60_CUES.S4_RIGHTING_END;
  if (!show) return null;

  const enter = easeCubic(frame, V60_CUES.S3_GRAVITY_ARROW_IN, V60_CUES.S3_GRAVITY_ARROW_IN + 18);
  const rightingFade = easeCubic(frame, V60_CUES.S4_RIGHTING_START + 20, V60_CUES.S4_RIGHTING_END, 1, 0);
  const opacity = enter * rightingFade;
  if (opacity <= 0.02) return null;

  const cgX = Math.sin(tiltRad) * 4.4;
  const cgY = 4.4 * Math.cos(tiltRad);
  const pulse = 1 + Math.sin(frame * 0.32) * 0.06;

  return (
    <group position={[cgX, cgY, 0.85]}>
      {/* Batang panah ke bawah */}
      <mesh position={[0, -2.05, 0]}>
        <cylinderGeometry args={[0.11, 0.11, 3.8, 10]} />
        <meshStandardMaterial
          color="#EF4444"
          emissive="#EF4444"
          emissiveIntensity={0.85}
          transparent
          opacity={opacity}
        />
      </mesh>
      {/* Ujung panah kerucut */}
      <mesh position={[0, -4.15, 0]} rotation={[Math.PI, 0, 0]} scale={pulse}>
        <coneGeometry args={[0.32, 0.72, 10]} />
        <meshStandardMaterial
          color="#DC2626"
          emissive="#EF4444"
          emissiveIntensity={0.95}
          transparent
          opacity={opacity}
        />
      </mesh>
      {/* Titik pusat massa (Center of Gravity) */}
      <mesh scale={pulse}>
        <sphereGeometry args={[0.26, 12, 10]} />
        <meshStandardMaterial
          color="#FACC15"
          emissive="#F59E0B"
          emissiveIntensity={0.95}
          transparent
          opacity={opacity}
        />
      </mesh>
    </group>
  );
};

/** Operasi Penyelamatan Geoteknik di Sisi Utara (-X): Pemberat Timah + 3 Pipa Bor Miring + Sedotan Tanah. */
const RescueOperationNorth: React.FC<{ frame: number }> = ({ frame }) => {
  const showLead = frame >= V60_CUES.S4_LEAD_DROP_START - 6 && frame < V60_CUES.S5_GOLDEN_END;
  const showDrills = frame >= V60_CUES.S4_DRILL_IN_START - 4 && frame < V60_CUES.S5_CUTAWAY_CLOSE_START + 25;

  const leadFade =
    frame < V60_CUES.S5_CUTAWAY_CLOSE_START
      ? 1
      : easeCubic(frame, V60_CUES.S5_CUTAWAY_CLOSE_START, V60_CUES.S5_CUTAWAY_CLOSE_END, 1, 0);

  const drillIn = easeCubic(frame, V60_CUES.S4_DRILL_IN_START, V60_CUES.S4_DRILL_IN_END);
  const drillOut = easeCubic(frame, V60_CUES.S5_CUTAWAY_CLOSE_START - 10, V60_CUES.S5_CUTAWAY_CLOSE_START + 22, 1, 0);
  const drillProgress = drillIn * drillOut;

  const suctionActive =
    frame >= V60_CUES.S4_SUCTION_START && frame < V60_CUES.S4_SUCTION_END + 10;

  // 8 Balok Pemberat Timah turun bertahap menumpuk rapi di atas tanah sisi utara (-X, z <= 0)
  const leadBlocks = useMemo(
    () => [
      { x: -2.05, row: 0, z: -0.78 },
      { x: -2.05, row: 0, z: -0.28 },
      { x: -2.62, row: 0, z: -0.78 },
      { x: -2.62, row: 0, z: -0.28 },
      { x: -2.05, row: 1, z: -0.78 },
      { x: -2.05, row: 1, z: -0.28 },
      { x: -2.62, row: 1, z: -0.78 },
      { x: -2.62, row: 1, z: -0.28 },
    ],
    []
  );

  // 3 Pipa bor miring under-excavation menembus sisi utara ke bawah fondasi cincin
  const pipes = useMemo(
    () => [
      { start: [-3.95, 0.1, 0.26] as [number, number, number], end: [-0.88, -1.06, 0.26] as [number, number, number] },
      { start: [-4.25, 0.1, 0.44] as [number, number, number], end: [-1.18, -1.24, 0.44] as [number, number, number] },
      { start: [-3.65, 0.1, 0.08] as [number, number, number], end: [-0.62, -0.92, 0.08] as [number, number, number] },
    ],
    []
  );

  return (
    <group>
      {/* ---- BLOK PEMBERAT TIMAH (SISI UTARA / LEBIH TINGGI) ---- */}
      {showLead && leadFade > 0.02 && (
        <group>
          {/* Bantalan baja penyangga duduk kokoh di atas tanah padat utara (z <= 0) */}
          <mesh position={[-2.34, 0.08, -0.53]}>
            <boxGeometry args={[1.38, 0.1, 1.1]} />
            <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.42} transparent opacity={leadFade} />
          </mesh>
          {leadBlocks.map((b, i) => {
            const delay = i * 6;
            const drop = easeCubic(
              frame,
              V60_CUES.S4_LEAD_DROP_START + delay,
              V60_CUES.S4_LEAD_DROP_START + delay + 16
            );
            if (drop <= 0.01) return null;
            const targetY = 0.28 + b.row * 0.34;
            const curY = lerp(targetY + 3.2, targetY, drop);
            return (
              <mesh key={i} position={[b.x, curY, b.z]} castShadow>
                <boxGeometry args={[0.5, 0.3, 0.42]} />
                <meshStandardMaterial
                  color={i % 2 === 0 ? V60_COLORS.leadMetal : V60_COLORS.leadDark}
                  metalness={0.76}
                  roughness={0.38}
                  transparent
                  opacity={leadFade}
                />
              </mesh>
            );
          })}
        </group>
      )}

      {/* ---- PIPA BOR BAJA MIRING (UNDER-EXCAVATION) ---- */}
      {showDrills && drillProgress > 0.02 && (
        <group>
          {pipes.map((p, i) => {
            const va = new THREE.Vector3(...p.start);
            const vb = new THREE.Vector3(...p.end);
            const curEnd = va.clone().lerp(vb, drillProgress);
            const dir = curEnd.clone().sub(va);
            const len = Math.max(0.05, dir.length());
            const mid = va.clone().add(curEnd).multiplyScalar(0.5);
            const quat = new THREE.Quaternion().setFromUnitVectors(
              new THREE.Vector3(0, 1, 0),
              dir.clone().normalize()
            );

            return (
              <group key={i}>
                <mesh position={[mid.x, mid.y, mid.z]} quaternion={quat}>
                  <cylinderGeometry args={[0.085, 0.085, len, 10]} />
                  <meshStandardMaterial
                    color={V60_COLORS.steelPipe}
                    metalness={0.82}
                    roughness={0.28}
                  />
                </mesh>
                {/* Kepala bor di ujung pipa */}
                <mesh position={[curEnd.x, curEnd.y, curEnd.z]} quaternion={quat}>
                  <coneGeometry args={[0.13, 0.24, 8]} />
                  <meshStandardMaterial
                    color="#F59E0B"
                    emissive="#D97706"
                    emissiveIntensity={0.35}
                    metalness={0.65}
                    roughness={0.32}
                  />
                </mesh>
              </group>
            );
          })}

          {/* Gumpalan kecil tanah tersedot keluar dari bawah fondasi utara menyusuri pipa */}
          {suctionActive &&
            Array.from({ length: 9 }, (_, i) => {
              const pipe = pipes[i % pipes.length];
              const va = new THREE.Vector3(...pipe.end);
              const vb = new THREE.Vector3(...pipe.start);
              const loopT = ((frame - V60_CUES.S4_SUCTION_START) * 0.045 + i * 0.22) % 1;
              const pos = va.clone().lerp(vb, loopT);
              return (
                <mesh key={i} position={[pos.x, pos.y + 0.08, pos.z + 0.14]}>
                  <dodecahedronGeometry args={[0.11 + (i % 2) * 0.03, 0]} />
                  <meshStandardMaterial color="#6B4A31" roughness={0.94} />
                </mesh>
              );
            })}
        </group>
      )}
    </group>
  );
};

/** Komposisi utuh Menara Miring Pisa + indikator geoteknik & penyelamatan utara. */
export const PisaTowerHero: React.FC<{ frame: number }> = ({ frame }) => {
  const tiltRad = getTowerTiltRad(frame);
  return (
    <group>
      <LeaningTowerStructure tiltRad={tiltRad} frame={frame} />
      <TiltProtractor3D frame={frame} tiltRad={tiltRad} />
      <GravityDangerArrow frame={frame} tiltRad={tiltRad} />
      <RescueOperationNorth frame={frame} />
    </group>
  );
};
