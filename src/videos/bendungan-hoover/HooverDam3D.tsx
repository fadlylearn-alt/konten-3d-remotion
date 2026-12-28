import React, { useMemo } from 'react';
import * as THREE from 'three';
import { getConcreteBlockTexture, getHooverConcreteTexture, V66_COLORS } from './textures';
import { CANYON_DIMS } from './HooverEnvironment3D';

export interface HooverDamProps {
  frame: number;
  /** 0 = solid, 1 = shell beton memudar X-ray memperlihatkan pipa biru es di dalam */
  xrayMix: number;
  /** 0 = tersembunyi, 1 = blok beton monolitik raksasa panas hidrasi tampil penuh (Scene 2) */
  monoBlockMix: number;
  /** 0..1 intensitas panas merah-oranye di inti blok monolitik */
  heatMix: number;
  /** 0..1 retakan termal gelap menjalar dari tengah blok monolitik */
  crackMix: number;
  /** 0 = bendungan utuh tertutup, 1 = true front-open cutaway menampilkan ratusan blok kolom */
  cutawayMix: number;
  /** 0..1 progres pengecoran lapis demi lapis blok kolom hero */
  pourProgress: number;
  /** 0..1 penampakan gulungan pipa baja zig-zag di dalam blok hero */
  pipeRevealMix: number;
  /** 0..1 aliran air es biru melesat melalui pipa pendingin & mendinginkan beton */
  coolProgress: number;
  /** 0..1 aliran cairan semen grouting mengisi celah antarblok & lubang pipa */
  groutProgress: number;
  /** 0..1 pencahayaan golden hour */
  goldMix: number;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Kurva lengkung parabola Bendungan Hoover (membusur ke hulu -Z). */
export function damArchZ(u: number): number {
  return -3.9 + 5.1 * u * u;
}

/** Setengah lebar ngarai pada tinggi normalisasi t ∈ [0..1]. */
export function damHalfSpan(t: number): number {
  return lerp(10.8, 17.8, t);
}

/** Membangun TubeGeometry zig-zag pipa baja pendingin secara deterministik. */
function buildZigZagPipeCurve(
  width: number,
  depth: number,
  yCenter: number,
  rows: number,
  zOffset = 0
): THREE.CatmullRomCurve3 {
  const pts: THREE.Vector3[] = [];
  const halfW = width * 0.42;
  const halfD = depth * 0.36;
  for (let i = 0; i < rows; i++) {
    const z = lerp(-halfD, halfD, i / Math.max(1, rows - 1)) + zOffset;
    if (i % 2 === 0) {
      pts.push(new THREE.Vector3(-halfW, yCenter, z));
      pts.push(new THREE.Vector3(halfW, yCenter, z));
    } else {
      pts.push(new THREE.Vector3(halfW, yCenter, z));
      pts.push(new THREE.Vector3(-halfW, yCenter, z));
    }
  }
  return new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.14);
}

/** Pipa zig-zag vertikal menempel di sisi depan potongan cutaway (terbaca sangat jelas dari kamera!). */
function buildFrontFaceCoilCurve(
  width: number,
  height: number,
  zFront: number,
  passes: number
): THREE.CatmullRomCurve3 {
  const pts: THREE.Vector3[] = [];
  const halfW = width * 0.41;
  const halfH = height * 0.42;
  // Pipa masuk dari kiri bawah
  pts.push(new THREE.Vector3(-halfW - 0.55, -halfH, zFront + 0.08));
  for (let i = 0; i < passes; i++) {
    const y = lerp(-halfH, halfH, i / Math.max(1, passes - 1));
    if (i % 2 === 0) {
      pts.push(new THREE.Vector3(-halfW, y, zFront));
      pts.push(new THREE.Vector3(halfW, y, zFront));
    } else {
      pts.push(new THREE.Vector3(halfW, y, zFront));
      pts.push(new THREE.Vector3(-halfW, y, zFront));
    }
  }
  // Pipa keluar di atas
  const lastX = (passes - 1) % 2 === 0 ? halfW : -halfW;
  pts.push(new THREE.Vector3(lastX + (lastX > 0 ? 0.55 : -0.55), halfH, zFront + 0.08));
  return new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.12);
}

