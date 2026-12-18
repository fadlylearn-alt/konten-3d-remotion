import React, { useMemo } from 'react';
import * as THREE from 'three';
import { DrillBit3D, WallScanner5in1 } from './WallScanner3D';
import {
  getBathroomTileTexture,
  getConcreteTexture,
  getFloorTileTexture,
  getModernPaintTexture,
  getPlasterTexture,
  getRebarMetalTexture,
  getRedBrickTexture,
  getSkyTexture,
  getSoilCutawayTexture,
  V42_COLORS,
} from './textures';
import { WALL_WORLD } from './timeline';

type Vec3 = [number, number, number];

export interface World3DProps {
  frame: number;
  /** 0..1 transparansi X-ray dinding depan (0 = cat polos, 1 = mode X-ray tembus pandang) */
  xrayMix: number;
  /** -1..+1 posisi sapuan cahaya X-ray di Scene 1 (bernilai null jika tidak aktif) */
  xraySweepProgress: number | null;
  /** 0..1 sorotan jalur kabel listrik AC 220V (Scene 3) */
  cableHighlight: number;
  /** 0..1 sorotan pipa air bertekanan + bahaya bor (Scene 4) */
  pipeHighlight: number;
  /** 0..1 sorotan kolom praktis besi tulangan + garis ukur 3 meter (Scene 5) */
  columnHighlight: number;
  /** 0..1 animasi pemindaian Wall Scanner 5-in-1 di Scene 6 (0..0.48 merah -> 0.55..1 hijau) */
  scannerProgress: number;
  /** Apakah Wall Scanner aktif di Scene 6 */
  showScanner: boolean;
  /** Konfigurasi bor di Scene 1 / 3 / 4 / 5 */
  drillState: {
    visible: boolean;
    position: Vec3;
    spark: number;
    waterSpray: number;
  };
  /** 0..1 progres pemasangan rak dinding rapi di zona aman (Scene 7A) */
  shelfMount: number;
  /** 0..1 latar redup gelap & turntable 3D Wall Scanner 5-in-1 (Scene 7B) */
  ctaMix: number;
  camPos: Vec3;
  lookAt: Vec3;
}

