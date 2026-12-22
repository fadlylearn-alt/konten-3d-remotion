import React, { useMemo } from 'react';
import { Easing, interpolate } from 'remotion';
import {
  getConcreteStructTexture,
  getCreamWallTexture,
  getRebarTexture,
  getStudioFloorTexture,
  getTileFloorTexture,
  getWallCrackTexture,
  getWoodDoorTexture,
  V53_COLORS,
} from './textures';
import { V53_CUES, V53_SCENES } from './timeline';

const ease = (f: number, a: number, b: number, outA = 0, outB = 1) =>
  interpolate(f, [a, b], [outA, outB], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

const easeOut = (f: number, a: number, b: number, outA = 0, outB = 1) =>
  interpolate(f, [a, b], [outA, outB], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

const easeBounce = (f: number, a: number, b: number, outA = 0, outB = 1) =>
  interpolate(f, [a, b], [outA, outB], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.back(1.4)),
  });

function seededRand(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const StudioFloor: React.FC<{ y?: number; size?: number }> = ({ y = 0, size = 62 }) => {
  const floorTex = getStudioFloorTexture();
  return (
    <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[size, size]} />
      <meshStandardMaterial map={floorTex} color="#FFFFFF" roughness={0.9} metalness={0.02} />
    </mesh>
  );
};

