import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Easing, interpolate, spring, useVideoConfig } from 'remotion';
import {
  getConcreteTexture,
  getGraniteTileTexture,
  getPlasterTexture,
  getStudioFloorTexture,
  getWoodTreadTexture,
  V48_COLORS,
} from './textures';
import { V48_CUES, V48_SCENES } from './timeline';

const easeCubic = (f: number, a: number, b: number, outA = 0, outB = 1) =>
  interpolate(f, [a, b], [outA, outB], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

/* ------------------------------------------------------------------ */
/* Shared Components: Studio Floor, Sneaker 3D, Dimension Bars, Arcs  */
/* ------------------------------------------------------------------ */

export const StudioFloor: React.FC<{ y?: number; size?: number }> = ({ y = -0.02, size = 46 }) => {
  const floorTex = getStudioFloorTexture();
  return (
    <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[size, size]} />
      <meshStandardMaterial map={floorTex} color="#FFFFFF" roughness={0.86} metalness={0.02} />
    </mesh>
  );
};

/**
 * Siluet Sepatu / Sneaker 3D Minimalis (BUKAN karakter manusia).
 * Panjang total ~1.44 unit (~29 cm di skala 1 unit = 20 cm), menghadap ke +X (jari kaki di +X, tumit di -X).
 * Origin [0,0,0] berada di tengah telapak bawah.
 */
export const Sneaker3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  heelWarningPulse?: number; // 0..1
  safeGlow?: number; // 0..1
}> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, heelWarningPulse = 0, safeGlow = 0 }) => {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Sol putih karet bawah */}
      <mesh position={[0, 0.075, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.44, 0.15, 0.56]} />
        <meshStandardMaterial color={V48_COLORS.sneakerSole} roughness={0.55} metalness={0.05} />
      </mesh>
      {/* Bumper ujung jari depan melengkung */}
      <mesh position={[0.68, 0.11, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.26, 0.26, 0.14, 16]} />
        <meshStandardMaterial color={V48_COLORS.sneakerSole} roughness={0.5} />
      </mesh>

      {/* Badan utama sepatu (biru modern kontras tinggi) */}
      <mesh position={[-0.08, 0.28, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.18, 0.30, 0.50]} />
        <meshStandardMaterial color={V48_COLORS.sneakerUpper} roughness={0.45} metalness={0.06} />
      </mesh>
      {/* Moncong depan (toe box) meruncing halus */}
      <mesh position={[0.50, 0.22, 0]} rotation={[0, 0, -0.18]} castShadow>
        <boxGeometry args={[0.42, 0.20, 0.48]} />
        <meshStandardMaterial color={V48_COLORS.sneakerUpper} roughness={0.45} metalness={0.06} />
      </mesh>
      {/* Collar tumit belakang sedikit lebih tinggi */}
      <mesh position={[-0.48, 0.44, 0]} castShadow>
        <boxGeometry args={[0.38, 0.22, 0.48]} />
        <meshStandardMaterial color="#1D4ED8" roughness={0.48} />
      </mesh>
      {/* Lidah sepatu & tali putih */}
      <mesh position={[0.14, 0.41, 0]} rotation={[0, 0, -0.35]} castShadow>
        <boxGeometry args={[0.46, 0.12, 0.34]} />
        <meshStandardMaterial color={V48_COLORS.sneakerAccent} roughness={0.5} />
      </mesh>
      {[-0.02, 0.10, 0.22].map((lx, idx) => (
        <mesh key={idx} position={[lx, 0.45 - idx * 0.03, 0]} castShadow>
          <boxGeometry args={[0.05, 0.04, 0.38]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.35} />
        </mesh>
      ))}
      {/* Garis aksen putih samping */}
      <mesh position={[0.04, 0.27, 0.255]}>
        <boxGeometry args={[0.68, 0.07, 0.02]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.35} />
      </mesh>
      <mesh position={[0.04, 0.27, -0.255]}>
        <boxGeometry args={[0.68, 0.07, 0.02]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.35} />
      </mesh>

      {/* Sorotan merah berkedip di bawah TUMIT yang melayang */}
      {heelWarningPulse > 0.02 && (
        <group position={[-0.46, -0.02, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.24, 0.38, 24]} />
            <meshBasicMaterial color={V48_COLORS.danger} transparent opacity={0.85 * heelWarningPulse} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, -0.24, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.42, 10]} />
            <meshBasicMaterial color={V48_COLORS.danger} transparent opacity={0.9 * heelWarningPulse} />
          </mesh>
          <mesh position={[0, -0.50, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.12, 0.22, 12]} />
            <meshBasicMaterial color={V48_COLORS.danger} transparent opacity={0.95 * heelWarningPulse} />
          </mesh>
        </group>
      )}

      {/* Aura centang hijau mantap saat pijakan ideal */}
      {safeGlow > 0.02 && (
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.72, 0.90, 32]} />
          <meshBasicMaterial color={V48_COLORS.ok} transparent opacity={0.82 * safeGlow} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
};

