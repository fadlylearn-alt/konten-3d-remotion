import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getAtriumSkyTexture,
  getBlueprintGridTexture,
  getLobbyMarbleTexture,
  getTravertineTexture,
  V68_COLORS,
} from './textures';

/**
 * Lingkungan Interior Atrium Hotel Hyatt Regency (Standar V3 World-First Stylized 3D).
 * Multi-story warm travertine balconies, marble lobby floor, glass skylight roof with sky dome above.
 * Ringan & ramah CPU runner (--gl=swangle), TANPA karakter kartun manusia, TANPA Reflector/Bloom/SSAO.
 */
export const HyattAtriumEnvironment3D: React.FC<{
  blueprintMix: number;
  dangerDim: number;
}> = ({ blueprintMix, dangerDim }) => {
  const skyTex = useMemo(() => getAtriumSkyTexture(), []);
  const marbleTex = useMemo(() => getLobbyMarbleTexture(), []);
  const travertineTex = useMemo(() => getTravertineTexture(), []);
  const blueprintTex = useMemo(() => getBlueprintGridTexture(), []);

  // Tinggi lantai balkon atrium
  const balconyFloors = [4.5, 9.0, 13.5];
  // Posisi kolom arsitektural tepi kiri & kanan
  const pillarZ = [-15.5, -10.0, -4.5, 1.0, 6.5];
  // Pot tanaman palem low-poly dekoratif di sudut lobi (skala arsitektural)
  const planters: [number, number][] = [
    [-10.2, -13.8],
    [10.2, -13.8],
    [-10.6, -5.8],
    [10.6, -5.8],
    [-10.6, 2.2],
    [10.6, 2.2],
  ];

  // Transisi lembut warna dinding ke suasana tenang saat blueprint closing
  const wallTint = useMemo(() => new THREE.Color('#FFFFFF'), []);
  wallTint.set('#FFFFFF').lerp(new THREE.Color('#D5E6F5'), blueprintMix * 0.45);
  wallTint.lerp(new THREE.Color('#E3D3CF'), dangerDim * 0.18);

  return (
    <group>
      {/* SkyDome terang di atas skylight kaca (tampak dari bawah ke atas) */}
      <mesh position={[0, 10, -2]}>
        <sphereGeometry args={[95, 24, 16]} />
        <meshBasicMaterial map={skyTex} side={THREE.BackSide} />
      </mesh>

      {/* Lantai Marmer Lobi Bersih (y = 0, memanjang sampai belakang kamera) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]} receiveShadow>
        <planeGeometry args={[34, 46]} />
        <meshStandardMaterial
          map={marbleTex}
          color={wallTint}
          roughness={0.34}
          metalness={0.08}
        />
      </mesh>

      {/* Bingkai Inlay Perunggu Lantai Lobi (y = 0.035, bebas Z-fighting!) */}
      <group position={[0, 0.035, -3]}>
        <mesh position={[0, 0, -10.6]}>
          <boxGeometry args={[21.4, 0.02, 0.24]} />
          <meshStandardMaterial color={V68_COLORS.bronzeTrim} roughness={0.38} metalness={0.62} />
        </mesh>
        <mesh position={[0, 0, 7.6]}>
          <boxGeometry args={[21.4, 0.02, 0.24]} />
          <meshStandardMaterial color={V68_COLORS.bronzeTrim} roughness={0.38} metalness={0.62} />
        </mesh>
        <mesh position={[-10.6, 0, -1.5]}>
          <boxGeometry args={[0.24, 0.02, 18.4]} />
          <meshStandardMaterial color={V68_COLORS.bronzeTrim} roughness={0.38} metalness={0.62} />
        </mesh>
        <mesh position={[10.6, 0, -1.5]}>
          <boxGeometry args={[0.24, 0.02, 18.4]} />
          <meshStandardMaterial color={V68_COLORS.bronzeTrim} roughness={0.38} metalness={0.62} />
        </mesh>
      </group>

      {/* Dinding Belakang Atrium (Travertine Hangat) */}
      <mesh position={[0, 9.6, -18.0]} receiveShadow>
        <boxGeometry args={[28.8, 19.6, 0.5]} />
        <meshStandardMaterial map={travertineTex} color={wallTint} roughness={0.76} />
      </mesh>

      {/* Dinding Samping Kiri & Kanan Atrium */}
      <mesh position={[-14.2, 9.6, -3.5]} receiveShadow>
        <boxGeometry args={[0.5, 19.6, 30.0]} />
        <meshStandardMaterial map={travertineTex} color={wallTint} roughness={0.76} />
      </mesh>
      <mesh position={[14.2, 9.6, -3.5]} receiveShadow>
        <boxGeometry args={[0.5, 19.6, 30.0]} />
        <meshStandardMaterial map={travertineTex} color={wallTint} roughness={0.76} />
      </mesh>

      {/* Aksen Jendela Arsitektural Gelap Hangat di Dinding Belakang (Depth) */}
      {balconyFloors.map((fy) =>
        [-8.5, -4.25, 0, 4.25, 8.5].map((wx) => (
          <group key={`win-${fy}-${wx}`} position={[wx, fy + 2.1, -17.7]}>
            <mesh>
              <boxGeometry args={[2.5, 2.3, 0.08]} />
              <meshStandardMaterial color="#3A4A5A" roughness={0.28} metalness={0.42} />
            </mesh>
            {/* Kusen perunggu */}
            <mesh position={[0, 0, 0.05]}>
              <boxGeometry args={[2.58, 0.1, 0.05]} />
              <meshStandardMaterial color={V68_COLORS.bronzeDark} roughness={0.45} metalness={0.55} />
            </mesh>
            <mesh position={[0, 0, 0.05]}>
              <boxGeometry args={[0.09, 2.32, 0.05]} />
              <meshStandardMaterial color={V68_COLORS.bronzeDark} roughness={0.45} metalness={0.55} />
            </mesh>
          </group>
        ))
      )}

      {/* Balkon Interior Bertingkat (Lantai 2, 3, 4) — Belakang, Kiri, Kanan */}
      {balconyFloors.map((fy) => (
        <group key={`balc-${fy}`} position={[0, fy, 0]}>
          {/* Balkon Dinding Belakang */}
          <mesh position={[0, 0, -16.6]} receiveShadow castShadow>
            <boxGeometry args={[28.2, 0.42, 2.6]} />
            <meshStandardMaterial color={V68_COLORS.travertineDark} roughness={0.68} />
          </mesh>
          {/* Trim perunggu tepi balkon belakang */}
          <mesh position={[0, -0.02, -15.26]}>
            <boxGeometry args={[28.2, 0.48, 0.12]} />
            <meshStandardMaterial color={V68_COLORS.bronzeTrim} roughness={0.38} metalness={0.52} />
          </mesh>
          {/* Balustrade kaca + pegangan perunggu belakang */}
          <mesh position={[0, 0.72, -15.32]}>
            <boxGeometry args={[28.0, 0.96, 0.06]} />
            <meshStandardMaterial
              color={V68_COLORS.glassRail}
              transparent
              opacity={0.36}
              roughness={0.18}
              metalness={0.25}
            />
          </mesh>
          <mesh position={[0, 1.24, -15.32]}>
            <boxGeometry args={[28.0, 0.09, 0.14]} />
            <meshStandardMaterial color={V68_COLORS.bronzeDark} roughness={0.42} metalness={0.62} />
          </mesh>

          {/* Balkon Samping Kiri & Kanan */}
          {([-1, 1] as const).map((side) => (
            <group key={`side-${side}`}>
              <mesh position={[side * 12.85, 0, -3.5]} receiveShadow castShadow>
                <boxGeometry args={[2.5, 0.42, 29.0]} />
                <meshStandardMaterial color={V68_COLORS.travertineDark} roughness={0.68} />
              </mesh>
              <mesh position={[side * 11.56, -0.02, -3.5]}>
                <boxGeometry args={[0.12, 0.48, 29.0]} />
                <meshStandardMaterial color={V68_COLORS.bronzeTrim} roughness={0.38} metalness={0.52} />
              </mesh>
              <mesh position={[side * 11.62, 0.72, -3.5]}>
                <boxGeometry args={[0.06, 0.96, 28.8]} />
                <meshStandardMaterial
                  color={V68_COLORS.glassRail}
                  transparent
                  opacity={0.36}
                  roughness={0.18}
                  metalness={0.25}
                />
              </mesh>
              <mesh position={[side * 11.62, 1.24, -3.5]}>
                <boxGeometry args={[0.14, 0.09, 28.8]} />
                <meshStandardMaterial color={V68_COLORS.bronzeDark} roughness={0.42} metalness={0.62} />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* Kolom Struktural Megah Mengapit Atrium */}
      {pillarZ.map((pz) =>
        ([-1, 1] as const).map((side) => (
          <group key={`col-${side}-${pz}`} position={[side * 11.55, 0, pz]}>
            <mesh position={[0, 9.2, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.82, 18.4, 0.82]} />
              <meshStandardMaterial color={V68_COLORS.travertineMain} roughness={0.68} />
            </mesh>
            {/* Ring aksen dasar kolom */}
            <mesh position={[0, 0.45, 0]}>
              <boxGeometry args={[0.98, 0.9, 0.98]} />
              <meshStandardMaterial color={V68_COLORS.bronzeDark} roughness={0.44} metalness={0.45} />
            </mesh>
          </group>
        ))
      )}

      {/* Rangka Atap Kaca Skylight & Balok Penahan Batang Gantung (y = 18.0 – 20.8) */}
      <group position={[0, 18.0, 0]}>
        {/* Balok Utama Penahan Batang Gantung Langsung di Atas Jembatan Langit */}
        {[-1.75, 1.75].map((bz) => (
          <mesh key={`hanger-beam-${bz}`} position={[0, 0.25, bz]} castShadow>
            <boxGeometry args={[28.4, 0.52, 0.48]} />
            <meshStandardMaterial color="#334155" roughness={0.42} metalness={0.65} />
          </mesh>
        ))}

        {/* Kuda-Kuda Baja Skylight Melintang */}
        {[-14.5, -9.0, -3.5, 2.0, 7.5].map((tz) => (
          <group key={`truss-${tz}`} position={[0, 0.55, tz]}>
            <mesh position={[0, -0.05, 0]}>
              <boxGeometry args={[28.4, 0.28, 0.28]} />
              <meshStandardMaterial color={V68_COLORS.skylightFrame} roughness={0.45} metalness={0.6} />
            </mesh>
            <mesh position={[-7.1, 1.25, 0]} rotation={[0, 0, 0.175]}>
              <boxGeometry args={[14.6, 0.24, 0.24]} />
              <meshStandardMaterial color={V68_COLORS.skylightFrame} roughness={0.45} metalness={0.6} />
            </mesh>
            <mesh position={[7.1, 1.25, 0]} rotation={[0, 0, -0.175]}>
              <boxGeometry args={[14.6, 0.24, 0.24]} />
              <meshStandardMaterial color={V68_COLORS.skylightFrame} roughness={0.45} metalness={0.6} />
            </mesh>
          </group>
        ))}

        {/* Kisi Memanjang Skylight */}
        {[-10, -5, 0, 5, 10].map((lx) => (
          <mesh key={`purlin-${lx}`} position={[lx, 2.8 - Math.abs(lx) * 0.175, -3.5]}>
            <boxGeometry args={[0.16, 0.16, 28.0]} />
            <meshStandardMaterial color={V68_COLORS.skylightFrame} roughness={0.45} metalness={0.6} />
          </mesh>
        ))}

        {/* Panel Kaca Skylight Transparan Lembut (Langit Biru Tampak dari Dalam!) */}
        <mesh position={[-7.1, 1.78, -3.5]} rotation={[Math.PI / 2, -0.175, 0]}>
          <planeGeometry args={[14.7, 29.0]} />
          <meshStandardMaterial
            color={V68_COLORS.skylightGlass}
            transparent
            opacity={0.22}
            roughness={0.12}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position={[7.1, 1.78, -3.5]} rotation={[Math.PI / 2, 0.175, 0]}>
          <planeGeometry args={[14.7, 29.0]} />
          <meshStandardMaterial
            color={V68_COLORS.skylightGlass}
            transparent
            opacity={0.22}
            roughness={0.12}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Tanaman Palem Pot Low-Poly di Sudut Lobi (Murni Elemen Arsitektural) */}
      {planters.map(([px, pz], idx) => (
        <group key={`planter-${idx}`} position={[px, 0, pz]}>
          <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.72, 0.58, 1.1, 8]} />
            <meshStandardMaterial color={V68_COLORS.planterStone} roughness={0.78} />
          </mesh>
          <mesh position={[0, 1.05, 0]}>
            <cylinderGeometry args={[0.66, 0.66, 0.12, 8]} />
            <meshStandardMaterial color="#4A382B" roughness={0.95} />
          </mesh>
          <mesh position={[0, 1.9, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.14, 1.7, 6]} />
            <meshStandardMaterial color="#6D5037" roughness={0.9} />
          </mesh>
          {[0, 1, 2, 3, 4].map((fi) => {
            const ang = (fi / 5) * Math.PI * 2 + idx * 0.4;
            return (
              <mesh
                key={fi}
                position={[Math.cos(ang) * 0.48, 2.75, Math.sin(ang) * 0.48]}
                rotation={[0.45, -ang, Math.PI / 2 - 0.55]}
                castShadow
              >
                <coneGeometry args={[0.32, 1.35, 5]} />
                <meshStandardMaterial color={V68_COLORS.leafGreen} roughness={0.82} />
              </mesh>
            );
          })}
        </group>
      ))}

      {/* Panel Blueprint Arsitektural Halus di Belakang Jembatan Saat Closing (Scene 5) */}
      {blueprintMix > 0.01 && (
        <group position={[0, 8.8, -6.2]}>
          <mesh>
            <planeGeometry args={[18.5, 13.5]} />
            <meshStandardMaterial
              map={blueprintTex}
              transparent
              opacity={blueprintMix * 0.90}
              roughness={0.5}
              metalness={0.1}
            />
          </mesh>
          {/* Bingkai putih elegan blueprint */}
          <mesh position={[0, 6.78, 0.04]}>
            <boxGeometry args={[18.7, 0.16, 0.08]} />
            <meshStandardMaterial
              color="#7DD3FC"
              emissive="#38BDF8"
              emissiveIntensity={0.45}
              transparent
              opacity={blueprintMix}
            />
          </mesh>
          <mesh position={[0, -6.78, 0.04]}>
            <boxGeometry args={[18.7, 0.16, 0.08]} />
            <meshStandardMaterial
              color="#7DD3FC"
              emissive="#38BDF8"
              emissiveIntensity={0.45}
              transparent
              opacity={blueprintMix}
            />
          </mesh>
        </group>
      )}
    </group>
  );
};
