import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getConcreteTexture,
  getCrackedConcreteTexture,
  getGravelTexture,
  getRebarRibTexture,
  getSoilTexture,
  getSteelPlateTexture,
  getWoodBenchTexture,
  V46_COLORS,
} from './textures';
import { COLUMN_WORLD } from './timeline';

type Vec3 = [number, number, number];

/** Segmen batang silinder presisi antara dua titik 3D (tanpa alokasi geometri tiap frame). */
export const RodSegment: React.FC<{
  from: Vec3;
  to: Vec3;
  radius?: number;
  color?: string;
  emissive?: string;
  emissiveIntensity?: number;
  metalness?: number;
  roughness?: number;
  map?: THREE.Texture;
  castShadow?: boolean;
}> = ({
  from,
  to,
  radius = 0.032,
  color = '#CBD5E1',
  emissive = '#000000',
  emissiveIntensity = 0,
  metalness = 0.72,
  roughness = 0.3,
  map,
  castShadow = true,
}) => {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const dz = to[2] - from[2];
  const len = Math.hypot(dx, dy, dz);
  if (len < 0.002) return null;

  const mid: Vec3 = [(from[0] + to[0]) * 0.5, (from[1] + to[1]) * 0.5, (from[2] + to[2]) * 0.5];
  const dir = new THREE.Vector3(dx, dy, dz).normalize();
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  const euler = new THREE.Euler().setFromQuaternion(quat);

  return (
    <mesh position={mid} rotation={euler} castShadow={castShadow} receiveShadow>
      <cylinderGeometry args={[radius, radius, len, 10]} />
      <meshStandardMaterial
        color={color}
        map={map}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
        metalness={metalness}
        roughness={roughness}
      />
    </mesh>
  );
};

/**
 * Cincin besi begel (stirrup) dengan sudut kait 90° (rawan terbuka) atau 135° (masuk ke inti beton).
 */