/* ------------------------------------------------------------------ */
/* Helper: Cutaway Rumah 2 Lantai Modern Minimalis                    */
/* ------------------------------------------------------------------ */
const HouseCutaway3D: React.FC<{
  showCenterCol?: boolean;
  centerColColor?: string;
  centerColHighlight?: number; // 0..1 glow ring + arrow
  sagAmount?: number;          // 0..1 lendutan pelat & balok lantai 2
  wallCrack?: boolean;
  doorJam?: number;            // 0..1 pintu kamar lantai 2 miring terjepit
  ceilingCrack?: number;       // 0..1 garis retak di plafon tengah
  plinthColor?: string;
  scale?: number;
}> = ({
  showCenterCol = true,
  centerColColor = '#94A3B8',
  centerColHighlight = 0,
  sagAmount = 0,
  wallCrack = false,
  doorJam = 0,
  ceilingCrack = 0,
  plinthColor = '#E2E8F0',
  scale = 1,
}) => {
  const tileTex = getTileFloorTexture();
  const concreteTex = getConcreteStructTexture();
  const wallTex = wallCrack ? getWallCrackTexture() : getCreamWallTexture();
  const doorTex = getWoodDoorTexture();

  const sagDrop = sagAmount * 0.42;

  return (
    <group scale={[scale, scale, scale]}>
      {/* Plinth dasar studio terang */}
      <mesh position={[0, 0.14, 0]} receiveShadow castShadow>
        <boxGeometry args={[6.4, 0.28, 4.1]} />
        <meshStandardMaterial color={plinthColor} roughness={0.76} />
      </mesh>

      {/* Lantai keramik ruang tamu */}
      <mesh position={[0, 0.3, 0]} receiveShadow>
        <boxGeometry args={[5.8, 0.06, 3.6]} />
        <meshStandardMaterial map={tileTex} color="#FFFFFF" roughness={0.28} metalness={0.05} />
      </mesh>

      {/* Dinding belakang lantai 1 */}
      <mesh position={[0, 1.44, -1.65]} receiveShadow castShadow>
        <boxGeometry args={[5.8, 2.24, 0.24]} />
        <meshStandardMaterial map={wallTex} color="#FAF7F0" roughness={0.86} />
      </mesh>
      {/* Dinding kiri lantai 1 */}
      <mesh position={[-2.78, 1.44, 0]} receiveShadow castShadow>
        <boxGeometry args={[0.24, 2.24, 3.55]} />
        <meshStandardMaterial map={wallTex} color="#F2EDE1" roughness={0.86} />
      </mesh>

      {/* Kolom tepi kiri & kanan belakang + depan kiri/kanan */}
      {[
        [-2.7, -1.55],
        [2.7, -1.55],
        [-2.7, 1.55],
        [2.7, 1.55],
      ].map(([cx, cz], idx) => (
        <mesh key={idx} position={[cx, 1.44, cz]} castShadow receiveShadow>
          <boxGeometry args={[0.38, 2.24, 0.38]} />
          <meshStandardMaterial map={concreteTex} color="#94A3B8" roughness={0.78} />
        </mesh>
      ))}

      {/* Sofa ruang tamu minimalis + meja kopi (skala bersih di sisi kiri) */}
      <group position={[-1.48, 0.33, -0.52]}>
        <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 0.38, 0.72]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.48, -0.26]} castShadow>
          <boxGeometry args={[1.65, 0.42, 0.2]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.88} />
        </mesh>
        {/* Meja kopi kecil */}
        <mesh position={[0.1, 0.22, 0.85]} castShadow>
          <boxGeometry args={[0.92, 0.08, 0.52]} />
          <meshStandardMaterial color="#B47B48" roughness={0.62} />
        </mesh>
        <mesh position={[-0.28, 0.1, 0.85]}>
          <boxGeometry args={[0.07, 0.2, 0.38]} />
          <meshStandardMaterial color="#334155" roughness={0.5} />
        </mesh>
        <mesh position={[0.48, 0.1, 0.85]}>
          <boxGeometry args={[0.07, 0.2, 0.38]} />
          <meshStandardMaterial color="#334155" roughness={0.5} />
        </mesh>
      </group>

      {/* KOLOM STRUKTUR TENGAH ruang tamu */}
      {showCenterCol && (
        <group position={[0, 1.44, 0.25]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.42, 2.24, 0.42]} />
            <meshStandardMaterial
              map={concreteTex}
              color={centerColHighlight > 0.2 ? '#EF4444' : centerColColor}
              emissive={centerColHighlight > 0.2 ? '#B91C1C' : '#000000'}
              emissiveIntensity={centerColHighlight * 0.48}
              roughness={0.72}
            />
          </mesh>
          {/* Cincin & panah sorot kuning/merah di kolom tengah */}
          {centerColHighlight > 0.1 && (
            <>
              <mesh position={[0, -1.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.42, 0.58, 32]} />
                <meshBasicMaterial color={V53_COLORS.yellow} transparent opacity={centerColHighlight * 0.92} />
              </mesh>
              <mesh position={[0, 0.05, 0.58]} rotation={[Math.PI / 2, 0, 0]}>
                <coneGeometry args={[0.18, 0.42, 12]} />
                <meshStandardMaterial
                  color={V53_COLORS.yellow}
                  emissive="#F59E0B"
                  emissiveIntensity={0.65}
                />
              </mesh>
            </>
          )}
        </group>
      )}

      {/* Pelat dak & balok lantai 2 (3 segmen supaya tengah bisa melendut turun nyata!) */}
      {/* Segmen kiri */}
      <mesh position={[-1.95, 2.66 - sagDrop * 0.32, 0]} rotation={[0, 0, -sagAmount * 0.11]} castShadow receiveShadow>
        <boxGeometry args={[2.0, 0.28, 3.62]} />
        <meshStandardMaterial map={concreteTex} color="#CBD5E1" roughness={0.74} />
      </mesh>
      {/* Segmen tengah (melendut paling dalam saat tanpa tumpuan!) */}
      <mesh position={[0, 2.66 - sagDrop, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.05, 0.28, 3.62]} />
        <meshStandardMaterial map={concreteTex} color={sagAmount > 0.3 ? '#94A3B8' : '#CBD5E1'} roughness={0.78} />
      </mesh>
      {/* Segmen kanan */}
      <mesh position={[1.95, 2.66 - sagDrop * 0.32, 0]} rotation={[0, 0, sagAmount * 0.11]} castShadow receiveShadow>
        <boxGeometry args={[2.0, 0.28, 3.62]} />
        <meshStandardMaterial map={concreteTex} color="#CBD5E1" roughness={0.74} />
      </mesh>

      {/* Balok induk depan lantai 2 */}
      <mesh position={[-1.45, 2.48 - sagDrop * 0.35, 1.55]} rotation={[0, 0, -sagAmount * 0.1]} castShadow>
        <boxGeometry args={[2.95, 0.28, 0.36]} />
        <meshStandardMaterial map={concreteTex} color="#94A3B8" roughness={0.76} />
      </mesh>
      <mesh position={[1.45, 2.48 - sagDrop * 0.35, 1.55]} rotation={[0, 0, sagAmount * 0.1]} castShadow>
        <boxGeometry args={[2.95, 0.28, 0.36]} />
        <meshStandardMaterial map={concreteTex} color="#94A3B8" roughness={0.76} />
      </mesh>

      {/* Garis retak hitam keras di plafon tengah & balok */}
      {ceilingCrack > 0.05 && (
        <group position={[0, 2.5 - sagDrop * 0.85, 0.5]}>
          <mesh position={[0, 0, 0]} rotation={[0, 0.08, 0]}>
            <boxGeometry args={[0.12 + ceilingCrack * 0.16, 0.06, 2.45 * ceilingCrack]} />
            <meshBasicMaterial color="#0F172A" />
          </mesh>
          <mesh position={[0.42, 0.01, 0.3]} rotation={[0, -0.58, 0]}>
            <boxGeometry args={[0.08, 0.05, 1.4 * ceilingCrack]} />
            <meshBasicMaterial color="#0F172A" />
          </mesh>
        </group>
      )}

      {/* === LANTAI 2: Kamar tidur minimalis + Pintu Kayu + Jendela === */}
      <group position={[0, 2.8 - sagDrop * 0.45, 0]}>
        {/* Dinding belakang lantai 2 */}
        <mesh position={[0, 0.92, -1.65]} castShadow receiveShadow>
          <boxGeometry args={[5.8, 1.86, 0.24]} />
          <meshStandardMaterial map={wallTex} color="#FAF7F0" roughness={0.86} />
        </mesh>
        {/* Dinding samping kiri lantai 2 */}
        <mesh position={[-2.78, 0.92, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 1.86, 3.55]} />
          <meshStandardMaterial map={wallTex} color="#F2EDE1" roughness={0.86} />
        </mesh>
        {/* Dinding partisi kamar tengah (retak diagonal saat melendut) */}
        <mesh position={[0.22, 0.92, 0.1]} rotation={[0, 0, doorJam * 0.08]} castShadow receiveShadow>
          <boxGeometry args={[0.22, 1.86, 3.3]} />
          <meshStandardMaterial map={wallCrack ? getWallCrackTexture() : wallTex} color="#F4EFE6" roughness={0.88} />
        </mesh>

        {/* Pintu kamar lantai 2 (miring terjepit macet saat doorJam > 0!) */}
        <group position={[-0.95, 0.78 - sagDrop * 0.3, -1.48]} rotation={[0, 0, -doorJam * 0.13]}>
          {/* Kusen kayu */}
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[1.08, 1.58, 0.14]} />
            <meshStandardMaterial color={V53_COLORS.doorFrame} roughness={0.78} />
          </mesh>
          {/* Daun pintu kayu */}
          <mesh position={[0.02, -0.02, 0.05]} rotation={[0, 0, doorJam * 0.07]}>
            <boxGeometry args={[0.92, 1.46, 0.08]} />
            <meshStandardMaterial map={doorTex} color="#FFFFFF" roughness={0.68} />
          </mesh>
          {/* Gagang pintu */}
          <mesh position={[0.32, -0.06, 0.12]}>
            <sphereGeometry args={[0.06, 10, 10]} />
            <meshStandardMaterial color="#FACC15" metalness={0.82} roughness={0.28} />
          </mesh>
        </group>

        {/* Jendela kamar kanan lantai 2 */}
        <group position={[1.45, 0.95, -1.48]}>
          <mesh>
            <boxGeometry args={[1.55, 1.05, 0.12]} />
            <meshStandardMaterial color={V53_COLORS.windowFrame} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.04]}>
            <boxGeometry args={[1.36, 0.88, 0.08]} />
            <meshStandardMaterial color={V53_COLORS.windowGlass} roughness={0.12} metalness={0.25} />
          </mesh>
        </group>

        {/* Kolom atas kiri & kanan */}
        {[
          [-2.7, -1.55],
          [2.7, -1.55],
          [-2.7, 1.55],
          [2.7, 1.55],
        ].map(([cx, cz], idx) => (
          <mesh key={idx} position={[cx, 0.92, cz]} castShadow>
            <boxGeometry args={[0.36, 1.86, 0.36]} />
            <meshStandardMaterial map={concreteTex} color="#94A3B8" roughness={0.78} />
          </mesh>
        ))}

        {/* Pelat dak atap */}
        <mesh position={[0, 1.98, 0]} rotation={[0, 0, -sagAmount * 0.025]} castShadow receiveShadow>
          <boxGeometry args={[6.1, 0.28, 3.85]} />
          <meshStandardMaterial map={concreteTex} color="#CBD5E1" roughness={0.72} />
        </mesh>
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 1 · Hook Isometrik Rumah 2 Lantai & Tiang Tengah             */
/* ------------------------------------------------------------------ */
export const S1HookHouse3D: React.FC<{ frame: number }> = ({ frame }) => {
  const pulseSag =
    frame >= V53_CUES.S1_SAG_PULSE_START && frame < V53_CUES.S1_SAG_PULSE_START + 24
      ? Math.sin(((frame - V53_CUES.S1_SAG_PULSE_START) / 24) * Math.PI) * 0.45
      : 0;
  const colHighlight = easeOut(frame, V53_CUES.S1_HIGHLIGHT_COL, V53_CUES.S1_HIGHLIGHT_COL + 18);

  return (
    <group>
      <StudioFloor />
      <HouseCutaway3D
        showCenterCol
        centerColHighlight={colHighlight}
        sagAmount={pulseSag}
      />
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 2 · Bobok Kolom Tengah + Meme #1 Freeze-Frame                */
/* ------------------------------------------------------------------ */
export const S2MemeBobok3D: React.FC<{ frame: number }> = ({ frame }) => {
  const showCol = frame < V53_CUES.S2_BOBOK_END - 4;
  const rubbleT = easeOut(frame, V53_CUES.S2_BOBOK_START, V53_CUES.S2_BOBOK_END + 22);

  const chunks = useMemo(() => {
    const r = seededRand(5322);
    return Array.from({ length: 24 }).map((_, i) => ({
      y: 0.45 + (i / 24) * 2.0,
      vx: (r() - 0.5) * 2.2,
      vz: 0.35 + r() * 1.4,
      size: 0.1 + r() * 0.14,
      rot: r() * 6,
    }));
  }, []);

  return (
    <group>
      <StudioFloor />
      <HouseCutaway3D showCenterCol={showCol} centerColColor={frame >= V53_CUES.S2_BOBOK_START ? '#EF4444' : '#94A3B8'} />

      {/* Puing beton kolom tengah yang dibobok menghilang */}
      {frame >= V53_CUES.S2_BOBOK_START &&
        chunks.map((c, i) => (
          <mesh
            key={i}
            position={[
              c.vx * rubbleT,
              Math.max(0.35, c.y - rubbleT * rubbleT * 1.6),
              0.25 + c.vz * rubbleT,
            ]}
            rotation={[rubbleT * c.rot, rubbleT * c.rot * 0.7, 0]}
          >
            <dodecahedronGeometry args={[c.size * (1 - rubbleT * 0.45), 0]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#94A3B8' : '#64748B'} roughness={0.92} />
          </mesh>
        ))}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 3 · Wide Interior View -> Tilt-Up ke Plafon Retak Keras      */
/* ------------------------------------------------------------------ */
export const S3TiltCrackCeiling3D: React.FC<{ frame: number }> = ({ frame }) => {
  const crackT = easeOut(frame, V53_CUES.S3_CRACK_START, V53_SCENES.S4_SAG_DOOR.start - 8);
  const shardT = easeOut(frame, V53_CUES.S3_CRACK_START, V53_CUES.S3_CRACK_START + 42);

  const shards = useMemo(() => {
    const r = seededRand(5337);
    return Array.from({ length: 18 }).map(() => ({
      x: (r() - 0.5) * 1.8,
      z: (r() - 0.5) * 1.8,
      delay: r() * 0.28,
      size: 0.06 + r() * 0.08,
      rot: r() * 5,
    }));
  }, []);

  return (
    <group>
      <StudioFloor />
      <HouseCutaway3D
        showCenterCol={false}
        sagAmount={crackT * 0.35}
        ceilingCrack={crackT}
      />

      {/* Serpihan plesteran berjatuhan dari plafon tengah yang retak keras */}
      {frame >= V53_CUES.S3_CRACK_START &&
        shards.map((s, i) => {
          const t = Math.max(0, Math.min(1, (shardT - s.delay) / (1 - s.delay)));
          if (t <= 0) return null;
          return (
            <mesh
              key={i}
              position={[s.x, Math.max(0.35, 2.45 - t * t * 2.2), 0.3 + s.z]}
              rotation={[t * s.rot, t * s.rot * 0.8, 0]}
            >
              <dodecahedronGeometry args={[s.size, 0]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.92} />
            </mesh>
          );
        })}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 4 · Side Cross-Section: Melendut, Pintu Macet, Retak 45°     */
/* ------------------------------------------------------------------ */
export const S4SideDeflection3D: React.FC<{ frame: number }> = ({ frame }) => {
  const sagT = ease(frame, V53_CUES.S4_SAG_START, V53_SCENES.S5_XRAY_LOAD.start - 10);
  const doorJamT = easeBounce(frame, V53_CUES.S4_DOOR_JAM, V53_CUES.S4_DOOR_JAM + 24);

  return (
    <group>
      <StudioFloor />
      <HouseCutaway3D
        showCenterCol={false}
        sagAmount={0.35 + sagT * 0.65}
        wallCrack={frame >= V53_CUES.S4_CRACK_SFX - 10}
        doorJam={doorJamT}
        ceilingCrack={0.85}
        plinthColor="#FEE2E2"
      />
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 5 · X-Ray Structural Load Path                               */
/* ------------------------------------------------------------------ */
export const S5XrayLoadPath3D: React.FC<{ frame: number }> = ({ frame }) => {
  const rebarTex = getRebarTexture();
  const safeMode = frame >= V53_CUES.S5_RESTORE_COL;
  const restoreT = easeBounce(frame, V53_CUES.S5_RESTORE_COL, V53_CUES.S5_RESTORE_COL + 24);
  const pulse = Math.sin(frame * 0.34) * 0.08;
  const arrowColor = safeMode ? V53_COLORS.ok : V53_COLORS.danger;
  const arrowEmissive = safeMode ? V53_COLORS.okDark : V53_COLORS.dangerDark;

  return (
    <group>
      <StudioFloor />

      {/* Plinth dasar */}
      <mesh position={[0, 0.14, 0]} receiveShadow>
        <boxGeometry args={[6.4, 0.28, 4.1]} />
        <meshStandardMaterial color={safeMode ? '#DCFCE7' : '#FEE2E2'} roughness={0.78} />
      </mesh>

      {/* Dinding semi-transparan X-Ray */}
      <mesh position={[0, 2.55, -1.65]}>
        <boxGeometry args={[5.8, 4.45, 0.2]} />
        <meshStandardMaterial color="#CBD5E1" transparent opacity={0.18} depthWrite={false} />
      </mesh>
      <mesh position={[0, 2.66, 0]}>
        <boxGeometry args={[5.9, 0.28, 3.6]} />
        <meshStandardMaterial color={safeMode ? '#86EFAC' : '#FCA5A5'} transparent opacity={0.32} depthWrite={false} />
      </mesh>
      <mesh position={[0, 4.78, 0]}>
        <boxGeometry args={[6.0, 0.26, 3.7]} />
        <meshStandardMaterial color="#94A3B8" transparent opacity={0.3} depthWrite={false} />
      </mesh>

      {/* Rangka besi tulangan utama (kolom tepi & balok lantai 2) */}
      {[
        [-2.7, -1.55],
        [2.7, -1.55],
        [-2.7, 1.55],
        [2.7, 1.55],
      ].map(([cx, cz], idx) => (
        <mesh key={idx} position={[cx, 2.55, cz]}>
          <boxGeometry args={[0.26, 4.5, 0.26]} />
          <meshStandardMaterial map={rebarTex} color="#475569" metalness={0.82} roughness={0.32} />
        </mesh>
      ))}
      <mesh position={[0, 2.66, 0.25]}>
        <boxGeometry args={[5.6, 0.24, 0.28]} />
        <meshStandardMaterial map={rebarTex} color="#475569" metalness={0.82} roughness={0.32} />
      </mesh>

      {/* Titik kosong merah (sebelum restore) vs Kolom Struktur Hijau Aman (setelah restore) */}
      {!safeMode ? (
        <mesh position={[0, 1.44, 0.25]}>
          <boxGeometry args={[0.48, 2.24, 0.48]} />
          <meshBasicMaterial color={V53_COLORS.danger} wireframe transparent opacity={0.78} />
        </mesh>
      ) : (
        <mesh position={[0, 0.28 + 1.12 * restoreT, 0.25]} scale={[1, Math.max(0.05, restoreT), 1]}>
          <boxGeometry args={[0.48, 2.24, 0.48]} />
          <meshStandardMaterial
            color={V53_COLORS.ok}
            emissive={V53_COLORS.okDark}
            emissiveIntensity={0.42}
            transparent
            opacity={0.78}
          />
        </mesh>
      )}

      {/* Panah gaya gravitasi mengalir dari atap & lantai 2 menuju titik tengah */}
      {[-1.5, 0, 1.5].map((ax, i) => (
        <group key={`top-${i}`} position={[ax, 3.85 - pulse, 0.35]}>
          <mesh position={[0, -0.35, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.18, 0.44, 12]} />
            <meshStandardMaterial color={arrowColor} emissive={arrowEmissive} emissiveIntensity={0.62} />
          </mesh>
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.075, 0.075, 0.56, 10]} />
            <meshStandardMaterial color={arrowColor} emissive={arrowEmissive} emissiveIntensity={0.62} />
          </mesh>
        </group>
      ))}

      {/* Panah utama di bawah balok tengah menuju fondasi */}
      <group position={[0, 1.75 - pulse, 0.35]}>
        <mesh position={[0, -0.52, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.24, 0.56, 12]} />
          <meshStandardMaterial color={arrowColor} emissive={arrowEmissive} emissiveIntensity={0.72} />
        </mesh>
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.095, 0.095, 0.72, 10]} />
          <meshStandardMaterial color={arrowColor} emissive={arrowEmissive} emissiveIntensity={0.72} />
        </mesh>
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 6 · Dynamic Orbit Komparasi 2 Rumah Berdampingan             */
/* ------------------------------------------------------------------ */
export const S6OrbitCompareHouse3D: React.FC<{ frame: number }> = ({ frame }) => {
  const pulse = 1 + Math.sin(frame * 0.22) * 0.04;

  return (
    <group>
      <StudioFloor />

      {/* === KIRI: ASAL BOBOK 💀 (Kolom hilang, melendut, retak & pintu macet!) === */}
      <group position={[-2.35, 0, 0]}>
        <HouseCutaway3D
          scale={0.64}
          showCenterCol={false}
          sagAmount={0.92}
          wallCrack
          doorJam={0.85}
          ceilingCrack={0.95}
          plinthColor="#FEE2E2"
        />
        <mesh position={[0, 0.22, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[pulse, pulse, 1]}>
          <ringGeometry args={[1.9, 2.12, 32]} />
          <meshBasicMaterial color="#EF4444" transparent opacity={0.48} />
        </mesh>
      </group>

      {/* === KANAN: CEK STRUKTUR DULU ✅ (Kolom utuh / aman & zero retak!) === */}
      <group position={[2.35, 0, 0]}>
        <HouseCutaway3D
          scale={0.64}
          showCenterCol
          centerColColor="#22C55E"
          sagAmount={0}
          wallCrack={false}
          doorJam={0}
          ceilingCrack={0}
          plinthColor="#DCFCE7"
        />
        <mesh position={[0, 0.22, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.9, 2.1, 32]} />
          <meshBasicMaterial color="#22C55E" transparent opacity={0.45} />
        </mesh>
      </group>
    </group>
  );
};
