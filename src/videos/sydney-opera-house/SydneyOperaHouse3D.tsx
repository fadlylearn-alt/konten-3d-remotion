import React, { useMemo } from 'react';
import * as THREE from 'three';
import { HARBOUR_DIMS } from './SydneyEnvironment3D';
import { getOperaTileTexture, getPrecastRibTexture, V67_COLORS } from './textures';

/**
 * Membangun geometri cangkang layar sferis khas Sydney Opera House (TRUE spherical patch).
 * Seluruh cangkang memakai radius kelengkungan bola seragam sehingga membentuk segitiga sferis
 * dengan ketebalan padat (muka luar + muka dalam + bibir sisi tertutup rapat).
 */
function buildSphericalSailGeometry(
  sphereR: number,
  maxAlpha: number,
  maxBeta: number,
  thickness: number,
  segU = 14,
  segV = 14
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const getPoint = (uNorm: number, vNorm: number, rOffset: number): [number, number, number] => {
    const alpha = vNorm * maxAlpha;
    // Kontur segitiga layar cembung khas Sydney Opera House (lebar di bawah, meruncing tajam ke puncak)
    const taper = Math.pow(Math.max(0.002, 1 - vNorm), 0.72);
    const beta = uNorm * maxBeta * taper;
    const r = sphereR + rOffset;
    const x = r * Math.sin(beta) * Math.cos(alpha);
    const y = r * Math.sin(alpha);
    const z = r * Math.cos(beta) * Math.cos(alpha) - sphereR * Math.cos(maxBeta * 0.5);
    return [x, y, z];
  };

  const cols = segU + 1;
  const rows = segV + 1;
  const halfT = thickness * 0.5;

  // Vertex muka luar (0 .. rows*cols - 1)
  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    for (let iu = 0; iu <= segU; iu++) {
      const u = (iu / segU) * 2 - 1;
      const [x, y, z] = getPoint(u, v, halfT);
      positions.push(x, y, z);
      uvs.push(iu / segU, v);
    }
  }

  // Vertex muka dalam (rows*cols .. 2*rows*cols - 1)
  const inOffset = rows * cols;
  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    for (let iu = 0; iu <= segU; iu++) {
      const u = (iu / segU) * 2 - 1;
      const [x, y, z] = getPoint(u, v, -halfT);
      positions.push(x, y, z);
      uvs.push(iu / segU, v);
    }
  }

  const idx = (iv: number, iu: number) => iv * cols + iu;

  // Muka luar & dalam
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = idx(iv, iu);
      const b = idx(iv, iu + 1);
      const c = idx(iv + 1, iu);
      const d = idx(iv + 1, iu + 1);
      // Luar
      indices.push(a, b, d, a, d, c);
      // Dalam (winding dibalik)
      const ai = inOffset + a;
      const bi = inOffset + b;
      const ci = inOffset + c;
      const di = inOffset + d;
      indices.push(ai, di, bi, ai, ci, di);
    }
  }

  // Tutup bibir tepi kiri, kanan, bawah, atas agar cangkang 100% padat & bebas lubang
  for (let iv = 0; iv < segV; iv++) {
    // Tepi kiri (iu = 0)
    const l0 = idx(iv, 0);
    const l1 = idx(iv + 1, 0);
    indices.push(l0, l1, inOffset + l1, l0, inOffset + l1, inOffset + l0);
    // Tepi kanan (iu = segU)
    const r0 = idx(iv, segU);
    const r1 = idx(iv + 1, segU);
    indices.push(r0, inOffset + r1, r1, r0, inOffset + r0, inOffset + r1);
  }
  for (let iu = 0; iu < segU; iu++) {
    // Tepi bawah (iv = 0)
    const b0 = idx(0, iu);
    const b1 = idx(0, iu + 1);
    indices.push(b0, inOffset + b1, b1, b0, inOffset + b0, inOffset + b1);
    // Tepi atas (iv = segV)
    const t0 = idx(segV, iu);
    const t1 = idx(segV, iu + 1);
    indices.push(t0, t1, inOffset + t1, t0, inOffset + t1, inOffset + t0);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Garis rusuk tipis pada permukaan luar layar supaya lekukan ubin ikonik sangat terbaca. */
function buildShellRibbonCurves(
  sphereR: number,
  maxAlpha: number,
  maxBeta: number,
  thickness: number
): THREE.BufferGeometry[] {
  const geos: THREE.BufferGeometry[] = [];
  for (const u of [-0.62, -0.31, 0, 0.31, 0.62]) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 12; i++) {
      const v = i / 12;
      const alpha = v * maxAlpha;
      const taper = Math.pow(Math.max(0.002, 1 - v), 0.72);
      const beta = u * maxBeta * taper;
      const r = sphereR + thickness * 0.5 + 0.04;
      pts.push(
        new THREE.Vector3(
          r * Math.sin(beta) * Math.cos(alpha),
          r * Math.sin(alpha),
          r * Math.cos(beta) * Math.cos(alpha) - sphereR * Math.cos(maxBeta * 0.5)
        )
      );
    }
    geos.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.045, 4, false));
  }
  return geos;
}

