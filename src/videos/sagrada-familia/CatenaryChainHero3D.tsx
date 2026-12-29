import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getBurlapTexture,
  getOakWoodTexture,
  getSandstoneTexture,
  V72_COLORS,
} from './textures';
import { catenaryDrop, CATENARY_A, CATENARY_SPAN_HALF } from './constants';

type Vec3 = [number, number, number];

export const HERO_CENTER_Y = 8.1;
export const HERO_ARCH_H = 4.2; // Total tinggi lengkungan katenaria (half = 2.1)
const HALF_H = HERO_ARCH_H / 2;

/**
 * Evaluasi posisi Y lokal sebuah kurva katenaria yang menggantung:
 * - endpoints (|x| = spanHalf) di localY = +HALF_H
 * - lowest vertex (x = 0) di localY = +HALF_H - sagFactor * HERO_ARCH_H
 */
function buildCatenaryPoints(
  spanHalf: number,
  zOffset: number,
  sagFactor: number,
  segments = 32,
  a = CATENARY_A
): THREE.Vector3[] {
  const maxDrop = catenaryDrop(spanHalf, a);
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const x = -spanHalf + t * spanHalf * 2;
    const normDrop = 1 - catenaryDrop(x, a) / Math.max(0.001, maxDrop); // 1 di tengah, 0 di tepi
    const y = HALF_H - normDrop * HERO_ARCH_H * sagFactor;
    pts.push(new THREE.Vector3(x, y, zOffset));
  }
  return pts;
}

/** Panah vektor gaya 3D mengikuti posisi & arah tangen (X, Y). */
const CurvedForceArrow: React.FC<{
  pos: Vec3;
  dir: Vec3;
  color: string;
  opacity: number;
  scale?: number;
}> = ({ pos, dir, color, opacity, scale = 1 }) => {
  const quat = useMemo(() => {
    const v = new THREE.Vector3(...dir).normalize();
    return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v);
  }, [dir[0], dir[1], dir[2]]);

  if (opacity <= 0.02) return null;
  return (
    <group position={pos} quaternion={quat} scale={scale}>
      <mesh position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.56, 8]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.68}
          transparent
          opacity={opacity}
          roughness={0.28}
        />
      </mesh>
      <mesh position={[0, 0.66, 0]}>
        <coneGeometry args={[0.20, 0.38, 8]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.78}
          transparent
          opacity={opacity}
          roughness={0.28}
        />
      </mesh>
    </group>
  );
};

/** Helper: segmen silinder presisi menghubungkan 2 titik 3D. */
const LinkSegment: React.FC<{
  a: Vec3;
  b: Vec3;
  radius: number;
  material: THREE.Material;
  radialSegments?: number;
}> = ({ a, b, radius, material, radialSegments = 10 }) => {
  const { mid, len, quat } = useMemo(() => {
    const va = new THREE.Vector3(...a);
    const vb = new THREE.Vector3(...b);
    const d = new THREE.Vector3().subVectors(vb, va);
    return {
      mid: new THREE.Vector3().addVectors(va, vb).multiplyScalar(0.5),
      len: d.length(),
      quat: new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        d.clone().normalize()
      ),
    };
  }, [a[0], a[1], a[2], b[0], b[1], b[2]]);

  return (
    <mesh position={mid} quaternion={quat} castShadow receiveShadow material={material}>
      <cylinderGeometry args={[radius, radius, len, radialSegments]} />
    </mesh>
  );
};

/**
 * Hero Physics Model: Rantai Terbalik Antoni Gaudí -> Cermin 180° -> Transformasi Kolom Batu Cutaway.
 * - ZERO Reflector: pantulan cermin memakai geometri duplikat terbalik scale.y = -1 di balik kaca tipis!
 * - True Front-Open Cutaway: kolom hero kiri depan terbelah terbuka menampakkan jalur vektor beban hijau-emas di tengah inti!
 */
