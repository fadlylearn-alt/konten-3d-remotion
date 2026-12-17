import React from 'react';
import { getFiberMeshTexture, getPaintCanLabelTexture, V39_COLORS } from './textures';

type Vec3 = [number, number, number];

/**
 * 1. Kaleng Cat Ember Silinder Modern (label grafis minimalis abu-biru-amber)
 */
export const PaintBucket3D: React.FC<{
  position?: Vec3;
  rotation?: Vec3;
  scale?: number;
  highlight?: boolean;
}> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, highlight = false }) => {
  const labelTex = getPaintCanLabelTexture();

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Badan ember sedikit mengerucut ke bawah */}
      <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.42, 0.36, 0.96, 32]} />
        <meshStandardMaterial
          map={labelTex}
          roughness={0.34}
          metalness={0.08}
          emissive={highlight ? '#1E3A5F' : '#000000'}
          emissiveIntensity={highlight ? 0.14 : 0}
        />
      </mesh>

      {/* Ring bibir ember atas */}
      <mesh position={[0, 0.95, 0]} castShadow>
        <cylinderGeometry args={[0.445, 0.435, 0.06, 32]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.35} metalness={0.12} />
      </mesh>

      {/* Tutup rapat biru slate + aksen cincin amber */}
      <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.45, 0.45, 0.06, 32]} />
        <meshStandardMaterial color="#1E3A5F" roughness={0.32} metalness={0.15} />
      </mesh>
      <mesh position={[0, 1.032, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.35, 0.018, 10, 32]} />
        <meshStandardMaterial color={V39_COLORS.amber} roughness={0.35} />
      </mesh>

      {/* Ring alas bawah */}
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.37, 0.37, 0.04, 28]} />
        <meshStandardMaterial color="#334155" roughness={0.5} />
      </mesh>

      {/* Gagang kawat logam melengkung miring ke depan */}
      <group position={[0, 0.88, 0]} rotation={[0.52, 0, 0]}>
        <mesh rotation={[0, 0, 0]}>
          <torusGeometry args={[0.47, 0.016, 10, 28, Math.PI]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.22} />
        </mesh>
        {/* Pegangan plastik tengah gagang */}
        <mesh position={[0, 0.47, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.032, 0.032, 0.24, 14]} />
          <meshStandardMaterial color={V39_COLORS.amber} roughness={0.45} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * 2. Gulungan Jaring Serat Fiber Putih Semi-Transparan
 */
export const FiberRoll3D: React.FC<{
  position?: Vec3;
  rotation?: Vec3;
  scale?: number;
}> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }) => {
  const fiberTex = getFiberMeshTexture();

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Inti gulungan karton dalam */}
      <mesh position={[0, 0.38, 0]} castShadow>
        <cylinderGeometry args={[0.085, 0.085, 0.78, 20]} />
        <meshStandardMaterial color="#92400E" roughness={0.85} />
      </mesh>
      {/* Lubang tengah gelap */}
      <mesh position={[0, 0.771, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.068, 18]} />
        <meshBasicMaterial color="#1E293B" />
      </mesh>

      {/* Lapisan inti gulungan serat fiber putih */}
      <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.19, 0.19, 0.75, 28]} />
        <meshStandardMaterial
          color="#E2E8F0"
          roughness={0.65}
          transparent
          opacity={0.78}
        />
      </mesh>

      {/* Lapisan luar bertekstur jaring fiber semi-transparan */}
      <mesh position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.205, 0.205, 0.755, 28]} />
        <meshStandardMaterial
          map={fiberTex}
          color="#FFFFFF"
          transparent
          opacity={0.92}
          roughness={0.5}
        />
      </mesh>

      {/* Ujung lembaran jaring fiber terurai melengkung sedikit di samping */}
      <mesh position={[0.22, 0.38, 0.12]} rotation={[0, -0.35, 0]}>
        <boxGeometry args={[0.015, 0.74, 0.28]} />
        <meshStandardMaterial
          map={fiberTex}
          color="#FFFFFF"
          transparent
          opacity={0.88}
          roughness={0.55}
        />
      </mesh>
    </group>
  );
};

/**
 * 3. Kuas Rol Cat Proporsional (Pegangan Ergonomis + Tangkai Baja + Rol Busa)
 */
export const PaintRoller3D: React.FC<{
  position?: Vec3;
  rotation?: Vec3;
  scale?: number;
  wetPrimer?: boolean;
}> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, wetPrimer = false }) => {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Gagang pegangan ergonomis */}
      <mesh position={[0, -0.34, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.052, 0.42, 16]} />
        <meshStandardMaterial color="#1E293B" roughness={0.55} />
      </mesh>
      {/* Collar amber di leher gagang */}
      <mesh position={[0, -0.13, 0]}>
        <cylinderGeometry args={[0.054, 0.054, 0.055, 16]} />
        <meshStandardMaterial color={V39_COLORS.amber} roughness={0.4} />
      </mesh>

      {/* Batang kawat baja penghubung ke kepala rol */}
      <mesh position={[0, 0.08, 0]} castShadow>
        <cylinderGeometry args={[0.014, 0.014, 0.42, 10]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh position={[-0.12, 0.29, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.014, 0.014, 0.25, 10]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh position={[-0.24, 0.35, 0]} castShadow>
        <cylinderGeometry args={[0.014, 0.014, 0.14, 10]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.22} />
      </mesh>

      {/* Silinder Rol Busa/Bulu Cat */}
      <group position={[-0.02, 0.42, 0]} rotation={[0, 0, Math.PI / 2]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.095, 0.095, 0.56, 24]} />
          <meshStandardMaterial
            color={wetPrimer ? '#38BDF8' : '#F8FAFC'}
            roughness={wetPrimer ? 0.38 : 0.78}
            emissive={wetPrimer ? '#0284C7' : '#000000'}
            emissiveIntensity={wetPrimer ? 0.18 : 0}
          />
        </mesh>
        {/* Tutup ujung rol biru-amber */}
        <mesh position={[0, 0.285, 0]}>
          <cylinderGeometry args={[0.098, 0.098, 0.03, 20]} />
          <meshStandardMaterial color="#1E3A5F" roughness={0.45} />
        </mesh>
        <mesh position={[0, -0.285, 0]}>
          <cylinderGeometry args={[0.098, 0.098, 0.03, 20]} />
          <meshStandardMaterial color="#1E3A5F" roughness={0.45} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * Paket Lengkap 3D Turntable Affiliate Showcase (Kaleng Cat + Gulungan Serat Fiber + Kuas Rol)
 */
export const WaterproofingKit3D: React.FC<{
  position?: Vec3;
  rotation?: Vec3;
  scale?: number;
}> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }) => {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Kaleng Cat Waterproofing di tengah-kiri */}
      <PaintBucket3D position={[-0.18, -0.45, 0.06]} rotation={[0, 0.25, 0]} scale={0.96} highlight />

      {/* Gulungan Serat Fiber berdiri di sebelah kanan */}
      <FiberRoll3D position={[0.48, -0.45, -0.1]} rotation={[0, -0.4, 0]} scale={0.95} />

      {/* Kuas Rol Cat bersandar rapi di depan-kanan */}
      <PaintRoller3D
        position={[0.28, -0.1, 0.42]}
        rotation={[0.22, -0.25, -0.42]}
        scale={0.92}
        wetPrimer
      />
    </group>
  );
};
