import React, { useMemo } from 'react';
import * as THREE from 'three';
import { DECK_BASE_Y, DECK_HEIGHT, DECK_WIDTH_Z, HERO_PIER_X } from './constants';
import {
  getHydraulicSteelTexture,
  getOrthotropicSteelDeckTexture,
  getSlipformConcreteTexture,
  getTeflonPadTexture,
  V71_COLORS,
} from './textures';

/**
 * HERO SCENE 3 — True Front-Open Cutaway Unit Penggeser Hidrolik (Hydraulic Translator)
 * Benchmark kualitas mekanis setara ep68 (Hyatt Regency Box Beam Cutaway).
 *
 * Siklus mekanis 4 langkah berulang presisi (+60 cm per siklus):
 *  0.00 -> 0.25 : Silinder vertikal mengangkat baji pengangkat & dek baja (+0.32 unit)
 *  0.25 -> 0.65 : Silinder horizontal mendorong dek baja meluncur maju ke +X (+1.45 unit)
 *  0.65 -> 0.82 : Silinder vertikal turun, dek bertumpu mantap di bantalan teflon tetap
 *  0.82 -> 1.00 : Silinder horizontal menarik mundur ke posisi awal untuk siklus berikutnya!
 */
export const HydraulicTranslatorHero3D: React.FC<{
  frame: number;
  visibleMix: number;
  cutawayMix: number;
  /** Progress siklus lokal 0..1 */
  cyclePhase: number;
  /** Jumlah kumulatif offset maju agar dek tampak benar-benar berjalan bertahap */
  stepIndex: number;
}> = ({ frame, visibleMix, cutawayMix, cyclePhase, stepIndex }) => {
  const concreteTex = useMemo(() => getSlipformConcreteTexture(), []);
  const deckTex = useMemo(() => getOrthotropicSteelDeckTexture(), []);
  const redSteelTex = useMemo(() => getHydraulicSteelTexture(V71_COLORS.hydRed), []);
  const yellowSteelTex = useMemo(() => getHydraulicSteelTexture(V71_COLORS.hydYellow), []);
  const teflonTex = useMemo(() => getTeflonPadTexture(), []);

  if (visibleMix <= 0.02) return null;

  // Hitung gerak mekanis 4 langkah dari cyclePhase (0..1)
  let liftT = 0; // 0 = di bawah, 1 = mengangkat dek +0.34
  let pushT = 0; // 0 = posisi awal, 1 = terdorong penuh +1.55 (+60 CM)
  let phaseLabel: 'lift' | 'push' | 'lower' | 'retract' = 'lift';

  if (cyclePhase < 0.25) {
    liftT = THREE.MathUtils.smoothstep(cyclePhase, 0.0, 0.22);
    pushT = 0;
    phaseLabel = 'lift';
  } else if (cyclePhase < 0.65) {
    liftT = 1;
    pushT = THREE.MathUtils.smoothstep(cyclePhase, 0.25, 0.62);
    phaseLabel = 'push';
  } else if (cyclePhase < 0.82) {
    liftT = 1 - THREE.MathUtils.smoothstep(cyclePhase, 0.65, 0.80);
    pushT = 1;
    phaseLabel = 'lower';
  } else {
    liftT = 0;
    pushT = 1 - THREE.MathUtils.smoothstep(cyclePhase, 0.82, 0.98);
    phaseLabel = 'retract';
  }

  const liftY = liftT * 0.34;
  const deckSlideX = pushT * 1.55;
  // Tekstur dek ikut bergeser halus setiap siklus selesai sehingga terasa maju terus!
  const deckTileOffset = ((stepIndex * 0.16 + pushT * 0.16) % 1);
  deckTex.offset.set(-deckTileOffset, 0);

  const frontCoverOpacity = Math.max(0, 1 - cutawayMix);
  const frontCoverSlideZ = cutawayMix * 1.4;
  const pulse = 0.72 + Math.sin(frame * 0.32) * 0.28;

  // Posisi Z bidang depan menghadap kamera (+Z)
  const frontZ = DECK_WIDTH_Z * 0.5 - 0.18;

  return (
    <group position={[HERO_PIER_X, DECK_BASE_Y, 0]}>
      {/* ============ KEPALA BETON PILAR P3 (TRUE FRONT-OPEN CAP) ============ */}
      <mesh position={[0, -0.58, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.4, 1.16, DECK_WIDTH_Z + 0.4]} />
        <meshStandardMaterial
          map={concreteTex}
          color={V71_COLORS.concreteMain}
          roughness={0.76}
          transparent={visibleMix < 0.99}
          opacity={visibleMix}
        />
      </mesh>
      {/* Pelat baja jangkar tebal & baut hex di puncak pilar */}
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <boxGeometry args={[6.0, 0.14, DECK_WIDTH_Z - 0.1]} />
        <meshStandardMaterial color={V71_COLORS.hydDark} roughness={0.44} metalness={0.68} />
      </mesh>
      {[-2.5, -1.25, 0, 1.25, 2.5].map((bx) => (
        <mesh key={`bolt-${bx}`} position={[bx, 0.16, frontZ + 0.06]}>
          <cylinderGeometry args={[0.11, 0.11, 0.12, 6]} />
          <meshStandardMaterial color={V71_COLORS.chromePiston} metalness={0.85} roughness={0.22} />
        </mesh>
      ))}

      {/* ============ RANGKA DASAR & REL BAJA PENGGESER (FIXED FRAME) ============ */}
      <mesh position={[0, 0.28, -0.6]} receiveShadow castShadow>
        <boxGeometry args={[5.8, 0.34, DECK_WIDTH_Z - 1.4]} />
        <meshStandardMaterial map={yellowSteelTex} roughness={0.4} metalness={0.6} />
      </mesh>
      {/* Dinding belakang gelap kontras tinggi agar silinder & teflon sangat menonjol */}
      <mesh position={[0, 0.95, 1.1]}>
        <boxGeometry args={[5.6, 1.45, 0.22]} />
        <meshStandardMaterial color="#0F172A" roughness={0.65} metalness={0.45} />
      </mesh>

      {/* ============ BANTALAN GESER TEFLON (PTFE) PUTIH SUPER LICIN ============ */}
      {[-1.55, 1.55].map((tx) => (
        <group key={`teflon-${tx}`} position={[tx, 0.38, frontZ - 0.72]}>
          {/* Rumah baja penahan bantalan */}
          <mesh>
            <boxGeometry args={[1.65, 0.28, 1.55]} />
            <meshStandardMaterial color={V71_COLORS.hydSteel} roughness={0.38} metalness={0.66} />
          </mesh>
          {/* Lapisan PTFE / TEFLON Putih Kebiruan Berkilau di atasnya */}
          <mesh position={[0, 0.17, 0]}>
            <boxGeometry args={[1.56, 0.09, 1.48]} />
            <meshStandardMaterial
              map={teflonTex}
              color={V71_COLORS.teflonWhite}
              emissive="#38BDF8"
              emissiveIntensity={phaseLabel === 'push' ? 0.32 * pulse : 0.08}
              roughness={0.14}
              metalness={0.18}
            />
          </mesh>
        </group>
      ))}

      {/* ============ 2 SILINDER HIDROLIK VERTIKAL + BAJI PENGANGKAT ============ */}
      {[-1.25, 1.25].map((vx) => (
        <group key={`vlift-${vx}`} position={[vx, 0.22, frontZ - 0.65]}>
          {/* Tabung silinder hidrolik merah industri */}
          <mesh position={[0, 0.36, 0]} castShadow>
            <cylinderGeometry args={[0.30, 0.34, 0.72, 16]} />
            <meshStandardMaterial map={redSteelTex} roughness={0.34} metalness={0.58} />
          </mesh>
          {/* Ring segel atas kuning */}
          <mesh position={[0, 0.72, 0]}>
            <cylinderGeometry args={[0.33, 0.33, 0.09, 16]} />
            <meshStandardMaterial color={V71_COLORS.hydYellow} roughness={0.36} metalness={0.52} />
          </mesh>
          {/* Batang piston krom mengilap (naik saat liftT = 1) */}
          <mesh position={[0, 0.78 + liftY * 0.55, 0]} castShadow>
            <cylinderGeometry args={[0.17, 0.17, 0.56 + liftY, 14]} />
            <meshStandardMaterial color={V71_COLORS.chromePiston} roughness={0.16} metalness={0.92} />
          </mesh>
          {/* Baji Pengangkat (Lifting Wedge Shoe) berpelapis teflon */}
          <group position={[deckSlideX * 0.15, 0.92 + liftY, 0]}>
            <mesh castShadow>
              <boxGeometry args={[1.18, 0.24, 1.38]} />
              <meshStandardMaterial color={V71_COLORS.wedgeSteel} roughness={0.32} metalness={0.75} />
            </mesh>
            <mesh position={[0, 0.14, 0]}>
              <boxGeometry args={[1.12, 0.07, 1.32]} />
              <meshStandardMaterial
                map={teflonTex}
                color={V71_COLORS.teflonWhite}
                roughness={0.12}
                metalness={0.15}
              />
            </mesh>
          </group>
        </group>
      ))}

      {/* ============ 2 SILINDER HIDROLIK HORIZONTAL (PENDORONG +60 CM!) ============ */}
      <group position={[-2.55, 0.98, frontZ - 0.52]}>
        {/* Dudukan blok jangkar kiri tetap */}
        <mesh position={[-0.22, 0, 0]} castShadow>
          <boxGeometry args={[0.62, 0.86, 1.4]} />
          <meshStandardMaterial color={V71_COLORS.hydDark} roughness={0.44} metalness={0.68} />
        </mesh>
        {/* Tabung silinder pendorong horizontal kuning industri */}
        <mesh position={[0.72, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.26, 0.28, 1.55, 16]} />
          <meshStandardMaterial map={yellowSteelTex} roughness={0.32} metalness={0.58} />
        </mesh>
        {/* Piston krom panjang mendorong ke kanan (+X) */}
        <mesh
          position={[1.55 + deckSlideX * 0.5, 0, 0]}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[0.13, 0.13, 1.15 + deckSlideX, 14]} />
          <meshStandardMaterial color={V71_COLORS.chromePiston} roughness={0.14} metalness={0.94} />
        </mesh>
        {/* Sepatu pendorong (Push Ram) menempel di bawah dek baja */}
        <mesh position={[2.22 + deckSlideX, 0.16 + liftY * 0.65, 0]} castShadow>
          <boxGeometry args={[0.42, 0.62, 1.25]} />
          <meshStandardMaterial map={redSteelTex} roughness={0.36} metalness={0.55} />
        </mesh>
      </group>

      {/* Pipa tekanan fluida hidrolik melengkung kecil di sisi kiri */}
      <mesh position={[-1.92, 0.56, frontZ - 0.35]} rotation={[0, 0, 0.55]}>
        <cylinderGeometry args={[0.045, 0.045, 1.05, 8]} />
        <meshStandardMaterial color="#38BDF8" roughness={0.3} metalness={0.5} />
      </mesh>

      {/* ============ PENAMPANG DEK BAJA ORTHOTROPIC (TRUE FRONT-OPEN CUTAWAY!) ============ */}
      <group position={[deckSlideX, 1.38 + liftY, 0]}>
        {/* Dinding belakang gelap dalam kotak dek */}
        <mesh position={[0, DECK_HEIGHT * 0.5, -0.4]}>
          <boxGeometry args={[14.0, DECK_HEIGHT, DECK_WIDTH_Z - 1.2]} />
          <meshStandardMaterial color="#243040" roughness={0.52} metalness={0.62} />
        </mesh>
        {/* Pelat bawah dek (berkilau menyentuh bantalan teflon!) */}
        <mesh position={[0, 0.09, 0]} castShadow receiveShadow>
          <boxGeometry args={[14.0, 0.18, DECK_WIDTH_Z * 0.92]} />
          <meshStandardMaterial map={deckTex} color="#CBD5E1" roughness={0.28} metalness={0.78} />
        </mesh>
        {/* Pelat atas dek jalan tol */}
        <mesh position={[0, DECK_HEIGHT - 0.08, 0]} castShadow receiveShadow>
          <boxGeometry args={[14.0, 0.18, DECK_WIDTH_Z]} />
          <meshStandardMaterial map={deckTex} color={V71_COLORS.deckSteel} roughness={0.34} metalness={0.64} />
        </mesh>
        {/* Rusuk diagonal pengaku internal (web stiffeners terlihat tajam!) */}
        {[-5.2, -2.6, 0, 2.6, 5.2].map((sx) => (
          <group key={`stiff-${sx}`} position={[sx, DECK_HEIGHT * 0.5, frontZ - 0.72]}>
            <mesh rotation={[0, 0, 0.42]}>
              <boxGeometry args={[0.14, DECK_HEIGHT * 0.92, 0.18]} />
              <meshStandardMaterial color="#94A3B8" roughness={0.36} metalness={0.72} />
            </mesh>
            <mesh rotation={[0, 0, -0.42]}>
              <boxGeometry args={[0.14, DECK_HEIGHT * 0.92, 0.18]} />
              <meshStandardMaterial color="#64748B" roughness={0.4} metalness={0.68} />
            </mesh>
          </group>
        ))}
        {/* Garis batas potongan terang tepi cutaway depan */}
        <mesh position={[0, DECK_HEIGHT - 0.08, DECK_WIDTH_Z * 0.5 + 0.03]}>
          <boxGeometry args={[14.0, 0.18, 0.05]} />
          <meshBasicMaterial color="#E2E8F0" transparent opacity={cutawayMix * 0.92} />
        </mesh>
        <mesh position={[0, 0.09, DECK_WIDTH_Z * 0.46 + 0.03]}>
          <boxGeometry args={[14.0, 0.16, 0.05]} />
          <meshBasicMaterial color="#E2E8F0" transparent opacity={cutawayMix * 0.92} />
        </mesh>
      </group>

      {/* ============ PANAH GAYA 3D MEKANIS PRESISI ============ */}
      {cutawayMix > 0.3 && (
        <group>
          {/* Panah Vertikal ANGKAT (menyala saat lift!) */}
          {(phaseLabel === 'lift' || phaseLabel === 'push') && (
            <group position={[1.25, 2.25 + liftY, frontZ + 0.42]}>
              <mesh position={[0, 0.36, 0]}>
                <cylinderGeometry args={[0.09, 0.09, 0.72, 8]} />
                <meshStandardMaterial
                  color="#38BDF8"
                  emissive="#0EA5E9"
                  emissiveIntensity={phaseLabel === 'lift' ? 0.9 * pulse : 0.35}
                />
              </mesh>
              <mesh position={[0, 0.85, 0]}>
                <coneGeometry args={[0.24, 0.46, 8]} />
                <meshStandardMaterial
                  color="#38BDF8"
                  emissive="#0EA5E9"
                  emissiveIntensity={phaseLabel === 'lift' ? 0.95 * pulse : 0.35}
                />
              </mesh>
            </group>
          )}
          {/* Panah Horizontal DORONG +60 CM (menyala hijau saat push!) */}
          <group position={[-0.6 + deckSlideX * 0.55, 3.25 + liftY, frontZ + 0.58]}>
            <mesh position={[0, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
              <cylinderGeometry args={[0.11, 0.11, 1.8, 8]} />
              <meshStandardMaterial
                color={V71_COLORS.safeGreen}
                emissive={V71_COLORS.safeGreen}
                emissiveIntensity={phaseLabel === 'push' ? 1.0 * pulse : 0.25}
              />
            </mesh>
            <mesh position={[1.12, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
              <coneGeometry args={[0.28, 0.56, 8]} />
              <meshStandardMaterial
                color={V71_COLORS.safeGreen}
                emissive={V71_COLORS.safeGreen}
                emissiveIntensity={phaseLabel === 'push' ? 1.05 * pulse : 0.25}
              />
            </mesh>
          </group>
        </group>
      )}

      {/* ============ PELAT PENUTUP DEPAN (MENGGESER & MEMUDAR SAAT CUTAWAY) ============ */}
      {frontCoverOpacity > 0.02 && (
        <mesh position={[0, 0.82, frontZ + 0.22 + frontCoverSlideZ]}>
          <boxGeometry args={[6.1, 1.68, 0.24]} />
          <meshStandardMaterial
            map={concreteTex}
            color="#B8BCB6"
            transparent
            opacity={frontCoverOpacity}
            roughness={0.72}
          />
        </mesh>
      )}
    </group>
  );
};