/**
 * Hero 3D Bendungan Hoover 1931 — Standar Visual V3 World-First Stylized 3D.
 * Seluruh mesh ramah --gl=swangle, bebas Z-fighting (gap >= 0.03), zero Reflector/Bloom.
 */
export const HooverDam3D: React.FC<HooverDamProps> = ({
  frame,
  xrayMix,
  monoBlockMix,
  heatMix,
  crackMix,
  cutawayMix,
  pourProgress,
  pipeRevealMix,
  coolProgress,
  groutProgress,
  goldMix,
}) => {
  const concreteTex = useMemo(() => {
    const t = getHooverConcreteTexture().clone();
    t.needsUpdate = true;
    t.repeat.set(3, 2);
    return t;
  }, []);

  const blockTex = useMemo(() => {
    const t = getConcreteBlockTexture().clone();
    t.needsUpdate = true;
    t.repeat.set(1, 1);
    return t;
  }, []);

  // Segmen lengkung luar Bendungan Hoover (20 kolom melengkung sepanjang ngarai)
  const archSegments = useMemo(() => {
    const cols = 18;
    const tiers = 6;
    const list: {
      key: string;
      x: number;
      y: number;
      z: number;
      w: number;
      h: number;
      d: number;
      rotY: number;
      colIdx: number;
      tierIdx: number;
      u: number;
    }[] = [];

    for (let tIdx = 0; tIdx < tiers; tIdx++) {
      const tNorm = (tIdx + 0.5) / tiers;
      const y = tNorm * CANYON_DIMS.CREST_Y;
      const h = CANYON_DIMS.CREST_Y / tiers;
      const halfSpan = damHalfSpan(tNorm);
      // Ketebalan bendungan meruncing dramatis dari dasar (10.2) ke puncak (2.2)
      const thickness = lerp(10.2, 2.2, Math.pow(tNorm, 0.85));

      for (let cIdx = 0; cIdx < cols; cIdx++) {
        const u = lerp(-1, 1, (cIdx + 0.5) / cols);
        const x = u * halfSpan;
        const zUp = damArchZ(u);
        const zCenter = zUp + thickness * 0.5;
        const dzdx = (10.2 * u) / Math.max(1, halfSpan);
        const rotY = -Math.atan(dzdx);
        const w = (halfSpan * 2) / cols + 0.08;
        list.push({
          key: `s-${tIdx}-${cIdx}`,
          x,
          y,
          z: zCenter,
          w,
          h: h + 0.04,
          d: thickness,
          rotY,
          colIdx: cIdx,
          tierIdx: tIdx,
          u,
        });
      }
    }
    return list;
  }, []);

  // Blok-blok kolom trapesium saling mengunci di dalam TRUE FRONT-OPEN CUTAWAY (Scene 3 & 4)
  const columnBlocks = useMemo(() => {
    const cols = 9;
    const tiers = 5;
    const list: {
      key: string;
      x: number;
      y: number;
      z: number;
      w: number;
      h: number;
      d: number;
      rotY: number;
      shade: number;
      cIdx: number;
      tIdx: number;
      isHero: boolean;
    }[] = [];

    for (let tIdx = 0; tIdx < tiers; tIdx++) {
      const tNorm = (tIdx + 0.5) / tiers;
      const y = tNorm * (CANYON_DIMS.CREST_Y - 1.4) + 0.35;
      const h = (CANYON_DIMS.CREST_Y - 1.4) / tiers - 0.14; // celah grouting jelas 0.14!
      const halfSpan = damHalfSpan(tNorm) * 0.9;

      for (let cIdx = 0; cIdx < cols; cIdx++) {
        // Lewati slot tengah saat hero block close-up muncul agar tidak bertabrakan / Z-fighting
        const isHeroSlot = cIdx === 4 && (tIdx === 1 || tIdx === 2);
        const u = lerp(-1, 1, (cIdx + 0.5) / cols);
        const x = u * halfSpan;
        const zUp = damArchZ(u);
        const d = lerp(6.8, 2.4, tNorm);
        const z = zUp + d * 0.5 + 0.35;
        const dzdx = (10.2 * u) / Math.max(1, halfSpan);
        const rotY = -Math.atan(dzdx);
        const w = (halfSpan * 2) / cols - 0.16; // celah vertikal antarblok jelas!
        const shade = ((cIdx * 7 + tIdx * 13) % 5) / 5;
        list.push({
          key: `b-${tIdx}-${cIdx}`,
          x,
          y,
          z,
          w,
          h,
          d,
          rotY,
          shade,
          cIdx,
          tIdx,
          isHero: isHeroSlot,
        });
      }
    }
    return list;
  }, []);

  // Jaringan pipa pendingin X-ray internal untuk Scene 1 (Hook)
  const xrayPipes = useMemo(() => {
    const tiers = [2.4, 4.9, 7.4, 9.9, 12.1];
    return tiers.map((y, idx) => {
      const tNorm = y / CANYON_DIMS.CREST_Y;
      const halfSpan = damHalfSpan(tNorm) * 0.88;
      const pts: THREE.Vector3[] = [];
      const steps = 16;
      for (let i = 0; i <= steps; i++) {
        const u = lerp(-1, 1, i / steps);
        const x = u * halfSpan;
        const zig = (i % 2 === 0 ? -1 : 1) * 0.42;
        const z = damArchZ(u) + lerp(4.6, 1.3, tNorm) + zig;
        pts.push(new THREE.Vector3(x, y + (i % 2 === 0 ? -0.18 : 0.18), z));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      return {
        key: `xp-${idx}`,
        geo: new THREE.TubeGeometry(curve, 36, 0.16, 6, false),
      };
    });
  }, []);

  // Geometri pipa pendingin baja zig-zag di dalam Hero Block (Scene 3 & 4)
  const heroPipeFrontGeo = useMemo(() => {
    const curve = buildFrontFaceCoilCurve(4.1, 4.3, 2.02, 6);
    return new THREE.TubeGeometry(curve, 64, 0.12, 7, false);
  }, []);

  const heroPipeShelfGeo = useMemo(() => {
    const curve = buildZigZagPipeCurve(4.1, 3.3, 0, 5, 0);
    return new THREE.TubeGeometry(curve, 52, 0.11, 7, false);
  }, []);

  // Garis retakan termal gelap menjalar dari inti blok monolitik (Scene 2)
  const crackBranches = useMemo(
    () => [
      { angle: 0.28, len: 4.3, thick: 0.22 },
      { angle: 1.05, len: 4.9, thick: 0.2 },
      { angle: 1.82, len: 4.1, thick: 0.22 },
      { angle: 2.65, len: 5.2, thick: 0.24 },
      { angle: 3.45, len: 4.4, thick: 0.21 },
      { angle: 4.25, len: 4.6, thick: 0.2 },
      { angle: 5.15, len: 4.0, thick: 0.19 },
      { angle: 5.82, len: 3.8, thick: 0.18 },
    ],
    []
  );

  // 4 Menara Intake Art-Deco di belakang puncak lengkung (di dalam Danau Mead)
  const intakePositions: [number, number][] = useMemo(
    () => [
      [-11.2, -7.8],
      [-5.2, -8.8],
      [5.2, -8.8],
      [11.2, -7.8],
    ],
    []
  );

  // Opasitas shell beton luar: memudar saat X-ray (Scene 1), memudar total saat cutaway (Scene 3),
  // dan menyembunyikan shell tengah saat monolithic block heat problem (Scene 2).
  const shellOpacity = clamp01(
    1 - xrayMix * 0.78 - cutawayMix * 0.98 - monoBlockMix * 0.65
  );
  const showOuterShell = shellOpacity > 0.04;
  const showXrayPipes = xrayMix > 0.04;
  const showCutawayBlocks = cutawayMix > 0.04;
  const showMonoBlock = monoBlockMix > 0.04;

  // Warna beton utama & grouting & status pendinginan
  const concreteTint = useMemo(() => {
    const c = new THREE.Color(V66_COLORS.damConcrete);
    c.lerp(new THREE.Color('#E3C8A4'), goldMix * 0.42);
    return c.getStyle();
  }, [goldMix]);

  // Warna hero block berubah dari ORANYE PANAS -> ABU-ABU DINGIN STABIL + RIM HIJAU
  const heroBlockColor = useMemo(() => {
    const hot = new THREE.Color('#EA580C');
    const warm = new THREE.Color('#D4A373');
    const cool = new THREE.Color('#C2BDB4');
    const c = new THREE.Color().copy(warm).lerp(hot, clamp01(1 - coolProgress * 1.45));
    c.lerp(cool, clamp01(coolProgress * 1.25));
    return c.getStyle();
  }, [coolProgress]);

  const heroPipeColor = useMemo(() => {
    const c = new THREE.Color(V66_COLORS.pipeSteel);
    c.lerp(new THREE.Color(V66_COLORS.iceBlue), clamp01(coolProgress * 1.8));
    c.lerp(new THREE.Color(V66_COLORS.groutGoldGrey), clamp01(groutProgress));
    return c.getStyle();
  }, [coolProgress, groutProgress]);

  const heroPipeEmissive = useMemo(() => {
    const c = new THREE.Color('#000000');
    if (coolProgress > 0.05 && groutProgress < 0.8) {
      c.lerp(new THREE.Color('#0EA5E9'), clamp01(coolProgress * 1.5) * (1 - groutProgress));
    }
    if (groutProgress > 0.1) {
      c.lerp(new THREE.Color('#F59E0B'), groutProgress * 0.35);
    }
    return c.getStyle();
  }, [coolProgress, groutProgress]);

  // Pulse aliran air es meluncur melewati pipa zig-zag
  const pulseDotPositions = useMemo(() => {
    const curve = buildFrontFaceCoilCurve(4.1, 4.3, 2.1, 6);
    const count = 8;
    const arr: THREE.Vector3[] = [];
    for (let i = 0; i < count; i++) {
      const t = ((frame * 0.022 + i / count) % 1 + 1) % 1;
      arr.push(curve.getPointAt(t));
    }
    return arr;
  }, [frame]);

  // Jumlah lapisan cor (lifts) yang terlihat di Hero Block (5 lapis naik bertahap!)
  const liftCount = 5;
  const heroCenterY = 5.4;
  const heroTotalH = 4.9;
  const heroLiftH = heroTotalH / liftCount;

  // Warna glow hijau stabil di sekitar hero block setelah dingin tuntas
  const stableGlow = clamp01((coolProgress - 0.55) / 0.45) * (1 - groutProgress * 0.65);

  return (
    <group>
      {/* ==================== 1. SHELL LENGKUNG LUAR BENDUNGAN HOOVER ==================== */}
      {showOuterShell && (
        <group>
          {archSegments.map((seg) => (
            <mesh
              key={seg.key}
              position={[seg.x, seg.y, seg.z]}
              rotation={[0, seg.rotY, 0]}
              castShadow={shellOpacity > 0.7}
              receiveShadow={shellOpacity > 0.7}
            >
              <boxGeometry args={[seg.w, seg.h, seg.d]} />
              <meshStandardMaterial
                map={concreteTex}
                color={concreteTint}
                roughness={0.82}
                metalness={0.04}
                transparent={shellOpacity < 0.99}
                opacity={shellOpacity}
                depthWrite={shellOpacity > 0.65}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* ==================== 2. JALAN PUNCAK (CREST ROAD) & PARAPET ART-DECO ==================== */}
      <group>
        {Array.from({ length: 16 }).map((_, i) => {
          const u = lerp(-1, 1, (i + 0.5) / 16);
          const halfSpan = damHalfSpan(1);
          const x = u * halfSpan;
          const z = damArchZ(u) + 1.1;
          const dzdx = (10.2 * u) / Math.max(1, halfSpan);
          const rotY = -Math.atan(dzdx);
          const w = (halfSpan * 2) / 16 + 0.1;
          return (
            <group key={i} position={[x, CANYON_DIMS.CREST_Y + 0.16, z]} rotation={[0, rotY, 0]}>
              {/* Permukaan jalan raya */}
              <mesh receiveShadow>
                <boxGeometry args={[w, 0.32, 2.55]} />
                <meshStandardMaterial color={V66_COLORS.crestRoad} roughness={0.88} metalness={0.05} />
              </mesh>
              {/* Parapet beton depan & belakang */}
              <mesh position={[0, 0.42, 1.18]} castShadow>
                <boxGeometry args={[w, 0.56, 0.24]} />
                <meshStandardMaterial color="#DFD8CC" roughness={0.78} metalness={0.04} />
              </mesh>
              <mesh position={[0, 0.42, -1.18]} castShadow>
                <boxGeometry args={[w, 0.56, 0.24]} />
                <meshStandardMaterial color="#DFD8CC" roughness={0.78} metalness={0.04} />
              </mesh>
              {/* Pylon / lampu Art-Deco di setiap 3 segmen */}
              {i % 3 === 1 && (
                <mesh position={[0, 1.15, 1.18]} castShadow>
                  <boxGeometry args={[0.42, 1.0, 0.42]} />
                  <meshStandardMaterial color="#E5DFD3" roughness={0.72} metalness={0.06} />
                </mesh>
              )}
            </group>
          );
        })}
      </group>

      {/* ==================== 3. EMPAT MENARA INTAKE ART-DECO DI DANAU MEAD ==================== */}
      {intakePositions.map(([ix, iz], idx) => (
        <group key={idx} position={[ix, CANYON_DIMS.LAKE_Y + 2.2, iz]}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[1.05, 1.38, 7.6, 10]} />
            <meshStandardMaterial color={V66_COLORS.intakeTower} roughness={0.72} metalness={0.08} />
          </mesh>
          {/* Mahkota puncak menara intake */}
          <mesh position={[0, 4.1, 0]} castShadow>
            <cylinderGeometry args={[1.25, 1.05, 0.7, 10]} />
            <meshStandardMaterial color="#C8C1B5" roughness={0.7} metalness={0.12} />
          </mesh>
          <mesh position={[0, 4.95, 0]} castShadow>
            <cylinderGeometry args={[0.62, 0.85, 1.2, 8]} />
            <meshStandardMaterial color="#B5AEA2" roughness={0.68} metalness={0.18} />
          </mesh>
          {/* Jembatan penghubung kecil ke crest road */}
          <mesh position={[0, 1.8, 3.2]} castShadow>
            <boxGeometry args={[0.9, 0.36, 5.2]} />
            <meshStandardMaterial color="#D5CEC2" roughness={0.78} metalness={0.06} />
          </mesh>
        </group>
      ))}

      {/* ==================== 4. SILUET PEMBANGKIT LISTRIK (POWERHOUSE) DI KAKI HILIR ==================== */}
      <group position={[0, 1.4, 7.9]} visible={cutawayMix < 0.2 && monoBlockMix < 0.2}>
        <mesh position={[-7.6, 0.5, 0.6]} rotation={[0, 0.22, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.8, 2.8, 3.0]} />
          <meshStandardMaterial color="#C5BEB2" roughness={0.82} metalness={0.06} />
        </mesh>
        <mesh position={[7.6, 0.5, 0.6]} rotation={[0, -0.22, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.8, 2.8, 3.0]} />
          <meshStandardMaterial color="#C5BEB2" roughness={0.82} metalness={0.06} />
        </mesh>
      </group>

      {/* ==================== 5. JARINGAN PIPA BIRU ES X-RAY (HOOK SCENE 1) ==================== */}
      {showXrayPipes && (
        <group>
          {xrayPipes.map((p) => (
            <mesh key={p.key} geometry={p.geo}>
              <meshStandardMaterial
                color="#7DD3FC"
                emissive="#0EA5E9"
                emissiveIntensity={1.05 + Math.sin(frame * 0.24) * 0.25}
                roughness={0.22}
                metalness={0.3}
                transparent
                opacity={clamp01(xrayMix * 1.1)}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* ==================== 6. BLOK BETON MONOLITIK PANAS HIDRASI (SCENE 2) ==================== */}
      {showMonoBlock && (
        <group position={[0, 6.2, 4.4]} scale={0.92 + monoBlockMix * 0.08}>
          {/* Landasan fondasi agar blok monolitik menapak kokoh di dasar ngarai (tidak melayang) */}
          <mesh position={[0, -5.5, -0.6]} receiveShadow>
            <boxGeometry args={[13.4, 1.8, 7.6]} />
            <meshStandardMaterial color="#7B746A" roughness={0.94} metalness={0.02} transparent={monoBlockMix < 0.99} opacity={monoBlockMix} />
          </mesh>

          {/* Tubuh beton monolitik tunggal yang sangat masif (> 2,5 JUTA M³) */}
          <mesh position={[0, 0, -1.6]} castShadow receiveShadow>
            <boxGeometry args={[12.8, 9.6, 5.2]} />
            <meshStandardMaterial
              map={blockTex}
              color="#9B9489"
              roughness={0.86}
              metalness={0.04}
              transparent={monoBlockMix < 0.99}
              opacity={monoBlockMix}
            />
          </mesh>

          {/* Bingkai potongan terbuka di sisi depan supaya inti panas menyala terlihat 100% jelas */}
          <mesh position={[-5.1, 0, 1.3]} castShadow receiveShadow>
            <boxGeometry args={[2.6, 9.6, 1.1]} />
            <meshStandardMaterial map={blockTex} color="#B5AEA2" roughness={0.86} metalness={0.04} opacity={monoBlockMix} transparent={monoBlockMix < 0.99} />
          </mesh>
          <mesh position={[5.1, 0, 1.3]} castShadow receiveShadow>
            <boxGeometry args={[2.6, 9.6, 1.1]} />
            <meshStandardMaterial map={blockTex} color="#B5AEA2" roughness={0.86} metalness={0.04} opacity={monoBlockMix} transparent={monoBlockMix < 0.99} />
          </mesh>
          <mesh position={[0, 3.7, 1.3]} castShadow receiveShadow>
            <boxGeometry args={[7.6, 2.2, 1.1]} />
            <meshStandardMaterial map={blockTex} color="#B5AEA2" roughness={0.86} metalness={0.04} opacity={monoBlockMix} transparent={monoBlockMix < 0.99} />
          </mesh>
          <mesh position={[0, -3.7, 1.3]} castShadow receiveShadow>
            <boxGeometry args={[7.6, 2.2, 1.1]} />
            <meshStandardMaterial map={blockTex} color="#B5AEA2" roughness={0.86} metalness={0.04} opacity={monoBlockMix} transparent={monoBlockMix < 0.99} />
          </mesh>

          {/* Inti Panas Hidrasi Merah-Oranye Membara di Tengah Blok! */}
          {heatMix > 0.02 && (
            <group position={[0, 0, 1.1]}>
              {/* Bidang panas latar penampang tengah */}
              <mesh position={[0, 0, -0.05]}>
                <boxGeometry args={[7.55, 5.15, 0.35]} />
                <meshStandardMaterial
                  color="#991B1B"
                  emissive="#DC2626"
                  emissiveIntensity={0.9 * heatMix}
                  roughness={0.6}
                  transparent
                  opacity={heatMix * monoBlockMix}
                />
              </mesh>
              {/* Lapisan luar oranye berdenyut */}
              <mesh scale={1 + Math.sin(frame * 0.22) * 0.05}>
                <sphereGeometry args={[2.85, 16, 12]} />
                <meshStandardMaterial
                  color={V66_COLORS.heatGlowOrange}
                  emissive={V66_COLORS.heatGlowOrange}
                  emissiveIntensity={1.25 * heatMix}
                  transparent
                  opacity={0.78 * heatMix * monoBlockMix}
                  roughness={0.4}
                />
              </mesh>
              {/* Pusat inti kuning-putih panas ekstrem */}
              <mesh position={[0, 0, 0.45]} scale={1 + Math.cos(frame * 0.28) * 0.07}>
                <sphereGeometry args={[1.65, 14, 12]} />
                <meshStandardMaterial
                  color="#FEF08A"
                  emissive="#F97316"
                  emissiveIntensity={1.7 * heatMix}
                  transparent
                  opacity={0.92 * heatMix * monoBlockMix}
                  roughness={0.3}
                />
              </mesh>
            </group>
          )}

          {/* Retakan Termal Gelap Menjalar Keluar dari Inti Blok (offset Z >= 0.08 cegah Z-fighting!) */}
          {crackMix > 0.02 && (
            <group position={[0, 0, 1.98]}>
              {crackBranches.map((br, i) => {
                const len = br.len * crackMix;
                const cx = Math.cos(br.angle) * len * 0.5;
                const cy = Math.sin(br.angle) * len * 0.5;
                return (
                  <group key={i} position={[cx, cy, 0]} rotation={[0, 0, br.angle]}>
                    {/* Halo oranye tepi retakan */}
                    <mesh position={[0, 0, -0.02]}>
                      <boxGeometry args={[len + 0.14, br.thick + 0.12, 0.06]} />
                      <meshStandardMaterial
                        color="#F97316"
                        emissive="#EA580C"
                        emissiveIntensity={1.1}
                        transparent
                        opacity={0.85 * crackMix * monoBlockMix}
                      />
                    </mesh>
                    {/* Celah retakan gelap */}
                    <mesh position={[0, 0, 0.04]}>
                      <boxGeometry args={[len, br.thick, 0.08]} />
                      <meshStandardMaterial color={V66_COLORS.crackDark} roughness={0.98} />
                    </mesh>
                  </group>
                );
              })}
            </group>
          )}
        </group>
      )}

      {/* ==================== 7. TRUE FRONT-OPEN CUTAWAY: BLOK KOLOM SALING MENGUNCI (SCENE 3 & 4) ==================== */}
      {showCutawayBlocks && (
        <group>
          {/* Susunan blok kolom beton trapesium saling mengunci */}
          {columnBlocks.map((b) => {
            if (b.isHero) return null; // ruang kosong khusus untuk Hero Block di bawah
            const baseShade = lerp(0.68, 0.92, b.shade);
            const c = new THREE.Color(baseShade, baseShade * 0.98, baseShade * 0.94);
            // Saat air es mengalir, blok sekitar ikut sejuk dingin sedikit biru -> abu-abu stabil
            c.lerp(new THREE.Color('#C8C3BA'), clamp01(coolProgress));
            return (
              <mesh
                key={b.key}
                position={[b.x, b.y, b.z]}
                rotation={[0, b.rotY, 0]}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[b.w, b.h, b.d]} />
                <meshStandardMaterial
                  map={blockTex}
                  color={c.getStyle()}
                  roughness={0.85}
                  metalness={0.04}
                  transparent={cutawayMix < 0.98}
                  opacity={cutawayMix}
                />
              </mesh>
            );
          })}

          {/* Aliran Grouting Semen Abu-abu Keemasan Mengisi Celah Antarblok (Scene 4) */}
          {groutProgress > 0.02 && (
            <group>
              {[-8.2, -4.1, 0, 4.1, 8.2].map((gx, i) => (
                <mesh
                  key={`gv-${i}`}
                  position={[
                    gx,
                    lerp(0.6, 6.8, groutProgress),
                    damArchZ(gx / 16) + 4.35,
                  ]}
                >
                  <boxGeometry args={[0.26, Math.max(0.2, 12.2 * groutProgress), 5.6]} />
                  <meshStandardMaterial
                    color={V66_COLORS.groutGoldGrey}
                    emissive={V66_COLORS.groutGlow}
                    emissiveIntensity={0.68 * (1 - groutProgress * 0.3)}
                    roughness={0.38}
                    metalness={0.2}
                    transparent
                    opacity={clamp01(groutProgress * 1.15) * cutawayMix}
                  />
                </mesh>
              ))}
              {[2.8, 5.4, 8.0, 10.6].map((gy, i) => (
                <mesh key={`gh-${i}`} position={[0, gy, 1.25]}>
                  <boxGeometry args={[26 * groutProgress, 0.26, 5.8]} />
                  <meshStandardMaterial
                    color={V66_COLORS.groutGoldGrey}
                    emissive={V66_COLORS.groutGlow}
                    emissiveIntensity={0.62 * (1 - groutProgress * 0.3)}
                    roughness={0.38}
                    metalness={0.2}
                    transparent
                    opacity={clamp01(groutProgress * 1.15) * cutawayMix}
                  />
                </mesh>
              ))}
            </group>
          )}

          {/* Pabrik Pendingin Es (Chiller Plant) di teras tebing kiri + pipa pengumpan air es */}
          <group position={[-14.5, 4.2, 5.4]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[3.8, 3.2, 3.2]} />
              <meshStandardMaterial color="#CBD5E1" roughness={0.55} metalness={0.25} />
            </mesh>
            <mesh position={[-0.9, 2.2, 0]}>
              <cylinderGeometry args={[0.55, 0.55, 1.3, 10]} />
              <meshStandardMaterial color="#0284C7" roughness={0.35} metalness={0.35} />
            </mesh>
            <mesh position={[0.9, 2.2, 0]}>
              <cylinderGeometry args={[0.55, 0.55, 1.3, 10]} />
              <meshStandardMaterial color="#0284C7" roughness={0.35} metalness={0.35} />
            </mesh>
            {/* Pipa suplai air es biru menuju blok hero */}
            <mesh position={[6.5, 0.2, -1.6]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.18, 0.18, 12.2, 8]} />
              <meshStandardMaterial
                color={coolProgress > 0.05 ? '#38BDF8' : '#64748B'}
                emissive={coolProgress > 0.05 ? '#0EA5E9' : '#000000'}
                emissiveIntensity={coolProgress * 0.9}
                roughness={0.28}
                metalness={0.45}
              />
            </mesh>
          </group>

          {/* ==================== 8. HERO COLUMN BLOCK: COR LAPIS DEMI LAPIS + PIPA ZIG-ZAG ==================== */}
          <group position={[0, heroCenterY, 2.2]}>
            {/* Lapisan cor beton (lifts) tumbuh satu per satu dari bawah ke atas */}
            {Array.from({ length: liftCount }).map((_, idx) => {
              const liftStart = idx / liftCount;
              const liftEnd = (idx + 1) / liftCount;
              const liftFill = clamp01((pourProgress - liftStart) / (liftEnd - liftStart));
              if (liftFill <= 0.02) return null;
              const targetY = -heroTotalH * 0.5 + (idx + 0.5) * heroLiftH;
              const hNow = heroLiftH * 0.92 * liftFill;
              const yNow = targetY - (heroLiftH * 0.92 - hNow) * 0.5;
              return (
                <group key={`lift-${idx}`}>
                  <mesh position={[0, yNow, 0]} castShadow receiveShadow>
                    <boxGeometry args={[4.45, hNow, 3.85]} />
                    <meshStandardMaterial
                      map={blockTex}
                      color={heroBlockColor}
                      roughness={0.78}
                      metalness={0.06}
                      emissive={coolProgress < 0.75 ? '#EA580C' : '#10B981'}
                      emissiveIntensity={
                        coolProgress < 0.75
                          ? 0.22 * (1 - coolProgress * 1.25)
                          : stableGlow * 0.24
                      }
                    />
                  </mesh>
                  {/* Pipa zig-zag internal tergeletak di atas setiap lapis cor */}
                  {pipeRevealMix > 0.05 && idx < liftCount - 1 && liftFill > 0.85 && (
                    <mesh
                      position={[0, targetY + heroLiftH * 0.48, 0]}
                      geometry={heroPipeShelfGeo}
                    >
                      <meshStandardMaterial
                        color={heroPipeColor}
                        emissive={heroPipeEmissive}
                        emissiveIntensity={coolProgress > 0.05 ? 0.65 : 0}
                        roughness={0.3}
                        metalness={0.55}
                        transparent={pipeRevealMix < 0.98}
                        opacity={pipeRevealMix}
                      />
                    </mesh>
                  )}
                </group>
              );
            })}

            {/* Bingkai tepi hijau stabil saat beton sudah dingin tuntas */}
            {stableGlow > 0.05 && (
              <mesh position={[0, 0, -0.02]}>
                <boxGeometry args={[4.68, heroTotalH + 0.14, 4.02]} />
                <meshStandardMaterial
                  color="#10B981"
                  emissive="#10B981"
                  emissiveIntensity={0.65 * stableGlow}
                  transparent
                  opacity={0.22 * stableGlow}
                  roughness={0.3}
                />
              </mesh>
            )}

            {/* Gulungan Pipa Baja Zig-Zag Tampak Depan (Super Jelas di Kamera!) */}
            {pipeRevealMix > 0.02 && (
              <group>
                <mesh geometry={heroPipeFrontGeo}>
                  <meshStandardMaterial
                    color={heroPipeColor}
                    emissive={heroPipeEmissive}
                    emissiveIntensity={coolProgress > 0.05 ? 0.95 : 0.05}
                    roughness={0.25}
                    metalness={0.6}
                    transparent={pipeRevealMix < 0.98}
                    opacity={pipeRevealMix}
                  />
                </mesh>

                {/* Aliran partikel cahaya biru es melesat melewati pipa zig-zag! */}
                {coolProgress > 0.05 && groutProgress < 0.7 && (
                  <group>
                    {pulseDotPositions.map((pt, i) => (
                      <mesh key={i} position={[pt.x, pt.y, pt.z]}>
                        <sphereGeometry args={[0.2, 8, 8]} />
                        <meshStandardMaterial
                          color="#E0F2FE"
                          emissive="#38BDF8"
                          emissiveIntensity={1.6}
                          transparent
                          opacity={clamp01(coolProgress * 1.4) * (1 - groutProgress)}
                        />
                      </mesh>
                    ))}
                  </group>
                )}
              </group>
            )}
          </group>
        </group>
      )}
    </group>
  );
};
