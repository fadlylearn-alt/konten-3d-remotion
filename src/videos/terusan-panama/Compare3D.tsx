import React from 'react';
import { CargoShip3D } from './CargoShip3D';
import { getCanalConcreteTexture, getPanamaSoilTexture, V31_COLORS } from './textures';

/**
 * Scene 2 — Perbandingan ALIRAN BEBAS (Mustahil) vs SISTEM KUNCI KANAL (100% Gravitasi).
 * Panel atas & bawah ditumpuk vertikal untuk kanvas 1080x1920 pada kamera [0, 3.6, 19].
 */
export interface Compare3DProps {
  frame: number;
  slopeFail: number;     // 0..1 kapal terseret mundur menuruni lereng air
  gravityHighlight: number; // 0..1 sorotan panel sistem kunci kanal
}

export const Compare3D: React.FC<Compare3DProps> = ({
  frame,
  slopeFail,
  gravityHighlight,
}) => {
  const soilTex = getPanamaSoilTexture();
  const concreteTex = getCanalConcreteTexture();
  const rushOffset = (frame * 0.25) % 1;

  // Ship slides backward (-X) down the inclined water slope
  const failShipX = 0.8 - slopeFail * 2.4;
  const failShipY = 5.4 - slopeFail * 0.72;

  return (
    <group>
      {/* ---------------- Panel Atas: ALIRAN BEBAS (MERAH / MUSTAHIL) ---------------- */}
      <group position={[0, 0.35, 0]}>
        {/* Bukit miring tanpa sekat pintu air */}
        <group rotation={[0, 0, 0.27]} position={[0, 4.9, -1.2]}>
          <mesh position={[0, -0.9, 0]}>
            <boxGeometry args={[8.6, 1.7, 3.0]} />
            <meshStandardMaterial map={soilTex} roughness={0.95} />
          </mesh>
          {/* Air tumpah deras menuruni lereng */}
          <mesh position={[0, 0.22, 0]}>
            <boxGeometry args={[8.4, 0.55, 2.3]} />
            <meshStandardMaterial
              color={V31_COLORS.waterSurface}
              transparent
              opacity={0.72}
              roughness={0.2}
            />
          </mesh>
          {/* Garis arus deras mengalir turun ke kiri (-X) */}
          {[-2.8, -1.4, 0, 1.4, 2.8].map((wx, i) => {
            const slideX = ((((wx - rushOffset * 2.8) + 4.2) % 8.4) + 8.4) % 8.4 - 4.2;
            return (
              <mesh key={i} position={[slideX, 0.52, (i % 2 === 0 ? 0.4 : -0.4)]}>
                <boxGeometry args={[0.95, 0.08, 0.22]} />
                <meshBasicMaterial color="#E0F2FE" />
              </mesh>
            );
          })}
        </group>

        <CargoShip3D
          x={failShipX}
          waterY={failShipY}
          frame={frame}
          pitchZ={0.27}
          scale={0.62}
        />
      </group>

      {/* ---------------- Panel Bawah: SISTEM KUNCI KANAL (100% GRAVITASI) ---------------- */}
      <group position={[0, 0.15, 0]}>
        {/* 3 Tingkat Tangga Beton Bertingkat */}
        <mesh position={[-2.8, -0.5, -1.2]}>
          <boxGeometry args={[3.0, 1.4, 3.0]} />
          <meshStandardMaterial map={concreteTex} roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.15, -1.2]}>
          <boxGeometry args={[2.8, 2.7, 3.0]} />
          <meshStandardMaterial map={concreteTex} roughness={0.88} />
        </mesh>
        <mesh position={[2.8, 0.85, -1.2]}>
          <boxGeometry args={[3.0, 4.1, 3.0]} />
          <meshStandardMaterial map={concreteTex} roughness={0.88} />
        </mesh>

        {/* Air Level di Setiap Ruang */}
        <mesh position={[-2.8, 0.45, -1.2]}>
          <boxGeometry args={[2.8, 0.55, 2.2]} />
          <meshStandardMaterial color={V31_COLORS.waterSurface} transparent opacity={0.68} />
        </mesh>
        <mesh position={[0, 1.75, -1.2]}>
          <boxGeometry args={[2.6, 0.55, 2.2]} />
          <meshStandardMaterial
            color={V31_COLORS.waterSurface}
            emissive={gravityHighlight > 0.2 ? '#0284C7' : '#000000'}
            emissiveIntensity={gravityHighlight * 0.4}
            transparent
            opacity={0.72}
          />
        </mesh>
        <mesh position={[2.8, 3.15, -1.2]}>
          <boxGeometry args={[2.8, 0.55, 2.2]} />
          <meshStandardMaterial color={V31_COLORS.waterSurface} transparent opacity={0.68} />
        </mesh>

        {/* Gerbang Pembatas Tegak */}
        <mesh position={[-1.4, 1.05, -1.2]}>
          <boxGeometry args={[0.18, 2.1, 2.4]} />
          <meshStandardMaterial color="#334155" metalness={0.5} />
        </mesh>
        <mesh position={[1.4, 2.4, -1.2]}>
          <boxGeometry args={[0.18, 2.2, 2.4]} />
          <meshStandardMaterial color="#334155" metalness={0.5} />
        </mesh>

        {/* Kapal Mini Seimbang Stabil di Tingkat Tengah */}
        <group position={[0, 0, -1.2]}>
          <CargoShip3D x={0} waterY={2.05} frame={frame} scale={0.56} />
        </group>
      </group>
    </group>
  );
};
