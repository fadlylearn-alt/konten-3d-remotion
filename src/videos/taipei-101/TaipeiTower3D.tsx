import React, { useMemo } from 'react';
import { FakeAoShadow } from '../../components/v4';
import { getStressHeatmapColor, Vec3 } from '../../utils/v4Realism';
import { getTaipeiGlassMaps, V76_COLORS } from './textures';

export interface TaipeiTower3DProps {
  visible: boolean;
  position?: Vec3;
  scale?: number;
  /** Pergeseran lateral puncak menara (positif = condong ke kanan karena angin). */
  topSwayX?: number;
  /** Intensitas stress heatmap 0..1 (abu -> kuning -> oranye -> merah). */
  stress01?: number;
  /** Tampilkan aksen kerangka hijau aman (mode split perbandingan / setelah teredam). */
  safeTint?: number;
  /** Tampilkan bola emas mini di dalam puncak menara (cutaway eksterior). */
  showMiniDamper?: boolean;
  /** Pergeseran bola mini relatif terhadap menara (negatif = melawan angin!). */
  miniDamperOffsetX?: number;
}

/**
 * Siluet Ikonik **Taipei 101 (508 M)** dengan 8 tingkat bambu bertumpuk yang melebar ke atas,
 * podium bawah, ornamen *ruyi* lingkaran, kaca biru-hijau PBR (memantul `envMap`),
 * spire puncak, serta lenturan kurva fleksibel & stress heatmap progresif.
 */