export const StirrupRing3D: React.FC<{
  halfSize?: number;
  radius?: number;
  hookType: '90' | '135';
  openProgress?: number; // 0..1 khusus untuk simulasi kait 90° terbuka oleh tekanan gempa
  color?: string;
  emissive?: string;
  emissiveIntensity?: number;
  showAngleArc?: boolean;
  arcTone?: 'danger' | 'ok' | 'amber';
  hookHighlight?: boolean;
}> = ({
  halfSize = 0.54,
  radius = 0.036,
  hookType,
  openProgress = 0,
  color = V46_COLORS.stirrupSteel,
  emissive = '#000000',
  emissiveIntensity = 0,
  showAngleArc = false,
  arcTone = hookType === '135' ? 'ok' : 'danger',
  hookHighlight = false,
}) => {
  const h = halfSize;
  const open = hookType === '90' ? Math.max(0, Math.min(1, openProgress)) : 0;

  // Titik sudut cincin; saat begel 90° terbuka, sudut kanan-depan (+h, +h) mekar keluar
  const pBL: Vec3 = [-h, 0, -h];
  const pBR: Vec3 = [h, 0, -h];
  const pFL: Vec3 = [-h, 0, h];
  const pFR_front: Vec3 = [h + open * 0.24, 0, h + open * 0.42];
  const pFR_side: Vec3 = [h + open * 0.42, 0, h + open * 0.22];

  // Kait A & Kait B di sudut (+h, 0, +h)
  let hookAStart: Vec3;
  let hookAEnd: Vec3;
  let hookBStart: Vec3;
  let hookBEnd: Vec3;

  if (hookType === '90') {
    const legLen = 0.28;
    // Kait 90° awalnya sejajar sisi luar (-X dan -Z), lalu terkelupas membuka keluar (+Z dan +X)
    const angA = open * 1.15; // radian membuka keluar
    const angB = open * 1.15;
    hookAStart = pFR_front;
    hookAEnd = [
      pFR_front[0] - Math.cos(angA) * legLen,
      0.02,
      pFR_front[2] + Math.sin(angA) * legLen,
    ];
    hookBStart = [pFR_side[0], radius * 1.65, pFR_side[2]];
    hookBEnd = [
      pFR_side[0] + Math.sin(angB) * legLen,
      radius * 1.65,
      pFR_side[2] - Math.cos(angB) * legLen,
    ];
  } else {
    // Kait 135° ditekuk tajam masuk jauh ke pusat inti beton (-X, -Z)
    const legLen = 0.42;
    hookAStart = [h, -radius * 0.4, h];
    hookAEnd = [h - legLen * 0.84, -radius * 0.4, h - legLen * 0.54];
    hookBStart = [h, radius * 1.5, h];
    hookBEnd = [h - legLen * 0.54, radius * 1.5, h - legLen * 0.84];
  }

  const hookColor = hookHighlight
    ? hookType === '135'
      ? V46_COLORS.ok
      : V46_COLORS.danger
    : color;
  const hookEmissive = hookHighlight ? hookColor : emissive;
  const hookEmissiveInt = hookHighlight ? 0.55 : emissiveIntensity;

  const arcColor =
    arcTone === 'ok' ? V46_COLORS.ok : arcTone === 'amber' ? V46_COLORS.amber : V46_COLORS.danger;

  return (
    <group>
      {/* 4 Sisi utama cincin begel */}
      <RodSegment from={pBL} to={pBR} radius={radius} color={color} emissive={emissive} emissiveIntensity={emissiveIntensity} />
      <RodSegment from={pBL} to={pFL} radius={radius} color={color} emissive={emissive} emissiveIntensity={emissiveIntensity} />
      <RodSegment from={pFL} to={pFR_front} radius={radius} color={color} emissive={emissive} emissiveIntensity={emissiveIntensity} />
      <RodSegment from={pBR} to={pFR_side} radius={radius} color={color} emissive={emissive} emissiveIntensity={emissiveIntensity} />

      {/* 3 Siku sudut tertutup */}
      {[pBL, pBR, pFL].map((pt, i) => (
        <mesh key={`elbow-${i}`} position={pt} castShadow>
          <sphereGeometry args={[radius * 1.15, 10, 10]} />
          <meshStandardMaterial color={color} metalness={0.75} roughness={0.28} />
        </mesh>
      ))}

      {/* Ujung kait begel (merah saat 90° vs hijau saat 135°) */}
      <RodSegment
        from={hookAStart}
        to={hookAEnd}
        radius={radius * 1.02}
        color={hookColor}
        emissive={hookEmissive}
        emissiveIntensity={hookEmissiveInt}
      />
      <RodSegment
        from={hookBStart}
        to={hookBEnd}
        radius={radius * 1.02}
        color={hookColor}
        emissive={hookEmissive}
        emissiveIntensity={hookEmissiveInt}
      />
      {[hookAStart, hookBStart].map((pt, i) => (
        <mesh key={`hook-j-${i}`} position={pt} castShadow>
          <sphereGeometry args={[radius * 1.2, 10, 10]} />
          <meshStandardMaterial
            color={hookColor}
            emissive={hookEmissive}
            emissiveIntensity={hookEmissiveInt}
            metalness={0.75}
            roughness={0.26}
          />
        </mesh>
      ))}

      {/* Busur indikator sudut (90° vs 135° masuk inti) */}
      {showAngleArc && (
        <mesh
          position={[h - 0.04, radius * 2.2, h - 0.04]}
          rotation={[-Math.PI / 2, 0, hookType === '135' ? Math.PI * 0.92 : Math.PI]}
        >
          <ringGeometry
            args={[0.14, 0.34, 24, 1, 0, hookType === '135' ? (Math.PI * 135) / 180 : Math.PI / 2]}
          />
          <meshBasicMaterial color={arcColor} transparent opacity={0.75} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
};

/**
 * Kolom beton bertulang cutaway (4 besi ulir vertikal + deretan cincin begel + inti & selimut beton).
 */
export const ColumnCutaway3D: React.FC<{
  height?: number;
  hookType: '90' | '135';
  stirrupCount?: number;
  openProgress?: number; // 0..1 begel 90° terbuka
  buckleAmount?: number; // 0..1 besi utama melengkung keluar
  concreteOpacity?: number; // transparansi selimut beton luar
  crackLevel?: number; // 0..1 tekstur retak pada selimut beton
  spallLevel?: number; // 0..1 serpihan selimut beton rontok
  confinementGlow?: number; // 0..1 pendar hijau pengekangan inti 135°
  highlightHooks?: boolean;
  showAngleArcOnTop?: boolean;
  hideOuterCover?: boolean;
}> = ({
  height = COLUMN_WORLD.COL_H,
  hookType,
  stirrupCount = 6,
  openProgress = 0,
  buckleAmount = 0,
  concreteOpacity = 0.34,
  crackLevel = 0,
  spallLevel = 0,
  confinementGlow = 0,
  highlightHooks = false,
  showAngleArcOnTop = false,
  hideOuterCover = false,
}) => {
  const rebarTex = getRebarRibTexture();
  const concreteTex = getConcreteTexture();
  const crackedTex = getCrackedConcreteTexture();

  const barOff = 0.45;
  const halfCol = COLUMN_WORLD.COL_W * 0.5; // 0.78
  const coreW = 1.06;
  const corners: [number, number][] = [
    [-barOff, -barOff],
    [barOff, -barOff],
    [-barOff, barOff],
    [barOff, barOff],
  ];

  // 8 segmen per batang besi utama agar bisa melengkung keluar saat buckling
  const segs = 8;
  const rebarSegs = useMemo(() => Array.from({ length: segs }, (_, i) => i), []);

  // Serpihan beton rontok mengelupas dari selimut luar
  const spallChips = useMemo(
    () => [
      { pos: [-0.74, 2.6, 0.45] as Vec3, rot: [0.3, 0.2, 0.4], dir: [-1.1, -1.8, 0.8], sz: [0.22, 0.42, 0.34] as Vec3 },
      { pos: [0.76, 2.2, 0.38] as Vec3, rot: [-0.2, 0.4, -0.3], dir: [1.2, -2.0, 0.7], sz: [0.2, 0.38, 0.32] as Vec3 },
      { pos: [0.25, 2.8, 0.76] as Vec3, rot: [0.4, -0.3, 0.2], dir: [0.4, -2.2, 1.3], sz: [0.38, 0.44, 0.18] as Vec3 },
      { pos: [-0.35, 1.9, 0.76] as Vec3, rot: [-0.3, 0.1, 0.5], dir: [-0.5, -1.6, 1.2], sz: [0.35, 0.36, 0.18] as Vec3 },
      { pos: [0.76, 1.35, -0.32] as Vec3, rot: [0.2, -0.5, -0.4], dir: [1.15, -1.4, -0.4], sz: [0.2, 0.4, 0.34] as Vec3 },
      { pos: [-0.76, 1.45, -0.25] as Vec3, rot: [-0.4, 0.3, 0.2], dir: [-1.1, -1.45, -0.3], sz: [0.2, 0.42, 0.32] as Vec3 },
      { pos: [0.0, 2.35, -0.76] as Vec3, rot: [0.5, 0.2, -0.2], dir: [0.1, -1.9, -1.15], sz: [0.42, 0.4, 0.18] as Vec3 },
      { pos: [0.48, 0.95, 0.74] as Vec3, rot: [0.25, 0.4, -0.35], dir: [0.8, -1.0, 1.05], sz: [0.3, 0.32, 0.18] as Vec3 },
    ],
    [],
  );

  return (
    <group>
      {/* 4 Batang Besi Ulir Utama Vertikal */}
      {corners.map(([cx, cz], bIdx) => {
        const diagLen = Math.hypot(cx, cz) || 1;
        const nx = cx / diagLen;
        const nz = cz / diagLen;
        return (
          <group key={`main-rebar-${bIdx}`}>
            {rebarSegs.map((s) => {
              const t0 = s / segs;
              const t1 = (s + 1) / segs;
              const y0 = t0 * height;
              const y1 = t1 * height;
              // Profil buckling keluar maksimal di tengah kolom
              const b0 = Math.sin(Math.PI * t0) * buckleAmount * 0.56;
              const b1 = Math.sin(Math.PI * t1) * buckleAmount * 0.56;
              return (
                <RodSegment
                  key={`seg-${bIdx}-${s}`}
                  from={[cx + nx * b0, y0, cz + nz * b0]}
                  to={[cx + nx * b1, y1, cz + nz * b1]}
                  radius={0.068}
                  color={buckleAmount > 0.25 ? '#94A3B8' : V46_COLORS.rebarSteel}
                  map={rebarTex}
                  metalness={0.78}
                  roughness={0.32}
                />
              );
            })}
          </group>
        );
      })}

      {/* Deretan Cincin Besi Begel Sepanjang Kolom */}
      {Array.from({ length: stirrupCount }).map((_, idx) => {
        const frac = (idx + 0.6) / (stirrupCount + 0.2);
        const y = frac * height;
        // Cincin di zona tengah lebih terdampak buka saat buckling
        const midFactor = 0.4 + 0.6 * Math.sin(Math.PI * frac);
        const localOpen = openProgress * midFactor;
        const isTopRing = idx === stirrupCount - 1;
        return (
          <group key={`ring-${idx}`} position={[0, y, 0]}>
            <StirrupRing3D
              halfSize={0.52}
              radius={0.036}
              hookType={hookType}
              openProgress={localOpen}
              hookHighlight={highlightHooks}
              showAngleArc={showAngleArcOnTop && isTopRing}
            />
          </group>
        );
      })}

      {/* Inti Beton Dalam (Core) — tetap utuh pada tekukan 135°, bersinar saat confinement aktif */}
      <mesh position={[0, height * 0.5, 0]} receiveShadow>
        <boxGeometry args={[coreW, height * 0.96, coreW]} />
        <meshStandardMaterial
          map={crackLevel > 0.5 && hookType === '90' ? crackedTex : concreteTex}
          color={confinementGlow > 0.1 ? '#86EFAC' : V46_COLORS.concreteCore}
          emissive={confinementGlow > 0.1 ? V46_COLORS.ok : '#000000'}
          emissiveIntensity={confinementGlow * 0.35}
          transparent
          opacity={0.28 + confinementGlow * 0.18}
          roughness={0.85}
          depthWrite={false}
        />
      </mesh>

      {/* Selimut Beton Luar Semi-Transparan (mengelupas/rontok saat spallLevel > 0) */}
      {!hideOuterCover && spallLevel < 0.88 && (
        <mesh position={[0, height * 0.5, 0]}>
          <boxGeometry
            args={[
              COLUMN_WORLD.COL_W * (1 - spallLevel * 0.16),
              height * (1 - spallLevel * 0.08),
              COLUMN_WORLD.COL_D * (1 - spallLevel * 0.16),
            ]}
          />
          <meshStandardMaterial
            map={crackLevel > 0.25 ? crackedTex : concreteTex}
            color={crackLevel > 0.5 ? '#94A3B8' : V46_COLORS.concrete}
            transparent
            opacity={Math.max(0.05, concreteOpacity * (1 - spallLevel * 0.82))}
            roughness={0.82}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Garis retak 3D tegas di kulit selimut beton saat mulai retak */}
      {crackLevel > 0.12 && spallLevel < 0.92 && (
        <group>
          {[
            { pos: [0, height * 0.62, halfCol + 0.01] as Vec3, rot: [0, 0, 0.38] as Vec3, len: 1.15 },
            { pos: [-0.24, height * 0.38, halfCol + 0.01] as Vec3, rot: [0, 0, -0.45] as Vec3, len: 0.95 },
            { pos: [halfCol + 0.01, height * 0.54, 0.12] as Vec3, rot: [0.42, 0, 0] as Vec3, len: 1.05 },
            { pos: [-halfCol - 0.01, height * 0.48, -0.1] as Vec3, rot: [-0.36, 0, 0] as Vec3, len: 0.95 },
          ].map((cr, idx) => (
            <mesh key={`crack-${idx}`} position={cr.pos} rotation={cr.rot}>
              <boxGeometry args={[0.045, cr.len * Math.min(1, crackLevel * 1.2), 0.045]} />
              <meshBasicMaterial color="#18181B" transparent opacity={Math.min(0.9, crackLevel)} />
            </mesh>
          ))}
        </group>
      )}

      {/* Partikel/serpihan selimut beton rontok jatuh mengelupas */}
      {spallLevel > 0.05 && (
        <group>
          {spallChips.map((chip, idx) => {
            const p = Math.max(0, Math.min(1, spallLevel * 1.2 - idx * 0.05));
            const px = chip.pos[0] + chip.dir[0] * p;
            const py = Math.max(0.08, chip.pos[1] + chip.dir[1] * p * p);
            const pz = chip.pos[2] + chip.dir[2] * p;
            return (
              <mesh
                key={`spall-${idx}`}
                position={[px, py, pz]}
                rotation={[chip.rot[0] * (1 + p * 2.5), chip.rot[1] * (1 + p * 2), chip.rot[2]]}
                castShadow
              >
                <boxGeometry args={chip.sz} />
                <meshStandardMaterial map={crackedTex} color="#9CA3AF" roughness={0.9} />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};

/**
 * Blok cutaway pondasi sloof + lantai kerja kerikil + strata tanah dalam + gelombang gempa.
 */
export const CutawayGround3D: React.FC<{
  frame: number;
  shakeX?: number;
  seismicWaveIntensity?: number;
}> = ({ frame, shakeX = 0, seismicWaveIntensity = 0 }) => {
  const soilTex = getSoilTexture();
  const gravelTex = getGravelTexture();
  const concreteTex = getConcreteTexture();

  const W = COLUMN_WORLD.GROUND_W;
  const D = COLUMN_WORLD.GROUND_D;
  const footingY = -COLUMN_WORLD.FOOTING_H * 0.5;
  const gravelY = -COLUMN_WORLD.FOOTING_H - COLUMN_WORLD.GRAVEL_H * 0.5;
  const soilY = -COLUMN_WORLD.FOOTING_H - COLUMN_WORLD.GRAVEL_H - COLUMN_WORLD.SOIL_H * 0.5;

  // Gelombang seismik oranye-merah merambat di lapisan tanah bawah
  const waveDots = useMemo(() => Array.from({ length: 28 }, (_, i) => i), []);

  return (
    <group position={[shakeX, 0, 0]}>
      {/* 1. Lantai / Sloof Beton Bertulang Atas */}
      <mesh position={[0, footingY, 0]} castShadow receiveShadow>
        <boxGeometry args={[W, COLUMN_WORLD.FOOTING_H, D]} />
        <meshStandardMaterial map={concreteTex} roughness={0.86} />
      </mesh>
      {/* Pelat pedestal dudukan kolom */}
      <mesh position={[0, 0.09, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.35, 0.18, 2.35]} />
        <meshStandardMaterial map={concreteTex} color="#A6ACB5" roughness={0.84} />
      </mesh>

      {/* 2. Lapisan Pasir Urug / Kerikil Padat */}
      <mesh position={[0, gravelY, 0]} receiveShadow>
        <boxGeometry args={[W, COLUMN_WORLD.GRAVEL_H, D]} />
        <meshStandardMaterial map={gravelTex} roughness={0.94} />
      </mesh>

      {/* 3. Blok Strata Tanah Dalam (mengisi bagian bawah frame secara proporsional) */}
      <mesh position={[0, soilY, 0]} receiveShadow>
        <boxGeometry args={[W, COLUMN_WORLD.SOIL_H, D]} />
        <meshStandardMaterial map={soilTex} roughness={0.96} />
      </mesh>

      {/* 4. Partikel Gelombang Seismik Gempa di Penampang Depan Tanah */}
      {seismicWaveIntensity > 0.05 && (
        <group>
          {waveDots.map((i) => {
            const phase = ((i / waveDots.length + frame * 0.022) % 1);
            const wx = -W * 0.46 + phase * (W * 0.92);
            const wy = soilY + Math.sin(wx * 1.45 + frame * 0.35) * 0.55 + ((i % 3) - 1) * 0.48;
            const pulse = 0.55 + 0.45 * Math.sin(frame * 0.3 + i);
            return (
              <mesh key={`sw-${i}`} position={[wx, wy, D * 0.5 + 0.06]}>
                <sphereGeometry args={[0.095, 8, 8]} />
                <meshBasicMaterial
                  color={i % 2 === 0 ? V46_COLORS.seismic : V46_COLORS.danger}
                  transparent
                  opacity={Math.min(1, seismicWaveIntensity * pulse)}
                />
              </mesh>
            );
          })}
          {/* Garis gelombang seismik bercahaya */}
          <mesh position={[0, soilY + 0.25, D * 0.5 + 0.04]}>
            <boxGeometry args={[W * 0.92, 0.06, 0.04]} />
            <meshBasicMaterial color={V46_COLORS.amber} transparent opacity={seismicWaveIntensity * 0.45} />
          </mesh>
        </group>
      )}
    </group>
  );
};

/**
 * Model 3D Alat Tekuk Besi Begel Manual (Pelat Baja Kokoh + Pin Ukur + Tuas Engkol + Besi Begel 135°).
 */
export const RebarBender3D: React.FC<{
  bendAngleDeg?: number; // 0..135 derajat tekukan aktif
  showFinishedStack?: boolean;
  showWorkbench?: boolean;
  glow135Indicator?: boolean;
}> = ({
  bendAngleDeg = 135,
  showFinishedStack = true,
  showWorkbench = true,
  glow135Indicator = true,
}) => {
  const plateTex = getSteelPlateTexture();
  const rebarTex = getRebarRibTexture();
  const woodTex = getWoodBenchTexture();

  const rad = THREE.MathUtils.degToRad(Math.max(0, Math.min(142, bendAngleDeg)));
  // Pusat pin tekuk di (0, 0.22, 0)
  // Batang besi masuk dari kiri (-X) melewati mandrel (0,0,0), lalu ujung kanan ditekuk ke sudut `rad`
  const fixedLen = 1.65;
  const bendArmLen = 0.92;
  const bendEndX = Math.cos(rad) * bendArmLen;
  const bendEndZ = -Math.sin(rad) * bendArmLen; // berputar berlawanan jarum jam di bidang XZ

  // Posisi tuas engkol berputar mengikuti sudut tekukan
  const leverSwing = rad;

  return (
    <group>
      {/* Meja kerja kayu proyek (opsional, disembunyikan saat turntable CTA) */}
      {showWorkbench && (
        <group position={[0, -0.26, 0]}>
          <mesh receiveShadow castShadow>
            <boxGeometry args={[4.8, 0.34, 3.4]} />
            <meshStandardMaterial map={woodTex} roughness={0.82} />
          </mesh>
          {/* Kaki meja kerja */}
          {[
            [-2.0, -0.95, -1.3],
            [2.0, -0.95, -1.3],
            [-2.0, -0.95, 1.3],
            [2.0, -0.95, 1.3],
          ].map((lp, idx) => (
            <mesh key={`leg-${idx}`} position={lp as Vec3} castShadow>
              <boxGeometry args={[0.24, 1.6, 0.24]} />
              <meshStandardMaterial color="#5C3A1E" roughness={0.88} />
            </mesh>
          ))}
        </group>
      )}

      {/* Pelat Dasar Baja Tebal Alat Tekuk Besi */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.55, 0.16, 1.85]} />
        <meshStandardMaterial map={plateTex} metalness={0.68} roughness={0.35} />
      </mesh>
      {/* Bevel pinggir amber pelindung pelat */}
      <mesh position={[0, 0.085, 0.9]} castShadow>
        <boxGeometry args={[2.55, 0.025, 0.06]} />
        <meshStandardMaterial color={V46_COLORS.amber} metalness={0.4} roughness={0.4} />
      </mesh>

      {/* 4 Baut Pengunci Pelat Baja */}
      {[
        [-1.08, 0.11, -0.74],
        [1.08, 0.11, -0.74],
        [-1.08, 0.11, 0.74],
        [1.08, 0.11, 0.74],
      ].map((bp, i) => (
        <mesh key={`bolt-${i}`} position={bp as Vec3} castShadow>
          <cylinderGeometry args={[0.075, 0.075, 0.07, 6]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.85} roughness={0.22} />
        </mesh>
      ))}

      {/* Garis Penunjuk Sudut 90° & 135° di Atas Pelat Baja */}
      <mesh position={[0, 0.085, -0.38]}>
        <boxGeometry args={[0.035, 0.01, 0.76]} />
        <meshBasicMaterial color={V46_COLORS.amber} />
      </mesh>
      <mesh position={[-0.28, 0.085, -0.28]} rotation={[0, Math.PI / 4, 0]}>
        <boxGeometry args={[0.04, 0.012, 0.84]} />
        <meshBasicMaterial color={V46_COLORS.ok} />
      </mesh>
      {glow135Indicator && bendAngleDeg >= 120 && (
        <mesh position={[0, 0.095, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.28, 0.56, 28, 1, 0, THREE.MathUtils.degToRad(135)]} />
          <meshBasicMaterial color={V46_COLORS.ok} transparent opacity={0.62} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* As Mandrel Tekuk Tengah + Bushing Baja */}
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.16, 0.28, 20]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.88} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.37, 0]} castShadow>
        <cylinderGeometry args={[0.095, 0.095, 0.06, 16]} />
        <meshStandardMaterial color={V46_COLORS.amber} metalness={0.65} roughness={0.3} />
      </mesh>

      {/* Deretan Pin Penahan Besi & Pin Pengatur Ukuran */}
      <mesh position={[-0.58, 0.21, -0.14]} castShadow>
        <cylinderGeometry args={[0.075, 0.075, 0.26, 16]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.86} roughness={0.22} />
      </mesh>
      <mesh position={[-0.95, 0.2, 0.16]} castShadow>
        <cylinderGeometry args={[0.065, 0.065, 0.24, 16]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.82} roughness={0.25} />
      </mesh>

      {/* Tuas Engkol Penekuk Berputar di Sekitar Mandrel */}
      <group position={[0, 0.18, 0]} rotation={[0, leverSwing, 0]}>
        {/* Cincin pivot tuas */}
        <mesh position={[0, 0, 0]} castShadow>
          <cylinderGeometry args={[0.23, 0.23, 0.12, 20]} />
          <meshStandardMaterial color="#475569" metalness={0.78} roughness={0.28} />
        </mesh>
        {/* Pin roller penekan batang besi */}
        <mesh position={[0.28, 0.06, 0.11]} castShadow>
          <cylinderGeometry args={[0.062, 0.062, 0.22, 16]} />
          <meshStandardMaterial color={V46_COLORS.amber} metalness={0.7} roughness={0.25} />
        </mesh>
        {/* Lengan tuas pipa baja panjang */}
        <mesh position={[0.92, 0.04, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.055, 0.065, 1.55, 14]} />
          <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.3} />
        </mesh>
        {/* Grip pegangan karet amber-hitam anti-slip */}
        <mesh position={[1.55, 0.04, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.088, 0.088, 0.58, 16]} />
          <meshStandardMaterial color={V46_COLORS.amber} roughness={0.55} metalness={0.1} />
        </mesh>
        <mesh position={[1.82, 0.04, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.092, 0.092, 0.08, 16]} />
          <meshStandardMaterial color="#0F172A" roughness={0.65} />
        </mesh>
      </group>

      {/* Batang Besi Begel yang Sedang Ditekuk di Alat */}
      <group position={[0, 0.22, 0.02]}>
        {/* Bagian lurus di antara pin */}
        <RodSegment
          from={[-fixedLen, 0, 0]}
          to={[0, 0, 0]}
          radius={0.046}
          color="#94A3B8"
          map={rebarTex}
          metalness={0.78}
          roughness={0.3}
        />
        {/* Bagian ujung yang membengkok mulus hingga 135° */}
        <RodSegment
          from={[0, 0, 0]}
          to={[bendEndX, 0, bendEndZ]}
          radius={0.046}
          color={bendAngleDeg >= 120 ? V46_COLORS.ok : '#94A3B8'}
          emissive={bendAngleDeg >= 120 ? V46_COLORS.ok : '#000000'}
          emissiveIntensity={bendAngleDeg >= 120 ? 0.35 : 0}
          metalness={0.76}
          roughness={0.28}
        />
        <mesh position={[0, 0, 0]} castShadow>
          <sphereGeometry args={[0.052, 10, 10]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.8} roughness={0.28} />
        </mesh>
      </group>

      {/* Tumpukan Cincin Begel 135° Jadi di Samping Alat */}
      {showFinishedStack && (
        <group position={[-1.45, 0.14, 0.85]} scale={0.68}>
          {[0, 0.09, 0.18].map((sy, idx) => (
            <group key={`done-ring-${idx}`} position={[0, sy, 0]}>
              <StirrupRing3D
                halfSize={0.48}
                radius={0.036}
                hookType="135"
                color={idx === 2 ? V46_COLORS.amber2 : '#94A3B8'}
                hookHighlight={idx === 2}
              />
            </group>
          ))}
        </group>
      )}
    </group>
  );
};
