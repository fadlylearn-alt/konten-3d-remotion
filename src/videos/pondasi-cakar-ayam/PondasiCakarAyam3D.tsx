import React from 'react';
import { useCurrentFrame } from 'remotion';

/** Palet kanal — konsisten dengan episode 26–28. */
export const PONDASI_COLORS = {
  mud: '#4A3728',
  mudDeep: '#2E2219',
  water: '#3F5C4C',
  slab: '#C9CDD2',
  slabEdge: '#9AA0A6',
  pipe: '#B7BCC1',
  pipeEdge: '#8A8F94',
  yellow: '#FACC15',
  red: '#EF4444',
  green: '#10B981',
  amber: '#F59E0B',
  sky: '#7DD3FC',
  ink: '#0F172A',
} as const;

export const SLAB_TOP_Y = 0;
export const SLAB_THICKNESS = 0.42;
export const PIPE_TOP_Y = SLAB_TOP_Y - SLAB_THICKNESS;
export const PIPE_RADIUS = 0.4;
export const PIPE_HEIGHT = 3.1;

type Vec3 = [number, number, number];

/* ------------------------------------------------------------------ */
/* Tanah rawa: blok lumpur + genangan air keruh di pinggir             */
/* ------------------------------------------------------------------ */
export const SwampGround3D: React.FC<{ puddle?: boolean; mudSize?: number }> = ({
  puddle = true,
  mudSize = 22,
}) => {
  const frame = useCurrentFrame();
  const shimmer = 0.35 + Math.sin(frame * 0.08) * 0.06;

  return (
    <group>
      {/* Cutaway: blok lumpur kiri & kanan dipisah agar pipa di tengah terlihat */}
      <mesh position={[-(mudSize / 2 + 4.5) / 2 - 0.6, -1.6, 0]}>
        <boxGeometry args={[mudSize / 2 - 4.5, 3.2, 14]} />
        <meshStandardMaterial color={PONDASI_COLORS.mud} flatShading roughness={0.95} />
      </mesh>
      <mesh position={[(mudSize / 2 + 4.5) / 2 + 0.6, -1.6, 0]}>
        <boxGeometry args={[mudSize / 2 - 4.5, 3.2, 14]} />
        <meshStandardMaterial color={PONDASI_COLORS.mud} flatShading roughness={0.95} />
      </mesh>

      {/* Blok belakang menutup sisi -Z */}
      <mesh position={[0, -1.6, -5.35]}>
        <boxGeometry args={[9.0, 3.2, 3.3]} />
        <meshStandardMaterial color={PONDASI_COLORS.mud} flatShading roughness={0.95} />
      </mesh>

      {/* Dasar galian (potongan) */}
      <mesh position={[0, -3.35, 0]}>
        <boxGeometry args={[9.0, 0.3, 6.6]} />
        <meshStandardMaterial color={PONDASI_COLORS.mudDeep} flatShading roughness={1} />
      </mesh>

      {/* Dinding galian: tekstur lumpur lebih gelap di dalam potongan */}
      <mesh position={[-4.55, -1.6, 0]}>
        <boxGeometry args={[0.12, 3.2, 6.6]} />
        <meshStandardMaterial color={PONDASI_COLORS.mudDeep} flatShading roughness={1} />
      </mesh>
      <mesh position={[4.55, -1.6, 0]}>
        <boxGeometry args={[0.12, 3.2, 6.6]} />
        <meshStandardMaterial color={PONDASI_COLORS.mudDeep} flatShading roughness={1} />
      </mesh>

      {/* Permukaan rawa di blok kiri & kanan */}
      {[
        [-(mudSize / 2 + 4.5) / 2 - 0.6, mudSize / 2 - 4.5],
        [(mudSize / 2 + 4.5) / 2 + 0.6, mudSize / 2 - 4.5],
      ].map(([cx, w], i) => (
        <mesh key={`surface-${i}`} position={[cx, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[w, 14]} />
          <meshStandardMaterial color="#54402F" flatShading roughness={0.7} />
        </mesh>
      ))}

      {/* Permukaan lumpur di blok belakang */}
      <mesh position={[0, -0.02, -5.35]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9.0, 3.3]} />
        <meshStandardMaterial color="#54402F" flatShading roughness={0.7} />
      </mesh>

      {puddle && (
        <>
          <mesh position={[-7.4, 0.01, 3.4]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[2.1, 24]} />
            <meshStandardMaterial
              color={PONDASI_COLORS.water}
              transparent
              opacity={shimmer}
              roughness={0.25}
              metalness={0.15}
            />
          </mesh>
          <mesh position={[7.0, 0.01, -3.6]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[1.6, 22]} />
            <meshStandardMaterial
              color={PONDASI_COLORS.water}
              transparent
              opacity={shimmer * 0.9}
              roughness={0.25}
            />
          </mesh>
        </>
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Pelat beton jalan / landasan                                        */
/* ------------------------------------------------------------------ */
export interface ConcreteSlabProps {
  position?: Vec3;
  rotationZ?: number;
  width?: number;
  depth?: number;
  showRoadMarking?: boolean;
  tone?: 'good' | 'bad';
}

export const ConcreteSlab3D: React.FC<ConcreteSlabProps> = ({
  position = [0, SLAB_TOP_Y, 0],
  rotationZ = 0,
  width = 9.4,
  depth = 6.4,
  showRoadMarking = true,
  tone = 'good',
}) => {
  const body = tone === 'good' ? PONDASI_COLORS.slab : '#B9AFA6';

  return (
    <group position={position} rotation={[0, 0, rotationZ]}>
      <mesh>
        <boxGeometry args={[width, SLAB_THICKNESS, depth]} />
        <meshStandardMaterial color={body} flatShading roughness={0.85} />
      </mesh>

      {/* Tepi pelat lebih gelap supaya ketebalan terbaca */}
      <mesh position={[0, -SLAB_THICKNESS / 2 + 0.02, 0]}>
        <boxGeometry args={[width + 0.06, 0.12, depth + 0.06]} />
        <meshStandardMaterial color={PONDASI_COLORS.slabEdge} flatShading />
      </mesh>

      {showRoadMarking && (
        <>
          {[-2.3, 0, 2.3].map((x, i) => (
            <mesh key={`mark-${i}`} position={[x, SLAB_THICKNESS / 2 + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.16, depth * 0.82]} />
              <meshStandardMaterial color="#EAB308" transparent opacity={0.75} />
            </mesh>
          ))}
          <mesh position={[0, SLAB_THICKNESS / 2 + 0.012, depth / 2 - 0.25]}>
            <boxGeometry args={[width * 0.94, 0.03, 0.22]} />
            <meshStandardMaterial color="#F8FAFC" transparent opacity={0.7} />
          </mesh>
        </>
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Deretan pipa beton vertikal (cakar ayam)                            */
/* ------------------------------------------------------------------ */
export interface CakarPipesProps {
  baseY?: number;
  rows?: number;
  cols?: number;
  spacingX?: number;
  spacingZ?: number;
  height?: number;
  highlight?: boolean;
  progress?: number;
}

export const CakarPipes3D: React.FC<CakarPipesProps> = ({
  baseY = PIPE_TOP_Y,
  rows = 4,
  cols = 6,
  spacingX = 1.42,
  spacingZ = 1.35,
  height = PIPE_HEIGHT,
  highlight = false,
  progress = 1,
}) => {
  const total = rows * cols;
  const visible = Math.ceil(total * Math.min(1, Math.max(0, progress)));

  const pipes: React.ReactNode[] = [];
  let built = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      built++;
      if (built > visible) continue;
      const x = (c - (cols - 1) / 2) * spacingX;
      const z = (r - (rows - 1) / 2) * spacingZ;
      pipes.push(
        <group key={`pipe-${idx}`} position={[x, baseY - height / 2, z]}>
          <mesh>
            <cylinderGeometry args={[PIPE_RADIUS, PIPE_RADIUS, height, 14, 1, true]} />
            <meshStandardMaterial
              color={highlight ? '#CFE4F2' : PONDASI_COLORS.pipe}
              flatShading
              roughness={0.9}
              side={2}
              emissive={highlight ? '#38BDF8' : '#000000'}
              emissiveIntensity={highlight ? 0.22 : 0}
            />
          </mesh>
          {/* cincin atas pipa */}
          <mesh position={[0, height / 2 - 0.05, 0]}>
            <torusGeometry args={[PIPE_RADIUS, 0.05, 6, 16]} />
            <meshStandardMaterial color={PONDASI_COLORS.pipeEdge} flatShading />
          </mesh>
        </group>
      );
    }
  }
  return <group>{pipes}</group>;
};

/* ------------------------------------------------------------------ */
/* Tiga pipa close-up untuk scene efek jepitan                         */
/* ------------------------------------------------------------------ */
export interface PipeTrioProps {
  baseY?: number;
  spacing?: number;
  glow?: number;
  squeeze?: number;
}

export const PipeTrio3D: React.FC<PipeTrioProps> = ({
  baseY = -0.2,
  spacing = 1.55,
  glow = 0,
  squeeze = 0,
}) => {
  const xs = [-spacing, 0, spacing];
  return (
    <group>
      {xs.map((x, i) => (
        <group key={`trio-${i}`} position={[x, baseY - PIPE_HEIGHT / 2 + 0.4, 0]}>
          <mesh scale={[1 + squeeze * 0.04, 1, 1 + squeeze * 0.04]}>
            <cylinderGeometry args={[PIPE_RADIUS * 1.15, PIPE_RADIUS * 1.15, PIPE_HEIGHT, 18, 1, true]} />
            <meshStandardMaterial
              color="#C3C8CD"
              flatShading
              roughness={0.88}
              side={2}
              emissive={PONDASI_COLORS.green}
              emissiveIntensity={glow * 0.28}
            />
          </mesh>
          {/* dinding pipa terlihat dari potongan */}
          <mesh position={[0, -PIPE_HEIGHT / 2 + 0.06, 0]}>
            <torusGeometry args={[PIPE_RADIUS * 1.15, 0.1, 8, 20]} />
            <meshStandardMaterial color={PONDASI_COLORS.pipeEdge} flatShading />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Panah beban & panah tekanan                                         */
/* ------------------------------------------------------------------ */
export interface Arrow3DProps {
  position: Vec3;
  direction?: 'down' | 'up' | 'left' | 'right';
  color?: string;
  scale?: number;
  length?: number;
  opacity?: number;
}

export const Arrow3D: React.FC<Arrow3DProps> = ({
  position,
  direction = 'down',
  color = PONDASI_COLORS.red,
  scale = 1,
  length = 1.5,
  opacity = 1,
}) => {
  const shaft = length;
  const rot: Vec3 =
    direction === 'down'
      ? [Math.PI, 0, 0]
      : direction === 'up'
      ? [0, 0, 0]
      : direction === 'left'
      ? [0, 0, Math.PI / 2]
      : [0, 0, -Math.PI / 2];

  return (
    <group position={position} rotation={rot} scale={scale}>
      <mesh position={[0, shaft * 0.32, 0]}>
        <boxGeometry args={[0.16, shaft * 0.62, 0.16]} />
        <meshStandardMaterial color={color} flatShading transparent opacity={opacity} />
      </mesh>
      <mesh position={[0, shaft * 0.72, 0]}>
        <coneGeometry args={[0.28, 0.5, 4]} />
        <meshStandardMaterial color={color} flatShading transparent opacity={opacity} />
      </mesh>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Panah jepitan ganda (dalam + luar pipa)                             */
/* ------------------------------------------------------------------ */
export const ClampArrowPair3D: React.FC<{
  x: number;
  y: number;
  progress: number;
  frame: number;
}> = ({ x, y, progress, frame }) => {
  const pulse = 0.9 + Math.sin(frame * 0.22) * 0.1;
  if (progress <= 0.01) return null;
  const travel = 0.5 * (1 - progress);
  const opacity = Math.min(1, progress * 1.4);

  return (
    <group position={[x, y, 0]}>
      {/* dari dalam pipa, mendorong keluar */}
      <group position={[-0.3 - travel, 0.5, 0]}>
        <Arrow3D position={[0, 0, 0]} direction="left" color={PONDASI_COLORS.amber} scale={0.6 * pulse} length={0.85} opacity={opacity} />
      </group>
      <group position={[0.3 + travel, -0.5, 0]}>
        <Arrow3D position={[0, 0, 0]} direction="right" color={PONDASI_COLORS.amber} scale={0.6 * pulse} length={0.85} opacity={opacity} />
      </group>
      {/* dari luar pipa, mendorong masuk */}
      <group position={[-1.0 + travel, -0.5, 0]}>
        <Arrow3D position={[0, 0, 0]} direction="right" color={PONDASI_COLORS.green} scale={0.6 * pulse} length={0.85} opacity={opacity} />
      </group>
      <group position={[1.0 - travel, 0.5, 0]}>
        <Arrow3D position={[0, 0, 0]} direction="left" color={PONDASI_COLORS.green} scale={0.6 * pulse} length={0.85} opacity={opacity} />
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Tanda tanya 3D di lumpur                                            */
/* ------------------------------------------------------------------ */
export const QuestionMark3D: React.FC<{ position: Vec3; scale?: number; rotationY?: number }> = ({
  position,
  scale = 1,
  rotationY = 0,
}) => (
  <group position={position} scale={scale} rotation={[0, rotationY, 0]}>
    <mesh rotation={[0, 0, Math.PI]}>
      <torusGeometry args={[0.3, 0.12, 8, 18, Math.PI * 1.35]} />
      <meshStandardMaterial color={PONDASI_COLORS.yellow} emissive="#CA8A04" emissiveIntensity={0.5} flatShading />
    </mesh>
    <mesh position={[0.05, -0.42, 0]}>
      <boxGeometry args={[0.16, 0.26, 0.16]} />
      <meshStandardMaterial color={PONDASI_COLORS.yellow} emissive="#CA8A04" emissiveIntensity={0.5} flatShading />
    </mesh>
    <mesh position={[0.05, -0.72, 0]}>
      <sphereGeometry args={[0.1, 10, 10]} />
      <meshStandardMaterial color={PONDASI_COLORS.yellow} emissive="#CA8A04" emissiveIntensity={0.5} flatShading />
    </mesh>
  </group>
);

/* ------------------------------------------------------------------ */
/* Tiang pancang panjang yang disilang (biaya mahal)                   */
/* ------------------------------------------------------------------ */
export const CrossedPile3D: React.FC<{ position: Vec3; scale?: number; opacity?: number }> = ({
  position,
  scale = 1,
  opacity = 1,
}) => (
  <group position={position} scale={scale}>
    <mesh position={[0, 1.9, 0]}>
      <cylinderGeometry args={[0.26, 0.2, 11.5, 10]} />
      <meshStandardMaterial color="#64748B" flatShading transparent opacity={opacity * 0.85} />
    </mesh>
    {opacity > 0.15 && (
      <group position={[0, 2.6, 0.5]}>
        <mesh rotation={[0, 0, 0.78]}>
          <boxGeometry args={[0.24, 2.4, 0.24]} />
          <meshStandardMaterial color={PONDASI_COLORS.red} emissive="#991B1B" emissiveIntensity={0.55} flatShading />
        </mesh>
        <mesh rotation={[0, 0, -0.78]}>
          <boxGeometry args={[0.24, 2.4, 0.24]} />
          <meshStandardMaterial color={PONDASI_COLORS.red} emissive="#991B1B" emissiveIntensity={0.55} flatShading />
        </mesh>
      </group>
    )}
  </group>
);

/* ------------------------------------------------------------------ */
/* Pesawat kartun sederhana                                            */
/* ------------------------------------------------------------------ */
export const Airplane3D: React.FC<{
  position: Vec3;
  rotationY?: number;
  rotationZ?: number;
  scale?: number;
  opacity?: number;
}> = ({ position, rotationY = 0, rotationZ = 0, scale = 1, opacity = 1 }) => (
  <group position={position} rotation={[0, rotationY, rotationZ]} scale={scale}>
    {/* badan */}
    <mesh rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.42, 0.32, 3.4, 12]} />
      <meshStandardMaterial color="#F8FAFC" flatShading metalness={0.1} roughness={0.6} transparent opacity={opacity} />
    </mesh>
    {/* hidung */}
    <mesh position={[1.85, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
      <coneGeometry args={[0.42, 0.7, 12]} />
      <meshStandardMaterial color="#E2E8F0" flatShading transparent opacity={opacity} />
    </mesh>
    {/* sayap */}
    <mesh position={[0.1, -0.05, 0]}>
      <boxGeometry args={[0.9, 0.1, 5.2]} />
      <meshStandardMaterial color="#E2E8F0" flatShading transparent opacity={opacity} />
    </mesh>
    {/* ekor */}
    <mesh position={[-1.4, 0.02, 0]}>
      <boxGeometry args={[0.7, 0.08, 1.9]} />
      <meshStandardMaterial color="#E2E8F0" flatShading transparent opacity={opacity} />
    </mesh>
    <mesh position={[-1.5, 0.5, 0]}>
      <boxGeometry args={[0.5, 0.9, 0.09]} />
      <meshStandardMaterial color="#F87171" flatShading transparent opacity={opacity} />
    </mesh>
    {/* jendela */}
    {[-0.9, -0.3, 0.3, 0.9].map((x, i) => (
      <mesh key={`win-${i}`} position={[x, 0.2, 0.33]}>
        <boxGeometry args={[0.18, 0.16, 0.04]} />
        <meshStandardMaterial color="#0EA5E9" emissive="#0284C7" emissiveIntensity={0.5} transparent opacity={opacity} />
      </mesh>
    ))}
  </group>
);

/* ------------------------------------------------------------------ */
/* Truk dump kartun                                                    */
/* ------------------------------------------------------------------ */
export const DumpTruck3D: React.FC<{ position: Vec3; rotationY?: number; scale?: number }> = ({
  position,
  rotationY = 0,
  scale = 1,
}) => (
  <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
    <mesh position={[-0.5, 0.42, 0]}>
      <boxGeometry args={[1.8, 0.75, 1.05]} />
      <meshStandardMaterial color="#F59E0B" flatShading />
    </mesh>
    <mesh position={[0.85, 0.38, 0]}>
      <boxGeometry args={[0.95, 0.7, 1.0]} />
      <meshStandardMaterial color="#FBBF24" flatShading />
    </mesh>
    <mesh position={[1.28, 0.5, 0]}>
      <boxGeometry args={[0.2, 0.34, 0.86]} />
      <meshStandardMaterial color="#0EA5E9" emissive="#0284C7" emissiveIntensity={0.35} />
    </mesh>
    {[
      [0.62, 0.16, 0.56],
      [0.62, 0.16, -0.56],
      [-0.95, 0.16, 0.56],
      [-0.95, 0.16, -0.56],
    ].map((p, i) => (
      <mesh key={`wheel-${i}`} position={[p[0], p[1], p[2]]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 0.18, 12]} />
        <meshStandardMaterial color="#1F2937" flatShading />
      </mesh>
    ))}
  </group>
);

/* ------------------------------------------------------------------ */
/* Cincin distribusi beban & centang akhir                             */
/* ------------------------------------------------------------------ */
export const LoadRing3D: React.FC<{ y?: number; radius?: number; progress: number; frame: number }> = ({
  y = 0.28,
  radius = 4.4,
  progress,
  frame,
}) => {
  if (progress <= 0.01) return null;
  const pulse = 1 + Math.sin(frame * 0.12) * 0.03;
  return (
    <group position={[0, y, 0]} scale={[progress * pulse, 1, progress * pulse]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius, 0.09, 8, 48]} />
        <meshStandardMaterial color={PONDASI_COLORS.green} emissive="#059669" emissiveIntensity={0.6} flatShading />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius - 0.7, radius - 0.1, 48]} />
        <meshStandardMaterial color={PONDASI_COLORS.green} transparent opacity={0.14} side={2} />
      </mesh>
    </group>
  );
};

export const Checkmark3D: React.FC<{ position: Vec3; scale: number }> = ({ position, scale }) => {
  if (scale <= 0.02) return null;
  return (
    <group position={position} scale={scale}>
      <mesh position={[-0.22, -0.08, 0]} rotation={[0, 0, -0.78]}>
        <boxGeometry args={[0.24, 0.56, 0.24]} />
        <meshStandardMaterial color={PONDASI_COLORS.green} emissive="#059669" emissiveIntensity={0.65} flatShading />
      </mesh>
      <mesh position={[0.24, 0.14, 0]} rotation={[0, 0, 0.65]}>
        <boxGeometry args={[0.24, 1.05, 0.24]} />
        <meshStandardMaterial color={PONDASI_COLORS.green} emissive="#059669" emissiveIntensity={0.65} flatShading />
      </mesh>
    </group>
  );
};
