import React, { useMemo } from 'react';
import { Easing, interpolate } from 'remotion';
import * as THREE from 'three';
import {
  getConcreteTexture,
  getOakWoodTexture,
  getPlasterWallTexture,
  getStudioFloorTexture,
  getTileFloorTexture,
  V56_COLORS,
} from './textures';
import { V56_CUES, V56_SCENES } from './timeline';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const easeCubic = (f: number, a: number, b: number, outA = 0, outB = 1) =>
  interpolate(f, [a, b], [outA, outB], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

const easeOutCubic = (f: number, a: number, b: number, outA = 0, outB = 1) =>
  interpolate(f, [a, b], [outA, outB], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const lerpHex = (hexA: string, hexB: string, t: number): string => {
  const c = new THREE.Color(hexA);
  c.lerp(new THREE.Color(hexB), clamp01(t));
  return `#${c.getHexString()}`;
};

/* ---------------- Parameter Geometris Tangga (7 anak tangga tegas) ---------------- */
const NUM_STEPS = 7;
const STAIR_WIDTH_Z = 1.62;
const LANDING_DEPTH = 0.42;
const PLINTH_TOP_Y = 0.38; // Studio floor y = 0, plinth base y = 0.04 (bebas Z-fighting, Y >= 0.03)
const STEP_BASE_Y = PLINTH_TOP_Y + 0.035; // 0.415

// Mode curam berbahaya (>45°): atan2(0.44, 0.37) = 49.9°
const STEEP_RISER = 0.44;
const STEEP_TREAD = 0.37;
// Mode ideal Blondel (30°–35°): atan2(0.33, 0.52) = 32.4°
const IDEAL_RISER = 0.33;
const IDEAL_TREAD = 0.52;

// Anak tangga bermasalah (+1 cm secara visual dilebih-lebihkan agar terbaca jelas di 9:16)
const BAD_STEP_INDEX = 3; // anak tangga ke-4 (indeks 3, tengah tangga)
const BUMP_HEIGHT = 0.13;

/* ---------------- Lantai & Plinth Studio Bersih ---------------- */
export const StudioFloor: React.FC = () => {
  const floorTex = getStudioFloorTexture();
  return (
    <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[76, 76]} />
      <meshStandardMaterial map={floorTex} roughness={0.94} metalness={0.02} />
    </mesh>
  );
};

const StairPlinth: React.FC<{ totalSpanX: number }> = ({ totalSpanX }) => {
  const tileTex = getTileFloorTexture();
  const width = Math.max(4.9, totalSpanX + 1.15);
  const depth = 2.95;
  const plinthH = PLINTH_TOP_Y - 0.04;
  return (
    <group>
      {/* Lis bawah gelap di atas y = 0.04 */}
      <mesh position={[0, 0.075, 0]} receiveShadow>
        <boxGeometry args={[width + 0.16, 0.07, depth + 0.16]} />
        <meshStandardMaterial color={V56_COLORS.plinthDark} roughness={0.8} metalness={0.1} />
      </mesh>
      {/* Badan plinth */}
      <mesh position={[0, 0.04 + plinthH * 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, plinthH, depth]} />
        <meshStandardMaterial color={V56_COLORS.plinth} roughness={0.82} metalness={0.05} />
      </mesh>
      {/* Permukaan keramik terang terangkat bersih di atas plinth */}
      <mesh position={[0, PLINTH_TOP_Y + 0.017, 0]} receiveShadow>
        <boxGeometry args={[width - 0.12, 0.034, depth - 0.12]} />
        <meshStandardMaterial map={tileTex} roughness={0.56} metalness={0.04} />
      </mesh>
    </group>
  );
};

/* ---------------- Garis Segmen 3D (Silinder) ---------------- */
const LineSegment3D: React.FC<{
  from: [number, number, number];
  to: [number, number, number];
  radius?: number;
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
  opacity?: number;
}> = ({ from, to, radius = 0.022, color, emissive, emissiveIntensity = 0.25, opacity = 1 }) => {
  const { mid, length, quat } = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const diff = new THREE.Vector3().subVectors(b, a);
    const len = Math.max(0.0001, diff.length());
    const m = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), diff.clone().normalize());
    return { mid: m, length: len, quat: q };
  }, [from[0], from[1], from[2], to[0], to[1], to[2]]);

  if (opacity <= 0.01) return null;
  return (
    <mesh position={mid} quaternion={quat}>
      <cylinderGeometry args={[radius, radius, length, 10]} />
      <meshStandardMaterial
        color={color}
        emissive={emissive ?? color}
        emissiveIntensity={emissiveIntensity}
        roughness={0.35}
        metalness={0.1}
        transparent={opacity < 0.99}
        opacity={opacity}
      />
    </mesh>
  );
};

