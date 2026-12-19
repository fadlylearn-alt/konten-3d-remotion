import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Easing, interpolate, spring, useVideoConfig } from 'remotion';
import {
  getBrickTexture,
  getConcreteTexture,
  getCrackedConcreteTexture,
  getPlasterTexture,
  getPvcPipeTexture,
  getRebarRibTexture,
  getRoofTileTexture,
  getSoilTexture,
  V47_COLORS,
} from './textures';
import { V47_CUES, V47_SCENES } from './timeline';

const easeCubic = (f: number, a: number, b: number, outA = 0, outB = 1) =>
  interpolate(f, [a, b], [outA, outB], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

/* ------------------------------------------------------------------ */
/* Shared Structural Building Blocks                                  */
/* ------------------------------------------------------------------ */

export const PvcPipe3Inch: React.FC<{
  height?: number;
  radius?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  tint?: string;
}> = ({ height = 4.9, radius = 0.34, position = [0, 0, 0], rotation = [0, 0, 0], tint = '#FFFFFF' }) => {
  const pvcTex = getPvcPipeTexture();
  return (
    <group position={position} rotation={rotation}>
      {/* Batang utama pipa PVC 3 inci */}
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, height, 28]} />
        <meshStandardMaterial map={pvcTex} color={tint} roughness={0.28} metalness={0.08} />
      </mesh>
      {/* Socket sambungan tengah & ujung */}
      {[-height * 0.25, height * 0.28].map((yPos, idx) => (
        <mesh key={idx} position={[0, yPos, 0]} castShadow>
          <cylinderGeometry args={[radius * 1.12, radius * 1.12, 0.26, 28]} />
          <meshStandardMaterial color={V47_COLORS.pvcRing} roughness={0.32} metalness={0.1} />
        </mesh>
      ))}
      {/* Lubang rongga pipa di ujung atas */}
      <mesh position={[0, height * 0.5 + 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[radius * 0.82, 24]} />
        <meshBasicMaterial color="#1E293B" />
      </mesh>
    </group>
  );
};

