import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  getFlorentineMarbleTexture,
  getHerringboneBrickTexture,
  getTerracottaTileTexture,
  V63_COLORS,
} from './textures';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const DUOMO_BASE_Y = 0;
export const DRUM_BOTTOM_Y = 4.5;
export const DRUM_TOP_Y = 7.4;
export const DOME_HEIGHT = 6.5;
export const DOME_TOP_Y = DRUM_TOP_Y + DOME_HEIGHT; // 13.9

export const R_INNER_IN = 2.95;
export const R_INNER_OUT = 3.42;
export const R_OUTER_IN = 4.08;
export const R_OUTER_OUT = 4.46;

/** Profil lengkung pointed octagonal (quinto acuto) khas Kubah Brunelleschi. */
function domeRadiusAt(u: number, rBase: number, rTopScale = 0.22): number {
  const rTop = rBase * rTopScale;
  return lerp(rBase, rTop, Math.pow(Math.max(0, Math.min(1, u)), 1.38));
}

/** Titik pada poligon oktagonal murni (8 sisi sejajar rusuk marmer Duomo). */
function octagonalPoint(theta: number, r: number): [number, number] {
  const n = 8;
  const sector = (Math.PI * 2) / n;
  // Geser sudut agar rusuk berada rapi simetris terhadap sumbu +Z
  const local = ((theta % sector) + sector) % sector - sector / 2;
  const apothem = r * Math.cos(Math.PI / n);
  const edgeR = apothem / Math.max(0.001, Math.cos(local));
  return [Math.cos(theta) * edgeR, Math.sin(theta) * edgeR];
}

