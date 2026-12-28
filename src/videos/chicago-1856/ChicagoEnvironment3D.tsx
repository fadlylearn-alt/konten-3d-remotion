import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  getChicagoSkyClearTexture,
  getChicagoSkyOvercastTexture,
  getCobblestoneRoadTexture,
  getFillSoilTexture,
  getNeighborBrickTexture,
  getSoilCutawayTexture,
  V64_COLORS,
} from './textures';

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** SkyDome mendung-hangat Chicago 1850-an -> sore cerah modern + awan low-poly bergerak pelan. */
export const ChicagoSkyAndAtmosphere: React.FC<{
  frame: number;
  clearMix: number;
}> = ({ frame, clearMix }) => {
  const skyOvercast = getChicagoSkyOvercastTexture();
  const skyClear = getChicagoSkyClearTexture();

  const clouds = useMemo(
    () => [
      { baseX: -36, y: 26, z: -56, s: 2.6, speed: 0.012 },
      { baseX: 12, y: 31, z: -64, s: 3.0, speed: 0.009 },
      { baseX: 44, y: 24, z: -48, s: 2.2, speed: 0.014 },
      { baseX: -14, y: 35, z: -74, s: 3.3, speed: 0.008 },
      { baseX: -52, y: 25, z: -40, s: 2.4, speed: 0.011 },
      { baseX: 30, y: 29, z: -72, s: 2.5, speed: 0.01 },
    ],
    []
  );

  const cloudColor = useMemo(
    () => new THREE.Color('#D4D8DD').lerp(new THREE.Color('#FFF8EC'), clearMix).getStyle(),
    [clearMix]
  );

  return (
    <group>
      {/* Kubah langit mendung-hangat */}
      <mesh renderOrder={-10}>
        <sphereGeometry args={[154, 24, 16]} />
        <meshBasicMaterial map={skyOvercast} side={THREE.BackSide} fog={false} depthWrite={false} />
      </mesh>

      {/* Kubah langit sore cerah (transisi mulus) */}
      {clearMix > 0.01 && (
        <mesh renderOrder={-9}>
          <sphereGeometry args={[150, 24, 16]} />
          <meshBasicMaterial
            map={skyClear}
            side={THREE.BackSide}
            transparent
            opacity={clearMix}
            fog={false}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Awan low-poly */}
      {clouds.map((cl, i) => {
        const drift = ((cl.baseX + frame * cl.speed + 76) % 152) - 76;
        return (
          <group key={i} position={[drift, cl.y, cl.z]} scale={[cl.s, cl.s * 0.52, cl.s * 0.68]}>
            <mesh position={[0, 0, 0]}>
              <dodecahedronGeometry args={[1.65, 0]} />
              <meshStandardMaterial color={cloudColor} roughness={0.96} metalness={0} />
            </mesh>
            <mesh position={[-1.45, -0.22, 0.12]}>
              <dodecahedronGeometry args={[1.2, 0]} />
              <meshStandardMaterial color={cloudColor} roughness={0.96} metalness={0} />
            </mesh>
            <mesh position={[1.38, -0.18, -0.1]}>
              <dodecahedronGeometry args={[1.28, 0]} />
              <meshStandardMaterial color={cloudColor} roughness={0.96} metalness={0} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

interface NeighborBuilding {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  colorIdx: number;
}

/**
 * Lingkungan Kota Chicago Klasik 1850-an + Tepian Danau Michigan + Street Block.
 * Front-open cutaway: tanah depan di z > 4.6 dipotong rata saat cutawayMix > 0
 * agar pipa drainase, timbunan jalan baru, dan dongkrak sekrup terlihat 100% jelas.
 */
export const ChicagoCityLandscape: React.FC<{
  frame: number;
  clearMix: number;
  cutawayMix: number;
  jacksCutawayMix: number; // buka bay jalan tepat di depan hotel agar ratusan dongkrak sekrup terlihat 100%!
  streetRaiseProgress: number; // 0 = jalan rawa lama (y=0), 1 = jalan baru (y=2.2)
  neighborRaiseProgress: number; // gedung tetangga ikut naik mulus di closing
  puddleOpacity: number;
}> = ({
  frame,
  clearMix,
  cutawayMix,
  jacksCutawayMix,
  streetRaiseProgress,
  neighborRaiseProgress,
  puddleOpacity,
}) => {
  const cobbleTex = getCobblestoneRoadTexture();
  const neighborTex = getNeighborBrickTexture();
  const soilCutTex = getSoilCutawayTexture();
  const fillSoilTex = getFillSoilTexture();

  const wallRef = useRef<THREE.InstancedMesh>(null);
  const corniceRef = useRef<THREE.InstancedMesh>(null);
  const winRef = useRef<THREE.InstancedMesh>(null);

  const RAISE_H = 2.2;
  const raisedY = streetRaiseProgress * RAISE_H;
  const neighborY = neighborRaiseProgress * RAISE_H;

  // Bangunan kota Chicago abad 19 di kiri, belakang, dan cakrawala kota (terbuka ke Danau Michigan di +X dan kamera di +Z)
  const buildings = useMemo<NeighborBuilding[]>(() => {
    const rnd = mulberry32(6420);
    const list: NeighborBuilding[] = [];

    // Deretan gedung hero kiri & kanan belakang sejajar blok hotel utama (hotel di x [-7.2..4.2], z [-7.2..-0.4])
    list.push({ x: -12.4, z: -4.1, w: 6.4, d: 6.2, h: 6.4, colorIdx: 0 });
    list.push({ x: -19.6, z: -4.2, w: 6.2, d: 6.0, h: 5.5, colorIdx: 1 });
    list.push({ x: -27.2, z: -4.0, w: 7.0, d: 6.2, h: 7.1, colorIdx: 2 });

    // Blok belakang (seberang gang belakang z ~ -16..-44)
    for (let row = 0; row < 3; row++) {
      const zBase = -16.8 - row * 12.2;
      for (let col = 0; col < 10; col++) {
        const x = -48 + col * 6.8 + (rnd() - 0.5) * 1.4;
        if (x > 9.5) continue; // berhenti di tepi Danau Michigan
        list.push({
          x,
          z: zBase + (rnd() - 0.5) * 2.2,
          w: 4.8 + rnd() * 2.2,
          d: 4.8 + rnd() * 2.0,
          h: 4.4 + rnd() * 4.4,
          colorIdx: (row + col) % 4,
        });
      }
    }

    // Blok kiri jauh hingga horizon
    for (let row = 0; row < 4; row++) {
      const xBase = -26 - row * 10.5;
      for (let i = 0; i < 6; i++) {
        const z = -12 + i * 7.8 + (rnd() - 0.5) * 1.5;
        if (z > 6 && xBase > -34) continue; // jaga ruang pandang kamera depan-kiri
        list.push({
          x: xBase + (rnd() - 0.5) * 2.0,
          z,
          w: 5.4 + rnd() * 2.4,
          d: 5.2 + rnd() * 2.0,
          h: 4.2 + rnd() * 4.8,
          colorIdx: (row + i + 1) % 4,
        });
      }
    }

    return list;
  }, []);

  const palette = useMemo(
    () => [
      new THREE.Color(V64_COLORS.neighborWallA),
      new THREE.Color(V64_COLORS.neighborWallB),
      new THREE.Color(V64_COLORS.neighborWallC),
      new THREE.Color(V64_COLORS.neighborWallD),
    ],
    []
  );

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const wMesh = wallRef.current;
    const cMesh = corniceRef.current;
    const winMesh = winRef.current;
    if (!wMesh || !cMesh || !winMesh) return;

    buildings.forEach((b, i) => {
      const yBase = neighborY;
      // Badan gedung bata
      dummy.position.set(b.x, yBase + b.h / 2, b.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(b.w, b.h, b.d);
      dummy.updateMatrix();
      wMesh.setMatrixAt(i, dummy.matrix);
      wMesh.setColorAt(i, palette[b.colorIdx]);

      // Lis atap krem klasik (cornice)
      dummy.position.set(b.x, yBase + b.h + 0.16, b.z);
      dummy.scale.set(b.w + 0.28, 0.32, b.d + 0.28);
      dummy.updateMatrix();
      cMesh.setMatrixAt(i, dummy.matrix);

      // Pita jendela lantai (2 baris gelap sederhana yang menyatu rapi)
      dummy.position.set(b.x, yBase + b.h * 0.62, b.z);
      dummy.scale.set(b.w + 0.06, 0.42, b.d + 0.06);
      dummy.updateMatrix();
      winMesh.setMatrixAt(i, dummy.matrix);
    });

    wMesh.instanceMatrix.needsUpdate = true;
    cMesh.instanceMatrix.needsUpdate = true;
    winMesh.instanceMatrix.needsUpdate = true;
    if (wMesh.instanceColor) wMesh.instanceColor.needsUpdate = true;
  }, [buildings, neighborY, palette]);

  // Warna air danau bertransisi dari muram-cokelat-biru -> biru jernih segar
  const lakeColor = useMemo(
    () => new THREE.Color('#275066').lerp(new THREE.Color('#2C84B5'), clearMix).getStyle(),
    [clearMix]
  );

  // Skala apron tanah depan agar terbuka 100% saat cutaway (z > 4.6 hilang mulus)
  const frontApronOpacity = Math.max(0, 1 - cutawayMix * 1.4);

  // Gerak riak air halus di Danau Michigan
  const rippleOffset = (frame * 0.025) % 2.4;

  // Tinggi lapisan timbunan tanah baru (menutup dari y=0 ke y=raisedY)
  const fillVisible = streetRaiseProgress > 0.01;

  // Lampu jalan klasik abad 19 menyala hangat saat closing
  const lampGlow = 0.25 + clearMix * 0.9;

  return (
    <group>
      {/* ========== DASAR TANAH KOTA (DARI KIRI JAUH HINGGA TEPI DANAU x = 9.5) ========== */}
      {/* Blok daratan utama belakang potongan (z dari -140 sampai +4.6) */}
      <mesh position={[-65, -2.0, -67.7]} receiveShadow>
        <boxGeometry args={[149, 4.0, 144.6]} />
        <meshStandardMaterial map={soilCutTex} color="#FFFFFF" roughness={0.95} />
      </mesh>

      {/* Permukaan jalan lama (y = 0.02 anti Z-fighting) di area blok kota */}
      <mesh position={[-30, 0.02, 2.05]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[79, 5.1]} />
        <meshStandardMaterial map={cobbleTex} color="#786F64" roughness={0.94} polygonOffset polygonOffsetFactor={-1} />
      </mesh>

      {/* Jalan utama belakang hotel / kota sampai cakrawala kiri */}
      <mesh position={[-65, 0.01, -67.7]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[149, 144.6]} />
        <meshStandardMaterial
          color={new THREE.Color('#6E655B').lerp(new THREE.Color('#8A857C'), clearMix)}
          roughness={0.95}
        />
      </mesh>

      {/* Apron tanah depan (HANYA tampil saat cutaway tertutup di Hook & Closing!) */}
      {frontApronOpacity > 0.03 && (
        <mesh
          position={[-30, -2.0 + (streetRaiseProgress * RAISE_H) / 2, 72.3]}
          receiveShadow
        >
          <boxGeometry args={[79, 4.0 + streetRaiseProgress * RAISE_H, 135.4]} />
          <meshStandardMaterial
            color={streetRaiseProgress > 0.35 ? '#88837A' : '#655A4D'}
            transparent={frontApronOpacity < 0.99}
            opacity={frontApronOpacity}
            roughness={0.94}
          />
        </mesh>
      )}

      {/* ========== BIDANG POTONGAN DEPAN (TRUE FRONT-OPEN CUTAWAY FACE @ z = 4.6) ========== */}
      {/* Lapisan tanah rawa asli (tampak berlapis jelas) */}
      <mesh position={[-12, -1.9, 4.62]}>
        <boxGeometry args={[43, 3.8, 0.08]} />
        <meshStandardMaterial map={soilCutTex} roughness={0.96} />
      </mesh>
      {/* Garis tipis permukaan jalan rawa lama (elevasi 0.0 m) */}
      <mesh position={[-12, 0.0, 4.64]}>
        <boxGeometry args={[43, 0.14, 0.14]} />
        <meshStandardMaterial color="#463E34" roughness={0.92} />
      </mesh>

      {/* Genangan air rawa cokelat kotor di jalanan lama (Scene 1 & awal Scene 2) */}
      {puddleOpacity > 0.02 && (
        <group>
          <mesh position={[-2.0, 0.055, 2.3]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[23.5, 4.3]} />
            <meshStandardMaterial
              color={V64_COLORS.mudPuddle}
              transparent
              opacity={0.78 * puddleOpacity}
              roughness={0.18}
              metalness={0.12}
              depthWrite={false}
            />
          </mesh>
          {/* Riak lumpur tipis */}
          <mesh position={[-6.5, 0.075, 2.1]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.9, 1.05, 16]} />
            <meshBasicMaterial color="#8A765A" transparent opacity={0.45 * puddleOpacity} depthWrite={false} />
          </mesh>
          <mesh position={[3.2, 0.075, 2.7]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.1, 1.28, 16]} />
            <meshBasicMaterial color="#8A765A" transparent opacity={0.4 * puddleOpacity} depthWrite={false} />
          </mesh>
        </group>
      )}

      {/* ========== TIMBUNAN TANAH & JALAN BATU BARU (+3 METER) ========== */}
      {fillVisible && (() => {
        // Saat Scene 3 (dongkrak sekrup), bay depan hotel [-7.6 .. +4.6] dibuka mulus agar 100% bebas halangan!
        const bayOpacity = Math.max(0, 1 - jacksCutawayMix * 1.15);
        const showCenterBay = bayOpacity > 0.04;
        const roadCol = new THREE.Color('#B5AEA1').lerp(new THREE.Color('#D1CBC0'), clearMix);
        return (
          <group>
            {/* Sayap KIRI timbunan & jalan baru (x dari -69.5 ke -7.6 -> lebar 61.9, pusat -38.55) */}
            <mesh position={[-38.55, raisedY / 2, 1.45]} receiveShadow castShadow>
              <boxGeometry args={[61.9, Math.max(0.06, raisedY), 4.1]} />
              <meshStandardMaterial map={fillSoilTex} roughness={0.93} />
            </mesh>
            <mesh position={[-38.55, raisedY + 0.05, 2.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[61.9, 5.2]} />
              <meshStandardMaterial
                map={cobbleTex}
                color={roadCol}
                roughness={0.86}
                polygonOffset
                polygonOffsetFactor={-1}
              />
            </mesh>

            {/* Sayap KANAN timbunan & jalan baru (x dari +4.6 ke +9.5 -> lebar 4.9, pusat +7.05) */}
            <mesh position={[7.05, raisedY / 2, 1.45]} receiveShadow castShadow>
              <boxGeometry args={[4.9, Math.max(0.06, raisedY), 4.1]} />
              <meshStandardMaterial map={fillSoilTex} roughness={0.93} />
            </mesh>
            <mesh position={[7.05, raisedY + 0.05, 2.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[4.9, 5.2]} />
              <meshStandardMaterial
                map={cobbleTex}
                color={roadCol}
                roughness={0.86}
                polygonOffset
                polygonOffsetFactor={-1}
              />
            </mesh>

            {/* Bay TENGAH tepat di depan hotel (terbuka penuh saat dongkrak sekrup aktif!) */}
            {showCenterBay && (
              <group>
                <mesh position={[-1.5, raisedY / 2, 1.45]} receiveShadow castShadow>
                  <boxGeometry args={[12.2, Math.max(0.06, raisedY), 4.1]} />
                  <meshStandardMaterial
                    map={fillSoilTex}
                    transparent={bayOpacity < 0.99}
                    opacity={bayOpacity}
                    roughness={0.93}
                  />
                </mesh>
                <mesh position={[-1.5, raisedY + 0.05, 2.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                  <planeGeometry args={[12.2, 5.2]} />
                  <meshStandardMaterial
                    map={cobbleTex}
                    color={roadCol}
                    transparent={bayOpacity < 0.99}
                    opacity={bayOpacity}
                    roughness={0.86}
                    polygonOffset
                    polygonOffsetFactor={-1}
                  />
                </mesh>
                {/* Trotoar batu krem tengah */}
                <mesh position={[-1.5, raisedY + 0.14, -0.15]} receiveShadow>
                  <boxGeometry args={[12.2, 0.24, 1.35]} />
                  <meshStandardMaterial
                    color={V64_COLORS.sidewalkStone}
                    transparent={bayOpacity < 0.99}
                    opacity={bayOpacity}
                    roughness={0.84}
                  />
                </mesh>
              </group>
            )}

            {/* Lapisan potongan depan timbunan tanah baru di belakang pipa cutaway (z = 3.92) agar tampak jelas */}
            <mesh position={[-0.2, raisedY / 2, 3.92]}>
              <boxGeometry args={[19.4, Math.max(0.06, raisedY), 0.12]} />
              <meshStandardMaterial
                map={fillSoilTex}
                transparent={jacksCutawayMix > 0.05}
                opacity={Math.max(0, 1 - jacksCutawayMix * 1.15)}
                roughness={0.94}
              />
            </mesh>

            {/* Trotoar batu krem kiri & kanan */}
            <mesh position={[-19.5, raisedY + 0.14, -0.15]} receiveShadow>
              <boxGeometry args={[23.8, 0.24, 1.35]} />
              <meshStandardMaterial color={V64_COLORS.sidewalkStone} roughness={0.84} />
            </mesh>
            <mesh position={[7.05, raisedY + 0.14, -0.15]} receiveShadow>
              <boxGeometry args={[4.9, 0.24, 1.35]} />
              <meshStandardMaterial color={V64_COLORS.sidewalkStone} roughness={0.84} />
            </mesh>

            {/* Tembok penahan tepi pantai (seawall) di batas x = 9.5 */}
            <mesh position={[9.45, raisedY / 2 - 0.5, 2.0]} castShadow receiveShadow>
              <boxGeometry args={[0.55, raisedY + 1.0, 5.4]} />
              <meshStandardMaterial color="#8A8479" roughness={0.88} />
            </mesh>
            {/* Timbunan kota kiri jauh & belakang saat closing */}
            <mesh position={[-38, raisedY / 2, -45]} receiveShadow>
              <boxGeometry args={[95, Math.max(0.06, raisedY), 92]} />
              <meshStandardMaterial color="#827D73" roughness={0.95} />
            </mesh>
          </group>
        );
      })()}

      {/* Lampu jalan besi klasik abad 19 sepanjang trotoar baru (muncul saat jalan selesai naik) */}
      {streetRaiseProgress > 0.72 && (
        <group>
          {[-14, -7.8, -0.2, 6.2].map((lx, idx) => {
            if (lx === -0.2 && jacksCutawayMix > 0.1) return null;
            return (
              <group key={idx} position={[lx, raisedY + 0.2, 0.12]}>
              <mesh position={[0, 1.45, 0]} castShadow>
                <cylinderGeometry args={[0.06, 0.1, 2.9, 6]} />
                <meshStandardMaterial color="#2C3238" roughness={0.55} metalness={0.5} />
              </mesh>
              <mesh position={[0, 2.95, 0]}>
                <boxGeometry args={[0.32, 0.38, 0.32]} />
                <meshStandardMaterial
                  color="#FFF3C4"
                  emissive="#F59E0B"
                  emissiveIntensity={lampGlow}
                  roughness={0.25}
                />
              </mesh>
              <mesh position={[0, 3.2, 0]}>
                <coneGeometry args={[0.26, 0.22, 4]} />
                <meshStandardMaterial color="#1F2429" roughness={0.6} metalness={0.5} />
              </mesh>
            </group>
            );
          })}
        </group>
      )}

      {/* ========== DANAU MICHIGAN (SISI KANAN x > 9.5 HINGGA HORIZON) ========== */}
      <group>
        {/* Dasar danau (terlihat tipis di cutaway) */}
        <mesh position={[78, -2.4, 0]} receiveShadow>
          <boxGeometry args={[138, 2.6, 280]} />
          <meshStandardMaterial color="#3B4D54" roughness={0.98} />
        </mesh>
        {/* Muka air Danau Michigan — hampir sejajar y = 0.0 (elevasi -0.15 m)! */}
        <mesh position={[78, -0.15, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[138, 280]} />
          <meshStandardMaterial
            color={lakeColor}
            transparent
            opacity={0.78}
            roughness={0.24}
            metalness={0.18}
          />
        </mesh>
        {/* Garis gelombang putih halus bergerak pelan di tepi danau */}
        {[0, 1, 2].map((ri) => (
          <mesh
            key={ri}
            position={[11.2 + ri * 2.2 + rippleOffset * 0.45, -0.1, 1.5 - ri * 1.4]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[0.28, 12.0]} />
            <meshBasicMaterial color="#E0F2FE" transparent opacity={0.34 - ri * 0.08} depthWrite={false} />
          </mesh>
        ))}
        {/* Potongan air Danau Michigan di bidang depan cutaway (z = 4.6) */}
        <mesh position={[19.5, -0.68, 4.62]}>
          <boxGeometry args={[20.0, 1.06, 0.08]} />
          <meshStandardMaterial color={lakeColor} transparent opacity={0.72} roughness={0.25} />
        </mesh>
      </group>

      {/* ========== DERETAN GEDUNG BATA TETANGGA CHICAGO 1850-AN (InstancedMesh) ========== */}
      <instancedMesh ref={wallRef} args={[undefined, undefined, buildings.length]} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial map={neighborTex} roughness={0.9} metalness={0.02} />
      </instancedMesh>
      <instancedMesh ref={corniceRef} args={[undefined, undefined, buildings.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={V64_COLORS.hotelTrimCream} roughness={0.85} />
      </instancedMesh>
      <instancedMesh ref={winRef} args={[undefined, undefined, buildings.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={V64_COLORS.windowDark} roughness={0.6} />
      </instancedMesh>
    </group>
  );
};
