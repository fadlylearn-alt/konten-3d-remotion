import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getHarbourWaterTexture,
  getPodiumGraniteTexture,
  getSydneySkyDayTexture,
  getSydneySkyGoldTexture,
  V67_COLORS,
} from './textures';

export const HARBOUR_DIMS = {
  WATER_Y: 0,
  PODIUM_TOP_Y: 2.0,
  PODIUM_STEP_Y: 1.0,
} as const;

/** Kubah langit Sydney Harbour: Biru Cerah Australia -> Golden Hour Senja. */
export const SydneySkyAndAtmosphere: React.FC<{
  frame: number;
  goldMix: number;
}> = ({ frame, goldMix }) => {
  const skyDay = getSydneySkyDayTexture();
  const skyGold = getSydneySkyGoldTexture();

  const clouds = useMemo(
    () => [
      { baseX: -58, y: 34, z: -72, s: 3.1, speed: 0.011 },
      { baseX: -16, y: 38, z: -84, s: 3.6, speed: 0.008 },
      { baseX: 28, y: 31, z: -66, s: 2.7, speed: 0.013 },
      { baseX: 60, y: 39, z: -88, s: 3.3, speed: 0.009 },
      { baseX: -36, y: 35, z: -56, s: 2.3, speed: 0.012 },
      { baseX: 12, y: 33, z: -94, s: 3.9, speed: 0.007 },
    ],
    []
  );

  const cloudColor = useMemo(() => {
    const c = new THREE.Color('#F8FAFC');
    c.lerp(new THREE.Color('#FFD1A0'), goldMix);
    return c.getStyle();
  }, [goldMix]);

  return (
    <group>
      {/* SkyDome siang cerah pelabuhan Australia */}
      <mesh renderOrder={-10}>
        <sphereGeometry args={[225, 24, 16]} />
        <meshBasicMaterial map={skyDay} side={THREE.BackSide} fog={false} depthWrite={false} />
      </mesh>

      {/* SkyDome Golden Hour senja */}
      {goldMix > 0.01 && (
        <mesh renderOrder={-9}>
          <sphereGeometry args={[220, 24, 16]} />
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
        const drift = ((cl.baseX + frame * cl.speed + 92) % 184) - 92;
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

/** Siluet ikonik low-poly Sydney Harbour Bridge di kejauhan (ramah --gl=swangle). */
const SydneyHarbourBridge: React.FC<{ goldMix: number }> = ({ goldMix }) => {
  const { upperArchGeo, lowerArchGeo, hangers } = useMemo(() => {
    const span = 56;
    const ptsUpper: THREE.Vector3[] = [];
    const ptsLower: THREE.Vector3[] = [];
    const hangerItems: { x: number; deckY: number; archY: number }[] = [];

    const segs = 28;
    for (let i = 0; i <= segs; i++) {
      const t = (i / segs) * 2 - 1; // -1..1
      const x = t * (span * 0.5);
      const yLower = 5.4 + (1 - t * t) * 14.0;
      const yUpper = 9.0 + (1 - t * t) * 14.6;
      ptsLower.push(new THREE.Vector3(x, yLower, 0));
      ptsUpper.push(new THREE.Vector3(x, yUpper, 0));
      if (i >= 2 && i <= segs - 2 && i % 2 === 0) {
        hangerItems.push({ x, deckY: 6.0, archY: yLower });
      }
    }

    const uCurve = new THREE.CatmullRomCurve3(ptsUpper);
    const lCurve = new THREE.CatmullRomCurve3(ptsLower);
    return {
      upperArchGeo: new THREE.TubeGeometry(uCurve, 28, 0.34, 6, false),
      lowerArchGeo: new THREE.TubeGeometry(lCurve, 28, 0.38, 6, false),
      hangers: hangerItems,
    };
  }, []);

  const steelColor = useMemo(() => {
    const c = new THREE.Color(V67_COLORS.bridgeSteel);
    c.lerp(new THREE.Color('#3B3548'), goldMix * 0.72);
    return c.getStyle();
  }, [goldMix]);

  const pylonColor = useMemo(() => {
    const c = new THREE.Color(V67_COLORS.bridgePylon);
    c.lerp(new THREE.Color('#9A7A6E'), goldMix * 0.65);
    return c.getStyle();
  }, [goldMix]);

  return (
    <group position={[-12, 0, -78]} rotation={[0, 0.22, 0]} scale={[1.15, 1.05, 1]}>
      {/* Geladak jembatan */}
      <mesh position={[0, 6.0, 0]}>
        <boxGeometry args={[92, 0.85, 3.2]} />
        <meshStandardMaterial color={steelColor} roughness={0.78} metalness={0.25} />
      </mesh>
      {/* Busur baja parabolik atas & bawah */}
      <mesh geometry={upperArchGeo} position={[0, 0, 1.1]}>
        <meshStandardMaterial color={steelColor} roughness={0.75} metalness={0.3} />
      </mesh>
      <mesh geometry={lowerArchGeo} position={[0, 0, 1.1]}>
        <meshStandardMaterial color={steelColor} roughness={0.75} metalness={0.3} />
      </mesh>
      <mesh geometry={upperArchGeo} position={[0, 0, -1.1]}>
        <meshStandardMaterial color={steelColor} roughness={0.75} metalness={0.3} />
      </mesh>
      <mesh geometry={lowerArchGeo} position={[0, 0, -1.1]}>
        <meshStandardMaterial color={steelColor} roughness={0.75} metalness={0.3} />
      </mesh>
      {/* Tiang gantungan vertikal (low-poly) */}
      {hangers.map((h, i) => {
        const len = Math.max(0.2, h.archY - h.deckY);
        return (
          <mesh key={i} position={[h.x, h.deckY + len * 0.5, 1.1]}>
            <boxGeometry args={[0.2, len, 0.2]} />
            <meshStandardMaterial color={steelColor} roughness={0.8} metalness={0.2} />
          </mesh>
        );
      })}
      {/* Dua pilon granit kembar kiri & kanan */}
      {[-29.5, 29.5].map((px, i) => (
        <group key={i} position={[px, 0, 0]}>
          <mesh position={[0, 6.6, 1.55]}>
            <boxGeometry args={[3.4, 13.2, 1.8]} />
            <meshStandardMaterial color={pylonColor} roughness={0.9} />
          </mesh>
          <mesh position={[0, 6.6, -1.55]}>
            <boxGeometry args={[3.4, 13.2, 1.8]} />
            <meshStandardMaterial color={pylonColor} roughness={0.9} />
          </mesh>
          {/* Cap puncak pilon */}
          <mesh position={[0, 13.5, 0]}>
            <boxGeometry args={[3.8, 1.0, 5.2]} />
            <meshStandardMaterial color={pylonColor} roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/**
 * Lingkungan Sydney Harbour Penuh:
 * - Hamparan air laut sampai horizon (TANPA lantai grid studio putih & TANPA kotak diorama)
 * - Semenanjung podium granit Bennelong Point + dermaga & pepohonan pesisir low-poly
 * - Sydney Harbour Bridge + siluet cakrawala CBD Sydney low-poly
 */
export const SydneyHarbourEnvironment: React.FC<{
  frame: number;
  goldMix: number;
}> = ({ frame, goldMix }) => {
  const waterTex = useMemo(() => {
    const t = getHarbourWaterTexture().clone();
    t.needsUpdate = true;
    t.repeat.set(9, 9);
    return t;
  }, []);

  const podiumTex = getPodiumGraniteTexture();

  // Pergerakan riak air laut pelan deterministik
  waterTex.offset.x = (frame * 0.00075) % 1;
  waterTex.offset.y = (frame * 0.00042) % 1;

  const waterColor = useMemo(() => {
    const c = new THREE.Color(V67_COLORS.waterDay);
    c.lerp(new THREE.Color(V67_COLORS.waterGold), goldMix * 0.72);
    return c.getStyle();
  }, [goldMix]);

  const skylineBuildings = useMemo(
    () => [
      { x: 18, z: -86, w: 6.2, h: 15, d: 5.5 },
      { x: 25, z: -90, w: 5.5, h: 21, d: 5.0 },
      { x: 32, z: -84, w: 6.8, h: 17, d: 5.8 },
      { x: 40, z: -88, w: 5.2, h: 26, d: 5.2 },
      { x: 47, z: -92, w: 6.4, h: 19, d: 5.5 },
      { x: 55, z: -86, w: 7.2, h: 14, d: 6.2 },
      { x: 64, z: -94, w: 5.8, h: 18, d: 5.2 },
      { x: -48, z: -96, w: 8.5, h: 9, d: 6.5 },
      { x: -58, z: -92, w: 7.2, h: 12, d: 6.0 },
      { x: 12, z: -95, w: 5.0, h: 12, d: 5.0 },
    ],
    []
  );

  const cityColor = useMemo(() => {
    const c = new THREE.Color(V67_COLORS.cityDay);
    c.lerp(new THREE.Color(V67_COLORS.cityGold), goldMix * 0.78);
    return c.getStyle();
  }, [goldMix]);

  const parkColor = useMemo(() => {
    const c = new THREE.Color('#4B8B5E');
    c.lerp(new THREE.Color('#4D6644'), goldMix * 0.65);
    return c.getStyle();
  }, [goldMix]);

  // Lampu dermaga hangat menyala saat Golden Hour
  const bollardPositions: [number, number][] = useMemo(
    () => [
      [-12.6, 8.5], [-12.6, 1.5], [-12.6, -5.5],
      [12.6, 8.5], [12.6, 1.5], [12.6, -5.5],
      [-7.5, 11.4], [0, 11.4], [7.5, 11.4],
    ],
    []
  );

  return (
    <group>
      {/* Hamparan lautan luas Sydney Harbour sampai cakrawala (NO Reflector, ramah --gl=swangle) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, HARBOUR_DIMS.WATER_Y, 0]} receiveShadow>
        <planeGeometry args={[360, 360]} />
        <meshStandardMaterial
          map={waterTex}
          color={waterColor}
          roughness={0.28}
          metalness={0.18}
        />
      </mesh>

      {/* Semenanjung Bennelong Point — Tanggul laut batu granit gelap */}
      <mesh position={[0, 0.55, -2.5]} castShadow receiveShadow>
        <boxGeometry args={[27.2, 1.15, 29.6]} />
        <meshStandardMaterial color={V67_COLORS.seawallDark} roughness={0.9} metalness={0.04} />
      </mesh>

      {/* Promenade tepi laut bawah (offset >= 0.04 agar bebas Z-fighting) */}
      <mesh position={[0, 1.18, -2.2]} castShadow receiveShadow>
        <boxGeometry args={[25.8, 0.24, 28.4]} />
        <meshStandardMaterial map={podiumTex} color={V67_COLORS.podiumWall} roughness={0.86} />
      </mesh>

      {/* Dek utama Podium Opera House bertingkat granit hangat */}
      <mesh position={[0, 1.62, -2.0]} castShadow receiveShadow>
        <boxGeometry args={[22.4, 0.76, 24.4]} />
        <meshStandardMaterial map={podiumTex} color={V67_COLORS.podiumGranite} roughness={0.82} />
      </mesh>

      {/* Tangga monumental lebar menghadap utara/depan pelabuhan (+Z) */}
      {[0, 1, 2, 3].map((step) => (
        <mesh
          key={step}
          position={[0, 1.24 + step * 0.17, 11.4 - step * 0.42]}
          receiveShadow
        >
          <boxGeometry args={[17.2, 0.16, 0.48]} />
          <meshStandardMaterial color="#BEA692" roughness={0.86} />
        </mesh>
      ))}

      {/* Perpanjangan semenanjung ke arah kota belakang (-Z) & taman pesisir Royal Botanic */}
      <mesh position={[2, 0.65, -29]} receiveShadow>
        <boxGeometry args={[32, 1.35, 26]} />
        <meshStandardMaterial color={parkColor} roughness={0.95} />
      </mesh>
      {/* Deretan pohon low-poly pesisir */}
      {[
        [-8.5, -24, 2.2], [-3.2, -28, 2.5], [4.5, -25, 2.1],
        [10.8, -26, 2.4], [14.2, -22, 1.9], [-11.4, -29, 2.3],
      ].map(([tx, tz, sc], i) => (
        <group key={i} position={[tx, 1.32, tz]}>
          <mesh position={[0, 0.55, 0]}>
            <cylinderGeometry args={[0.16, 0.24, 1.1, 5]} />
            <meshStandardMaterial color="#5A4032" roughness={0.95} />
          </mesh>
          <mesh position={[0, 1.45, 0]} scale={[sc * 0.62, sc * 0.5, sc * 0.62]}>
            <dodecahedronGeometry args={[1.0, 0]} />
            <meshStandardMaterial color={parkColor} roughness={0.94} />
          </mesh>
        </group>
      ))}

      {/* Lampu bollard dermaga (berpendar hangat saat Golden Hour) */}
      {bollardPositions.map(([bx, bz], i) => (
        <group key={i} position={[bx, 1.32, bz]}>
          <mesh position={[0, 0.34, 0]}>
            <cylinderGeometry args={[0.09, 0.11, 0.68, 6]} />
            <meshStandardMaterial color="#334155" roughness={0.7} metalness={0.3} />
          </mesh>
          <mesh position={[0, 0.72, 0]}>
            <sphereGeometry args={[0.12, 8, 6]} />
            <meshStandardMaterial
              color={goldMix > 0.2 ? '#FEF08A' : '#E2E8F0'}
              emissive="#F59E0B"
              emissiveIntensity={0.08 + goldMix * 1.6}
            />
          </mesh>
        </group>
      ))}

      {/* Sydney Harbour Bridge di cakrawala kiri-tengah */}
      <SydneyHarbourBridge goldMix={goldMix} />

      {/* Siluet Cakrawala Kota Sydney CBD */}
      {skylineBuildings.map((b, i) => (
        <mesh key={i} position={[b.x, b.h * 0.5, b.z]}>
          <boxGeometry args={[b.w, b.h, b.d]} />
          <meshStandardMaterial color={cityColor} roughness={0.86} metalness={0.12} />
        </mesh>
      ))}
      {/* Jarum ikonik Sydney Tower low-poly di kejauhan */}
      <group position={[36, 0, -96]}>
        <mesh position={[0, 16.5, 0]}>
          <cylinderGeometry args={[0.45, 0.7, 33, 6]} />
          <meshStandardMaterial color={cityColor} roughness={0.6} metalness={0.3} />
        </mesh>
        <mesh position={[0, 31.5, 0]}>
          <cylinderGeometry args={[2.1, 1.5, 2.2, 8]} />
          <meshStandardMaterial
            color={goldMix > 0.2 ? '#FDE68A' : '#CBD5E1'}
            emissive="#F59E0B"
            emissiveIntensity={0.1 + goldMix * 0.6}
            roughness={0.4}
            metalness={0.4}
          />
        </mesh>
        <mesh position={[0, 36.2, 0]}>
          <cylinderGeometry args={[0.08, 0.22, 8, 5]} />
          <meshStandardMaterial color={cityColor} />
        </mesh>
      </group>

      {/* Perahu feri / layar mungil di teluk kejauhan (gerak lambat) */}
      {[
        { z: 24, dir: 1, baseX: -18, speed: 0.018 },
        { z: -42, dir: -1, baseX: 28, speed: 0.014 },
      ].map((boat, i) => {
        const bx = ((boat.baseX + frame * boat.speed * boat.dir + 70) % 140) - 70;
        return (
          <group key={i} position={[bx, 0.18, boat.z]} rotation={[0, boat.dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]}>
            <mesh position={[0, 0.15, 0]}>
              <boxGeometry args={[1.1, 0.45, 3.0]} />
              <meshStandardMaterial color="#F8FAFC" roughness={0.6} />
            </mesh>
            <mesh position={[0, 1.3, 0.15]}>
              <coneGeometry args={[0.75, 2.2, 3]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.8} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};
