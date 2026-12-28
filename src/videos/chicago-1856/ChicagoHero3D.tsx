import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  getClassicBrickTexture,
  getConcretePipeTexture,
  getScrewThreadTexture,
  getStoneFoundationTexture,
  getTimberBeamTexture,
  V64_COLORS,
} from './textures';

const RAISE_H = 2.2;
const HOTEL_X = -1.5;
const HOTEL_Z = -3.8;
const HOTEL_W = 11.4;
const HOTEL_D = 6.8;
const HOTEL_H = 8.4;

/**
 * Hero 5-Story Brick Hotel (22.000 ton) + Ribuan Dongkrak Sekrup (InstancedMesh)
 * + Dinding Fondasi Batu Baru + Cutaway Pipa Drainase Gravitasi ke Danau Michigan.
 */
export const ChicagoHero3D: React.FC<{
  frame: number;
  hookArrowMix: number;      // panah elevasi emas +3m di Hook
  slopeFailMix: number;      // indikator merah "KEMIRINGAN 0% · AIR MACET" di cutaway
  pipeMix: number;           // kemunculan pipa drainase modern miring ke danau
  waterFlowActive: boolean;  // aliran air biru deras ke Danau Michigan
  hotelLiftMix: number;      // 0 = hotel tenggelam/di y=0, 1 = terangkat utuh mulus ke y=2.2
  jacksVisibleMix: number;   // 0 = tersembunyi, 1 = cutaway dasar memperlihatkan ratusan dongkrak sekrup
  jackSpinAngle: number;     // sudut putar serentak seluruh dongkrak sekrup
  foundationMix: number;     // 0 = belum ada, 1 = dinding fondasi batu baru kokoh terpasang
  windowWarmMix: number;     // lampu hangat jendela hotel stabil menyala
}> = ({
  frame,
  hookArrowMix,
  slopeFailMix,
  pipeMix,
  waterFlowActive,
  hotelLiftMix,
  jacksVisibleMix,
  jackSpinAngle,
  foundationMix,
  windowWarmMix,
}) => {
  const brickTex = getClassicBrickTexture();
  const stoneTex = getStoneFoundationTexture();
  const timberTex = getTimberBeamTexture();
  const screwTex = getScrewThreadTexture();
  const pipeTex = getConcretePipeTexture();

  const hotelY = hotelLiftMix * RAISE_H;

  // ========== DATA JENDELA HOTEL 5 LANTAI (INSTANCED) ==========
  const winRef = useRef<THREE.InstancedMesh>(null);
  const sillRef = useRef<THREE.InstancedMesh>(null);
  const lintelRef = useRef<THREE.InstancedMesh>(null);

  const windows = useMemo(() => {
    const list: Array<{ x: number; y: number; z: number; rotY: number; floor: number; col: number }> = [];
    const floors = 5;
    const colsFront = 7;
    const floorH = 1.56;
    const startY = 0.95;

    // Fasad depan (+Z) & belakang (-Z)
    for (let f = 0; f < floors; f++) {
      const wy = startY + f * floorH;
      for (let c = 0; c < colsFront; c++) {
        // Sisakan pintu utama di lantai dasar tengah (col 3)
        if (f === 0 && c === 3) continue;
        const wx = -HOTEL_W / 2 + 1.15 + c * ((HOTEL_W - 2.3) / (colsFront - 1));
        list.push({ x: wx, y: wy, z: HOTEL_D / 2 + 0.04, rotY: 0, floor: f, col: c });
        list.push({ x: wx, y: wy, z: -HOTEL_D / 2 - 0.04, rotY: Math.PI, floor: f, col: c });
      }
      // Sisi kanan (+X menghadap danau) & kiri (-X)
      for (let cs = 0; cs < 3; cs++) {
        const wz = -HOTEL_D / 2 + 1.35 + cs * ((HOTEL_D - 2.7) / 2);
        list.push({ x: HOTEL_W / 2 + 0.04, y: wy, z: wz, rotY: Math.PI / 2, floor: f, col: cs });
        list.push({ x: -HOTEL_W / 2 - 0.04, y: wy, z: wz, rotY: -Math.PI / 2, floor: f, col: cs });
      }
    }
    return list;
  }, []);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const wMesh = winRef.current;
    const sMesh = sillRef.current;
    const lMesh = lintelRef.current;
    if (!wMesh || !sMesh || !lMesh) return;

    const warmCol = new THREE.Color(V64_COLORS.windowWarm);
    const coolCol = new THREE.Color('#2E3A4A');
    const mixedWarm = new THREE.Color();

    windows.forEach((w, idx) => {
      // Kaca jendela (sedikit variasi hangat agar tampak hidup & berpenghuni)
      dummy.position.set(w.x, w.y, w.z);
      dummy.rotation.set(0, w.rotY, 0);
      dummy.scale.set(0.76, 1.02, 0.08);
      dummy.updateMatrix();
      wMesh.setMatrixAt(idx, dummy.matrix);

      // Sebagian besar kamar menyala hangat stabil (menandakan tamu tetap makan/tidur di dalam!)
      const isLit = (w.floor + w.col * 2) % 4 !== 1 || w.floor === 0;
      if (isLit) {
        mixedWarm.copy(coolCol).lerp(warmCol, 0.35 + windowWarmMix * 0.65);
      } else {
        mixedWarm.copy(coolCol).lerp(new THREE.Color('#475569'), windowWarmMix * 0.35);
      }
      wMesh.setColorAt(idx, mixedWarm);

      // Kusen bawah krem (sill)
      const nX = Math.sin(w.rotY) * 0.06;
      const nZ = Math.cos(w.rotY) * 0.06;
      dummy.position.set(w.x + nX, w.y - 0.56, w.z + nZ);
      dummy.scale.set(0.96, 0.14, 0.18);
      dummy.updateMatrix();
      sMesh.setMatrixAt(idx, dummy.matrix);

      // Ambang atas krem (lintel)
      dummy.position.set(w.x + nX, w.y + 0.57, w.z + nZ);
      dummy.scale.set(0.98, 0.16, 0.2);
      dummy.updateMatrix();
      lMesh.setMatrixAt(idx, dummy.matrix);
    });

    wMesh.instanceMatrix.needsUpdate = true;
    sMesh.instanceMatrix.needsUpdate = true;
    lMesh.instanceMatrix.needsUpdate = true;
    if (wMesh.instanceColor) wMesh.instanceColor.needsUpdate = true;
  }, [windows, windowWarmMix]);

  // ========== DATA DONGKRAK SEKRUP RAPAT (INSTANCED MESH: 18 x 5 = 90 silinder ulir!) ==========
  const jackShaftRef = useRef<THREE.InstancedMesh>(null);
  const jackBaseRef = useRef<THREE.InstancedMesh>(null);
  const jackCapRef = useRef<THREE.InstancedMesh>(null);
  const jackBarRef = useRef<THREE.InstancedMesh>(null);

  const jacks = useMemo(() => {
    const list: Array<{ x: number; z: number; phase: number }> = [];
    const cols = 18;
    const rows = 5;
    for (let r = 0; r < rows; r++) {
      // Barisan paling depan tepat di tepi fasad depan hotel agar super jelas terbaca!
      const jz = HOTEL_Z + HOTEL_D / 2 - 0.28 - r * 1.48;
      for (let c = 0; c < cols; c++) {
        const jx = HOTEL_X - HOTEL_W / 2 + 0.42 + c * ((HOTEL_W - 0.84) / (cols - 1));
        list.push({ x: jx, z: jz, phase: (c * 0.41 + r * 0.7) % (Math.PI * 2) });
      }
    }
    return list;
  }, []);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const shaftMesh = jackShaftRef.current;
    const baseMesh = jackBaseRef.current;
    const capMesh = jackCapRef.current;
    const barMesh = jackBarRef.current;
    if (!shaftMesh || !baseMesh || !capMesh || !barMesh) return;

    // Tinggi ulir dongkrak selalu memanjang pas dari lantai galian (y = -0.35) sampai bawah balok kayu hotel (hotelY - 0.22)
    const pitBottom = -0.35;
    const jackTop = hotelY - 0.12;
    const shaftLen = Math.max(0.32, jackTop - pitBottom);

    jacks.forEach((j, i) => {
      // Dudukan besi bawah (base plate)
      dummy.position.set(j.x, pitBottom + 0.18, j.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      baseMesh.setMatrixAt(i, dummy.matrix);

      // Silinder ulir metalik (berputar serentak!)
      dummy.position.set(j.x, pitBottom + shaftLen / 2, j.z);
      dummy.rotation.set(0, jackSpinAngle + j.phase, 0);
      dummy.scale.set(1, shaftLen, 1);
      dummy.updateMatrix();
      shaftMesh.setMatrixAt(i, dummy.matrix);

      // Pelat kepala atas (head cap) menempel rata di balok kayu
      dummy.position.set(j.x, jackTop - 0.08, j.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      capMesh.setMatrixAt(i, dummy.matrix);

      // Tuas pemutar melintang (berputar serentak dengan ulir!)
      dummy.position.set(j.x, Math.max(pitBottom + 0.42, jackTop - 0.34), j.z);
      dummy.rotation.set(0, jackSpinAngle + j.phase, Math.PI / 2);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      barMesh.setMatrixAt(i, dummy.matrix);
    });

    shaftMesh.instanceMatrix.needsUpdate = true;
    baseMesh.instanceMatrix.needsUpdate = true;
    capMesh.instanceMatrix.needsUpdate = true;
    barMesh.instanceMatrix.needsUpdate = true;
  }, [jacks, hotelY, jackSpinAngle]);

  // ========== PARTIKEL ALIRAN AIR BIRU DI DALAM PIPA CUTAWAY ==========
  const pipeStart = useMemo(() => new THREE.Vector3(-10.2, 1.62, 4.66), []);
  const pipeEnd = useMemo(() => new THREE.Vector3(10.0, 0.36, 4.66), []);
  const pipeCenter = useMemo(
    () => new THREE.Vector3().addVectors(pipeStart, pipeEnd).multiplyScalar(0.5),
    [pipeStart, pipeEnd]
  );
  const pipeLength = useMemo(() => pipeStart.distanceTo(pipeEnd), [pipeStart, pipeEnd]);
  const pipeAngleZ = useMemo(
    () => Math.atan2(pipeEnd.y - pipeStart.y, pipeEnd.x - pipeStart.x),
    [pipeStart, pipeEnd]
  );

  const flowCount = 34;
  const flowRef = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const fMesh = flowRef.current;
    if (!fMesh || !waterFlowActive) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < flowCount; i++) {
      const t = ((i / flowCount) + frame * 0.016) % 1;
      let px: number;
      let py: number;
      let pz = 4.62;
      let sx = 1;
      let sy = 1;
      if (t < 0.88) {
        // Meluncur mulus menuruni pipa gravitasi
        const lt = t / 0.88;
        px = pipeStart.x + (pipeEnd.x - pipeStart.x) * lt;
        py = pipeStart.y + (pipeEnd.y - pipeStart.y) * lt - 0.14 + Math.sin(i * 1.9 + frame * 0.3) * 0.05;
        pz = 4.62 + (i % 2 === 0 ? 0.08 : -0.04);
        sx = 1.65;
        sy = 0.62;
      } else {
        // Percikan meluncur bebas ke permukaan Danau Michigan!
        const st = (t - 0.88) / 0.12;
        px = pipeEnd.x + st * 1.4;
        py = pipeEnd.y - 0.14 - st * st * 0.85;
        pz = 4.62 + Math.sin(i * 3.1) * 0.12;
        sx = 0.9;
        sy = 0.9;
      }
      dummy.position.set(px, py, pz);
      dummy.rotation.set(0, 0, pipeAngleZ);
      dummy.scale.set(sx, sy, 0.72);
      dummy.updateMatrix();
      fMesh.setMatrixAt(i, dummy.matrix);
    }
    fMesh.instanceMatrix.needsUpdate = true;
  }, [frame, waterFlowActive, pipeStart, pipeEnd, pipeAngleZ]);

  return (
    <group>
      {/* ========== 1. HOTEL BATA 5 LANTAI KLASIK CHICAGO (NAIK MULUS TANPA MIRING!) ========== */}
      <group position={[HOTEL_X, hotelY, HOTEL_Z]}>
        {/* Balok kayu penopang (cribbing) tepat di bawah fondasi hotel saat didongkrak */}
        {jacksVisibleMix > 0.02 && (
          <group position={[0, -0.11, 0]}>
            <mesh position={[0, 0, HOTEL_D / 2 - 0.28]} castShadow>
              <boxGeometry args={[HOTEL_W + 0.25, 0.24, 0.62]} />
              <meshStandardMaterial map={timberTex} roughness={0.86} />
            </mesh>
            <mesh position={[0, 0, HOTEL_D / 2 - 1.76]}>
              <boxGeometry args={[HOTEL_W + 0.2, 0.24, 0.52]} />
              <meshStandardMaterial map={timberTex} roughness={0.86} />
            </mesh>
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[HOTEL_W + 0.2, 0.24, 0.52]} />
              <meshStandardMaterial map={timberTex} roughness={0.86} />
            </mesh>
            {/* Balok melintang bawah (needle beams) */}
            {[-4.6, -2.3, 0, 2.3, 4.6].map((bx, idx) => (
              <mesh key={idx} position={[bx, 0.14, 0]}>
                <boxGeometry args={[0.38, 0.18, HOTEL_D + 0.45]} />
                <meshStandardMaterial color={V64_COLORS.timberDark} roughness={0.88} />
              </mesh>
            ))}
          </group>
        )}

        {/* Pelat lantai dasar batu krem hotel */}
        <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
          <boxGeometry args={[HOTEL_W + 0.18, 0.36, HOTEL_D + 0.18]} />
          <meshStandardMaterial color={V64_COLORS.hotelTrimCream} roughness={0.82} />
        </mesh>

        {/* Badan utama hotel bata 5 lantai */}
        <mesh position={[0, HOTEL_H / 2 + 0.08, 0]} castShadow receiveShadow>
          <boxGeometry args={[HOTEL_W, HOTEL_H, HOTEL_D]} />
          <meshStandardMaterial map={brickTex} color="#FFFFFF" roughness={0.84} metalness={0.02} />
        </mesh>

        {/* Sabuk batu krem pemisah lantai 1 dan cornice klasik di atap */}
        <mesh position={[0, 1.78, 0]}>
          <boxGeometry args={[HOTEL_W + 0.24, 0.22, HOTEL_D + 0.24]} />
          <meshStandardMaterial color={V64_COLORS.hotelTrimCream} roughness={0.78} />
        </mesh>
        <mesh position={[0, 4.92, 0]}>
          <boxGeometry args={[HOTEL_W + 0.14, 0.12, HOTEL_D + 0.14]} />
          <meshStandardMaterial color={V64_COLORS.hotelTrimCream} roughness={0.8} />
        </mesh>
        {/* Lis cornice berundak mewah di puncak atap */}
        <mesh position={[0, HOTEL_H + 0.18, 0]} castShadow>
          <boxGeometry args={[HOTEL_W + 0.56, 0.36, HOTEL_D + 0.56]} />
          <meshStandardMaterial color={V64_COLORS.hotelCornice} roughness={0.78} />
        </mesh>
        <mesh position={[0, HOTEL_H + 0.44, 0]} castShadow>
          <boxGeometry args={[HOTEL_W + 0.24, 0.22, HOTEL_D + 0.24]} />
          <meshStandardMaterial color={V64_COLORS.hotelTrimCream} roughness={0.76} />
        </mesh>

        {/* Permukaan atap datar gelap */}
        <mesh position={[0, HOTEL_H + 0.56, 0]}>
          <boxGeometry args={[HOTEL_W - 0.1, 0.08, HOTEL_D - 0.1]} />
          <meshStandardMaterial color={V64_COLORS.hotelRoof} roughness={0.92} />
        </mesh>

        {/* Cerobong bata klasik di atap */}
        <mesh position={[-3.8, HOTEL_H + 1.15, -1.6]} castShadow>
          <boxGeometry args={[0.9, 1.25, 0.72]} />
          <meshStandardMaterial color={V64_COLORS.hotelBrickDark} roughness={0.88} />
        </mesh>
        <mesh position={[3.6, HOTEL_H + 1.1, -1.4]} castShadow>
          <boxGeometry args={[0.85, 1.15, 0.7]} />
          <meshStandardMaterial color={V64_COLORS.hotelBrickDark} roughness={0.88} />
        </mesh>

        {/* Kanopi & Pintu Utama Mewah Lantai 1 (Tengah Fasad Depan) */}
        <group position={[0, 0.92, HOTEL_D / 2 + 0.06]}>
          {/* Kusen batu pintu */}
          <mesh position={[0, 0.05, 0]}>
            <boxGeometry args={[1.95, 1.56, 0.24]} />
            <meshStandardMaterial color={V64_COLORS.hotelTrimCream} roughness={0.76} />
          </mesh>
          {/* Daun pintu hangat bercahaya */}
          <mesh position={[0, -0.05, 0.09]}>
            <boxGeometry args={[1.38, 1.32, 0.12]} />
            <meshStandardMaterial
              color="#4A2E19"
              emissive="#F59E0B"
              emissiveIntensity={0.22 + windowWarmMix * 0.45}
              roughness={0.55}
            />
          </mesh>
          {/* Kanopi atas pintu */}
          <mesh position={[0, 0.85, 0.48]} castShadow>
            <boxGeometry args={[2.55, 0.18, 0.95]} />
            <meshStandardMaterial color="#3A424D" roughness={0.58} metalness={0.35} />
          </mesh>
          {/* Tiang penyangga kanopi */}
          <mesh position={[-1.08, 0.05, 0.82]}>
            <cylinderGeometry args={[0.05, 0.06, 1.62, 6]} />
            <meshStandardMaterial color="#2C3238" roughness={0.5} metalness={0.55} />
          </mesh>
          <mesh position={[1.08, 0.05, 0.82]}>
            <cylinderGeometry args={[0.05, 0.06, 1.62, 6]} />
            <meshStandardMaterial color="#2C3238" roughness={0.5} metalness={0.55} />
          </mesh>
        </group>

        {/* Papan nama klasik hotel di atas pintu (lapis emas & hijau tua abad 19) */}
        <mesh position={[0, 2.08, HOTEL_D / 2 + 0.12]}>
          <boxGeometry args={[3.9, 0.34, 0.12]} />
          <meshStandardMaterial color="#1F3B34" roughness={0.58} />
        </mesh>
        <mesh position={[0, 2.08, HOTEL_D / 2 + 0.19]}>
          <boxGeometry args={[3.4, 0.08, 0.04]} />
          <meshStandardMaterial color="#F59E0B" emissive="#D97706" emissiveIntensity={0.35} />
        </mesh>

        {/* InstancedMesh Jendela Berderet Rapi (Kaca Hangat, Kusen Bawah, Ambang Atas) */}
        <instancedMesh ref={winRef} args={[undefined, undefined, windows.length]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial
            roughness={0.22}
            metalness={0.18}
            emissive="#F59E0B"
            emissiveIntensity={0.18 + windowWarmMix * 0.4}
          />
        </instancedMesh>
        <instancedMesh ref={sillRef} args={[undefined, undefined, windows.length]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={V64_COLORS.hotelTrimCream} roughness={0.8} />
        </instancedMesh>
        <instancedMesh ref={lintelRef} args={[undefined, undefined, windows.length]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={V64_COLORS.hotelTrimCream} roughness={0.8} />
        </instancedMesh>
      </group>

      {/* ========== 2. CUTAWAY FONDASI & RIBUAN DONGKRAK SEKRUP (HERO SCENE) ========== */}
      {jacksVisibleMix > 0.01 && (
        <group>
          {/* Lubang galian fondasi gelap bersih di bawah hotel agar silinder ulir metalik sangat kontras */}
          <mesh position={[HOTEL_X, -0.38, HOTEL_Z]} receiveShadow>
            <boxGeometry args={[HOTEL_W + 1.2, 0.12, HOTEL_D + 1.2]} />
            <meshStandardMaterial color="#272420" roughness={0.96} />
          </mesh>
          {/* Dinding belakang galian */}
          <mesh position={[HOTEL_X, 0.85, HOTEL_Z - HOTEL_D / 2 - 0.15]}>
            <boxGeometry args={[HOTEL_W + 0.8, 2.5, 0.18]} />
            <meshStandardMaterial color="#3B352E" roughness={0.96} />
          </mesh>

          {/* 90 Dongkrak Sekrup Berulir Rapat (InstancedMesh) */}
          <instancedMesh ref={jackBaseRef} args={[undefined, undefined, jacks.length]}>
            <cylinderGeometry args={[0.17, 0.21, 0.16, 8]} />
            <meshStandardMaterial color={V64_COLORS.jackBase} roughness={0.62} metalness={0.55} />
          </instancedMesh>
          <instancedMesh ref={jackShaftRef} args={[undefined, undefined, jacks.length]}>
            <cylinderGeometry args={[0.095, 0.095, 1.0, 10]} />
            <meshStandardMaterial
              map={screwTex}
              color="#D1DAE4"
              roughness={0.34}
              metalness={0.78}
            />
          </instancedMesh>
          <instancedMesh ref={jackCapRef} args={[undefined, undefined, jacks.length]}>
            <boxGeometry args={[0.3, 0.12, 0.3]} />
            <meshStandardMaterial color={V64_COLORS.jackGold} roughness={0.45} metalness={0.55} />
          </instancedMesh>
          <instancedMesh ref={jackBarRef} args={[undefined, undefined, jacks.length]}>
            <cylinderGeometry args={[0.025, 0.025, 0.48, 6]} />
            <meshStandardMaterial color="#EAB308" roughness={0.4} metalness={0.6} />
          </instancedMesh>
        </group>
      )}

      {/* ========== 3. DINDING FONDASI BATU KAPUR BARU (KOKOH DI BAWAH HOTEL SETELAH NAIK) ========== */}
      {foundationMix > 0.01 && (
        <mesh
          position={[HOTEL_X, (RAISE_H * foundationMix) / 2, HOTEL_Z]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[HOTEL_W + 0.12, Math.max(0.08, RAISE_H * foundationMix), HOTEL_D + 0.12]} />
          <meshStandardMaterial map={stoneTex} color="#FFFFFF" roughness={0.86} metalness={0.02} />
        </mesh>
      )}

      {/* ========== 4. PANAH ELEVASI EMAS +3 METER (HOOK SCENE 1) ========== */}
      {hookArrowMix > 0.02 && (
        <group
          position={[HOTEL_X + HOTEL_W / 2 + 1.45, 0.4 + hookArrowMix * 0.65, HOTEL_Z + HOTEL_D / 2 + 0.3]}
        >
          <mesh position={[0, 1.35, 0]}>
            <cylinderGeometry args={[0.18, 0.18, 2.7, 8]} />
            <meshStandardMaterial
              color={V64_COLORS.arrowGold}
              emissive="#F59E0B"
              emissiveIntensity={0.65}
              transparent
              opacity={hookArrowMix}
            />
          </mesh>
          <mesh position={[0, 2.95, 0]}>
            <coneGeometry args={[0.48, 0.85, 8]} />
            <meshStandardMaterial
              color={V64_COLORS.arrowGold}
              emissive="#F59E0B"
              emissiveIntensity={0.75}
              transparent
              opacity={hookArrowMix}
            />
          </mesh>
          {/* Garis ukur elevasi 0m -> +3m */}
          <mesh position={[-0.7, 0, 0]}>
            <boxGeometry args={[1.1, 0.08, 0.08]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={hookArrowMix * 0.9} />
          </mesh>
          <mesh position={[-0.7, 2.2, 0]}>
            <boxGeometry args={[1.1, 0.08, 0.08]} />
            <meshBasicMaterial color={V64_COLORS.arrowGold} transparent opacity={hookArrowMix * 0.95} />
          </mesh>
        </group>
      )}

      {/* ========== 5. INDIKATOR MERAH KEMIRINGAN 0% · AIR MACET (CUTAWAY SCENE 2A) ========== */}
      {slopeFailMix > 0.02 && (
        <group position={[0, 0.38, 4.78]}>
          {/* Garis datar merah sejajar permukaan danau */}
          <mesh position={[1.0, 0, 0]}>
            <boxGeometry args={[18.8, 0.12, 0.12]} />
            <meshBasicMaterial color={V64_COLORS.dangerRed} transparent opacity={slopeFailMix} />
          </mesh>
          {/* Panah kecil bolak-balik macet */}
          {[-5, -1, 3, 7].map((ax, i) => (
            <mesh key={i} position={[ax + Math.sin(frame * 0.15 + i) * 0.15, 0.25, 0]} rotation={[0, 0, -Math.PI / 2]}>
              <coneGeometry args={[0.18, 0.36, 6]} />
              <meshBasicMaterial color={V64_COLORS.dangerRed} transparent opacity={slopeFailMix} />
            </mesh>
          ))}
        </group>
      )}

      {/* ========== 6. TRUE FRONT-OPEN CUTAWAY PIPA DRAINASE BETON MIRING (SCENE 2B) ========== */}
      {pipeMix > 0.02 && (
        <group
          position={[pipeCenter.x, pipeCenter.y, pipeCenter.z]}
          rotation={[0, 0, pipeAngleZ]}
        >
          {/* Setengah pipa beton luar terbuka di depan (+Z) agar bagian dalam & aliran air selalu 100% terlihat */}
          <mesh
            rotation={[0, 0, Math.PI / 2]}
            scale={[1, pipeMix, 1]}
            castShadow
            receiveShadow
          >
            <cylinderGeometry
              args={[0.56, 0.56, pipeLength, 14, 1, true, Math.PI * 0.5, Math.PI]}
            />
            <meshStandardMaterial
              map={pipeTex}
              color="#B8C0CA"
              side={THREE.DoubleSide}
              roughness={0.78}
              metalness={0.05}
            />
          </mesh>
          {/* Lapisan gelap saluran dalam pipa (efek kedalaman tajam) */}
          <mesh rotation={[0, 0, Math.PI / 2]} scale={[1, pipeMix, 1]}>
            <cylinderGeometry
              args={[0.45, 0.45, pipeLength, 14, 1, true, Math.PI * 0.5, Math.PI]}
            />
            <meshStandardMaterial
              color="#2A3440"
              side={THREE.DoubleSide}
              roughness={0.9}
            />
          </mesh>
          {/* Cincin sambungan beton sepanjang pipa */}
          {pipeMix > 0.85 &&
            [-7.5, -4.5, -1.5, 1.5, 4.5, 7.5].map((cx, idx) => (
              <mesh key={idx} position={[cx, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.63, 0.63, 0.24, 14, 1, true, Math.PI * 0.5, Math.PI]} />
                <meshStandardMaterial
                  color="#7D8792"
                  side={THREE.DoubleSide}
                  roughness={0.82}
                />
              </mesh>
            ))}
        </group>
      )}

      {/* Aliran air biru deras meluncur di dalam pipa menuju Danau Michigan */}
      {waterFlowActive && (
        <instancedMesh ref={flowRef} args={[undefined, undefined, flowCount]}>
          <sphereGeometry args={[0.16, 8, 6]} />
          <meshStandardMaterial
            color={V64_COLORS.drainWaterBlue}
            emissive="#0284C7"
            emissiveIntensity={0.65}
            roughness={0.18}
          />
        </instancedMesh>
      )}
    </group>
  );
};