/** Bangun geometry shell oktagonal ganda (inner / outer) berlubang depan (true front-open cutaway). */
function buildShellSolidGeometry(
  rInBase: number,
  rOutBase: number,
  openHalfRad: number,
  heightProgress: number,
  radialSegs = 24,
  heightSegs = 12,
  doubleSidedOnly = false
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const clampedH = Math.max(0.02, Math.min(1, heightProgress));
  const startTheta = Math.PI / 2 + openHalfRad;
  const endTheta = Math.PI / 2 + Math.PI * 2 - openHalfRad;
  const span = Math.max(0.15, endTheta - startTheta);

  const pushSurface = (isOuter: boolean) => {
    const baseIdx = positions.length / 3;
    const cols = radialSegs + 1;
    for (let h = 0; h <= heightSegs; h++) {
      const u = (h / heightSegs) * clampedH;
      const y = DRUM_TOP_Y + u * DOME_HEIGHT;
      const r = domeRadiusAt(u, isOuter ? rOutBase : rInBase);
      for (let s = 0; s <= radialSegs; s++) {
        const v = s / radialSegs;
        const theta = startTheta + v * span;
        const [px, pz] = octagonalPoint(theta, r);
        positions.push(px, y, pz);
        uvs.push(v * 2, u * 1.5);
      }
    }
    for (let h = 0; h < heightSegs; h++) {
      for (let s = 0; s < radialSegs; s++) {
        const a = baseIdx + h * cols + s;
        const b = a + 1;
        const c = a + cols;
        const d = c + 1;
        if (isOuter) {
          indices.push(a, c, b, b, c, d);
        } else {
          indices.push(a, b, c, b, d, c);
        }
      }
    }
  };

  pushSurface(true);
  if (!doubleSidedOnly) {
    pushSurface(false);

    // Tutup bibir potongan kiri & kanan (cut face caps) agar ketebalan masonry tampak solid nyata
    if (openHalfRad > 0.02) {
      const pushCutCap = (theta: number, flip: boolean) => {
        const baseIdx = positions.length / 3;
        for (let h = 0; h <= heightSegs; h++) {
          const u = (h / heightSegs) * clampedH;
          const y = DRUM_TOP_Y + u * DOME_HEIGHT;
          const rIn = domeRadiusAt(u, rInBase);
          const rOut = domeRadiusAt(u, rOutBase);
          const [ix, iz] = octagonalPoint(theta, rIn);
          const [ox, oz] = octagonalPoint(theta, rOut);
          positions.push(ix, y, iz, ox, y, oz);
          uvs.push(0, u, 1, u);
        }
        for (let h = 0; h < heightSegs; h++) {
          const a = baseIdx + h * 2;
          const b = a + 1;
          const c = a + 2;
          const d = a + 3;
          if (flip) indices.push(a, b, c, b, d, c);
          else indices.push(a, c, b, b, c, d);
        }
      };
      pushCutCap(startTheta, false);
      pushCutCap(endTheta, true);
    }

    // Tutup bibir atas ring konstruksi saat kubah sedang naik
    const topU = clampedH;
    const topY = DRUM_TOP_Y + topU * DOME_HEIGHT;
    const topRIn = domeRadiusAt(topU, rInBase);
    const topROut = domeRadiusAt(topU, rOutBase);
    const topBase = positions.length / 3;
    for (let s = 0; s <= radialSegs; s++) {
      const v = s / radialSegs;
      const theta = startTheta + v * span;
      const [ix, iz] = octagonalPoint(theta, topRIn);
      const [ox, oz] = octagonalPoint(theta, topROut);
      positions.push(ix, topY, iz, ox, topY, oz);
      uvs.push(v, 0, v, 1);
    }
    for (let s = 0; s < radialSegs; s++) {
      const a = topBase + s * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Bangun dinding drum oktagonal murni selaras 100% dengan sudut & bukaan kubah (openHalfRad di +Z). */
function buildDrumWallGeometry(
  rTop: number,
  rBottom: number,
  yTop: number,
  yBottom: number,
  openHalfRad: number,
  radialSegs = 24
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const startTheta = Math.PI / 2 + openHalfRad;
  const endTheta = Math.PI / 2 + Math.PI * 2 - openHalfRad;
  const span = Math.max(0.15, endTheta - startTheta);

  for (let i = 0; i <= radialSegs; i++) {
    const v = i / radialSegs;
    const theta = startTheta + v * span;
    const [bx, bz] = octagonalPoint(theta, rBottom);
    const [tx, tz] = octagonalPoint(theta, rTop);
    positions.push(bx, yBottom, bz, tx, yTop, tz);
    uvs.push(v * 3, 0, v * 3, 1);
  }
  for (let i = 0; i < radialSegs; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, b, c, b, d, c);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Rangka kayu perancah mustahil (Scene 2) menggunakan InstancedMesh super ringan. */
const ImpossibleScaffolding: React.FC<{
  visibility: number;
  redMix: number;
}> = ({ visibility, redMix }) => {
  const ref = useRef<THREE.InstancedMesh>(null);

  const struts = useMemo(() => {
    const items: Array<{ pos: [number, number, number]; scale: [number, number, number] }> = [];
    // Kolom vertikal kayu padat dari lantai katedral sampai mulut drum
    for (let gx = -2; gx <= 2; gx++) {
      for (let gz = -2; gz <= 2; gz++) {
        const px = gx * 1.35;
        const pz = gz * 1.35;
        if (Math.hypot(px, pz) > 3.55) continue;
        items.push({ pos: [px, 3.85, pz], scale: [0.16, 7.6, 0.16] });
      }
    }
    // Balok pengikat horizontal per tingkat (4 tingkat)
    for (let lvl = 0; lvl < 4; lvl++) {
      const y = 1.6 + lvl * 1.85;
      for (let g = -1; g <= 1; g++) {
        items.push({ pos: [0, y, g * 1.35], scale: [6.2, 0.14, 0.14] });
        items.push({ pos: [g * 1.35, y, 0], scale: [0.14, 0.14, 6.2] });
      }
    }
    return items;
  }, []);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    struts.forEach((st, i) => {
      dummy.position.set(st.pos[0], st.pos[1], st.pos[2]);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(st.scale[0], st.scale[1], st.scale[2]);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [struts]);

  if (visibility <= 0.01) return null;

  const col = new THREE.Color(V63_COLORS.scaffoldWood)
    .lerp(new THREE.Color(V63_COLORS.dangerRed), redMix)
    .getStyle();

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, struts.length]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial
        color={col}
        emissive={redMix > 0.2 ? V63_COLORS.dangerRed : '#000000'}
        emissiveIntensity={redMix * 0.45}
        transparent
        opacity={0.72 * visibility}
        roughness={0.85}
      />
    </instancedMesh>
  );
};

/** 8 panah gaya dorong keluar (Hoop Thrust) yang berubah dari Merah Bahaya -> Hijau Aman. */
const HoopThrustArrows: React.FC<{
  frame: number;
  visible: boolean;
  safeMix: number;
}> = ({ frame, visible, safeMix }) => {
  if (!visible) return null;
  const col = new THREE.Color(V63_COLORS.dangerRed)
    .lerp(new THREE.Color(V63_COLORS.safeGreen), safeMix)
    .getStyle();
  const pulse = 1 + Math.sin(frame * 0.24) * 0.08 * (1 - safeMix * 0.6);

  // Tampilkan 6 panah di busur sisi kiri/belakang/kanan & 2 di pinggir potongan depan agar jelas
  const angles = [0.1, 0.95, 2.2, 3.1, 4.05, 5.15];

  return (
    <group>
      {angles.map((theta, idx) => {
        const y = 9.05;
        const r = domeRadiusAt((y - DRUM_TOP_Y) / DOME_HEIGHT, R_OUTER_OUT) + 0.26;
        const [px, pz] = octagonalPoint(theta, r);
        const dirX = Math.cos(theta);
        const dirZ = Math.sin(theta);
        // Saat merah menunjuk keluar, saat hijau membalik/mengunci ke dalam!
        const sign = safeMix > 0.5 ? -1 : 1;
        const rotY = Math.atan2(dirX * sign, dirZ * sign);
        return (
          <group
            key={idx}
            position={[px + dirX * 0.22 * (1 - safeMix * 0.45), y, pz + dirZ * 0.22 * (1 - safeMix * 0.45)]}
            rotation={[Math.PI / 2, 0, -rotY]}
            scale={[1, pulse, 1]}
          >
            <mesh position={[0, -0.32, 0]}>
              <cylinderGeometry args={[0.09, 0.09, 0.65, 8]} />
              <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.48} />
            </mesh>
            <mesh position={[0, 0.14, 0]}>
              <coneGeometry args={[0.22, 0.45, 8]} />
              <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.55} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/** Patch 3D Hero Pola Bata Tulang Ikan / Herringbone (Spina di Pesce) untuk Scene 4 Close-Up! */
const HerringboneHeroBricks: React.FC<{
  progress: number;
  visible: boolean;
}> = ({ progress, visible }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const bricks = useMemo(() => {
    // 9 baris bata tersusun melengkung di dinding DALAM utara (-Z) menghadap lurus kamera (+Z)
    const items: Array<{
      pos: [number, number, number];
      rot: [number, number, number];
      scale: [number, number, number];
      isVertical: boolean;
      order: number;
    }> = [];
    const rows = 9;
    const cols = 13;
    const startTheta = Math.PI * 1.18;
    const endTheta = Math.PI * 1.82;
    let order = 0;

    for (let r = 0; r < rows; r++) {
      const u = 0.24 + r * 0.068;
      const y = DRUM_TOP_Y + u * DOME_HEIGHT;
      const rad = domeRadiusAt(u, R_INNER_IN - 0.14);
      const tilt = 0.34 * Math.pow(u, 0.85);

      for (let c = 0; c < cols; c++) {
        const theta = lerp(startTheta, endTheta, c / (cols - 1));
        const [ox, oz] = octagonalPoint(theta, rad);
        // Geser sedikit ke dalam menuju sumbu pusat agar seluruh bata tampil bersih di depan dinding oktagonal
        const px = ox * 0.9;
        const pz = oz * 0.9;
        const yaw = -theta - Math.PI / 2;
        const isVert = (c + r) % 4 === 0;

        items.push({
          pos: [px, y + (isVert ? 0.13 : 0), pz],
          rot: [tilt, yaw, 0],
          scale: isVert ? [0.17, 0.56, 0.28] : [0.46, 0.21, 0.26],
          isVertical: isVert,
          order: order++,
        });
      }
    }
    return items;
  }, []);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const cHorizA = new THREE.Color(V63_COLORS.brickHoriz);
    const cHorizB = new THREE.Color(V63_COLORS.brickHorizAlt);
    const cVert = new THREE.Color(V63_COLORS.brickVert);
    const total = bricks.length;

    bricks.forEach((b, i) => {
      const threshold = b.order / total;
      const localT = Math.max(0, Math.min(1, (progress - threshold) / 0.08));
      if (localT <= 0.001) {
        dummy.position.set(0, -100, 0);
        dummy.scale.set(0.001, 0.001, 0.001);
      } else {
        // Efek bata turun ringan mengunci ke posisi saat dipasang
        const dropOffset = (1 - localT) * 0.55;
        dummy.position.set(b.pos[0], b.pos[1] + dropOffset, b.pos[2]);
        dummy.rotation.set(b.rot[0], b.rot[1], b.rot[2]);
        const s = 0.65 + localT * 0.35;
        dummy.scale.set(b.scale[0] * s, b.scale[1] * s, b.scale[2] * s);
      }
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, b.isVertical ? cVert : i % 2 === 0 ? cHorizA : cHorizB);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [bricks, progress]);

  if (!visible) return null;

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, bricks.length]} castShadow receiveShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={0.72} metalness={0.04} />
    </instancedMesh>
  );
};

/** Lentera Marmer & Bola Emas di Puncak Kubah Duomo Florence. */
const DuomoLantern: React.FC<{ progress: number }> = ({ progress }) => {
  if (progress <= 0.01) return null;
  const dropY = lerp(5.0, 0, progress);
  return (
    <group position={[0, DOME_TOP_Y + dropY, 0]} scale={[progress, progress, progress]}>
      {/* Cincin dasar oculus marmer */}
      <mesh position={[0, 0.12, 0]} castShadow>
        <cylinderGeometry args={[1.18, 1.24, 0.42, 8]} />
        <meshStandardMaterial color={V63_COLORS.lanternMarble} roughness={0.7} />
      </mesh>
      {/* Badan oktagonal lentera berjendela */}
      <mesh position={[0, 1.25, 0]} castShadow>
        <cylinderGeometry args={[0.88, 0.94, 1.9, 8]} />
        <meshStandardMaterial color={V63_COLORS.marbleWhite} roughness={0.72} />
      </mesh>
      {/* 8 Sirip buttress marmer kecil */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const theta = (i / 8) * Math.PI * 2 + Math.PI / 8;
        return (
          <mesh
            key={i}
            position={[Math.cos(theta) * 1.02, 1.0, Math.sin(theta) * 1.02]}
            rotation={[0, -theta, 0]}
          >
            <boxGeometry args={[0.38, 1.45, 0.18]} />
            <meshStandardMaterial color={V63_COLORS.marbleWarm} roughness={0.74} />
          </mesh>
        );
      })}
      {/* Puncak kerucut marmer lentera */}
      <mesh position={[0, 2.85, 0]} castShadow>
        <coneGeometry args={[0.92, 1.45, 8]} />
        <meshStandardMaterial color={V63_COLORS.lanternMarble} roughness={0.68} />
      </mesh>
      {/* Bola tembaga berlapis emas (Palla del Verrocchio) */}
      <mesh position={[0, 3.72, 0]}>
        <sphereGeometry args={[0.28, 12, 10]} />
        <meshStandardMaterial color={V63_COLORS.lanternGold} metalness={0.7} roughness={0.28} />
      </mesh>
      {/* Salib emas tipis */}
      <mesh position={[0, 4.18, 0]}>
        <boxGeometry args={[0.06, 0.62, 0.06]} />
        <meshStandardMaterial color={V63_COLORS.lanternGold} metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 4.25, 0]}>
        <boxGeometry args={[0.34, 0.06, 0.06]} />
        <meshStandardMaterial color={V63_COLORS.lanternGold} metalness={0.7} roughness={0.3} />
      </mesh>
    </group>
  );
};

