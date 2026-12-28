import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getAkashiOceanTexture,
  getAkashiSkyDayTexture,
  getAkashiSkyGoldTexture,
  getAkashiSkyQuakeTexture,
  getSeabedStrataTexture,
  V65_COLORS,
} from './textures';

const WATER_Y = 0;
const SEABED_Y = -4.2;
const BEDROCK_BOTTOM_Y = -10.8;

/** Kubah langit Selat Akashi: Siang Cerah -> Mendung Gempa Kobe -> Golden Hour Senja. */
export const AkashiSkyAndAtmosphere: React.FC<{
  frame: number;
  quakeMix: number;
  goldMix: number;
}> = ({ frame, quakeMix, goldMix }) => {
  const skyDay = getAkashiSkyDayTexture();
  const skyQuake = getAkashiSkyQuakeTexture();
  const skyGold = getAkashiSkyGoldTexture();

  const clouds = useMemo(
    () => [
      { baseX: -48, y: 26, z: -58, s: 2.8, speed: 0.012 },
      { baseX: -12, y: 31, z: -68, s: 3.4, speed: 0.009 },
      { baseX: 24, y: 24, z: -52, s: 2.6, speed: 0.014 },
      { baseX: 52, y: 33, z: -72, s: 3.0, speed: 0.01 },
      { baseX: -30, y: 29, z: -48, s: 2.2, speed: 0.013 },
      { baseX: 8, y: 27, z: -78, s: 3.6, speed: 0.008 },
    ],
    []
  );

  const cloudColor = useMemo(() => {
    const c = new THREE.Color('#F8FAFC');
    c.lerp(new THREE.Color('#6E7382'), quakeMix * 0.85);
    c.lerp(new THREE.Color('#FFD2A1'), goldMix);
    return c.getStyle();
  }, [quakeMix, goldMix]);

  return (
    <group>
      {/* SkyDome siang biru laut */}
      <mesh renderOrder={-10}>
        <sphereGeometry args={[210, 24, 16]} />
        <meshBasicMaterial map={skyDay} side={THREE.BackSide} fog={false} depthWrite={false} />
      </mesh>

      {/* SkyDome mendung saat Gempa Kobe 1995 */}
      {quakeMix > 0.01 && (
        <mesh renderOrder={-9}>
          <sphereGeometry args={[206, 24, 16]} />
          <meshBasicMaterial
            map={skyQuake}
            side={THREE.BackSide}
            transparent
            opacity={quakeMix}
            fog={false}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* SkyDome senja Golden Hour */}
      {goldMix > 0.01 && (
        <mesh renderOrder={-8}>
          <sphereGeometry args={[202, 24, 16]} />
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
        const drift = ((cl.baseX + frame * cl.speed + 82) % 164) - 82;
        return (
          <group key={i} position={[drift, cl.y, cl.z]} scale={[cl.s, cl.s * 0.54, cl.s * 0.68]}>
            <mesh position={[0, 0, 0]}>
              <dodecahedronGeometry args={[1.6, 0]} />
              <meshStandardMaterial color={cloudColor} roughness={0.96} metalness={0} />
            </mesh>
            <mesh position={[-1.4, -0.22, 0.14]}>
              <dodecahedronGeometry args={[1.18, 0]} />
              <meshStandardMaterial color={cloudColor} roughness={0.96} metalness={0} />
            </mesh>
            <mesh position={[1.38, -0.18, -0.12]}>
              <dodecahedronGeometry args={[1.28, 0]} />
              <meshStandardMaterial color={cloudColor} roughness={0.96} metalness={0} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/**
 * Siluet Pegunungan Kobe (kiri / -X) & Pulau Awaji (kanan / +X) + Latar Cakrawala.
 * Sisi selatan (Pulau Awaji) ikut bergeser halus saat sesar bumi bergerak.
 */
const CoastalMountains: React.FC<{
  southShift: number;
  quakeMix: number;
  goldMix: number;
}> = ({ southShift, quakeMix, goldMix }) => {
  const mountainColor = useMemo(() => {
    const c = new THREE.Color(V65_COLORS.mountainGreen);
    c.lerp(new THREE.Color(V65_COLORS.mountainQuake), quakeMix * 0.72);
    c.lerp(new THREE.Color(V65_COLORS.mountainGold), goldMix * 0.85);
    return c.getStyle();
  }, [quakeMix, goldMix]);

  const farRidgeColor = useMemo(() => {
    const c = new THREE.Color(V65_COLORS.mountainDay);
    c.lerp(new THREE.Color('#343B47'), quakeMix * 0.75);
    c.lerp(new THREE.Color('#7C5C62'), goldMix * 0.8);
    return c.getStyle();
  }, [quakeMix, goldMix]);

  const kobePeaks = useMemo(
    () => [
      { x: -46, h: 17, r: 19, z: -8 },
      { x: -58, h: 24, r: 23, z: -24 },
      { x: -39, h: 13, r: 16, z: -32 },
      { x: -52, h: 18, r: 21, z: 14 },
    ],
    []
  );

  const awajiPeaks = useMemo(
    () => [
      { x: 44, h: 15, r: 18, z: -10 },
      { x: 56, h: 22, r: 22, z: -24 },
      { x: 39, h: 12, r: 15, z: 12 },
      { x: 54, h: 17, r: 20, z: 18 },
    ],
    []
  );

  const farPeaks = useMemo(
    () => [
      { x: -64, h: 19, r: 28, z: -72 },
      { x: -28, h: 14, r: 26, z: -78 },
      { x: 6, h: 12, r: 25, z: -82 },
      { x: 36, h: 17, r: 27, z: -76 },
      { x: 68, h: 21, r: 29, z: -70 },
    ],
    []
  );

  return (
    <group>
      {/* Pegunungan Kobe (kiri, tetap) */}
      <group>
        {/* Daratan pantai Kobe */}
        <mesh position={[-39, 0.25, -4]} receiveShadow>
          <boxGeometry args={[29, 2.2, 68]} />
          <meshStandardMaterial color={mountainColor} roughness={0.93} />
        </mesh>
        {kobePeaks.map((p, i) => (
          <mesh key={`kobe-${i}`} position={[p.x, p.h * 0.42, p.z]}>
            <coneGeometry args={[p.r, p.h, 6]} />
            <meshStandardMaterial color={mountainColor} roughness={0.95} />
          </mesh>
        ))}
      </group>

      {/* Pulau Awaji (kanan, ikut bergeser bersama lempeng selatan) */}
      <group position={[southShift, 0, 0]}>
        <mesh position={[39, 0.25, -4]} receiveShadow>
          <boxGeometry args={[29, 2.2, 68]} />
          <meshStandardMaterial color={mountainColor} roughness={0.93} />
        </mesh>
        {awajiPeaks.map((p, i) => (
          <mesh key={`awaji-${i}`} position={[p.x, p.h * 0.42, p.z]}>
            <coneGeometry args={[p.r, p.h, 6]} />
            <meshStandardMaterial color={mountainColor} roughness={0.95} />
          </mesh>
        ))}
      </group>

      {/* Pegunungan cakrawala jauh */}
      {farPeaks.map((p, i) => (
        <mesh key={`far-${i}`} position={[p.x, p.h * 0.36, p.z]}>
          <coneGeometry args={[p.r, p.h, 6]} />
          <meshStandardMaterial color={farRidgeColor} roughness={0.96} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * Selat Akashi Penuh + TRUE FRONT-OPEN CUTAWAY DASAR LAUT + Patahan Sesar Tektonik!
 *
 * Saat cutawayMix -> 1:
 * - Bidang laut depan (z > -0.8) memudar & turun agar lapisan dasar laut 100% terbuka!
 * - Potongan dasar laut terbagi menjadi Lempeng Kobe (tetap) & Lempeng Awaji (bergeser +southShift).
 * - Garis sesar merah menyala tepat di antara dua fondasi caisson (x ≈ 0.5).
 */
export const AkashiStraitAndCutaway: React.FC<{
  frame: number;
  quakeMix: number;
  goldMix: number;
  cutawayMix: number;
  southShift: number;
  faultGlow: number;
  seismicWaveMix: number;
}> = ({ frame, quakeMix, goldMix, cutawayMix, southShift, faultGlow, seismicWaveMix }) => {
  const oceanTex = getAkashiOceanTexture();
  const strataTex = getSeabedStrataTexture();

  // Animasi riak laut pelan deterministik
  oceanTex.offset.set((frame * 0.0022) % 1, (frame * 0.0009) % 1);

  const oceanColor = useMemo(() => {
    const c = new THREE.Color(V65_COLORS.oceanDay);
    c.lerp(new THREE.Color(V65_COLORS.oceanQuake), quakeMix * 0.78);
    c.lerp(new THREE.Color(V65_COLORS.oceanGold), goldMix * 0.68);
    return c.getStyle();
  }, [quakeMix, goldMix]);

  // Saat cutaway aktif, permukaan laut depan memudar total agar lapisan tanah & caisson 100% terlihat
  const frontOceanOpacity = Math.max(0, 1 - cutawayMix * 1.15);
  const backOceanY = WATER_Y - 0.04;

  // Geometri dua lempeng tektonik dasar laut (miring di x ~ 1.2 -> -1.4 agar terlihat seperti sesar nyata!)
  const { kobeSlabGeo, awajiSlabGeo } = useMemo(() => {
    const makeSlab = (points: [number, number][]) => {
      const shape = new THREE.Shape();
      shape.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length; i++) shape.lineTo(points[i][0], points[i][1]);
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: 14,
        bevelEnabled: false,
      });
      geo.translate(0, 0, -14.2); // Muka depan persis di z = -0.2 (menghadap kamera)
      geo.computeVertexNormals();
      return geo;
    };

    // Lempeng Utara / Kobe (tetap)
    const kobe = makeSlab([
      [-36, SEABED_Y],
      [1.4, SEABED_Y],
      [-1.5, BEDROCK_BOTTOM_Y],
      [-36, BEDROCK_BOTTOM_Y],
    ]);

    // Lempeng Selatan / Awaji (bergeser +southShift ke kanan)
    const awaji = makeSlab([
      [1.4, SEABED_Y],
      [36, SEABED_Y],
      [36, BEDROCK_BOTTOM_Y],
      [-1.5, BEDROCK_BOTTOM_Y],
    ]);

    return { kobeSlabGeo: kobe, awajiSlabGeo: awaji };
  }, []);

  // Cincin gelombang seismik merah yang memancar dari pusat gempa di dasar selat
  const waveRings = useMemo(() => [0, 1, 2, 3], []);

  const faultAngle = Math.atan2(-1.5 - 1.4, BEDROCK_BOTTOM_Y - SEABED_Y); // sudut garis patahan
  const faultMidX = (1.4 + -1.5) * 0.5;
  const faultMidY = (SEABED_Y + BEDROCK_BOTTOM_Y) * 0.5;
  const faultLen = Math.hypot(1.4 - -1.5, SEABED_Y - BEDROCK_BOTTOM_Y) + 0.5;

  return (
    <group>
      {/* Laut cakrawala belakang (selalu ada agar horizon tidak pernah kosong) */}
      <mesh position={[0, backOceanY, -78]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[280, 148]} />
        <meshStandardMaterial color={oceanColor} map={oceanTex} roughness={0.42} metalness={0.14} />
      </mesh>

      {/* Laut kiri & kanan jauh (tutup horizon sisi) */}
      <mesh position={[0, backOceanY, 44]} rotation={[-Math.PI / 2, 0, 0]} visible={frontOceanOpacity > 0.02}>
        <planeGeometry args={[280, 110]} />
        <meshStandardMaterial
          color={oceanColor}
          map={oceanTex}
          roughness={0.38}
          metalness={0.16}
          transparent={cutawayMix > 0.02}
          opacity={frontOceanOpacity}
        />
      </mesh>

      {/* Jalur air laut tepat di sekitar jembatan (memudar saat cutaway terbuka) */}
      {frontOceanOpacity > 0.02 && (
        <mesh position={[0, WATER_Y, -3.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[280, 26]} />
          <meshStandardMaterial
            color={oceanColor}
            map={oceanTex}
            roughness={0.35}
            metalness={0.18}
            transparent={cutawayMix > 0.02}
            opacity={frontOceanOpacity}
          />
        </mesh>
      )}

      {/* Volume air belakang transparan saat True Front-Open Cutaway (TIDAK menghalangi depan!) */}
      {cutawayMix > 0.02 && (
        <group>
          <mesh position={[0, SEABED_Y * 0.5, -4.6]}>
            <boxGeometry args={[76, Math.abs(SEABED_Y), 3.2]} />
            <meshStandardMaterial
              color={V65_COLORS.oceanCutBack}
              transparent
              opacity={0.42 * cutawayMix}
              roughness={0.25}
              metalness={0.08}
              depthWrite={false}
            />
          </mesh>
          {/* Garis permukaan air cutaway crisp */}
          <mesh position={[0, WATER_Y + 0.02, -3.0]}>
            <boxGeometry args={[76, 0.14, 0.12]} />
            <meshStandardMaterial
              color="#7DD3FC"
              emissive="#38BDF8"
              emissiveIntensity={0.45}
              transparent
              opacity={0.85 * cutawayMix}
            />
          </mesh>

          {/* Lempeng Utara / Kobe (tetap) */}
          <mesh geometry={kobeSlabGeo} receiveShadow>
            <meshStandardMaterial map={strataTex} roughness={0.94} metalness={0.02} />
          </mesh>

          {/* Lempeng Selatan / Awaji (bergeser +southShift!) */}
          <mesh geometry={awajiSlabGeo} position={[southShift, 0, 0]} receiveShadow>
            <meshStandardMaterial map={strataTex} roughness={0.94} metalness={0.02} />
          </mesh>

          {/* Celah magma / retakan sesar merah menyala tepat di antara dua lempeng */}
          {faultGlow > 0.01 && (
            <group position={[faultMidX + southShift * 0.45, faultMidY, -0.02]} rotation={[0, 0, -faultAngle]}>
              {/* Inti patahan merah menyala */}
              <mesh>
                <boxGeometry args={[0.26 + southShift * 0.24, faultLen, 0.26]} />
                <meshStandardMaterial
                  color="#FCA5A5"
                  emissive={V65_COLORS.faultRed}
                  emissiveIntensity={1.6 + faultGlow * 1.4 + Math.sin(frame * 0.35) * 0.4}
                  transparent
                  opacity={Math.min(1, faultGlow * 1.1)}
                />
              </mesh>
              {/* Halo oranye-merah halus di tepi patahan (offset z agar bebas Z-fighting) */}
              <mesh position={[0, 0, 0.08]}>
                <boxGeometry args={[0.78 + southShift * 0.34, faultLen + 0.15, 0.08]} />
                <meshStandardMaterial
                  color={V65_COLORS.faultRed}
                  emissive={V65_COLORS.faultRed}
                  emissiveIntensity={0.95}
                  transparent
                  opacity={0.34 * faultGlow}
                  depthWrite={false}
                />
              </mesh>
            </group>
          )}

          {/* Label garis permukaan dasar laut tipis agar batas air-tanah tajam */}
          <mesh position={[-17.3, SEABED_Y + 0.06, -0.14]}>
            <boxGeometry args={[37.4, 0.12, 0.14]} />
            <meshStandardMaterial color="#D6C49E" roughness={0.9} />
          </mesh>
          <mesh position={[18.7 + southShift, SEABED_Y + 0.06, -0.14]}>
            <boxGeometry args={[34.6, 0.12, 0.14]} />
            <meshStandardMaterial color="#D6C49E" roughness={0.9} />
          </mesh>
        </group>
      )}

      {/* Gelombang Seismik Merah di atas & bawah permukaan selat saat Gempa Kobe 1995 */}
      {seismicWaveMix > 0.02 && (
        <group position={[0.4, cutawayMix > 0.2 ? SEABED_Y + 0.35 : WATER_Y + 0.18, 0]}>
          {waveRings.map((idx) => {
            const p = ((frame * 0.026 + idx * 0.25) % 1);
            const r = 1.2 + p * 18.5;
            const alpha = (1 - p) * seismicWaveMix * 0.92;
            return (
              <mesh key={idx} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[r, r + 0.55, 32]} />
                <meshBasicMaterial
                  color={idx % 2 === 0 ? '#FF3B30' : '#F97316'}
                  transparent
                  opacity={alpha}
                  side={THREE.DoubleSide}
                  depthWrite={false}
                />
              </mesh>
            );
          })}
          {/* Episentrum glow sphere */}
          <mesh position={[0, -0.05, 0.08]}>
            <sphereGeometry args={[1.05 + Math.sin(frame * 0.45) * 0.18, 16, 12]} />
            <meshStandardMaterial
              color="#FEE2E2"
              emissive={V65_COLORS.faultRed}
              emissiveIntensity={2.2}
              transparent
              opacity={0.78 * seismicWaveMix}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}

      {/* Pegunungan Kobe & Pulau Awaji */}
      <CoastalMountains southShift={southShift} quakeMix={quakeMix} goldMix={goldMix} />
    </group>
  );
};