export const CatenaryChainHero3D: React.FC<{
  visible: boolean;
  frame: number;
  boardDropMix: number;      // Papan gantungan kayu & rantai muncul turun
  sandbagMix: number;        // Kantong pasir mini menempel & menarik kurva ke bawah
  sagMix: number;            // 0.32 (kaku awal) -> 1.0 (katenaria penuh karena beban kantong pasir)
  tensionArrowMix: number;   // Panah biru GAYA TARIK MURNI
  mirrorMix: number;         // Cermin kaca tipis + bayangan duplikat scale.y = -1
  flipMix: number;           // 0 (menggantung) -> 1 (berbalik 180° tegak)
  compArrowMix: number;      // Panah emas-hijau GAYA TEKAN MURNI
  morphMix: number;          // Transformasi garis katenaria emas -> kolom batu pasir miring!
  cutawayMix: number;        // True front-open cutaway pada kolom hero
  buttressFadeMix: number;   // Penopang luar merah-transparan muncul lalu memudar ("TANPA PENOPANG LUAR")
}> = ({
  visible,
  frame,
  boardDropMix,
  sandbagMix,
  sagMix,
  tensionArrowMix,
  mirrorMix,
  flipMix,
  compArrowMix,
  morphMix,
  cutawayMix,
  buttressFadeMix,
}) => {
  const oakTex = useMemo(() => getOakWoodTexture(2, 1, true), []);
  const burlapTex = useMemo(() => getBurlapTexture(), []);
  const stoneTex = useMemo(() => getSandstoneTexture(1, 3), []);

  const chainMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: V72_COLORS.ironChain,
        roughness: 0.38,
        metalness: 0.82,
      }),
    []
  );

  const brassMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: V72_COLORS.brassPivot,
        roughness: 0.32,
        metalness: 0.80,
      }),
    []
  );

  const stoneMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: stoneTex,
        color: '#E8CFA8',
        roughness: 0.72,
        metalness: 0.06,
      }),
    [stoneTex]
  );

  const stoneDarkMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: stoneTex,
        color: '#B89164',
        roughness: 0.78,
        metalness: 0.08,
      }),
    [stoneTex]
  );

  const burlapMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: burlapTex,
        color: '#C7A370',
        roughness: 0.92,
      }),
    [burlapTex]
  );

  const twineMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: V72_COLORS.twine,
        roughness: 0.9,
      }),
    []
  );

  const cutCoreDarkMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#3D2E20',
        roughness: 0.85,
      }),
    []
  );

  const cutEdgeHighlightMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#FEF3C7',
        emissive: '#F59E0B',
        emissiveIntensity: 0.25,
      }),
    []
  );

  const coreLoadLineMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: V72_COLORS.compressionGreen,
        emissive: V72_COLORS.compressionGreen,
        emissiveIntensity: 0.85,
      }),
    []
  );

  const cutCoverMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: stoneTex,
        color: '#E8CFA8',
        transparent: true,
        opacity: 1,
        roughness: 0.72,
      }),
    [stoneTex]
  );
  cutCoverMat.opacity = Math.max(0, 1 - cutawayMix);

  const ghostButtressMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: V72_COLORS.dangerRed,
        transparent: true,
        opacity: 0.4,
        wireframe: true,
      }),
    []
  );
  ghostButtressMat.opacity = buttressFadeMix * 0.42;

  const ghostButtressBoxMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: V72_COLORS.dangerRed,
        transparent: true,
        opacity: 0.25,
        wireframe: true,
      }),
    []
  );
  ghostButtressBoxMat.opacity = buttressFadeMix * 0.25;

  // Warna kurva yang berubah dari besi -> biru tarik -> emas tekan -> batu pasir
  const archGlowColor = useMemo(() => new THREE.Color(), []);
  archGlowColor
    .set('#4A5058')
    .lerp(new THREE.Color(V72_COLORS.tensionBlue), tensionArrowMix * (1 - flipMix) * 0.65)
    .lerp(new THREE.Color(V72_COLORS.compressionGold), Math.max(compArrowMix, flipMix * 0.6) * 0.88)
    .lerp(new THREE.Color('#E8CFA8'), morphMix * 0.55);

  // Ketebalan rantai membesar saat transformasi ke struktur lengkung batu
  const sag = 0.28 + sagMix * 0.72;
  const mainRadius = 0.065 + morphMix * 0.24;
  const subRadius = 0.042 + morphMix * 0.14;

  // Geometri kurva katenaria (front hero, back twin, + diagonal groin arches)
  const arches = useMemo(() => {
    const configs = [
      { span: CATENARY_SPAN_HALF, z: 0.0, main: true, a: CATENARY_A },
      { span: CATENARY_SPAN_HALF, z: -1.8, main: false, a: CATENARY_A },
      { span: CATENARY_SPAN_HALF, z: 1.8, main: false, a: CATENARY_A },
      { span: CATENARY_SPAN_HALF * 0.74, z: -0.9, main: false, a: CATENARY_A * 0.92 },
      { span: CATENARY_SPAN_HALF * 0.74, z: 0.9, main: false, a: CATENARY_A * 0.92 },
    ];
    return configs.map((cfg) => {
      const pts = buildCatenaryPoints(cfg.span, cfg.z, sag, 28, cfg.a);
      const curve = new THREE.CatmullRomCurve3(pts);
      return {
        ...cfg,
        pts,
        geo: new THREE.TubeGeometry(curve, 36, cfg.main ? mainRadius : subRadius, 8, false),
      };
    });
  }, [sag, mainRadius, subRadius]);

  // Titik simpul kantong pasir mini di sepanjang rantai utama & sekunder
  const sandbagNodes = useMemo(() => {
    const nodes: { x: number; y: number; z: number; size: number }[] = [];
    for (const arch of arches) {
      const step = arch.main ? 3 : 5;
      for (let i = 3; i < arch.pts.length - 3; i += step) {
        const p = arch.pts[i];
        const weightFactor = 0.75 + (1 - Math.abs(p.x) / CATENARY_SPAN_HALF) * 0.45;
        nodes.push({ x: p.x, y: p.y, z: p.z, size: (arch.main ? 1.0 : 0.78) * weightFactor });
      }
    }
    return nodes;
  }, [arches]);

  // Titik mata rantai logam tipis sepanjang arch utama (detail mekanis presisi!)
  const chainBeads = useMemo(() => {
    if (morphMix > 0.45) return [];
    const pts = arches[0].pts;
    return pts.filter((_, i) => i % 2 === 0);
  }, [arches, morphMix]);

  // Posisi panah gaya sepanjang kurva utama (x kiri & kanan)
  const arrowSamples = useMemo(() => {
    const pts = arches[0].pts;
    const idxs = [5, 10, 14, 18, 23];
    return idxs.map((idx) => {
      const p = pts[idx];
      const pPrev = pts[Math.max(0, idx - 1)];
      const pNext = pts[Math.min(pts.length - 1, idx + 1)];
      const tx = pNext.x - pPrev.x;
      const ty = pNext.y - pPrev.y;
      // Saat tarik (hanging): arah keluar ke arah titik gantung di tepi
      const outwardDir: Vec3 = p.x < 0 ? [-tx, -ty, 0] : [tx, ty, 0];
      // Saat tekan (flipped): arah mengalir turun ke kaki fondasi
      const downToBaseDir: Vec3 = p.x < 0 ? [tx, ty, 0] : [-tx, -ty, 0];
      return { p, outwardDir, downToBaseDir };
    });
  }, [arches]);

  if (!visible) return null;

  // Sudut rotasi 180° halus (sekitar sumbu Z!)
  const flipAngle = flipMix * Math.PI;
  const boardFadeOut = Math.max(0, 1 - flipMix * 1.45);
  const sandbagOpacity = Math.max(0, sandbagMix * (1 - morphMix * 1.4));
  const flowPulse = (frame * 0.14) % 1;

  // Cermin bawah berada di y = 5.15 (tepat di bawah vertex terbawah model rantai!)
  const mirrorY = 5.15;

  // Kolom kaki pendukung batu yang tumbuh naik dari lantai y=0 bertemu kaki lengkungan katenaria saat morphMix > 0!
  const footWorldY = HERO_CENTER_Y - HALF_H; // 6.0

  return (
    <group>
      {/* ---------------- PAPAN RANGKA KAYU GANTUNGAN DI PLAFON (Scene 2) ---------------- */}
      {boardFadeOut > 0.02 && (
        <group position={[0, 10.35 + (1 - boardDropMix) * 2.2, 0]}>
          {/* Batang penggantung besi ke balok plafon (y = 14.2) */}
          {[-3.8, 0, 3.8].map((rx) => (
            <React.Fragment key={`hanger-${rx}`}>
              <mesh position={[rx, 2.0, -1.6]}>
                <cylinderGeometry args={[0.07, 0.07, 4.2, 8]} />
                <meshStandardMaterial color={V72_COLORS.ironChain} roughness={0.4} metalness={0.8} transparent opacity={boardFadeOut} />
              </mesh>
              <mesh position={[rx, 2.0, 1.6]}>
                <cylinderGeometry args={[0.07, 0.07, 4.2, 8]} />
                <meshStandardMaterial color={V72_COLORS.ironChain} roughness={0.4} metalness={0.8} transparent opacity={boardFadeOut} />
              </mesh>
            </React.Fragment>
          ))}
          {/* Rangka kayu papan gantungan oval/rektangular */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[9.8, 0.34, 4.4]} />
            <meshStandardMaterial
              map={oakTex}
              color="#7A5334"
              roughness={0.62}
              transparent
              opacity={boardFadeOut}
            />
          </mesh>
          {/* Bingkai kuningan dekoratif tepi papan */}
          <mesh position={[0, -0.18, 2.18]}>
            <boxGeometry args={[9.9, 0.08, 0.12]} />
            <meshStandardMaterial color={V72_COLORS.brassPivot} roughness={0.34} metalness={0.78} transparent opacity={boardFadeOut} />
          </mesh>
          <mesh position={[0, -0.18, -2.18]}>
            <boxGeometry args={[9.9, 0.08, 0.12]} />
            <meshStandardMaterial color={V72_COLORS.brassPivot} roughness={0.34} metalness={0.78} transparent opacity={boardFadeOut} />
          </mesh>
        </group>
      )}

      {/* ---------------- ENGSEL POROS KUNINGAN SAAT ROTASI 180° ---------------- */}
      {mirrorMix > 0.05 && morphMix < 0.7 && (
        <group position={[0, HERO_CENTER_Y, 0]}>
          {[-4.35, 4.35].map((px) => (
            <mesh key={`pivot-${px}`} position={[px, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.24, 0.24, 4.3, 12]} />
              <meshStandardMaterial
                color={V72_COLORS.brassPivot}
                roughness={0.28}
                metalness={0.85}
                transparent
                opacity={mirrorMix * (1 - morphMix)}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* ---------------- MODEL RANTAI HERO (BEROTASI 180° SAAT FLIP!) ---------------- */}
      <group position={[0, HERO_CENTER_Y, 0]} rotation={[0, 0, flipAngle]}>
        {/* Jaring Kurva Katenaria */}
        {arches.map((arch, idx) => (
          <mesh key={`arch-${idx}`} geometry={arch.geo} castShadow receiveShadow>
            <meshStandardMaterial
              color={archGlowColor}
              emissive={flipMix > 0.45 ? V72_COLORS.compressionGold : V72_COLORS.tensionBlue}
              emissiveIntensity={
                (tensionArrowMix * (1 - flipMix) * 0.35 + compArrowMix * 0.42) *
                (1 - morphMix * 0.65)
              }
              roughness={morphMix > 0.4 ? 0.68 : 0.34}
              metalness={morphMix > 0.4 ? 0.12 : 0.74}
              transparent={boardDropMix < 0.99}
              opacity={boardDropMix}
            />
          </mesh>
        ))}

        {/* Detail Mata Rantai Logam Presisi (pada kurva utama) */}
        {chainBeads.map((pt, idx) => (
          <mesh
            key={`link-${idx}`}
            position={[pt.x, pt.y, pt.z]}
            rotation={[0, (idx % 2) * (Math.PI / 2), 0]}
            material={idx % 4 === 0 ? brassMat : chainMat}
          >
            <torusGeometry args={[0.105, 0.026, 6, 12]} />
          </mesh>
        ))}

        {/* Simpul Tali Vertikal & Kantong Pasir Mini (Burlap) */}
        {sandbagOpacity > 0.02 &&
          sandbagNodes.map((node, idx) => {
            const dropLag = Math.min(1, Math.max(0, sandbagMix * 1.4 - (idx % 6) * 0.08));
            const twineLen = 0.42 + (idx % 3) * 0.14;
            const swing = Math.sin(frame * 0.09 + idx * 0.7) * 0.04 * (1 - flipMix);
            return (
              <group
                key={`bag-${idx}`}
                position={[node.x, node.y + (1 - dropLag) * 0.85, node.z]}
                rotation={[0, 0, -flipAngle + swing]}
              >
                {/* Tali gantung tipis */}
                <mesh position={[0, -twineLen / 2, 0]} material={twineMat}>
                  <cylinderGeometry args={[0.014, 0.014, twineLen, 5]} />
                </mesh>
                {/* Kantong pasir kain goni bulat-lebar */}
                <mesh
                  position={[0, -twineLen - 0.15 * node.size, 0]}
                  scale={[0.88, 1.12, 0.88]}
                  material={burlapMat}
                  castShadow
                >
                  <sphereGeometry args={[0.16 * node.size, 8, 6]} />
                </mesh>
                {/* Ikatan leher kantong pasir */}
                <mesh position={[0, -twineLen - 0.02, 0]} material={twineMat}>
                  <torusGeometry args={[0.065 * node.size, 0.018, 5, 8]} />
                </mesh>
              </group>
            );
          })}

        {/* Panah GAYA TARIK BIRU (Saat menggantung: flipMix < 0.5) */}
        {tensionArrowMix > 0.02 && flipMix < 0.52 && (
          <group>
            {arrowSamples.map((s, idx) => (
              <CurvedForceArrow
                key={`ta-${idx}`}
                pos={[s.p.x, s.p.y - 0.12, 0.55]}
                dir={s.outwardDir}
                color={V72_COLORS.tensionBlue}
                opacity={tensionArrowMix * Math.max(0, 1 - flipMix * 2.1)}
                scale={0.95 + Math.sin((flowPulse + idx * 0.2) * Math.PI * 2) * 0.08}
              />
            ))}
          </group>
        )}

        {/* Panah GAYA TEKAN EMAS-HIJAU (Saat sudah berbalik 180° tegak!) */}
        {compArrowMix > 0.02 && flipMix > 0.48 && morphMix < 0.85 && (
          <group>
            {arrowSamples.map((s, idx) => (
              <CurvedForceArrow
                key={`ca-${idx}`}
                pos={[s.p.x, s.p.y + 0.14, 0.55]}
                dir={s.downToBaseDir}
                color={idx % 2 === 0 ? V72_COLORS.compressionGreen : V72_COLORS.compressionGold}
                opacity={compArrowMix * Math.min(1, (flipMix - 0.45) * 2.2) * (1 - morphMix * 0.9)}
                scale={1.0 + Math.sin((flowPulse + idx * 0.2) * Math.PI * 2) * 0.10}
              />
            ))}
          </group>
        )}
      </group>

      {/* ---------------- CERMIN KACA + REFLEKSI DUPLIKAT TERBALIK (ZERO REFLECTOR!) ---------------- */}
      {mirrorMix > 0.02 && morphMix < 0.55 && (
        <group position={[0, mirrorY, 0]}>
          {/* Bingkai Kuningan Cermin Datar */}
          <mesh position={[0, -0.06, 0]} receiveShadow>
            <boxGeometry args={[10.4, 0.14, 4.9]} />
            <meshStandardMaterial
              color={V72_COLORS.brassPivot}
              roughness={0.34}
              metalness={0.78}
              transparent
              opacity={mirrorMix * (1 - morphMix * 1.8)}
            />
          </mesh>
          {/* Permukaan Kaca Cermin Semi-Transparan Tipis */}
          <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[9.9, 4.4]} />
            <meshStandardMaterial
              color={V72_COLORS.mirrorTint}
              roughness={0.08}
              metalness={0.62}
              transparent
              opacity={mirrorMix * 0.36 * (1 - morphMix * 1.8)}
            />
          </mesh>
          {/* Backing gelap jauh di bawah agar bayangan refleksi terlihat dalam & kontras */}
          <mesh position={[0, -4.65, 0]}>
            <boxGeometry args={[10.2, 0.12, 4.7]} />
            <meshStandardMaterial
              color="#0F172A"
              transparent
              opacity={mirrorMix * 0.65 * (1 - morphMix * 1.8)}
            />
          </mesh>

          {/* DUPLIKAT GEOMETRI TERBALIK (scale.y = -1) SEBAGAI PANTULAN CERMIN MURNI! */}
          <group
            position={[0, -2.52, 0]}
            scale={[1, -0.82, 1]}
            rotation={[0, 0, flipAngle]}
          >
            {arches.map((arch, idx) => (
              <mesh key={`refl-${idx}`} geometry={arch.geo}>
                <meshStandardMaterial
                  color={flipMix > 0.4 ? V72_COLORS.compressionGold : '#93C5FD'}
                  emissive={flipMix > 0.4 ? V72_COLORS.compressionGold : '#38BDF8'}
                  emissiveIntensity={0.42}
                  transparent
                  opacity={mirrorMix * 0.56 * (1 - flipMix * 0.85) * (1 - morphMix * 1.8)}
                />
              </mesh>
            ))}
          </group>
        </group>
      )}

      {/* ---------------- TRANSFORMASI: KOLOM BATU MIRING BERCABANG + CUTAWAY (Scene 4) ---------------- */}
      {morphMix > 0.04 && (
        <group>
          {/* Fondasi Batu Granit Bawah Kiri & Kanan */}
          {([-1, 1] as const).map((side) => {
            const baseX = side * 5.05;
            const kneeX = side * CATENARY_SPAN_HALF;
            const isHeroLeft = side === -1;
            const showCut = isHeroLeft && cutawayMix > 0.04;

            return (
              <group key={`stonecol-${side}`}>
                {/* Plinth Fondasi di Lantai Workshop (y = 0) */}
                <mesh
                  position={[baseX, 0.55 * morphMix, 0]}
                  material={stoneDarkMat}
                  castShadow
                  receiveShadow
                  scale={[morphMix, morphMix, morphMix]}
                >
                  <cylinderGeometry args={[1.1, 1.38, 1.1, 8]} />
                </mesh>

                {/* Batang Kolom Miring Kanan (Solid Utuh) */}
                {!showCut && (
                  <LinkSegment
                    a={[baseX, 0.8, 0]}
                    b={[kneeX, footWorldY + 0.15, 0]}
                    radius={0.78 * morphMix}
                    material={stoneMat}
                    radialSegments={10}
                  />
                )}

                {/* BATANG KOLOM HERO KIRI — TRUE FRONT-OPEN CUTAWAY! */}
                {showCut && (
                  <group>
                    {/* Cangkang Belakang Kolom (gelap agar jalur beban hijau-emas super tajam!) */}
                    <LinkSegment
                      a={[baseX, 0.8, -0.34]}
                      b={[kneeX, footWorldY + 0.15, -0.34]}
                      radius={0.76}
                      material={cutCoreDarkMat}
                      radialSegments={10}
                    />
                    {/* Dinding Tepi Kiri & Kanan Potongan (selisih >= 0.03 bebas Z-fighting!) */}
                    <LinkSegment
                      a={[baseX - 0.56, 0.8, 0.0]}
                      b={[kneeX - 0.56, footWorldY + 0.15, 0.0]}
                      radius={0.22}
                      material={stoneMat}
                      radialSegments={8}
                    />
                    <LinkSegment
                      a={[baseX + 0.56, 0.8, 0.0]}
                      b={[kneeX + 0.56, footWorldY + 0.15, 0.0]}
                      radius={0.22}
                      material={stoneMat}
                      radialSegments={8}
                    />
                    {/* Garis Tepi Potongan Terang Bersih (cut face highlight) */}
                    <LinkSegment
                      a={[baseX - 0.56, 0.8, 0.24]}
                      b={[kneeX - 0.56, footWorldY + 0.15, 0.24]}
                      radius={0.045}
                      material={cutEdgeHighlightMat}
                      radialSegments={6}
                    />
                    <LinkSegment
                      a={[baseX + 0.56, 0.8, 0.24]}
                      b={[kneeX + 0.56, footWorldY + 0.15, 0.24]}
                      radius={0.045}
                      material={cutEdgeHighlightMat}
                      radialSegments={6}
                    />

                    {/* Penutup Depan Meluncur Terbuka saat cutawayMix -> 1 */}
                    {cutawayMix < 0.96 && (
                      <group position={[0, 0, cutawayMix * 1.4]}>
                        <LinkSegment
                          a={[baseX, 0.8, 0.08]}
                          b={[kneeX, footWorldY + 0.15, 0.08]}
                          radius={0.78}
                          material={cutCoverMat}
                          radialSegments={10}
                        />
                      </group>
                    )}

                    {/* GARIS VEKTOR BEBAN HIJAU-EMAS TEPAT DI TENGAH INTI KOLOM MIRING! */}
                    <LinkSegment
                      a={[baseX, 0.95, 0.42]}
                      b={[kneeX, footWorldY + 0.12, 0.42]}
                      radius={0.095}
                      material={coreLoadLineMat}
                      radialSegments={8}
                    />
                    {[0.25, 0.55, 0.85].map((t, i) => {
                      const ax = kneeX + (baseX - kneeX) * t;
                      const ay = footWorldY + (0.95 - footWorldY) * t;
                      return (
                        <CurvedForceArrow
                          key={`core-arr-${i}`}
                          pos={[ax, ay, 0.58]}
                          dir={[baseX - kneeX, 0.95 - footWorldY, 0]}
                          color={i % 2 === 0 ? V72_COLORS.compressionGreen : '#FDE047'}
                          opacity={cutawayMix}
                          scale={0.95 + Math.sin((flowPulse + i * 0.33) * Math.PI * 2) * 0.10}
                        />
                      );
                    })}
                  </group>
                )}

                {/* Simpul cabang atas tempat lengkung katenaria bertemu kolom */}
                <mesh
                  position={[kneeX, footWorldY + 0.15, 0]}
                  material={stoneDarkMat}
                  scale={[morphMix, morphMix, morphMix]}
                >
                  <dodecahedronGeometry args={[0.88, 0]} />
                </mesh>

                {/* Cabang Kolom Luar Tipis ke Plafon */}
                <LinkSegment
                  a={[kneeX, footWorldY + 0.15, 0]}
                  b={[kneeX + side * 0.9, 11.4, -0.8]}
                  radius={0.32 * morphMix}
                  material={stoneMat}
                  radialSegments={8}
                />
                <LinkSegment
                  a={[kneeX, footWorldY + 0.15, 0]}
                  b={[kneeX + side * 0.9, 11.4, 0.8]}
                  radius={0.32 * morphMix}
                  material={stoneMat}
                  radialSegments={8}
                />

                {/* GHOST FLYING BUTTRESSES (Muncul Merah Lalu Hilang: "TANPA PENOPANG LUAR!") */}
                {buttressFadeMix > 0.02 && (
                  <group>
                    <LinkSegment
                      a={[baseX + side * 3.1, 0.4, 0]}
                      b={[baseX + side * 0.85, 5.2, 0]}
                      radius={0.32}
                      material={ghostButtressMat}
                      radialSegments={6}
                    />
                    <mesh position={[baseX + side * 3.1, 2.2, 0]} material={ghostButtressBoxMat}>
                      <boxGeometry args={[0.85, 4.4, 0.95]} />
                    </mesh>
                  </group>
                )}
              </group>
            );
          })}
        </group>
      )}
    </group>
  );
};
