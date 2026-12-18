import React, { useMemo } from 'react';
import * as THREE from 'three';
import { getAluminiumRulerTexture, V44_COLORS } from './textures';

/**
 * Model 3D Penggaris Siku Tukang Aluminium (Carpenter's Try Square 90° & 45°).
 * - Bilah penggaris perak metalik berskala ukur hitam tegas (memanjang sepanjang +X).
 * - Gagang pegangan aluminium tebal hitam-amber (memanjang sepanjang +Z) dengan
 *   sudut presisi 90° di sisi dalam dan bahu bevel 45° di pangkal luar.
 * - Origin lokal (0, 0, 0) berada di sudut pertemuan luar bilah & gagang,
 *   sedangkan sudut dalam siku 90° tepat di (x = 0, z = 0.40).
 */
export const CarpenterSquare3D: React.FC<{
  scale?: number;
  highlightLaser?: boolean;
}> = ({ scale = 1, highlightLaser = false }) => {
  const rulerTex = getAluminiumRulerTexture();

  // Geometri gagang aluminium tebal dengan bevel 45° di pangkal luar (XZ -> extrude Y)
  const stockGeo = useMemo(() => {
    const shape = new THREE.Shape();
    // Koordinat shape di bidang (x, y) lalu di-rotateX(-PI/2) agar y -> -z,
    // sehingga kita gunakan y = -z pada shape supaya orientasi +Z sesuai.
    // Titik-titik (x, z): (0, 0) -> (-0.38, 0.38) -> (-0.38, 1.56) -> (0, 1.56) -> (0, 0)
    shape.moveTo(0, 0);
    shape.lineTo(-0.38, -0.38);
    shape.lineTo(-0.38, -1.56);
    shape.lineTo(0, -1.56);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.2,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, -0.1, 0);
    return geo;
  }, []);

  // Aksen strip amber pada gagang
  const accentStripGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.14, -0.44);
    shape.lineTo(-0.24, -0.44);
    shape.lineTo(-0.24, -1.46);
    shape.lineTo(-0.14, -1.46);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.236,
      bevelEnabled: false,
    });
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, -0.118, 0);
    return geo;
  }, []);

  return (
    <group scale={scale}>
      {/* Bilah penggaris perak metalik berskala ukur hitam (memanjang +X) */}
      <mesh castShadow receiveShadow position={[1.18, 0, 0.2]}>
        <boxGeometry args={[2.7, 0.036, 0.4]} />
        <meshStandardMaterial
          map={rulerTex}
          color="#F3F4F6"
          metalness={0.62}
          roughness={0.28}
        />
      </mesh>

      {/* Tepi kilap bilah aluminium */}
      <mesh position={[1.22, 0, 0.005]}>
        <boxGeometry args={[2.6, 0.04, 0.014]} />
        <meshStandardMaterial color="#E5E7EB" metalness={0.75} roughness={0.2} />
      </mesh>
      <mesh position={[1.22, 0, 0.395]}>
        <boxGeometry args={[2.6, 0.04, 0.014]} />
        <meshStandardMaterial color="#E5E7EB" metalness={0.75} roughness={0.2} />
      </mesh>

      {/* Lubang gantung kecil di ujung bilah */}
      <mesh position={[2.38, 0.019, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.04, 0.068, 20]} />
        <meshStandardMaterial color="#334155" roughness={0.5} />
      </mesh>
      <mesh position={[2.38, 0.02, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.04, 20]} />
        <meshBasicMaterial color="#0F172A" />
      </mesh>

      {/* Gagang pegangan aluminium tebal hitam anodized (sudut 90° & bahu 45°) */}
      <mesh geometry={stockGeo} castShadow receiveShadow>
        <meshStandardMaterial color={V44_COLORS.aluminiumDark} metalness={0.45} roughness={0.38} />
      </mesh>

      {/* Aksen garis amber-emas di tengah gagang (tampak atas & bawah) */}
      <mesh geometry={accentStripGeo}>
        <meshStandardMaterial color={V44_COLORS.amber} metalness={0.3} roughness={0.35} />
      </mesh>

      {/* Bibir penahan tipis aluminium perak di sepanjang sisi dalam gagang */}
      <mesh position={[-0.01, 0, 0.96]} castShadow>
        <boxGeometry args={[0.03, 0.22, 1.18]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.68} roughness={0.25} />
      </mesh>

      {/* 3 paku keling kuningan/perak pengunci bilah ke gagang */}
      {[
        [-0.19, 0.14],
        [-0.19, 0.28],
        [-0.08, 0.21],
      ].map(([rx, rz], idx) => (
        <mesh key={`rivet-${idx}`} position={[rx, 0, rz]} castShadow>
          <cylinderGeometry args={[0.036, 0.036, 0.24, 16]} />
          <meshStandardMaterial color="#FBBF24" metalness={0.7} roughness={0.24} />
        </mesh>
      ))}

      {/* Cincin penanda sudut 90° & 45° opsional saat mode laser aktif */}
      {highlightLaser && (
        <group position={[0.24, 0.03, 0.64]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.14, 0.175, 28]} />
            <meshBasicMaterial color={V44_COLORS.cyanBright} side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}
    </group>
  );
};