interface SailPlacement {
  id: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  rotX: number;
  scale: [number, number, number];
  hasGlass?: boolean;
}

const OPERA_SAILS: SailPlacement[] = [
  // Gugusan Barat — Concert Hall (4 layar utama berjejer + 2 layar belakang berlawanan)
  { id: 'ch-1', x: -4.4, y: 0.0, z: 5.2, rotY: 0.0, rotX: 0.24, scale: [1.14, 1.18, 1.0], hasGlass: true },
  { id: 'ch-2', x: -4.4, y: 0.0, z: 1.8, rotY: 0.0, rotX: 0.22, scale: [1.06, 1.08, 0.96] },
  { id: 'ch-3', x: -4.4, y: 0.0, z: -1.6, rotY: 0.0, rotX: 0.20, scale: [0.96, 0.96, 0.92] },
  { id: 'ch-4', x: -4.4, y: 0.0, z: -4.8, rotY: 0.0, rotX: 0.18, scale: [0.84, 0.80, 0.85] },
  { id: 'ch-b1', x: -4.4, y: 0.0, z: -7.0, rotY: Math.PI, rotX: 0.22, scale: [0.88, 0.86, 0.86], hasGlass: true },
  { id: 'ch-b2', x: -4.4, y: 0.0, z: -4.6, rotY: Math.PI, rotX: 0.18, scale: [0.76, 0.72, 0.78] },

  // Gugusan Timur — Joan Sutherland Theatre (sedikit lebih ramping)
  { id: 'op-1', x: 4.5, y: 0.0, z: 4.6, rotY: -0.05, rotX: 0.24, scale: [1.0, 1.02, 0.94], hasGlass: true },
  { id: 'op-2', x: 4.5, y: 0.0, z: 1.5, rotY: -0.05, rotX: 0.21, scale: [0.92, 0.92, 0.90] },
  { id: 'op-3', x: 4.5, y: 0.0, z: -1.6, rotY: -0.05, rotX: 0.19, scale: [0.82, 0.80, 0.84] },
  { id: 'op-4', x: 4.5, y: 0.0, z: -4.4, rotY: -0.05, rotX: 0.17, scale: [0.72, 0.68, 0.76] },
  { id: 'op-b1', x: 4.5, y: 0.0, z: -6.4, rotY: Math.PI - 0.05, rotX: 0.21, scale: [0.76, 0.74, 0.78], hasGlass: true },

  // Paviliun Bennelong Restaurant di sudut depan kiri podium
  { id: 'bn-1', x: -7.5, y: 0.0, z: 8.6, rotY: 0.22, rotX: 0.22, scale: [0.54, 0.50, 0.54], hasGlass: true },
  { id: 'bn-2', x: -7.8, y: 0.0, z: 6.4, rotY: 0.22, rotX: 0.18, scale: [0.44, 0.40, 0.46] },
];

