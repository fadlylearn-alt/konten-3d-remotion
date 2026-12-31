import React, { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  clamp01,
  createAoTexture,
  createMiniEnvMap,
  createPbrMaterialMaps,
  MiniEnvPreset,
  mulberry32,
  V4_LIMITS,
  V4_TONE_MAPPING_CONFIG,
  Vec3,
} from '../../utils/v4Realism';

/* ========================================================================== */
/* 1. TONE MAPPING & MINI ENVIRONMENT MAP CONTROLLER                          */
/* ========================================================================== */

export const V4ToneMappingController: React.FC<{ exposure?: number }> = ({
  exposure = V4_TONE_MAPPING_CONFIG.toneMappingExposure,
}) => {
  const { gl } = useThree();
  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = exposure;
  }, [gl, exposure]);
  return null;
};

export const V4MiniEnvMap: React.FC<{
  preset?: MiniEnvPreset;
  intensity?: number;
}> = ({ preset = 'daylight', intensity = 0.72 }) => {
  const { gl, scene } = useThree();

  useEffect(() => {
    const prevEnv = scene.environment;
    const prevIntensity = scene.environmentIntensity;

    const eqTex = createMiniEnvMap(preset);
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();
    const envRT = pmrem.fromEquirectangular(eqTex);

    scene.environment = envRT.texture;
    scene.environmentIntensity = intensity;

    return () => {
      scene.environment = prevEnv;
      scene.environmentIntensity = prevIntensity;
      envRT.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, preset, intensity]);

  return null;
};

/* ========================================================================== */
/* 2. LIGHTING & TONE MAPPING PRESET V4 (`V4LightingRig`)                     */
/* ========================================================================== */

export interface V4LightingRigProps {
  /** Preset peta lingkungan equirectangular mini 256x128. */
  envPreset?: MiniEnvPreset;
  envIntensity?: number;
  exposure?: number;
  /** Ambient rendah realistis (standar V4: 0.25–0.35). */
  ambientIntensity?: number;
  hemiSkyColor?: string;
  hemiGroundColor?: string;
  hemiIntensity?: number;
  /** Posisi matahari miring 35°–45° untuk bayangan jatuh panjang arsitektural. */
  sunPosition?: Vec3;
  sunColor?: string;
  sunIntensity?: number;
  /** Ukuran frustum orthographic bayangan matahari. */
  shadowBounds?: number;
  shadowNear?: number;
  shadowFar?: number;
  shadowBias?: number;
  shadowNormalBias?: number;
  /** Soft fill light depan agar sisi cutaway tetap terbaca jelas. */
  fillIntensity?: number;
  fillColor?: string;
  fillPosition?: Vec3;
  enableEnvMap?: boolean;
}

export const V4LightingRig: React.FC<V4LightingRigProps> = ({
  envPreset = 'daylight',
  envIntensity = 0.68,
  exposure = V4_TONE_MAPPING_CONFIG.toneMappingExposure,
  ambientIntensity = 0.29,
  hemiSkyColor,
  hemiGroundColor,
  hemiIntensity = 0.72,
  sunPosition = [24, 22, 20], // sudut elevasi ~36°–42°
  sunColor,
  sunIntensity = 1.95,
  shadowBounds = 32,
  shadowNear = 2,
  shadowFar = 110,
  shadowBias = -0.0005,
  shadowNormalBias = 0.035,
  fillIntensity = 0.42,
  fillColor = '#D6E8FA',
  fillPosition = [-18, 10, 24],
  enableEnvMap = true,
}) => {
  const sky =
    hemiSkyColor ??
    (envPreset === 'golden'
      ? '#FFD9B3'
      : envPreset === 'blueprint'
        ? '#BAE6FD'
        : envPreset === 'overcast'
          ? '#DCE6F2'
          : '#CFE4FA');

  const ground =
    hemiGroundColor ??
    (envPreset === 'golden'
      ? '#7C624C'
      : envPreset === 'blueprint'
        ? '#082F49'
        : '#8A7B68');

  const sun =
    sunColor ??
    (envPreset === 'golden'
      ? '#FFE0B2'
      : envPreset === 'blueprint'
        ? '#E0F2FE'
        : '#FFF5E4');

  const safeShadowMap = V4_LIMITS.maxShadowMapSize;

  return (
    <>
      <V4ToneMappingController exposure={exposure} />
      {enableEnvMap && <V4MiniEnvMap preset={envPreset} intensity={envIntensity} />}

      {/* Ambient rendah agar bayangan tetap dalam & realistis */}
      <ambientLight intensity={ambientIntensity} color={sky} />

      {/* Langit sejuk atas + pantulan tanah hangat bawah */}
      <hemisphereLight args={[sky, ground, hemiIntensity]} />

      {/* Matahari utama sudut 35°–45° dengan shadow map <= 1024x1024 */}
      <directionalLight
        position={sunPosition}
        intensity={sunIntensity}
        color={sun}
        castShadow
        shadow-mapSize={[safeShadowMap, safeShadowMap]}
        shadow-camera-near={shadowNear}
        shadow-camera-far={shadowFar}
        shadow-camera-left={-shadowBounds}
        shadow-camera-right={shadowBounds}
        shadow-camera-top={shadowBounds}
        shadow-camera-bottom={-shadowBounds * 0.6}
        shadow-bias={shadowBias}
        shadow-normalBias={shadowNormalBias}
      />

      {/* Rim/fill halus untuk memperjelas kedalaman potongan cutaway */}
      {fillIntensity > 0 && (
        <directionalLight position={fillPosition} intensity={fillIntensity} color={fillColor} />
      )}
    </>
  );
};

/* ========================================================================== */
/* 3. FAKE AMBIENT OCCLUSION DECAL (`FakeAoShadow`)                           */
/* ========================================================================== */

export interface FakeAoShadowProps {
  position: Vec3;
  rotation?: Vec3;
  width?: number;
  depth?: number;
  mode?: 'radial' | 'linear';
  opacity?: number;
  strength?: number;
}

/**
 * Decal Fake AO `64x64` untuk pangkal & puncak kolom, bawah mesin atap,
 * dan garis pertemuan dinding-lantai (selalu sedikit di-offset agar bebas Z-fighting).
 */
export const FakeAoShadow: React.FC<FakeAoShadowProps> = ({
  position,
  rotation = [-Math.PI / 2, 0, 0],
  width = 2.4,
  depth = 2.4,
  mode = 'radial',
  opacity = 0.72,
  strength = 0.62,
}) => {
  const aoTex = useMemo(() => createAoTexture(mode, strength), [mode, strength]);

  return (
    <mesh position={position} rotation={rotation} renderOrder={1}>
      <planeGeometry args={[width, depth]} />
      <meshBasicMaterial
        map={aoTex}
        transparent
        opacity={opacity}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};

/* ========================================================================== */
/* 4. ORGANIC LOW-POLY TREE V4 (`OrganicTreeV4`)                              */
/* ========================================================================== */

export interface OrganicTreeV4Props {
  position: Vec3;
  seed?: number;
  scale?: number;
  withPlanter?: boolean;
}

/**
 * Pohon low-poly organik V4: batang bercabang tipis + 6 klaster dedaunan beda ukuran
 * & gradasi hijau alami berbasis seeded PRNG (menggantikan bola icosahedron polos).
 */
export const OrganicTreeV4: React.FC<OrganicTreeV4Props> = ({
  position,
  seed = 101,
  scale = 1,
  withPlanter = true,
}) => {
  const data = useMemo(() => {
    const rand = mulberry32(seed);
    const leafPalette = ['#315236', '#3E6540', '#4A7548', '#598752', '#68965A', '#416B3E'];
    const clusterCount = 5 + Math.floor(rand() * 3); // 5..7 klaster

    const clusters: Array<{
      pos: Vec3;
      radius: number;
      squash: Vec3;
      rot: Vec3;
      color: string;
    }> = [];

    for (let i = 0; i < clusterCount; i++) {
      const angle = (i / clusterCount) * Math.PI * 2 + (rand() - 0.5) * 0.55;
      const dist = i === 0 ? 0.08 : 0.48 + rand() * 0.52;
      const h = i === 0 ? 3.95 + rand() * 0.35 : 2.95 + rand() * 0.95;
      const radius = i === 0 ? 0.95 + rand() * 0.18 : 0.55 + rand() * 0.34;
      clusters.push({
        pos: [Math.cos(angle) * dist, h, Math.sin(angle) * dist],
        radius,
        squash: [1.0 + rand() * 0.25, 0.72 + rand() * 0.26, 0.95 + rand() * 0.25],
        rot: [rand() * 0.6, rand() * Math.PI, rand() * 0.6],
        color: leafPalette[Math.floor(rand() * leafPalette.length)],
      });
    }

    const branches: Array<{ pos: Vec3; rot: Vec3; len: number }> = [
      { pos: [0.24, 2.25, 0.08], rot: [0.18, 0.2, -0.58], len: 1.05 + rand() * 0.3 },
      { pos: [-0.22, 2.45, -0.14], rot: [-0.24, 0.4, 0.54], len: 0.95 + rand() * 0.3 },
      { pos: [0.06, 2.65, -0.24], rot: [-0.52, -0.15, 0.12], len: 0.85 + rand() * 0.25 },
    ];

    return { clusters, branches, trunkTilt: (rand() - 0.5) * 0.06 };
  }, [seed]);

  const planterMaps = useMemo(
    () => createPbrMaterialMaps('concrete-formwork', { repeatX: 1, repeatY: 1, seed: seed + 19, tintHex: '#989FA8' }),
    [seed],
  );

  return (
    <group position={position} scale={scale}>
      {withPlanter && (
        <>
          <mesh position={[0, 0.17, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.6, 0.34, 1.6]} />
            <meshStandardMaterial
              map={planterMaps.map}
              bumpMap={planterMaps.bumpMap}
              bumpScale={0.03}
              roughnessMap={planterMaps.roughnessMap}
              roughness={0.88}
            />
          </mesh>
          <mesh position={[0, 0.35, 0]} receiveShadow>
            <boxGeometry args={[1.28, 0.04, 1.28]} />
            <meshStandardMaterial color="#4A3E33" roughness={0.96} />
          </mesh>
          <FakeAoShadow position={[0, 0.015, 0]} width={2.35} depth={2.35} opacity={0.48} />
        </>
      )}

      {/* Batang utama miring sedikit alami */}
      <group rotation={[0, 0, data.trunkTilt]}>
        <mesh position={[0, 1.45, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.11, 0.22, 2.9, 7]} />
          <meshStandardMaterial color="#594131" roughness={0.93} />
        </mesh>

        {/* Cabang-cabang tipis */}
        {data.branches.map((b, i) => (
          <mesh key={`br-${i}`} position={b.pos} rotation={b.rot} castShadow>
            <cylinderGeometry args={[0.045, 0.085, b.len, 6]} />
            <meshStandardMaterial color="#4E3829" roughness={0.94} />
          </mesh>
        ))}

        {/* 5–7 klaster dedaunan beda ukuran & gradasi hijau */}
        {data.clusters.map((c, i) => (
          <mesh
            key={`cl-${i}`}
            position={c.pos}
            rotation={c.rot}
            scale={c.squash}
            castShadow
            receiveShadow
          >
            <dodecahedronGeometry args={[c.radius, 0]} />
            <meshStandardMaterial color={c.color} roughness={0.84} metalness={0.02} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/* ========================================================================== */
/* 5. BACKGROUND BUILDING V4 (`BackgroundBuildingV4`)                         */
/* ========================================================================== */

export interface BackgroundBuildingV4Props {
  position: Vec3;
  width: number;
  height: number;
  depth: number;
  seed?: number;
  facadeColor?: string;
}

/**
 * Gedung latar realistis V4 dengan bingkai atap *parapet*, kotak utilitas/HVAC atap,
 * dan material PBR agar menyatu mulus bersama kabut cakrawala (`fog`).
 */
export const BackgroundBuildingV4: React.FC<BackgroundBuildingV4Props> = ({
  position,
  width,
  height,
  depth,
  seed = 202,
  facadeColor = '#9DA8B4',
}) => {
  const details = useMemo(() => {
    const rand = mulberry32(seed);
    const hasAntenna = rand() > 0.45;
    const hvacX = (rand() - 0.5) * width * 0.35;
    const hvacZ = (rand() - 0.5) * depth * 0.35;
    const hvacW = Math.max(1.2, width * (0.22 + rand() * 0.14));
    const hvacD = Math.max(1.2, depth * (0.22 + rand() * 0.14));
    const hvacH = 0.8 + rand() * 1.1;
    const coreH = 1.6 + rand() * 1.4;
    return { hasAntenna, hvacX, hvacZ, hvacW, hvacD, hvacH, coreH };
  }, [seed, width, depth]);

  const wallMaps = useMemo(
    () =>
      createPbrMaterialMaps('architectural-wall', {
        repeatX: Math.max(2, Math.round(width / 6)),
        repeatY: Math.max(2, Math.round(height / 8)),
        seed,
        tintHex: facadeColor,
      }),
    [seed, width, height, facadeColor],
  );

  const parapetThickness = 0.42;
  const parapetHeight = 0.72;
  const roofY = height / 2;

  return (
    <group position={[position[0], position[1] + height / 2, position[2]]}>
      {/* Badan utama gedung */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial
          map={wallMaps.map}
          bumpMap={wallMaps.bumpMap}
          bumpScale={0.04}
          roughnessMap={wallMaps.roughnessMap}
          roughness={0.82}
          metalness={0.06}
        />
      </mesh>

      {/* Bingkai atap parapet 4 sisi */}
      <mesh position={[0, roofY + parapetHeight / 2, depth / 2 - parapetThickness / 2]} receiveShadow>
        <boxGeometry args={[width + 0.18, parapetHeight, parapetThickness]} />
        <meshStandardMaterial color="#6B7280" roughness={0.85} />
      </mesh>
      <mesh position={[0, roofY + parapetHeight / 2, -depth / 2 + parapetThickness / 2]} receiveShadow>
        <boxGeometry args={[width + 0.18, parapetHeight, parapetThickness]} />
        <meshStandardMaterial color="#6B7280" roughness={0.85} />
      </mesh>
      <mesh position={[-width / 2 + parapetThickness / 2, roofY + parapetHeight / 2, 0]} receiveShadow>
        <boxGeometry args={[parapetThickness, parapetHeight, depth]} />
        <meshStandardMaterial color="#6B7280" roughness={0.85} />
      </mesh>
      <mesh position={[width / 2 - parapetThickness / 2, roofY + parapetHeight / 2, 0]} receiveShadow>
        <boxGeometry args={[parapetThickness, parapetHeight, depth]} />
        <meshStandardMaterial color="#6B7280" roughness={0.85} />
      </mesh>

      {/* Dak atap gelap */}
      <mesh position={[0, roofY + 0.04, 0]} receiveShadow>
        <boxGeometry args={[width - parapetThickness * 1.4, 0.08, depth - parapetThickness * 1.4]} />
        <meshStandardMaterial color="#525864" roughness={0.92} />
      </mesh>

      {/* Core lift / tangga atap */}
      <mesh position={[width * 0.16, roofY + details.coreH / 2, -depth * 0.12]} castShadow>
        <boxGeometry args={[width * 0.28, details.coreH, depth * 0.26]} />
        <meshStandardMaterial color="#7B8492" roughness={0.86} />
      </mesh>

      {/* Unit utilitas HVAC atap */}
      <mesh position={[details.hvacX, roofY + details.hvacH / 2, details.hvacZ]} castShadow>
        <boxGeometry args={[details.hvacW, details.hvacH, details.hvacD]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.55} metalness={0.42} />
      </mesh>
      <FakeAoShadow
        position={[details.hvacX, roofY + 0.09, details.hvacZ]}
        width={details.hvacW + 0.8}
        depth={details.hvacD + 0.8}
        opacity={0.42}
      />

      {details.hasAntenna && (
        <mesh position={[-width * 0.25, roofY + 2.1, depth * 0.2]}>
          <cylinderGeometry args={[0.04, 0.08, 4.2, 6]} />
          <meshStandardMaterial color="#475569" roughness={0.45} metalness={0.7} />
        </mesh>
      )}
    </group>
  );
};

/* ========================================================================== */
/* 6. DETERMINISTIC DEBRIS & DUST (`DebrisAndDustV4`)                         */
/* ========================================================================== */

export interface DebrisAndDustV4Props {
  /** Frame saat ini (atau frame ter-remap dari `getBulletTimeProgress` untuk slow-mo!). */
  frame: number;
  /** Frame titik benturan/keruntuhan dimulai. */
  impactFrame: number;
  origin?: Vec3;
  seed?: number;
  debrisCount?: number;
  dustCount?: number;
  spreadRadius?: number;
  floorY?: number;
  concreteColor?: string;
  dustColor?: string;
}

/**
 * Serpihan beton beragam ukuran/rotasi deterministik + kepulan debu semi-transparan
 * yang mengembang saat benturan/keruntuhan. 100% dihitung dari `frame` + seeded PRNG.
 */
export const DebrisAndDustV4: React.FC<DebrisAndDustV4Props> = ({
  frame,
  impactFrame,
  origin = [0, 2, 0],
  seed = 303,
  debrisCount = 24,
  dustCount = 12,
  spreadRadius = 4.2,
  floorY = 0,
  concreteColor = '#B0ACA4',
  dustColor = '#D8D4CC',
}) => {
  const { debris, puffs } = useMemo(() => {
    const rand = mulberry32(seed);
    const debrisItems = Array.from({ length: debrisCount }, (_, i) => {
      const angle = rand() * Math.PI * 2;
      const speed = 1.6 + rand() * 5.2;
      const upVel = 1.8 + rand() * 4.8;
      const sx = 0.14 + rand() * 0.34;
      const sy = 0.1 + rand() * 0.28;
      const sz = 0.14 + rand() * 0.34;
      const rotSpeed: Vec3 = [
        (rand() - 0.5) * 6.5,
        (rand() - 0.5) * 6.5,
        (rand() - 0.5) * 6.5,
      ];
      return {
        id: i,
        vx: Math.cos(angle) * speed,
        vy: upVel,
        vz: Math.sin(angle) * speed,
        startOffset: [(rand() - 0.5) * 0.8, (rand() - 0.5) * 0.5, (rand() - 0.5) * 0.8] as Vec3,
        scale: [sx, sy, sz] as Vec3,
        rotInit: [rand() * Math.PI, rand() * Math.PI, rand() * Math.PI] as Vec3,
        rotSpeed,
        shade: 0.78 + rand() * 0.28,
      };
    });

    const puffItems = Array.from({ length: dustCount }, (_, i) => {
      const angle = (i / Math.max(1, dustCount)) * Math.PI * 2 + (rand() - 0.5) * 0.4;
      const r = 0.35 + rand() * spreadRadius * 0.75;
      return {
        id: i,
        dirX: Math.cos(angle) * r,
        dirY: 0.3 + rand() * 2.2,
        dirZ: Math.sin(angle) * r,
        delay: rand() * 6,
        baseRadius: 0.42 + rand() * 0.45,
        maxScale: 2.2 + rand() * 1.9,
      };
    });

    return { debris: debrisItems, puffs: puffItems };
  }, [seed, debrisCount, dustCount, spreadRadius]);

  const elapsedFrames = frame - impactFrame;
  if (elapsedFrames < 0) return null;
  const tSec = elapsedFrames / 30;
  const gravity = 9.81;

  return (
    <group position={origin}>
      {/* Serpihan beton deterministik */}
      {debris.map((d) => {
        const localY = d.startOffset[1] + d.vy * tSec - 0.5 * gravity * tSec * tSec;
        const relFloorY = floorY - origin[1] + d.scale[1] * 0.5;
        const clampedY = Math.max(relFloorY, localY);
        const grounded = localY <= relFloorY;
        const drag = grounded ? 0.55 : 1.0;
        const x = d.startOffset[0] + d.vx * Math.min(tSec, grounded ? tSec * drag + 0.3 : tSec);
        const z = d.startOffset[2] + d.vz * Math.min(tSec, grounded ? tSec * drag + 0.3 : tSec);
        const spinT = grounded ? Math.min(tSec, 0.8) : tSec;
        const col = new THREE.Color(concreteColor).multiplyScalar(d.shade);

        return (
          <mesh
            key={`deb-${d.id}`}
            position={[x, clampedY, z]}
            rotation={[
              d.rotInit[0] + d.rotSpeed[0] * spinT,
              d.rotInit[1] + d.rotSpeed[1] * spinT,
              d.rotInit[2] + d.rotSpeed[2] * spinT,
            ]}
            scale={d.scale}
            castShadow
          >
            <dodecahedronGeometry args={[0.72, 0]} />
            <meshStandardMaterial color={`#${col.getHexString()}`} roughness={0.92} />
          </mesh>
        );
      })}

      {/* Kepulan debu semi-transparan mengembang */}
      {puffs.map((p) => {
        const u = clamp01((elapsedFrames - p.delay) / 52);
        if (u <= 0 || u >= 1) return null;
        const easeOut = 1 - Math.pow(1 - u, 2.2);
        const scale = 0.65 + easeOut * p.maxScale;
        const opacity = (1 - u) * 0.34 * Math.min(1, u * 5);

        return (
          <mesh
            key={`puff-${p.id}`}
            position={[p.dirX * easeOut, p.dirY * easeOut, p.dirZ * easeOut]}
            scale={[scale, scale * 0.78, scale]}
          >
            <dodecahedronGeometry args={[p.baseRadius, 0]} />
            <meshStandardMaterial
              color={dustColor}
              transparent
              opacity={opacity}
              roughness={1}
              depthWrite={false}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/* ========================================================================== */
/* 7. MICRO-DETAIL ARSITEKTUR: CUTAWAY FRAME & HUMAN SCALE SILHOUETTE         */
/* ========================================================================== */

/**
 * Sisi potongan *true front-open cutaway* tebal berbevel dengan tekstur agregat beton halus
 * agar potongan tidak pernah terlihat tipis seperti kardus.
 */
export const CutawaySectionFrameV4: React.FC<{
  width: number;
  height: number;
  depth?: number;
  position?: Vec3;
  tintHex?: string;
  seed?: number;
}> = ({ width, height, depth = 0.28, position = [0, 0, 0], tintHex = '#A8A39B', seed = 404 }) => {
  const aggMaps = useMemo(
    () =>
      createPbrMaterialMaps('cutaway-aggregate', {
        repeatX: Math.max(1, Math.round(width / 2)),
        repeatY: Math.max(1, Math.round(height / 2)),
        seed,
        tintHex,
      }),
    [width, height, seed, tintHex],
  );

  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={[width, height, depth]} />
      <meshStandardMaterial
        map={aggMaps.map}
        bumpMap={aggMaps.bumpMap}
        bumpScale={0.07}
        roughnessMap={aggMaps.roughnessMap}
        roughness={0.93}
      />
    </mesh>
  );
};

/**
 * Siluet figur manusia proporsional bersih (tinggi ~1.72m, BUKAN kartun balok)
 * sebagai jangkar skala manusia di dekat struktur ekstrem.
 */
export const HumanScaleSilhouetteV4: React.FC<{
  position: Vec3;
  rotationY?: number;
  color?: string;
  scale?: number;
}> = ({ position, rotationY = 0, color = '#1E293B', scale = 1 }) => {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <FakeAoShadow position={[0, 0.015, 0]} width={0.95} depth={0.95} opacity={0.45} />
      {/* Kaki proporsional */}
      <mesh position={[-0.095, 0.43, 0]} castShadow>
        <capsuleGeometry args={[0.068, 0.72, 4, 8]} />
        <meshStandardMaterial color={color} roughness={0.62} />
      </mesh>
      <mesh position={[0.095, 0.43, 0]} castShadow>
        <capsuleGeometry args={[0.068, 0.72, 4, 8]} />
        <meshStandardMaterial color={color} roughness={0.62} />
      </mesh>
      {/* Torso meruncing elegan */}
      <mesh position={[0, 1.12, 0]} castShadow>
        <cylinderGeometry args={[0.175, 0.135, 0.62, 10]} />
        <meshStandardMaterial color={color} roughness={0.58} />
      </mesh>
      {/* Lengan */}
      <mesh position={[-0.225, 1.07, 0]} rotation={[0, 0, 0.08]} castShadow>
        <capsuleGeometry args={[0.048, 0.48, 4, 6]} />
        <meshStandardMaterial color={color} roughness={0.62} />
      </mesh>
      <mesh position={[0.225, 1.07, 0]} rotation={[0, 0, -0.08]} castShadow>
        <capsuleGeometry args={[0.048, 0.48, 4, 6]} />
        <meshStandardMaterial color={color} roughness={0.62} />
      </mesh>
      {/* Leher & kepala */}
      <mesh position={[0, 1.59, 0]} castShadow>
        <sphereGeometry args={[0.115, 10, 8]} />
        <meshStandardMaterial color={color} roughness={0.55} />
      </mesh>
    </group>
  );
};
