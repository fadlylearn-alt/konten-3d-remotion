import React from 'react';
import * as THREE from 'three';
import { Easing, interpolate, spring } from 'remotion';
import { ColumnCutaway3D, CutawayGround3D, RebarBender3D, StirrupRing3D } from './BegelAndBender3D';
import { getConcreteTexture, V46_COLORS } from './textures';
import { COLUMN_WORLD, V46_CUES, V46_SCENES } from './timeline';

const FPS = 30;

const ease = (frame: number, from: number, to: number, a = 0, b = 1) =>
  interpolate(frame, [from, to], [a, b], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

const spr = (frame: number, start: number, damping = 13, stiffness = 155) =>
  frame < start
    ? 0
    : spring({
        frame: frame - start,
        fps: FPS,
        config: { damping, stiffness, mass: 0.85 },
      });

export const World46: React.FC<{ frame: number }> = ({ frame }) => {
  const concreteTex = getConcreteTexture();

  const inS1 = frame < V46_SCENES.S1_HOOK.end;
  const inS3 = frame >= V46_SCENES.S3_SELIMUT.start && frame < V46_SCENES.S3_SELIMUT.end;
  const inS4 = frame >= V46_SCENES.S4_BEGEL90.start && frame < V46_SCENES.S4_BEGEL90.end;
  const inS5 = frame >= V46_SCENES.S5_KUNCI135.start && frame < V46_SCENES.S5_KUNCI135.end;
  const inS6 = frame >= V46_SCENES.S6_ALAT_TEKUK.start && frame < V46_SCENES.S6_ALAT_TEKUK.end;
  const inS7 = frame >= V46_SCENES.S7_RESULT.start && frame < V46_CUES.CTA_START;

  // Scene 1: dua kolom berdampingan (90° SALAH vs 135° STANDAR SNI)
  const s1Open90 = inS1 ? ease(frame, 85, 225, 0, 0.55) : 0;
  const s1Buckle90 = inS1 ? ease(frame, 125, 235, 0, 0.45) : 0;
  const s1Shake = inS1 && frame > 80 ? Math.sin(frame * 0.85) * 0.055 * ease(frame, 80, 140) : 0;

  // Scene 3: gempa lateral mengoyak selimut beton luar
  const s3Progress = inS3 ? ease(frame, V46_SCENES.S3_SELIMUT.start, V46_SCENES.S3_SELIMUT.end - 15) : 0;
  const s3Shake = inS3 ? Math.sin((frame - V46_SCENES.S3_SELIMUT.start) * 0.92) * 0.12 * (0.4 + s3Progress * 0.6) : 0;
  const s3Crack = inS3 ? ease(frame, V46_SCENES.S3_SELIMUT.start + 15, V46_CUES.S3_CRACK + 45) : 0;
  const s3Spall = inS3 ? ease(frame, V46_CUES.S3_CRACK + 10, V46_SCENES.S3_SELIMUT.end - 18) : 0;

  // Scene 4: begel 90° terbuka lebar (spring burst) -> besi utama buckling keluar
  const s4Open = inS4 ? Math.min(1, spr(frame, V46_CUES.S4_OPEN, 10, 165)) : 0;
  const s4Buckle = inS4 ? ease(frame, V46_CUES.S4_OPEN + 14, V46_SCENES.S4_BEGEL90.end - 25) : 0;
  const s4Shake = inS4 ? Math.sin(frame * 0.95) * 0.075 : 0;

  // Scene 5: begel 135° mengunci inti beton (confinement glow + busur 135°)
  const s5Lock = inS5 ? Math.min(1, spr(frame, V46_CUES.S5_LOCK, 14, 150)) : 0;
  const s5Pulse = inS5 ? 0.65 + Math.sin(frame * 0.22) * 0.35 : 0;
  const s5Shake = inS5 ? Math.sin(frame * 0.85) * 0.045 : 0;

  // Scene 6: alat tekuk besi begel membengkokkan besi 0° -> 135°
  const s6BendEase = inS6 ? ease(frame, V46_CUES.S6_BEND_START, V46_CUES.S6_BEND_END) : 0;
  const s6BendAngle = s6BendEase * 135;

  // Scene 7A: kolom bangunan berdiri kokoh saat gelombang gempa melintas di tanah bawah
  const s7Shake = inS7 ? Math.sin(frame * 0.78) * 0.075 : 0;

  // Posisi getar tanah bawah sesuai scene aktif
  const groundShakeX = inS1
    ? s1Shake
    : inS3
    ? s3Shake
    : inS4
    ? s4Shake
    : inS5
    ? s5Shake
    : inS7
    ? s7Shake
    : 0;

  const seismicWave = inS1
    ? frame > 80
      ? 0.55
      : 0.15
    : inS3 || inS4 || inS5 || inS7
    ? 0.92
    : 0;

  return (
    <group>
      {/* Blok cutaway pondasi & strata tanah dalam (selalu mengisi bagian bawah frame) */}
      <CutawayGround3D frame={frame} shakeX={groundShakeX} seismicWaveIntensity={seismicWave} />

      {/* ============================================================ */}
      {/* SCENE 1: Hook — 90° (SALAH) vs 135° (STANDAR SNI)           */}
      {/* ============================================================ */}
      {inS1 && (
        <group position={[s1Shake, 0.18, 0]}>
          {/* Kolom Kiri: Begel 90° (SALAH) */}
          <group position={[-1.25, 0, 0.1]}>
            <ColumnCutaway3D
              height={3.25}
              hookType="90"
              stirrupCount={6}
              openProgress={s1Open90}
              buckleAmount={s1Buckle90}
              concreteOpacity={0.32}
              crackLevel={s1Open90 * 0.9}
              spallLevel={s1Buckle90 * 0.4}
              highlightHooks
              showAngleArcOnTop
            />
          </group>

          {/* Kolom Kanan: Begel 135° (STANDAR SNI) */}
          <group position={[1.25, 0, -0.1]}>
            <ColumnCutaway3D
              height={3.25}
              hookType="135"
              stirrupCount={6}
              openProgress={0}
              buckleAmount={0}
              concreteOpacity={0.32}
              confinementGlow={0.62}
              highlightHooks
              showAngleArcOnTop
            />
          </group>
        </group>
      )}

      {/* ============================================================ */}
      {/* SCENE 3: Langkah 1 — Selimut Beton Luar Retak & Rontok       */}
      {/* ============================================================ */}
      {inS3 && (
        <group position={[s3Shake, 0.18, 0]}>
          <ColumnCutaway3D
            height={3.5}
            hookType="135"
            stirrupCount={7}
            concreteOpacity={0.44}
            crackLevel={s3Crack}
            spallLevel={s3Spall}
          />
        </group>
      )}

      {/* ============================================================ */}
      {/* SCENE 4: Langkah 2 — Penampang Begel 90° Terbuka & Buckling  */}
      {/* ============================================================ */}
      {inS4 && (
        <group position={[s4Shake, 0.18, 0]}>
          <ColumnCutaway3D
            height={2.85}
            hookType="90"
            stirrupCount={5}
            openProgress={s4Open}
            buckleAmount={s4Buckle}
            hideOuterCover
            highlightHooks
            showAngleArcOnTop
          />

          {/* Panah tekanan inti beton mendorong kait 90° terbuka keluar */}
          {s4Open > 0.15 &&
            [
              { pos: [0.68, 2.42, 0.68] as [number, number, number], rotY: -Math.PI / 4 },
              { pos: [-0.68, 1.55, 0.68] as [number, number, number], rotY: Math.PI / 4 },
              { pos: [0.68, 1.55, -0.68] as [number, number, number], rotY: (-3 * Math.PI) / 4 },
            ].map((arr, idx) => (
              <group key={`s4-arr-${idx}`} position={arr.pos} rotation={[0, arr.rotY, -Math.PI / 2]}>
                <mesh>
                  <cylinderGeometry args={[0.04, 0.04, 0.34, 10]} />
                  <meshBasicMaterial color={V46_COLORS.danger} />
                </mesh>
                <mesh position={[0, 0.22, 0]}>
                  <coneGeometry args={[0.1, 0.2, 10]} />
                  <meshBasicMaterial color={V46_COLORS.danger} />
                </mesh>
              </group>
            ))}

          {/* Serpihan selimut beton bekas rontok di sekitar pedestal */}
          {[
            [-0.95, 0.08, 0.72],
            [0.88, 0.08, 0.85],
            [-0.62, 0.08, -0.92],
            [1.02, 0.08, -0.54],
          ].map((dp, i) => (
            <mesh key={`debris-${i}`} position={dp as [number, number, number]} rotation={[0.2, i * 0.8, 0.15]} castShadow>
              <boxGeometry args={[0.28, 0.12, 0.24]} />
              <meshStandardMaterial map={concreteTex} color="#8B929B" roughness={0.9} />
            </mesh>
          ))}
        </group>
      )}

      {/* ============================================================ */}
      {/* SCENE 5: Langkah 3 — Penampang Begel 135° Mengunci Inti      */}
      {/* ============================================================ */}
      {inS5 && (
        <group position={[s5Shake, 0.18, 0]}>
          <ColumnCutaway3D
            height={2.85}
            hookType="135"
            stirrupCount={5}
            openProgress={0}
            buckleAmount={0}
            hideOuterCover
            confinementGlow={0.45 + s5Lock * 0.45 * s5Pulse}
            highlightHooks
            showAngleArcOnTop
          />

          {/* Cincin pendar confinement (pengekangan inti) hijau di penampang atas */}
          <mesh position={[0, 2.52, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.56, 0.66, 36]} />
            <meshBasicMaterial
              color={V46_COLORS.ok}
              transparent
              opacity={0.35 + s5Lock * 0.45 * s5Pulse}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Panah gaya penahan ke dalam di sudut kait 135° */}
          {s5Lock > 0.2 && (
            <group position={[0.42, 2.52, 0.42]} rotation={[0, Math.PI / 4, Math.PI / 2]}>
              <mesh>
                <cylinderGeometry args={[0.036, 0.036, 0.3, 10]} />
                <meshBasicMaterial color={V46_COLORS.ok} />
              </mesh>
              <mesh position={[0, 0.2, 0]}>
                <coneGeometry args={[0.095, 0.18, 10]} />
                <meshBasicMaterial color={V46_COLORS.ok} />
              </mesh>
            </group>
          )}
        </group>
      )}

      {/* ============================================================ */}
      {/* SCENE 6: Langkah 4 — Animasi Model 3D Alat Tekuk Besi Begel  */}
      {/* ============================================================ */}
      {inS6 && (
        <group position={[0, 1.32, 0]}>
          <RebarBender3D
            bendAngleDeg={s6BendAngle}
            showFinishedStack
            showWorkbench
            glow135Indicator
          />
        </group>
      )}

      {/* ============================================================ */}
      {/* SCENE 7A: Hasil — Kolom Struktur Bangunan Berdiri Kokoh      */}
      {/* ============================================================ */}
      {inS7 && (
        <group position={[s7Shake * 0.35, 0.18, 0]}>
          {/* Kolom struktur utama berdiri tegak dengan begel 135° */}
          <ColumnCutaway3D
            height={COLUMN_WORLD.COL_H}
            hookType="135"
            stirrupCount={7}
            openProgress={0}
            buckleAmount={0}
            concreteOpacity={0.35}
            confinementGlow={0.55}
            highlightHooks
          />

          {/* Kepala Balok Atas (Beam-Column Joint) sebagai konteks struktur rumah */}
          <mesh position={[0, COLUMN_WORLD.COL_H + 0.26, 0]} castShadow receiveShadow>
            <boxGeometry args={[4.4, 0.52, 1.72]} />
            <meshStandardMaterial map={concreteTex} color="#A6ACB5" transparent opacity={0.86} roughness={0.84} />
          </mesh>
          {/* Tulangan balok atas menembus joint kolom */}
          {[-0.45, 0.45].map((bz, idx) => (
            <mesh key={`beam-bar-${idx}`} position={[0, COLUMN_WORLD.COL_H + 0.26, bz]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.048, 0.048, 4.5, 10]} />
              <meshStandardMaterial color={V46_COLORS.rebarSteel} metalness={0.78} roughness={0.32} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* CTA Affiliate Turntable 3D: Alat Tekuk Besi Begel + Cincin 135°    */
/* ------------------------------------------------------------------ */
export const ProductTurntable46: React.FC<{ frame: number }> = ({ frame }) => {
  const spin = frame * 0.025;
  return (
    <group>
      {/* Cincin pedestal glow amber & hijau SNI */}
      <mesh position={[0, 1.88, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.45, 0.036, 10, 64]} />
        <meshStandardMaterial
          color={V46_COLORS.amber}
          emissive={V46_COLORS.amber}
          emissiveIntensity={0.95}
          roughness={0.25}
        />
      </mesh>
      <mesh position={[0, 1.84, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.85, 0.024, 8, 64]} />
        <meshStandardMaterial
          color={V46_COLORS.ok}
          emissive={V46_COLORS.ok}
          emissiveIntensity={0.75}
          roughness={0.35}
          transparent
          opacity={0.7}
        />
      </mesh>

      {/* Turntable Alat Tekuk Besi Begel + Cincin Begel 135° berputar elegan di atas-tengah */}
      <group position={[0, 2.15, 0]} rotation={[0.32, spin, 0]} scale={0.92}>
        <RebarBender3D
          bendAngleDeg={135}
          showFinishedStack
          showWorkbench={false}
          glow135Indicator
        />
        {/* Cincin Begel 135° Hero mengambang tipis di depan alat untuk menonjolkan hasil tekukan */}
        <group position={[1.15, 0.45, 0.75]} rotation={[0.35, -0.3, 0]} scale={0.85}>
          <StirrupRing3D
            halfSize={0.5}
            radius={0.04}
            hookType="135"
            color={V46_COLORS.amber2}
            hookHighlight
            showAngleArc
          />
        </group>
      </group>
    </group>
  );
};
