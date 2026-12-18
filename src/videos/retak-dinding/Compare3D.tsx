import React from 'react';
import {
  getConcreteColumnTexture,
  getFadedPaintTexture,
  getRedBrickTexture,
  getRoughPlasterTexture,
  getSkimCoatTexture,
  getSkyTexture,
  V41_COLORS,
} from './textures';

interface Compare3DProps {
  frame: number;
  topProgress: number; // 0..1 animasi retak rambut dangkal di panel atas
  botProgress: number; // 0..1 animasi retak struktur 45° menembus bata di panel bawah
}

/**
 * Scene 2: Split-Screen Perbandingan Atas-Bawah (RETAK RAMBUT vs RETAK STRUKTUR)
 * - Panel Atas (y ≈ +2.05): Retak rambut dangkal < 1 mm hanya di lapisan plesteran & cat; bata merah belakang utuh!
 * - Panel Bawah (y ≈ -2.05): Retak diagonal 45° > 2 mm membelah cat -> acian -> plester -> bata merah & kolom beton!
 */
export const Compare3D: React.FC<Compare3DProps> = ({ frame, topProgress, botProgress }) => {
  const skyTex = getSkyTexture();
  const paintTex = getFadedPaintTexture();
  const skimTex = getSkimCoatTexture();
  const plasterTex = getRoughPlasterTexture();
  const brickTex = getRedBrickTexture();
  const concreteTex = getConcreteColumnTexture();

  const botPulse = 0.7 + Math.sin(frame * 0.14) * 0.25;

  return (
    <group>
      {/* Latar Studio Gradien */}
      <mesh position={[0, 0, -14]}>
        <planeGeometry args={[42, 46]} />
        <meshBasicMaterial map={skyTex} />
      </mesh>

      {/* ============================================================ */}
      {/* PANEL ATAS: RETAK RAMBUT PLESTERAN (AMAN DITAMBAL)           */}
      {/* ============================================================ */}
      <group position={[0, 2.08, -0.4]}>
        {/* Balok sloof dasar panel atas */}
        <mesh position={[0, -1.32, 0]} castShadow receiveShadow>
          <boxGeometry args={[7.4, 0.56, 1.4]} />
          <meshStandardMaterial map={concreteTex} roughness={0.86} />
        </mesh>

        {/* Pasangan bata merah di inti belakang (100% UTUH tanpa retak) */}
        <mesh position={[0, 0.05, -0.22]} castShadow receiveShadow>
          <boxGeometry args={[6.8, 2.18, 0.65]} />
          <meshStandardMaterial map={brickTex} roughness={0.85} />
        </mesh>

        {/* Kolom praktis beton di sisi kanan */}
        <mesh position={[3.3, 0.05, -0.15]} castShadow receiveShadow>
          <boxGeometry args={[0.72, 2.18, 0.78]} />
          <meshStandardMaterial map={concreteTex} roughness={0.85} />
        </mesh>

        {/* Lapisan plesteran semen abu kasar (cutaway mundur sedikit di kanan agar bata terlihat) */}
        <mesh position={[-0.65, 0.05, 0.16]} receiveShadow>
          <boxGeometry args={[5.45, 2.18, 0.16]} />
          <meshStandardMaterial map={plasterTex} roughness={0.9} />
        </mesh>

        {/* Lapisan acian halus */}
        <mesh position={[-1.05, 0.05, 0.26]} receiveShadow>
          <boxGeometry args={[4.6, 2.18, 0.06]} />
          <meshStandardMaterial map={skimTex} roughness={0.78} />
        </mesh>

        {/* Lapisan cat putih pudar terluar */}
        <mesh position={[-1.45, 0.05, 0.31]} receiveShadow>
          <boxGeometry args={[3.75, 2.18, 0.04]} />
          <meshStandardMaterial map={paintTex} roughness={0.68} />
        </mesh>

        {/* Garis retak rambut tipis dangkal (HANYA di permukaan cat & plester, TIDAK tembus ke bata) */}
        <group position={[-1.35, 0.05, 0.335]}>
          <mesh position={[0, 0.42, 0]} rotation={[0, 0, 0.14]}>
            <boxGeometry args={[0.022, 0.68 * topProgress, 0.014]} />
            <meshBasicMaterial color="#334155" />
          </mesh>
          <mesh position={[-0.07, -0.14, 0]} rotation={[0, 0, -0.18]}>
            <boxGeometry args={[0.02, 0.56 * topProgress, 0.014]} />
            <meshBasicMaterial color="#334155" />
          </mesh>
          <mesh position={[0.03, -0.58, 0]} rotation={[0, 0, 0.08]}>
            <boxGeometry args={[0.018, 0.42 * topProgress, 0.014]} />
            <meshBasicMaterial color="#475569" />
          </mesh>
        </group>

        {/* Penanda garis batas kedalaman retak (berhenti di plester, jauh dari bata!) */}
        <mesh position={[1.1, 0.55, 0.38]}>
          <boxGeometry args={[0.04, 1.35, 0.04]} />
          <meshStandardMaterial color={V41_COLORS.ok} emissive={V41_COLORS.ok} emissiveIntensity={0.6} />
        </mesh>
      </group>

      {/* ============================================================ */}
      {/* PANEL BAWAH: RETAK STRUKTUR 45° (BAHAYA STRUKTUR!)           */}
      {/* ============================================================ */}
      <group position={[0, -2.08, -0.4]}>
        {/* Balok sloof dasar retak/turun di sisi kiri */}
        <mesh position={[-1.65, -1.36 - botProgress * 0.1, 0]} rotation={[0, 0, botProgress * 0.045]} castShadow receiveShadow>
          <boxGeometry args={[3.9, 0.56, 1.4]} />
          <meshStandardMaterial map={concreteTex} roughness={0.86} />
        </mesh>
        <mesh position={[1.95, -1.32, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.5, 0.56, 1.4]} />
          <meshStandardMaterial map={concreteTex} roughness={0.86} />
        </mesh>

        {/* Dinding bata merah + plester terbelah diagonal 45° */}
        {/* Sisi Kiri Atas (sedikit bergeser turun) */}
        <group position={[-botProgress * 0.04, -botProgress * 0.08, 0]}>
          <mesh position={[-1.75, 0.05, -0.22]} castShadow receiveShadow>
            <boxGeometry args={[3.4, 2.18, 0.65]} />
            <meshStandardMaterial map={brickTex} roughness={0.85} />
          </mesh>
          <mesh position={[-1.75, 0.05, 0.16]} receiveShadow>
            <boxGeometry args={[3.4, 2.18, 0.16]} />
            <meshStandardMaterial map={plasterTex} roughness={0.9} />
          </mesh>
          <mesh position={[-1.75, 0.05, 0.28]} receiveShadow>
            <boxGeometry args={[3.4, 2.18, 0.08]} />
            <meshStandardMaterial map={paintTex} roughness={0.68} />
          </mesh>
        </group>

        {/* Sisi Kanan */}
        <group position={[botProgress * 0.04, 0, 0]}>
          <mesh position={[1.6, 0.05, -0.22]} castShadow receiveShadow>
            <boxGeometry args={[3.2, 2.18, 0.65]} />
            <meshStandardMaterial map={brickTex} roughness={0.85} />
          </mesh>
          <mesh position={[3.3, 0.05, -0.15]} castShadow receiveShadow>
            <boxGeometry args={[0.72, 2.18, 0.78]} />
            <meshStandardMaterial map={concreteTex} roughness={0.85} />
          </mesh>
          <mesh position={[1.15, 0.05, 0.16]} receiveShadow>
            <boxGeometry args={[2.3, 2.18, 0.16]} />
            <meshStandardMaterial map={plasterTex} roughness={0.9} />
          </mesh>
          <mesh position={[0.85, 0.05, 0.28]} receiveShadow>
            <boxGeometry args={[1.7, 2.18, 0.08]} />
            <meshStandardMaterial map={paintTex} roughness={0.68} />
          </mesh>
        </group>

        {/* Celah Retak Diagonal 45° Besar & Gelap menembus semua lapisan (depan sampai belakang) */}
        <group position={[-0.08, 0.05, -0.08]} rotation={[0, 0, -Math.PI / 4]}>
          <mesh>
            <boxGeometry args={[0.14 + botProgress * 0.07, 2.85 * botProgress, 0.92]} />
            <meshBasicMaterial color="#090D16" />
          </mesh>
          {/* Glow merah bahaya struktur di sepanjang bibir retakan */}
          <mesh position={[0, 0, 0.46]}>
            <boxGeometry args={[0.2 + botProgress * 0.08, 2.85 * botProgress, 0.02]} />
            <meshStandardMaterial
              color={V41_COLORS.danger}
              emissive={V41_COLORS.danger}
              emissiveIntensity={botPulse}
              transparent
              opacity={0.78}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
};
