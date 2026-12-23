import React, { useMemo } from 'react';
import { Easing, interpolate, spring, useVideoConfig } from 'remotion';
import {
  getBrickTexture,
  getChippedConcreteTexture,
  getConcreteTexture,
  getCrackedConcreteTexture,
  getGypsumTexture,
  getPlasterWallTexture,
  getPvcPipeTexture,
  getRebarRibTexture,
  getStudioFloorTexture,
  getTileFloorTexture,
  V55_COLORS,
} from './textures';
import { V55_CUES, V55_SCENES } from './timeline';

const easeCubic = (f: number, a: number, b: number, outA = 0, outB = 1) =>
  interpolate(f, [a, b], [outA, outB], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

const easeOutBack = (f: number, a: number, b: number, outA = 0, outB = 1) =>
  interpolate(f, [a, b], [outA, outB], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.back(1.3)),
  });

/* ------------------------------------------------------------------ */
/* Shared Studio & Engineering Parts (bebas Z-fighting, Y >= 0.03)    */
/* ------------------------------------------------------------------ */

export const StudioFloor: React.FC = () => {
  const floorTex = getStudioFloorTexture();
  return (
    <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[72, 72]} />
      <meshStandardMaterial map={floorTex} roughness={0.94} metalness={0.02} />
    </mesh>
  );
};

/** Plinth diorama duduk bersih di atas lantai studio (dasar pada y = 0.04, bebas Z-fighting). */
const DioramaPlinth: React.FC<{
  width: number;
  depth: number;
  height?: number;
  tiled?: boolean;
  position?: [number, number, number];
}> = ({ width, depth, height = 0.34, tiled = true, position = [0, 0, 0] }) => {
  const tileTex = getTileFloorTexture();
  const baseY = 0.04 + height * 0.5;
  return (
    <group position={position}>
      {/* Badan plinth */}
      <mesh position={[0, baseY, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color={V55_COLORS.plinth} roughness={0.82} metalness={0.06} />
      </mesh>
      {/* Lis bawah tipis agar tampak rapi */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <boxGeometry args={[width + 0.14, 0.08, depth + 0.14]} />
        <meshStandardMaterial color={V55_COLORS.plinthDark} roughness={0.78} metalness={0.1} />
      </mesh>
      {/* Keramik atas terangkat +0.035 dari permukaan plinth */}
      {tiled && (
        <mesh position={[0, 0.04 + height + 0.022, 0]} receiveShadow>
          <boxGeometry args={[width - 0.12, 0.044, depth - 0.12]} />
          <meshStandardMaterial map={tileTex} roughness={0.55} metalness={0.04} />
        </mesh>
      )}
    </group>
  );
};

export const PvcPipe3Inch: React.FC<{
  height?: number;
  radius?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  tint?: string;
}> = ({ height = 4.6, radius = 0.33, position = [0, 0, 0], rotation = [0, 0, 0], tint = '#FFFFFF' }) => {
  const pvcTex = getPvcPipeTexture();
  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, height, 28]} />
        <meshStandardMaterial map={pvcTex} color={tint} roughness={0.28} metalness={0.08} />
      </mesh>
      {[-height * 0.24, height * 0.24].map((yp, i) => (
        <mesh key={i} position={[0, yp, 0]} castShadow>
          <cylinderGeometry args={[radius * 1.13, radius * 1.13, 0.24, 24]} />
          <meshStandardMaterial color={V55_COLORS.pvcCollar} roughness={0.34} metalness={0.12} />
        </mesh>
      ))}
      {/* Lubang rongga atas pipa */}
      <mesh position={[0, height * 0.5 + 0.032, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius * 0.1, radius * 0.82, 24]} />
        <meshBasicMaterial color="#1E293B" />
      </mesh>
      <mesh position={[0, height * 0.5 + 0.032, 0]}>
        <cylinderGeometry args={[radius * 0.82, radius * 0.82, 0.02, 20]} />
        <meshBasicMaterial color="#0F172A" />
      </mesh>
    </group>
  );
};

