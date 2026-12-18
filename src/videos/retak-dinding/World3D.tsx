import React, { useMemo } from 'react';
import * as THREE from 'three';
import { KapiScraper3D, PuttyKitTurntable3D, PuttyTube3D } from './PuttyKit3D';
import {
  getConcreteColumnTexture,
  getFadedPaintTexture,
  getRedBrickTexture,
  getRoughPlasterTexture,
  getSkimCoatTexture,
  getSkyTexture,
  getSmoothPuttyTexture,
  getSoilCutawayTexture,
  V41_COLORS,
} from './textures';
import { WALL_WORLD } from './timeline';

type Vec3 = [number, number, number];

export interface World3DProps {
  frame: number;
  /** 0..1 visibilitas retak rambut di sisi kiri */
  hairlineCrack: number;
  /** 0..1 visibilitas retak struktur diagonal 45° di sisi kanan */
  structCrack: number;
  /** 0..1 partikel uap pengeringan cepat plesteran (Scene 3) */
  evapIntensity: number;
  /** 0..1 penurunan pondasi sloof sisi kanan/kiri (Scene 4 & 5) */
  settlement: number;
  /** 0..1 garis busur sudut 45° merah menyala (Scene 4) */
  angleArc: number;
  /** 0..1 tambalan tipis gagal pada retak struktur (Scene 5) */
  falsePatch: number;
  /** 0..1 retak kembali terbelah memanjang pada tambalan gagal (Scene 5) */
  resplit: number;
  /** 0..1 animasi debu keluar dari celah retak rambut (Scene 6 tahap 1) */
  dustClean: number;
  /** 0..1 animasi tube dempul mengisi celah retak rambut (Scene 6 tahap 2) */
  tubeApply: number;
  /** 0..1 animasi kapi meratakan pasta dempul (Scene 6 tahap 3) */
  kapiSmooth: number;
  /** 0..1 rintik hujan memantul di permukaan luar dinding (Scene 7A) */
  rainIntensity: number;
  /** 0..1 latar redup gelap & turntable 3D Krim Dempul + Kapi (Scene 7B) */
  ctaMix: number;
  camPos: Vec3;
  lookAt: Vec3;
}

/** Segmen jalur retak rambut di sisi kiri dinding (x sekitar -1.85, y: 0.72 .. 2.48). */
const HAIRLINE_SEGMENTS = [
  { x: -1.86, y: 2.26, len: 0.46, rotZ: 0.16 },
  { x: -1.91, y: 1.84, len: 0.44, rotZ: -0.22 },
  { x: -1.83, y: 1.42, len: 0.46, rotZ: 0.19 },
  { x: -1.88, y: 1.0, len: 0.44, rotZ: -0.14 },
];

