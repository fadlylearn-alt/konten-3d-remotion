import React from 'react';
import { getSmoothPuttyTexture, V41_COLORS } from './textures';

type Vec3 = [number, number, number];

export interface PuttyTube3DProps {
  position?: Vec3;
  rotation?: Vec3;
  scale?: number;
  /** 0..1 intensitas pasta putih keluar dari ujung corong */
  squeezeBead?: number;
}

/**
 * Model 3D Tube Krim Dempul Tembok Instan (tabung putih-biru elegan + corong lancip).
 * Titik nol (0, 0, 0) berada tepat di ujung lancip corong agar mudah diarahkan ke celah retak!
 */
export const PuttyTube3D: React.FC<PuttyTube3DProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  squeezeBead = 0,
}) => {
  const puttyTex = getSmoothPuttyTexture();

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Ujung corong lancip (nozzle tip di y = 0 .. +0.38) */}
      <mesh position={[0, 0.19, 0]} castShadow>
        <cylinderGeometry args={[0.022, 0.068, 0.38, 18]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.28} metalness={0.05} />
      </mesh>
      {/* Ring pangkal corong */}
      <mesh position={[0, 0.4, 0]} castShadow>
        <cylinderGeometry args={[0.095, 0.105, 0.06, 20]} />
        <meshStandardMaterial color={V41_COLORS.tubeBlue} roughness={0.35} metalness={0.12} />
      </mesh>

      {/* Bahu ulir leher tube */}
      <mesh position={[0, 0.49, 0]} castShadow>
        <cylinderGeometry args={[0.105, 0.25, 0.14, 24]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
      </mesh>

      {/* Badan utama tabung putih mulus */}
      <mesh position={[0, 1.06, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.25, 0.25, 1.02, 24]} />
        <meshStandardMaterial map={puttyTex} color="#FFFFFF" roughness={0.28} metalness={0.04} />
      </mesh>

      {/* Sabuk label biru royal + biru langit elegan */}
      <mesh position={[0, 1.04, 0]}>
        <cylinderGeometry args={[0.254, 0.254, 0.64, 24]} />
        <meshStandardMaterial color={V41_COLORS.tubeBlue} roughness={0.32} metalness={0.1} />
      </mesh>
      <mesh position={[0, 1.28, 0]}>
        <cylinderGeometry args={[0.256, 0.256, 0.08, 24]} />
        <meshStandardMaterial color={V41_COLORS.tubeSky} roughness={0.3} />
      </mesh>
      {/* Garis aksen amber anti-rembes */}
      <mesh position={[0, 0.74, 0]}>
        <cylinderGeometry args={[0.256, 0.256, 0.045, 24]} />
        <meshStandardMaterial color={V41_COLORS.amber} roughness={0.35} />
      </mesh>

      {/* Panel putih grafik depan pada label (tetesan waterproof & garis rapi) */}
      <mesh position={[0, 1.03, 0.232]}>
        <boxGeometry args={[0.24, 0.34, 0.05]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.25} />
      </mesh>
      <mesh position={[0, 1.09, 0.258]}>
        <sphereGeometry args={[0.048, 12, 10]} />
        <meshStandardMaterial color={V41_COLORS.tubeSky} roughness={0.18} />
      </mesh>
      <mesh position={[0, 0.96, 0.258]}>
        <boxGeometry args={[0.16, 0.032, 0.012]} />
        <meshStandardMaterial color={V41_COLORS.tubeBlue} roughness={0.3} />
      </mesh>

      {/* Bagian atas tube yang dipress pipih (crimp tail) */}
      <mesh position={[0, 1.67, 0]} scale={[1.18, 1, 0.26]} castShadow>
        <cylinderGeometry args={[0.24, 0.25, 0.24, 20]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.79, 0]} castShadow>
        <boxGeometry args={[0.58, 0.055, 0.11]} />
        <meshStandardMaterial color={V41_COLORS.tubeBlue} roughness={0.36} />
      </mesh>

      {/* Tetesan pasta dempul putih mulus keluar dari ujung corong */}
      {squeezeBead > 0.02 && (
        <mesh position={[0, -0.05 * squeezeBead, 0]} scale={[1, 1.35 * squeezeBead, 1]}>
          <sphereGeometry args={[0.032, 12, 10]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.18} />
        </mesh>
      )}
    </group>
  );
};

export interface KapiScraper3DProps {
  position?: Vec3;
  rotation?: Vec3;
  scale?: number;
}

/**
 * Model 3D Kapi Plastik Perata ergonomis.
 * Titik nol (0, 0, 0) berada di tengah bibir bilah perata bawah.
 */
export const KapiScraper3D: React.FC<KapiScraper3DProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}) => {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Bilah perata tipis meruncing di bagian ujung kerja */}
      <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.72, 0.48, 0.022]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.22} metalness={0.25} />
      </mesh>
      {/* Ujung bibir bilah fleksibel putih-biru */}
      <mesh position={[0, 0.018, 0]}>
        <boxGeometry args={[0.72, 0.036, 0.012]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.18} />
      </mesh>

      {/* Leher penguat bilah (biru gelap) */}
      <mesh position={[0, 0.51, 0]} castShadow>
        <boxGeometry args={[0.42, 0.12, 0.052]} />
        <meshStandardMaterial color={V41_COLORS.tubeBlue} roughness={0.38} />
      </mesh>

      {/* Gagang ergonomis kuning-amber + grip karet gelap */}
      <mesh position={[0, 0.84, 0]} castShadow>
        <cylinderGeometry args={[0.072, 0.058, 0.58, 16]} />
        <meshStandardMaterial color={V41_COLORS.amber} roughness={0.42} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0.86, 0]} scale={[1.08, 1, 0.78]}>
        <cylinderGeometry args={[0.076, 0.068, 0.34, 16]} />
        <meshStandardMaterial color="#1E293B" roughness={0.72} />
      </mesh>
      {/* Tutup pangkal gagang */}
      <mesh position={[0, 1.14, 0]}>
        <sphereGeometry args={[0.072, 14, 12]} />
        <meshStandardMaterial color={V41_COLORS.amber} roughness={0.4} />
      </mesh>
    </group>
  );
};

/** Komposisi display produk untuk Turntable 3D Affiliate CTA (Scene 7B). */
export const PuttyKitTurntable3D: React.FC<{
  position?: Vec3;
  rotation?: Vec3;
  scale?: number;
}> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }) => {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Tube Krim Dempul Instan berdiri agak miring elegan + corong lancip */}
      <PuttyTube3D position={[-0.28, 0.96, 0.05]} rotation={[0.08, 0.25, -2.85]} scale={0.78} />

      {/* Corong cadangan ekstra di samping untuk menonjolkan kelengkapan */}
      <mesh position={[0.04, 0.05, 0.42]} rotation={[Math.PI / 2, 0, -0.35]} castShadow>
        <cylinderGeometry args={[0.018, 0.055, 0.34, 16]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.28} />
      </mesh>

      {/* Kapi Plastik Perata ergonomis berdiri di sebelah kanan */}
      <KapiScraper3D position={[0.38, -0.32, -0.05]} rotation={[0.14, -0.38, 0.24]} scale={0.76} />
    </group>
  );
};