/** Cincin besi begel persegi — mendukung mode utuh maupun terputus & terbuka di depan. */
const SquareStirrup: React.FC<{
  size: number;
  y: number;
  thickness?: number;
  color?: string;
  cutOpen?: number; // 0 = terkunci rapat, 1 = terputus di sisi depan kanan
}> = ({ size, y, thickness = 0.045, color = V55_COLORS.stirrup, cutOpen = 0 }) => {
  const half = size * 0.5;
  const len = size + thickness * 1.4;
  return (
    <group position={[0, y, 0]}>
      {/* Belakang */}
      <mesh position={[0, 0, -half]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[thickness, thickness, len, 10]} />
        <meshStandardMaterial color={color} roughness={0.38} metalness={0.68} />
      </mesh>
      {/* Kiri */}
      <mesh position={[-half, 0, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[thickness, thickness, len, 10]} />
        <meshStandardMaterial color={color} roughness={0.38} metalness={0.68} />
      </mesh>
      {/* Kanan */}
      <mesh position={[half + cutOpen * 0.06, 0, -cutOpen * 0.06]} rotation={[Math.PI / 2, 0, -cutOpen * 0.22]} castShadow>
        <cylinderGeometry args={[thickness, thickness, len * (1 - cutOpen * 0.14), 10]} />
        <meshStandardMaterial color={color} roughness={0.38} metalness={0.68} />
      </mesh>
      {/* Depan — terbelah menjadi dua ketika cutOpen > 0 */}
      {cutOpen <= 0.02 ? (
        <mesh position={[0, 0, half]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[thickness, thickness, len, 10]} />
          <meshStandardMaterial color={color} roughness={0.38} metalness={0.68} />
        </mesh>
      ) : (
        <>
          <mesh
            position={[-half * 0.68 - cutOpen * 0.08, 0, half + cutOpen * 0.16]}
            rotation={[0, cutOpen * 0.34, Math.PI / 2]}
          >
            <cylinderGeometry args={[thickness, thickness, len * 0.32, 10]} />
            <meshStandardMaterial color={color} roughness={0.38} metalness={0.68} />
          </mesh>
          <mesh
            position={[half * 0.68 + cutOpen * 0.1, 0, half + cutOpen * 0.18]}
            rotation={[0, -cutOpen * 0.42, Math.PI / 2]}
          >
            <cylinderGeometry args={[thickness, thickness, len * 0.3, 10]} />
            <meshStandardMaterial color={color} roughness={0.38} metalness={0.68} />
          </mesh>
          {/* Ujung potongan merah menyala */}
          <mesh position={[-half * 0.34 - cutOpen * 0.08, 0, half + cutOpen * 0.28]}>
            <sphereGeometry args={[thickness * 1.45, 10, 10]} />
            <meshStandardMaterial color="#EF4444" emissive="#DC2626" emissiveIntensity={0.8} />
          </mesh>
          <mesh position={[half * 0.36 + cutOpen * 0.1, 0, half + cutOpen * 0.32]}>
            <sphereGeometry args={[thickness * 1.45, 10, 10]} />
            <meshStandardMaterial color="#EF4444" emissive="#DC2626" emissiveIntensity={0.8} />
          </mesh>
        </>
      )}
    </group>
  );
};

const RebarCage: React.FC<{
  height?: number;
  spread?: number;
  stirrupCount?: number;
  stirrupColor?: string;
  cutOpen?: number;
  position?: [number, number, number];
}> = ({
  height = 4.5,
  spread = 0.5,
  stirrupCount = 7,
  stirrupColor = V55_COLORS.stirrup,
  cutOpen = 0,
  position = [0, 0, 0],
}) => {
  const rebarTex = getRebarRibTexture();
  const corners: [number, number][] = [
    [-spread, -spread],
    [spread, -spread],
    [-spread, spread],
    [spread, spread],
  ];
  const ys = useMemo(() => {
    const out: number[] = [];
    for (let i = 0; i < stirrupCount; i++) {
      out.push(-height * 0.43 + (i / Math.max(1, stirrupCount - 1)) * height * 0.86);
    }
    return out;
  }, [height, stirrupCount]);

  return (
    <group position={position}>
      {corners.map(([x, z], i) => (
        <mesh key={i} position={[x, 0, z]} castShadow>
          <cylinderGeometry args={[0.064, 0.064, height, 12]} />
          <meshStandardMaterial map={rebarTex} roughness={0.44} metalness={0.68} />
        </mesh>
      ))}
      {ys.map((y, i) => (
        <SquareStirrup key={i} size={spread * 2 + 0.05} y={y} color={stirrupColor} cutOpen={cutOpen} />
      ))}
    </group>
  );
};

/** Panah beban struktur merah dari atas ke bawah. */
const LoadArrow3D: React.FC<{
  position: [number, number, number];
  scale?: number;
  color?: string;
  bounce?: number;
}> = ({ position, scale = 1, color = V55_COLORS.dangerBright, bounce = 0 }) => (
  <group position={[position[0], position[1] - bounce, position[2]]} scale={scale}>
    <mesh position={[0, 0.52, 0]} castShadow>
      <cylinderGeometry args={[0.1, 0.1, 0.92, 16]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.22} roughness={0.35} />
    </mesh>
    <mesh position={[0, -0.04, 0]} rotation={[Math.PI, 0, 0]} castShadow>
      <coneGeometry args={[0.25, 0.44, 18]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.28} roughness={0.32} />
    </mesh>
  </group>
);

/** Retak diagonal 3D tajam yang terangkat di depan muka kolom agar tidak Z-fighting. */
const DiagonalCrackOverlay: React.FC<{
  progress: number;
  frontZ?: number;
  yCenter?: number;
}> = ({ progress, frontZ = 0.78, yCenter = 2.4 }) => {
  if (progress <= 0.02) return null;
  const segs = [
    { x: -0.46, y: 0.48, len: 0.56, rot: -0.74 },
    { x: -0.1, y: 0.18, len: 0.52, rot: -0.58 },
    { x: 0.18, y: -0.08, len: 0.54, rot: -0.72 },
    { x: 0.46, y: -0.42, len: 0.56, rot: -0.66 },
  ];
  return (
    <group position={[0, yCenter, frontZ]}>
      {segs.map((s, idx) => {
        const local = Math.max(0, Math.min(1, progress * segs.length - idx * 0.72));
        if (local <= 0.01) return null;
        return (
          <group key={idx} position={[s.x, s.y, 0]} rotation={[0, 0, s.rot]}>
            <mesh scale={[local, 1, 1]}>
              <boxGeometry args={[s.len, 0.095, 0.06]} />
              <meshStandardMaterial color="#0F172A" roughness={0.95} />
            </mesh>
            <mesh position={[0, 0, 0.028]} scale={[local, 1, 1]}>
              <boxGeometry args={[s.len * 0.92, 0.038, 0.03]} />
              <meshBasicMaterial color="#EF4444" />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 1 — HOOK: Sudut Rumah + Kolom Beton Dibobok + Pipa 3 Inci    */
/* ------------------------------------------------------------------ */

export const S1HookCornerColumn3D: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();
  const concreteTex = getConcreteTexture();
  const chippedTex = getChippedConcreteTexture();
  const plasterTex = getPlasterWallTexture();

  const chipP = easeCubic(frame, V55_CUES.S1_CHIP_START, V55_CUES.S1_PIPE_IN);
  const pipeSpring = spring({
    frame: Math.max(0, frame - V55_CUES.S1_PIPE_IN),
    fps,
    config: { damping: 14, stiffness: 170, mass: 0.7 },
  });
  const pipeVisible = frame >= V55_CUES.S1_PIPE_IN - 2;
  const conduitP = easeOutBack(frame, V55_CUES.S1_CONDUIT_IN, V55_CUES.S1_CONDUIT_IN + 24);
  const loadP = easeCubic(frame, V55_CUES.S1_LOAD_SHOW, V55_CUES.S1_LOAD_SHOW + 28);
  const loadBounce = Math.sin(frame * 0.24) * 0.1 * loadP;
  const dangerPulse = frame >= V55_CUES.S1_STOP_BADGE ? 0.5 + Math.sin(frame * 0.3) * 0.5 : 0;

  // Puing bobokan kecil berhamburan di lantai keramik
  const chips = useMemo(
    () => [
      { x: -0.68, z: 1.08, s: 0.11, r: 0.4, d: 0 },
      { x: -0.22, z: 1.32, s: 0.14, r: 1.2, d: 8 },
      { x: 0.36, z: 1.24, s: 0.1, r: 0.8, d: 14 },
      { x: 0.62, z: 1.02, s: 0.13, r: 1.7, d: 18 },
      { x: 0.08, z: 1.48, s: 0.09, r: 0.5, d: 22 },
      { x: -0.46, z: 1.36, s: 0.12, r: 2.1, d: 26 },
    ],
    []
  );

  // Permukaan atas keramik plinth = 0.04 + 0.34 + 0.044 = 0.424
  const floorY = 0.424;

  return (
    <group>
      <StudioFloor />
      <DioramaPlinth width={6.8} depth={5.6} height={0.34} tiled />

      {/* Dua dinding plester sudut rumah bersih */}
      <mesh position={[1.72, floorY + 2.35, -0.58]} castShadow receiveShadow>
        <boxGeometry args={[3.1, 4.7, 0.34]} />
        <meshStandardMaterial map={plasterTex} roughness={0.86} />
      </mesh>
      <mesh position={[-0.58, floorY + 2.35, -2.02]} castShadow receiveShadow>
        <boxGeometry args={[0.34, 4.7, 2.75]} />
        <meshStandardMaterial map={plasterTex} roughness={0.86} />
      </mesh>
      {/* Lis plin kayu rapi di dinding */}
      <mesh position={[1.72, floorY + 0.12, -0.37]} receiveShadow>
        <boxGeometry args={[3.04, 0.24, 0.07]} />
        <meshStandardMaterial color="#8B633A" roughness={0.62} />
      </mesh>
      <mesh position={[-0.37, floorY + 0.12, -2.02]} receiveShadow>
        <boxGeometry args={[0.07, 0.24, 2.68]} />
        <meshStandardMaterial color="#8B633A" roughness={0.62} />
      </mesh>

      {/* Kolom Beton Struktur di sudut (x=-0.3, z=-0.3) dengan jalur bobokan vertikal */}
      <group position={[-0.3, floorY, -0.3]}>
        {/* Bagian belakang, kiri, kanan kolom (utuh) */}
        <mesh position={[0, 2.35, -0.34]} castShadow receiveShadow>
          <boxGeometry args={[1.48, 4.7, 0.78]} />
          <meshStandardMaterial map={concreteTex} roughness={0.84} />
        </mesh>
        <mesh position={[-0.56, 2.35, 0.38]} castShadow receiveShadow>
          <boxGeometry args={[0.36, 4.7, 0.72]} />
          <meshStandardMaterial map={concreteTex} roughness={0.84} />
        </mesh>
        <mesh position={[0.56, 2.35, 0.38]} castShadow receiveShadow>
          <boxGeometry args={[0.36, 4.7, 0.72]} />
          <meshStandardMaterial map={concreteTex} roughness={0.84} />
        </mesh>

        {/* Muka depan beton yang mengecil/hilang saat dibobok */}
        {chipP < 0.99 && (
          <mesh position={[0, 2.35, 0.56]} scale={[1, 1 - chipP * 0.98, 1]} castShadow receiveShadow>
            <boxGeometry args={[0.78, 4.7, 0.36]} />
            <meshStandardMaterial map={concreteTex} roughness={0.85} />
          </mesh>
        )}

        {/* Rongga bobokan kasar di tengah kolom */}
        <mesh position={[0, 2.35, 0.12]}>
          <boxGeometry args={[0.78, 4.62, 0.44]} />
          <meshStandardMaterial map={chippedTex} roughness={0.95} />
        </mesh>

        {/* Besi tulangan terlihat di dalam bobokan */}
        <RebarCage
          height={4.6}
          spread={0.5}
          stirrupCount={7}
          stirrupColor={frame >= V55_CUES.S1_STOP_BADGE ? V55_COLORS.stirrupDanger : V55_COLORS.stirrup}
          cutOpen={frame >= V55_CUES.S1_PIPE_IN ? 0.65 : 0}
          position={[0, 2.35, 0.04]}
        />

        {/* Pipa PVC 3 Inci abu-abu ditanam tepat di tengah kolom */}
        {pipeVisible && (
          <PvcPipe3Inch
            height={4.82}
            radius={0.32}
            position={[0, 2.42 + (1 - pipeSpring) * 1.4, 0.28]}
            tint={frame >= V55_CUES.S1_STOP_BADGE ? '#9EB3C7' : '#FFFFFF'}
          />
        )}

        {/* Conduit pipa listrik oranye tipis di sisi kanan pipa air hujan */}
        {conduitP > 0.02 && (
          <mesh position={[0.31, 2.38, 0.42]} scale={[1, conduitP, 1]} castShadow>
            <cylinderGeometry args={[0.06, 0.06, 4.72, 16]} />
            <meshStandardMaterial color={V55_COLORS.conduitOrange} roughness={0.4} />
          </mesh>
        )}

        {/* Glow peringatan merah tipis di sekitar jalur bobokan saat Stop! */}
        {dangerPulse > 0 && (
          <mesh position={[0, 2.35, 0.78]}>
            <boxGeometry args={[1.6, 4.76, 0.05]} />
            <meshBasicMaterial color="#EF4444" transparent opacity={0.12 + dangerPulse * 0.16} />
          </mesh>
        )}
      </group>

      {/* Balok ring & potongan pelat lantai 2 di atas */}
      <group position={[0.8, floorY + 4.72, -1.05]}>
        <mesh position={[-1.1, 0.22, 0.75]} castShadow receiveShadow>
          <boxGeometry args={[1.95, 0.44, 1.95]} />
          <meshStandardMaterial color={V55_COLORS.roofSlab} roughness={0.78} />
        </mesh>
        <mesh position={[0.1, 0.48, 0.0]} castShadow receiveShadow>
          <boxGeometry args={[4.8, 0.28, 3.6]} />
          <meshStandardMaterial color={V55_COLORS.roofEdge} roughness={0.72} />
        </mesh>
      </group>

      {/* Panah beban atap / lantai dua */}
      {loadP > 0.02 && (
        <group>
          <LoadArrow3D position={[-0.3, floorY + 6.45, -0.3]} scale={loadP * 1.15} bounce={loadBounce} />
          <LoadArrow3D position={[0.85, floorY + 6.25, -0.8]} scale={loadP * 0.85} bounce={loadBounce} />
          <LoadArrow3D position={[-1.0, floorY + 6.25, -1.1]} scale={loadP * 0.85} bounce={loadBounce} />
        </group>
      )}

      {/* Puing bobokan di lantai keramik */}
      {chips.map((c, idx) => {
        const dropP = easeCubic(frame, V55_CUES.S1_CHIP_START + c.d, V55_CUES.S1_CHIP_START + c.d + 20);
        if (dropP <= 0.01) return null;
        return (
          <mesh
            key={idx}
            position={[c.x, floorY + c.s * 0.55 + (1 - dropP) * 1.4, c.z]}
            rotation={[c.r, c.r * 1.3, c.r * 0.6]}
            castShadow
            receiveShadow
          >
            <dodecahedronGeometry args={[c.s, 0]} />
            <meshStandardMaterial color={V55_COLORS.concreteChipped} roughness={0.94} />
          </mesh>
        );
      })}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 2 — X-RAY PENAMPANG HORIZONTAL & SIMULASI PATAH GETAS        */
/* ------------------------------------------------------------------ */

export const S2XrayCrossSectionAndBreak3D: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();
  const concreteTex = getConcreteTexture();
  const crackedTex = getCrackedConcreteTexture();

  const pipeInsert = easeCubic(frame, V55_CUES.S2_PIPE_INSERT, V55_CUES.S2_PIPE_INSERT + 48);
  const shrinkP = easeCubic(frame, V55_CUES.S2_SHRINK_START, V55_CUES.S2_SHRINK_START + 42);
  const cutOpen = easeCubic(frame, V55_CUES.S2_STIRRUP_CUT, V55_CUES.S2_STIRRUP_CUT + 26);
  const loadP = easeCubic(frame, V55_CUES.S2_LOAD_PHASE, V55_CUES.S2_LOAD_PHASE + 30);
  const isQuaking = frame >= V55_CUES.S2_QUAKE_START && frame < V55_CUES.S2_BREAK_SNAP;
  const quakeX = isQuaking ? Math.sin((frame - V55_CUES.S2_QUAKE_START) * 0.85) * 0.14 : 0;

  const breakP = easeCubic(frame, V55_CUES.S2_BREAK_SNAP, V55_CUES.S2_BREAK_SNAP + 26);
  const breakSpring = spring({
    frame: Math.max(0, frame - V55_CUES.S2_BREAK_SNAP),
    fps,
    config: { damping: 10, stiffness: 180, mass: 0.75 },
  });

  const floorY = 0.424;

  // Serpihan beton patah getas
  const shards = useMemo(
    () => [
      { vx: -1.65, vy: 1.4, vz: 1.25, s: 0.18, r: 1.3 },
      { vx: 1.55, vy: 1.1, vz: 1.45, s: 0.2, r: 2.1 },
      { vx: -1.15, vy: 0.9, vz: -1.3, s: 0.15, r: 0.7 },
      { vx: 1.35, vy: 1.5, vz: 0.7, s: 0.16, r: 1.8 },
      { vx: -0.45, vy: 0.7, vz: 1.75, s: 0.14, r: 2.6 },
      { vx: 0.68, vy: 1.25, vz: 1.68, s: 0.17, r: 0.9 },
    ],
    []
  );

  // Tahap 2A (sebelum patah): fokus cutaway penampang horizontal & cincin begel terputus
  const inSliceMode = frame < V55_CUES.S2_LOAD_PHASE - 10;

  return (
    <group>
      <StudioFloor />
      <DioramaPlinth width={5.8} depth={5.8} height={0.34} tiled />

      {inSliceMode ? (
        /* Potongan Horizontal Penampang Kolom — Super Jelas secara Visual */
        <group position={[0, floorY + 0.04, 0]}>
          {/* Alas penampang kolom (translucent) untuk menunjukkan kontur penuh */}
          <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.55, 1.1, 2.55]} />
            <meshStandardMaterial
              map={concreteTex}
              color="#CBD5E1"
              transparent
              opacity={0.42}
              roughness={0.78}
            />
          </mesh>

          {/* Pelat beton efektif tersisa — berubah merah tipis ketika shrinkP > 0 */}
          <mesh position={[0, 1.16, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.5, 0.14, 2.5]} />
            <meshStandardMaterial
              color={shrinkP > 0.25 ? '#94A3B8' : V55_COLORS.concreteLight}
              roughness={0.8}
            />
          </mesh>

          {/* Cincin area beton tersisa (hijau saat utuh -> merah tipis saat pipa makan tengah!) */}
          <mesh position={[0, 1.26, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.92, 1.22, 4]} />
            <meshBasicMaterial
              color={shrinkP > 0.2 ? V55_COLORS.dangerBright : V55_COLORS.okBright}
              transparent
              opacity={0.62 + shrinkP * 0.25}
            />
          </mesh>

          {/* 4 Batang Besi Tulangan Sudut vertikal */}
          <RebarCage
            height={1.9}
            spread={0.86}
            stirrupCount={2}
            stirrupColor={cutOpen > 0.1 ? V55_COLORS.stirrupDanger : V55_COLORS.stirrup}
            cutOpen={cutOpen}
            position={[0, 1.0, 0]}
          />

          {/* Cincin Begel Fokus Utama di atas bidang potongan */}
          <SquareStirrup
            size={1.82}
            y={1.48}
            thickness={0.072}
            color={cutOpen > 0.08 ? V55_COLORS.stirrupDanger : V55_COLORS.stirrup}
            cutOpen={cutOpen}
          />

          {/* Pipa PVC 3 Inci Besar tepat di tengah penampang memakan hampir seluruh inti */}
          <PvcPipe3Inch
            height={2.35}
            radius={0.72}
            position={[0, 1.45 + (1 - pipeInsert) * 2.1, 0]}
          />

          {/* Ring merah penekanan rongga pipa di bidang potong */}
          {shrinkP > 0.05 && (
            <mesh position={[0, 1.27, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.74, 0.9, 32]} />
              <meshBasicMaterial color="#EF4444" transparent opacity={shrinkP * 0.9} />
            </mesh>
          )}
        </group>
      ) : (
        /* Tahap 2B: Kolom Penuh X-Ray Transparan + Beban Berlebih + Gempa + Patah Getas */
        <group position={[quakeX, floorY, 0]}>
          {/* Segmen Bawah Kolom (tetap menapak kuat) */}
          <group position={[0, 0, 0]}>
            <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.65, 2.3, 1.65]} />
              <meshStandardMaterial
                map={breakP > 0.05 ? crackedTex : concreteTex}
                transparent
                opacity={0.72}
                roughness={0.85}
              />
            </mesh>
            {/* Bidang patahan miring gelap pada segmen bawah */}
            {breakP > 0.02 && (
              <mesh position={[0, 2.3, 0]} rotation={[0.18, 0, -0.34]}>
                <boxGeometry args={[1.7, 0.14, 1.7]} />
                <meshStandardMaterial color="#334155" roughness={0.96} />
              </mesh>
            )}
          </group>

          {/* Segmen Atas Kolom (bergeser & miring patah getas persis di jalur pipa!) */}
          <group
            position={[
              breakSpring * 0.52,
              2.35 - breakP * 0.16,
              breakSpring * 0.14,
            ]}
            rotation={[breakSpring * 0.08, 0, -breakSpring * 0.3]}
          >
            <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.65, 2.3, 1.65]} />
              <meshStandardMaterial
                map={breakP > 0.05 ? crackedTex : concreteTex}
                transparent
                opacity={0.72}
                roughness={0.85}
              />
            </mesh>
            {/* Pelat beban atas */}
            <mesh position={[0, 2.48, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.95, 0.36, 2.55]} />
              <meshStandardMaterial color={V55_COLORS.roofEdge} roughness={0.76} />
            </mesh>
          </group>

          {/* Tulangan & Begel Putus di dalam X-Ray */}
          <RebarCage
            height={4.5}
            spread={0.56}
            stirrupCount={7}
            stirrupColor={V55_COLORS.stirrupDanger}
            cutOpen={1}
            position={[0, 2.28, 0]}
          />

          {/* Pipa PVC 3 Inci di tengah kolom — retak/patah ikut bergeser */}
          <PvcPipe3Inch
            height={4.86}
            radius={0.39}
            position={[breakP * 0.12, 2.4, 0]}
            rotation={[0, 0, -breakP * 0.1]}
            tint={breakP > 0.05 ? '#8FA3B5' : '#FFFFFF'}
          />

          {/* Retak Diagonal Menyala */}
          <DiagonalCrackOverlay progress={breakP} frontZ={0.88} yCenter={2.36} />

          {/* Panah Beban Merah Besar Menekan dari Atas */}
          {loadP > 0.02 && (
            <group>
              <LoadArrow3D
                position={[0, 6.25, 0]}
                scale={1.35 * loadP}
                bounce={Math.sin(frame * 0.32) * 0.12 + breakP * 0.35}
              />
              <LoadArrow3D
                position={[-0.95, 5.95, 0.2]}
                scale={0.88 * loadP}
                bounce={Math.sin(frame * 0.32 + 0.5) * 0.1 + breakP * 0.28}
              />
              <LoadArrow3D
                position={[0.95, 5.95, -0.2]}
                scale={0.88 * loadP}
                bounce={Math.sin(frame * 0.32 + 1.0) * 0.1 + breakP * 0.28}
              />
            </group>
          )}

          {/* Serpihan beton terbang/jatuh saat patah getas */}
          {breakP > 0.01 &&
            shards.map((s, idx) => {
              const t = Math.min(1, (frame - V55_CUES.S2_BREAK_SNAP) / 36);
              const px = s.vx * t;
              const py = 2.35 + s.vy * t - 2.9 * t * t;
              const pz = s.vz * t;
              return (
                <mesh
                  key={idx}
                  position={[px, Math.max(0.14, py), pz]}
                  rotation={[s.r + t * 5, s.r * 1.4 + t * 3, t * 4]}
                  castShadow
                >
                  <dodecahedronGeometry args={[s.s, 0]} />
                  <meshStandardMaterial color={V55_COLORS.concreteChipped} roughness={0.92} />
                </mesh>
              );
            })}
        </group>
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 3 — SOLUSI BENAR: Kolom Utuh + Shaft Boks Gipsum Terpisah    */
/* ------------------------------------------------------------------ */

export const S3SolutionShaft3D: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();
  const concreteTex = getConcreteTexture();
  const plasterTex = getPlasterWallTexture();
  const brickTex = getBrickTexture();
  const gypsumTex = getGypsumTexture();

  const pipeOut = easeCubic(frame, V55_CUES.S3_PIPE_MOVE_OUT, V55_CUES.S3_PIPE_CLAMP_IN);
  const clampIn = spring({
    frame: Math.max(0, frame - V55_CUES.S3_PIPE_CLAMP_IN),
    fps,
    config: { damping: 12, stiffness: 200, mass: 0.6 },
  });
  const frameIn = easeCubic(frame, V55_CUES.S3_GYPSUM_START - 20, V55_CUES.S3_GYPSUM_START + 18);
  const gypsumClose = easeCubic(frame, V55_CUES.S3_GYPSUM_START, V55_CUES.S3_GYPSUM_CLOSE);
  const brickOption = easeCubic(frame, V55_CUES.S3_BRICK_OPTION, V55_CUES.S3_BRICK_OPTION + 30);

  const floorY = 0.424;

  // Posisi pipa berpindah mulus dari tengah kolom (x=-0.7, z=-0.3) ke samping luar kolom (x=0.48, z=-0.2)
  const pipeX = -0.7 + pipeOut * 1.18;
  const pipeZ = -0.3 + pipeOut * 0.14;

  return (
    <group>
      <StudioFloor />
      <DioramaPlinth width={7.2} depth={5.6} height={0.34} tiled />

      {/* Dinding bata merah biasa non-struktur di sebelah kanan */}
      <group position={[2.0, floorY, -0.58]}>
        <mesh position={[0, 2.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.6, 4.7, 0.34]} />
          <meshStandardMaterial
            map={brickOption > 0.15 ? brickTex : plasterTex}
            roughness={0.86}
          />
        </mesh>
        {/* Pipa kecil opsional ditanam rapi di dinding bata non-struktur saat disebut di VO */}
        {brickOption > 0.05 && (
          <group position={[0.55, 2.3, 0.2]}>
            <mesh scale={[1, brickOption, 1]} castShadow>
              <cylinderGeometry args={[0.11, 0.11, 4.4, 16]} />
              <meshStandardMaterial color={V55_COLORS.conduitOrange} roughness={0.38} />
            </mesh>
            <mesh position={[0, 0, -0.02]}>
              <boxGeometry args={[0.38, 4.48, 0.06]} />
              <meshStandardMaterial color="#0EA5E9" transparent opacity={0.35 * brickOption} />
            </mesh>
          </group>
        )}
      </group>

      {/* Dinding sudut kiri */}
      <mesh position={[-1.42, floorY + 2.35, -1.88]} castShadow receiveShadow>
        <boxGeometry args={[0.34, 4.7, 2.6]} />
        <meshStandardMaterial map={plasterTex} roughness={0.86} />
      </mesh>

      {/* KOLOM BETON 100% UTUH PADAT + Tulangan & Begel Lengkap Hijau */}
      <group position={[-0.7, floorY, -0.3]}>
        <mesh position={[0, 2.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.48, 4.7, 1.48]} />
          <meshStandardMaterial
            map={concreteTex}
            transparent
            opacity={pipeOut < 0.85 ? 0.56 : 0.96}
            roughness={0.82}
          />
        </mesh>
        {/* Rebar utuh & cincin begel hijau terkunci rapat */}
        <RebarCage
          height={4.6}
          spread={0.5}
          stirrupCount={7}
          stirrupColor={V55_COLORS.stirrupSafe}
          cutOpen={0}
          position={[0, 2.35, 0]}
        />
        {/* Aksen hijau dasar kolom penanda struktur aman */}
        <mesh position={[0, 0.06, 0]}>
          <boxGeometry args={[1.6, 0.1, 1.6]} />
          <meshStandardMaterial color={V55_COLORS.okBright} roughness={0.5} />
        </mesh>
      </group>

      {/* Pipa PVC 3 Inci di luar kolom + Klem Besi */}
      <PvcPipe3Inch height={4.82} radius={0.31} position={[pipeX, floorY + 2.42, pipeZ]} />

      {frame >= V55_CUES.S3_PIPE_CLAMP_IN &&
        [1.1, 2.5, 3.9].map((cy, idx) => (
          <group key={idx} position={[0.48, floorY + cy, -0.16]} scale={clampIn}>
            <mesh castShadow>
              <torusGeometry args={[0.35, 0.045, 10, 24]} />
              <meshStandardMaterial color={V55_COLORS.clampMetal} roughness={0.32} metalness={0.78} />
            </mesh>
            {/* Bracket klem nempel ke sisi luar kolom */}
            <mesh position={[-0.42, 0, -0.02]}>
              <boxGeometry args={[0.28, 0.12, 0.24]} />
              <meshStandardMaterial color={V55_COLORS.clampMetal} roughness={0.35} metalness={0.75} />
            </mesh>
          </group>
        ))}

      {/* Rangka Metal Hollow & Boks Shaft Gipsum Terpisah yang Menutup Rapi */}
      {frameIn > 0.02 && (
        <group position={[0.52, floorY, -0.14]}>
          {/* 2 Tiang rangka hollow vertikal */}
          <mesh position={[0.48, 2.35, 0.5]} scale={[1, frameIn, 1]}>
            <boxGeometry args={[0.07, 4.7, 0.07]} />
            <meshStandardMaterial color={V55_COLORS.gypsumStud} roughness={0.35} metalness={0.75} />
          </mesh>
          <mesh position={[0.48, 2.35, -0.46]} scale={[1, frameIn, 1]}>
            <boxGeometry args={[0.07, 4.7, 0.07]} />
            <meshStandardMaterial color={V55_COLORS.gypsumStud} roughness={0.35} metalness={0.75} />
          </mesh>

          {/* Panel gipsum sisi kanan & depan meluncur menutup rapi */}
          {gypsumClose > 0.02 && (
            <>
              {/* Panel samping kanan */}
              <mesh
                position={[0.52, 2.35, 0.02]}
                scale={[1, gypsumClose, 1]}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[0.09, 4.7, 1.06]} />
                <meshStandardMaterial map={gypsumTex} roughness={0.72} />
              </mesh>
              {/* Panel depan */}
              <mesh
                position={[0.04, 2.35, 0.54]}
                scale={[1, gypsumClose, 1]}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[1.04, 4.7, 0.09]} />
                <meshStandardMaterial map={gypsumTex} roughness={0.72} />
              </mesh>
              {/* Lis sudut aluminium tipis */}
              <mesh position={[0.56, 2.35, 0.58]} scale={[1, gypsumClose, 1]}>
                <boxGeometry args={[0.06, 4.7, 0.06]} />
                <meshStandardMaterial color={V55_COLORS.gypsumTrim} roughness={0.35} metalness={0.4} />
              </mesh>
              {/* Aksen garis hijau rapi di atas penutup shaft */}
              <mesh position={[0.06, 4.74, 0.04]} scale={[gypsumClose, 1, 1]}>
                <boxGeometry args={[1.12, 0.08, 1.12]} />
                <meshStandardMaterial color={V55_COLORS.okBright} roughness={0.42} />
              </mesh>
            </>
          )}
        </group>
      )}

      {/* Balok lantai 2 utuh di atas */}
      <mesh position={[0.6, floorY + 4.92, -0.8]} castShadow receiveShadow>
        <boxGeometry args={[5.8, 0.36, 3.6]} />
        <meshStandardMaterial color={V55_COLORS.roofSlab} roughness={0.78} />
      </mesh>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 4 — CLOSING: Perbandingan Bersih ❌ Tanam vs ✅ Shaft        */
/* ------------------------------------------------------------------ */

export const S4ComparisonOrbit3D: React.FC<{ frame: number }> = ({ frame }) => {
  const concreteTex = getConcreteTexture();
  const crackedTex = getCrackedConcreteTexture();
  const gypsumTex = getGypsumTexture();
  const floorY = 0.424;

  const wobble = Math.sin((frame - V55_SCENES.S4_CLOSING.start) * 0.08) * 0.025;

  return (
    <group>
      <StudioFloor />
      <DioramaPlinth width={8.0} depth={4.8} height={0.34} tiled />

      {/* KIRI: ❌ TANAM DI KOLOM (Retak & Patah Getas) */}
      <group position={[-2.05, floorY, 0]}>
        {/* Pedestal indikator merah */}
        <mesh position={[0, 0.06, 0]}>
          <boxGeometry args={[2.0, 0.1, 2.0]} />
          <meshStandardMaterial color={V55_COLORS.dangerBright} roughness={0.45} />
        </mesh>

        {/* Segmen bawah */}
        <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.48, 2.24, 1.48]} />
          <meshStandardMaterial map={crackedTex} transparent opacity={0.8} roughness={0.88} />
        </mesh>
        {/* Segmen atas miring */}
        <group position={[0.24, 2.32, 0]} rotation={[0.04, 0, -0.18 + wobble]}>
          <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.48, 2.24, 1.48]} />
            <meshStandardMaterial map={crackedTex} transparent opacity={0.8} roughness={0.88} />
          </mesh>
        </group>

        {/* Pipa PVC di tengah kolom */}
        <PvcPipe3Inch height={4.6} radius={0.34} position={[0.06, 2.36, 0]} tint="#94A8BA" />
        {/* Begel merah putus */}
        <RebarCage height={4.4} spread={0.5} stirrupCount={6} stirrupColor={V55_COLORS.stirrupDanger} cutOpen={0.9} position={[0, 2.3, 0]} />
        {/* Retak diagonal tegas */}
        <DiagonalCrackOverlay progress={1} frontZ={0.78} yCenter={2.3} />
        {/* Tanda silang X 3D merah melayang lembut */}
        <group position={[0, 5.15 + Math.sin(frame * 0.1) * 0.08, 0]}>
          <mesh rotation={[0, 0, Math.PI / 4]} castShadow>
            <boxGeometry args={[0.92, 0.22, 0.16]} />
            <meshStandardMaterial color={V55_COLORS.dangerBright} emissive="#991B1B" emissiveIntensity={0.25} />
          </mesh>
          <mesh rotation={[0, 0, -Math.PI / 4]} castShadow>
            <boxGeometry args={[0.92, 0.22, 0.16]} />
            <meshStandardMaterial color={V55_COLORS.dangerBright} emissive="#991B1B" emissiveIntensity={0.25} />
          </mesh>
        </group>
      </group>

      {/* KANAN: ✅ SHAFT TERPISAH (Kolom Utuh + Boks Gipsum Rapi) */}
      <group position={[1.95, floorY, 0]}>
        {/* Pedestal indikator hijau */}
        <mesh position={[0, 0.06, 0]}>
          <boxGeometry args={[2.8, 0.1, 2.0]} />
          <meshStandardMaterial color={V55_COLORS.okBright} roughness={0.45} />
        </mesh>

        {/* Kolom beton utuh padat */}
        <mesh position={[-0.36, 2.32, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.48, 4.56, 1.48]} />
          <meshStandardMaterial map={concreteTex} roughness={0.82} />
        </mesh>

        {/* Pipa PVC di luar kolom + boks shaft gipsum putih bersih */}
        <PvcPipe3Inch height={4.68} radius={0.3} position={[0.78, 2.38, 0]} />
        {/* Boks gipsum setengah cutaway agar pipa tetap terlihat jelas saat orbit */}
        <mesh position={[1.28, 2.32, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.09, 4.56, 1.02]} />
          <meshStandardMaterial map={gypsumTex} roughness={0.72} />
        </mesh>
        <mesh position={[0.84, 2.32, -0.48]} castShadow receiveShadow>
          <boxGeometry args={[0.96, 4.56, 0.09]} />
          <meshStandardMaterial map={gypsumTex} roughness={0.72} />
        </mesh>
        {/* Top cap rapi */}
        <mesh position={[0.84, 4.64, 0]} castShadow>
          <boxGeometry args={[1.02, 0.1, 1.06]} />
          <meshStandardMaterial color={V55_COLORS.okBright} roughness={0.45} />
        </mesh>

        {/* Klem besi */}
        {[1.1, 2.4, 3.7].map((cy, i) => (
          <mesh key={i} position={[0.78, cy, 0]}>
            <torusGeometry args={[0.34, 0.04, 10, 22]} />
            <meshStandardMaterial color={V55_COLORS.clampMetal} roughness={0.32} metalness={0.78} />
          </mesh>
        ))}

        {/* Tanda centang ✓ 3D hijau melayang lembut */}
        <group position={[0.1, 5.15 + Math.sin(frame * 0.1 + 1.2) * 0.08, 0]}>
          <mesh position={[-0.22, -0.1, 0]} rotation={[0, 0, -Math.PI / 4]} castShadow>
            <boxGeometry args={[0.46, 0.2, 0.16]} />
            <meshStandardMaterial color={V55_COLORS.okBright} emissive="#166534" emissiveIntensity={0.22} />
          </mesh>
          <mesh position={[0.2, 0.08, 0]} rotation={[0, 0, Math.PI / 4]} castShadow>
            <boxGeometry args={[0.86, 0.2, 0.16]} />
            <meshStandardMaterial color={V55_COLORS.okBright} emissive="#166534" emissiveIntensity={0.22} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
