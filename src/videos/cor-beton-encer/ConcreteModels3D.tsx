import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Easing, interpolate } from 'remotion';
import {
  getDenseConcreteTexture,
  getFormworkWoodTexture,
  getGravelTexture,
  getLiquidConcreteTexture,
  getPorousConcreteTexture,
  getRebarTexture,
  getStudioFloorTexture,
  V50_COLORS,
} from './textures';
import { V50_CUES, V50_SCENES } from './timeline';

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

export const StudioFloor: React.FC<{ y?: number; size?: number }> = ({ y = 0, size = 56 }) => {
  const floorTex = getStudioFloorTexture();
  return (
    <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[size, size]} />
      <meshStandardMaterial map={floorTex} color="#FFFFFF" roughness={0.9} metalness={0.02} />
    </mesh>
  );
};

/* ------------------------------------------------------------------ */
/* Helper: Jaring besi tulangan pelat dak 3D                          */
/* ------------------------------------------------------------------ */
const RebarMesh3D: React.FC<{ width: number; depth: number; y: number; barsX?: number; barsZ?: number }> = ({
  width,
  depth,
  y,
  barsX = 6,
  barsZ = 5,
}) => {
  const rebarTex = getRebarTexture();
  return (
    <group position={[0, y, 0]}>
      {Array.from({ length: barsZ }).map((_, i) => {
        const z = -depth * 0.42 + (depth * 0.84 * i) / Math.max(1, barsZ - 1);
        return (
          <mesh key={`x-${i}`} position={[0, 0, z]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.048, 0.048, width, 10]} />
            <meshStandardMaterial map={rebarTex} color={V50_COLORS.rebarSteel} roughness={0.38} metalness={0.78} />
          </mesh>
        );
      })}
      {Array.from({ length: barsX }).map((_, i) => {
        const x = -width * 0.42 + (width * 0.84 * i) / Math.max(1, barsX - 1);
        return (
          <mesh key={`z-${i}`} position={[x, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.048, 0.048, depth, 10]} />
            <meshStandardMaterial map={rebarTex} color={V50_COLORS.rebarSteel} roughness={0.38} metalness={0.78} />
          </mesh>
        );
      })}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Helper: Kumpulan lubang/pori 3D di sisi beton keropos ("wafer")    */
/* ------------------------------------------------------------------ */
const VoidPits3D: React.FC<{
  seed: number;
  count: number;
  width: number;
  height: number;
  zFace: number;
  xFace?: number;
  isSideX?: boolean;
}> = ({ seed, count, width, height, zFace, xFace = 0, isSideX = false }) => {
  const pits = useMemo(() => {
    const r = seededRand(seed);
    return Array.from({ length: count }).map(() => ({
      u: (r() - 0.5) * width * 0.88,
      v: (r() - 0.5) * height * 0.82,
      rad: 0.075 + r() * 0.145,
      scaleY: 0.72 + r() * 0.45,
    }));
  }, [seed, count, width, height]);

  return (
    <group>
      {pits.map((p, i) => (
        <mesh
          key={i}
          position={isSideX ? [xFace, p.v, p.u] : [p.u, p.v, zFace]}
          rotation={isSideX ? [0, Math.PI / 2, 0] : [0, 0, 0]}
          scale={[1, p.scaleY, 0.35]}
        >
          <sphereGeometry args={[p.rad, 10, 8]} />
          <meshStandardMaterial color={V50_COLORS.cavityDeep} roughness={0.95} metalness={0.05} />
        </mesh>
      ))}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 1: Hook Isometrik Coran Encer + Buka Bekisting Keropos Wafer */
/* ------------------------------------------------------------------ */
export const S1HookPourDiorama3D: React.FC<{ frame: number }> = ({ frame }) => {
  const woodTex = getFormworkWoodTexture();
  const liquidTex = getLiquidConcreteTexture();
  const gravelTex = getGravelTexture();
  const porousTex = getPorousConcreteTexture();

  const pourT = ease(frame, 0, V50_CUES.S1_POUR_END);
  const stripT = ease(frame, V50_CUES.S1_STRIP_START, V50_CUES.S1_STRIP_END);
  const pouringActive = frame < V50_CUES.S1_POUR_END + 6;
  const fillLevel = 0.55 + pourT * 1.1; // up to 1.65 height
  const waveAmp = pouringActive ? 0.06 : 0.02;
  const waveOffset = Math.sin(frame * 0.32) * waveAmp;

  // Front & right timber boards slide away dramatically
  const frontSlideZ = 2.15 + stripT * 3.8;
  const frontTiltX = stripT * 0.95;
  const frontDropY = -stripT * 0.85;
  const rightSlideX = 2.68 + stripT * 3.2;
  const rightTiltZ = -stripT * 0.72;

  // Pebbles settled at the bottom
  const bottomPebbles = useMemo(() => {
    const r = seededRand(5101);
    return Array.from({ length: 24 }).map(() => ({
      x: (r() - 0.5) * 4.5,
      z: (r() - 0.5) * 3.6,
      rad: 0.1 + r() * 0.1,
    }));
  }, []);

  // Concrete splash drops from chute
  const streamOpacity = pouringActive ? 1 : Math.max(0, 1 - (frame - V50_CUES.S1_POUR_END) / 10);

  return (
    <group position={[0, 0.0, 0]}>
      <StudioFloor />

      {/* Plinth dasar studio */}
      <mesh position={[0, 0.14, 0]} receiveShadow castShadow>
        <boxGeometry args={[6.4, 0.28, 5.2]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.7} />
      </mesh>

      {/* Pelat dasar beton bekisting */}
      <group position={[0, 0.28, 0]}>
        {/* Papan dasar */}
        <mesh position={[0, 0.08, 0]} receiveShadow castShadow>
          <boxGeometry args={[5.5, 0.16, 4.4]} />
          <meshStandardMaterial map={woodTex} color="#FFFFFF" roughness={0.78} />
        </mesh>

        {/* Papan belakang (tetap) */}
        <mesh position={[0, 1.12, -2.14]} receiveShadow castShadow>
          <boxGeometry args={[5.5, 1.96, 0.16]} />
          <meshStandardMaterial map={woodTex} color="#FFFFFF" roughness={0.78} />
        </mesh>
        {/* Papan kiri (tetap) */}
        <mesh position={[-2.68, 1.12, 0]} receiveShadow castShadow>
          <boxGeometry args={[0.16, 1.96, 4.4]} />
          <meshStandardMaterial map={woodTex} color="#FFFFFF" roughness={0.78} />
        </mesh>

        {/* Lapisan kerikil tenggelam di dasar coran (segregasi!) */}
        <mesh position={[0, 0.32, 0]} receiveShadow castShadow>
          <boxGeometry args={[5.18, 0.32, 4.08]} />
          <meshStandardMaterial map={gravelTex} roughness={0.92} />
        </mesh>
        {bottomPebbles.map((p, i) => (
          <mesh key={i} position={[p.x, 0.48, p.z]} scale={[1.2, 0.72, 1.0]}>
            <dodecahedronGeometry args={[p.rad, 0]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#64748B' : '#94A3B8'} roughness={0.85} />
          </mesh>
        ))}

        {/* Besi tulangan terlihat menembus sisi cutaway */}
        <RebarMesh3D width={5.32} depth={4.24} y={0.62} barsX={6} barsZ={5} />

        {/* Badan beton keropos berongga di balik papan bekisting */}
        <mesh position={[0, 0.16 + fillLevel * 0.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.18, fillLevel, 4.08]} />
          <meshStandardMaterial
            map={stripT > 0.15 ? porousTex : liquidTex}
            color={stripT > 0.15 ? '#CBD5E1' : '#94A3B8'}
            roughness={stripT > 0.15 ? 0.92 : 0.25}
          />
        </mesh>

        {/* Pori-pori 3D dramatis terlihat jelas begitu papan bekisting dibuka! */}
        {stripT > 0.08 && (
          <group position={[0, 0.16 + fillLevel * 0.5, 0]}>
            <VoidPits3D seed={5111} count={34} width={5.0} height={fillLevel} zFace={2.05} />
            <VoidPits3D seed={5122} count={26} width={3.9} height={fillLevel} zFace={0} xFace={2.6} isSideX />
          </group>
        )}

        {/* Lapisan air menggenang berkilau ("bleeding / kuah soto") di permukaan atas */}
        <mesh position={[0, 0.18 + fillLevel + waveOffset, 0]} receiveShadow>
          <boxGeometry args={[5.16, 0.09, 4.06]} />
          <meshStandardMaterial
            color={V50_COLORS.waterBright}
            transparent
            opacity={0.72}
            roughness={0.08}
            metalness={0.18}
          />
        </mesh>
        {/* Gelombang riak permukaan kuah soto */}
        {[0.55, 1.05, 1.55].map((rad, idx) => {
          const pulse = ((frame * 0.045 + idx * 0.34) % 1);
          return (
            <mesh
              key={idx}
              position={[-0.35, 0.24 + fillLevel + waveOffset, -0.25]}
              rotation={[-Math.PI / 2, 0, 0]}
              scale={[1 + pulse * 1.4, 1 + pulse * 1.4, 1]}
            >
              <ringGeometry args={[rad * 0.72, rad * 0.8, 28]} />
              <meshBasicMaterial color="#E0F2FE" transparent opacity={(1 - pulse) * 0.65} />
            </mesh>
          );
        })}

        {/* Papan bekisting depan yang terbuka mendadak saat "keropos kayak wafer!" */}
        <group
          position={[0, 1.12 + frontDropY, frontSlideZ]}
          rotation={[frontTiltX, 0, 0]}
        >
          <mesh castShadow receiveShadow>
            <boxGeometry args={[5.5, 1.96, 0.16]} />
            <meshStandardMaterial map={woodTex} color="#FFFFFF" roughness={0.78} />
          </mesh>
          {[-1.8, 0, 1.8].map((bx, i) => (
            <mesh key={i} position={[bx, 0, 0.12]} castShadow>
              <boxGeometry args={[0.18, 2.04, 0.12]} />
              <meshStandardMaterial color={V50_COLORS.woodDark} roughness={0.85} />
            </mesh>
          ))}
        </group>

        {/* Papan bekisting kanan yang membuka ke samping */}
        <group
          position={[rightSlideX, 1.12 + frontDropY * 0.6, 0]}
          rotation={[0, 0, rightTiltZ]}
        >
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.16, 1.96, 4.4]} />
            <meshStandardMaterial map={woodTex} color="#FFFFFF" roughness={0.78} />
          </mesh>
          {[-1.3, 0, 1.3].map((bz, i) => (
            <mesh key={i} position={[0.12, 0, bz]} castShadow>
              <boxGeometry args={[0.12, 2.04, 0.18]} />
              <meshStandardMaterial color={V50_COLORS.woodDark} roughness={0.85} />
            </mesh>
          ))}
        </group>
      </group>

      {/* Talang cor miring menuang beton encer "kuah soto" */}
      <group position={[-2.1, 3.65, -0.25]} rotation={[0, 0, -0.46]}>
        <mesh castShadow>
          <boxGeometry args={[2.8, 0.12, 0.96]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.35} metalness={0.68} />
        </mesh>
        <mesh position={[0, 0.24, -0.44]} castShadow>
          <boxGeometry args={[2.8, 0.44, 0.08]} />
          <meshStandardMaterial color="#64748B" roughness={0.38} metalness={0.7} />
        </mesh>
        <mesh position={[0, 0.24, 0.44]} castShadow>
          <boxGeometry args={[2.8, 0.44, 0.08]} />
          <meshStandardMaterial color="#64748B" roughness={0.38} metalness={0.7} />
        </mesh>
        {/* Aliran coran cair di atas talang */}
        <mesh position={[0.15, 0.14, 0]}>
          <boxGeometry args={[2.5, 0.14, 0.78]} />
          <meshStandardMaterial map={liquidTex} color="#7DD3FC" roughness={0.12} metalness={0.18} />
        </mesh>
      </group>

      {/* Pancuran coran encer jatuh bebas ke dalam cetakan */}
      {streamOpacity > 0.02 && (
        <group position={[-0.62, 2.45, -0.25]}>
          <mesh position={[0, 0, 0]} rotation={[0, 0, 0.14]}>
            <cylinderGeometry args={[0.24, 0.34, 1.85, 16]} />
            <meshStandardMaterial
              map={liquidTex}
              color="#94A3B8"
              transparent
              opacity={0.9 * streamOpacity}
              roughness={0.1}
              metalness={0.15}
            />
          </mesh>
          <mesh position={[0.04, 0.05, 0.08]} rotation={[0, 0, 0.16]}>
            <cylinderGeometry args={[0.12, 0.2, 1.8, 12]} />
            <meshStandardMaterial
              color={V50_COLORS.waterBright}
              transparent
              opacity={0.72 * streamOpacity}
              roughness={0.05}
            />
          </mesh>
        </group>
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 2: Selang Air Guyur Adukan + Freeze-Frame Meme #1            */
/* ------------------------------------------------------------------ */
export const S2MemeHoseScene3D: React.FC<{ frame: number }> = ({ frame }) => {
  const woodTex = getFormworkWoodTexture();
  const liquidTex = getLiquidConcreteTexture();
  const isFreeze = frame >= V50_CUES.S2_MEME_SNAP && frame < V50_CUES.S2_FREEZE_END;
  const animF = isFreeze ? V50_CUES.S2_MEME_SNAP : frame;

  const waterRise = ease(animF, V50_SCENES.S2_MEME_HOSE.start, V50_CUES.S2_MEME_SNAP, 0.65, 1.38);
  const ripplePulse = (animF * 0.065) % 1;

  // Splashing droplets around impact point
  const splashes = useMemo(() => {
    const r = seededRand(5201);
    return Array.from({ length: 16 }).map(() => ({
      ang: r() * Math.PI * 2,
      spd: 0.45 + r() * 0.85,
      h: 0.4 + r() * 0.65,
      phase: r(),
      rad: 0.045 + r() * 0.05,
    }));
  }, []);

  return (
    <group>
      <StudioFloor />

      {/* Bak adukan coran penuh air ("kuah soto") */}
      <group position={[0, 0.0, 0]}>
        {/* Dinding bak kayu/baja */}
        <mesh position={[0, 0.14, 0]} receiveShadow castShadow>
          <boxGeometry args={[5.4, 0.28, 4.4]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.96, -2.06]} castShadow receiveShadow>
          <boxGeometry args={[5.2, 1.62, 0.22]} />
          <meshStandardMaterial map={woodTex} roughness={0.76} />
        </mesh>
        <mesh position={[0, 0.96, 2.06]} castShadow receiveShadow>
          <boxGeometry args={[5.2, 1.62, 0.22]} />
          <meshStandardMaterial map={woodTex} roughness={0.76} />
        </mesh>
        <mesh position={[-2.5, 0.96, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.22, 1.62, 4.34]} />
          <meshStandardMaterial map={woodTex} roughness={0.76} />
        </mesh>
        <mesh position={[2.5, 0.96, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.22, 1.62, 4.34]} />
          <meshStandardMaterial map={woodTex} roughness={0.76} />
        </mesh>

        {/* Isi beton cair kuah soto */}
        <mesh position={[0, 0.28 + waterRise * 0.5, 0]} receiveShadow>
          <boxGeometry args={[4.82, waterRise, 3.92]} />
          <meshStandardMaterial map={liquidTex} color="#7B8F9E" roughness={0.14} metalness={0.14} />
        </mesh>
        {/* Permukaan genangan air biru berkilau di atas adukan */}
        <mesh position={[0, 0.30 + waterRise, 0]} receiveShadow>
          <boxGeometry args={[4.8, 0.08, 3.9]} />
          <meshStandardMaterial color={V50_COLORS.waterBright} transparent opacity={0.68} roughness={0.05} metalness={0.22} />
        </mesh>

        {/* Riak konsentris tempat air menghantam */}
        {[0, 0.33, 0.66].map((off, i) => {
          const p = (ripplePulse + off) % 1;
          return (
            <mesh
              key={i}
              position={[0.25, 0.36 + waterRise, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              scale={[1 + p * 2.8, 1 + p * 2.8, 1]}
            >
              <ringGeometry args={[0.38, 0.48, 32]} />
              <meshBasicMaterial color="#E0F2FE" transparent opacity={(1 - p) * 0.85} />
            </mesh>
          );
        })}

        {/* Percikan air dinamis */}
        {splashes.map((s, i) => {
          const t = (animF * 0.06 + s.phase) % 1;
          const dist = 0.25 + t * s.spd * 1.1;
          const y = 0.38 + waterRise + Math.sin(t * Math.PI) * s.h;
          return (
            <mesh key={i} position={[0.25 + Math.cos(s.ang) * dist, y, Math.sin(s.ang) * dist]}>
              <sphereGeometry args={[s.rad, 10, 8]} />
              <meshStandardMaterial color="#BAE6FD" roughness={0.08} transparent opacity={0.9} />
            </mesh>
          );
        })}
      </group>

      {/* Selang air hijau besar mengguyur adukan */}
      <group position={[-1.45, 3.45, 0]} rotation={[0, 0, -0.32]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.28, 0.28, 3.4, 20]} />
          <meshStandardMaterial color={V50_COLORS.pipeGreen} roughness={0.42} metalness={0.08} />
        </mesh>
        {/* Ujung nozzle kuning/perak */}
        <mesh position={[0, -1.78, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.24, 0.38, 20]} />
          <meshStandardMaterial color={V50_COLORS.yellow} roughness={0.32} metalness={0.25} />
        </mesh>
      </group>
      {/* Ujung lengkung selang ke atas kiri */}
      <mesh position={[-2.95, 4.9, 0]} rotation={[0, 0, 0.78]} castShadow>
        <torusGeometry args={[0.92, 0.27, 14, 24, Math.PI * 0.55]} />
        <meshStandardMaterial color={V50_COLORS.pipeGreen} roughness={0.42} />
      </mesh>

      {/* Semburan air deras dari selang ke dalam adukan */}
      <group position={[-0.38, 2.25, 0]} rotation={[0, 0, 0.22]}>
        <mesh>
          <cylinderGeometry args={[0.18, 0.28, 2.2, 18]} />
          <meshStandardMaterial
            color={V50_COLORS.waterBright}
            transparent
            opacity={0.86}
            roughness={0.06}
            metalness={0.18}
          />
        </mesh>
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.1, 0.16, 2.15, 14]} />
          <meshStandardMaterial color="#E0F2FE" transparent opacity={0.92} roughness={0.04} />
        </mesh>
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 3: Macro X-Ray Cross-Section Penguapan Air & Rongga Spons    */
/* ------------------------------------------------------------------ */
export const S3XrayEvapScene3D: React.FC<{ frame: number }> = ({ frame }) => {
  const spreadT = ease(frame, V50_SCENES.S3_XRAY_EVAP.start, V50_CUES.S3_SPREAD_END);
  const evapT = ease(frame, V50_CUES.S3_EVAP_START, V50_SCENES.S4_LOAD_CRACK.start - 18);

  const grains = useMemo(() => {
    const r = seededRand(5301);
    const arr: Array<{ x: number; y: number; z: number; rad: number; isAggregate: boolean }> = [];
    for (let ix = -1; ix <= 1; ix++) {
      for (let iy = -1; iy <= 1; iy++) {
        for (let iz = -1; iz <= 1; iz++) {
          arr.push({
            x: ix * 0.92 + (r() - 0.5) * 0.28,
            y: iy * 0.92 + (r() - 0.5) * 0.28,
            z: iz * 0.85 + (r() - 0.5) * 0.25,
            rad: r() > 0.55 ? 0.34 + r() * 0.08 : 0.21 + r() * 0.07,
            isAggregate: r() > 0.55,
          });
        }
      }
    }
    return arr;
  }, []);

  const waterPores = useMemo(() => {
    const r = seededRand(5322);
    return Array.from({ length: 28 }).map(() => ({
      x: (r() - 0.5) * 3.1,
      y: (r() - 0.5) * 2.9,
      z: (r() - 0.5) * 2.4,
      rad: 0.16 + r() * 0.16,
      delay: r() * 0.42,
      driftX: (r() - 0.5) * 0.45,
    }));
  }, []);

  const steamWisps = useMemo(() => {
    const r = seededRand(5355);
    return Array.from({ length: 18 }).map(() => ({
      x: (r() - 0.5) * 3.1,
      z: (r() - 0.5) * 2.1,
      phase: r(),
      rad: 0.18 + r() * 0.16,
    }));
  }, []);

  const xrayEdgeGeom = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(4.12, 4.12, 3.32)), []);

  return (
    <group position={[0, 2.35, 0]}>
      <StudioFloor y={-2.35} />

      {/* Pedestal X-ray bersih */}
      <mesh position={[0, -2.2, 0]} receiveShadow castShadow>
        <boxGeometry args={[4.4, 0.3, 3.8]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.62} />
      </mesh>

      {/* Kubus X-Ray beton transparan berbingkai rapi */}
      <mesh>
        <boxGeometry args={[4.1, 4.1, 3.3]} />
        <meshStandardMaterial
          color="#94A3B8"
          transparent
          opacity={0.22 + evapT * 0.12}
          roughness={0.28}
          depthWrite={false}
        />
      </mesh>
      {/* Wireframe edge tipis untuk kesan X-ray teknis */}
      <lineSegments geometry={xrayEdgeGeom}>
        <lineBasicMaterial color="#0F172A" transparent opacity={0.48} />
      </lineSegments>

      {/* Butiran semen & kerikil yang makin renggang akibat kelebihan air */}
      {grains.map((g, i) => {
        const push = 1 + spreadT * 0.34;
        return (
          <mesh key={i} position={[g.x * push, g.y * push * 0.96, g.z * push * 0.9]} castShadow>
            {g.isAggregate ? <dodecahedronGeometry args={[g.rad, 0]} /> : <sphereGeometry args={[g.rad, 12, 10]} />}
            <meshStandardMaterial
              color={g.isAggregate ? '#64748B' : '#CBD5E1'}
              roughness={g.isAggregate ? 0.85 : 0.7}
            />
          </mesh>
        );
      })}

      {/* Partikel air biru menguap naik -> meninggalkan rongga gelap berlubang ("spons") */}
      {waterPores.map((w, i) => {
        const localEvap = Math.max(0, Math.min(1, (evapT - w.delay) / (1 - w.delay)));
        const waterY = w.y + localEvap * 3.8;
        const waterOp = Math.max(0, 1 - localEvap * 1.15);
        const voidOp = Math.min(1, localEvap * 2.2);

        return (
          <group key={i}>
            {/* Rongga gelap kosong tertinggal di tempat air menguap */}
            {voidOp > 0.05 && (
              <mesh position={[w.x, w.y, w.z]} scale={0.75 + voidOp * 0.35}>
                <sphereGeometry args={[w.rad * 1.12, 14, 12]} />
                <meshStandardMaterial
                  color="#0F172A"
                  roughness={0.95}
                  metalness={0.05}
                  transparent
                  opacity={voidOp * 0.92}
                />
              </mesh>
            )}
            {/* Tetesan air biru berlebih yang naik menguap */}
            {waterOp > 0.05 && (
              <mesh
                position={[w.x + Math.sin(localEvap * 6 + i) * 0.14 + w.driftX * localEvap, waterY, w.z]}
                scale={0.85 + spreadT * 0.25}
              >
                <sphereGeometry args={[w.rad, 14, 12]} />
                <meshStandardMaterial
                  color={V50_COLORS.waterBright}
                  emissive="#0284C7"
                  emissiveIntensity={0.25}
                  transparent
                  opacity={waterOp * 0.88}
                  roughness={0.08}
                />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Kepulan uap air putih tipis naik ke atas saat penguapan */}
      {evapT > 0.05 &&
        steamWisps.map((s, i) => {
          const p = (frame * 0.032 + s.phase) % 1;
          const y = 2.05 + p * 2.35;
          return (
            <mesh key={i} position={[s.x + Math.sin(p * 6 + i) * 0.18, y, s.z]} scale={0.6 + p * 1.15}>
              <sphereGeometry args={[s.rad, 10, 8]} />
              <meshBasicMaterial color="#FFFFFF" transparent opacity={(1 - p) * evapT * 0.65} />
            </mesh>
          );
        })}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 4: Side Elevation — Beban Tekan, Lendut, Retak & Bocor       */
/* ------------------------------------------------------------------ */
export const S4SideLoadCrackScene3D: React.FC<{ frame: number }> = ({ frame }) => {
  const porousTex = getPorousConcreteTexture();
  const rebarTex = getRebarTexture();

  const loadPushT = easeOut(frame, V50_SCENES.S4_LOAD_CRACK.start + 6, V50_CUES.S4_LOAD_IMPACT + 6);
  const sagT = easeOut(frame, V50_CUES.S4_LOAD_IMPACT, V50_CUES.S4_CRACK_SNAP + 26);
  const crackT = easeOut(frame, V50_CUES.S4_CRACK_SNAP, V50_CUES.S4_CRACK_SNAP + 22);

  const arrowY = 3.9 - loadPushT * 1.05 - sagT * 0.35;
  const sagAngle = sagT * 0.11;
  const sagDrop = sagT * 0.38;

  // Tetesan air rembes jatuh menembus celah retakan
  const leakDrops = [0, 0.25, 0.5, 0.75];

  return (
    <group>
      <StudioFloor />

      {/* Dua tumpuan kolom beton kiri & kanan */}
      <mesh position={[-2.95, 1.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.92, 2.1, 2.4]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.76} />
      </mesh>
      <mesh position={[2.95, 1.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.92, 2.1, 2.4]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.76} />
      </mesh>

      {/* Pelat dak beton keropos kiri & kanan melendut di tengah */}
      <group position={[0, 2.45, 0]}>
        {/* Setengah kiri */}
        <group position={[-1.72, -sagDrop, 0]} rotation={[0, 0, -sagAngle]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[3.42, 0.88, 2.25]} />
            <meshStandardMaterial map={porousTex} color="#94A3B8" roughness={0.92} />
          </mesh>
          <VoidPits3D seed={5401} count={18} width={3.1} height={0.78} zFace={1.13} />
          {/* Tulangan bawah terlihat */}
          <mesh position={[0, -0.22, 1.14]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.045, 0.045, 3.3, 10]} />
            <meshStandardMaterial map={rebarTex} color="#475569" roughness={0.4} metalness={0.75} />
          </mesh>
        </group>

        {/* Setengah kanan */}
        <group position={[1.72, -sagDrop, 0]} rotation={[0, 0, sagAngle]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[3.42, 0.88, 2.25]} />
            <meshStandardMaterial map={porousTex} color="#94A3B8" roughness={0.92} />
          </mesh>
          <VoidPits3D seed={5402} count={18} width={3.1} height={0.78} zFace={1.13} />
          <mesh position={[0, -0.22, 1.14]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.045, 0.045, 3.3, 10]} />
            <meshStandardMaterial map={rebarTex} color="#475569" roughness={0.4} metalness={0.75} />
          </mesh>
        </group>

        {/* Garis retak merah zig-zag menyala menembus dari bawah ke atas */}
        {crackT > 0.02 && (
          <group position={[0, -sagDrop, 1.15]}>
            {[
              { x: 0.0, y: -0.34, rot: 0.25, h: 0.34 },
              { x: 0.08, y: -0.05, rot: -0.32, h: 0.36 },
              { x: -0.04, y: 0.24, rot: 0.22, h: 0.36 },
            ].map((seg, idx) => {
              const show = Math.max(0, Math.min(1, crackT * 3 - idx * 0.65));
              if (show <= 0.02) return null;
              return (
                <mesh
                  key={idx}
                  position={[seg.x, seg.y, 0]}
                  rotation={[0, 0, seg.rot]}
                  scale={[1, show, 1]}
                >
                  <boxGeometry args={[0.12, seg.h, 0.08]} />
                  <meshStandardMaterial
                    color={V50_COLORS.danger}
                    emissive="#DC2626"
                    emissiveIntensity={0.85}
                    roughness={0.3}
                  />
                </mesh>
              );
            })}
          </group>
        )}

        {/* Air menggenang tipis di atas pelat */}
        <mesh position={[0, 0.48 - sagDrop * 0.85, 0]}>
          <boxGeometry args={[4.4, 0.07, 1.95]} />
          <meshStandardMaterial color={V50_COLORS.waterBright} transparent opacity={0.72} roughness={0.08} />
        </mesh>
      </group>

      {/* Tetesan air merembes keluar lewat retakan bawah */}
      {crackT > 0.25 && (
        <group position={[0, 0, 0.45]}>
          {leakDrops.map((ph, i) => {
            const p = (frame * 0.065 + ph) % 1;
            const y = 1.65 - p * 1.55;
            return (
              <mesh key={i} position={[Math.sin(i * 2.1) * 0.08, y, 0]} scale={[0.75, 1.35, 0.75]}>
                <sphereGeometry args={[0.085, 10, 8]} />
                <meshStandardMaterial color={V50_COLORS.waterBright} roughness={0.06} metalness={0.18} />
              </mesh>
            );
          })}
          {/* Genangan air bocor di lantai */}
          <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.35 + crackT * 0.95, 28]} />
            <meshStandardMaterial color={V50_COLORS.waterBright} transparent opacity={0.72} roughness={0.06} />
          </mesh>
        </group>
      )}

      {/* 3 Panah Beban Tekan Oranye Vertikal menghantam dari atas */}
      {[-1.55, 0, 1.55].map((ax, i) => (
        <group key={i} position={[ax, arrowY, 0]}>
          <mesh position={[0, 0.65, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.16, 1.05, 16]} />
            <meshStandardMaterial color={V50_COLORS.coneOrange} emissive="#EA580C" emissiveIntensity={0.28} roughness={0.32} />
          </mesh>
          <mesh position={[0, 0, 0]} rotation={[Math.PI, 0, 0]} castShadow>
            <coneGeometry args={[0.38, 0.62, 16]} />
            <meshStandardMaterial color={V50_COLORS.coneOrange} emissive="#EA580C" emissiveIntensity={0.35} roughness={0.28} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 5: Top-Down Slump Test (ENCER ❌ vs PAS FAS 0,5 ✅)          */
/* ------------------------------------------------------------------ */
export const S5SlumpTestScene3D: React.FC<{ frame: number }> = ({ frame }) => {
  const liquidTex = getLiquidConcreteTexture();
  const denseTex = getDenseConcreteTexture();

  const liftT = ease(frame, V50_CUES.S5_CONE_LIFT_START, V50_CUES.S5_CONE_LIFT_END);
  const cubeT = easeOut(frame, V50_CUES.S5_CUBE_REVEAL, V50_CUES.S5_CUBE_REVEAL + 22);
  const denseEdgeGeom = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(1.41, 1.41, 1.41)), []);

  // Kiri ambruk melebar jadi genangan kuah soto
  const leftRadius = 0.86 + liftT * 1.18;
  const leftHeight = 1.65 - liftT * 1.32;
  // Kanan berdiri kokoh padat pulen (hanya sedikit slump ideal)
  const rightHeight = 1.65 - liftT * 0.28;
  const rightTopR = 0.48 + liftT * 0.08;
  const rightBotR = 0.86 + liftT * 0.06;

  // Kerucut logam naik ke atas
  const coneY = 1.0 + liftT * 2.55;

  return (
    <group>
      <StudioFloor />

      {/* Pelat baja dasar pengujian Slump Test */}
      <mesh position={[0, 0.08, 0]} receiveShadow castShadow>
        <boxGeometry args={[7.4, 0.16, 4.4]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.42} metalness={0.45} />
      </mesh>
      {/* Garis pembatas tengah merah/hijau */}
      <mesh position={[0, 0.17, 0]}>
        <boxGeometry args={[0.08, 0.03, 4.1]} />
        <meshStandardMaterial color="#475569" roughness={0.5} />
      </mesh>

      {/* -------- KIRI: CORAN ENCER AMBRUK -------- */}
      <group position={[-1.85, 0.16, 0]}>
        {/* Ring merah peringatan */}
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.65, 1.82, 36]} />
          <meshBasicMaterial color={V50_COLORS.danger} transparent opacity={0.78} />
        </mesh>

        {/* Beton cair yang ambruk melebar */}
        <mesh position={[0, leftHeight * 0.5, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[leftRadius * 0.72, leftRadius, Math.max(0.26, leftHeight), 28]} />
          <meshStandardMaterial map={liquidTex} color="#7B8F9E" roughness={0.18} metalness={0.12} />
        </mesh>
        {/* Genangan air biru di sekitar tumpahan */}
        {liftT > 0.15 && (
          <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[leftRadius + liftT * 0.42, 32]} />
            <meshStandardMaterial color={V50_COLORS.waterBright} transparent opacity={0.62} roughness={0.05} />
          </mesh>
        )}

        {/* Kerucut Abrams kiri yang terangkat */}
        <group position={[0, coneY, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.52, 0.92, 1.72, 24, 1, true]} />
            <meshStandardMaterial
              color={V50_COLORS.danger}
              roughness={0.38}
              metalness={0.45}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Pegangan tangan */}
          <mesh position={[0.74, 0.35, 0]} castShadow>
            <boxGeometry args={[0.28, 0.08, 0.12]} />
            <meshStandardMaterial color="#334155" metalness={0.7} />
          </mesh>
          <mesh position={[-0.74, 0.35, 0]} castShadow>
            <boxGeometry args={[0.28, 0.08, 0.12]} />
            <meshStandardMaterial color="#334155" metalness={0.7} />
          </mesh>
        </group>
      </group>

      {/* -------- KANAN: STANDAR SIPIL FAS 0,5 PADAT -------- */}
      <group position={[1.85, 0.16, 0]}>
        {/* Ring hijau standar lulus */}
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.38, 1.56, 36]} />
          <meshBasicMaterial color={V50_COLORS.ok} transparent opacity={0.85} />
        </mesh>

        {/* Adukan beton berdiri kokoh padat pulen */}
        <mesh position={[0, rightHeight * 0.5, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[rightTopR, rightBotR, rightHeight, 28]} />
          <meshStandardMaterial map={denseTex} color="#CBD5E1" roughness={0.68} />
        </mesh>

        {/* Kerucut Abrams kanan yang terangkat */}
        <group position={[0, coneY, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.52, 0.92, 1.72, 24, 1, true]} />
            <meshStandardMaterial
              color={V50_COLORS.ok}
              roughness={0.35}
              metalness={0.42}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0.74, 0.35, 0]} castShadow>
            <boxGeometry args={[0.28, 0.08, 0.12]} />
            <meshStandardMaterial color="#334155" metalness={0.7} />
          </mesh>
          <mesh position={[-0.74, 0.35, 0]} castShadow>
            <boxGeometry args={[0.28, 0.08, 0.12]} />
            <meshStandardMaterial color="#334155" metalness={0.7} />
          </mesh>
        </group>

        {/* Kubus potongan beton padat mulus menyala hijau di depan slump test */}
        {cubeT > 0.02 && (
          <group position={[0, 0.72 * cubeT, 1.38]} scale={[cubeT, cubeT, cubeT]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[1.38, 1.38, 1.38]} />
              <meshStandardMaterial
                map={denseTex}
                color="#D1FAE5"
                emissive="#16A34A"
                emissiveIntensity={0.18}
                roughness={0.58}
              />
            </mesh>
            <lineSegments geometry={denseEdgeGeom}>
              <lineBasicMaterial color={V50_COLORS.ok} />
            </lineSegments>
          </group>
        )}
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 6: Dynamic Orbit Komparasi Cepat 2 Kubus Beton               */
/* ------------------------------------------------------------------ */
export const S6OrbitCompareScene3D: React.FC<{ frame: number }> = ({ frame }) => {
  const porousTex = getPorousConcreteTexture();
  const denseTex = getDenseConcreteTexture();
  const rebarTex = getRebarTexture();
  const localF = frame - V50_SCENES.S6_ORBIT_COMPARE.start;
  const spinY = Math.sin(localF * 0.025) * 0.16;
  const compareEdgeGeom = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(2.26, 2.26, 2.26)), []);

  return (
    <group>
      <StudioFloor />

      {/* Plinth putar studio bersih */}
      <mesh position={[0, 0.16, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[4.85, 5.1, 0.32, 48]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.62} />
      </mesh>

      {/* -------- KUBUS KIRI: KEROPOS KUAH SOTO 💀 -------- */}
      <group position={[-1.95, 0.32, 0]} rotation={[0, spinY, 0]}>
        {/* Rim merah pedestal */}
        <mesh position={[0, 0.04, 0]} receiveShadow>
          <boxGeometry args={[2.46, 0.08, 2.46]} />
          <meshStandardMaterial color={V50_COLORS.danger} roughness={0.42} />
        </mesh>
        {/* Kubus beton keropos berpori + retak */}
        <mesh position={[0, 1.18, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.22, 2.22, 2.22]} />
          <meshStandardMaterial map={porousTex} color="#94A3B8" roughness={0.94} />
        </mesh>
        <group position={[0, 1.18, 0]}>
          <VoidPits3D seed={5601} count={24} width={2.05} height={2.05} zFace={1.12} />
          <VoidPits3D seed={5602} count={20} width={2.05} height={2.05} zFace={0} xFace={-1.12} isSideX />
          <VoidPits3D seed={5603} count={20} width={2.05} height={2.05} zFace={0} xFace={1.12} isSideX />
          {/* Retak merah diagonal */}
          <mesh position={[0.18, 0.12, 1.14]} rotation={[0, 0, -0.45]}>
            <boxGeometry args={[0.09, 1.35, 0.05]} />
            <meshStandardMaterial color={V50_COLORS.danger} emissive="#DC2626" emissiveIntensity={0.65} />
          </mesh>
        </group>
        {/* Genangan rembesan air kecil */}
        <mesh position={[0, 0.09, 1.05]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.78, 24]} />
          <meshStandardMaterial color={V50_COLORS.waterBright} transparent opacity={0.55} roughness={0.08} />
        </mesh>
      </group>

      {/* -------- KUBUS KANAN: PADAT STANDAR SIPIL ✅ -------- */}
      <group position={[1.95, 0.32, 0]} rotation={[0, -spinY, 0]}>
        {/* Rim hijau pedestal */}
        <mesh position={[0, 0.04, 0]} receiveShadow>
          <boxGeometry args={[2.46, 0.08, 2.46]} />
          <meshStandardMaterial color={V50_COLORS.ok} roughness={0.42} />
        </mesh>
        {/* Kubus beton padat mulus premium */}
        <mesh position={[0, 1.18, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.22, 2.22, 2.22]} />
          <meshStandardMaterial map={denseTex} color="#CBD5E1" roughness={0.56} metalness={0.06} />
        </mesh>
        {/* Potongan ujung besi tulangan rapi terbungkus penuh */}
        {[-0.65, 0, 0.65].map((rx, i) => (
          <mesh key={i} position={[rx, 0.72, 1.14]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.075, 0.075, 0.14, 14]} />
            <meshStandardMaterial map={rebarTex} color="#334155" roughness={0.32} metalness={0.82} />
          </mesh>
        ))}
        {/* Garis aksen hijau halus di tepi */}
        <lineSegments position={[0, 1.18, 0]} geometry={compareEdgeGeom}>
          <lineBasicMaterial color={V50_COLORS.ok} transparent opacity={0.8} />
        </lineSegments>
      </group>
    </group>
  );
};