export const TaipeiTower3D: React.FC<TaipeiTower3DProps> = ({
  visible,
  position = [0, 0.2, 0],
  scale = 1,
  topSwayX = 0,
  stress01 = 0,
  safeTint = 0,
  showMiniDamper = false,
  miniDamperOffsetX = 0,
}) => {
  const glassMaps = useMemo(() => getTaipeiGlassMaps(), []);

  if (!visible) return null;

  const tierCount = 8;
  const baseHeight = 8.4;
  const tierHeight = 3.65;

  const stressColor =
    safeTint > 0.35 ? V76_COLORS.safeGreen : stress01 > 0.04 ? getStressHeatmapColor(stress01) : '#5E7880';
  const emissiveStrength = safeTint > 0.35 ? safeTint * 0.42 : stress01 * 0.65;

  // Hitung offset lenturan tiap tingkat (kurva kantilever kuadratik realistis)
  const getBendX = (normH: number) => topSwayX * normH * normH;
  const getTiltZ = (normH: number) => -Math.atan((2 * topSwayX * normH) / 42);

  return (
    <group position={position} scale={scale}>
      <FakeAoShadow position={[0, 0.02, 0]} width={13.5} depth={13.5} opacity={0.62} />

      {/* Podium Bawah Miring Ikonik Taipei 101 */}
      <group position={[getBendX(0.05), baseHeight / 2, 0]}>
        <mesh rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[4.4, 5.4, baseHeight, 4]} />
          <meshStandardMaterial
            map={glassMaps.map}
            bumpMap={glassMaps.bumpMap}
            bumpScale={0.05}
            roughnessMap={glassMaps.roughnessMap}
            roughness={0.28}
            metalness={0.55}
          />
        </mesh>
        {/* 4 Rusuk Sudut Mega-Kolom Baja Podium */}
        {[
          [-3.4, 3.4],
          [3.4, 3.4],
          [-3.4, -3.4],
          [3.4, -3.4],
        ].map(([cx, cz], i) => (
          <mesh key={`pc-${i}`} position={[cx, 0, cz]} castShadow>
            <boxGeometry args={[0.72, baseHeight + 0.1, 0.72]} />
            <meshStandardMaterial
              color={stressColor}
              emissive={stressColor}
              emissiveIntensity={emissiveStrength * 0.65}
              roughness={0.42}
              metalness={0.62}
            />
          </mesh>
        ))}
        {/* Sabuk atas podium */}
        <mesh position={[0, baseHeight / 2, 0]}>
          <boxGeometry args={[6.9, 0.45, 6.9]} />
          <meshStandardMaterial color="#3B535C" roughness={0.45} metalness={0.6} />
        </mesh>
      </group>

      {/* 8 Tingkat Bambu Bertumpuk (Inverted Trapezoid Modules) */}
      {Array.from({ length: tierCount }, (_, idx) => {
        const yBottom = baseHeight + idx * tierHeight;
        const yCenter = yBottom + tierHeight / 2;
        const normH = (idx + 1) / tierCount;
        const bx = getBendX(0.16 + normH * 0.84);
        const tz = getTiltZ(0.16 + normH * 0.84);
        const isDamperTier = idx === 6 || idx === 7; // lantai 87–92 berada di modul 7–8!
        const wBot = 4.05 - idx * 0.04;
        const wTop = 4.78 - idx * 0.04;

        return (
          <group key={`tier-${idx}`} position={[bx, yCenter, 0]} rotation={[0, 0, tz]}>
            {/* Badan kaca tiap tingkat (melebar ke atas seperti ruas bambu) */}
            <mesh rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[wTop * 0.76, wBot * 0.76, tierHeight - 0.18, 4]} />
              <meshStandardMaterial
                map={glassMaps.map}
                bumpMap={glassMaps.bumpMap}
                bumpScale={0.04}
                roughnessMap={glassMaps.roughnessMap}
                roughness={0.22}
                metalness={0.64}
                transparent={showMiniDamper && isDamperTier}
                opacity={showMiniDamper && isDamperTier ? 0.36 : 1}
              />
            </mesh>

            {/* Rangka Mega-Kolom Baja Sudut (memerah saat stress heatmap meningkat!) */}
            {[
              [-1, 1],
              [1, 1],
              [-1, -1],
              [1, -1],
            ].map(([sx, sz], ci) => (
              <mesh
                key={`col-${idx}-${ci}`}
                position={[sx * (wBot * 0.49), 0, sz * (wBot * 0.49)]}
                rotation={[0, 0, -sx * 0.08]}
                castShadow
              >
                <boxGeometry args={[0.38, tierHeight + 0.08, 0.38]} />
                <meshStandardMaterial
                  color={stressColor}
                  emissive={stressColor}
                  emissiveIntensity={emissiveStrength}
                  roughness={0.38}
                  metalness={0.68}
                />
              </mesh>
            ))}

            {/* Ornamen sabuk bahu khas Taipei 101 */}
            <mesh position={[0, tierHeight / 2 - 0.14, 0]} receiveShadow>
              <boxGeometry args={[wTop * 1.07, 0.28, wTop * 1.07]} />
              <meshStandardMaterial color="#314B54" roughness={0.44} metalness={0.6} />
            </mesh>

            {/* Emblem koin/awan ruyi depan pada beberapa tingkat atas */}
            {idx % 2 === 1 && !showMiniDamper && (
              <mesh position={[0, 0.45, wTop * 0.52]}>
                <torusGeometry args={[0.52, 0.1, 8, 16]} />
                <meshStandardMaterial color="#7FA2A8" roughness={0.38} metalness={0.72} />
              </mesh>
            )}

            {/* Bola Emas Mini X-Ray di lantai 87–92 */}
            {showMiniDamper && idx === 6 && (
              <group position={[miniDamperOffsetX, 1.3, 0]}>
                {/* Kabel mini */}
                <mesh position={[-miniDamperOffsetX * 0.45, 1.45, 0]}>
                  <cylinderGeometry args={[0.06, 0.06, 2.8, 6]} />
                  <meshStandardMaterial color="#CBD5E1" metalness={0.8} roughness={0.3} />
                </mesh>
                <mesh castShadow>
                  <sphereGeometry args={[1.05, 16, 12]} />
                  <meshStandardMaterial
                    color={V76_COLORS.damperGoldBright}
                    emissive="#B45309"
                    emissiveIntensity={0.28}
                    roughness={0.2}
                    metalness={0.88}
                  />
                </mesh>
              </group>
            )}
          </group>
        );
      })}

      {/* Mahkota Puncak & Menara Spire 508 M */}
      {(() => {
        const crownY = baseHeight + tierCount * tierHeight;
        const bx = getBendX(1.0);
        const tz = getTiltZ(1.0);
        return (
          <group position={[bx, crownY, 0]} rotation={[0, 0, tz]}>
            <mesh position={[0, 1.35, 0]} castShadow>
              <boxGeometry args={[3.4, 2.7, 3.4]} />
              <meshStandardMaterial color="#2D4A52" roughness={0.36} metalness={0.62} />
            </mesh>
            <mesh position={[0, 3.3, 0]} castShadow>
              <boxGeometry args={[2.1, 1.6, 2.1]} />
              <meshStandardMaterial color="#3A5B64" roughness={0.35} metalness={0.66} />
            </mesh>
            <mesh position={[0, 7.6, 0]} castShadow>
              <cylinderGeometry args={[0.14, 0.58, 7.8, 8]} />
              <meshStandardMaterial color="#94A3B8" roughness={0.28} metalness={0.82} />
            </mesh>
            {/* Lampu suar puncak menara */}
            <mesh position={[0, 11.6, 0]}>
              <sphereGeometry args={[0.24, 8, 8]} />
              <meshStandardMaterial color="#EF4444" emissive="#EF4444" emissiveIntensity={1.2} />
            </mesh>
          </group>
        );
      })()}
    </group>
  );
};
