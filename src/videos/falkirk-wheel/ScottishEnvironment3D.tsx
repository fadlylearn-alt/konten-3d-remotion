import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getAqueductConcreteTexture,
  getBlueprintGridTexture,
  getCanalWaterTexture,
  getScotlandGoldenSkyTexture,
  getScottishGrassTexture,
  getScotlandSkyTexture,
  V70_COLORS,
} from './textures';

/**
 * Lingkungan Outdoor Skotlandia Penuh — Falkirk Wheel (Standar V3.5).
 * SkyDome gradien siang -> golden hour, perbukitan hijau berlapis, cekungan kolam kanal bawah,
 * dan jembatan akuaduk beton bertiang melengkung setinggi elevasi atas (y = 21.0 m).
 * Ringan & ramah --gl=swangle (tanpa Reflector, tanpa Bloom/SSAO, tanpa lantai grid studio).
 */
export const ScottishEnvironment3D: React.FC<{
  frame: number;
  goldenMix: number;
  blueprintMix: number;
  aqueductY: number;
  lowerWaterY: number;
}> = ({ frame, goldenMix, blueprintMix, aqueductY, lowerWaterY }) => {
  const skyDayTex = useMemo(() => getScotlandSkyTexture(), []);
  const skyGoldenTex = useMemo(() => getScotlandGoldenSkyTexture(), []);
  const concreteTex = useMemo(() => getAqueductConcreteTexture(), []);
  const grassTex = useMemo(() => getScottishGrassTexture(), []);
  const waterTex = useMemo(() => getCanalWaterTexture(), []);
  const blueprintTex = useMemo(() => getBlueprintGridTexture(), []);

  // Deretan pohon pinus low-poly ringan di tepian bukit (tanpa karakter kartun)
  const trees: [number, number, number, number][] = useMemo(
    () => [
      [-28, 0.4, -18, 1.3],
      [-33, 1.8, -28, 1.6],
      [-24, 2.2, -38, 1.4],
      [-38, 3.0, -42, 1.8],
      [-21, 0.4, 8, 1.2],
      [-26, 0.9, 18, 1.5],
      [28, 0.4, -16, 1.4],
      [34, 1.6, -26, 1.7],
      [25, 2.4, -40, 1.5],
      [39, 3.2, -46, 1.9],
      [22, 0.4, 10, 1.3],
      [28, 1.2, 22, 1.4],
      [-14, 18.8, -32, 1.2],
      [14, 18.8, -34, 1.3],
      [-18, 19.6, -50, 1.5],
      [18, 19.6, -52, 1.4],
    ],
    []
  );

  // Riak geser halus UV air kanal (ringan, deterministik dari frame)
  const waterShift = (frame * 0.004) % 1;
  waterTex.offset.set(waterShift * 0.5, waterShift);

  return (
    <group>
      {/* SkyDome Siang Skotlandia */}
      <mesh position={[0, 10, -10]}>
        <sphereGeometry args={[175, 28, 18]} />
        <meshBasicMaterial map={skyDayTex} side={THREE.BackSide} />
      </mesh>
      {/* SkyDome Golden Hour overlay di Scene 5 */}
      {goldenMix > 0.01 && (
        <mesh position={[0, 10, -10]}>
          <sphereGeometry args={[172, 28, 18]} />
          <meshBasicMaterial
            map={skyGoldenTex}
            side={THREE.BackSide}
            transparent
            opacity={goldenMix}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Hamparan Daratan Bukit Hijau Skotlandia (membentang ke horizon) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.35, -18]} receiveShadow>
        <planeGeometry args={[280, 260]} />
        <meshStandardMaterial map={grassTex} roughness={0.94} metalness={0.0} />
      </mesh>

      {/* Perbukitan Hijau Berlapis di Belakang Akuaduk */}
      <mesh position={[-38, -2, -76]} scale={[1.8, 0.72, 1.0]} receiveShadow>
        <sphereGeometry args={[36, 20, 14]} />
        <meshStandardMaterial color={V70_COLORS.hillGrassDark} roughness={0.96} />
      </mesh>
      <mesh position={[34, -2, -82]} scale={[2.0, 0.85, 1.1]} receiveShadow>
        <sphereGeometry args={[38, 20, 14]} />
        <meshStandardMaterial color={V70_COLORS.hillGrassMid} roughness={0.95} />
      </mesh>
      <mesh position={[0, -4, -108]} scale={[2.8, 0.96, 1.2]} receiveShadow>
        <sphereGeometry args={[42, 20, 14]} />
        <meshStandardMaterial color={V70_COLORS.hillGrassLight} roughness={0.96} />
      </mesh>
      {/* Lereng bukit kiri & kanan penyambung elevasi kanal atas */}
      <mesh position={[-42, 10, -56]} scale={[1.4, 0.56, 1.1]} receiveShadow>
        <sphereGeometry args={[28, 18, 12]} />
        <meshStandardMaterial color={V70_COLORS.hillGrassMid} roughness={0.94} />
      </mesh>
      <mesh position={[42, 10, -56]} scale={[1.4, 0.56, 1.1]} receiveShadow>
        <sphereGeometry args={[28, 18, 12]} />
        <meshStandardMaterial color={V70_COLORS.hillGrassMid} roughness={0.94} />
      </mesh>
      {/* Punggung tebing tempat ujung belakang akuaduk bermuara (Union Canal) */}
      <mesh position={[0, 10.2, -74]} receiveShadow>
        <boxGeometry args={[46, 22.0, 32]} />
        <meshStandardMaterial map={grassTex} color={V70_COLORS.hillGrassDark} roughness={0.95} />
      </mesh>

      {/* ==================== CEKUNGAN KOLAM KANAL BAWAH (LOWER BASIN) ==================== */}
      {/* Dasar kolam gelap dalam (memberi ruang aman bagi ujung bawah lengan kincir) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -4.6, 14]}>
        <planeGeometry args={[36, 48]} />
        <meshStandardMaterial color={V70_COLORS.waterDeep} roughness={0.9} />
      </mesh>
      {/* Permukaan air kolam kanal bawah (semi-transparan kebiruan) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, lowerWaterY, 13.5]} receiveShadow>
        <planeGeometry args={[34, 46]} />
        <meshStandardMaterial
          map={waterTex}
          color={goldenMix > 0.2 ? '#4D8E9B' : V70_COLORS.waterSurface}
          roughness={0.22}
          metalness={0.24}
          transparent
          opacity={0.86}
        />
      </mesh>
      {/* Dinding tanggul granit / beton tepian kolam bawah */}
      <mesh position={[-17.2, 0.15, 13.5]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 1.5, 48]} />
        <meshStandardMaterial map={concreteTex} color={V70_COLORS.graniteQuay} roughness={0.78} />
      </mesh>
      <mesh position={[17.2, 0.15, 13.5]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 1.5, 48]} />
        <meshStandardMaterial map={concreteTex} color={V70_COLORS.graniteQuay} roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.15, -10.0]} castShadow receiveShadow>
        <boxGeometry args={[36.4, 1.5, 2.2]} />
        <meshStandardMaterial map={concreteTex} color={V70_COLORS.graniteQuay} roughness={0.78} />
      </mesh>
      {/* Jalur pejalan kaki beton tepi kolam & tiang lampu tepi rendah */}
      <mesh position={[-20.8, 0.08, 12.5]} receiveShadow>
        <boxGeometry args={[5.4, 0.45, 46]} />
        <meshStandardMaterial map={concreteTex} color="#D2D4CF" roughness={0.82} />
      </mesh>
      <mesh position={[20.8, 0.08, 12.5]} receiveShadow>
        <boxGeometry args={[5.4, 0.45, 46]} />
        <meshStandardMaterial map={concreteTex} color="#D2D4CF" roughness={0.82} />
      </mesh>

      {/* ==================== PONDASI BETON & POROS BELAKANG RAKSASA ==================== */}
      {/* Dermaga / pedestal tengah menopang poros belakang Falkirk Wheel (di z = -9.0) */}
      <mesh position={[0, 5.2, -9.8]} castShadow receiveShadow>
        <boxGeometry args={[6.4, 11.4, 5.2]} />
        <meshStandardMaterial map={concreteTex} roughness={0.74} />
      </mesh>
      {/* Kepala tiang meruncing menahan bearing poros utama (pusat y = 10.5) */}
      <mesh position={[0, 10.5, -8.8]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[3.2, 3.6, 3.6, 20]} />
        <meshStandardMaterial map={concreteTex} color="#B8BCB6" roughness={0.68} />
      </mesh>

      {/* Tiang dermaga belakang mendukung poros belakang — tiang depan dikelola dinamis di FalkirkWheel3D agar fade bersih saat Scene 4 cutaway */}

      {/* ==================== JEMBATAN AKUADUK BETON ATAS (ELEVASI y = 21.0 m) ==================== */}
      <group position={[0, aqueductY, 0]}>
        {/* Lantai dasar kanal akuaduk (membentang ke belakang z = -6.0 sampai -62.0) */}
        <mesh position={[0, -1.65, -34.0]} castShadow receiveShadow>
          <boxGeometry args={[6.8, 1.2, 56.0]} />
          <meshStandardMaterial map={concreteTex} roughness={0.76} />
        </mesh>
        {/* Dinding beton kiri & kanan akuaduk */}
        <mesh position={[-3.05, -0.2, -34.0]} castShadow receiveShadow>
          <boxGeometry args={[0.72, 2.9, 56.0]} />
          <meshStandardMaterial map={concreteTex} roughness={0.74} />
        </mesh>
        <mesh position={[3.05, -0.2, -34.0]} castShadow receiveShadow>
          <boxGeometry args={[0.72, 2.9, 56.0]} />
          <meshStandardMaterial map={concreteTex} roughness={0.74} />
        </mesh>
        {/* Pagar baja pengaman di atas kedua tepi akuaduk */}
        <mesh position={[-3.05, 1.55, -34.0]}>
          <boxGeometry args={[0.14, 0.14, 56.0]} />
          <meshStandardMaterial color={V70_COLORS.wheelSteel} roughness={0.38} metalness={0.58} />
        </mesh>
        <mesh position={[3.05, 1.55, -34.0]}>
          <boxGeometry args={[0.14, 0.14, 56.0]} />
          <meshStandardMaterial color={V70_COLORS.wheelSteel} roughness={0.38} metalness={0.58} />
        </mesh>
        {/* Air kanal atas di dalam akuaduk (surface tepat pada y = aqueductY) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, -34.0]}>
          <planeGeometry args={[5.35, 55.6]} />
          <meshStandardMaterial
            map={waterTex}
            color={goldenMix > 0.2 ? '#4D8E9B' : V70_COLORS.waterSurface}
            roughness={0.22}
            metalness={0.24}
            transparent
            opacity={0.88}
          />
        </mesh>
        {/* Bibir karet docking baja tepat di ujung depan akuaduk (z = -6.0) */}
        <mesh position={[0, -0.35, -6.0]} castShadow>
          <boxGeometry args={[5.8, 2.4, 0.42]} />
          <meshStandardMaterial color={V70_COLORS.wheelSteelDark} roughness={0.44} metalness={0.62} />
        </mesh>
        {/* Gerbang air baja ujung akuaduk (selalu tampak di sisi dock) */}
        <mesh position={[-2.95, 0.1, -6.0]}>
          <boxGeometry args={[0.62, 2.8, 0.62]} />
          <meshStandardMaterial color={V70_COLORS.wheelSteel} roughness={0.36} metalness={0.62} />
        </mesh>
        <mesh position={[2.95, 0.1, -6.0]}>
          <boxGeometry args={[0.62, 2.8, 0.62]} />
          <meshStandardMaterial color={V70_COLORS.wheelSteel} roughness={0.36} metalness={0.62} />
        </mesh>
      </group>

      {/* Tiang-tiang Beton Bertulang Menopang Akuaduk (ikonik bergaya tulang rusuk) */}
      {[-19, -32, -45, -56].map((pz) => (
        <group key={`pier-${pz}`} position={[0, 0, pz]}>
          {/* Pier utama */}
          <mesh position={[0, (aqueductY - 2.2) * 0.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.4, aqueductY - 2.0, 2.2]} />
            <meshStandardMaterial map={concreteTex} roughness={0.76} />
          </mesh>
          {/* Kepala konsol melebar menopang badan kanal */}
          <mesh position={[0, aqueductY - 2.9, 0]} castShadow receiveShadow>
            <boxGeometry args={[7.2, 1.35, 2.6]} />
            <meshStandardMaterial map={concreteTex} color="#B8BCB6" roughness={0.72} />
          </mesh>
          {/* Rib penyangga miring kiri & kanan */}
          <mesh position={[-2.2, aqueductY - 4.6, 0]} rotation={[0, 0, -0.48]} castShadow>
            <boxGeometry args={[0.9, 4.2, 1.6]} />
            <meshStandardMaterial map={concreteTex} roughness={0.75} />
          </mesh>
          <mesh position={[2.2, aqueductY - 4.6, 0]} rotation={[0, 0, 0.48]} castShadow>
            <boxGeometry args={[0.9, 4.2, 1.6]} />
            <meshStandardMaterial map={concreteTex} roughness={0.75} />
          </mesh>
          {/* Tapak kaki beton */}
          <mesh position={[0, 0.3, 0]} receiveShadow>
            <boxGeometry args={[5.4, 1.4, 3.8]} />
            <meshStandardMaterial map={concreteTex} color={V70_COLORS.concreteDark} roughness={0.85} />
          </mesh>
        </group>
      ))}

      {/* Deretan Pohon Pinus Skotlandia Low-Poly */}
      {trees.map(([tx, ty, tz, s], idx) => (
        <group key={`pine-${idx}`} position={[tx, ty, tz]} scale={s}>
          <mesh position={[0, 1.2, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.34, 2.4, 6]} />
            <meshStandardMaterial color="#59402E" roughness={0.92} />
          </mesh>
          <mesh position={[0, 3.1, 0]} castShadow>
            <coneGeometry args={[1.65, 3.4, 7]} />
            <meshStandardMaterial color={V70_COLORS.pineDark} roughness={0.9} />
          </mesh>
          <mesh position={[0, 4.9, 0]} castShadow>
            <coneGeometry args={[1.25, 2.8, 7]} />
            <meshStandardMaterial color={V70_COLORS.pineLight} roughness={0.88} />
          </mesh>
        </group>
      ))}

      {/* Aksen Grid Blueprint Teknik Halus di Belakang saat Scene 5 Closing */}
      {blueprintMix > 0.02 && (
        <group position={[0, 11.2, -13.5]}>
          <mesh>
            <planeGeometry args={[36, 30]} />
            <meshBasicMaterial
              map={blueprintTex}
              transparent
              opacity={blueprintMix * 0.42}
              depthWrite={false}
            />
          </mesh>
          {/* Bingkai sudut blueprint tipis */}
          <mesh position={[0, 14.9, 0.04]}>
            <boxGeometry args={[36, 0.16, 0.05]} />
            <meshBasicMaterial color={V70_COLORS.blueprintCyan} transparent opacity={blueprintMix * 0.72} />
          </mesh>
          <mesh position={[0, -14.9, 0.04]}>
            <boxGeometry args={[36, 0.16, 0.05]} />
            <meshBasicMaterial color={V70_COLORS.blueprintCyan} transparent opacity={blueprintMix * 0.72} />
          </mesh>
        </group>
      )}
    </group>
  );
};