export interface FlorenceDuomoProps {
  frame: number;
  measureMix: number;          // Scene 1: garis ukur 45m di atas drum bolong
  scaffoldMix: number;         // Scene 2: rangka kayu perancah muncul
  scaffoldRedMix: number;      // Scene 2: rangka memerah + silang merah
  crossRedMix: number;         // Scene 2: tanda X merah di mulut kubah
  cutawayMix: number;          // Scene 3: buka/tutup potongan depan terbuka penuh
  domeBuildProgress: number;   // Scene 3 -> 5: 0 (bolong) -> 1 (utuh tertutup)
  chainGlowMix: number;        // Scene 3: cincin batu & balok kayu berpendar emas
  thrustVisible: boolean;      // Scene 3: panah gaya dorong
  thrustSafeMix: number;       // Scene 3: merah keluar -> hijau aman
  herringboneVisible: boolean; // Scene 4: patch 3D bata tulang ikan
  herringboneProgress: number; // Scene 4: 0 -> 1 bata tersusun naik
  lanternProgress: number;     // Scene 5: lentera marmer turun ke puncak
}

export const FlorenceDuomo3D: React.FC<FlorenceDuomoProps> = ({
  frame,
  measureMix,
  scaffoldMix,
  scaffoldRedMix,
  crossRedMix,
  cutawayMix,
  domeBuildProgress,
  chainGlowMix,
  thrustVisible,
  thrustSafeMix,
  herringboneVisible,
  herringboneProgress,
  lanternProgress,
}) => {
  const marbleTex = getFlorentineMarbleTexture();
  const terracottaTex = getTerracottaTileTexture();
  const herringboneTex = getHerringboneBrickTexture();

  // Sudut bukaan potongan depan terbuka penuh menghadap +Z (kuantisasi halus untuk hemat rebuild geometry)
  const qCut = Math.round(cutawayMix * 24) / 24;
  const qBuild = Math.round(domeBuildProgress * 30) / 30;
  const openHalfRad = qCut * Math.PI * 0.36;

  const innerGeo = useMemo(
    () =>
      qBuild > 0.02
        ? buildShellSolidGeometry(R_INNER_IN, R_INNER_OUT, openHalfRad, qBuild, 24, 12)
        : null,
    [openHalfRad, qBuild]
  );

  const outerGeo = useMemo(
    () =>
      qBuild > 0.02
        ? buildShellSolidGeometry(R_OUTER_IN, R_OUTER_OUT, openHalfRad, qBuild, 24, 12)
        : null,
    [openHalfRad, qBuild]
  );

  // Dinding drum oktagonal murni selaras 100% dengan kubah di atasnya
  const drumLowerGeo = useMemo(
    () => buildDrumWallGeometry(4.65, 4.74, DRUM_BOTTOM_Y, 0, openHalfRad * 0.9, 24),
    [openHalfRad]
  );
  const drumUpperGeo = useMemo(
    () => buildDrumWallGeometry(4.52, 4.62, DRUM_TOP_Y, DRUM_BOTTOM_Y, openHalfRad * 0.9, 24),
    [openHalfRad]
  );
  const drumCorniceGeo = useMemo(
    () => buildDrumWallGeometry(4.86, 4.78, DRUM_TOP_Y + 0.06, DRUM_TOP_Y - 0.34, openHalfRad, 24),
    [openHalfRad]
  );
  const drumBandGeo = useMemo(
    () => buildDrumWallGeometry(4.81, 4.81, DRUM_BOTTOM_Y + 0.28, DRUM_BOTTOM_Y, openHalfRad, 24),
    [openHalfRad]
  );

  // 8 Sudut rusuk marmer putih di bagian luar kubah (tersembunyi pada sisi potongan depan)
  const cornerRibAngles = useMemo(() => {
    const startTheta = Math.PI / 2 + openHalfRad;
    const endTheta = Math.PI / 2 + Math.PI * 2 - openHalfRad;
    return [0, 1, 2, 3, 4, 5, 6, 7]
      .map((i) => (i / 8) * Math.PI * 2 + Math.PI / 8)
      .filter((ang) => {
        const norm = ((ang - Math.PI / 2) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        return norm >= openHalfRad - 0.05 && norm <= Math.PI * 2 - openHalfRad + 0.05 && startTheta < endTheta;
      });
  }, [openHalfRad]);

  // 3 Tingkat Cincin Pengikat Batu & Balok Kayu (Tension Chains) di dalam rongga antara 2 kubah
  const chainLevels = useMemo(() => [0.16, 0.42, 0.68], []);

  return (
    <group position={[0, DUOMO_BASE_Y, 0]}>
      {/* ==================== BADAN UTAMA KATEDRAL (NAVE BARAT -X) ==================== */}
      <group position={[-9.8, 0, 0]}>
        <mesh position={[0, 2.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[10.8, 4.7, 6.2]} />
          <meshStandardMaterial map={marbleTex} roughness={0.78} />
        </mesh>
        {/* Atap pelana terakota rendah */}
        <mesh position={[0, 5.1, 0]} rotation={[0, 0, 0]} castShadow>
          <boxGeometry args={[10.6, 0.85, 5.4]} />
          <meshStandardMaterial map={terracottaTex} roughness={0.82} />
        </mesh>
        {/* Lorong samping kiri & kanan rendah */}
        <mesh position={[0, 1.55, 3.85]} castShadow receiveShadow>
          <boxGeometry args={[10.6, 3.1, 1.8]} />
          <meshStandardMaterial map={marbleTex} roughness={0.8} />
        </mesh>
        <mesh position={[0, 1.55, -3.85]} castShadow receiveShadow>
          <boxGeometry args={[10.6, 3.1, 1.8]} />
          <meshStandardMaterial map={marbleTex} roughness={0.8} />
        </mesh>
      </group>

      {/* ==================== TRIBUNE / APSE SAMPING (KIRI, KANAN, BELAKANG) ==================== */}
      {[
        { x: 0, z: -5.3, ry: 0 },
        { x: 5.3, z: 0, ry: -Math.PI / 2 },
      ].map((ap, i) => (
        <group key={i} position={[ap.x, 0, ap.z]} rotation={[0, ap.ry, 0]}>
          <mesh position={[0, 2.1, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[2.9, 2.9, 4.2, 8]} />
            <meshStandardMaterial map={marbleTex} roughness={0.78} />
          </mesh>
          <mesh position={[0, 4.2, 0]} castShadow>
            <sphereGeometry args={[2.82, 8, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial map={terracottaTex} roughness={0.82} />
          </mesh>
        </group>
      ))}

      {/* ==================== DRUM OKTAGONAL MARMER (TUMPUAN KUBAH) ==================== */}
      <group>
        {/* Dinding drum oktagonal bawah — selaras kubah & terbuka depan saat cutaway */}
        <mesh geometry={drumLowerGeo} castShadow receiveShadow>
          <meshStandardMaterial map={marbleTex} roughness={0.78} side={THREE.DoubleSide} />
        </mesh>

        {/* Drum oktagonal atas tempat jendela bundar oculus */}
        <mesh geometry={drumUpperGeo} castShadow receiveShadow>
          <meshStandardMaterial map={marbleTex} roughness={0.76} side={THREE.DoubleSide} />
        </mesh>

        {/* Lantai dalam gelap crossing katedral agar lubang drum tampak dalam */}
        <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[4.4, 8]} />
          <meshStandardMaterial color="#3B352E" roughness={0.96} />
        </mesh>

        {/* Cornice marmer tebal putih di bibir atas drum (y = DRUM_TOP_Y) */}
        <mesh geometry={drumCorniceGeo}>
          <meshStandardMaterial color={V63_COLORS.marbleWhite} roughness={0.72} side={THREE.DoubleSide} />
        </mesh>

        {/* Garis aksen hijau tua Prato di sabuk drum */}
        <mesh geometry={drumBandGeo}>
          <meshStandardMaterial color={V63_COLORS.marbleGreen} roughness={0.82} side={THREE.DoubleSide} />
        </mesh>

        {/* Jendela bundar oculus khas drum Katedral Florence (anti Z-fighting r + 0.08) */}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const theta = (i / 8) * Math.PI * 2;
          const norm = ((theta - Math.PI / 2) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
          if (norm < openHalfRad * 0.92 + 0.14 || norm > Math.PI * 2 - openHalfRad * 0.92 - 0.14) return null;
          const r = 4.66 * Math.cos(Math.PI / 8) + 0.08;
          return (
            <group
              key={i}
              position={[Math.cos(theta) * r, (DRUM_BOTTOM_Y + DRUM_TOP_Y) / 2 + 0.1, Math.sin(theta) * r]}
              rotation={[0, -theta + Math.PI / 2, 0]}
            >
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.72, 0.72, 0.12, 16]} />
                <meshStandardMaterial color={V63_COLORS.marbleWhite} roughness={0.7} />
              </mesh>
              <mesh position={[0, 0, 0.09]}>
                <circleGeometry args={[0.52, 16]} />
                <meshStandardMaterial color="#1E293B" roughness={0.45} metalness={0.2} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* ==================== GARIS UKUR DIAMETER 45 METER (SCENE 1 HOOK) ==================== */}
      {measureMix > 0.01 && (
        <group position={[0, DRUM_TOP_Y + 0.45, 0]}>
          {/* Garis menyala membentang penuh selebar lubang katedral */}
          <mesh scale={[measureMix, 1, 1]}>
            <boxGeometry args={[8.9, 0.14, 0.14]} />
            <meshStandardMaterial
              color="#FACC15"
              emissive="#FACC15"
              emissiveIntensity={0.85}
              transparent
              opacity={measureMix}
            />
          </mesh>
          {/* Tanda batas kiri & kanan */}
          <mesh position={[-4.45 * measureMix, 0, 0]}>
            <boxGeometry args={[0.16, 0.85, 0.16]} />
            <meshStandardMaterial color="#FACC15" emissive="#FACC15" emissiveIntensity={0.9} />
          </mesh>
          <mesh position={[4.45 * measureMix, 0, 0]}>
            <boxGeometry args={[0.16, 0.85, 0.16]} />
            <meshStandardMaterial color="#FACC15" emissive="#FACC15" emissiveIntensity={0.9} />
          </mesh>
        </group>
      )}

      {/* ==================== RANGKA KAYU PERANCAH MUSTAHIL & SILANG MERAH (SCENE 2) ==================== */}
      <ImpossibleScaffolding visibility={scaffoldMix} redMix={scaffoldRedMix} />

      {crossRedMix > 0.01 && (
        <group position={[0, DRUM_TOP_Y + 0.55, 0.6]} scale={[crossRedMix, crossRedMix, crossRedMix]}>
          <mesh rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[7.4, 0.55, 0.35]} />
            <meshStandardMaterial color="#EF4444" emissive="#DC2626" emissiveIntensity={0.65} />
          </mesh>
          <mesh rotation={[0, 0, -Math.PI / 4]}>
            <boxGeometry args={[7.4, 0.55, 0.35]} />
            <meshStandardMaterial color="#EF4444" emissive="#DC2626" emissiveIntensity={0.65} />
          </mesh>
        </group>
      )}

      {/* ==================== KUBAH GANDA OKTAGONAL (INNER + RONGGA + OUTER) ==================== */}
      {innerGeo && (
        <mesh geometry={innerGeo} castShadow receiveShadow>
          <meshStandardMaterial
            map={herringboneTex}
            color={V63_COLORS.domeInnerBrick}
            roughness={0.82}
            metalness={0.03}
          />
        </mesh>
      )}

      {outerGeo && (
        <mesh geometry={outerGeo} castShadow receiveShadow>
          <meshStandardMaterial
            map={terracottaTex}
            color={V63_COLORS.domeTerracotta}
            roughness={0.76}
            metalness={0.04}
          />
        </mesh>
      )}

      {/* 8 Rusuk Marmer Putih Luar */}
      {qBuild > 0.04 &&
        cornerRibAngles.map((theta, idx) => (
          <group key={idx}>
            {[0.1, 0.25, 0.4, 0.55, 0.7, 0.85, 0.96].map((u) => {
              if (u > qBuild) return null;
              const y = DRUM_TOP_Y + u * DOME_HEIGHT;
              const r = domeRadiusAt(u, R_OUTER_OUT) + 0.05;
              const [px, pz] = octagonalPoint(theta, r);
              return (
                <mesh
                  key={u}
                  position={[px, y, pz]}
                  rotation={[0, -theta + Math.PI / 2, 0]}
                  castShadow
                >
                  <boxGeometry args={[0.26, 0.95, 0.24]} />
                  <meshStandardMaterial color={V63_COLORS.ribWhite} roughness={0.68} />
                </mesh>
              );
            })}
          </group>
        ))}

      {/* ==================== CINCIN PENGIKAT BATU & BALOK KAYU (TENSION CHAINS) ==================== */}
      {qBuild > 0.15 &&
        cutawayMix > 0.15 &&
        chainLevels.map((u, idx) => {
          if (qBuild < u) return null;
          const y = DRUM_TOP_Y + u * DOME_HEIGHT;
          const rMid = domeRadiusAt(u, (R_INNER_OUT + R_OUTER_IN) / 2);
          const ringColor = new THREE.Color(idx === 1 ? V63_COLORS.chainWood : V63_COLORS.chainStone)
            .lerp(new THREE.Color(V63_COLORS.chainGold), chainGlowMix)
            .getStyle();
          return (
            <mesh key={idx} position={[0, y, 0]} rotation={[Math.PI / 2, 0, Math.PI / 8]}>
              <torusGeometry args={[rMid, 0.13 + chainGlowMix * 0.04, 8, 8]} />
              <meshStandardMaterial
                color={ringColor}
                emissive={V63_COLORS.chainGold}
                emissiveIntensity={chainGlowMix * 0.95}
                roughness={0.42}
                metalness={0.35}
              />
            </mesh>
          );
        })}

      {/* Panah gaya dorong keluar -> berubah hijau aman saat rantai mengunci */}
      <HoopThrustArrows frame={frame} visible={thrustVisible} safeMix={thrustSafeMix} />

      {/* ==================== HERO CLOSE-UP POLA BATA TULANG IKAN (SCENE 4) ==================== */}
      <HerringboneHeroBricks progress={herringboneProgress} visible={herringboneVisible} />

      {/* ==================== LENTERA MARMER & BOLA EMAS (SCENE 5) ==================== */}
      <DuomoLantern progress={lanternProgress} />
    </group>
  );
};