/* ---------------- Panah 3D Beban Lutut / Arah ---------------- */
const ForceArrow3D: React.FC<{
  position: [number, number, number];
  length?: number;
  color: string;
  opacity?: number;
}> = ({ position, length = 0.72, color, opacity = 1 }) => {
  if (opacity <= 0.02) return null;
  return (
    <group position={position}>
      <mesh position={[0, length * 0.5 + 0.16, 0]}>
        <cylinderGeometry args={[0.042, 0.042, length, 12]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.45}
          transparent={opacity < 0.99}
          opacity={opacity}
        />
      </mesh>
      <mesh position={[0, 0.12, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.11, 0.24, 14]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.5}
          transparent={opacity < 0.99}
          opacity={opacity}
        />
      </mesh>
    </group>
  );
};

/* ---------------- Busur Protractor Sudut 3D ---------------- */
const AngleProtractorArc: React.FC<{
  originX: number;
  originY: number;
  z: number;
  angleRad: number;
  color: string;
  radius?: number;
  pulse?: number;
}> = ({ originX, originY, z, angleRad, color, radius = 1.08, pulse = 1 }) => {
  const arcGeo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const segs = 28;
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * angleRad;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 28, 0.03 * pulse, 10, false);
  }, [angleRad, radius, pulse]);

  const fillGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(radius, 0);
    shape.absarc(0, 0, radius, 0, angleRad, false);
    shape.closePath();
    return new THREE.ShapeGeometry(shape, 24);
  }, [angleRad, radius]);

  return (
    <group position={[originX, originY, z]}>
      {/* Sektor transparan */}
      <mesh geometry={fillGeo}>
        <meshBasicMaterial color={color} transparent opacity={0.2} side={THREE.DoubleSide} />
      </mesh>
      {/* Busur utama */}
      <mesh geometry={arcGeo}>
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.48} roughness={0.3} />
      </mesh>
      {/* Garis alas datar */}
      <LineSegment3D
        from={[0, 0, 0.01]}
        to={[radius + 0.35, 0, 0.01]}
        radius={0.022}
        color={color}
        emissiveIntensity={0.35}
      />
      {/* Garis miring sudut */}
      <LineSegment3D
        from={[0, 0, 0.01]}
        to={[Math.cos(angleRad) * (radius + 0.35), Math.sin(angleRad) * (radius + 0.35), 0.01]}
        radius={0.022}
        color={color}
        emissiveIntensity={0.35}
      />
    </group>
  );
};