/**
 * Komponen utama Hero 3D Episode 67:
 * 1) Sydney Opera House lengkap (Concert Hall + Theatre + Bennelong) di atas Bennelong Point
 * 2) Garis kurva merah kacau & cetakan satu pakai (Scene 1)
 * 3) Bola raksasa semi-transparan R=75m dengan garis lintang-bujur, panah radius, & irisan kulit jeruk meluncur (Scene 2)
 * 4) True Front-Open Cutaway: 7 rusuk kipas beton pracetak (42 segmen) + 5 kabel baja prategang emas + pendar hijau kunci (Scene 3)
 */
export const SydneyOperaHouse3D: React.FC<{
  frame: number;
  warpMix: number;
  moldsMix: number;
  sphereMix: number;
  gridMix: number;
  sliceT: number;
  radiusMix: number;
  assembleT: number;
  mainHouseOpacity: number;
  cutawayMix: number;
  ribsRiseT: number;
  cablesT: number;
  lockT: number;
  goldMix: number;
}> = ({
  frame,
  warpMix,
  moldsMix,
  sphereMix,
  gridMix,
  sliceT,
  radiusMix,
  assembleT,
  mainHouseOpacity,
  cutawayMix,
  ribsRiseT,
  cablesT,
  lockT,
  goldMix,
}) => {
  const tileTex = getOperaTileTexture();
  const precastTex = getPrecastRibTexture();

  // Satu geometri dasar dari bola seragam (R = 8.4) yang dipakai ulang untuk seluruh cangkang!
  const SPHERE_R = 8.4;
  const sailGeo = useMemo(() => buildSphericalSailGeometry(SPHERE_R, 0.94, 0.49, 0.42, 14, 14), []);
  const sailRibs = useMemo(() => buildShellRibbonCurves(SPHERE_R, 0.94, 0.49, 0.42), []);

  // Garis kurva merah kacau (Scene 1: kelengkungan beda-beda)
  const warpedCurves = useMemo(() => {
    const defs: [number, number, number][][] = [
      [[-8.2, 3.2, 6.2], [-6.0, 9.8, 7.6], [-2.0, 12.6, 5.2], [2.4, 9.2, 6.8], [7.2, 11.4, 4.4]],
      [[-6.8, 4.8, 2.5], [-3.2, 11.8, 3.8], [0.8, 8.1, 2.0], [4.6, 12.2, 3.2], [8.0, 5.4, 2.2]],
      [[-7.8, 6.6, -1.5], [-4.1, 13.4, 0.2], [0.2, 10.6, -2.0], [4.0, 13.1, -0.5], [7.6, 7.4, -1.8]],
      [[-5.6, 2.8, 8.8], [-2.8, 7.8, 9.6], [1.6, 11.2, 8.2], [5.8, 7.2, 7.8], [8.4, 3.6, 6.2]],
    ];
    return defs.map((pts) => {
      const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
      return new THREE.TubeGeometry(curve, 26, 0.14, 6, false);
    });
  }, []);

  // 6 irisan kulit jeruk / segitiga sferis pada permukaan bola R=8.4 (Scene 2)
  const sliceData = useMemo(
    () => [
      { id: 0, phi: -0.62, tilt: 0.22, target: [-4.4, HARBOUR_DIMS.PODIUM_TOP_Y, 5.2] as [number, number, number], targetScale: 1.08, delay: 0.0 },
      { id: 1, phi: -0.26, tilt: 0.30, target: [-4.4, HARBOUR_DIMS.PODIUM_TOP_Y, 1.8] as [number, number, number], targetScale: 1.02, delay: 0.12 },
      { id: 2, phi: 0.12, tilt: 0.26, target: [-4.4, HARBOUR_DIMS.PODIUM_TOP_Y, -1.6] as [number, number, number], targetScale: 0.92, delay: 0.22 },
      { id: 3, phi: 0.50, tilt: 0.24, target: [4.5, HARBOUR_DIMS.PODIUM_TOP_Y, 4.6] as [number, number, number], targetScale: 0.96, delay: 0.32 },
      { id: 4, phi: 0.86, tilt: 0.20, target: [4.5, HARBOUR_DIMS.PODIUM_TOP_Y, 1.5] as [number, number, number], targetScale: 0.88, delay: 0.42 },
      { id: 5, phi: -0.96, tilt: 0.18, target: [4.5, HARBOUR_DIMS.PODIUM_TOP_Y, -1.6] as [number, number, number], targetScale: 0.80, delay: 0.52 },
    ],
    []
  );

  // Scene 3: Geometri 7 rusuk kipas beton pracetak (6 segmen per rusuk = 42 segmen tajam!)
  const cutawayRibs = useMemo(() => {
    const numRibs = 7;
    const segsPerRib = 6;
    const ribs: {
      ribIdx: number;
      segIdx: number;
      x: number;
      y: number;
      z: number;
      rotX: number;
      rotY: number;
      rotZ: number;
      w: number;
      h: number;
      d: number;
      order: number;
    }[] = [];

    for (let r = 0; r < numRibs; r++) {
      const uNorm = (r / (numRibs - 1)) * 2 - 1; // -1..1 across fan width
      for (let s = 0; s < segsPerRib; s++) {
        const vNorm = (s + 0.5) / segsPerRib; // 0..1 bottom to peak
        const alpha = vNorm * 0.96;
        const taper = Math.pow(Math.max(0.06, 1 - vNorm), 0.72);
        const beta = uNorm * 0.52 * taper;
        const rad = 10.6;
        const x = rad * Math.sin(beta) * Math.cos(alpha);
        const y = rad * Math.sin(alpha) + 0.65;
        const z = rad * Math.cos(beta) * Math.cos(alpha) - rad * 0.90;

        // Arah tangen busur agar segmen beton berjejer rapi mengikuti lengkungan kipas
        const vNext = Math.min(1, vNorm + 0.04);
        const a2 = vNext * 0.96;
        const t2 = Math.pow(Math.max(0.06, 1 - vNext), 0.72);
        const b2 = uNorm * 0.52 * t2;
        const dx = rad * Math.sin(b2) * Math.cos(a2) - x;
        const dy = rad * Math.sin(a2) + 0.65 - y;
        const dz = rad * Math.cos(b2) * Math.cos(a2) - rad * 0.90 - z;

        const pitch = Math.atan2(dz, dy);
        const roll = -Math.atan2(dx, dy);

        ribs.push({
          ribIdx: r,
          segIdx: s,
          x,
          y,
          z,
          rotX: pitch * 0.7,
          rotY: beta * 0.65,
          rotZ: roll * 0.8,
          w: 0.56 * (1 - vNorm * 0.34),
          h: 1.56,
          d: 0.68,
          order: (s * numRibs + r) / (numRibs * segsPerRib),
        });
      }
    }
    return ribs;
  }, []);

  // Scene 3: 5 jalur melengkung kabel baja prategang emas menembus seluruh rusuk beton!
  const cableGeos = useMemo(() => {
    const levels = [0.16, 0.34, 0.52, 0.70, 0.86];
    return levels.map((vNorm) => {
      const pts: THREE.Vector3[] = [];
      const rad = 10.6;
      const alpha = vNorm * 0.96;
      const taper = Math.pow(Math.max(0.08, 1 - vNorm), 0.72);
      for (let i = 0; i <= 16; i++) {
        const uNorm = (i / 16) * 2 - 1;
        const beta = uNorm * 0.56 * taper;
        const x = rad * Math.sin(beta) * Math.cos(alpha);
        const y = rad * Math.sin(alpha) + 0.65;
        const z = rad * Math.cos(beta) * Math.cos(alpha) - rad * 0.90 + 0.08;
        pts.push(new THREE.Vector3(x, y, z));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      return {
        geo: new THREE.TubeGeometry(curve, 20, 0.095, 6, false),
        leftEnd: pts[0],
        rightEnd: pts[pts.length - 1],
      };
    });
  }, []);

  const shellTint = useMemo(() => {
    const c = new THREE.Color(V67_COLORS.shellWhite);
    c.lerp(new THREE.Color('#FFE8CC'), goldMix * 0.42);
    return c.getStyle();
  }, [goldMix]);

  const sphereCenterY = 14.8;
  const sphereVisible = sphereMix > 0.01;
  const showMainHouse = mainHouseOpacity > 0.02;

  return (
    <group>
      {/* ==================== 1. SYDNEY OPERA HOUSE UTAMA ==================== */}
      {showMainHouse && (
        <group position={[0, HARBOUR_DIMS.PODIUM_TOP_Y, 0]}>
          {OPERA_SAILS.map((s) => (
            <group
              key={s.id}
              position={[s.x, s.y, s.z]}
              rotation={[s.rotX, s.rotY, 0]}
              scale={s.scale}
            >
              {/* Cangkang layar sferis putih berkilau */}
              <mesh geometry={sailGeo} castShadow receiveShadow>
                <meshStandardMaterial
                  map={tileTex}
                  color={shellTint}
                  roughness={0.32}
                  metalness={0.08}
                  transparent={mainHouseOpacity < 0.99}
                  opacity={mainHouseOpacity}
                />
              </mesh>
              {/* Alur rusuk keramik halus */}
              {sailRibs.map((rg, ri) => (
                <mesh key={ri} geometry={rg}>
                  <meshStandardMaterial
                    color={V67_COLORS.shellCream}
                    roughness={0.45}
                    transparent={mainHouseOpacity < 0.99}
                    opacity={mainHouseOpacity * 0.85}
                  />
                </mesh>
              ))}
              {/* Dinding kaca perunggu/amber khas mulut layar Opera House */}
              {s.hasGlass && (
                <mesh position={[0, 2.35, 1.32]} rotation={[-0.28, 0, 0]}>
                  <coneGeometry args={[2.55, 4.7, 3]} />
                  <meshStandardMaterial
                    color={goldMix > 0.25 ? '#92400E' : V67_COLORS.glassBronze}
                    emissive={V67_COLORS.glassWarmGlow}
                    emissiveIntensity={0.08 + goldMix * 0.72}
                    roughness={0.22}
                    metalness={0.48}
                    transparent={mainHouseOpacity < 0.99}
                    opacity={mainHouseOpacity * 0.92}
                  />
                </mesh>
              )}
            </group>
          ))}
        </group>
      )}

      {/* ==================== 2. SCENE 1: GARIS KURVA MERAH KACAU & CETAKAN SATU PAKAI ==================== */}
      {warpMix > 0.01 && (
        <group>
          {warpedCurves.map((geo, i) => (
            <mesh key={i} geometry={geo}>
              <meshStandardMaterial
                color="#FCA5A5"
                emissive={V67_COLORS.warpRed}
                emissiveIntensity={1.2 + Math.sin(frame * 0.3 + i) * 0.35}
                transparent
                opacity={warpMix * 0.92}
              />
            </mesh>
          ))}
        </group>
      )}

      {moldsMix > 0.01 && (
        <group position={[0, HARBOUR_DIMS.PODIUM_TOP_Y + 0.1, 0]}>
          {[
            { x: -9.8, z: 3.4, w: 2.3, h: 3.8, d: 1.8, col: '#EF4444' },
            { x: -9.8, z: -0.8, w: 2.0, h: 3.1, d: 2.4, col: '#F97316' },
            { x: 9.8, z: 2.6, w: 2.6, h: 3.4, d: 1.6, col: '#EF4444' },
            { x: 9.8, z: -1.6, w: 1.8, h: 2.8, d: 2.2, col: '#F59E0B' },
          ].map((m, i) => {
            const floatY = Math.sin(frame * 0.12 + i * 1.4) * 0.18;
            return (
              <group key={i} position={[m.x, m.h * 0.5 + 0.4 + floatY, m.z]} rotation={[0, i * 0.35, 0]}>
                <mesh>
                  <boxGeometry args={[m.w, m.h, m.d]} />
                  <meshStandardMaterial
                    color={m.col}
                    emissive={m.col}
                    emissiveIntensity={0.35}
                    transparent
                    opacity={moldsMix * 0.46}
                    wireframe
                  />
                </mesh>
                <mesh position={[0, -m.h * 0.25, 0]}>
                  <boxGeometry args={[m.w * 0.85, 0.22, m.d * 0.85]} />
                  <meshStandardMaterial
                    color="#475569"
                    transparent
                    opacity={moldsMix * 0.82}
                  />
                </mesh>
              </group>
            );
          })}
        </group>
      )}

      {/* ==================== 3. SCENE 2: BOLA RAKSASA R=75M & IRISAN KULIT JERUK ==================== */}
      {sphereVisible && (
        <group>
          {/* Bola raksasa semi-transparan mengambang di atas Sydney Harbour */}
          <group position={[0, sphereCenterY, 0]} rotation={[0.12, frame * 0.008, 0]}>
            <mesh>
              <sphereGeometry args={[SPHERE_R, 28, 20]} />
              <meshStandardMaterial
                color="#7DD3FC"
                emissive={V67_COLORS.sphereDeep}
                emissiveIntensity={0.35}
                transparent
                opacity={sphereMix * 0.24}
                roughness={0.18}
                metalness={0.12}
                depthWrite={false}
              />
            </mesh>

            {/* Garis lintang-bujur bercahaya (meridian kulit jeruk!) */}
            {gridMix > 0.01 && (
              <group>
                {/* 6 cincin bujur vertikal */}
                {[0, 1, 2, 3, 4, 5].map((idx) => (
                  <mesh key={`lon-${idx}`} rotation={[0, (idx * Math.PI) / 6, 0]}>
                    <torusGeometry args={[SPHERE_R + 0.05, 0.075, 6, 48]} />
                    <meshStandardMaterial
                      color={idx % 2 === 0 ? '#FDE68A' : '#7DD3FC'}
                      emissive={idx % 2 === 0 ? V67_COLORS.orangePeel : V67_COLORS.sphereCyan}
                      emissiveIntensity={1.1}
                      transparent
                      opacity={gridMix * sphereMix * 0.92}
                    />
                  </mesh>
                ))}
                {/* 3 cincin lintang horizontal */}
                {[-0.42, 0, 0.42].map((lat, idx) => {
                  const yPos = SPHERE_R * Math.sin(lat);
                  const rad = SPHERE_R * Math.cos(lat) + 0.05;
                  return (
                    <mesh key={`lat-${idx}`} position={[0, yPos, 0]} rotation={[Math.PI / 2, 0, 0]}>
                      <torusGeometry args={[rad, 0.065, 6, 48]} />
                      <meshStandardMaterial
                        color="#BAE6FD"
                        emissive={V67_COLORS.sphereCyan}
                        emissiveIntensity={0.95}
                        transparent
                        opacity={gridMix * sphereMix * 0.85}
                      />
                    </mesh>
                  );
                })}
              </group>
            )}
          </group>

          {/* Panah Jari-Jari Glowing R = 75 Meter */}
          {radiusMix > 0.01 && (
            <group position={[0, sphereCenterY, 0.6]}>
              {/* Titik pusat bola */}
              <mesh>
                <sphereGeometry args={[0.42, 12, 10]} />
                <meshStandardMaterial
                  color="#FEF08A"
                  emissive="#F59E0B"
                  emissiveIntensity={1.6}
                  transparent
                  opacity={radiusMix * sphereMix}
                />
              </mesh>
              {/* Batang radius sepanjang SPHERE_R ke kanan */}
              <mesh position={[(SPHERE_R * 0.5) * radiusMix, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
                <cylinderGeometry args={[0.16, 0.16, SPHERE_R * radiusMix, 8]} />
                <meshStandardMaterial
                  color="#FEF08A"
                  emissive="#FACC15"
                  emissiveIntensity={1.5}
                  transparent
                  opacity={radiusMix * sphereMix}
                />
              </mesh>
              {/* Mata panah ujung radius */}
              <mesh position={[SPHERE_R * radiusMix, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
                <coneGeometry args={[0.52, 1.15, 8]} />
                <meshStandardMaterial
                  color="#FDE047"
                  emissive="#F59E0B"
                  emissiveIntensity={1.7}
                  transparent
                  opacity={radiusMix * sphereMix}
                />
              </mesh>
            </group>
          )}

          {/* 6 Irisan Segitiga Sferis ("Kulit Jeruk") teriris keluar lalu meluncur duduk presisi! */}
          {sliceData.map((sl) => {
            const localSlice = Math.max(0, Math.min(1, (sliceT - sl.delay * 0.45) / (1 - sl.delay * 0.45)));
            const localAsm = Math.max(0, Math.min(1, (assembleT - sl.delay * 0.35) / (1 - sl.delay * 0.35)));
            if (localSlice <= 0.01 && localAsm <= 0.01) return null;

            const burst = localSlice * 3.4 * (1 - localAsm);
            const sx = Math.sin(sl.phi) * (2.6 + burst);
            const sy = sphereCenterY - 1.2 + Math.sin(sl.tilt) * (1.8 + burst * 0.6);
            const sz = Math.cos(sl.phi) * (2.2 + burst * 0.8);

            const px = sx + (sl.target[0] - sx) * localAsm;
            const py = sy + (sl.target[1] - sy) * localAsm;
            const pz = sz + (sl.target[2] - sz) * localAsm;
            const sc = 0.72 + (sl.targetScale - 0.72) * localAsm;

            const pieceColor = new THREE.Color(V67_COLORS.orangePeel)
              .lerp(new THREE.Color(V67_COLORS.shellWhite), localAsm)
              .getStyle();
            const pieceEmissive = new THREE.Color('#EA580C')
              .lerp(new THREE.Color('#38BDF8'), localAsm * 0.5)
              .getStyle();

            return (
              <group
                key={sl.id}
                position={[px, py, pz]}
                rotation={[0.22 * localAsm + sl.tilt * (1 - localAsm), sl.phi * (1 - localAsm), 0]}
                scale={[sc, sc, sc]}
              >
                <mesh geometry={sailGeo} castShadow>
                  <meshStandardMaterial
                    color={pieceColor}
                    emissive={pieceEmissive}
                    emissiveIntensity={0.85 * (1 - localAsm * 0.92)}
                    roughness={0.34}
                    metalness={0.1}
                    transparent
                    opacity={Math.min(1, localSlice * 1.4) * (1 - Math.max(0, mainHouseOpacity - 0.15) * 0.6)}
                  />
                </mesh>
              </group>
            );
          })}
        </group>
      )}

      {/* ==================== 4. SCENE 3: TRUE FRONT-OPEN CUTAWAY — RUSUK PRACETAK & KABEL PRATEGANG ==================== */}
      {cutawayMix > 0.01 && (
        <group position={[0, HARBOUR_DIMS.PODIUM_TOP_Y + 0.15, 4.2]}>
          {/* Alas cetakan ulang beton biru (reusable steel mold frame di bawah rusuk) */}
          <group position={[0, 0.25, 0.4]}>
            <mesh>
              <boxGeometry args={[9.4, 0.46, 3.6]} />
              <meshStandardMaterial
                color="#334155"
                roughness={0.62}
                metalness={0.35}
                transparent
                opacity={cutawayMix}
              />
            </mesh>
            <mesh position={[0, 0.26, 0]}>
              <boxGeometry args={[8.8, 0.08, 3.0]} />
              <meshStandardMaterial
                color="#38BDF8"
                emissive="#0284C7"
                emissiveIntensity={0.75 * (1 - lockT * 0.65)}
                transparent
                opacity={cutawayMix * 0.85}
              />
            </mesh>
          </group>

          {/* Cangkang belakang transparan lembut sebagai pemandu bentuk (sisi DEPAN +Z 100% TERBUKA!) */}
          <mesh
            geometry={sailGeo}
            position={[0, 0, -2.2]}
            rotation={[0.14, 0, 0]}
            scale={[1.18, 1.24, 0.55]}
          >
            <meshStandardMaterial
              color={V67_COLORS.shellCream}
              transparent
              opacity={cutawayMix * 0.22}
              roughness={0.4}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>

          {/* 7 Rusuk Kipas x 6 Segmen Beton Pracetak (42 blok jelas terlihat!) */}
          {cutawayRibs.map((rib, i) => {
            const localRise = Math.max(0, Math.min(1, (ribsRiseT - rib.order * 0.62) / 0.38));
            if (localRise <= 0.005) return null;

            // Sebelum ditarik kabel: ada celah pemasangan yang jelas di sekeliling busur. Setelah lockT: tertarik rapat!
            const spread = 1.0 + 0.14 * (1 - lockT);
            const archCenterY = 4.6;
            const dropY = (1 - localRise) * -4.2;
            const yPos = archCenterY + (rib.y - archCenterY) * spread + dropY;
            const xPos = rib.x * spread;

            const ribCol = new THREE.Color(V67_COLORS.precastGrey)
              .lerp(new THREE.Color('#D1FAE5'), lockT * 0.48)
              .getStyle();
            const emCol = lockT > 0.05 ? V67_COLORS.lockGreen : '#000000';

            return (
              <mesh
                key={i}
                position={[xPos, yPos, rib.z]}
                rotation={[rib.rotX, rib.rotY, rib.rotZ]}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[rib.w, rib.h, rib.d]} />
                <meshStandardMaterial
                  map={precastTex}
                  color={ribCol}
                  emissive={emCol}
                  emissiveIntensity={lockT * (0.48 + Math.sin(frame * 0.28 + rib.ribIdx) * 0.14)}
                  roughness={0.56}
                  metalness={0.08}
                  transparent
                  opacity={cutawayMix * Math.min(1, localRise * 1.4)}
                />
              </mesh>
            );
          })}

          {/* 5 Kabel Baja Prategang Emas Berkilau Melesat Menembus Rusuk Beton! */}
          {cablesT > 0.01 &&
            cableGeos.map((cb, idx) => {
              const revealScale = Math.max(0.02, Math.min(1, (cablesT - idx * 0.11) / 0.45));
              if (revealScale <= 0.02) return null;
              const cableColor = new THREE.Color(V67_COLORS.cableGold)
                .lerp(new THREE.Color('#6EE7B7'), lockT * 0.55)
                .getStyle();
              const cableGlow = new THREE.Color(V67_COLORS.cableAmber)
                .lerp(new THREE.Color(V67_COLORS.lockGreen), lockT * 0.72)
                .getStyle();

              return (
                <group key={idx} scale={[revealScale, 1, 1]}>
                  <mesh geometry={cb.geo}>
                    <meshStandardMaterial
                      color={cableColor}
                      emissive={cableGlow}
                      emissiveIntensity={1.35 + lockT * 0.45}
                      roughness={0.2}
                      metalness={0.7}
                      transparent
                      opacity={cutawayMix * Math.min(1, cablesT * 2)}
                    />
                  </mesh>
                  {/* Angkur pengunci kabel di kedua ujung rusuk */}
                  {[cb.leftEnd, cb.rightEnd].map((endPt, ei) => (
                    <mesh key={ei} position={[endPt.x, endPt.y, endPt.z]}>
                      <sphereGeometry args={[0.21, 10, 8]} />
                      <meshStandardMaterial
                        color={cableColor}
                        emissive={cableGlow}
                        emissiveIntensity={1.6}
                        transparent
                        opacity={cutawayMix}
                      />
                    </mesh>
                  ))}
                </group>
              );
            })}
        </group>
      )}
    </group>
  );
};