/** Busur derajat 3D (Protractor Arc) untuk memvisualkan sudut kemiringan tangga. */
export const AngleArc3D: React.FC<{
  angleDeg: number;
  radius?: number;
  color: string;
  position?: [number, number, number];
  opacity?: number;
}> = ({ angleDeg, radius = 1.6, color, position = [0, 0, 0], opacity = 0.85 }) => {
  const rad = (angleDeg * Math.PI) / 180;
  return (
    <group position={position}>
      {/* Garis dasar horizontal */}
      <mesh position={[radius * 0.55, 0, 0]}>
        <boxGeometry args={[radius * 1.1, 0.06, 0.06]} />
        <meshBasicMaterial color={color} transparent opacity={opacity} />
      </mesh>
      {/* Garis miring sejajar kemiringan tangga */}
      <mesh
        position={[Math.cos(rad) * radius * 0.55, Math.sin(rad) * radius * 0.55, 0]}
        rotation={[0, 0, rad]}
      >
        <boxGeometry args={[radius * 1.1, 0.06, 0.06]} />
        <meshBasicMaterial color={color} transparent opacity={opacity} />
      </mesh>
      {/* Bidang kipas busur */}
      <mesh position={[0, 0, -0.02]}>
        <circleGeometry args={[radius * 0.9, 28, 0, rad]} />
        <meshBasicMaterial color={color} transparent opacity={0.22 * opacity} side={THREE.DoubleSide} />
      </mesh>
      {/* Cincin tepi busur */}
      <mesh position={[0, 0, 0]}>
        <ringGeometry args={[radius * 0.86, radius * 0.94, 28, 1, 0, rad]} />
        <meshBasicMaterial color={color} transparent opacity={0.95 * opacity} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

/** Garis dimensi 3D menyala untuk tinggi (vertikal) atau lebar (horizontal). */
export const DimensionBar3D: React.FC<{
  start: [number, number, number];
  end: [number, number, number];
  color: string;
  progress?: number; // 0..1
  thickness?: number;
}> = ({ start, end, color, progress = 1, thickness = 0.055 }) => {
  if (progress <= 0.02) return null;
  const dx = (end[0] - start[0]) * progress;
  const dy = (end[1] - start[1]) * progress;
  const dz = (end[2] - start[2]) * progress;
  const len = Math.hypot(dx, dy, dz);
  if (len < 0.03) return null;

  const mid: [number, number, number] = [start[0] + dx * 0.5, start[1] + dy * 0.5, start[2] + dz * 0.5];
  const isVertical = Math.abs(dy) >= Math.abs(dx);
  const rotZ = isVertical ? 0 : Math.PI / 2;

  return (
    <group>
      <mesh position={mid} rotation={[0, 0, rotZ]}>
        <cylinderGeometry args={[thickness, thickness, len, 10]} />
        <meshBasicMaterial color={color} />
      </mesh>
      {/* End caps (panah/pembatas tegas) */}
      <mesh position={start} rotation={[0, 0, isVertical ? Math.PI / 2 : 0]}>
        <cylinderGeometry args={[thickness * 0.9, thickness * 0.9, 0.34, 8]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position={[start[0] + dx, start[1] + dy, start[2] + dz]} rotation={[0, 0, isVertical ? Math.PI / 2 : 0]}>
        <cylinderGeometry args={[thickness * 0.9, thickness * 0.9, 0.34, 8]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  );
};

/**
 * Tangga modular parametrik (bisa dimorph real-time dari 60° curam -> 35° ideal!).
 * Menghasilkan pelat miring (stringer/soffit beton) + anak tangga + pijakan kayu/granit.
 */
export const ParametricStaircase3D: React.FC<{
  steps?: number;
  riser: number; // tinggi per anak tangga (t)
  tread: number; // lebar pijakan (l)
  width?: number;
  treadColor?: string;
  concreteTint?: string;
  climbingHolds?: boolean;
  handrailColor?: string;
}> = ({
  steps = 6,
  riser,
  tread,
  width = 2.6,
  treadColor = '#FFFFFF',
  concreteTint = '#FFFFFF',
  climbingHolds = false,
  handrailColor = '#334155',
}) => {
  const concreteTex = getConcreteTexture();
  const woodTex = getWoodTreadTexture();

  const totalRun = steps * tread;
  const totalRise = steps * riser;
  const slopeAngle = Math.atan2(riser, tread);
  const slopeLen = Math.hypot(totalRun, totalRise);

  const holdColors = ['#EF4444', '#F59E0B', '#22C55E', '#3B82F6', '#EC4899', '#8B5CF6'];

  return (
    <group>
      {/* Pelat beton miring penopang bawah tangga (waist slab) */}
      <mesh
        position={[totalRun * 0.5 + tread * 0.14, totalRise * 0.5 - riser * 0.35, 0]}
        rotation={[0, 0, slopeAngle]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[slopeLen + 0.35, 0.38, width - 0.04]} />
        <meshStandardMaterial map={concreteTex} color={concreteTint} roughness={0.78} metalness={0.04} />
      </mesh>

      {/* Anak tangga beton + papan pijakan */}
      {Array.from({ length: steps }).map((_, i) => {
        const sx = i * tread + tread * 0.5;
        const sy = i * riser + riser * 0.5;
        return (
          <group key={i}>
            {/* Badan anak tangga beton */}
            <mesh position={[sx, sy - 0.04, 0]} castShadow receiveShadow>
              <boxGeometry args={[tread + 0.02, riser + 0.04, width]} />
              <meshStandardMaterial map={concreteTex} color={concreteTint} roughness={0.75} metalness={0.04} />
            </mesh>
            {/* Lapisan pijakan atas (kayu/keramik) dengan sedikit nosing */}
            <mesh position={[sx - 0.03, (i + 1) * riser + 0.03, 0]} castShadow receiveShadow>
              <boxGeometry args={[tread + 0.09, 0.08, width + 0.04]} />
              <meshStandardMaterial map={woodTex} color={treadColor} roughness={0.5} metalness={0.05} />
            </mesh>
            {/* Pegangan panjat tebing warna-warni (sindiran visual di tangga curam) */}
            {climbingHolds && (
              <mesh
                position={[i * tread + 0.02, i * riser + riser * 0.62, (i % 2 === 0 ? -0.45 : 0.45)]}
                rotation={[0, 0, (i % 3 - 1) * 0.4]}
                castShadow
              >
                <dodecahedronGeometry args={[0.14, 0]} />
                <meshStandardMaterial color={holdColors[i % holdColors.length]} roughness={0.45} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Tiang & pegangan railing minimalis di sisi belakang (-Z) */}
      <mesh
        position={[totalRun * 0.5, totalRise * 0.5 + 1.35, -width * 0.46]}
        rotation={[0, 0, slopeAngle]}
        castShadow
      >
        <cylinderGeometry args={[0.045, 0.045, slopeLen + 0.4, 10]} />
        <meshStandardMaterial color={handrailColor} roughness={0.32} metalness={0.65} />
      </mesh>
      {[0, steps - 1].map((idx) => (
        <mesh
          key={idx}
          position={[idx * tread + tread * 0.5, (idx + 1) * riser + 0.65, -width * 0.46]}
          castShadow
        >
          <cylinderGeometry args={[0.038, 0.038, 1.35, 10]} />
          <meshStandardMaterial color={handrailColor} roughness={0.32} metalness={0.65} />
        </mesh>
      ))}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 1 & 2: Cutaway Interior Rumah 2 Lantai + Tangga Curam 60°    */
/* ------------------------------------------------------------------ */
export const SteepHouseDiorama3D: React.FC<{ frame: number }> = ({ frame }) => {
  const plasterTex = getPlasterTexture();
  const graniteTex = getGraniteTileTexture();
  const concreteTex = getConcreteTexture();

  // 7 anak tangga super curam 60°: riser = 1.12 (22.4cm scaled), tread = 0.65 (13cm scaled) -> 60°
  const steps = 7;
  const riser = 1.12;
  const tread = 0.65;
  const totalRun = steps * tread; // 4.55
  const totalRise = steps * riser; // 7.84

  const pulse = 0.72 + Math.sin(frame * 0.25) * 0.28;

  return (
    <group position={[-1.6, 0, 0]}>
      <StudioFloor />

      {/* Plinth lantai kerja diorama */}
      <mesh position={[1.8, 0.12, 0]} receiveShadow castShadow>
        <boxGeometry args={[10.5, 0.28, 7.2]} />
        <meshStandardMaterial map={graniteTex} roughness={0.6} />
      </mesh>

      {/* Dinding belakang rumah cutaway (putih bersih) */}
      <mesh position={[1.8, 4.4, -2.5]} receiveShadow castShadow>
        <boxGeometry args={[9.8, 8.6, 0.36]} />
        <meshStandardMaterial map={plasterTex} roughness={0.85} />
      </mesh>
      {/* Dinding samping kiri */}
      <mesh position={[-2.9, 4.4, 0.4]} receiveShadow castShadow>
        <boxGeometry args={[0.36, 8.6, 6.2]} />
        <meshStandardMaterial map={plasterTex} roughness={0.85} />
      </mesh>

      {/* Dekorasi dinding: jendela terang + bingkai kayu */}
      <group position={[-1.2, 4.6, -2.28]}>
        <mesh>
          <boxGeometry args={[1.9, 2.3, 0.12]} />
          <meshStandardMaterial color="#334155" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.04]}>
          <planeGeometry args={[1.65, 2.05]} />
          <meshBasicMaterial color="#BAE6FD" />
        </mesh>
      </group>

      {/* Dak lantai 2 (terpotong rapi di puncak tangga) */}
      <mesh position={[totalRun + 1.45, totalRise + 0.05, 0.2]} receiveShadow castShadow>
        <boxGeometry args={[3.4, 0.42, 5.8]} />
        <meshStandardMaterial map={concreteTex} color="#E2E8F0" roughness={0.7} />
      </mesh>
      {/* Pagar kaca/besi tipis di lantai 2 */}
      <mesh position={[totalRun + 0.2, totalRise + 1.05, 0.2]}>
        <boxGeometry args={[0.08, 1.6, 4.6]} />
        <meshStandardMaterial color="#93C5FD" transparent opacity={0.38} roughness={0.1} />
      </mesh>

      {/* TANGGA SUPER CURAM 60° + Pegangan Panjat Tebing */}
      <group position={[0, 0.26, 0]}>
        <ParametricStaircase3D
          steps={steps}
          riser={riser}
          tread={tread}
          width={2.5}
          treadColor="#FCA5A5"
          concreteTint="#E2E8F0"
          climbingHolds
          handrailColor="#DC2626"
        />

        {/* Busur derajat merah menyala 60° tepat di pangkal tangga */}
        <AngleArc3D
          angleDeg={60}
          radius={2.1}
          color={V48_COLORS.danger}
          position={[0.1, 0.05, 1.38]}
          opacity={pulse}
        />
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 3: Side Elevation 90° + Sepatu Minimalis Tumit Melayang/Slip */
/* ------------------------------------------------------------------ */
export const SideElevationSlipScene3D: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();
  const graniteTex = getGraniteTileTexture();

  // Skala 1 unit = 20 cm -> Tangga 60°: riser = 1.30 (26cm), tread = 0.75 (15cm)
  const steps = 6;
  const riser = 1.3;
  const tread = 0.75;

  // Posisi langkah target: anak tangga ke-4 (index 3)
  const stepIdx = 3;
  const stepTopY = 0.26 + (stepIdx + 1) * riser + 0.07; // permukaan atas pijakan
  const stepFrontX = stepIdx * tread; // tepi belakang pijakan (ke arah -X)

  // Animasi sepatu masuk & berdiri dengan tumit melayang (f 203 -> 344)
  const approachT = easeCubic(frame, V48_SCENES.S3_SIDE_SLIP.start + 8, V48_SCENES.S3_SIDE_SLIP.start + 45);
  const slipActive = frame >= V48_CUES.S3_SLIP_START;
  const slipProgress = slipActive
    ? interpolate(frame, [V48_CUES.S3_SLIP_START, V48_CUES.S3_SLIP_START + 26], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.in(Easing.quad),
      })
    : 0;
  const bounceAfter = slipActive
    ? spring({ frame: Math.max(0, frame - (V48_CUES.S3_SLIP_START + 24)), fps, config: { damping: 10, stiffness: 180 } })
    : 0;

  // Saat berdiri di pijakan sempit (tread=0.75), panjang sepatu=1.44 -> tumit menggantung di -X!
  // Sepatu menghadap +X (naik tangga ke kanan): bagian depan di atas pijakan, tumit (-X) menggantung!
  // Atau menghadap -X (turun tangga ke kiri): tumit di belakang juga menggantung!
  // Agar "tumit melayang, terpeleset ke depan" super jelas:
  // Letakkan sepatu menghadap -X (menuruni tangga ke kiri!) atau menghadap +X (tumit jatuh ke belakang).
  // Prompt: "sepatunya miring tergelincir ke depan dengan bunyi comic_slip".
  // Jika tangga naik ke +X (kiri bawah -> kanan atas), maka saat orang TURUN tangga menghadap -X (ke kiri):
  // Tumit berada di atas pijakan? Tidak, saat turun menghadap ke kiri (-X), ujung kaki yang menggantung;
  // Saat naik/berdiri menghadap +X, TUMIT di -X menggantung, lalu tergelincir jatuh ke arah bawah tangga (-X) atau jika sepatu miring ke depan!
  // Wait: if the stair climbs from RIGHT to LEFT or LEFT to RIGHT:
  // Let's keep stair climbing left->right (+X), and sneaker facing +X:
  // Toe rests on the 0.75 tread (`[stepFrontX + 0.30, stepTopY]`), heel (`-0.48` relative) hangs out over empty air (`x < stepFrontX`)!
  // When it slips (`slipProgress`), heel drops sharply down & the sneaker slides forward/down along the stairs (`-X, -Y`) tilting nose-up!
  const baseShoeX = stepFrontX + 0.24;
  const baseShoeY = stepTopY + (1 - approachT) * 0.9;

  const shoeX = baseShoeX - slipProgress * 2.55;
  const shoeY = baseShoeY - slipProgress * 3.85 + Math.sin(bounceAfter * Math.PI) * 0.14;
  const shoeRotZ = (1 - approachT) * -0.18 + slipProgress * 0.92;

  const heelWarn =
    frame >= V48_CUES.S3_HEEL_WARN && frame < V48_CUES.S3_SLIP_START
      ? 0.55 + 0.45 * Math.sin((frame - V48_CUES.S3_HEEL_WARN) * 0.45)
      : 0;

  return (
    <group position={[-2.2, 0, 0]}>
      <StudioFloor />

      {/* Plinth dasar memanjang */}
      <mesh position={[2.2, 0.12, 0]} receiveShadow castShadow>
        <boxGeometry args={[9.4, 0.26, 4.2]} />
        <meshStandardMaterial map={graniteTex} roughness={0.62} />
      </mesh>

      {/* Tangga curam 60° profil samping bersih */}
      <group position={[0, 0.26, 0]}>
        <ParametricStaircase3D
          steps={steps}
          riser={riser}
          tread={tread}
          width={2.0}
          treadColor="#FCA5A5"
          concreteTint="#CBD5E1"
          handrailColor="#DC2626"
        />
        {/* Busur derajat merah >45° (60°) */}
        <AngleArc3D angleDeg={60} radius={2.2} color={V48_COLORS.danger} position={[0, 0.04, 1.06]} />
      </group>

      {/* Sepatu 3D tunggal minimalis */}
      <Sneaker3D
        position={[shoeX, shoeY, 0.15]}
        rotation={[0, 0, shoeRotZ]}
        scale={1.0}
        heelWarningPulse={heelWarn}
      />

      {/* Partikel/bintang komik kecil saat tergelincir */}
      {slipActive && (
        <group position={[shoeX + 0.35, shoeY + 0.75, 0.4]}>
          {[0, 1, 2].map((i) => {
            const p = Math.min(1, (frame - V48_CUES.S3_SLIP_START) / 24);
            const ang = i * 2.1 + p * 3.0;
            return (
              <mesh
                key={i}
                position={[Math.cos(ang) * (0.3 + p * 0.65), Math.sin(ang) * (0.3 + p * 0.65), 0]}
                rotation={[0, 0, p * 4]}
              >
                <octahedronGeometry args={[0.13 * (1 - p * 0.4), 0]} />
                <meshBasicMaterial color={i === 1 ? V48_COLORS.danger : V48_COLORS.gold} />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 4: Macro Close-Up 2 Anak Tangga + Garis Ukur t (Cyan) & l    */
/* ------------------------------------------------------------------ */
export const MacroFormulaScene3D: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();
  const concreteTex = getConcreteTexture();
  const woodTex = getWoodTreadTexture();
  const graniteTex = getGraniteTileTexture();

  // Proporsi ideal (t = 17cm -> 1.02, l = 28cm -> 1.68 di macro scale)
  const tH = 1.05;
  const lW = 1.72;
  const width = 2.6;

  const tProgress = spring({
    frame: Math.max(0, frame - V48_CUES.S4_DIM_T_START),
    fps,
    config: { damping: 14, stiffness: 160 },
  });
  const lProgress = spring({
    frame: Math.max(0, frame - V48_CUES.S4_DIM_L_START),
    fps,
    config: { damping: 14, stiffness: 160 },
  });

  return (
    <group position={[-1.4, 0, 0]}>
      <StudioFloor />

      {/* Pedestal studio */}
      <mesh position={[1.4, 0.12, 0]} receiveShadow castShadow>
        <boxGeometry args={[6.4, 0.26, 4.6]} />
        <meshStandardMaterial map={graniteTex} roughness={0.55} />
      </mesh>

      {/* 2 Anak tangga potongan cross-section bersih */}
      <group position={[0, 0.26, 0]}>
        {/* Anak tangga 1 */}
        <mesh position={[lW * 0.5, tH * 0.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[lW, tH, width]} />
          <meshStandardMaterial map={concreteTex} color="#E2E8F0" roughness={0.72} />
        </mesh>
        <mesh position={[lW * 0.5 - 0.02, tH + 0.045, 0]} castShadow receiveShadow>
          <boxGeometry args={[lW + 0.08, 0.09, width + 0.04]} />
          <meshStandardMaterial map={woodTex} roughness={0.45} />
        </mesh>

        {/* Anak tangga 2 */}
        <mesh position={[lW * 1.5, tH, 0]} castShadow receiveShadow>
          <boxGeometry args={[lW, tH * 2, width]} />
          <meshStandardMaterial map={concreteTex} color="#E2E8F0" roughness={0.72} />
        </mesh>
        <mesh position={[lW * 1.5 - 0.02, tH * 2 + 0.045, 0]} castShadow receiveShadow>
          <boxGeometry args={[lW + 0.08, 0.09, width + 0.04]} />
          <meshStandardMaterial map={woodTex} roughness={0.45} />
        </mesh>

        {/* Garis ukur neon vertikal CYAN = t (Tinggi) pada anak tangga 2 */}
        <DimensionBar3D
          start={[lW - 0.14, tH + 0.09, width * 0.5 + 0.16]}
          end={[lW - 0.14, tH * 2 + 0.09, width * 0.5 + 0.16]}
          color={V48_COLORS.cyan}
          progress={tProgress}
          thickness={0.055}
        />

        {/* Garis ukur neon horizontal AMBER = l (Lebar Pijakan) pada anak tangga 1 */}
        <DimensionBar3D
          start={[0.04, tH + 0.22, width * 0.5 + 0.16]}
          end={[lW - 0.04, tH + 0.22, width * 0.5 + 0.16]}
          color={V48_COLORS.amber}
          progress={lProgress}
          thickness={0.055}
        />
      </group>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 5: Real-Time 3D Morph 60° -> 35° + Sepatu Mendarat Mantap    */
/* ------------------------------------------------------------------ */
export const MorphStairScene3D: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();
  const graniteTex = getGraniteTileTexture();
  const concreteTex = getConcreteTexture();

  const morphT = easeCubic(frame, V48_CUES.S5_MORPH_START, V48_CUES.S5_MORPH_END, 0, 1);

  // Morph dari curam 60° (riser 1.30, tread 0.75) -> ideal 35° (riser 0.85, tread 1.36)
  const steps = 5;
  const riser = 1.30 + (0.85 - 1.30) * morphT;
  const tread = 0.75 + (1.36 - 0.75) * morphT;
  const angleDeg = 60 + (35 - 60) * morphT;

  // Transisi warna aksen merah -> hijau emerald
  const isIdeal = morphT > 0.65;
  const accentColor = isIdeal ? V48_COLORS.ok : V48_COLORS.danger;
  const treadColor = isIdeal ? '#DCFCE7' : '#FECACA';

  // Sepatu turun mantap ke anak tangga ke-3 (index 2) setelah morph hampir selesai
  const shoeLand = spring({
    frame: Math.max(0, frame - V48_CUES.S5_SHOE_STEP),
    fps,
    config: { damping: 14, stiffness: 170 },
  });
  const stepIdx = 2;
  const shoeX = stepIdx * tread + tread * 0.5;
  const shoeY = 0.26 + (stepIdx + 1) * riser + 0.07 + (1 - shoeLand) * 1.4;
  const safeGlow = morphT > 0.85 ? shoeLand : 0;

  return (
    <group position={[-2.6, 0, 0]}>
      <StudioFloor />

      {/* Plinth studio memanjang */}
      <mesh position={[3.2, 0.12, 0]} receiveShadow castShadow>
        <boxGeometry args={[11.2, 0.26, 4.8]} />
        <meshStandardMaterial map={graniteTex} roughness={0.6} />
      </mesh>

      {/* Dak lantai atas yang ikut menyesuaikan secara real-time */}
      <mesh position={[steps * tread + 1.1, 0.26 + steps * riser - 0.18, 0]} receiveShadow castShadow>
        <boxGeometry args={[2.2, 0.4, 2.5]} />
        <meshStandardMaterial map={concreteTex} color="#E2E8F0" roughness={0.7} />
      </mesh>

      {/* Tangga parametrik yang bertransformasi mulus */}
      <group position={[0, 0.26, 0]}>
        <ParametricStaircase3D
          steps={steps}
          riser={riser}
          tread={tread}
          width={2.2}
          treadColor={treadColor}
          concreteTint="#E2E8F0"
          handrailColor={isIdeal ? V48_COLORS.okDeep : '#64748B'}
        />

        {/* Busur derajat yang ikut menyusut dari 60° (merah) -> 35° (hijau) */}
        <AngleArc3D angleDeg={angleDeg} radius={2.0} color={accentColor} position={[0, 0.04, 1.16]} />

        {/* Garis ukur t (Cyan) & l (Amber) pada anak tangga ke-2 */}
        <DimensionBar3D
          start={[tread - 0.08, riser + 0.05, 1.24]}
          end={[tread - 0.08, riser * 2 + 0.05, 1.24]}
          color={V48_COLORS.cyan}
          progress={0.4 + 0.6 * morphT}
          thickness={0.05}
        />
        <DimensionBar3D
          start={[0.04, riser + 0.18, 1.24]}
          end={[tread - 0.04, riser + 0.18, 1.24]}
          color={V48_COLORS.amber}
          progress={0.4 + 0.6 * morphT}
          thickness={0.05}
        />
      </group>

      {/* Sepatu 3D mendarat pas 100% di pijakan 28 cm */}
      {frame >= V48_CUES.S5_SHOE_STEP - 6 && (
        <Sneaker3D
          position={[shoeX, shoeY, 0.12]}
          rotation={[0, 0, 0]}
          scale={0.94}
          safeGlow={safeGlow}
        />
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 6: Komparasi Diorama Mini 60° (Kiri) vs 35° (Kanan) + Orbit  */
/* ------------------------------------------------------------------ */
export const CompareStairsOrbitScene3D: React.FC<{ frame: number }> = ({ frame }) => {
  const graniteTex = getGraniteTileTexture();
  const pulse = 0.78 + 0.22 * Math.sin(frame * 0.22);

  return (
    <group>
      <StudioFloor />
      <group position={[-0.95, 0, 0]}>
        {/* Plinth Studio Tengah Lebar */}
        <mesh position={[0.95, 0.12, 0]} receiveShadow castShadow>
          <boxGeometry args={[12.8, 0.26, 6.2]} />
          <meshStandardMaterial map={graniteTex} roughness={0.58} />
        </mesh>

      {/* KIRI: Tangga Uji Nyali 60° (Sorotan Merah) */}
      <group position={[-4.2, 0.26, 0]}>
        <mesh position={[1.4, -0.02, 0]} receiveShadow>
          <boxGeometry args={[3.9, 0.08, 3.3]} />
          <meshStandardMaterial color="#FEE2E2" roughness={0.6} />
        </mesh>
        <mesh position={[1.4, 0.02, 1.67]}>
          <boxGeometry args={[3.9, 0.08, 0.08]} />
          <meshBasicMaterial color={V48_COLORS.danger} />
        </mesh>
        <ParametricStaircase3D
          steps={5}
          riser={1.12}
          tread={0.65}
          width={2.0}
          treadColor="#FCA5A5"
          concreteTint="#E2E8F0"
          climbingHolds
          handrailColor="#DC2626"
        />
        <AngleArc3D
          angleDeg={60}
          radius={1.8}
          color={V48_COLORS.danger}
          position={[0.05, 0.04, 1.08]}
          opacity={pulse}
        />
      </group>

      {/* KANAN: Standar Sipil 35° (Sorotan Hijau) */}
      <group position={[0.45, 0.26, 0]}>
        <mesh position={[2.6, -0.02, 0]} receiveShadow>
          <boxGeometry args={[5.8, 0.08, 3.3]} />
          <meshStandardMaterial color="#DCFCE7" roughness={0.6} />
        </mesh>
        <mesh position={[2.6, 0.02, 1.67]}>
          <boxGeometry args={[5.8, 0.08, 0.08]} />
          <meshBasicMaterial color={V48_COLORS.ok} />
        </mesh>
        <ParametricStaircase3D
          steps={5}
          riser={0.78}
          tread={1.14}
          width={2.0}
          treadColor="#FFFFFF"
          concreteTint="#E2E8F0"
          handrailColor={V48_COLORS.okDeep}
        />
        <AngleArc3D
          angleDeg={35}
          radius={1.8}
          color={V48_COLORS.ok}
          position={[0.05, 0.04, 1.08]}
          opacity={pulse}
        />
        <Sneaker3D position={[2.85, 3 * 0.78 + 0.07, 0.1]} scale={0.82} safeGlow={0.9} />
      </group>
      </group>
    </group>
  );
};