/* ---------------- Garis Lengkung Lintasan Langkah Kaki ---------------- */
const FootstepArcPath: React.FC<{
  stepPoints: Array<{ x: number; y: number }>;
  z: number;
  progress: number;
  color: string;
  tripMode: boolean;
  tripFrameOffset: number;
}> = ({ stepPoints, z, progress, color, tripMode, tripFrameOffset }) => {
  const { pts, curveGeo, beadPos } = useMemo(() => {
    const all: THREE.Vector3[] = [];
    for (let i = 0; i < stepPoints.length - 1; i++) {
      const a = stepPoints[i];
      const b = stepPoints[i + 1];
      const midX = (a.x + b.x) * 0.5;
      const archY = Math.max(a.y, b.y) + (tripMode && i === BAD_STEP_INDEX ? 0.14 : 0.27);
      const c = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(a.x, a.y + 0.04, z),
        new THREE.Vector3(midX, archY, z),
        new THREE.Vector3(b.x, b.y + 0.04, z)
      );
      const segs = 12;
      for (let s = 0; s <= segs; s++) {
        if (i > 0 && s === 0) continue;
        all.push(c.getPoint(s / segs));
      }
    }
    const maxIdx = Math.max(2, Math.floor(all.length * clamp01(progress)));
    const visiblePts = all.slice(0, maxIdx);
    const tubeCurve = new THREE.CatmullRomCurve3(visiblePts);
    const geo = new THREE.TubeGeometry(tubeCurve, Math.max(12, visiblePts.length * 2), 0.032, 10, false);
    const tip = visiblePts[visiblePts.length - 1];
    return { pts: visiblePts, curveGeo: geo, beadPos: tip };
  }, [stepPoints, z, progress, tripMode]);

  if (progress <= 0.02 || pts.length < 2) return null;

  const showImpactRing = tripMode && tripFrameOffset >= 0 && tripFrameOffset < 26;
  const ringScale = showImpactRing ? 0.3 + (tripFrameOffset / 26) * 2.2 : 0;
  const ringOpacity = showImpactRing ? 1 - tripFrameOffset / 26 : 0;

  return (
    <group>
      <mesh geometry={curveGeo}>
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} roughness={0.25} />
      </mesh>
      {/* Titik langkah aktif */}
      <mesh position={beadPos}>
        <sphereGeometry args={[0.095, 16, 16]} />
        <meshStandardMaterial color="#FFFFFF" emissive={color} emissiveIntensity={0.95} roughness={0.2} />
      </mesh>
      {/* Efek cincin benturan merah saat kesandung */}
      {showImpactRing && (
        <mesh position={[beadPos.x, beadPos.y, z + 0.04]} scale={[ringScale, ringScale, 1]}>
          <ringGeometry args={[0.16, 0.26, 28]} />
          <meshBasicMaterial color={V56_COLORS.dangerBright} transparent opacity={ringOpacity} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
};

/* ---------------- Model Utama Tangga 3D Berkelanjutan ---------------- */
export const BlondelStairHero3D: React.FC<{ frame: number }> = ({ frame }) => {
  const concreteTex = getConcreteTexture();
  const oakTex = getOakWoodTexture();
  const wallTex = getPlasterWallTexture();

  // Morph kontinu: 0 = tangga curam berbahaya (49.9°), 1 = tangga ideal Blondel (32.4°)
  const morphT = easeCubic(frame, V56_CUES.S2_MORPH_START, V56_CUES.S2_MORPH_END, 0, 1);

  // Tinggi benjolan +1 cm di tengah tangga (hilang mulus saat transformasi Scene 2)
  const bumpT = 1 - easeCubic(frame, V56_CUES.S2_MORPH_START, V56_CUES.S2_MORPH_START + 72, 0, 1);

  const riser = lerp(STEEP_RISER, IDEAL_RISER, morphT);
  const tread = lerp(STEEP_TREAD, IDEAL_TREAD, morphT);
  const angleRad = Math.atan2(riser, tread);

  // Pusatkan tangga secara horizontal
  const stairRun = NUM_STEPS * tread;
  const totalRise = NUM_STEPS * riser;
  const startX = -stairRun * 0.5;
  const frontZ = STAIR_WIDTH_Z * 0.5 + 0.09; // Offset bersih di depan sisi beton (bebas Z-fighting)

  // Hitung koordinat badan solid tangga (ExtrudeGeometry profil samping)
  const { carriageGeo, stepData, nosingPts } = useMemo(() => {
    const shape = new THREE.Shape();
    const backThickness = 0.26;

    // Mulai dari kiri bawah (landing dasar)
    shape.moveTo(startX - LANDING_DEPTH, STEP_BASE_Y);
    const data: Array<{
      i: number;
      x0: number;
      x1: number;
      yBottom: number;
      yTop: number;
      extra: number;
    }> = [];
    const noses: Array<{ x: number; y: number }> = [];

    for (let i = 0; i < NUM_STEPS; i++) {
      const x0 = startX + i * tread;
      const x1 = x0 + tread;
      const extra = i === BAD_STEP_INDEX ? BUMP_HEIGHT * bumpT : 0;
      const yTop = STEP_BASE_Y + (i + 1) * riser + extra;
      const yBottom = STEP_BASE_Y + i * riser;
      shape.lineTo(x0, yTop);
      shape.lineTo(x1, yTop);
      data.push({ i, x0, x1, yBottom, yTop, extra });
      noses.push({ x: x0, y: yTop });
    }

    // Landing atas
    const topX = startX + stairRun + LANDING_DEPTH;
    const topY = STEP_BASE_Y + totalRise;
    shape.lineTo(topX, topY);
    shape.lineTo(topX, topY - backThickness);
    shape.lineTo(startX + stairRun, topY - backThickness);
    // Garis bawah pelat tangga miring rapi ke lantai
    shape.lineTo(startX + tread * 0.45, STEP_BASE_Y);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: STAIR_WIDTH_Z,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    geo.translate(0, 0, -STAIR_WIDTH_Z * 0.5);
    return { carriageGeo: geo, stepData: data, nosingPts: noses };
  }, [startX, tread, riser, stairRun, totalRise, bumpT]);

  // Warna sudut protractor: merah (curam) -> hijau (ideal)
  const angleColor = lerpHex(V56_COLORS.dangerBright, V56_COLORS.okBright, morphT);
  const arcPulse =
    frame >= V56_CUES.S1_STEEP_FOCUS && frame < V56_SCENES.S2_IDEAL.start
      ? 1 + Math.sin(frame * 0.25) * 0.14
      : 1;

  // Warna sorotan anak tangga +1 cm (berdenyut merah saat Scene 1)
  const showBadHighlight = bumpT > 0.08;
  const badPulse = 0.5 + 0.5 * Math.sin(frame * 0.28);

  // Lintasan langkah kaki Scene 1 (membentur ujung anak tangga ke-4)
  const isFirstRun = frame >= V56_CUES.S1_STRIDE_START && frame < V56_CUES.S1_BOOM_BADGE + 38;
  const isSecondRun = frame >= V56_CUES.S1_BUMP_FOCUS + 8 && frame < V56_CUES.S1_STEEP_FOCUS + 18;
  const isIdealWalk = frame >= V56_CUES.S2_ANGLE_BADGE + 24 && frame < V56_SCENES.S3_BLONDEL.start;

  const s1Trip1Progress = easeOutCubic(frame, V56_CUES.S1_STRIDE_START, V56_CUES.S1_FIRST_TRIP, 0, 1);
  const s1Trip2Progress = easeOutCubic(frame, V56_CUES.S1_BUMP_FOCUS + 8, V56_CUES.S1_SECOND_TRIP, 0, 1);
  const s2WalkProgress = easeCubic(frame, V56_CUES.S2_ANGLE_BADGE + 24, V56_SCENES.S3_BLONDEL.start - 20, 0, 1);

  const tripStepPoints = useMemo(() => {
    const pts: Array<{ x: number; y: number }> = [{ x: startX - 0.22, y: STEP_BASE_Y }];
    for (let i = 0; i < BAD_STEP_INDEX; i++) {
      const s = stepData[i];
      pts.push({ x: (s.x0 + s.x1) * 0.5, y: s.yTop });
    }
    // Membentur tepat di bibir depan anak tangga bermasalah!
    const bad = stepData[BAD_STEP_INDEX];
    pts.push({ x: bad.x0 - 0.04, y: bad.yTop - 0.07 });
    return pts;
  }, [startX, stepData]);

  const smoothStepPoints = useMemo(() => {
    const pts: Array<{ x: number; y: number }> = [{ x: startX - 0.24, y: STEP_BASE_Y }];
    for (let i = 0; i < NUM_STEPS; i++) {
      const s = stepData[i];
      pts.push({ x: (s.x0 + s.x1) * 0.5, y: s.yTop });
    }
    pts.push({ x: startX + stairRun + 0.24, y: STEP_BASE_Y + totalRise });
    return pts;
  }, [startX, stairRun, totalRise, stepData]);

  // Panah beban lutut di Scene 1 (akhir)
  const kneeArrowOpacity = easeCubic(frame, V56_CUES.S1_KNEE_LOAD - 6, V56_CUES.S1_KNEE_LOAD + 14, 0, 1) *
    (1 - easeCubic(frame, V56_SCENES.S2_IDEAL.start - 10, V56_SCENES.S2_IDEAL.start + 6, 0, 1));

  // Garis dimensi teknis 3D (Scene 2 & 3)
  const showRiserDim = easeCubic(frame, V56_CUES.S2_RISER_DIM, V56_CUES.S2_RISER_DIM + 16, 0, 1) *
    (1 - easeCubic(frame, V56_SCENES.S4_CLOSING.start - 8, V56_SCENES.S4_CLOSING.start + 6, 0, 1));
  const showTreadDim = easeCubic(frame, V56_CUES.S2_TREAD_DIM, V56_CUES.S2_TREAD_DIM + 16, 0, 1) *
    (1 - easeCubic(frame, V56_SCENES.S4_CLOSING.start - 8, V56_SCENES.S4_CLOSING.start + 6, 0, 1));

  // Garis Nosing Hijau Lurus Blondel (Scene 3)
  const nosingProgress = easeCubic(frame, V56_CUES.S3_NOSING_DRAW, V56_CUES.S3_NOSING_DRAW + 44, 0, 1);
  const showNosing = frame >= V56_CUES.S3_NOSING_DRAW && frame < V56_SCENES.S4_CLOSING.start + 12;
  const nosingFade = 1 - easeCubic(frame, V56_SCENES.S4_CLOSING.start - 6, V56_SCENES.S4_CLOSING.start + 12, 0, 1);

  const sweepT = easeCubic(frame, V56_CUES.S3_UNIFORM_SWEEP, V56_CUES.S3_UNIFORM_SWEEP + 65, 0, 1);

  // Sorotan 2×Tinggi + Lebar saat rumus Blondel disebut
  const formulaHighlight =
    easeCubic(frame, V56_CUES.S3_FORMULA_HIGHLIGHT, V56_CUES.S3_FORMULA_HIGHLIGHT + 16, 0, 1) *
    (1 - easeCubic(frame, V56_SCENES.S4_CLOSING.start - 8, V56_SCENES.S4_CLOSING.start + 6, 0, 1));

  // Scene 4: Pijakan kayu ek & railing kaca-baja elegan muncul mulus
  const woodReveal = easeCubic(frame, V56_CUES.S4_WOOD_REVEAL, V56_CUES.S4_WOOD_REVEAL + 36, 0, 1);

  // Protractor muncul selama Scene 1 & Scene 2, memudar halus saat Scene 3 selesai
  const protractorOpacity = 1 - easeCubic(frame, V56_SCENES.S4_CLOSING.start - 8, V56_SCENES.S4_CLOSING.start + 10, 0, 1);

  // Referensi langkah ke-4 (indeks 3) & ke-5 (indeks 4) untuk garis dimensi
  const dimStepA = stepData[2];
  const dimStepB = stepData[3];

  // Titik awal & akhir garis nosing lurus
  const nStart = nosingPts[0];
  const nEnd = nosingPts[nosingPts.length - 1];
  const nCurX = lerp(nStart.x - 0.14, nEnd.x + 0.14, nosingProgress);
  const nCurY = lerp(nStart.y - riser * (0.14 / tread), nEnd.y + riser * (0.14 / tread), nosingProgress);

  return (
    <group>
      <StudioFloor />
      <StairPlinth totalSpanX={stairRun + LANDING_DEPTH * 2} />

      {/* Dinding aksen studio belakang lembut (jauh di belakang tangga) */}
      <mesh position={[0, 3.2, -3.2]} receiveShadow>
        <boxGeometry args={[9.5, 6.4, 0.25]} />
        <meshStandardMaterial map={wallTex} roughness={0.96} metalness={0.01} />
      </mesh>
      {/* Plint dinding belakang */}
      <mesh position={[0, 0.14, -3.04]} receiveShadow>
        <boxGeometry args={[9.5, 0.2, 0.08]} />
        <meshStandardMaterial color={V56_COLORS.plinth} roughness={0.85} />
      </mesh>

      {/* Kolom penyangga beton elegan di bawah landing atas */}
      <mesh
        position={[
          startX + stairRun + LANDING_DEPTH * 0.5,
          STEP_BASE_Y + (totalRise - 0.26) * 0.5,
          0,
        ]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[LANDING_DEPTH * 0.72, Math.max(0.2, totalRise - 0.26), STAIR_WIDTH_Z * 0.86]} />
        <meshStandardMaterial color={V56_COLORS.concreteSide} map={concreteTex} roughness={0.78} metalness={0.04} />
      </mesh>

      {/* Badan Utama Tangga Beton Minimalis */}
      <mesh geometry={carriageGeo} castShadow receiveShadow>
        <meshStandardMaterial map={concreteTex} color={V56_COLORS.concreteLight} roughness={0.72} metalness={0.05} />
      </mesh>

      {/* Sorotan Merah pada Anak Tangga ke-4 yang Lebih Tinggi +1 cm */}
      {showBadHighlight && (
        <group>
          <mesh
            position={[
              (stepData[BAD_STEP_INDEX].x0 + stepData[BAD_STEP_INDEX].x1) * 0.5,
              stepData[BAD_STEP_INDEX].yTop - BUMP_HEIGHT * bumpT * 0.5 + 0.008,
              0,
            ]}
          >
            <boxGeometry
              args={[
                tread + 0.04,
                Math.max(0.05, BUMP_HEIGHT * bumpT + 0.02),
                STAIR_WIDTH_Z + 0.06,
              ]}
            />
            <meshStandardMaterial
              color={V56_COLORS.dangerBright}
              emissive={V56_COLORS.danger}
              emissiveIntensity={0.45 + badPulse * 0.45}
              transparent
              opacity={0.92 * bumpT}
              roughness={0.3}
            />
          </mesh>
          {/* Penanda segitiga merah di bibir anak tangga bermasalah */}
          <mesh
            position={[stepData[BAD_STEP_INDEX].x0 - 0.14, stepData[BAD_STEP_INDEX].yTop - 0.03, frontZ + 0.06]}
            rotation={[0, 0, -Math.PI / 2]}
          >
            <coneGeometry args={[0.1, 0.2, 3]} />
            <meshStandardMaterial
              color={V56_COLORS.dangerBright}
              emissive={V56_COLORS.dangerBright}
              emissiveIntensity={0.8}
              transparent
              opacity={bumpT}
            />
          </mesh>
        </group>
      )}

      {/* Scene 4: Pijakan Kayu Ek Modern di Atas Setiap Anak Tangga + Railing Kaca-Baja */}
      {woodReveal > 0.02 && (
        <group>
          {stepData.map((s) => (
            <mesh
              key={`wood-${s.i}`}
              position={[(s.x0 + s.x1) * 0.5 + 0.005, s.yTop + 0.044 * woodReveal, 0]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[tread + 0.055, Math.max(0.008, 0.052 * woodReveal), STAIR_WIDTH_Z + 0.08]} />
              <meshStandardMaterial
                map={oakTex}
                color={V56_COLORS.woodOakLight}
                roughness={0.48}
                metalness={0.05}
                transparent={woodReveal < 0.99}
                opacity={woodReveal}
              />
            </mesh>
          ))}
          {/* Kayu landing atas */}
          <mesh
            position={[
              startX + stairRun + LANDING_DEPTH * 0.5,
              STEP_BASE_Y + totalRise + 0.044 * woodReveal,
              0,
            ]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[LANDING_DEPTH + 0.05, Math.max(0.008, 0.052 * woodReveal), STAIR_WIDTH_Z + 0.08]} />
            <meshStandardMaterial
              map={oakTex}
              color={V56_COLORS.woodOakLight}
              roughness={0.48}
              metalness={0.05}
              transparent={woodReveal < 0.99}
              opacity={woodReveal}
            />
          </mesh>

          {/* Railing minimalis belakang & depan (baja hitam tipis tumbuh rapi dari permukaan anak tangga) */}
          {[-STAIR_WIDTH_Z * 0.45, STAIR_WIDTH_Z * 0.45].map((rz, idx) => {
            const postH = Math.max(0.04, 0.88 * woodReveal);
            const p0: [number, number, number] = [startX + 0.14, STEP_BASE_Y + riser + postH, rz];
            const p1: [number, number, number] = [startX + stairRun - tread + 0.14, STEP_BASE_Y + totalRise + postH, rz];
            const postIndices = [0, 3, 6];
            return (
              <group key={`rail-${idx}`}>
                {postIndices.map((pi) => {
                  const sp = stepData[pi];
                  return (
                    <mesh
                      key={`post-${pi}`}
                      position={[sp.x0 + 0.14, sp.yTop + 0.04 + postH * 0.5, rz]}
                      castShadow
                    >
                      <boxGeometry args={[0.045, postH, 0.045]} />
                      <meshStandardMaterial
                        color={V56_COLORS.steelDark}
                        roughness={0.35}
                        metalness={0.78}
                        transparent={woodReveal < 0.99}
                        opacity={woodReveal}
                      />
                    </mesh>
                  );
                })}
                {/* Handrail atas */}
                <LineSegment3D
                  from={[p0[0] - 0.06, p0[1] + 0.04, rz]}
                  to={[p1[0] + 0.45, p1[1] + 0.04, rz]}
                  radius={0.036}
                  color={V56_COLORS.steelDark}
                  emissiveIntensity={0.05}
                  opacity={woodReveal}
                />
                {/* Pengaman tengah tipis */}
                <LineSegment3D
                  from={[p0[0] - 0.06, p0[1] - postH * 0.42, rz]}
                  to={[p1[0] + 0.45, p1[1] - postH * 0.42, rz]}
                  radius={0.015}
                  color={V56_COLORS.steelMid}
                  emissiveIntensity={0.02}
                  opacity={woodReveal * 0.78}
                />
              </group>
            );
          })}
        </group>
      )}

      {/* Busur Sudut Protractor 3D (merah >45° → hijau 32.4°) */}
      {protractorOpacity > 0.02 && (
        <group>
          <AngleProtractorArc
            originX={startX}
            originY={STEP_BASE_Y}
            z={frontZ}
            angleRad={angleRad}
            color={angleColor}
            radius={1.06}
            pulse={arcPulse}
          />
        </group>
      )}

      {/* Lintasan Langkah Kaki Scene 1 (membentur ujung anak tangga) */}
      {isFirstRun && (
        <FootstepArcPath
          stepPoints={tripStepPoints}
          z={frontZ * 0.65}
          progress={s1Trip1Progress}
          color={V56_COLORS.amber}
          tripMode
          tripFrameOffset={frame - V56_CUES.S1_FIRST_TRIP}
        />
      )}
      {isSecondRun && (
        <FootstepArcPath
          stepPoints={tripStepPoints}
          z={frontZ * 0.65}
          progress={s1Trip2Progress}
          color={V56_COLORS.dangerBright}
          tripMode
          tripFrameOffset={frame - V56_CUES.S1_SECOND_TRIP}
        />
      )}

      {/* Lintasan Langkah Kaki Scene 2 (halus & seragam di atas tangga ideal) */}
      {isIdealWalk && (
        <FootstepArcPath
          stepPoints={smoothStepPoints}
          z={frontZ * 0.6}
          progress={s2WalkProgress}
          color={V56_COLORS.okBright}
          tripMode={false}
          tripFrameOffset={-1}
        />
      )}

      {/* Panah Beban Lutut Melonjak (akhir Scene 1) */}
      {kneeArrowOpacity > 0.02 && (
        <group>
          {[1, 3, 5].map((idx) => {
            const s = stepData[idx];
            const bob = Math.sin(frame * 0.32 + idx) * 0.09;
            return (
              <ForceArrow3D
                key={`knee-${idx}`}
                position={[(s.x0 + s.x1) * 0.5, s.yTop + 0.14 + bob, frontZ * 0.5]}
                length={0.76}
                color={V56_COLORS.dangerBright}
                opacity={kneeArrowOpacity}
              />
            );
          })}
        </group>
      )}

      {/* Garis Dimensi Teknis 3D: Tinggi Tanjakan (17–18 cm) — Biru */}
      {showRiserDim > 0.02 && (
        <group>
          <LineSegment3D
            from={[dimStepB.x0 - 0.12, dimStepB.yBottom, frontZ + 0.05]}
            to={[dimStepB.x0 - 0.12, dimStepB.yTop, frontZ + 0.05]}
            radius={0.032}
            color={V56_COLORS.info}
            emissiveIntensity={0.6}
            opacity={showRiserDim}
          />
          {/* Tick atas & bawah */}
          <LineSegment3D
            from={[dimStepB.x0 - 0.24, dimStepB.yBottom, frontZ + 0.05]}
            to={[dimStepB.x0 + 0.02, dimStepB.yBottom, frontZ + 0.05]}
            radius={0.022}
            color={V56_COLORS.info}
            emissiveIntensity={0.45}
            opacity={showRiserDim}
          />
          <LineSegment3D
            from={[dimStepB.x0 - 0.24, dimStepB.yTop, frontZ + 0.05]}
            to={[dimStepB.x0 + 0.02, dimStepB.yTop, frontZ + 0.05]}
            radius={0.022}
            color={V56_COLORS.info}
            emissiveIntensity={0.45}
            opacity={showRiserDim}
          />
          {/* Saat rumus Blondel disebut, sorot tinggi tanjakan ke-2 (2 × T) */}
          {formulaHighlight > 0.02 && (
            <>
              <LineSegment3D
                from={[dimStepA.x0 - 0.12, dimStepA.yBottom, frontZ + 0.05]}
                to={[dimStepA.x0 - 0.12, dimStepA.yTop, frontZ + 0.05]}
                radius={0.034}
                color={V56_COLORS.info}
                emissiveIntensity={0.7}
                opacity={formulaHighlight}
              />
              <LineSegment3D
                from={[dimStepA.x0 - 0.24, dimStepA.yBottom, frontZ + 0.05]}
                to={[dimStepA.x0 + 0.02, dimStepA.yBottom, frontZ + 0.05]}
                radius={0.02}
                color={V56_COLORS.info}
                emissiveIntensity={0.5}
                opacity={formulaHighlight}
              />
            </>
          )}
        </group>
      )}

      {/* Garis Dimensi Teknis 3D: Lebar Pijakan (28–30 cm) — Kuning/Amber */}
      {showTreadDim > 0.02 && (
        <group>
          <LineSegment3D
            from={[dimStepB.x0, dimStepB.yTop + 0.14, frontZ + 0.05]}
            to={[dimStepB.x1, dimStepB.yTop + 0.14, frontZ + 0.05]}
            radius={0.032}
            color={V56_COLORS.amber}
            emissiveIntensity={0.6}
            opacity={showTreadDim}
          />
          {/* Tick kiri & kanan */}
          <LineSegment3D
            from={[dimStepB.x0, dimStepB.yTop + 0.02, frontZ + 0.05]}
            to={[dimStepB.x0, dimStepB.yTop + 0.24, frontZ + 0.05]}
            radius={0.022}
            color={V56_COLORS.amber}
            emissiveIntensity={0.45}
            opacity={showTreadDim}
          />
          <LineSegment3D
            from={[dimStepB.x1, dimStepB.yTop + 0.02, frontZ + 0.05]}
            to={[dimStepB.x1, dimStepB.yTop + 0.24, frontZ + 0.05]}
            radius={0.022}
            color={V56_COLORS.amber}
            emissiveIntensity={0.45}
            opacity={showTreadDim}
          />
        </group>
      )}

      {/* Scene 3: Garis Acuan Kemiringan Hijau Lurus (Nosing Line) menyentuh ujung SEMUA anak tangga */}
      {showNosing && nosingFade > 0.02 && (
        <group>
          <LineSegment3D
            from={[nStart.x - 0.14, nStart.y - riser * (0.14 / tread), frontZ + 0.12]}
            to={[nCurX, nCurY, frontZ + 0.12]}
            radius={0.038}
            color={V56_COLORS.okBright}
            emissiveIntensity={0.72}
            opacity={nosingFade}
          />
          {nosingPts.map((pt, idx) => {
            const appearT = clamp01((nosingProgress * NUM_STEPS - idx * 0.85) * 1.4);
            if (appearT <= 0.02) return null;
            const sweepHighlight =
              frame >= V56_CUES.S3_UNIFORM_SWEEP
                ? Math.max(0, 1 - Math.abs(sweepT * (NUM_STEPS - 1) - idx) * 1.4)
                : 0;
            const r = 0.075 + sweepHighlight * 0.048;
            return (
              <mesh key={`nose-${idx}`} position={[pt.x, pt.y, frontZ + 0.12]} scale={appearT}>
                <sphereGeometry args={[r, 14, 14]} />
                <meshStandardMaterial
                  color={sweepHighlight > 0.25 ? V56_COLORS.yellow : V56_COLORS.okBright}
                  emissive={sweepHighlight > 0.25 ? V56_COLORS.yellow : V56_COLORS.okBright}
                  emissiveIntensity={0.6 + sweepHighlight * 0.55}
                  transparent={nosingFade < 0.99}
                  opacity={nosingFade}
                />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};