export const SquareStirrupRing: React.FC<{
  size: number;
  y: number;
  thickness?: number;
  color?: string;
  openGap?: number; // 0 = terkunci rapat, 1 = longgar/terbuka
}> = ({ size, y, thickness = 0.045, color = V47_COLORS.stirrup, openGap = 0 }) => {
  const half = size * 0.5 + openGap * 0.14;
  const barLen = size + thickness + openGap * 0.28;
  return (
    <group position={[0, y, 0]}>
      {/* 4 sisi begel persegi */}
      <mesh position={[0, 0, half]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[thickness, thickness, barLen, 10]} />
        <meshStandardMaterial color={color} roughness={0.42} metalness={0.65} />
      </mesh>
      <mesh position={[0, 0, -half]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[thickness, thickness, barLen, 10]} />
        <meshStandardMaterial color={color} roughness={0.42} metalness={0.65} />
      </mesh>
      <mesh position={[-half, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[thickness, thickness, barLen, 10]} />
        <meshStandardMaterial color={color} roughness={0.42} metalness={0.65} />
      </mesh>
      <mesh position={[half + openGap * 0.08, 0, openGap * 0.08]} rotation={[Math.PI / 2, openGap * 0.28, 0]}>
        <cylinderGeometry args={[thickness, thickness, barLen * (1 - openGap * 0.15), 10]} />
        <meshStandardMaterial color={color} roughness={0.42} metalness={0.65} />
      </mesh>
    </group>
  );
};

export const RebarCage: React.FC<{
  height?: number;
  spread?: number;
  stirrupCount?: number;
  stirrupColor?: string;
  openGap?: number;
  position?: [number, number, number];
}> = ({
  height = 4.8,
  spread = 0.5,
  stirrupCount = 8,
  stirrupColor = V47_COLORS.stirrup,
  openGap = 0,
  position = [0, 0, 0],
}) => {
  const rebarTex = getRebarRibTexture();
  const corners: [number, number][] = [
    [-spread, -spread],
    [spread, -spread],
    [-spread, spread],
    [spread, spread],
  ];
  const stirrupYs = useMemo(() => {
    const arr: number[] = [];
    for (let i = 0; i < stirrupCount; i++) {
      arr.push(-height * 0.44 + (i / Math.max(1, stirrupCount - 1)) * height * 0.88);
    }
    return arr;
  }, [height, stirrupCount]);

  return (
    <group position={position}>
      {corners.map(([cx, cz], i) => (
        <mesh key={`bar-${i}`} position={[cx, 0, cz]} castShadow>
          <cylinderGeometry args={[0.068, 0.068, height, 12]} />
          <meshStandardMaterial map={rebarTex} roughness={0.45} metalness={0.65} />
        </mesh>
      ))}
      {stirrupYs.map((sy, idx) => (
        <SquareStirrupRing
          key={`st-${idx}`}
          size={spread * 2 + 0.06}
          y={sy}
          color={stirrupColor}
          openGap={openGap}
        />
      ))}
    </group>
  );
};

export const GlowingCracks3D: React.FC<{
  progress: number; // 0..1
  halfWidth?: number;
  height?: number;
}> = ({ progress, halfWidth = 0.77, height = 4.6 }) => {
  if (progress <= 0.01) return null;
  const segments = [
    { x: -0.08, y: 0.4, h: 0.9, rot: 0.14 },
    { x: 0.06, y: 1.25, h: 0.95, rot: -0.18 },
    { x: -0.1, y: 2.15, h: 0.9, rot: 0.16 },
    { x: 0.05, y: 3.0, h: 0.95, rot: -0.14 },
    { x: -0.04, y: 3.85, h: 0.85, rot: 0.12 },
  ];
  const visibleCount = Math.ceil(progress * segments.length);

  return (
    <group>
      {segments.slice(0, visibleCount).map((seg, i) => {
        const localP = Math.min(1, Math.max(0, progress * segments.length - i));
        const segScaleY = Math.max(0.05, localP);
        // Tampil di sisi depan (+Z) dan sisi kanan (+X) kolom sudut
        return (
          <group key={i}>
            <mesh
              position={[seg.x, (seg.y / 4.6) * height, halfWidth]}
              rotation={[0, 0, seg.rot]}
              scale={[1, segScaleY, 1]}
            >
              <boxGeometry args={[0.075, seg.h, 0.03]} />
              <meshStandardMaterial
                color={V47_COLORS.dangerBright}
                emissive={V47_COLORS.dangerBright}
                emissiveIntensity={1.65}
                roughness={0.2}
              />
            </mesh>
            <mesh
              position={[halfWidth, (seg.y / 4.6) * height, seg.x]}
              rotation={[seg.rot, 0, 0]}
              scale={[1, segScaleY, 1]}
            >
              <boxGeometry args={[0.03, seg.h, 0.075]} />
              <meshStandardMaterial
                color={V47_COLORS.dangerBright}
                emissive={V47_COLORS.dangerBright}
                emissiveIntensity={1.65}
                roughness={0.2}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

export const LoadArrow3D: React.FC<{
  position: [number, number, number];
  scale?: number;
  color?: string;
}> = ({ position, scale = 1, color = '#F97316' }) => (
  <group position={position} scale={[scale, scale, scale]}>
    <mesh position={[0, 0.35, 0]} castShadow>
      <cylinderGeometry args={[0.085, 0.085, 0.7, 14]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} roughness={0.3} />
    </mesh>
    <mesh position={[0, -0.1, 0]} rotation={[Math.PI, 0, 0]} castShadow>
      <coneGeometry args={[0.21, 0.38, 16]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.45} roughness={0.3} />
    </mesh>
  </group>
);

/* ------------------------------------------------------------------ */
/* SCENE 1 & 2: Corner Column + Walls + X-Ray Sweep Reveal            */
/* ------------------------------------------------------------------ */
export const CornerColumnScene3D: React.FC<{ frame: number }> = ({ frame }) => {
  const concreteTex = getConcreteTexture();
  const crackedTex = getCrackedConcreteTexture();
  const brickTex = getBrickTexture();
  const plasterTex = getPlasterTexture();
  const soilTex = getSoilTexture();

  const inS1 = frame < V47_SCENES.S2_ALASAN.start;
  const crackProgress = inS1
    ? easeCubic(frame, V47_CUES.S1_CRACK, V47_CUES.S1_CRACK + 45)
    : 1;

  // Scene 2: awalnya dinding tampak rapi tertutup plester penuh, lalu tersapu X-ray
  const xrayProgress = inS1
    ? 1
    : easeCubic(frame, V47_CUES.S2_XRAY_SWEEP_START, V47_CUES.S2_XRAY_SWEEP_END);

  const concreteOpacity = inS1 ? 0.38 : interpolate(xrayProgress, [0, 1], [1.0, 0.36]);
  const plasterOpacity = inS1 ? 0.0 : interpolate(xrayProgress, [0, 0.85], [1.0, 0.14], { extrapolateRight: 'clamp' });

  // Garis pemindai X-ray bergerak dari atas ke bawah saat Scene 2
  const scanY = interpolate(xrayProgress, [0, 1], [5.1, 0.2]);
  const showScanBar = !inS1 && xrayProgress > 0.02 && xrayProgress < 0.98;

  return (
    <group position={[0, -1.6, 0]}>
      {/* Tanah & lantai kerja dasar */}
      <mesh position={[-1.0, -0.45, -1.0]} receiveShadow>
        <boxGeometry args={[7.4, 0.9, 7.4]} />
        <meshStandardMaterial map={soilTex} roughness={0.92} />
      </mesh>
      <mesh position={[-1.0, 0.08, -1.0]} receiveShadow>
        <boxGeometry args={[7.0, 0.22, 7.0]} />
        <meshStandardMaterial color={V47_COLORS.plinth} roughness={0.78} />
      </mesh>

      {/* Kolom Sudut Beton Utama (1.5 x 1.5 x 4.9) */}
      <group position={[0, 0.18, 0]}>
        {/* Pipa PVC 3 inci tertanam persis di pusat kolom */}
        <PvcPipe3Inch height={4.88} radius={0.35} position={[0, 2.44, 0]} />

        {/* Tulangan besi + begel */}
        <RebarCage
          height={4.85}
          spread={0.48}
          stirrupCount={8}
          stirrupColor={xrayProgress > 0.4 ? V47_COLORS.stirrupDanger : V47_COLORS.stirrup}
          openGap={xrayProgress > 0.4 ? 0.65 : 0}
          position={[0, 2.42, 0]}
        />

        {/* Badan beton kolom (padat -> X-ray transparan) */}
        <mesh position={[0, 2.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.5, 4.9, 1.5]} />
          <meshStandardMaterial
            map={crackProgress > 0.2 ? crackedTex : concreteTex}
            roughness={0.82}
            transparent={concreteOpacity < 0.99}
            opacity={concreteOpacity}
            depthWrite={concreteOpacity >= 0.99}
          />
        </mesh>

        {/* Kulit plester cat putih rapi di kolom saat awal Scene 2 */}
        {plasterOpacity > 0.05 && (
          <mesh position={[0, 2.45, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.56, 4.88, 1.56]} />
            <meshStandardMaterial
              map={plasterTex}
              roughness={0.55}
              transparent
              opacity={plasterOpacity}
              depthWrite={false}
            />
          </mesh>
        )}

        {/* Garis retak merah menyala */}
        <GlowingCracks3D progress={crackProgress} halfWidth={0.77} height={4.7} />

        {/* Ring sinar X-ray sweep di Scene 2 */}
        {showScanBar && (
          <mesh position={[0, scanY, 0]}>
            <boxGeometry args={[1.85, 0.08, 1.85]} />
            <meshBasicMaterial color="#38BDF8" />
          </mesh>
        )}
      </group>

      {/* Dinding Bata & Plester Sayap Kiri (-X) */}
      <group position={[-2.25, 2.35, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[3.0, 4.35, 0.85]} />
          <meshStandardMaterial map={brickTex} roughness={0.86} />
        </mesh>
        {/* Lapisan plester cat putih rapi di muka depan */}
        <mesh position={[0, 0, 0.45]} receiveShadow>
          <boxGeometry args={[3.02, 4.36, 0.07]} />
          <meshStandardMaterial map={plasterTex} roughness={0.5} />
        </mesh>
      </group>

      {/* Dinding Bata & Plester Sayap Belakang (-Z) */}
      <group position={[0, 2.35, -2.25]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.85, 4.35, 3.0]} />
          <meshStandardMaterial map={brickTex} roughness={0.86} />
        </mesh>
        <mesh position={[0.45, 0, 0]} receiveShadow>
          <boxGeometry args={[0.07, 4.36, 3.02]} />
          <meshStandardMaterial map={plasterTex} roughness={0.5} />
        </mesh>
      </group>

      {/* Balok Ring Atas */}
      <mesh position={[-1.5, 4.82, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.5, 0.62, 1.2]} />
        <meshStandardMaterial map={concreteTex} roughness={0.82} />
      </mesh>
      <mesh position={[0, 4.82, -1.5]} castShadow receiveShadow>
        <boxGeometry args={[1.2, 0.62, 4.5]} />
        <meshStandardMaterial map={concreteTex} roughness={0.82} />
      </mesh>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 3: Cutaway Rumah 2 Lantai + Panah Beban Emas                 */
/* ------------------------------------------------------------------ */
export const TwoStoryHouseCutaway3D: React.FC<{ frame: number }> = ({ frame }) => {
  const concreteTex = getConcreteTexture();
  const brickTex = getBrickTexture();
  const plasterTex = getPlasterTexture();
  const roofTex = getRoofTileTexture();
  const soilTex = getSoilTexture();

  const localF = Math.max(0, frame - V47_SCENES.S3_TULANG.start);
  const flow = (localF % 36) / 36;
  const arrowFade = easeCubic(frame, V47_CUES.S3_ARROWS_START, V47_CUES.S3_ARROWS_START + 18);

  return (
    <group position={[0, -2.4, 0]}>
      {/* Tanah & Pondasi Tapak */}
      <mesh position={[0, -0.45, 0]} receiveShadow>
        <boxGeometry args={[8.4, 0.9, 6.8]} />
        <meshStandardMaterial map={soilTex} roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[6.6, 0.28, 5.2]} />
        <meshStandardMaterial map={concreteTex} roughness={0.8} />
      </mesh>

      {/* Kolom Utama Tulang Punggung (Depan-Tengah, disorot terang) */}
      <mesh position={[0, 2.75, 1.85]} castShadow receiveShadow>
        <boxGeometry args={[0.78, 5.1, 0.78]} />
        <meshStandardMaterial map={concreteTex} color="#FDE68A" roughness={0.65} />
      </mesh>
      {/* Kolom Pendukung Kiri & Kanan */}
      {[-2.6, 2.6].map((kx, idx) => (
        <group key={idx}>
          <mesh position={[kx, 2.75, 1.85]} castShadow receiveShadow>
            <boxGeometry args={[0.58, 5.1, 0.58]} />
            <meshStandardMaterial map={concreteTex} roughness={0.8} />
          </mesh>
          <mesh position={[kx, 2.75, -1.85]} castShadow receiveShadow>
            <boxGeometry args={[0.58, 5.1, 0.58]} />
            <meshStandardMaterial map={concreteTex} roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Dinding Lantai 1 (Belakang & Kiri cutaway) */}
      <mesh position={[0, 1.45, -1.85]} castShadow receiveShadow>
        <boxGeometry args={[5.4, 2.5, 0.35]} />
        <meshStandardMaterial map={plasterTex} roughness={0.55} />
      </mesh>
      <mesh position={[-2.6, 1.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.35, 2.5, 3.8]} />
        <meshStandardMaterial map={brickTex} roughness={0.85} />
      </mesh>

      {/* Pelat Lantai 2 */}
      <mesh position={[0, 2.75, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.0, 0.36, 4.4]} />
        <meshStandardMaterial map={concreteTex} roughness={0.78} />
      </mesh>

      {/* Dinding Lantai 2 (Belakang & Kiri cutaway) */}
      <mesh position={[0, 4.05, -1.85]} castShadow receiveShadow>
        <boxGeometry args={[5.4, 2.3, 0.35]} />
        <meshStandardMaterial map={plasterTex} roughness={0.55} />
      </mesh>
      <mesh position={[-2.6, 4.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.35, 2.3, 3.8]} />
        <meshStandardMaterial map={plasterTex} roughness={0.55} />
      </mesh>

      {/* Ring Balok Atas */}
      <mesh position={[0, 5.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.0, 0.34, 4.4]} />
        <meshStandardMaterial map={concreteTex} roughness={0.78} />
      </mesh>

      {/* Atap Pelana Terakota */}
      <mesh position={[-1.55, 6.25, 0]} rotation={[0, 0, 0.46]} castShadow receiveShadow>
        <boxGeometry args={[3.7, 0.24, 4.9]} />
        <meshStandardMaterial map={roofTex} roughness={0.7} />
      </mesh>
      <mesh position={[1.55, 6.25, 0]} rotation={[0, 0, -0.46]} castShadow receiveShadow>
        <boxGeometry args={[3.7, 0.24, 4.9]} />
        <meshStandardMaterial map={roofTex} roughness={0.7} />
      </mesh>

      {/* Panah Beban Vertikal Oranye-Emas Mengalir Dari Atap & Lantai 2 ke Kolom Utama */}
      {arrowFade > 0.05 && (
        <group scale={[arrowFade, arrowFade, arrowFade]}>
          {/* Panah dari atap kiri & kanan mengumpul ke tengah */}
          <group position={[-1.3, 5.75 - flow * 0.45, 2.15]} rotation={[0, 0, 0.38]}>
            <LoadArrow3D position={[0, 0, 0]} scale={0.95} color="#F59E0B" />
          </group>
          <group position={[1.3, 5.75 - flow * 0.45, 2.15]} rotation={[0, 0, -0.38]}>
            <LoadArrow3D position={[0, 0, 0]} scale={0.95} color="#F59E0B" />
          </group>
          {/* Aliran beban deras vertikal turun di kolom utama */}
          {[4.55, 3.25, 1.85, 0.65].map((ay, idx) => (
            <LoadArrow3D
              key={idx}
              position={[0, ay - flow * 0.75, 2.45]}
              scale={1.08}
              color="#F97316"
            />
          ))}
        </group>
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 4: Top-Down Cross-Section 20x20 cm + Pipa 3" + Begel Longgar */
/* ------------------------------------------------------------------ */
export const CrossSection20x20Scene3D: React.FC<{ frame: number }> = ({ frame }) => {
  const concreteTex = getConcreteTexture();
  const rebarTex = getRebarRibTexture();

  const pipeDrop = easeCubic(frame, V47_CUES.S4_PIPE_DROP_START, V47_CUES.S4_PIPE_DROP_END);
  const pipeY = interpolate(pipeDrop, [0, 1], [3.4, 0.0]);
  const impactGlow = easeCubic(frame, V47_CUES.S4_PIPE_DROP_END - 8, V47_CUES.S4_PIPE_DROP_END + 14);
  const loosen = easeCubic(frame, V47_CUES.S4_STIRRUP_LOOSEN, V47_CUES.S4_STIRRUP_LOOSEN + 45);

  // Ukuran penampang 20x20 cm diskalakan ke 3.0 x 3.0 world unit
  const colW = 3.0;
  const pipeR = 0.64; // Pipa 3 inci (~8.9 cm / 20 cm = ~44.5% lebar!)
  const rebarSpread = 1.05;

  return (
    <group position={[0, 0, 0]}>
      {/* Meja alas studio terang agar siluet potongan melintang sangat tajam */}
      <mesh position={[0, -0.75, 0]} receiveShadow>
        <cylinderGeometry args={[4.4, 4.6, 0.35, 48]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.6} />
      </mesh>

      {/* Blok Potongan Melintang Kolom 20x20 cm */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[colW, 1.15, colW]} />
        <meshStandardMaterial
          map={concreteTex}
          color={impactGlow > 0.3 ? '#FCA5A5' : '#D1D5DB'}
          roughness={0.8}
        />
      </mesh>

      {/* Zona Penampang Hilang / Tertekan Merah di Pusat */}
      {impactGlow > 0.05 && (
        <mesh position={[0, 0.585, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[pipeR * 0.95, pipeR * 1.48 * impactGlow, 36]} />
          <meshBasicMaterial color={V47_COLORS.dangerBright} transparent opacity={0.72 * impactGlow} />
        </mesh>
      )}

      {/* 4 Besi Utama di Sudut Penampang */}
      {[
        [-rebarSpread, -rebarSpread],
        [rebarSpread, -rebarSpread],
        [-rebarSpread, rebarSpread],
        [rebarSpread, rebarSpread],
      ].map(([rx, rz], i) => (
        <mesh key={i} position={[rx, 0.12, rz]} castShadow>
          <cylinderGeometry args={[0.13, 0.13, 1.42, 16]} />
          <meshStandardMaterial map={rebarTex} roughness={0.42} metalness={0.65} />
        </mesh>
      ))}

      {/* Cincin Besi Begel di Atas Penampang (melebar/longgar saat pipa masuk) */}
      <SquareStirrupRing
        size={rebarSpread * 2 + 0.18}
        y={0.64}
        thickness={0.075}
        color={loosen > 0.25 ? V47_COLORS.dangerBright : V47_COLORS.stirrup}
        openGap={loosen * 1.5}
      />

      {/* Pipa Paralon 3 Inci Turun Membelah Tengah Beton */}
      <PvcPipe3Inch height={1.65} radius={pipeR} position={[0, pipeY + 0.15, 0]} />
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 5: Simulasi Kolom Patah Terbelah Saat Gempa / Beban Berat    */
/* ------------------------------------------------------------------ */
const DEBRIS_SPEC = Array.from({ length: 16 }, (_, i) => {
  const angle = (i / 16) * Math.PI * 2 + (i % 3) * 0.3;
  const speed = 1.4 + (i % 4) * 0.55;
  return {
    vx: Math.cos(angle) * speed,
    vz: Math.sin(angle) * speed,
    vy: 1.2 + (i % 5) * 0.45,
    y0: 1.5 + (i % 5) * 0.42,
    size: 0.11 + (i % 3) * 0.055,
    rotSpeed: 4 + (i % 4) * 2,
  };
});

export const FractureSnapScene3D: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();
  const concreteTex = getConcreteTexture();
  const crackedTex = getCrackedConcreteTexture();
  const soilTex = getSoilTexture();

  const isShaking = frame >= V47_CUES.S5_QUAKE_START && frame < V47_CUES.S5_SNAP + 25;
  const shakeX = isShaking ? Math.sin(frame * 2.1) * 0.14 : 0;
  const shakeZ = isShaking ? Math.cos(frame * 1.7) * 0.08 : 0;

  const snapSpring =
    frame >= V47_CUES.S5_SNAP
      ? spring({ frame: frame - V47_CUES.S5_SNAP, fps, config: { damping: 10, stiffness: 190, mass: 0.7 } })
      : 0;

  const crackPre = easeCubic(frame, V47_CUES.S5_QUAKE_START, V47_CUES.S5_SNAP);
  const debrisT = Math.max(0, (frame - V47_CUES.S5_SNAP) / 30);

  return (
    <group position={[shakeX, -1.9, shakeZ]}>
      {/* Tanah + Footing bergetar */}
      <mesh position={[0, -0.45, 0]} receiveShadow>
        <boxGeometry args={[7.4, 0.9, 5.8]} />
        <meshStandardMaterial map={soilTex} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.12, 0]} receiveShadow>
        <boxGeometry args={[3.4, 0.3, 3.4]} />
        <meshStandardMaterial map={concreteTex} roughness={0.8} />
      </mesh>

      {/* Gelombang Gempa Oranye di Dasar Tanah */}
      {isShaking && (
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.6 + ((frame % 15) / 15) * 1.4, 1.85 + ((frame % 15) / 15) * 1.4, 36]} />
          <meshBasicMaterial color="#F97316" transparent opacity={0.75} />
        </mesh>
      )}

      {/* Pipa PVC 3 Inci di Tengah Kolom (sedikit miring saat patah) */}
      <PvcPipe3Inch
        height={4.55}
        radius={0.34}
        position={[0, 2.45, 0]}
        rotation={[0, 0, snapSpring * 0.16]}
        tint={snapSpring > 0.2 ? '#FCA5A5' : '#FFFFFF'}
      />

      {/* Belahan Beton Kiri (-X) Terpisah & Miring Saat Snap */}
      <group
        position={[-0.36 - snapSpring * 0.42, 2.45 - snapSpring * 0.1, 0]}
        rotation={[0, 0, snapSpring * 0.22]}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.72, 4.5, 1.45]} />
          <meshStandardMaterial map={crackedTex} roughness={0.84} transparent opacity={0.86} />
        </mesh>
      </group>

      {/* Belahan Beton Kanan (+X) Terpisah & Miring Saat Snap */}
      <group
        position={[0.36 + snapSpring * 0.48, 2.45 - snapSpring * 0.14, 0]}
        rotation={[0, 0, -snapSpring * 0.26]}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.72, 4.5, 1.45]} />
          <meshStandardMaterial map={crackedTex} roughness={0.84} transparent opacity={0.86} />
        </mesh>
      </group>

      {/* Retak Merah Menyala Sebelum & Saat Patah */}
      <GlowingCracks3D progress={Math.min(1, crackPre + snapSpring)} halfWidth={0.74} height={4.4} />

      {/* Pelat Beban Atas Menekan Turun & Miring saat Kolom Patah */}
      <group position={[0, 4.95 - snapSpring * 0.35, 0]} rotation={[0, 0, -snapSpring * 0.12]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[4.8, 0.55, 3.6]} />
          <meshStandardMaterial map={concreteTex} roughness={0.78} />
        </mesh>
        {/* Panah Beban Berat Menekan */}
        {[-1.2, 0, 1.2].map((ax, i) => (
          <LoadArrow3D key={i} position={[ax, 0.9, 0.8]} scale={1.1} color="#EF4444" />
        ))}
      </group>

      {/* Partikel Serpihan Beton Beterbangan */}
      {debrisT > 0 &&
        DEBRIS_SPEC.map((d, i) => {
          const px = d.vx * debrisT;
          const pz = d.vz * debrisT;
          const py = Math.max(0.2, d.y0 + d.vy * debrisT - 5.2 * debrisT * debrisT);
          return (
            <mesh
              key={i}
              position={[px, py, pz]}
              rotation={[debrisT * d.rotSpeed, debrisT * d.rotSpeed * 0.7, 0]}
              castShadow
            >
              <dodecahedronGeometry args={[d.size, 0]} />
              <meshStandardMaterial color={V47_COLORS.concrete} roughness={0.85} />
            </mesh>
          );
        })}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 6A: Solusi Benar — Kolom Utuh + Shaft Terpisah di Luar Kolom */
/* ------------------------------------------------------------------ */
export const ShaftSolutionScene3D: React.FC<{ frame: number }> = ({ frame }) => {
  const concreteTex = getConcreteTexture();
  const plasterTex = getPlasterTexture();
  const soilTex = getSoilTexture();

  const pipeMove = easeCubic(frame, V47_CUES.S6A_PIPE_MOVE_START, V47_CUES.S6A_PIPE_MOVE_END);
  const wallClose = easeCubic(frame, V47_CUES.S6A_WALL_CLOSE_START, V47_CUES.S6A_WALL_CLOSE_END);

  // Pipa berpindah dari sisi kolom (x=0.75) ke jalur shaft terpisah (x=1.45)
  const pipeX = interpolate(pipeMove, [0, 1], [0.65, 1.48]);
  const pipeZ = interpolate(pipeMove, [0, 1], [0.85, 0.0]);

  return (
    <group position={[-0.45, -1.75, 0]}>
      {/* Tanah & Lantai Kerja */}
      <mesh position={[0.6, -0.45, 0]} receiveShadow>
        <boxGeometry args={[7.8, 0.9, 5.8]} />
        <meshStandardMaterial map={soilTex} roughness={0.9} />
      </mesh>
      <mesh position={[0.6, 0.08, 0]} receiveShadow>
        <boxGeometry args={[7.2, 0.22, 5.2]} />
        <meshStandardMaterial map={concreteTex} roughness={0.78} />
      </mesh>

      {/* KOLOM BETON UTUH SOLID (Tanpa Bobok, Begel 135° Rapat) */}
      <group position={[0, 0.18, 0]}>
        {/* Tulangan besi + begel rapat di dalam (terlihat lewat cutaway sudut atas/transparansi halus) */}
        <RebarCage
          height={4.82}
          spread={0.48}
          stirrupCount={10}
          stirrupColor={V47_COLORS.stirrupSafe}
          openGap={0}
          position={[0, 2.41, 0]}
        />
        <mesh position={[0, 2.44, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.48, 4.88, 1.48]} />
          <meshStandardMaterial
            map={concreteTex}
            roughness={0.78}
            transparent
            opacity={0.72}
          />
        </mesh>
      </group>

      {/* SALURAN SHAFT TERPISAH DI LUAR KOLOM (+X) */}
      <group position={[pipeX, 2.62, pipeZ]}>
        <PvcPipe3Inch height={4.84} radius={0.32} />
        {/* Klem pengikat pipa di dinding luar kolom */}
        {[-1.5, 0.2, 1.8].map((cy, idx) => (
          <mesh key={idx} position={[-0.25, cy, 0]} castShadow>
            <boxGeometry args={[0.55, 0.1, 0.72]} />
            <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
          </mesh>
        ))}
      </group>

      {/* Dinding Tambahan / Partisi Pembungkus Shaft Meluncur Menutup Rapi */}
      {wallClose > 0.02 && (
        <group position={[1.48, 2.62, 0]} scale={[1, 1, wallClose]}>
          {/* Sisi Belakang Shaft */}
          <mesh position={[0, 0, -0.58]} castShadow receiveShadow>
            <boxGeometry args={[1.48, 4.86, 0.16]} />
            <meshStandardMaterial map={plasterTex} roughness={0.5} />
          </mesh>
          {/* Sisi Luar Kanan Shaft */}
          <mesh position={[0.66, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.16, 4.86, 1.32]} />
            <meshStandardMaterial map={plasterTex} roughness={0.5} />
          </mesh>
          {/* Sisi Depan Shaft (transparan cutaway sebagian agar pipa tetap terlihat rapi di dalam) */}
          <mesh position={[0, 0, 0.58]} receiveShadow>
            <boxGeometry args={[1.48, 4.86, 0.14]} />
            <meshStandardMaterial map={plasterTex} roughness={0.5} transparent opacity={0.45} />
          </mesh>
        </group>
      )}

      {/* Balok Atas Solid */}
      <mesh position={[0.6, 5.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 0.52, 1.7]} />
        <meshStandardMaterial map={concreteTex} roughness={0.78} />
      </mesh>
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* SCENE 6B: Perbandingan 2 Kolom (Kiri Salah vs Kanan Benar)         */
/* ------------------------------------------------------------------ */
export const CompareColumnsScene3D: React.FC<{ frame: number }> = () => {
  const concreteTex = getConcreteTexture();
  const crackedTex = getCrackedConcreteTexture();
  const plasterTex = getPlasterTexture();

  return (
    <group position={[0, -1.75, 0]}>
      {/* Podium Studio Bersih */}
      <mesh position={[0, -0.15, 0]} receiveShadow>
        <boxGeometry args={[7.6, 0.36, 4.2]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.65} />
      </mesh>

      {/* KIRI: SALAH (Pipa ditanam di dalam kolom + retak merah) */}
      <group position={[-1.65, 0.03, 0]}>
        <PvcPipe3Inch height={4.4} radius={0.32} position={[0, 2.2, 0]} tint="#FCA5A5" />
        <RebarCage
          height={4.36}
          spread={0.42}
          stirrupCount={7}
          stirrupColor={V47_COLORS.stirrupDanger}
          openGap={0.85}
          position={[0, 2.18, 0]}
        />
        <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.34, 4.4, 1.34]} />
          <meshStandardMaterial map={crackedTex} roughness={0.85} transparent opacity={0.44} depthWrite={false} />
        </mesh>
        <GlowingCracks3D progress={1} halfWidth={0.69} height={4.2} />
      </group>

      {/* KANAN: BENAR (Kolom utuh + shaft terpisah rapi di luar) */}
      <group position={[1.35, 0.03, 0]}>
        {/* Kolom beton utuh */}
        <RebarCage
          height={4.36}
          spread={0.42}
          stirrupCount={9}
          stirrupColor={V47_COLORS.stirrupSafe}
          openGap={0}
          position={[0, 2.18, 0]}
        />
        <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.34, 4.4, 1.34]} />
          <meshStandardMaterial map={concreteTex} roughness={0.78} transparent opacity={0.78} />
        </mesh>
        {/* Pipa di luar dalam shaft rapi */}
        <PvcPipe3Inch height={4.36} radius={0.28} position={[1.18, 2.18, 0]} />
        <mesh position={[1.18, 2.2, -0.45]} castShadow receiveShadow>
          <boxGeometry args={[1.05, 4.38, 0.14]} />
          <meshStandardMaterial map={plasterTex} roughness={0.5} />
        </mesh>
        <mesh position={[1.64, 2.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.14, 4.38, 1.04]} />
          <meshStandardMaterial map={plasterTex} roughness={0.5} />
        </mesh>
        <mesh position={[1.18, 2.2, 0.45]} receiveShadow>
          <boxGeometry args={[1.05, 4.38, 0.12]} />
          <meshStandardMaterial map={plasterTex} roughness={0.5} transparent opacity={0.42} />
        </mesh>
      </group>
    </group>
  );
};
