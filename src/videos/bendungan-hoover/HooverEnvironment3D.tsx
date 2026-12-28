import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getCanyonRockTexture,
  getColoradoRiverTexture,
  getHooverSkyDayTexture,
  getHooverSkyGoldTexture,
  getLakeMeadTexture,
  V66_COLORS,
} from './textures';

export const CANYON_DIMS = {
  RIVER_Y: 0.6,
  DAM_BASE_Y: 0.0,
  LAKE_Y: 12.1,
  CREST_Y: 14.0,
  CLIFF_TOP_Y: 22.5,
} as const;

/** Kubah langit Black Canyon: Siang Cerah Gurun Nevada-Arizona -> Golden Hour Senja. */
export const HooverSkyAndAtmosphere: React.FC<{
  frame: number;
  goldMix: number;
}> = ({ frame, goldMix }) => {
  const skyDay = getHooverSkyDayTexture();
  const skyGold = getHooverSkyGoldTexture();

  const clouds = useMemo(
    () => [
      { baseX: -52, y: 34, z: -64, s: 2.9, speed: 0.011 },
      { baseX: -14, y: 38, z: -76, s: 3.5, speed: 0.008 },
      { baseX: 22, y: 32, z: -58, s: 2.5, speed: 0.013 },
      { baseX: 54, y: 40, z: -80, s: 3.2, speed: 0.009 },
      { baseX: -32, y: 36, z: -48, s: 2.3, speed: 0.012 },
      { baseX: 10, y: 35, z: -86, s: 3.8, speed: 0.007 },
    ],
    []
  );

  const cloudColor = useMemo(() => {
    const c = new THREE.Color('#F8FAFC');
    c.lerp(new THREE.Color('#FFCB94'), goldMix);
    return c.getStyle();
  }, [goldMix]);

  return (
    <group>
      {/* SkyDome siang gurun cerah */}
      <mesh renderOrder={-10}>
        <sphereGeometry args={[215, 24, 16]} />
        <meshBasicMaterial map={skyDay} side={THREE.BackSide} fog={false} depthWrite={false} />
      </mesh>

      {/* SkyDome senja Golden Hour */}
      {goldMix > 0.01 && (
        <mesh renderOrder={-9}>
          <sphereGeometry args={[210, 24, 16]} />
          <meshBasicMaterial
            map={skyGold}
            side={THREE.BackSide}
            transparent
            opacity={goldMix}
            fog={false}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Awan low-poly bergerak pelan */}
      {clouds.map((cl, i) => {
        const drift = ((cl.baseX + frame * cl.speed + 86) % 172) - 86;
        return (
          <group key={i} position={[drift, cl.y, cl.z]} scale={[cl.s, cl.s * 0.52, cl.s * 0.65]}>
            <mesh position={[0, 0, 0]}>
              <dodecahedronGeometry args={[1.6, 0]} />
              <meshStandardMaterial color={cloudColor} roughness={0.96} metalness={0} />
            </mesh>
            <mesh position={[-1.4, -0.22, 0.14]}>
              <dodecahedronGeometry args={[1.15, 0]} />
              <meshStandardMaterial color={cloudColor} roughness={0.96} metalness={0} />
            </mesh>
            <mesh position={[1.38, -0.18, -0.12]}>
              <dodecahedronGeometry args={[1.25, 0]} />
              <meshStandardMaterial color={cloudColor} roughness={0.96} metalness={0} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

interface CliffTierSpec {
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  rotY?: number;
  tint: string;
}

/**
 * Lingkungan Ngarai Black Canyon Penuh (Nevada kiri / -X, Arizona kanan / +X),
 * Danau Mead di hulu (-Z), Sungai Colorado di hilir (+Z), dan dataran gurun sampai horizon.
 */
export const BlackCanyonEnvironment: React.FC<{
  frame: number;
  goldMix: number;
}> = ({ frame, goldMix }) => {
  const rockTex = useMemo(() => {
    const t = getCanyonRockTexture().clone();
    t.needsUpdate = true;
    t.repeat.set(2, 1.5);
    return t;
  }, []);

  const lakeTex = useMemo(() => {
    const t = getLakeMeadTexture().clone();
    t.needsUpdate = true;
    return t;
  }, []);

  const riverTex = useMemo(() => {
    const t = getColoradoRiverTexture().clone();
    t.needsUpdate = true;
    return t;
  }, []);

  // Pergerakan riak air lembut deterministik per frame
  lakeTex.offset.x = (frame * 0.00055) % 1;
  lakeTex.offset.y = (frame * 0.00035) % 1;
  riverTex.offset.y = -(frame * 0.0045) % 1;

  const cliffColor = useMemo(() => {
    const c = new THREE.Color('#D1906E');
    c.lerp(new THREE.Color('#B86D4E'), goldMix * 0.65);
    return c.getStyle();
  }, [goldMix]);

  const lakeColor = useMemo(() => {
    const c = new THREE.Color(V66_COLORS.lakeMeadDay);
    c.lerp(new THREE.Color(V66_COLORS.lakeMeadGold), goldMix * 0.72);
    return c.getStyle();
  }, [goldMix]);

  const riverColor = useMemo(() => {
    const c = new THREE.Color(V66_COLORS.riverDay);
    c.lerp(new THREE.Color(V66_COLORS.riverGold), goldMix * 0.7);
    return c.getStyle();
  }, [goldMix]);

  const desertColor = useMemo(() => {
    const c = new THREE.Color('#B46E4B');
    c.lerp(new THREE.Color('#8E4C34'), goldMix * 0.7);
    return c.getStyle();
  }, [goldMix]);

  // Susunan tebing bertingkat di kiri (-X Nevada) dan kanan (+X Arizona) memeluk bendungan lengkung
  const cliffBlocks: CliffTierSpec[] = useMemo(() => {
    const left: CliffTierSpec[] = [
      // Pilar abutment tepat di ujung kiri bendungan (rapat!)
      { x: -21.5, y: 11.0, z: 0.8, w: 18, h: 24, d: 18, rotY: 0.08, tint: '#BC7554' },
      { x: -16.8, y: 5.5, z: 1.5, w: 11, h: 13, d: 13, rotY: 0.14, tint: '#9D5037' },
      // Dinding ngarai hilir (+Z) membuka sedikit supaya kamera leluasa
      { x: -22.5, y: 10.5, z: 16.5, w: 17, h: 22, d: 19, rotY: -0.1, tint: '#B26748' },
      { x: -26.0, y: 11.8, z: 34.0, w: 20, h: 24, d: 22, rotY: -0.16, tint: '#A45A3E' },
      { x: -29.0, y: 9.0, z: 54.0, w: 22, h: 19, d: 24, rotY: -0.05, tint: '#9E563B' },
      // Dinding ngarai hulu (-Z) membingkai Danau Mead
      { x: -25.0, y: 10.5, z: -18.0, w: 19, h: 22, d: 22, rotY: 0.18, tint: '#C27E5A' },
      { x: -33.0, y: 10.0, z: -40.0, w: 24, h: 21, d: 26, rotY: 0.22, tint: '#AE6647' },
      // Teras atas belakang kiri
      { x: -38.0, y: 15.0, z: -2.0, w: 24, h: 30, d: 36, rotY: 0.04, tint: '#964B33' },
      { x: -42.0, y: 14.5, z: 26.0, w: 24, h: 29, d: 30, rotY: -0.08, tint: '#8F4630' },
      // Ledge bawah di tepi sungai
      { x: -13.6, y: 1.8, z: 14.0, w: 7, h: 4.5, d: 18, rotY: 0.06, tint: '#7A3B28' },
      { x: -14.8, y: 1.6, z: 31.0, w: 8, h: 4.0, d: 18, rotY: -0.1, tint: '#743826' },
    ];
    const right: CliffTierSpec[] = [
      // Pilar abutment tepat di ujung kanan bendungan (rapat!)
      { x: 21.5, y: 11.2, z: 0.6, w: 18, h: 24.4, d: 18, rotY: -0.08, tint: '#BC7554' },
      { x: 16.8, y: 5.6, z: 1.4, w: 11, h: 13.2, d: 13, rotY: -0.14, tint: '#9D5037' },
      // Dinding ngarai hilir (+Z)
      { x: 22.8, y: 10.8, z: 17.0, w: 17, h: 22.5, d: 19, rotY: 0.1, tint: '#AE6345' },
      { x: 26.2, y: 12.0, z: 35.0, w: 20, h: 24.5, d: 22, rotY: 0.16, tint: '#A1583C' },
      { x: 29.5, y: 9.2, z: 54.0, w: 22, h: 19.5, d: 24, rotY: 0.06, tint: '#9B5339' },
      // Dinding ngarai hulu (-Z) membingkai Danau Mead
      { x: 25.0, y: 10.8, z: -18.0, w: 19, h: 22.5, d: 22, rotY: -0.18, tint: '#C27E5A' },
      { x: 33.5, y: 10.2, z: -40.0, w: 24, h: 21.5, d: 26, rotY: -0.22, tint: '#B26B4C' },
      // Teras atas belakang kanan
      { x: 38.5, y: 15.5, z: -1.0, w: 24, h: 31, d: 36, rotY: -0.05, tint: '#954B33' },
      { x: 42.5, y: 14.8, z: 26.0, w: 24, h: 29.5, d: 30, rotY: 0.09, tint: '#8E4630' },
      // Ledge bawah di tepi sungai
      { x: 13.6, y: 1.8, z: 14.0, w: 7, h: 4.5, d: 18, rotY: -0.06, tint: '#7A3B28' },
      { x: 14.8, y: 1.6, z: 31.0, w: 8, h: 4.0, d: 18, rotY: 0.1, tint: '#743826' },
    ];
    return [...left, ...right];
  }, []);

  // Bukit / mesa gurun jauh di cakrawala belakang Danau Mead
  const farMesas = useMemo(
    () => [
      { x: -64, y: 16, z: -115, rTop: 14, rBot: 26, h: 22 },
      { x: -18, y: 13, z: -128, rTop: 18, rBot: 30, h: 17 },
      { x: 26, y: 14, z: -122, rTop: 16, rBot: 28, h: 19 },
      { x: 68, y: 17, z: -110, rTop: 15, rBot: 26, h: 23 },
      { x: -44, y: 12, z: -96, rTop: 10, rBot: 19, h: 14 },
      { x: 48, y: 12, z: -98, rTop: 11, rBot: 20, h: 14 },
    ],
    []
  );

  // Batu-batu besar low-poly di pinggir sungai hilir
  const boulders = useMemo(
    () => [
      { x: -10.8, y: 1.0, z: 11.5, s: 1.6 },
      { x: 10.6, y: 0.9, z: 12.8, s: 1.4 },
      { x: -11.4, y: 0.8, z: 22.0, s: 1.9 },
      { x: 11.8, y: 1.1, z: 24.5, s: 1.7 },
      { x: -10.2, y: 0.7, z: 33.5, s: 1.5 },
      { x: 10.9, y: 0.8, z: 37.0, s: 1.8 },
    ],
    []
  );

  return (
    <group>
      {/* Dasar ngarai / dataran gurun luas menyatu ke kabut horizon (TANPA lantai grid putih!) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.35, 0]} receiveShadow>
        <planeGeometry args={[340, 340]} />
        <meshStandardMaterial color={desertColor} roughness={0.96} metalness={0} />
      </mesh>

      {/* Tebing bertingkat Black Canyon kiri (Nevada) & kanan (Arizona) */}
      {cliffBlocks.map((b, idx) => (
        <mesh
          key={idx}
          position={[b.x, b.y, b.z]}
          rotation={[0, b.rotY ?? 0, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[b.w, b.h, b.d]} />
          <meshStandardMaterial
            map={rockTex}
            color={b.tint}
            roughness={0.92}
            metalness={0.02}
          />
        </mesh>
      ))}

      {/* Puncak batu bersudut alami di bibir ngarai */}
      {[-19, 19].map((sideX, idx) => (
        <group key={idx} position={[sideX * 1.18, CANYON_DIMS.CLIFF_TOP_Y - 0.5, 4]}>
          <mesh position={[0, 1.4, 0]} rotation={[0, idx * 0.8, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[6.2, 9.8, 5.2, 6]} />
            <meshStandardMaterial map={rockTex} color={cliffColor} roughness={0.94} metalness={0} />
          </mesh>
          <mesh position={[sideX > 0 ? 5.5 : -5.5, 2.2, -14]} rotation={[0, 0.5, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[5.5, 9.2, 6.2, 6]} />
            <meshStandardMaterial map={rockTex} color="#A65A3D" roughness={0.94} metalness={0} />
          </mesh>
        </group>
      ))}

      {/* Mesa gurun di kejauhan (bingkai cakrawala Danau Mead) */}
      {farMesas.map((m, i) => (
        <mesh key={i} position={[m.x, m.y - 2, m.z]}>
          <cylinderGeometry args={[m.rTop, m.rBot, m.h, 7]} />
          <meshStandardMaterial
            color={goldMix > 0.35 ? '#7E4638' : '#A86D56'}
            roughness={0.96}
            metalness={0}
          />
        </mesh>
      ))}

      {/* Hamparan Danau Mead di hulu (-Z), tertahan tepat di belakang lengkung Bendungan Hoover */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, CANYON_DIMS.LAKE_Y, -78]} receiveShadow>
        <planeGeometry args={[180, 148]} />
        <meshStandardMaterial
          map={lakeTex}
          color={lakeColor}
          roughness={0.28}
          metalness={0.18}
        />
      </mesh>
      {/* Pengisi dasar air Danau Mead di dekat sisi hulu lengkung bendungan agar tidak ada celah */}
      <mesh position={[0, CANYON_DIMS.LAKE_Y * 0.5 - 0.1, -6.5]}>
        <boxGeometry args={[36, CANYON_DIMS.LAKE_Y, 6]} />
        <meshStandardMaterial color="#0A4C6B" roughness={0.6} metalness={0.1} />
      </mesh>

      {/* Aliran Sungai Colorado di dasar ngarai hilir (+Z) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, CANYON_DIMS.RIVER_Y, 72]} receiveShadow>
        <planeGeometry args={[28, 134]} />
        <meshStandardMaterial
          map={riverTex}
          color={riverColor}
          roughness={0.26}
          metalness={0.16}
        />
      </mesh>

      {/* Batu-batu besar pinggir Sungai Colorado */}
      {boulders.map((bd, i) => (
        <mesh key={i} position={[bd.x, bd.y, bd.z]} scale={[bd.s, bd.s * 0.65, bd.s * 0.9]} castShadow receiveShadow>
          <dodecahedronGeometry args={[1.0, 0]} />
          <meshStandardMaterial color="#7C3B28" roughness={0.94} metalness={0} />
        </mesh>
      ))}
    </group>
  );
};
