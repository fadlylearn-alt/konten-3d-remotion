import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  getFlorentineMarbleTexture,
  getFlorenceSkyDayTexture,
  getFlorenceSkyGoldTexture,
  getPiazzaStoneTexture,
  V63_COLORS,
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

/** SkyDome biru hangat Tuscany -> Golden Hour senja Florence + awan low-poly bergerak pelan. */
export const FlorenceSkyAndAtmosphere: React.FC<{
  frame: number;
  goldenMix: number;
}> = ({ frame, goldenMix }) => {
  const skyDay = getFlorenceSkyDayTexture();
  const skyGold = getFlorenceSkyGoldTexture();

  const clouds = useMemo(
    () => [
      { baseX: -34, y: 29, z: -56, s: 2.3, speed: 0.011 },
      { baseX: 14, y: 34, z: -64, s: 2.8, speed: 0.008 },
      { baseX: 40, y: 26, z: -50, s: 2.0, speed: 0.013 },
      { baseX: -12, y: 37, z: -72, s: 3.1, speed: 0.007 },
      { baseX: -48, y: 27, z: -42, s: 2.2, speed: 0.01 },
      { baseX: 28, y: 31, z: -70, s: 2.4, speed: 0.009 },
    ],
    []
  );

  const cloudColor = useMemo(
    () => new THREE.Color('#FFFBF5').lerp(new THREE.Color('#FFD9B0'), goldenMix).getStyle(),
    [goldenMix]
  );

  return (
    <group>
      {/* Kubah langit siang */}
      <mesh renderOrder={-10}>
        <sphereGeometry args={[152, 24, 16]} />
        <meshBasicMaterial map={skyDay} side={THREE.BackSide} fog={false} depthWrite={false} />
      </mesh>

      {/* Kubah langit Golden Hour transisi mulus */}
      {goldenMix > 0.01 && (
        <mesh renderOrder={-9}>
          <sphereGeometry args={[149, 24, 16]} />
          <meshBasicMaterial
            map={skyGold}
            side={THREE.BackSide}
            transparent
            opacity={goldenMix}
            fog={false}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Awan low-poly lembut bergerak pelan */}
      {clouds.map((cl, i) => {
        const drift = ((cl.baseX + frame * cl.speed + 72) % 144) - 72;
        return (
          <group key={i} position={[drift, cl.y, cl.z]} scale={[cl.s, cl.s * 0.58, cl.s * 0.72]}>
            <mesh position={[0, 0, 0]}>
              <dodecahedronGeometry args={[1.65, 0]} />
              <meshStandardMaterial color={cloudColor} roughness={0.96} metalness={0} />
            </mesh>
            <mesh position={[-1.45, -0.22, 0.15]}>
              <dodecahedronGeometry args={[1.15, 0]} />
              <meshStandardMaterial color={cloudColor} roughness={0.96} metalness={0} />
            </mesh>
            <mesh position={[1.4, -0.18, -0.12]}>
              <dodecahedronGeometry args={[1.25, 0]} />
              <meshStandardMaterial color={cloudColor} roughness={0.96} metalness={0} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

interface CityBuilding {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  rotY: number;
  wallIdx: number;
  roofIdx: number;
}

/** Lingkungan Kota Renaissance Florence Penuh + Perbukitan Tuscany (InstancedMesh ringan). */
export const FlorenceCityLandscape: React.FC<{
  goldenMix: number;
}> = ({ goldenMix }) => {
  const piazzaTex = getPiazzaStoneTexture();
  const marbleTex = getFlorentineMarbleTexture();

  const wallRef = useRef<THREE.InstancedMesh>(null);
  const roofRef = useRef<THREE.InstancedMesh>(null);
  const winRef = useRef<THREE.InstancedMesh>(null);
  const cypressTrunkRef = useRef<THREE.InstancedMesh>(null);
  const cypressLeafRef = useRef<THREE.InstancedMesh>(null);

  // Daftar bangunan Renaissance low-poly di sekeliling Piazza del Duomo
  const buildings = useMemo<CityBuilding[]>(() => {
    const rnd = mulberry32(6310);
    const list: CityBuilding[] = [];
    for (let ring = 0; ring < 4; ring++) {
      const rBase = 16.5 + ring * 7.8;
      const count = 16 + ring * 6;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + (rnd() - 0.5) * 0.18 + ring * 0.17;
        const r = rBase + (rnd() - 0.5) * 3.2;
        const x = Math.cos(angle) * r;
        const z = Math.sin(angle) * r;

        // Sisakan koridor pandang depan kamera (sekitar z > 9, |x| < 12) agar cutaway selalu bersih
        if (z > 8.5 && Math.abs(x) < 11.5) continue;
        // Sisakan area nave katedral (sisi kiri belakang, x in [-16..-3], z in [-5..5])
        if (x > -17.5 && x < -4.0 && Math.abs(z) < 6.8) continue;
        // Sisakan ruang Campanile Giotto di (-14.5, 9.2)
        if (Math.hypot(x - -13.5, z - 8.5) < 4.5) continue;

        list.push({
          x,
          z,
          w: 3.1 + rnd() * 2.5,
          d: 2.8 + rnd() * 2.2,
          h: 2.5 + rnd() * 2.6 - ring * 0.15,
          rotY: angle + (rnd() > 0.5 ? 0 : Math.PI / 2) + (rnd() - 0.5) * 0.25,
          wallIdx: i % 3,
          roofIdx: i % 2,
        });
      }
    }
    return list;
  }, []);

  // Deretan pohon cypress Tuscany di tepi kota dan bukit dekat
  const trees = useMemo(() => {
    const rnd = mulberry32(6322);
    const list: Array<{ x: number; z: number; s: number }> = [];
    for (let i = 0; i < 34; i++) {
      const angle = (i / 34) * Math.PI * 2 + (rnd() - 0.5) * 0.2;
      const r = 46 + rnd() * 14;
      list.push({
        x: Math.cos(angle) * r,
        z: Math.sin(angle) * r,
        s: 0.9 + rnd() * 0.55,
      });
    }
    return list;
  }, []);

  const wallPalette = useMemo(
    () => [
      new THREE.Color(V63_COLORS.cityWallCream),
      new THREE.Color(V63_COLORS.cityWallOchre),
      new THREE.Color(V63_COLORS.cityWallTerracotta),
    ],
    []
  );
  const roofPalette = useMemo(
    () => [new THREE.Color(V63_COLORS.cityRoofTile), new THREE.Color(V63_COLORS.cityRoofDark)],
    []
  );

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const wMesh = wallRef.current;
    const rMesh = roofRef.current;
    const winMesh = winRef.current;
    if (wMesh && rMesh && winMesh) {
      buildings.forEach((b, idx) => {
        // Badan bangunan Renaissance
        dummy.position.set(b.x, b.h / 2, b.z);
        dummy.rotation.set(0, b.rotY, 0);
        dummy.scale.set(b.w, b.h, b.d);
        dummy.updateMatrix();
        wMesh.setMatrixAt(idx, dummy.matrix);
        wMesh.setColorAt(idx, wallPalette[b.wallIdx]);

        // Atap limas/piramida rendah terakota merah-oranye khas Florence
        dummy.position.set(b.x, b.h + 0.62, b.z);
        dummy.rotation.set(0, b.rotY + Math.PI / 4, 0);
        dummy.scale.set(b.w * 0.78, 1.24, b.d * 0.78);
        dummy.updateMatrix();
        rMesh.setMatrixAt(idx, dummy.matrix);
        rMesh.setColorAt(idx, roofPalette[b.roofIdx]);

        // Strip jendela horizontal gelap halus (indikasi lantai)
        dummy.position.set(b.x, b.h * 0.62, b.z);
        dummy.rotation.set(0, b.rotY, 0);
        dummy.scale.set(b.w * 1.02, 0.34, b.d * 1.02);
        dummy.updateMatrix();
        winMesh.setMatrixAt(idx, dummy.matrix);
      });
      wMesh.instanceMatrix.needsUpdate = true;
      rMesh.instanceMatrix.needsUpdate = true;
      winMesh.instanceMatrix.needsUpdate = true;
      if (wMesh.instanceColor) wMesh.instanceColor.needsUpdate = true;
      if (rMesh.instanceColor) rMesh.instanceColor.needsUpdate = true;
    }

    const tMesh = cypressTrunkRef.current;
    const lMesh = cypressLeafRef.current;
    if (tMesh && lMesh) {
      trees.forEach((tr, idx) => {
        dummy.position.set(tr.x, 0.9 * tr.s, tr.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(tr.s, tr.s, tr.s);
        dummy.updateMatrix();
        tMesh.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(tr.x, 3.6 * tr.s, tr.z);
        dummy.scale.set(tr.s, tr.s * 1.15, tr.s);
        dummy.updateMatrix();
        lMesh.setMatrixAt(idx, dummy.matrix);
      });
      tMesh.instanceMatrix.needsUpdate = true;
      lMesh.instanceMatrix.needsUpdate = true;
    }
  }, [buildings, trees, wallPalette, roofPalette]);

  const piazzaColor = new THREE.Color('#FFFFFF')
    .lerp(new THREE.Color('#F2CFA8'), goldenMix * 0.28)
    .getStyle();
  const hillNearCol = new THREE.Color(V63_COLORS.hillNear)
    .lerp(new THREE.Color('#8E7C48'), goldenMix * 0.42)
    .getStyle();
  const hillFarCol = new THREE.Color(V63_COLORS.hillFar)
    .lerp(new THREE.Color('#AC9273'), goldenMix * 0.52)
    .getStyle();
  const roofTint = new THREE.Color('#FFFFFF')
    .lerp(new THREE.Color('#F5B380'), goldenMix * 0.22)
    .getStyle();

  return (
    <group>
      {/* Hamparan tanah/piazza kota Florence luas hingga cakrawala (tanpa grid studio & tanpa kotak diorama) */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[280, 280]} />
        <meshStandardMaterial map={piazzaTex} color={piazzaColor} roughness={0.94} metalness={0.01} />
      </mesh>

      {/* Pelat dasar marmer lembut tepat di sekitar katedral (y = 0.04 anti Z-fighting) */}
      <mesh position={[-3.0, 0.04, 0]} receiveShadow>
        <cylinderGeometry args={[12.5, 12.8, 0.08, 24]} />
        <meshStandardMaterial color="#DFD7C8" roughness={0.9} polygonOffset polygonOffsetFactor={-1} />
      </mesh>

      {/* Lautan bangunan Renaissance kota Florence (InstancedMesh super ringan) */}
      <instancedMesh ref={wallRef} args={[undefined, undefined, buildings.length]} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.88} metalness={0.02} />
      </instancedMesh>
      <instancedMesh ref={roofRef} args={[undefined, undefined, buildings.length]} castShadow receiveShadow>
        <coneGeometry args={[1, 1, 4]} />
        <meshStandardMaterial color={roofTint} roughness={0.8} metalness={0.03} />
      </instancedMesh>
      <instancedMesh ref={winRef} args={[undefined, undefined, buildings.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={V63_COLORS.windowDark} roughness={0.7} metalness={0.1} />
      </instancedMesh>

      {/* Menara Lonceng Giotto (Campanile) ikonik di sisi kiri-depan jauh katedral */}
      <group position={[-13.5, 0, 8.2]}>
        <mesh position={[0, 8.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.45, 16.4, 2.45]} />
          <meshStandardMaterial map={marbleTex} roughness={0.78} metalness={0.02} />
        </mesh>
        <mesh position={[0, 16.55, 0]} castShadow>
          <boxGeometry args={[2.85, 0.55, 2.85]} />
          <meshStandardMaterial color={V63_COLORS.marbleWhite} roughness={0.74} />
        </mesh>
        {/* Garis hijau tua khas Florence */}
        <mesh position={[0, 12.2, 0]}>
          <boxGeometry args={[2.58, 0.3, 2.58]} />
          <meshStandardMaterial color={V63_COLORS.marbleGreen} roughness={0.8} />
        </mesh>
        <mesh position={[0, 7.2, 0]}>
          <boxGeometry args={[2.58, 0.3, 2.58]} />
          <meshStandardMaterial color={V63_COLORS.marbleGreen} roughness={0.8} />
        </mesh>
      </group>

      {/* Pohon cemara cypress Tuscany di pinggiran kota */}
      <instancedMesh ref={cypressTrunkRef} args={[undefined, undefined, trees.length]}>
        <cylinderGeometry args={[0.14, 0.2, 1.8, 6]} />
        <meshStandardMaterial color={V63_COLORS.trunkBrown} roughness={0.94} />
      </instancedMesh>
      <instancedMesh ref={cypressLeafRef} args={[undefined, undefined, trees.length]}>
        <coneGeometry args={[0.85, 4.4, 7]} />
        <meshStandardMaterial
          color={new THREE.Color(V63_COLORS.cypressDark).lerp(new THREE.Color('#425228'), goldenMix * 0.45)}
          roughness={0.88}
        />
      </instancedMesh>

      {/* Perbukitan hijau Italia (Tuscany hills) menyatu halus ke horizon fog */}
      <mesh position={[-38, -7.5, -68]} scale={[2.2, 0.64, 1.1]}>
        <sphereGeometry args={[22, 18, 12]} />
        <meshStandardMaterial color={hillNearCol} roughness={0.96} />
      </mesh>
      <mesh position={[34, -8.2, -70]} scale={[2.4, 0.68, 1.1]}>
        <sphereGeometry args={[24, 18, 12]} />
        <meshStandardMaterial color={hillNearCol} roughness={0.96} />
      </mesh>
      <mesh position={[0, -10.5, -92]} scale={[3.2, 0.72, 1.2]}>
        <sphereGeometry args={[28, 18, 12]} />
        <meshStandardMaterial color={hillFarCol} roughness={0.98} />
      </mesh>
      <mesh position={[-62, -9.2, -26]} scale={[1.8, 0.6, 2.0]}>
        <sphereGeometry args={[22, 14, 10]} />
        <meshStandardMaterial color={hillFarCol} roughness={0.98} />
      </mesh>
      <mesh position={[64, -9.2, -22]} scale={[1.8, 0.58, 2.0]}>
        <sphereGeometry args={[22, 14, 10]} />
        <meshStandardMaterial color={hillFarCol} roughness={0.98} />
      </mesh>
      <mesh position={[8, -11.0, 88]} scale={[3.0, 0.65, 1.3]}>
        <sphereGeometry args={[26, 16, 10]} />
        <meshStandardMaterial color={hillFarCol} roughness={0.98} />
      </mesh>
    </group>
  );
};