export const World3D: React.FC<World3DProps> = ({
  frame,
  hairlineCrack,
  structCrack,
  evapIntensity,
  settlement,
  angleArc,
  falsePatch,
  resplit,
  dustClean,
  tubeApply,
  kapiSmooth,
  rainIntensity,
  ctaMix,
  camPos,
  lookAt,
}) => {
  const skyTex = getSkyTexture();
  const paintTex = getFadedPaintTexture();
  const skimTex = getSkimCoatTexture();
  const plasterTex = getRoughPlasterTexture();
  const brickTex = getRedBrickTexture();
  const concreteTex = getConcreteColumnTexture();
  const soilTex = getSoilCutawayTexture();
  const puttyTex = getSmoothPuttyTexture();

  // Partikel uap pengeringan plesteran (Scene 3)
  const evapParticles = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        xOff: ((i % 4) - 1.5) * 0.22,
        yBase: 0.9 + Math.floor(i / 4) * 0.44,
        phase: (i * 0.21) % 1,
      })),
    [],
  );

  // Partikel debu keluar dari celah retak rambut (Scene 6 tahap 1)
  const dustParticles = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        yBase: 0.85 + (i / 17) * 1.55,
        dirX: i % 2 === 0 ? -1 : 1,
        phase: (i * 0.17) % 1,
      })),
    [],
  );

  // Partikel air hujan memantul di permukaan tembok luar (Scene 7A)
  const rainDrops = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        x: -2.8 + (i % 9) * 0.68 + ((i * 3) % 2) * 0.12,
        yStart: 3.7 + (i % 4) * 0.45,
        phase: (i * 0.19) % 1,
        speed: 0.036 + (i % 3) * 0.008,
      })),
    [],
  );

  // Basis kamera untuk latar redup & turntable 3D Krim Dempul + Kapi (Scene 7B)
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

    const bgCenter = camV.clone().add(forward.clone().multiplyScalar(6.2));
    const wpCenter = camV
      .clone()
      .add(forward.clone().multiplyScalar(4.0))
      .add(up.clone().multiplyScalar(0.84));
    const lightCenter = camV
      .clone()
      .add(forward.clone().multiplyScalar(2.3))
      .add(right.clone().multiplyScalar(1.3))
      .add(up.clone().multiplyScalar(1.7));

    return {
      bgPos: [bgCenter.x, bgCenter.y, bgCenter.z] as Vec3,
      bgRot: [euler.x, euler.y, euler.z] as Vec3,
      wpPos: [wpCenter.x, wpCenter.y, wpCenter.z] as Vec3,
      lightPos: [lightCenter.x, lightCenter.y, lightCenter.z] as Vec3,
    };
  }, [camPos, lookAt]);

  // Pergerakan Tube Krim Dempul & Kapi saat Scene 6
  const tubeY = 2.38 - tubeApply * 1.62;
  const tubeX = -1.86 + Math.sin(tubeApply * Math.PI * 3) * 0.04;
  const kapiY = 0.72 + kapiSmooth * 1.78;

  // Penurunan pondasi sisi kanan pada Scene 4 & 5
  const rightDrop = settlement * 0.24;
  const rightTilt = -settlement * 0.048;

  // Lebar visual retak struktur (makin lebar saat resplit di Scene 5)
  const structGapWidth = 0.14 + settlement * 0.06 + resplit * 0.06;

  // Tinggi lapisan tanah dasar mendalam (Polesan #2: mengisi penuh frame bawah)
  const soilH = WALL_WORLD.SLOOF_BOTTOM_Y - WALL_WORLD.SOIL_BOTTOM_Y; // 2.75
  const soilMidY = (WALL_WORLD.SLOOF_BOTTOM_Y + WALL_WORLD.SOIL_BOTTOM_Y) / 2; // -2.825
  const sloofH = WALL_WORLD.SLOOF_TOP_Y - WALL_WORLD.SLOOF_BOTTOM_Y; // 1.10
  const sloofMidY = (WALL_WORLD.SLOOF_TOP_Y + WALL_WORLD.SLOOF_BOTTOM_Y) / 2; // -0.90
  const wallH = WALL_WORLD.WALL_TOP_Y - WALL_WORLD.SLOOF_TOP_Y; // 3.80
  const wallMidY = (WALL_WORLD.WALL_TOP_Y + WALL_WORLD.SLOOF_TOP_Y) / 2; // +1.55

  return (
    <group>
      {/* 1. Latar Studio Gradien */}
      <mesh position={[0, 1.0, -20]}>
        <planeGeometry args={[56, 54]} />
        <meshBasicMaterial map={skyTex} />
      </mesh>

      {/* ============================================================ */}
      {/* 2. BLOK PONDASI SLOOF & TANAH DASAR MENDALAM (POLESAN #2)    */}
      {/*    Mengisi bagian bawah frame secara proporsional & padat   */}
      {/* ============================================================ */}
      {/* Alas plinth gelap di dasar paling bawah */}
      <mesh position={[0, WALL_WORLD.SOIL_BOTTOM_Y - 0.12, -0.25]} receiveShadow>
        <boxGeometry args={[8.4, 0.28, 2.3]} />
        <meshStandardMaterial color="#1E293B" roughness={0.88} />
      </mesh>

      {/* Blok tanah & sloof SISI KIRI (stabil, x: -3.95 .. +0.35) */}
      <group>
        <mesh position={[-1.8, soilMidY, -0.25]} receiveShadow>
          <boxGeometry args={[4.3, soilH, 2.05]} />
          <meshStandardMaterial map={soilTex} roughness={0.95} />
        </mesh>
        <mesh position={[-1.8, sloofMidY, -0.18]} castShadow receiveShadow>
          <boxGeometry args={[4.3, sloofH, 1.48]} />
          <meshStandardMaterial map={concreteTex} roughness={0.86} />
        </mesh>
        {/* Tulangan besi sloof cutaway di muka depan */}
        {[-3.3, -2.5, -1.7, -0.9, -0.1].map((rx, idx) => (
          <group key={`sloof-l-rebar-${idx}`}>
            <mesh position={[rx, sloofMidY + 0.26, 0.56]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.045, 0.045, 0.08, 10]} />
              <meshStandardMaterial color="#334155" metalness={0.78} roughness={0.32} />
            </mesh>
            <mesh position={[rx, sloofMidY - 0.26, 0.56]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.045, 0.045, 0.08, 10]} />
              <meshStandardMaterial color="#334155" metalness={0.78} roughness={0.32} />
            </mesh>
          </group>
        ))}
        {/* Sengkang melintang sloof */}
        <mesh position={[-1.8, sloofMidY + 0.26, 0.57]}>
          <boxGeometry args={[3.9, 0.032, 0.025]} />
          <meshStandardMaterial color="#475569" metalness={0.72} roughness={0.35} />
        </mesh>
        <mesh position={[-1.8, sloofMidY - 0.26, 0.57]}>
          <boxGeometry args={[3.9, 0.032, 0.025]} />
          <meshStandardMaterial color="#475569" metalness={0.72} roughness={0.35} />
        </mesh>
      </group>

      {/* Blok tanah & sloof SISI KANAN (dapat turun saat penurunan pondasi Scene 4 & 5!) */}
      <group position={[0, -rightDrop, 0]} rotation={[0, 0, rightTilt]}>
        <mesh position={[2.15, soilMidY, -0.25]} receiveShadow>
          <boxGeometry args={[3.6, soilH, 2.05]} />
          <meshStandardMaterial map={soilTex} roughness={0.95} />
        </mesh>
        <mesh position={[2.15, sloofMidY, -0.18]} castShadow receiveShadow>
          <boxGeometry args={[3.6, sloofH, 1.48]} />
          <meshStandardMaterial map={concreteTex} roughness={0.86} />
        </mesh>
        {[0.8, 1.6, 2.4, 3.2].map((rx, idx) => (
          <group key={`sloof-r-rebar-${idx}`}>
            <mesh position={[rx, sloofMidY + 0.26, 0.56]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.045, 0.045, 0.08, 10]} />
              <meshStandardMaterial color="#334155" metalness={0.78} roughness={0.32} />
            </mesh>
            <mesh position={[rx, sloofMidY - 0.26, 0.56]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.045, 0.045, 0.08, 10]} />
              <meshStandardMaterial color="#334155" metalness={0.78} roughness={0.32} />
            </mesh>
          </group>
        ))}
        {/* Panah indikator arah penurunan tanah saat Scene 4 */}
        {settlement > 0.05 && (
          <group position={[2.25, -1.78, 0.88]}>
            <mesh position={[0, 0.22, 0]}>
              <boxGeometry args={[0.1, 0.45, 0.06]} />
              <meshStandardMaterial
                color={V41_COLORS.danger}
                emissive={V41_COLORS.danger}
                emissiveIntensity={0.8}
              />
            </mesh>
            <mesh position={[0, -0.08, 0]} rotation={[0, 0, Math.PI]}>
              <coneGeometry args={[0.18, 0.26, 12]} />
              <meshStandardMaterial
                color={V41_COLORS.danger}
                emissive={V41_COLORS.danger}
                emissiveIntensity={0.8}
              />
            </mesh>
          </group>
        )}
      </group>

      {/* ============================================================ */}
      {/* 3. PENAMPANG DINDING BERLAPIS CUTAWAY                        */}
      {/*    Cat -> Acian -> Plesteran -> Bata Merah -> Kolom Beton     */}
      {/* ============================================================ */}
      {/* Sisi Kiri Cutaway Profil (x = -3.45 .. -2.55): terkelupas bertangga dari kiri ke kanan */}
      {/* Lapisan Inti: Pasangan Bata Merah penuh di belakang (z = -0.62 .. +0.02) */}
      <mesh position={[-0.3, wallMidY, -0.3]} castShadow receiveShadow>
        <boxGeometry args={[6.3, wallH, 0.64]} />
        <meshStandardMaterial map={brickTex} roughness={0.84} />
      </mesh>

      {/* Kolom Praktis Beton Bertulang di Sudut Kanan (x = +2.85 .. +3.65) */}
      <group position={[3.22, wallMidY - rightDrop * 0.45, -0.18]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.82, wallH, 0.92]} />
          <meshStandardMaterial map={concreteTex} roughness={0.84} />
        </mesh>
        {/* Tulangan kolom vertikal tampak di sisi cutaway kanan-depan */}
        {[-0.22, 0.22].map((ox, idx) => (
          <mesh key={`col-rebar-${idx}`} position={[ox, 0, 0.47]}>
            <cylinderGeometry args={[0.04, 0.04, wallH - 0.1, 10]} />
            <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.3} />
          </mesh>
        ))}
        {/* Cincin begel / sengkang kolom */}
        {[-1.4, -0.7, 0, 0.7, 1.4].map((oy, idx) => (
          <mesh key={`col-stirrup-${idx}`} position={[0, oy, 0.47]}>
            <boxGeometry args={[0.52, 0.032, 0.025]} />
            <meshStandardMaterial color="#475569" metalness={0.75} roughness={0.32} />
          </mesh>
        ))}
      </group>

      {/* Balok Ring Atas (Ring Balk) menyatukan dinding & kolom di puncak */}
      <mesh position={[-0.1, (WALL_WORLD.WALL_TOP_Y + WALL_WORLD.RING_TOP_Y) / 2, -0.2]} castShadow receiveShadow>
        <boxGeometry args={[7.45, WALL_WORLD.RING_TOP_Y - WALL_WORLD.WALL_TOP_Y, 0.92]} />
        <meshStandardMaterial map={concreteTex} roughness={0.84} />
      </mesh>

      {/* Lapisan 2: Plesteran Semen Abu Kasar (z = +0.02 .. +0.18), mundur di sisi paling kiri & kanan */}
      <mesh position={[-0.25, wallMidY, 0.1]} receiveShadow>
        <boxGeometry args={[5.55, wallH, 0.16]} />
        <meshStandardMaterial map={plasterTex} roughness={0.92} />
      </mesh>

      {/* Lapisan 3: Acian Halus (z = +0.18 .. +0.24), step bertingkat agar mudah dibedakan */}
      <mesh position={[-0.35, wallMidY, 0.21]} receiveShadow>
        <boxGeometry args={[4.85, wallH, 0.06]} />
        <meshStandardMaterial map={skimTex} roughness={0.76} />
      </mesh>

      {/* Lapisan 4: Cat Tembok Putih Pudar Terluar (z = +0.24 .. +0.29) */}
      <mesh position={[-0.45, wallMidY, 0.265]} receiveShadow>
        <boxGeometry args={[4.15, wallH, 0.05]} />
        <meshStandardMaterial map={paintTex} roughness={0.68} />
      </mesh>

      {/* ============================================================ */}
      {/* 4. RETAK RAMBUT PLESTERAN (< 1 MM) — SISI KIRI (x ≈ -1.86)   */}
      {/*    Hanya di permukaan cat & plester; BATA BELAKANG 100% UTUH! */}
      {/* ============================================================ */}
      {hairlineCrack > 0.02 && (
        <group position={[0, 0, 0.294]}>
          {HAIRLINE_SEGMENTS.map((seg, idx) => {
            // Saat pasta dempul + kapi berjalan di Scene 6, retak tertutup dari atas/bawah
            const coveredByPutty = Math.max(0, Math.min(1, tubeApply * 1.15 - idx * 0.22));
            const alpha = Math.max(0, 1 - coveredByPutty);
            if (alpha <= 0.02) return null;
            return (
              <mesh
                key={`hair-seg-${idx}`}
                position={[seg.x, seg.y, 0]}
                rotation={[0, 0, seg.rotZ]}
                scale={[1, hairlineCrack, 1]}
              >
                <boxGeometry args={[0.02, seg.len, 0.014]} />
                <meshBasicMaterial color="#1E293B" transparent opacity={0.9 * alpha} />
              </mesh>
            );
          })}

          {/* Irisan cutaway mikro di sebelah kiri retak rambut agar kedalaman dangkalnya terlihat di Scene 3 */}
          <mesh position={[-2.54, 1.56, -0.06]} rotation={[0, 0, 0.05]}>
            <boxGeometry args={[0.018, 0.85 * hairlineCrack, 0.11]} />
            <meshBasicMaterial color="#1E293B" transparent opacity={Math.max(0, 0.85 - kapiSmooth)} />
          </mesh>
        </group>
      )}

      {/* Partikel Uap Pengeringan Plesteran (Scene 3) */}
      {evapIntensity > 0.02 && (
        <group>
          {evapParticles.map((p, i) => {
            const cyc = (frame * 0.026 + p.phase) % 1;
            const px = -1.86 + p.xOff + Math.sin(frame * 0.08 + i) * 0.05;
            const py = p.yBase + cyc * 0.65;
            const pz = 0.36 + cyc * 0.22;
            const op = Math.sin(cyc * Math.PI) * 0.72 * evapIntensity;
            return (
              <mesh key={`evap-${i}`} position={[px, py, pz]}>
                <sphereGeometry args={[0.036, 10, 8]} />
                <meshStandardMaterial
                  color="#F8FAFC"
                  emissive="#E2E8F0"
                  emissiveIntensity={0.35}
                  transparent
                  opacity={op}
                />
              </mesh>
            );
          })}
        </group>
      )}

      {/* ============================================================ */}
      {/* 5. RETAK STRUKTUR DIAGONAL 45° (> 2 MM) — SISI KANAN         */}
      {/*    Menembus cat -> acian -> plester -> BATA -> SISI BELAKANG */}
      {/* ============================================================ */}
      {structCrack > 0.02 && (
        <group position={[1.25, 1.48, -0.14]} rotation={[0, 0, -Math.PI / 4]}>
          {/* Rongga gelap tembus 2 sisi (depan z=+0.46 s/d belakang z=-0.50) */}
          <mesh scale={[1, structCrack, 1]}>
            <boxGeometry args={[structGapWidth, 2.75, 0.98]} />
            <meshBasicMaterial color="#090D16" />
          </mesh>

          {/* Bibir tepi retak pecah di muka depan & muka belakang */}
          <mesh position={[-structGapWidth * 0.62, 0, 0.44]} scale={[1, structCrack, 1]}>
            <boxGeometry args={[0.03, 2.75, 0.04]} />
            <meshStandardMaterial color="#475569" roughness={0.9} />
          </mesh>
          <mesh position={[structGapWidth * 0.62, 0, -0.49]} scale={[1, structCrack, 1]}>
            <boxGeometry args={[0.03, 2.75, 0.04]} />
            <meshStandardMaterial color="#475569" roughness={0.9} />
          </mesh>
          {/* Penanda cahaya merah tipis di bibir retakan sisi belakang tembok agar tembus 2 sisi terlihat jelas */}
          <mesh position={[0, 0, -0.5]} scale={[1, structCrack, 1]}>
            <boxGeometry args={[structGapWidth + 0.06, 2.75, 0.018]} />
            <meshStandardMaterial
              color={V41_COLORS.danger}
              emissive={V41_COLORS.danger}
              emissiveIntensity={0.65}
              transparent
              opacity={0.72}
            />
          </mesh>

          {/* Tambalan dempul tipis gagal (Scene 5: menutup sebentar lalu retak kembali!) */}
          {falsePatch > 0.02 && (
            <group position={[0, 0, 0.45]}>
              <mesh position={[-0.045 - resplit * 0.04, 0, 0]}>
                <boxGeometry args={[0.14, 2.55 * falsePatch, 0.026]} />
                <meshStandardMaterial map={puttyTex} color="#F8FAFC" roughness={0.45} />
              </mesh>
              <mesh position={[0.045 + resplit * 0.04, 0, 0]}>
                <boxGeometry args={[0.14, 2.55 * falsePatch, 0.026]} />
                <meshStandardMaterial map={puttyTex} color="#F8FAFC" roughness={0.45} />
              </mesh>
              {/* Celah terbelah ulang berwarna gelap + garis merah peringatan */}
              {resplit > 0.02 && (
                <mesh position={[0, 0, 0.018]}>
                  <boxGeometry args={[0.075 * resplit, 2.62 * resplit, 0.02]} />
                  <meshBasicMaterial color="#090D16" />
                </mesh>
              )}
            </group>
          )}
        </group>
      )}

      {/* Garis Busur Sudut 45° Merah Menyala di Scene 4 */}
      {angleArc > 0.02 && (
        <group position={[0.48, 0.55, 0.36]}>
          {/* Garis referensi horizontal dasar */}
          <mesh position={[0.68, 0, 0]}>
            <boxGeometry args={[1.36 * angleArc, 0.038, 0.03]} />
            <meshStandardMaterial
              color={V41_COLORS.amber2}
              emissive={V41_COLORS.amber}
              emissiveIntensity={0.85}
            />
          </mesh>
          {/* Garis diagonal 45° paralel dengan retakan */}
          <mesh position={[0.52, 0.52, 0]} rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[1.48 * angleArc, 0.038, 0.03]} />
            <meshStandardMaterial
              color={V41_COLORS.danger}
              emissive={V41_COLORS.danger}
              emissiveIntensity={0.9}
            />
          </mesh>
          {/* Busur kuadran sudut 45° */}
          <mesh rotation={[0, 0, 0]}>
            <torusGeometry args={[0.62, 0.026, 10, 24, (Math.PI / 4) * angleArc]} />
            <meshStandardMaterial
              color={V41_COLORS.danger}
              emissive={V41_COLORS.danger}
              emissiveIntensity={1.0}
            />
          </mesh>
        </group>
      )}

      {/* ============================================================ */}
      {/* 6. SCENE 6: PEMBERSIHAN DEBU, KRIM DEMPUL & KAPI PERATA      */}
      {/* ============================================================ */}
      {/* Tahap 1: Partikel debu berhamburan keluar dari celah retak rambut */}
      {dustClean > 0.02 && dustClean < 0.98 && (
        <group>
          {dustParticles.map((dp, i) => {
            const p = (dustClean * 1.4 + dp.phase) % 1;
            const px = -1.86 + dp.dirX * p * 0.42;
            const py = dp.yBase + Math.sin(p * Math.PI) * 0.14;
            const pz = 0.34 + p * 0.55;
            const op = Math.sin(p * Math.PI) * 0.78;
            return (
              <mesh key={`dust-${i}`} position={[px, py, pz]}>
                <sphereGeometry args={[0.028, 8, 6]} />
                <meshStandardMaterial color="#CBD5E1" transparent opacity={op} roughness={0.9} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* Pasta Krim Dempul Putih yang sudah dioles sepanjang retak rambut */}
      {tubeApply > 0.02 && (
        <group position={[-1.86, 0, 0.305]}>
          {/* Saat kapiSmooth berjalan dari bawah ke atas, pasta yang menonjol menjadi rata mulus */}
          {HAIRLINE_SEGMENTS.map((seg, idx) => {
            const segReveal = Math.max(0, Math.min(1, tubeApply * 1.2 - idx * 0.22));
            if (segReveal <= 0.01) return null;
            const smoothed = Math.max(0, Math.min(1, kapiSmooth * 1.25 - (3 - idx) * 0.22));
            const thickZ = 0.048 - smoothed * 0.032;
            const widthX = 0.055 + smoothed * 0.14;
            return (
              <mesh
                key={`putty-bead-${idx}`}
                position={[seg.x + 1.86, seg.y, thickZ * 0.4]}
                rotation={[0, 0, seg.rotZ * (1 - smoothed * 0.85)]}
                scale={[1, segReveal, 1]}
              >
                <boxGeometry args={[widthX, seg.len + 0.08, thickZ]} />
                <meshStandardMaterial
                  map={puttyTex}
                  color="#FFFFFF"
                  roughness={0.28 - smoothed * 0.14}
                  metalness={0.04}
                />
              </mesh>
            );
          })}
        </group>
      )}

      {/* Model 3D Tube Krim Dempul Instan meluncur mengisi celah (Scene 6 tahap 2) */}
      {tubeApply > 0.01 && tubeApply < 0.99 && (
        <PuttyTube3D
          position={[tubeX, tubeY, 0.34]}
          rotation={[1.15, 0.12, -0.32]}
          scale={0.82}
          squeezeBead={0.9}
        />
      )}

      {/* Model 3D Kapi Plastik Perata menyapu halus dari bawah ke atas (Scene 6 tahap 3) */}
      {kapiSmooth > 0.01 && kapiSmooth < 0.99 && (
        <KapiScraper3D
          position={[-1.86, kapiY, 0.335]}
          rotation={[-0.48, 0, 0]}
          scale={0.92}
        />
      )}

      {/* ============================================================ */}
      {/* 7. SCENE 7A: RINTIK HUJAN MEMANTUL DI PERMUKAAN WATERPROOF   */}
      {/* ============================================================ */}
      {rainIntensity > 0.02 && (
        <group>
          {rainDrops.map((rd, i) => {
            const cyc = (frame * rd.speed + rd.phase) % 1;
            if (cyc < 0.65) {
              // Rintik hujan turun diagonal menuju muka dinding depan
              const t = cyc / 0.65;
              const px = rd.x;
              const py = rd.yStart - t * 2.2;
              const pz = 1.45 - t * 1.12;
              return (
                <mesh key={`rain-in-${i}`} position={[px, py, pz]} rotation={[0.45, 0, 0]}>
                  <capsuleGeometry args={[0.022, 0.12, 4, 6]} />
                  <meshStandardMaterial
                    color={V41_COLORS.water}
                    emissive="#0EA5E9"
                    emissiveIntensity={0.45}
                    transparent
                    opacity={0.8 * rainIntensity}
                  />
                </mesh>
              );
            } else {
              // Memantul keluar (beading) setelah menyentuh lapisan dempul waterproof
              const t = (cyc - 0.65) / 0.35;
              const px = rd.x + (i % 2 === 0 ? 0.08 : -0.08) * t;
              const hitY = rd.yStart - 2.2;
              const py = hitY + Math.sin(t * Math.PI) * 0.18 - t * 0.55;
              const pz = 0.33 + t * 0.62;
              return (
                <mesh key={`rain-out-${i}`} position={[px, py, pz]}>
                  <sphereGeometry args={[0.03, 8, 6]} />
                  <meshStandardMaterial
                    color="#7DD3FC"
                    emissive="#38BDF8"
                    emissiveIntensity={0.55}
                    transparent
                    opacity={(1 - t) * 0.85 * rainIntensity}
                  />
                </mesh>
              );
            }
          })}
        </group>
      )}

      {/* ============================================================ */}
      {/* 8. SCENE 7B: LATAR REDUP GELAP + TURNTABLE 3D PRODUK         */}
      {/* ============================================================ */}
      {ctaMix > 0.01 && (
        <group>
          {/* Plane gelap atmosferik meredupkan diorama latar belakang */}
          <mesh position={ctaBasis.bgPos} rotation={ctaBasis.bgRot}>
            <planeGeometry args={[28, 36]} />
            <meshBasicMaterial color="#05080D" transparent opacity={ctaMix * 0.87} depthWrite={false} />
          </mesh>

          {/* Lampu studio khusus menyorot Tube Krim Dempul + Corong + Kapi */}
          <pointLight position={ctaBasis.lightPos} intensity={ctaMix * 18} distance={15} color="#FFFBEB" />

          {/* Turntable Produk Berputar Elegan di Atas-Tengah */}
          <group position={ctaBasis.wpPos} rotation={[0.2, 0, 0]} scale={ctaMix * 1.12}>
            {/* Piringan turntable gelap + cincin neon amber */}
            <mesh position={[0, -0.45, 0]}>
              <cylinderGeometry args={[1.34, 1.42, 0.07, 48]} />
              <meshStandardMaterial color="#111827" roughness={0.35} metalness={0.55} />
            </mesh>
            <mesh position={[0, -0.415, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.37, 0.024, 12, 56]} />
              <meshStandardMaterial color="#F59E0B" emissive="#F59E0B" emissiveIntensity={0.9} />
            </mesh>

            <PuttyKitTurntable3D
              position={[0, -0.02, 0]}
              rotation={[0.04, frame * 0.036, 0]}
              scale={1.08}
            />
          </group>
        </group>
      )}
    </group>
  );
};
