import React from 'react';
import { ColumnCutaway3D } from './BegelAndBender3D';
import { getConcreteTexture, getGravelTexture, getSkyTexture, getSoilTexture, V46_COLORS } from './textures';

interface Compare46Props {
  frame: number;
  /** 0..1 animasi kolom begel 90° terbuka & buckling (panel atas) */
  topProgress: number;
  /** 0..1 animasi kolom begel 135° tetap terkunci kokoh (panel bawah) */
  botProgress: number;
}

/**
 * Scene 2 — Split-Screen Atas/Bawah:
 * Atas  : TEKUKAN 90° (kait terbuka saat gempa -> besi utama melengkung keluar / buckling)
 * Bawah : TEKUKAN 135° (kait tertanam masuk ke inti beton -> struktur kolom tetap tegak kokoh)
 */
export const Compare46: React.FC<Compare46Props> = ({ frame, topProgress, botProgress }) => {
  const skyTex = getSkyTexture();
  const soilTex = getSoilTexture();
  const gravelTex = getGravelTexture();
  const concreteTex = getConcreteTexture();

  const quakeShakeTop = Math.sin(frame * 0.9) * 0.085 * Math.min(1, topProgress * 1.6);
  const quakeShakeBot = Math.sin(frame * 0.9) * 0.045 * Math.min(1, botProgress * 1.5);

  return (
    <group>
      {/* Latar studio */}
      <mesh position={[0, 0, -16]}>
        <planeGeometry args={[48, 56]} />
        <meshBasicMaterial map={skyTex} />
      </mesh>

      {/* ======================== PANEL ATAS: TEKUKAN 90° ======================== */}
      <group position={[quakeShakeTop, 1.85, -0.4]} rotation={[0.25, -0.42, 0]}>
        {/* Cutaway tanah & pondasi bawah */}
        <mesh position={[0, -0.82, 0]} receiveShadow>
          <boxGeometry args={[4.4, 0.85, 3.2]} />
          <meshStandardMaterial map={soilTex} roughness={0.95} />
        </mesh>
        <mesh position={[0, -0.26, 0]} receiveShadow>
          <boxGeometry args={[4.4, 0.3, 3.2]} />
          <meshStandardMaterial map={gravelTex} roughness={0.92} />
        </mesh>
        <mesh position={[0, -0.02, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.4, 0.24, 3.2]} />
          <meshStandardMaterial map={concreteTex} roughness={0.86} />
        </mesh>

        {/* Kolom begel 90° yang terbuka & besi utama menekuk keluar */}
        <group position={[0, 0.1, 0]}>
          <ColumnCutaway3D
            height={2.75}
            hookType="90"
            stirrupCount={5}
            openProgress={topProgress}
            buckleAmount={topProgress}
            concreteOpacity={0.34}
            crackLevel={Math.min(1, topProgress * 1.5)}
            spallLevel={Math.max(0, (topProgress - 0.18) / 0.82)}
            highlightHooks
          />

          {/* Panah merah gaya tekuk besi utama keluar (buckling) */}
          {topProgress > 0.25 &&
            [-1, 1].map((side, i) => (
              <group
                key={`buckle-arrow-${i}`}
                position={[side * (0.95 + topProgress * 0.25), 1.38, 0.45]}
                rotation={[0, 0, side > 0 ? -Math.PI / 2 : Math.PI / 2]}
              >
                <mesh>
                  <cylinderGeometry args={[0.045, 0.045, 0.36, 10]} />
                  <meshBasicMaterial color={V46_COLORS.danger} />
                </mesh>
                <mesh position={[0, 0.24, 0]}>
                  <coneGeometry args={[0.11, 0.22, 10]} />
                  <meshBasicMaterial color={V46_COLORS.danger} />
                </mesh>
              </group>
            ))}
        </group>
      </group>

      {/* ======================== PANEL BAWAH: TEKUKAN 135° ======================== */}
      <group position={[quakeShakeBot, -2.95, -0.4]} rotation={[0.25, -0.42, 0]}>
        {/* Cutaway tanah & pondasi bawah */}
        <mesh position={[0, -0.82, 0]} receiveShadow>
          <boxGeometry args={[4.4, 0.85, 3.2]} />
          <meshStandardMaterial map={soilTex} roughness={0.95} />
        </mesh>
        <mesh position={[0, -0.26, 0]} receiveShadow>
          <boxGeometry args={[4.4, 0.3, 3.2]} />
          <meshStandardMaterial map={gravelTex} roughness={0.92} />
        </mesh>
        <mesh position={[0, -0.02, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.4, 0.24, 3.2]} />
          <meshStandardMaterial map={concreteTex} roughness={0.86} />
        </mesh>

        {/* Kolom begel 135° yang tetap terikat rapat dan tegak kokoh */}
        <group position={[0, 0.1, 0]}>
          <ColumnCutaway3D
            height={2.75}
            hookType="135"
            stirrupCount={5}
            openProgress={0}
            buckleAmount={0}
            concreteOpacity={0.34}
            crackLevel={botProgress * 0.22}
            spallLevel={0}
            confinementGlow={botProgress}
            highlightHooks
            showAngleArcOnTop={botProgress > 0.2}
          />
        </group>
      </group>
    </group>
  );
};
