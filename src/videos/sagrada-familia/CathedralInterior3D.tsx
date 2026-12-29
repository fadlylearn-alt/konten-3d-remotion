import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getBlueprintTexture,
  getCathedralFloorTexture,
  getSandstoneTexture,
  getStainedGlassTexture,
  getVaultTexture,
  V72_COLORS,
} from './textures';
import { catenaryHeight } from './constants';

type Vec3 = [number, number, number];

/** Helper: cylinder segment connecting point A to point B cleanly. */
function segmentTransform(a: Vec3, b: Vec3) {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = new THREE.Vector3().subVectors(vb, va);
  const len = dir.length();
  const mid = new THREE.Vector3().addVectors(va, vb).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.clone().normalize()
  );
  return { mid, len, quat };
}

const AngledSegment: React.FC<{
  a: Vec3;
  b: Vec3;
  rBottom: number;
  rTop: number;
  radialSegments?: number;
  material: THREE.Material;
  castShadow?: boolean;
  receiveShadow?: boolean;
}> = ({ a, b, rBottom, rTop, radialSegments = 10, material, castShadow = true, receiveShadow = true }) => {
  const { mid, len, quat } = useMemo(() => segmentTransform(a, b), [a[0], a[1], a[2], b[0], b[1], b[2]]);
  return (
    <mesh position={mid} quaternion={quat} castShadow={castShadow} receiveShadow={receiveShadow} material={material}>
      <cylinderGeometry args={[rTop, rBottom, len, radialSegments]} />
    </mesh>
  );
};

/**
 * Satu pohon-kolom batu pasir khas Sagrada Família:
 * Batang utama sedikit miring ke dalam mengikuti garis gaya tekan katenaria,
 * simpul daun/elipsoid (knot), lalu bercabang menjadi 4 dahan ramping ke kubah plafon.
 */
const TreeColumn: React.FC<{
  basePos: Vec3;
  leanX: number;
  stoneMat: THREE.Material;
  darkStoneMat: THREE.Material;
  brassMat: THREE.Material;
}> = ({ basePos, leanX, stoneMat, darkStoneMat, brassMat }) => {
  const [bx, by, bz] = basePos;
  const trunkTop: Vec3 = [bx + leanX * 1.15, by + 11.2, bz];
  const knotCenter: Vec3 = trunkTop;

  // 4 cabang menuju titik pertemuan kubah hiperboloid
  const branches: Vec3[] = [
    [trunkTop[0] + leanX * 1.35, 19.6, bz],
    [trunkTop[0] - leanX * 0.45, 19.4, bz + 2.35],
    [trunkTop[0] - leanX * 0.45, 19.4, bz - 2.35],
    [trunkTop[0] + leanX * 0.55, 19.8, bz + 1.15],
  ];

  return (
    <group>
      {/* Plinth / fondasi batu oktagonal */}
      <mesh position={[bx, by + 0.55, bz]} material={darkStoneMat} castShadow receiveShadow>
        <cylinderGeometry args={[1.05, 1.28, 1.1, 8]} />
      </mesh>
      <mesh position={[bx, by + 1.18, bz]} material={brassMat}>
        <cylinderGeometry args={[0.98, 1.02, 0.14, 10]} />
      </mesh>

      {/* Batang kolom utama miring (multi-facet khas double-twist Gaudí) */}
      <AngledSegment
        a={[bx, by + 1.1, bz]}
        b={trunkTop}
        rBottom={0.88}
        rTop={0.68}
        radialSegments={10}
        material={stoneMat}
      />

      {/* Simpul bercabang (elipsoid organik berukir) */}
      <mesh position={knotCenter} scale={[1.15, 0.85, 1.15]} material={darkStoneMat} castShadow>
        <dodecahedronGeometry args={[0.88, 0]} />
      </mesh>
      <mesh position={[knotCenter[0], knotCenter[1] - 0.12, knotCenter[2]]} material={brassMat}>
        <torusGeometry args={[0.86, 0.06, 8, 16]} />
      </mesh>

      {/* Cabang-cabang miring naik menopang kubah langit-langit */}
      {branches.map((tip, i) => (
        <AngledSegment
          key={i}
          a={knotCenter}
          b={tip}
          rBottom={0.34}
          rTop={0.26}
          radialSegments={8}
          material={stoneMat}
        />
      ))}
    </group>
  );
};