export const World3D: React.FC<World3DProps> = ({
  frame,
  xrayMix,
  xraySweepProgress,
  cableHighlight,
  pipeHighlight,
  columnHighlight,
  scannerProgress,
  showScanner,
  drillState,
  shelfMount,
  ctaMix,
  camPos,
  lookAt,
}) => {
  const skyTex = getSkyTexture();
  const paintTex = getModernPaintTexture();
  const plasterTex = getPlasterTexture();
  const brickTex = getRedBrickTexture();
  const tileWallTex = getBathroomTileTexture();
  const floorTileTex = getFloorTileTexture();
  const concreteTex = getConcreteTexture();
  const soilTex = getSoilCutawayTexture();
  const rebarTex = getRebarMetalTexture();

  // Partikel aliran listrik AC 220V di dalam pipa konduit (X = -1.85)
  const electricPulses = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => ({
        phase: (i * 0.1) % 1,
      })),
    [],
  );

  // Partikel aliran air bertekanan di dalam pipa PVC biru (X = +0.75 & cabang keran)
  const waterParticles = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        phase: (i * 0.083) % 1,
      })),
    [],
  );

  // Posisi & mode Wall Scanner 5-in-1 saat Scene 6
  // Fase 1 (0..0.42): meluncur melewati kabel AC (X = -1.85) -> mode 'danger' (MERAH)
  // Fase 2 (0.42..1.0): bergeser ke zona bata aman (X = -0.60) -> mode 'safe' (HIJAU)
  const scannerX =
    scannerProgress < 0.42
      ? THREE.MathUtils.lerp(-2.25, -1.78, scannerProgress / 0.42)
      : THREE.MathUtils.lerp(-1.78, WALL_WORLD.SAFE_X, Math.min(1, (scannerProgress - 0.42) / 0.38));
  const scannerMode: 'danger' | 'safe' = scannerProgress < 0.56 ? 'danger' : 'safe';
  const safeTargetLocked = showScanner && scannerProgress >= 0.72;

  // Basis kamera untuk latar redup gelap & turntable 3D Wall Scanner 5-in-1 (Scene 7B)
  const ctaBasis = useMemo(() => {
    const camV = new THREE.Vector3(...camPos);
    const lookV = new THREE.Vector3(...lookAt);
    const forward = lookV.clone().sub(camV).normalize();
    const worldUp = new THREE.Vector3(0, 1, 0);
    const right = new THREE.Vector3().crossVectors(forward, worldUp).normalize();
    const up = new THREE.Vector3().crossVectors(right, forward).normalize();

    const mat = new THREE.Matrix4().makeBasis(right, up, forward.clone().negate());
    const quat = new THREE.Quaternion().setFromRotationMatrix(mat);
    const euler = new THREE.Euler().setFromQuaternion(quat);

    const bgCenter = camV.clone().add(forward.clone().multiplyScalar(6.5));
    const wpCenter = camV
      .clone()
      .add(forward.clone().multiplyScalar(4.0))
      .add(up.clone().multiplyScalar(0.82));
    const lightCenter = camV
      .clone()
      .add(forward.clone().multiplyScalar(2.3))
      .add(right.clone().multiplyScalar(1.3))
      .add(up.clone().multiplyScalar(1.7));

    return {
      bgPos: [bgCenter.x, bgCenter.y, bgCenter.z] as Vec3,
      bgRot: [euler.x, euler.y, euler.z] as Vec3,
      wpPos: [wpCenter.x, wpCenter.y, wpCenter.z] as Vec3,
      lightPos: [lightCenter.x, lightCenter.y, lightCenter.z] as Vec3,
    };
  }, [camPos, lookAt]);

  const frontWallOpacity = THREE.MathUtils.lerp(1, 0.19, xrayMix);
  const frontWallTransparent = xrayMix > 0.02;
  const rebarConcreteOpacity = THREE.MathUtils.lerp(0.96, 0.28, Math.max(xrayMix, columnHighlight));

  return (
    <group>
      {/* Latar langit studio lembut */}
      <mesh position={[0, 1.5, -18]}>
        <planeGeometry args={[52, 48]} />
        <meshBasicMaterial map={skyTex} />
      </mesh>

      {/* ============================================================ */}
      {/* 1. PONDASI BAWAH, TANAH, SLOOF, & LANTAI KERAMIK (FRAMING PENUH) */}
      {/* ============================================================ */}
      {/* Lapisan tanah dasar mendalam mengisi penuh bagian bawah frame 9:16 */}
      <mesh position={[0, (WALL_WORLD.SOIL_BOTTOM_Y + WALL_WORLD.SLOOF_BOTTOM_Y) / 2, -0.15]} receiveShadow>
        <boxGeometry args={[10.4, WALL_WORLD.SLOOF_BOTTOM_Y - WALL_WORLD.SOIL_BOTTOM_Y, 4.4]} />
        <meshStandardMaterial map={soilTex} roughness={0.95} />
      </mesh>

      {/* Balok pondasi sloof beton bertulang */}
      <mesh position={[0, (WALL_WORLD.SLOOF_BOTTOM_Y + WALL_WORLD.SLOOF_TOP_Y) / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[8.4, WALL_WORLD.SLOOF_TOP_Y - WALL_WORLD.SLOOF_BOTTOM_Y, 2.2]} />
        <meshStandardMaterial map={concreteTex} roughness={0.86} />
      </mesh>
      {/* Potongan besi tulangan sloof terlihat di sisi potongan kanan & depan */}
      {[-0.68, -1.12].map((sy, si) =>
        [-0.25, 0.25].map((sz, szi) => (
          <mesh key={`sloof-rebar-${si}-${szi}`} position={[4.22, sy, sz]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.04, 0.04, 0.14, 10]} />
            <meshStandardMaterial color="#475569" roughness={0.35} metalness={0.82} />
          </mesh>
        )),
      )}

      {/* Slab lantai keramik ruang rumah di depan dinding */}
      <mesh position={[0, (WALL_WORLD.SLOOF_TOP_Y + WALL_WORLD.FLOOR_TOP_Y) / 2, 0.45]} receiveShadow>
        <boxGeometry args={[8.4, WALL_WORLD.FLOOR_TOP_Y - WALL_WORLD.SLOOF_TOP_Y, 2.7]} />
        <meshStandardMaterial map={floorTileTex} roughness={0.48} metalness={0.05} />
      </mesh>
      {/* Plin lantai (skirting) sepanjang dasar dinding */}
      <mesh position={[0, WALL_WORLD.FLOOR_TOP_Y + 0.07, 0.34]} receiveShadow>
        <boxGeometry args={[7.6, 0.14, 0.06]} />
        <meshStandardMaterial color="#64748B" roughness={0.45} />
      </mesh>

      {/* ============================================================ */}
      {/* 2. INTI DINDING BATA MERAH & BALOK RING ATAS                 */}
      {/* ============================================================ */}
      {/* Pasangan bata merah di inti dinding (Z = -0.26 .. +0.16) */}
      <mesh position={[0, 1.635, -0.05]} castShadow receiveShadow>
        <boxGeometry args={[6.1, WALL_WORLD.WALL_TOP_Y - WALL_WORLD.FLOOR_TOP_Y, 0.42]} />
        <meshStandardMaterial map={brickTex} roughness={0.88} />
      </mesh>

      {/* Balok ring beton atas (ring balk) */}
      <mesh position={[0, (WALL_WORLD.WALL_TOP_Y + WALL_WORLD.RING_TOP_Y) / 2, -0.02]} castShadow receiveShadow>
        <boxGeometry args={[7.7, WALL_WORLD.RING_TOP_Y - WALL_WORLD.WALL_TOP_Y, 0.68]} />
        <meshStandardMaterial map={concreteTex} roughness={0.85} />
      </mesh>

      {/* ============================================================ */}
      {/* 3. KOLOM PRAKTIS BETON + 4 BESI TULANGAN & BEGEL (KIRI & KANAN) */}
      {/* ============================================================ */}
      {[WALL_WORLD.COL_LEFT_X, WALL_WORLD.COL_RIGHT_X].map((cx, ci) => {
        const isRight = ci === 1;
        return (
          <group key={`col-${ci}`} position={[cx, 1.635, -0.02]}>
            {/* Selimut beton kolom semi-transparan saat mode X-Ray atau Scene 5 */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.68, WALL_WORLD.WALL_TOP_Y - WALL_WORLD.FLOOR_TOP_Y, 0.62]} />
              <meshStandardMaterial
                map={concreteTex}
                roughness={0.84}
                transparent={rebarConcreteOpacity < 0.95}
                opacity={rebarConcreteOpacity}
                depthWrite={rebarConcreteOpacity > 0.85}
              />
            </mesh>

            {/* 4 Batang Besi Tulangan Utama Vertikal (Baja Ulir) */}
            {[
              [-0.17, -0.15],
              [0.17, -0.15],
              [-0.17, 0.15],
              [0.17, 0.15],
            ].map(([rx, rz], ri) => (
              <mesh key={`rebar-${ri}`} position={[rx, 0, rz]} castShadow>
                <cylinderGeometry args={[0.042, 0.042, WALL_WORLD.WALL_TOP_Y - WALL_WORLD.FLOOR_TOP_Y + 0.1, 12]} />
                <meshStandardMaterial
                  map={rebarTex}
                  color={isRight && columnHighlight > 0.2 ? '#FBBF24' : '#94A3B8'}
                  emissive={isRight && columnHighlight > 0.2 ? '#F59E0B' : '#000000'}
                  emissiveIntensity={isRight ? columnHighlight * 0.45 : 0}
                  roughness={0.32}
                  metalness={0.85}
                />
              </mesh>
            ))}

            {/* Sengkang / Begel Horisontal setiap jarak ~0.35m */}
            {Array.from({ length: 9 }, (_, bi) => {
              const by = -1.45 + bi * 0.36;
              return (
                <group key={`stirrup-${bi}`} position={[0, by, 0]}>
                  <mesh position={[0, 0, 0.15]}>
                    <boxGeometry args={[0.38, 0.026, 0.026]} />
                    <meshStandardMaterial color="#CBD5E1" roughness={0.35} metalness={0.8} />
                  </mesh>
                  <mesh position={[0, 0, -0.15]}>
                    <boxGeometry args={[0.38, 0.026, 0.026]} />
                    <meshStandardMaterial color="#CBD5E1" roughness={0.35} metalness={0.8} />
                  </mesh>
                  <mesh position={[-0.17, 0, 0]}>
                    <boxGeometry args={[0.026, 0.026, 0.32]} />
                    <meshStandardMaterial color="#CBD5E1" roughness={0.35} metalness={0.8} />
                  </mesh>
                  <mesh position={[0.17, 0, 0]}>
                    <boxGeometry args={[0.026, 0.026, 0.32]} />
                    <meshStandardMaterial color="#CBD5E1" roughness={0.35} metalness={0.8} />
                  </mesh>
                </group>
              );
            })}
          </group>
        );
      })}

      {/* Garis Ukur Horisontal "JARAK KOLOM ±3 METER" (Scene 5) */}
      {columnHighlight > 0.05 && (
        <group position={[0, 2.78, 0.44]}>
          {/* Batang ukur utama */}
          <mesh>
            <boxGeometry args={[(WALL_WORLD.COL_RIGHT_X - WALL_WORLD.COL_LEFT_X) * columnHighlight, 0.036, 0.03]} />
            <meshStandardMaterial color="#F59E0B" emissive="#F59E0B" emissiveIntensity={1.1} />
          </mesh>
          {/* Ujung panah kiri & kanan */}
          {[WALL_WORLD.COL_LEFT_X, WALL_WORLD.COL_RIGHT_X].map((tx, ti) => (
            <mesh key={`tick-${ti}`} position={[tx * columnHighlight, 0, 0]}>
              <boxGeometry args={[0.045, 0.34, 0.04]} />
              <meshStandardMaterial color="#F59E0B" emissive="#F59E0B" emissiveIntensity={1.1} />
            </mesh>
          ))}
        </group>
      )}

      {/* ============================================================ */}
      {/* 4. JALUR KABEL LISTRIK AC 220V (X = -1.85, LURUS STOP KONTAK) */}
      {/* ============================================================ */}
      <group position={[WALL_WORLD.CABLE_X, 0, 0.14]}>
        {/* Pipa konduit listrik vertikal dari stop kontak naik ke plafon */}
        <mesh position={[0, 2.02, 0]}>
          <cylinderGeometry args={[0.055, 0.055, 2.86, 16]} />
          <meshStandardMaterial
            color="#EA580C"
            emissive="#F59E0B"
            emissiveIntensity={0.25 + cableHighlight * 0.65}
            transparent
            opacity={0.72}
            roughness={0.3}
          />
        </mesh>
        {/* Inti kabel tembaga & isolasi di dalam konduit */}
        <mesh position={[-0.015, 2.02, 0.01]}>
          <cylinderGeometry args={[0.02, 0.02, 2.86, 10]} />
          <meshStandardMaterial color="#FACC15" emissive="#FACC15" emissiveIntensity={0.75 + cableHighlight * 0.8} />
        </mesh>
        <mesh position={[0.018, 2.02, -0.01]}>
          <cylinderGeometry args={[0.018, 0.018, 2.86, 10]} />
          <meshStandardMaterial color="#1D4ED8" roughness={0.4} />
        </mesh>

        {/* Partikel aliran listrik AC kuning menyala naik ke atas */}
        {(xrayMix > 0.15 || cableHighlight > 0.1) &&
          electricPulses.map((ep, i) => {
            const cyc = (frame * 0.028 + ep.phase) % 1;
            const py = 0.66 + cyc * 2.7;
            return (
              <mesh key={`epulse-${i}`} position={[0, py, 0.04]}>
                <sphereGeometry args={[0.048, 10, 10]} />
                <meshStandardMaterial
                  color="#FEF08A"
                  emissive="#FACC15"
                  emissiveIntensity={1.8}
                  transparent
                  opacity={Math.max(xrayMix, cableHighlight)}
                />
              </mesh>
            );
          })}

        {/* Zona larangan bor merah di sepanjang garis vertikal kabel AC (Scene 3) */}
        {cableHighlight > 0.05 && (
          <mesh position={[0, 2.02, 0.21]}>
            <planeGeometry args={[0.38, 2.75]} />
            <meshBasicMaterial
              color="#EF4444"
              transparent
              opacity={(0.22 + Math.sin(frame * 0.22) * 0.08) * cableHighlight}
              side={2}
              depthWrite={false}
            />
          </mesh>
        )}
      </group>

      {/* Unit Saklar & Stop Kontak di permukaan depan (selalu terlihat di Z = +0.34) */}
      <group position={[WALL_WORLD.CABLE_X, 0.56, 0.34]}>
        <mesh castShadow>
          <boxGeometry args={[0.34, 0.34, 0.05]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.35} />
        </mesh>
        {/* Lubang colokan stop kontak */}
        <mesh position={[-0.06, 0, 0.028]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.055, 0.055, 0.015, 16]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.4} />
        </mesh>
        <mesh position={[-0.08, 0, 0.036]}>
          <boxGeometry args={[0.018, 0.018, 0.01]} />
          <meshBasicMaterial color="#0F172A" />
        </mesh>
        <mesh position={[-0.04, 0, 0.036]}>
          <boxGeometry args={[0.018, 0.018, 0.01]} />
          <meshBasicMaterial color="#0F172A" />
        </mesh>
        {/* Saklar lampu di sebelahnya */}
        <mesh position={[0.08, 0, 0.032]}>
          <boxGeometry args={[0.07, 0.14, 0.02]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.35} />
        </mesh>
      </group>

      {/* ============================================================ */}
      {/* 5. JALUR PIPA AIR BERSIH BERTEKANAN (X = +0.75 + KERAN DAPUR) */}
      {/* ============================================================ */}
      <group position={[0, 0, 0.14]}>
        {/* Pipa PVC air bersih vertikal naik */}
        <mesh position={[WALL_WORLD.PIPE_X, 1.32, 0]}>
          <cylinderGeometry args={[0.075, 0.075, 2.95, 18]} />
          <meshStandardMaterial
            color={V42_COLORS.pipeBlue}
            emissive="#0284C7"
            emissiveIntensity={0.25 + pipeHighlight * 0.55}
            transparent
            opacity={0.78}
            roughness={0.25}
          />
        </mesh>
        {/* Sambungan Tee & Pipa cabang horisontal menuju keran kamar mandi/dapur */}
        <mesh position={[WALL_WORLD.PIPE_X, 1.32, 0]}>
          <boxGeometry args={[0.2, 0.2, 0.2]} />
          <meshStandardMaterial color="#0369A1" roughness={0.3} />
        </mesh>
        <mesh position={[(WALL_WORLD.PIPE_X + WALL_WORLD.FAUCET_X) / 2, 1.32, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.068, 0.068, WALL_WORLD.FAUCET_X - WALL_WORLD.PIPE_X, 18]} />
          <meshStandardMaterial
            color={V42_COLORS.pipeBlue}
            emissive="#0284C7"
            emissiveIntensity={0.25 + pipeHighlight * 0.55}
            transparent
            opacity={0.78}
            roughness={0.25}
          />
        </mesh>

        {/* Partikel aliran air bertekanan tinggi berwarna biru-cyan */}
        {(xrayMix > 0.15 || pipeHighlight > 0.1) &&
          waterParticles.map((wp, i) => {
            const cyc = (frame * 0.036 + wp.phase) % 1;
            const py = -0.05 + cyc * 2.75;
            return (
              <mesh key={`wflow-${i}`} position={[WALL_WORLD.PIPE_X, py, 0.03]}>
                <capsuleGeometry args={[0.028, 0.1, 4, 8]} />
                <meshStandardMaterial
                  color="#7DD3FC"
                  emissive="#38BDF8"
                  emissiveIntensity={1.25}
                  transparent
                  opacity={Math.max(xrayMix, pipeHighlight)}
                />
              </mesh>
            );
          })}

        {/* Peringatan cincin merah berdenyut saat bor mendekati pipa (Scene 4) */}
        {pipeHighlight > 0.1 && (
          <mesh position={[WALL_WORLD.PIPE_X, 1.72, 0.2]}>
            <ringGeometry args={[0.16, 0.24, 28]} />
            <meshBasicMaterial
              color="#EF4444"
              transparent
              opacity={(0.65 + Math.sin(frame * 0.32) * 0.3) * pipeHighlight}
              side={2}
            />
          </mesh>
        )}
      </group>

      {/* Area aksen keramik kamar mandi/dapur + Keran air krom di sisi kanan (selalu terlihat) */}
      <group position={[WALL_WORLD.FAUCET_X, 1.32, 0.33]}>
        {/* Keramik backsplash di dinding depan kanan */}
        <mesh position={[-0.25, 0.05, -0.005]} receiveShadow>
          <boxGeometry args={[1.38, 1.65, 0.022]} />
          <meshStandardMaterial
            map={tileWallTex}
            roughness={0.32}
            transparent={frontWallTransparent}
            opacity={THREE.MathUtils.lerp(1, 0.36, xrayMix)}
          />
        </mesh>
        {/* Roset & Keran Air Stainless/Krom */}
        <mesh position={[0, 0, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.04, 18]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.2} metalness={0.9} />
        </mesh>
        <mesh position={[0, 0, 0.16]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.035, 0.035, 0.24, 14]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.18} metalness={0.92} />
        </mesh>
        <mesh position={[0, -0.05, 0.27]}>
          <cylinderGeometry args={[0.03, 0.025, 0.12, 12]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.18} metalness={0.92} />
        </mesh>
        {/* Tuas biru keran */}
        <mesh position={[0, 0.08, 0.12]}>
          <boxGeometry args={[0.14, 0.032, 0.04]} />
          <meshStandardMaterial color="#0284C7" roughness={0.35} />
        </mesh>
      </group>

      {/* ============================================================ */}
      {/* 6. LAPISAN PLESTERAN & CAT DINDING DEPAN (MODE NORMAL / X-RAY) */}
      {/* ============================================================ */}
      {/* Plesteran semen abu */}
      <mesh position={[0, 1.635, 0.2]} receiveShadow>
        <boxGeometry args={[6.12, WALL_WORLD.WALL_TOP_Y - WALL_WORLD.FLOOR_TOP_Y, 0.08]} />
        <meshStandardMaterial
          map={plasterTex}
          roughness={0.86}
          transparent={frontWallTransparent}
          opacity={frontWallOpacity * 0.92}
          depthWrite={!frontWallTransparent}
        />
      </mesh>
      {/* Cat modern luar dinding */}
      <mesh position={[0, 1.635, 0.28]} receiveShadow>
        <boxGeometry args={[6.12, WALL_WORLD.WALL_TOP_Y - WALL_WORLD.FLOOR_TOP_Y, 0.07]} />
        <meshStandardMaterial
          map={paintTex}
          roughness={0.62}
          transparent={frontWallTransparent}
          opacity={frontWallOpacity}
          depthWrite={!frontWallTransparent}
        />
      </mesh>

      {/* Sapuan Cahaya X-Ray Cyan Vertikal melintas (Scene 1) */}
      {xraySweepProgress !== null && xraySweepProgress > 0 && xraySweepProgress < 1 && (
        <group position={[THREE.MathUtils.lerp(-3.5, 3.5, xraySweepProgress), 1.65, 0.37]}>
          <mesh>
            <boxGeometry args={[0.14, 3.7, 0.08]} />
            <meshStandardMaterial
              color="#22D3EE"
              emissive="#06B6D4"
              emissiveIntensity={2.2}
              transparent
              opacity={0.92}
            />
          </mesh>
          <mesh position={[-0.35, 0, -0.02]}>
            <planeGeometry args={[0.7, 3.65]} />
            <meshBasicMaterial color="#22D3EE" transparent opacity={0.18} side={2} depthWrite={false} />
          </mesh>
        </group>
      )}

      {/* ============================================================ */}
      {/* 7. PEMINDAIAN WALL SCANNER 5-IN-1 (SCENE 6)                  */}
      {/* ============================================================ */}
      {showScanner && (
        <group>
          <WallScanner5in1
            position={[scannerX, 1.72, 0.44]}
            rotation={[0, 0, 0]}
            scale={0.78}
            mode={scannerMode}
            scanWaveIntensity={1}
            frame={frame}
          />
          {/* Target titik bor hijau presisi setelah scanner menemukan zona aman */}
          {safeTargetLocked && (
            <group position={[WALL_WORLD.SAFE_X, 1.88, 0.34]}>
              <mesh>
                <ringGeometry args={[0.11, 0.16, 28]} />
                <meshBasicMaterial color="#22C55E" side={2} />
              </mesh>
              <mesh>
                <circleGeometry args={[0.045, 16]} />
                <meshBasicMaterial color="#22C55E" side={2} />
              </mesh>
            </group>
          )}
        </group>
      )}

      {/* ============================================================ */}
      {/* 8. MESIN BOR BERPUTAR + PERCIKAN / SEMBURAN (SCENE 1/3/4/5)  */}
      {/* ============================================================ */}
      {drillState.visible && (
        <DrillBit3D
          position={drillState.position}
          rotation={[0.06, -0.18, 0]}
          scale={0.85}
          spinAngle={frame * 0.65}
          sparkIntensity={drillState.spark}
          waterSprayIntensity={drillState.waterSpray}
          frame={frame}
        />
      )}

      {/* ============================================================ */}
      {/* 9. RAK DINDING TERPASANG RAPI DI ZONA AMAN (SCENE 7A)        */}
      {/* ============================================================ */}
      {shelfMount > 0.02 && (
        <group
          position={[WALL_WORLD.SAFE_X, 1.88, 0.34 + (1 - shelfMount) * 0.9]}
          scale={[1, 1, shelfMount]}
        >
          {/* Penanda titik bor hijau aman di belakang braket */}
          {[-0.36, 0.36].map((bx, bi) => (
            <group key={`anchor-${bi}`} position={[bx, -0.08, 0.02]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.04, 0.04, 0.08, 12]} />
                <meshStandardMaterial color="#22C55E" emissive="#22C55E" emissiveIntensity={0.6} />
              </mesh>
              {/* Braket siku besi hitam */}
              <mesh position={[0, -0.09, 0.14]} castShadow>
                <boxGeometry args={[0.05, 0.18, 0.28]} />
                <meshStandardMaterial color="#1E293B" roughness={0.4} metalness={0.65} />
              </mesh>
            </group>
          ))}
          {/* Papan rak kayu modern */}
          <mesh position={[0, 0.04, 0.22]} castShadow receiveShadow>
            <boxGeometry args={[1.18, 0.075, 0.42]} />
            <meshStandardMaterial color="#D97706" roughness={0.55} />
          </mesh>
          {/* Dekorasi rapi di atas rak (buku & kotak mini) */}
          <mesh position={[-0.28, 0.22, 0.22]} castShadow>
            <boxGeometry args={[0.12, 0.28, 0.22]} />
            <meshStandardMaterial color="#1D4ED8" roughness={0.5} />
          </mesh>
          <mesh position={[-0.14, 0.2, 0.22]} castShadow>
            <boxGeometry args={[0.1, 0.24, 0.22]} />
            <meshStandardMaterial color="#F59E0B" roughness={0.5} />
          </mesh>
          <mesh position={[0.26, 0.17, 0.22]} castShadow>
            <boxGeometry args={[0.22, 0.18, 0.2]} />
            <meshStandardMaterial color="#0F766E" roughness={0.45} />
          </mesh>
        </group>
      )}

      {/* ============================================================ */}
      {/* 10. SCENE 7B: LATAR REDUP GELAP + TURNTABLE 3D WALL SCANNER  */}
      {/* ============================================================ */}
      {ctaMix > 0.01 && (
        <group>
          {/* Plane gelap atmosferik meredupkan diorama latar belakang */}
          <mesh position={ctaBasis.bgPos} rotation={ctaBasis.bgRot}>
            <planeGeometry args={[28, 36]} />
            <meshBasicMaterial color="#05080D" transparent opacity={ctaMix * 0.88} depthWrite={false} />
          </mesh>

          {/* Lampu studio khusus menyorot Wall Scanner 5-in-1 */}
          <pointLight position={ctaBasis.lightPos} intensity={ctaMix * 18} distance={15} color="#FFFBEB" />

          {/* Turntable Produk Berputar Elegan di Atas-Tengah */}
          <group position={ctaBasis.wpPos} rotation={[0.2, 0, 0]} scale={ctaMix * 1.15}>
            {/* Piringan turntable gelap + cincin neon amber */}
            <mesh position={[0, -0.58, 0]}>
              <cylinderGeometry args={[1.32, 1.4, 0.07, 48]} />
              <meshStandardMaterial color="#111827" roughness={0.35} metalness={0.55} />
            </mesh>
            <mesh position={[0, -0.545, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.35, 0.024, 12, 56]} />
              <meshStandardMaterial color="#F59E0B" emissive="#F59E0B" emissiveIntensity={0.95} />
            </mesh>

            <WallScanner5in1
              position={[0, 0.08, 0]}
              rotation={[0.06, frame * 0.036, 0]}
              scale={1.1}
              mode="showcase"
              scanWaveIntensity={0}
              frame={frame}
            />
          </group>
        </group>
      )}
    </group>
  );
};
