import React from 'react';
import * as THREE from 'three';
import { Easing, interpolate, spring, useVideoConfig } from 'remotion';
import {
  getButylRubberTexture,
  getCementTexture,
  getCorrugatedZincTexture,
  getFoilDiamondTexture,
  getLivingRoomTileTexture,
  getStudioFloorTexture,
  V49_COLORS,
} from './textures';
import { V49_CUES, V49_SCENES } from './timeline';

const ease = (f: number, a: number, b: number, outA = 0, outB = 1) =>
  interpolate(f, [a, b], [outA, outB], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

export const StudioFloor: React.FC<{ y?: number; size?: number }> = ({ y = -0.02, size = 48 }) => {
  const floorTex = getStudioFloorTexture();
  return (
    <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[size, size]} />
      <meshStandardMaterial map={floorTex} color="#FFFFFF" roughness={0.88} metalness={0.02} />
    </mesh>
  );
};

/** Lembaran atap seng / spandek bergelombang 3D. */
export const CorrugatedRoofSheet3D: React.FC<{
  width?: number;
  depth?: number;
  ribs?: number;
  ribHeight?: number;
  tint?: string;
  scaleX?: number;
}> = ({ width = 6.4, depth = 4.2, ribs = 7, ribHeight = 0.16, tint = '#CBD5E1', scaleX = 1 }) => {
  const zincTex = getCorrugatedZincTexture();
  const pitch = width / ribs;

  return (
    <group scale={[scaleX, 1, 1]}>
      {/* Pelat dasar tipis */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, 0.06, depth]} />
        <meshStandardMaterial map={zincTex} color={tint} roughness={0.34} metalness={0.68} />
      </mesh>
      {/* Rusuk-rusuk trapesium spandek */}
      {Array.from({ length: ribs }).map((_, i) => {
        const rx = -width * 0.5 + pitch * (i + 0.5);
        return (
          <mesh key={i} position={[rx, ribHeight * 0.5 + 0.02, 0]} castShadow receiveShadow>
            <boxGeometry args={[pitch * 0.42, ribHeight, depth]} />
            <meshStandardMaterial map={zincTex} color={tint} roughness={0.28} metalness={0.74} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Ember plastik penampung bocor + permukaan air naik & meluap. */
export const PlasticBucket3D: React.FC<{
  position: [number, number, number];
  color?: string;
  fillRatio?: number; // 0..1.2 (>1 meluap)
  scale?: number;
}> = ({ position, color = V49_COLORS.bucketBlue, fillRatio = 0.85, scale = 1 }) => {
  const clampedFill = Math.max(0.05, Math.min(1.02, fillRatio));
  const waterHeight = 0.82 * clampedFill;
  const overflow = Math.max(0, fillRatio - 0.95);

  return (
    <group position={position} scale={scale}>
      {/* Badan ember kerucut terbalik */}
      <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.48, 0.36, 0.96, 24, 1, true]} />
        <meshStandardMaterial color={color} roughness={0.42} metalness={0.08} side={THREE.DoubleSide} />
      </mesh>
      {/* Dasar ember */}
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <cylinderGeometry args={[0.36, 0.36, 0.04, 24]} />
        <meshStandardMaterial color={color} roughness={0.45} />
      </mesh>
      {/* Bibir atas ember */}
      <mesh position={[0, 0.96, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.49, 0.038, 10, 28]} />
        <meshStandardMaterial color={color} roughness={0.35} />
      </mesh>
      {/* Isi air di dalam ember */}
      <mesh position={[0, waterHeight * 0.5 + 0.03, 0]}>
        <cylinderGeometry args={[0.35 + clampedFill * 0.11, 0.35, waterHeight, 24]} />
        <meshStandardMaterial color={V49_COLORS.waterBlue} transparent opacity={0.84} roughness={0.12} metalness={0.1} />
      </mesh>
      {/* Genangan luberan di bawah ember jika penuh */}
      {overflow > 0.01 && (
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.48 + overflow * 2.4, 28]} />
          <meshStandardMaterial color={V49_COLORS.waterBlue} transparent opacity={0.62} roughness={0.08} />
        </mesh>
      )}
    </group>
  );
};

/** Gulungan 3D Lakban Aluminium Foil Karet Butil (Hero Product Model). */
export const ButylTapeRoll3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  unrollTail?: number; // panjang lidah lakban menjulur keluar (0..2.2)
}> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, unrollTail = 0 }) => {
  const foilTex = getFoilDiamondTexture();
  const butylTex = getButylRubberTexture();
  const outerR = 0.72;
  const innerR = 0.32;
  const tapeWidth = 0.88;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Lapisan luar gulungan: Aluminium Foil perak berkilau pola wajik */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[outerR, outerR, tapeWidth, 36]} />
        <meshStandardMaterial map={foilTex} color="#F8FAFC" roughness={0.22} metalness={0.82} />
      </mesh>

      {/* Sisi samping gulungan: lapisan karet butil hitam pekat melingkar */}
      <mesh position={[0, 0, tapeWidth * 0.5 + 0.004]}>
        <ringGeometry args={[innerR + 0.05, outerR - 0.01, 36]} />
        <meshStandardMaterial map={butylTex} color="#18181B" roughness={0.55} metalness={0.05} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0, -tapeWidth * 0.5 - 0.004]} rotation={[0, Math.PI, 0]}>
        <ringGeometry args={[innerR + 0.05, outerR - 0.01, 36]} />
        <meshStandardMaterial map={butylTex} color="#18181B" roughness={0.55} metalness={0.05} side={THREE.DoubleSide} />
      </mesh>

      {/* Core karton dalam gulungan */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[innerR + 0.05, innerR + 0.05, tapeWidth + 0.02, 28]} />
        <meshStandardMaterial color="#B48A5A" roughness={0.82} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[innerR - 0.01, innerR - 0.01, tapeWidth + 0.03, 28]} />
        <meshStandardMaterial color="#1E293B" roughness={0.7} />
      </mesh>

      {/* Lidah lakban yang tergelar jika ada */}
      {unrollTail > 0.02 && (
        <group position={[-unrollTail * 0.5, -outerR + 0.04, 0]}>
          {/* Foil atas */}
          <mesh position={[0, 0.028, 0]} castShadow>
            <boxGeometry args={[unrollTail, 0.03, tapeWidth]} />
            <meshStandardMaterial map={foilTex} color="#F8FAFC" roughness={0.22} metalness={0.82} />
          </mesh>
          {/* Karet butil bawah */}
          <mesh position={[0, -0.01, 0]}>
            <boxGeometry args={[unrollTail, 0.045, tapeWidth - 0.02]} />
            <meshStandardMaterial map={butylTex} color="#18181B" roughness={0.55} />
          </mesh>
        </group>
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 1: Hook Isometrik Cutaway Atap Seng + Tambalan Semen Retak   */
/* + Ruang Tamu Bocor ke 2 Ember -> Meluap ("KOLAM RENANG INDOOR")   */
/* ------------------------------------------------------------------ */
export const S1HookDiorama3D: React.FC<{ frame: number }> = ({ frame }) => {
  const tileTex = getLivingRoomTileTexture();
  const cementTex = getCementTexture();

  // Air di ember naik terus selama Scene 1 lalu meluap saat f >= 140
  const fill1 = interpolate(frame, [0, 145, 179], [0.68, 1.02, 1.24], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fill2 = interpolate(frame, [0, 145, 179], [0.54, 0.92, 1.12], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const puddleRadius = interpolate(frame, [120, 179], [0.5, 2.35], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Tetesan air beruntun jatuh dari atap ke dua ember
  const droplets = [0, 1, 2, 3, 4, 5].map((idx) => {
    const cycle = ((frame + idx * 11) % 36) / 36;
    const x = idx % 2 === 0 ? -0.55 : 0.72;
    const z = idx % 2 === 0 ? 0.35 : -0.18;
    const y = interpolate(cycle, [0, 1], [3.65, 0.85]);
    return { x, y, z, key: idx };
  });

  return (
    <group position={[0, -0.3, 0]}>
      <StudioFloor y={-0.06} />

      {/* Lantai keramik ruang tamu */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[6.4, 0.14, 5.2]} />
        <meshStandardMaterial map={tileTex} color="#FFFFFF" roughness={0.52} />
      </mesh>

      {/* Genangan air meluas di lantai ruang tamu ("kolam renang") */}
      <mesh position={[0.1, 0.118, 0.25]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[puddleRadius, 32]} />
        <meshStandardMaterial color={V49_COLORS.waterBlue} transparent opacity={0.58} roughness={0.08} metalness={0.12} />
      </mesh>

      {/* Dinding belakang & dinding kiri cutaway ruang tamu */}
      <mesh position={[0, 2.1, -2.5]} castShadow receiveShadow>
        <boxGeometry args={[6.4, 4.0, 0.22]} />
        <meshStandardMaterial color={V49_COLORS.wallCream} roughness={0.85} />
      </mesh>
      <mesh position={[-3.1, 2.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.22, 4.0, 5.2]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.85} />
      </mesh>

      {/* Sofa mini di sudut kiri agar jelas ini ruang tamu */}
      <group position={[-2.1, 0.12, -1.25]}>
        <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 0.42, 0.95]} />
          <meshStandardMaterial color="#64748B" roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.62, -0.34]} castShadow>
          <boxGeometry args={[1.65, 0.56, 0.24]} />
          <meshStandardMaterial color="#475569" roughness={0.78} />
        </mesh>
      </group>

      {/* Plafon ruang tamu berlubang rembesan basah */}
      <mesh position={[0, 3.85, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.3, 0.12, 5.1]} />
        <meshStandardMaterial color={V49_COLORS.ceilingWhite} roughness={0.78} />
      </mesh>
      {/* Noda basah coklat/biru di plafon */}
      <mesh position={[0.08, 3.78, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.25, 24]} />
        <meshStandardMaterial color="#93C5FD" transparent opacity={0.55} roughness={0.4} />
      </mesh>

      {/* Rangka reng baja ringan + Atap seng spandek miring di atas */}
      <group position={[0, 4.45, 0]} rotation={[0, 0, -0.15]}>
        <CorrugatedRoofSheet3D width={6.8} depth={5.4} ribs={8} ribHeight={0.18} tint="#CBD5E1" />

        {/* Tambalan adukan semen tebal yang retak tepat di tengah */}
        <group position={[0.1, 0.22, 0.12]}>
          <mesh position={[-0.48, 0, 0]} rotation={[0, 0.06, 0]} castShadow>
            <boxGeometry args={[1.05, 0.22, 1.35]} />
            <meshStandardMaterial map={cementTex} color="#9CA3AF" roughness={0.92} />
          </mesh>
          <mesh position={[0.56, 0.02, 0.04]} rotation={[0, -0.07, -0.04]} castShadow>
            <boxGeometry args={[0.98, 0.20, 1.32]} />
            <meshStandardMaterial map={cementTex} color="#8B939E" roughness={0.92} />
          </mesh>
          {/* Garis retak merah menyala */}
          <mesh position={[0.04, 0.08, 0.02]}>
            <boxGeometry args={[0.12, 0.24, 1.38]} />
            <meshBasicMaterial color={V49_COLORS.danger} />
          </mesh>
        </group>
      </group>

      {/* 2 Ember plastik penampung tetesan di lantai ruang tamu */}
      <PlasticBucket3D position={[-0.55, 0.11, 0.35]} color="#2563EB" fillRatio={fill1} scale={1.15} />
      <PlasticBucket3D position={[0.72, 0.11, -0.18]} color="#EF4444" fillRatio={fill2} scale={1.05} />

      {/* Tetesan air jatuh beruntun */}
      {droplets.map((d) => (
        <mesh key={d.key} position={[d.x, d.y, d.z]}>
          <sphereGeometry args={[0.075, 10, 10]} />
          <meshStandardMaterial color={V49_COLORS.waterBlue} emissive="#0284C7" emissiveIntensity={0.35} roughness={0.1} />
        </mesh>
      ))}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 2: Low-Angle 3/4 Sambungan Atap Seng & Pipa Talang + Semen   */
/* Terangkat Lepas dari Permukaan Logam Licin                         */
/* ------------------------------------------------------------------ */
export const S2MemeSemenScene3D: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();
  const cementTex = getCementTexture();

  // Saat S2_SEMEN_POP_OFF (f 248), gundukan semen terangkat & terlepas dari seng licin!
  const popOff =
    frame >= V49_CUES.S2_SEMEN_POP_OFF
      ? spring({ frame: frame - V49_CUES.S2_SEMEN_POP_OFF, fps, config: { damping: 11, stiffness: 190 } })
      : 0;
  const liftY = popOff * 0.85;
  const tiltZ = popOff * 0.18;

  return (
    <group position={[0, 0.2, 0]}>
      <StudioFloor y={-1.4} />

      {/* Pelat seng spandek miring + pipa talang PVC abu di tepi kanan */}
      <group position={[0, 0.6, 0]} rotation={[0.08, 0, -0.14]}>
        <CorrugatedRoofSheet3D width={6.8} depth={4.4} ribs={8} ribHeight={0.2} tint="#D4DEE9" />

        {/* Pipa talang PVC abu menyambung di bawah tepi seng */}
        <mesh position={[2.8, -0.35, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.52, 0.52, 4.6, 24]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.32} metalness={0.18} />
        </mesh>

        {/* Gundukan adukan semen tebal di sambungan seng-pipa */}
        <group position={[1.45, 0.34 + liftY, 0]} rotation={[0, 0, tiltZ]}>
          <mesh position={[0, 0.08, 0]} castShadow>
            <boxGeometry args={[2.15, 0.42, 2.2]} />
            <meshStandardMaterial map={cementTex} color="#9CA3AF" roughness={0.92} />
          </mesh>
          <mesh position={[0.1, 0.26, 0]} castShadow>
            <boxGeometry args={[1.65, 0.24, 1.75]} />
            <meshStandardMaterial map={cementTex} color="#A1A8B3" roughness={0.92} />
          </mesh>
        </group>

        {/* Garis retak merah menyala muncul di celah antara logam licin dan semen lepas */}
        {popOff > 0.05 && (
          <group position={[1.45, 0.18, 0]}>
            <mesh>
              <boxGeometry args={[2.25, 0.09, 2.25]} />
              <meshBasicMaterial color={V49_COLORS.danger} transparent opacity={0.9 * popOff} />
            </mesh>
            {/* Panah merah pemisah ke atas */}
            <mesh position={[0, 0.28 + liftY * 0.4, 1.18]}>
              <cylinderGeometry args={[0.04, 0.04, 0.45, 8]} />
              <meshBasicMaterial color={V49_COLORS.danger} />
            </mesh>
            <mesh position={[0, 0.56 + liftY * 0.4, 1.18]}>
              <coneGeometry args={[0.12, 0.22, 10]} />
              <meshBasicMaterial color={V49_COLORS.danger} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 3: Macro Cross-Section Side Cutaway (Panas -> Hujan -> Retak)*/
/* ------------------------------------------------------------------ */
export const S3ThermalMacroScene3D: React.FC<{ frame: number }> = ({ frame }) => {
  const cementTex = getCementTexture();
  const zincTex = getCorrugatedZincTexture();

  // Fase 1: Panas siang (f 315..388) -> memuai keluar
  // Fase 2: Hujan dingin (f 388..575) -> menyusut balik, semen retak & air bocor
  const heatExpand = ease(frame, V49_CUES.S3_HEAT_START, V49_CUES.S3_RAIN_START, 0, 1);
  const coolShrink = ease(frame, V49_CUES.S3_RAIN_START, V49_CUES.S3_CRACK_SNAP, 0, 1);
  const metalScaleX = 1.0 + heatExpand * 0.14 - coolShrink * 0.16;

  const crackOpen = ease(frame, V49_CUES.S3_CRACK_SNAP - 15, V49_CUES.S3_CRACK_SNAP + 22, 0, 1);
  const isHeatPhase = frame < V49_CUES.S3_RAIN_START;
  const isRainPhase = frame >= V49_CUES.S3_RAIN_START;

  // Rintik hujan turun di Fase Hujan
  const rainDrops = Array.from({ length: 14 }).map((_, i) => {
    const cycle = ((frame * 1.4 + i * 7) % 28) / 28;
    const rx = -3.0 + (i % 7) * 1.0 + (i >= 7 ? 0.45 : 0);
    const ry = interpolate(cycle, [0, 1], [4.6, 0.7]);
    const rz = i >= 7 ? 0.7 : -0.4;
    return { x: rx, y: ry, z: rz, key: i };
  });

  // Aliran air menembus celah retakan ke bawah
  const leakStreams = [0, 1, 2, 3].map((i) => {
    const cycle = ((frame + i * 8) % 22) / 22;
    const ly = interpolate(cycle, [0, 1], [1.15, -1.2]);
    return { y: ly, key: i };
  });

  return (
    <group position={[0, 0.2, 0]}>
      <StudioFloor y={-1.45} />

      {/* Matahari hangat oranye di Fase Panas */}
      {isHeatPhase && (
        <group position={[2.2, 3.6, -1.8]}>
          <mesh>
            <sphereGeometry args={[0.72, 24, 24]} />
            <meshBasicMaterial color="#FB923C" />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.96, 24, 24]} />
            <meshBasicMaterial color="#FACC15" transparent opacity={0.32} />
          </mesh>
        </group>
      )}

      {/* Pelat logam potongan melintang yang memuai & menyusut */}
      <group position={[0, 0.9, 0]}>
        <mesh scale={[metalScaleX, 1, 1]} castShadow receiveShadow>
          <boxGeometry args={[6.2, 0.28, 2.2]} />
          <meshStandardMaterial
            map={zincTex}
            color={isHeatPhase ? '#FDBA74' : '#93C5FD'}
            roughness={0.28}
            metalness={0.72}
          />
        </mesh>

        {/* Panah merah memuai keluar saat Fase Panas */}
        {isHeatPhase && heatExpand > 0.12 && (
          <>
            <group position={[-3.3 - heatExpand * 0.3, 0, 1.15]}>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.06, 0.06, 0.65, 10]} />
                <meshBasicMaterial color={V49_COLORS.danger} />
              </mesh>
              <mesh position={[-0.42, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <coneGeometry args={[0.16, 0.3, 12]} />
                <meshBasicMaterial color={V49_COLORS.danger} />
              </mesh>
            </group>
            <group position={[3.3 + heatExpand * 0.3, 0, 1.15]}>
              <mesh rotation={[0, 0, -Math.PI / 2]}>
                <cylinderGeometry args={[0.06, 0.06, 0.65, 10]} />
                <meshBasicMaterial color={V49_COLORS.danger} />
              </mesh>
              <mesh position={[0.42, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
                <coneGeometry args={[0.16, 0.3, 12]} />
                <meshBasicMaterial color={V49_COLORS.danger} />
              </mesh>
            </group>
          </>
        )}

        {/* Lapisan semen kaku di atas pelat logam (terbelah retak) */}
        <group position={[0, 0.36, 0]}>
          <mesh position={[-1.08 - crackOpen * 0.24, 0, 0]} rotation={[0, 0, crackOpen * 0.05]} castShadow>
            <boxGeometry args={[2.1, 0.44, 2.0]} />
            <meshStandardMaterial map={cementTex} color="#9CA3AF" roughness={0.94} />
          </mesh>
          <mesh position={[1.08 + crackOpen * 0.24, 0, 0]} rotation={[0, 0, -crackOpen * 0.05]} castShadow>
            <boxGeometry args={[2.1, 0.44, 2.0]} />
            <meshStandardMaterial map={cementTex} color="#8F97A3" roughness={0.94} />
          </mesh>
          {/* Glow merah di celah retak */}
          {crackOpen > 0.05 && (
            <mesh position={[0, 0.02, 0]}>
              <boxGeometry args={[0.08 + crackOpen * 0.36, 0.46, 2.04]} />
              <meshBasicMaterial color={V49_COLORS.danger} transparent opacity={0.85} />
            </mesh>
          )}
        </group>
      </group>

      {/* Rintik hujan dingin */}
      {isRainPhase &&
        rainDrops.map((r) => (
          <mesh key={r.key} position={[r.x, r.y, r.z]}>
            <cylinderGeometry args={[0.025, 0.025, 0.48, 6]} />
            <meshBasicMaterial color="#38BDF8" transparent opacity={0.78} />
          </mesh>
        ))}

      {/* Aliran air bocor menembus celah retak ke bawah */}
      {crackOpen > 0.35 && (
        <group>
          {leakStreams.map((s) => (
            <mesh key={s.key} position={[0, s.y, 0.2]}>
              <sphereGeometry args={[0.1, 10, 10]} />
              <meshStandardMaterial color="#0EA5E9" emissive="#0284C7" emissiveIntensity={0.3} />
            </mesh>
          ))}
          <mesh position={[0, -1.41, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.4 + crackOpen * 1.15, 24]} />
            <meshStandardMaterial color={V49_COLORS.waterBlue} transparent opacity={0.65} />
          </mesh>
        </group>
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 4: Top-Down Angled Peel & Stick Lakban Aluminium Foil Butyl  */
/* ------------------------------------------------------------------ */
export const S4PeelStickScene3D: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();
  const cementTex = getCementTexture();
  const foilTex = getFoilDiamondTexture();
  const butylTex = getButylRubberTexture();

  // Sisa semen retak tersapu keluar di awal scene (f 575..596)
  const sweepOut = ease(frame, V49_SCENES.S4_PEEL_STICK.start, V49_CUES.S4_CLEAN_END, 0, 1);

  // Gulungan lakban menggelinding mulus dari kiri ke kanan menutup celah bocor (f 596..668)
  const unrollRaw = spring({
    frame: Math.max(0, frame - V49_CUES.S4_ROLL_START),
    fps,
    config: { damping: 16, stiffness: 115, mass: 0.9 },
  });
  const unrollT = Math.min(1, Math.max(0, unrollRaw));
  const rollX = interpolate(unrollT, [0, 1], [-2.55, 2.55]);
  const stripLen = Math.max(0.05, rollX - -2.55);
  const stripCenterX = -2.55 + stripLen * 0.5;
  const rollAngle = -unrollT * Math.PI * 2.4;

  return (
    <group position={[0, 0.1, 0]}>
      <StudioFloor y={-0.6} />

      {/* Dua lembaran atap seng spandek dengan celah sambungan di tengah */}
      <group position={[0, 0.2, 0]}>
        <CorrugatedRoofSheet3D width={6.8} depth={4.8} ribs={8} ribHeight={0.14} tint="#CBD5E1" />

        {/* Garis celah retak gelap di tengah sebelum ditutup lakban */}
        <mesh position={[0, 0.19, 0]}>
          <boxGeometry args={[4.8, 0.03, 0.14]} />
          <meshStandardMaterial color="#1E293B" roughness={0.9} />
        </mesh>

        {/* Sisa adukan semen lama yang tersapu keluar */}
        {sweepOut < 0.98 && (
          <group position={[0, 0.28, -sweepOut * 4.5]} scale={1 - sweepOut * 0.3}>
            <mesh position={[-0.7, 0, 0]} castShadow>
              <boxGeometry args={[0.9, 0.22, 0.9]} />
              <meshStandardMaterial map={cementTex} color="#9CA3AF" />
            </mesh>
            <mesh position={[0.75, 0, 0.15]} castShadow>
              <boxGeometry args={[0.8, 0.2, 0.85]} />
              <meshStandardMaterial map={cementTex} color="#9CA3AF" />
            </mesh>
          </group>
        )}

        {/* Strip Lakban Aluminium Foil Butyl yang menempel rapat menutup celah */}
        {unrollT > 0.02 && (
          <group position={[stripCenterX, 0.23, 0]}>
            {/* Lapisan karet butil hitam di bawah */}
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[stripLen, 0.04, 1.06]} />
              <meshStandardMaterial map={butylTex} color="#18181B" roughness={0.55} />
            </mesh>
            {/* Lapisan aluminium foil wajik berkilau di atas */}
            <mesh position={[0, 0.035, 0]} castShadow receiveShadow>
              <boxGeometry args={[stripLen, 0.035, 1.08]} />
              <meshStandardMaterial map={foilTex} color="#FFFFFF" roughness={0.2} metalness={0.85} />
            </mesh>
          </group>
        )}

        {/* Plastik pelindung biru terkelupas ke belakang di bawah roll */}
        {unrollT > 0.05 && unrollT < 0.98 && (
          <mesh position={[rollX - 0.65, 0.35, 0]} rotation={[0, 0, 0.45]}>
            <boxGeometry args={[1.1, 0.015, 1.02]} />
            <meshStandardMaterial color={V49_COLORS.linerBlue} transparent opacity={0.78} roughness={0.2} />
          </mesh>
        )}

        {/* Gulungan 3D lakban yang berputar & bergerak maju */}
        <group position={[rollX, 0.96, 0]} rotation={[0, 0, rollAngle]}>
          <ButylTapeRoll3D scale={1.0} />
        </group>
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 5: Side Elevation Macro 2 Lapisan (Foil 120°C + Butil Elastis)*/
/* + Tes Hujan Deras Anti Bocor                                       */
/* ------------------------------------------------------------------ */
export const S5TwoLayersMacroScene3D: React.FC<{ frame: number }> = ({ frame }) => {
  const foilTex = getFoilDiamondTexture();
  const butylTex = getButylRubberTexture();
  const zincTex = getCorrugatedZincTexture();

  const isHeatReflect = frame < V49_CUES.S5_ELASTIC_START;
  const isElasticFlex = frame >= V49_CUES.S5_ELASTIC_START;
  const isRainTest = frame >= V49_CUES.S5_RAIN_TEST_START;

  // Simulasi pelat logam memuai-menyusut halus saat fase elastis
  const flexPhase = isElasticFlex ? Math.sin((frame - V49_CUES.S5_ELASTIC_START) * 0.16) : 0;
  const stretchX = 1.0 + flexPhase * 0.11;

  // Sinar panas oranye memantul ke atas dari foil perak
  const rayPulse = (frame % 20) / 20;

  // Air hujan memantul bersih dari permukaan foil (TIDAK ADA yang jatuh ke bawah!)
  const rainDroplets = Array.from({ length: 16 }).map((_, i) => {
    const cyc = ((frame * 1.45 + i * 5) % 24) / 24;
    const x = -2.8 + (i % 8) * 0.8;
    // Turun sampai menyentuh foil (y=1.18), lalu memantul keluar ke kiri/kanan!
    const hitY = 1.24;
    const y = cyc < 0.65 ? interpolate(cyc, [0, 0.65], [4.3, hitY]) : interpolate(cyc, [0.65, 1], [hitY, hitY + 0.55]);
    const bounceX = cyc < 0.65 ? x : x + Math.sign(x || 1) * (cyc - 0.65) * 2.2;
    return { x: bounceX, y, z: (i % 2 === 0 ? 0.35 : -0.35), key: i };
  });

  return (
    <group position={[0, 0.0, 0]}>
      <StudioFloor y={-1.3} />

      {/* Pelat Atap Logam + Celah Sambungan + 2 Lapisan Lakban */}
      <group position={[0, 0.55, 0]} scale={[stretchX, 1, 1]}>
        {/* Dua pelat seng di kiri & kanan dengan celah sambungan */}
        <mesh position={[-1.75, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.1, 0.28, 2.3]} />
          <meshStandardMaterial map={zincTex} color="#CBD5E1" roughness={0.32} metalness={0.74} />
        </mesh>
        <mesh position={[1.75, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.1, 0.28, 2.3]} />
          <meshStandardMaterial map={zincTex} color="#CBD5E1" roughness={0.32} metalness={0.74} />
        </mesh>

        {/* Lapisan Bawah: LEM KARET BUTIL HITAM ELASTIS (tebal 1mm, ikut melar rapat!) */}
        <mesh position={[0, 0.28, 0]} castShadow>
          <boxGeometry args={[4.8, 0.28, 2.32]} />
          <meshStandardMaterial map={butylTex} color="#18181B" roughness={0.48} metalness={0.08} />
        </mesh>

        {/* Lapisan Atas: ALUMINIUM FOIL PERAK BERKILAU */}
        <mesh position={[0, 0.49, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.84, 0.14, 2.36]} />
          <meshStandardMaterial map={foilTex} color="#FFFFFF" roughness={0.18} metalness={0.88} />
        </mesh>
      </group>

      {/* Sinar panas oranye memantul balik dari Aluminium Foil */}
      {isHeatReflect &&
        [-1.4, 0, 1.4].map((rx, idx) => {
          const offset = (rayPulse + idx * 0.25) % 1;
          return (
            <group key={idx} position={[rx, 1.15, 0.3]}>
              {/* Sinar turun */}
              <mesh position={[-0.35, 1.4 - offset * 1.1, 0]} rotation={[0, 0, -0.35]}>
                <cylinderGeometry args={[0.045, 0.045, 0.9, 8]} />
                <meshBasicMaterial color={V49_COLORS.heatOrange} />
              </mesh>
              {/* Sinar memantul naik ke atas */}
              <mesh position={[0.35, 0.4 + offset * 1.3, 0]} rotation={[0, 0, 0.35]}>
                <cylinderGeometry args={[0.045, 0.045, 0.9, 8]} />
                <meshBasicMaterial color={V49_COLORS.heatGold} />
              </mesh>
              <mesh position={[0.56, 0.9 + offset * 1.3, 0]} rotation={[0, 0, -0.35]}>
                <coneGeometry args={[0.13, 0.26, 10]} />
                <meshBasicMaterial color={V49_COLORS.heatGold} />
              </mesh>
            </group>
          );
        })}

      {/* Tes hujan deras memantul di atas foil — ruang bawah tetap 100% kering! */}
      {isRainTest &&
        rainDroplets.map((d) => (
          <mesh key={d.key} position={[d.x, d.y, d.z]}>
            <sphereGeometry args={[0.075, 8, 8]} />
            <meshBasicMaterial color="#38BDF8" transparent opacity={0.85} />
          </mesh>
        ))}

      {/* Lantai bawah kering & bersih dengan ring hijau aman */}
      <mesh position={[0, -1.25, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.25, 1.45, 32]} />
        <meshBasicMaterial color={V49_COLORS.ok} transparent opacity={isRainTest ? 0.75 : 0.28} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 6: Dynamic Orbit Turntable + Bright Safe Roof Background     */
/* (TANPA LAYAR GELAP!)                                               */
/* ------------------------------------------------------------------ */
export const S6AffiliateOrbitScene3D: React.FC<{ frame: number }> = ({ frame }) => {
  const foilTex = getFoilDiamondTexture();

  const spinY = (frame - V49_SCENES.S6_AFFILIATE_ORBIT.start) * 0.028;

  return (
    <group position={[0, -0.1, 0]}>
      <StudioFloor y={-0.05} />

      {/* Miniatur atap aman kering terpasang lakban rapi di latar belakang */}
      <group position={[0, 0.35, -3.4]} rotation={[0.12, 0, 0]} scale={0.78}>
        <CorrugatedRoofSheet3D width={6.4} depth={3.2} ribs={7} ribHeight={0.16} tint="#CBD5E1" />
        <mesh position={[0, 0.22, 0]}>
          <boxGeometry args={[4.6, 0.05, 0.96]} />
          <meshStandardMaterial map={foilTex} color="#FFFFFF" roughness={0.2} metalness={0.85} />
        </mesh>
      </group>

      {/* Podium turntable terang bersih di tengah */}
      <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.85, 2.05, 0.28, 36]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.35} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0.29, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.62, 1.78, 36]} />
        <meshBasicMaterial color="#F59E0B" side={THREE.DoubleSide} />
      </mesh>

      {/* Hero Product: Gulungan Lakban Aluminium Foil Butyl berputar elegan */}
      <group position={[0, 1.32, 0]} rotation={[0.25, spinY, 0.1]}>
        <ButylTapeRoll3D scale={1.32} unrollTail={1.45} />
      </group>
    </group>
  );
};