/**
 * Interior Lengkap Katedral Sagrada Família (Standar V3.5).
 * Lantai batu granit berubin + inlay kuningan, deretan kolom batu pasir miring bercabang,
 * kubah hiperboloid dengan skylight bintang emas, kaca patri warna-warni & berkas cahaya hangat.
 */
export const CathedralInterior3D: React.FC<{
  visible: boolean;
  goldenMix: number;
  blueprintMix: number;
}> = ({ visible, goldenMix, blueprintMix }) => {
  const floorTex = useMemo(() => getCathedralFloorTexture(), []);
  const stoneTex = useMemo(() => getSandstoneTexture(1, 3), []);
  const wallTex = useMemo(() => getSandstoneTexture(3, 4), []);
  const vaultTex = useMemo(() => getVaultTexture(), []);
  const warmGlassTex = useMemo(() => getStainedGlassTexture('warm'), []);
  const coolGlassTex = useMemo(() => getStainedGlassTexture('cool'), []);
  const blueprintTex = useMemo(() => getBlueprintTexture(), []);

  const stoneTint = useMemo(() => new THREE.Color(), []);
  stoneTint.set('#F2DEC0').lerp(new THREE.Color('#FFD79A'), goldenMix * 0.52);

  const stoneMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: stoneTex,
        color: '#F2DEC0',
        roughness: 0.72,
        metalness: 0.06,
      }),
    [stoneTex]
  );
  stoneMat.color.copy(stoneTint);

  const darkStoneMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: stoneTex,
        color: '#C5A276',
        roughness: 0.78,
        metalness: 0.08,
      }),
    [stoneTex]
  );

  const brassMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: V72_COLORS.brassInlay,
        roughness: 0.34,
        metalness: 0.78,
      }),
    []
  );

  // Barisan kolom nave kiri & kanan (3 baris dalam perspektif lorong megah)
  const colZ = [-16, -9.5, -3.0, 3.5, 10.0];
  const windowZ = [-12.8, -6.2, 0.2, 6.8];

  // Kurva blueprint katenaria bercahaya di belakang nave untuk Scene 5 (ternormalisasi pas di dalam panel!)
  const blueprintCurveGeo = useMemo(() => {
    const maxH = catenaryHeight(0, 4.2, 2.25);
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 36; i++) {
      const t = i / 36;
      const x = -5.6 + t * 11.2;
      const hNorm = catenaryHeight((x / 5.6) * 4.2, 4.2, 2.25) / Math.max(0.001, maxH);
      pts.push(new THREE.Vector3(x, -3.55 + hNorm * 7.8, 0.14));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 44, 0.11, 8, false);
  }, []);

  if (!visible) return null;

  return (
    <group>
      {/* Lantai Batu Granit Berubin Halus + Inlay Kuningan (y = 0) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[32, 48]} />
        <meshStandardMaterial map={floorTex} roughness={0.34} metalness={0.12} />
      </mesh>

      {/* Karpet / Jalur Inlay Kuningan Tengah Nave (y = 0.035 bebas Z-fighting) */}
      <mesh position={[-3.3, 0.035, -1]}>
        <boxGeometry args={[0.18, 0.02, 40]} />
        <meshStandardMaterial color={V72_COLORS.brassInlay} roughness={0.32} metalness={0.75} />
      </mesh>
      <mesh position={[3.3, 0.035, -1]}>
        <boxGeometry args={[0.18, 0.02, 40]} />
        <meshStandardMaterial color={V72_COLORS.brassInlay} roughness={0.32} metalness={0.75} />
      </mesh>

      {/* Dinding Apse Belakang (Tinggi Megah) */}
      <mesh position={[0, 12.0, -21.5]} receiveShadow>
        <boxGeometry args={[28, 24.5, 0.8]} />
        <meshStandardMaterial map={wallTex} color={stoneTint} roughness={0.78} />
      </mesh>

      {/* Rose Window / Jendela Apse Besar di Belakang */}
      <group position={[0, 13.8, -21.0]}>
        <mesh>
          <circleGeometry args={[3.4, 24]} />
          <meshBasicMaterial map={warmGlassTex} />
        </mesh>
        <mesh rotation={[0, 0, 0]}>
          <torusGeometry args={[3.48, 0.24, 10, 28]} />
          <meshStandardMaterial color={V72_COLORS.sandstoneDark} roughness={0.75} />
        </mesh>
      </group>

      {/* Dinding Samping Kiri (Kaca Patri Emerald/Cobalt) & Kanan (Kaca Patri Amber/Gold) */}
      {([-1, 1] as const).map((side) => (
        <group key={`wall-${side}`}>
          {/* Dinding batu tinggi */}
          <mesh position={[side * 12.6, 12.0, -2]} receiveShadow>
            <boxGeometry args={[0.8, 24.5, 44]} />
            <meshStandardMaterial map={wallTex} color={stoneTint} roughness={0.78} />
          </mesh>

          {/* Deretan Jendela Kaca Patri Tinggi Arched + Berkas Cahaya */}
          {windowZ.map((wz) => (
            <group key={`stwin-${side}-${wz}`} position={[side * 12.12, 10.6, wz]}>
              {/* Kaca patri menyala lembut */}
              <mesh rotation={[0, side === -1 ? Math.PI / 2 : -Math.PI / 2, 0]}>
                <planeGeometry args={[3.1, 11.2]} />
                <meshBasicMaterial map={side === 1 ? warmGlassTex : coolGlassTex} />
              </mesh>
              {/* Frame batu melengkung tipis */}
              <mesh position={[0, 0, -1.62]}>
                <boxGeometry args={[0.32, 11.4, 0.34]} />
                <meshStandardMaterial color={V72_COLORS.sandstoneDark} roughness={0.75} />
              </mesh>
              <mesh position={[0, 0, 1.62]}>
                <boxGeometry args={[0.32, 11.4, 0.34]} />
                <meshStandardMaterial color={V72_COLORS.sandstoneDark} roughness={0.75} />
              </mesh>
              <mesh position={[0, 5.6, 0]}>
                <boxGeometry args={[0.32, 0.42, 3.6]} />
                <meshStandardMaterial color={V72_COLORS.sandstoneDark} roughness={0.75} />
              </mesh>

              {/* Berkas Cahaya Kaca Patri Halus (Additive-look translucent plane, super ringan di swangle!) */}
              <mesh
                position={[side * -4.2, -2.8, 0]}
                rotation={[0, 0, side * 0.56]}
              >
                <planeGeometry args={[9.8, 3.2]} />
                <meshBasicMaterial
                  color={
                    side === 1
                      ? goldenMix > 0.3
                        ? '#FBBF24'
                        : '#FCD34D'
                      : goldenMix > 0.3
                        ? '#F59E0B'
                        : '#38BDF8'
                  }
                  transparent
                  opacity={0.08 + goldenMix * 0.08}
                  depthWrite={false}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* Deretan Kolom Batu Miring Bercabang (Hutan Batu Sagrada Família!) */}
      {colZ.map((cz, i) => (
        <React.Fragment key={`pair-${cz}`}>
          {/* Kolom Utama Nave Kiri (miring ke dalam +X) */}
          <TreeColumn
            basePos={[-5.4, 0, cz]}
            leanX={0.72}
            stoneMat={stoneMat}
            darkStoneMat={darkStoneMat}
            brassMat={brassMat}
          />
          {/* Kolom Utama Nave Kanan (miring ke dalam -X) */}
          <TreeColumn
            basePos={[5.4, 0, cz]}
            leanX={-0.72}
            stoneMat={stoneMat}
            darkStoneMat={darkStoneMat}
            brassMat={brassMat}
          />
          {/* Kolom Samping Lorong Luar (kedalaman arsitektur berlapis) */}
          {i % 2 === 0 && (
            <>
              <TreeColumn
                basePos={[-9.2, 0, cz - 1.5]}
                leanX={0.55}
                stoneMat={darkStoneMat}
                darkStoneMat={darkStoneMat}
                brassMat={brassMat}
              />
              <TreeColumn
                basePos={[9.2, 0, cz - 1.5]}
                leanX={-0.55}
                stoneMat={darkStoneMat}
                darkStoneMat={darkStoneMat}
                brassMat={brassMat}
              />
            </>
          )}
        </React.Fragment>
      ))}

      {/* Langit-Langit Berkubah Hiperboloid + Skylight Bintang Emas */}
      <mesh position={[0, 20.6, -2]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[26, 44]} />
        <meshStandardMaterial
          map={vaultTex}
          color={goldenMix > 0.2 ? '#FCE2B3' : '#EFE2CB'}
          roughness={0.7}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Medallion Hiperboloid & Rusuk Bintang Skylight di Sepanjang Nave */}
      {[-12.8, -6.2, 0.2, 6.8].map((vz) => (
        <group key={`vault-${vz}`} position={[0, 20.2, vz]}>
          {/* Ring batu kubah */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[2.55, 0.28, 10, 18]} />
            <meshStandardMaterial color={V72_COLORS.sandstoneMid} roughness={0.68} />
          </mesh>
          {/* Skylight bintang emas bercahaya lembut */}
          <mesh position={[0, 0.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[1.35, 12]} />
            <meshBasicMaterial color={goldenMix > 0.2 ? '#FEF08A' : '#FFFBEB'} />
          </mesh>
          {/* Rusuk silang diagonal */}
          {[0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4].map((ang, k) => (
            <mesh key={k} rotation={[0, ang, 0]} position={[0, -0.08, 0]}>
              <boxGeometry args={[7.8, 0.22, 0.22]} />
              <meshStandardMaterial color={V72_COLORS.sandstoneMid} roughness={0.72} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Panel Blueprint Aksen Kurva Katenaria di Belakang Nave (Scene 5 Closing!) */}
      {blueprintMix > 0.02 && (
        <group position={[0, 8.6, -12.8]}>
          <mesh>
            <planeGeometry args={[14.8, 11.4]} />
            <meshStandardMaterial
              map={blueprintTex}
              transparent
              opacity={blueprintMix * 0.80}
              roughness={0.5}
              depthWrite={false}
            />
          </mesh>
          {/* Bingkai tipis glowing biru muda */}
          <mesh position={[0, 5.72, 0.05]}>
            <boxGeometry args={[15.0, 0.14, 0.06]} />
            <meshStandardMaterial
              color="#7DD3FC"
              emissive="#38BDF8"
              emissiveIntensity={0.6}
              transparent
              opacity={blueprintMix}
            />
          </mesh>
          <mesh position={[0, -5.72, 0.05]}>
            <boxGeometry args={[15.0, 0.14, 0.06]} />
            <meshStandardMaterial
              color="#7DD3FC"
              emissive="#38BDF8"
              emissiveIntensity={0.6}
              transparent
              opacity={blueprintMix}
            />
          </mesh>
          {/* Kurva katenaria emas-hijau menyala menimpa blueprint */}
          <mesh geometry={blueprintCurveGeo} position={[0, 0, 0.08]}>
            <meshStandardMaterial
              color="#FDE047"
              emissive="#F59E0B"
              emissiveIntensity={0.85}
              transparent
              opacity={blueprintMix}
            />
          </mesh>
          {/* Garis sumbu vertikal & dasar */}
          <mesh position={[0, 0, 0.08]}>
            <boxGeometry args={[0.06, 9.8, 0.02]} />
            <meshBasicMaterial color="#7DD3FC" transparent opacity={blueprintMix * 0.65} />
          </mesh>
          <mesh position={[0, -3.6, 0.08]}>
            <boxGeometry args={[12.8, 0.06, 0.02]} />
            <meshBasicMaterial color="#7DD3FC" transparent opacity={blueprintMix * 0.65} />
          </mesh>
        </group>
      )}
    </group>
  );
};
