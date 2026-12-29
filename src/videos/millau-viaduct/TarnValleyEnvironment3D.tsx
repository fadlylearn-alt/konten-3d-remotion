import React, { useMemo } from 'react';
import * as THREE from 'three';
import { DECK_BASE_Y, NORTH_ABUT_X, SOUTH_ABUT_X } from './constants';
import {
  getBlueprintGridTexture,
  getLimestoneCliffTexture,
  getMillauSkyDayTexture,
  getMillauSkyGoldenTexture,
  getSlipformConcreteTexture,
  getTarnValleyGrassTexture,
  V71_COLORS,
} from './textures';

/**
 * Lingkungan Lembah Sungai Tarn Penuh — Millau Viaduct (Standar V3.5).
 * SkyDome gradien siang Prancis selatan -> golden hour, tebing batu kapur curam,
 * dataran tinggi utara & selatan (area perakitan dek baja), sungai Tarn,
 * dan lautan lapisan awan lembut mengambang di bawah dek jembatan.
 * Ramah --gl=swangle (tanpa Reflector, tanpa Bloom/SSAO, tanpa grid studio putih).
 */
export const TarnValleyEnvironment3D: React.FC<{
  frame: number;
  goldenMix: number;
  blueprintMix: number;
  cloudOpacity?: number;
}> = ({ frame, goldenMix, blueprintMix, cloudOpacity = 1 }) => {
  const skyDayTex = useMemo(() => getMillauSkyDayTexture(), []);
  const skyGoldenTex = useMemo(() => getMillauSkyGoldenTexture(), []);
  const grassTex = useMemo(() => getTarnValleyGrassTexture(), []);
  const cliffTex = useMemo(() => getLimestoneCliffTexture(), []);
  const concreteTex = useMemo(() => getSlipformConcreteTexture(), []);
  const blueprintTex = useMemo(() => getBlueprintGridTexture(), []);

  // Lapisan awan lembut mengambang di bawah dek jembatan (y ≈ 11..19)
  const clouds = useMemo(
    () => [
      { x: -58, y: 15.2, z: -18, rx: 18, ry: 3.1, rz: 12, speed: 0.015 },
      { x: -34, y: 13.8, z: -6, rx: 16, ry: 2.9, rz: 11, speed: 0.012 },
      { x: -12, y: 12.6, z: -20, rx: 21, ry: 3.4, rz: 14, speed: 0.01 },
      { x: 14, y: 14.0, z: -10, rx: 19, ry: 3.0, rz: 13, speed: 0.014 },
      { x: 40, y: 15.4, z: -22, rx: 20, ry: 3.2, rz: 12, speed: 0.011 },
      { x: -46, y: 16.0, z: 22, rx: 15, ry: 2.5, rz: 9, speed: 0.017 },
      { x: -6, y: 14.6, z: 20, rx: 14, ry: 2.2, rz: 8, speed: 0.013 },
      { x: 26, y: 15.6, z: 24, rx: 16, ry: 2.4, rz: 9, speed: 0.016 },
      { x: -24, y: 17.4, z: -48, rx: 28, ry: 4.0, rz: 16, speed: 0.008 },
      { x: 28, y: 18.0, z: -52, rx: 30, ry: 4.2, rz: 18, speed: 0.009 },
    ],
    []
  );

  // Deretan pohon pinus & vegetasi Mediterania low-poly di lereng tebing
  const trees: [number, number, number, number][] = useMemo(
    () => [
      [-68, DECK_BASE_Y + 0.1, -12, 1.3],
      [-76, DECK_BASE_Y + 0.1, 14, 1.5],
      [-84, DECK_BASE_Y + 0.1, -18, 1.4],
      [-55, 19.5, -16, 1.2],
      [-45, 14.5, -18, 1.3],
      [-42, 12.0, 16, 1.2],
      [-28, 6.2, -20, 1.25],
      [-22, 3.0, 18, 1.1],
      [24, 6.8, -18, 1.2],
      [34, 11.4, -17, 1.4],
      [44, 15.8, -16, 1.3],
      [42, 14.5, 16, 1.25],
      [68, DECK_BASE_Y + 0.1, -14, 1.4],
      [78, DECK_BASE_Y + 0.1, 13, 1.5],
      [88, DECK_BASE_Y + 0.1, -18, 1.3],
    ],
    []
  );

  const cloudColor = useMemo(
    () => new THREE.Color(V71_COLORS.cloudWhite).lerp(new THREE.Color(V71_COLORS.cloudWarm), goldenMix * 0.85),
    [goldenMix]
  );

  return (
    <group>
      {/* SkyDome Siang Prancis Selatan */}
      <mesh position={[0, 14, -10]}>
        <sphereGeometry args={[230, 28, 18]} />
        <meshBasicMaterial map={skyDayTex} side={THREE.BackSide} />
      </mesh>
      {/* SkyDome Golden Hour Overlay (Scene 5) */}
      {goldenMix > 0.01 && (
        <mesh position={[0, 14, -10]}>
          <sphereGeometry args={[226, 28, 18]} />
          <meshBasicMaterial
            map={skyGoldenTex}
            side={THREE.BackSide}
            transparent
            opacity={goldenMix}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Dasar Lembah Sungai Tarn (membentang ke horizon) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.4, -10]} receiveShadow>
        <planeGeometry args={[420, 320]} />
        <meshStandardMaterial map={grassTex} roughness={0.95} metalness={0.0} />
      </mesh>

      {/* Sungai Tarn Berkelok di Dasar Jurang (x ≈ -8, ramah swangle tanpa Reflector) */}
      <mesh rotation={[-Math.PI / 2, 0, 0.14]} position={[-8, 0.04, -10]} receiveShadow>
        <planeGeometry args={[12, 220]} />
        <meshStandardMaterial
          color={goldenMix > 0.2 ? '#5A8996' : V71_COLORS.riverWater}
          roughness={0.28}
          metalness={0.22}
        />
      </mesh>

      {/* ================= TEBING & DATARAN TINGGI UTARA (C0 — x <= -62) ================= */}
      {/* Dataran tinggi datar untuk area perakitan dek baja utara */}
      <mesh position={[NORTH_ABUT_X - 38, DECK_BASE_Y * 0.5 - 0.15, 0]} receiveShadow castShadow>
        <boxGeometry args={[76, DECK_BASE_Y - 0.3, 68]} />
        <meshStandardMaterial map={cliffTex} roughness={0.92} />
      </mesh>
      {/* Permukaan rumput atas dataran tinggi utara */}
      <mesh position={[NORTH_ABUT_X - 38, DECK_BASE_Y - 0.2, 0]} receiveShadow>
        <boxGeometry args={[76.4, 0.4, 68.4]} />
        <meshStandardMaterial map={grassTex} roughness={0.94} />
      </mesh>
      {/* Lereng batu miring turun dari tebing utara menuju P1 & P2 */}
      <mesh position={[-52, 11.2, 0]} rotation={[0, 0, -0.52]} receiveShadow>
        <boxGeometry args={[32, 22, 62]} />
        <meshStandardMaterial map={cliffTex} roughness={0.94} />
      </mesh>
      {/* Dinding abutmen beton utara (C0) + rel luncur perakitan */}
      <mesh position={[NORTH_ABUT_X - 0.8, DECK_BASE_Y - 2.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.8, 6.2, 10.6]} />
        <meshStandardMaterial map={concreteTex} roughness={0.76} />
      </mesh>
      {/* Area cor & rel baja perakitan segmen utara (y = DECK_BASE_Y - 0.12) */}
      <mesh position={[NORTH_ABUT_X - 24, DECK_BASE_Y + 0.04, 0]} receiveShadow>
        <boxGeometry args={[46, 0.16, 12.0]} />
        <meshStandardMaterial map={concreteTex} color="#B6BAB4" roughness={0.82} />
      </mesh>
      {[-2.4, 2.4].map((rz) => (
        <mesh key={`rail-n-${rz}`} position={[NORTH_ABUT_X - 24, DECK_BASE_Y + 0.18, rz]} receiveShadow>
          <boxGeometry args={[46, 0.22, 0.55]} />
          <meshStandardMaterial color={V71_COLORS.hydYellow} roughness={0.42} metalness={0.55} />
        </mesh>
      ))}

      {/* ================= TEBING & DATARAN TINGGI SELATAN (C8 — x >= +62) ================= */}
      <mesh position={[SOUTH_ABUT_X + 38, DECK_BASE_Y * 0.5 - 0.15, 0]} receiveShadow castShadow>
        <boxGeometry args={[76, DECK_BASE_Y - 0.3, 68]} />
        <meshStandardMaterial map={cliffTex} roughness={0.92} />
      </mesh>
      <mesh position={[SOUTH_ABUT_X + 38, DECK_BASE_Y - 0.2, 0]} receiveShadow>
        <boxGeometry args={[76.4, 0.4, 68.4]} />
        <meshStandardMaterial map={grassTex} roughness={0.94} />
      </mesh>
      {/* Lereng batu miring turun dari tebing selatan menuju P7 & P6 */}
      <mesh position={[50, 11.4, 0]} rotation={[0, 0, 0.50]} receiveShadow>
        <boxGeometry args={[34, 22, 62]} />
        <meshStandardMaterial map={cliffTex} roughness={0.94} />
      </mesh>
      {/* Dinding abutmen beton selatan (C8) + rel luncur perakitan */}
      <mesh position={[SOUTH_ABUT_X + 0.8, DECK_BASE_Y - 2.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.8, 6.2, 10.6]} />
        <meshStandardMaterial map={concreteTex} roughness={0.76} />
      </mesh>
      <mesh position={[SOUTH_ABUT_X + 24, DECK_BASE_Y + 0.04, 0]} receiveShadow>
        <boxGeometry args={[46, 0.16, 12.0]} />
        <meshStandardMaterial map={concreteTex} color="#B6BAB4" roughness={0.82} />
      </mesh>
      {[-2.4, 2.4].map((rz) => (
        <mesh key={`rail-s-${rz}`} position={[SOUTH_ABUT_X + 24, DECK_BASE_Y + 0.18, rz]} receiveShadow>
          <boxGeometry args={[46, 0.22, 0.55]} />
          <meshStandardMaterial color={V71_COLORS.hydYellow} roughness={0.42} metalness={0.55} />
        </mesh>
      ))}

      {/* ================= PERBUKITAN BERLAPIS CAIR CAKRAWALA ================= */}
      <mesh position={[-76, 4, -95]} scale={[2.2, 0.9, 1.1]} receiveShadow>
        <sphereGeometry args={[42, 18, 12]} />
        <meshStandardMaterial color={V71_COLORS.grassDark} roughness={0.96} />
      </mesh>
      <mesh position={[4, -2, -125]} scale={[3.0, 1.0, 1.2]} receiveShadow>
        <sphereGeometry args={[46, 18, 12]} />
        <meshStandardMaterial color={V71_COLORS.grassOlive} roughness={0.96} />
      </mesh>
      <mesh position={[78, 6, -98]} scale={[2.1, 0.92, 1.1]} receiveShadow>
        <sphereGeometry args={[44, 18, 12]} />
        <meshStandardMaterial color={V71_COLORS.grassMid} roughness={0.96} />
      </mesh>

      {/* ================= POHON PINUS LOW-POLY ================= */}
      {trees.map(([tx, ty, tz, s], idx) => (
        <group key={`tree-${idx}`} position={[tx, ty, tz]} scale={s}>
          <mesh position={[0, 1.1, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.3, 2.2, 6]} />
            <meshStandardMaterial color="#5A422F" roughness={0.92} />
          </mesh>
          <mesh position={[0, 2.9, 0]} castShadow>
            <coneGeometry args={[1.5, 3.2, 6]} />
            <meshStandardMaterial color={V71_COLORS.pineDark} roughness={0.9} />
          </mesh>
          <mesh position={[0, 4.6, 0]} castShadow>
            <coneGeometry args={[1.15, 2.6, 6]} />
            <meshStandardMaterial color={V71_COLORS.pineMid} roughness={0.88} />
          </mesh>
        </group>
      ))}

      {/* ================= LAUTAN AWAN LEMBUT DI BAWAH DEK JEMBATAN ================= */}
      {cloudOpacity > 0.02 &&
        clouds.map((c, idx) => {
          const drift = Math.sin(frame * c.speed + idx * 1.7) * 3.8;
          return (
            <group key={`cloud-${idx}`} position={[c.x + drift, c.y, c.z]}>
              <mesh scale={[c.rx, c.ry, c.rz]}>
                <sphereGeometry args={[1, 14, 10]} />
                <meshStandardMaterial
                  color={cloudColor}
                  roughness={0.95}
                  metalness={0.0}
                  transparent
                  opacity={0.78 * cloudOpacity}
                  depthWrite={false}
                />
              </mesh>
              <mesh position={[c.rx * 0.45, 0.5, 0.6]} scale={[c.rx * 0.62, c.ry * 0.85, c.rz * 0.72]}>
                <sphereGeometry args={[1, 12, 8]} />
                <meshStandardMaterial
                  color={cloudColor}
                  roughness={0.95}
                  transparent
                  opacity={0.68 * cloudOpacity}
                  depthWrite={false}
                />
              </mesh>
              <mesh position={[-c.rx * 0.42, 0.35, -0.4]} scale={[c.rx * 0.58, c.ry * 0.82, c.rz * 0.74]}>
                <sphereGeometry args={[1, 12, 8]} />
                <meshStandardMaterial
                  color={cloudColor}
                  roughness={0.95}
                  transparent
                  opacity={0.66 * cloudOpacity}
                  depthWrite={false}
                />
              </mesh>
            </group>
          );
        })}

      {/* Aksen Grid Blueprint Teknik Halus di Belakang saat Scene 5 Closing */}
      {blueprintMix > 0.02 && (
        <group position={[0, DECK_BASE_Y + 6.5, -24]}>
          <mesh>
            <planeGeometry args={[118, 42]} />
            <meshBasicMaterial
              map={blueprintTex}
              transparent
              opacity={blueprintMix * 0.36}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, 20.9, 0.04]}>
            <boxGeometry args={[118, 0.24, 0.06]} />
            <meshBasicMaterial color={V71_COLORS.blueprintCyan} transparent opacity={blueprintMix * 0.72} />
          </mesh>
          <mesh position={[0, -20.9, 0.04]}>
            <boxGeometry args={[118, 0.24, 0.06]} />
            <meshBasicMaterial color={V71_COLORS.blueprintCyan} transparent opacity={blueprintMix * 0.72} />
          </mesh>
        </group>
      )}
    </group>
  );
};
