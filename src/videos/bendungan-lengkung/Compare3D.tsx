import React, { useMemo } from 'react';
import { getDamConcreteTexture, getGraniteCliffTexture, V36_COLORS } from './textures';

/**
 * Scene 2 Split-Screen Top-Angled Comparison:
 * Top (`y = +4.4`): DINDING LURUS — membengkok & retak merah di tengah saat air mendorong.
 * Bottom (`y = -1.6`): DINDING LENGKUNG — utuh kaku menyalurkan gaya tekan ke tebing batu.
 */
export const Compare3D: React.FC<{
  frame: number;
  crackProgress: number;
  archHighlight: number;
}> = ({ frame, crackProgress, archHighlight }) => {
  const cliffTex = getGraniteCliffTexture();
  const concreteTex = getDamConcreteTexture();
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.25);

  const archSlices = useMemo(() => {
    const arr: { i: number; x: number; z: number; rotY: number }[] = [];
    const n = 12;
    const half = 0.82;
    const R = 5.4;
    const cz = 4.2;
    for (let i = 0; i < n; i++) {
      const th = -half + ((i + 0.5) / n) * (half * 2);
      arr.push({
        i,
        x: R * Math.sin(th),
        z: cz - R * Math.cos(th),
        rotY: -th,
      });
    }
    return arr;
  }, []);

  // Straight wall split into left & right halves that bow outward (+Z) & separate as crackProgress rises
  const bowZ = crackProgress * 1.15;
  const bowAngle = crackProgress * 0.28;

  return (
    <group>
      {/* ==================== TOP DIORAMA: DINDING LURUS (FAILS) ==================== */}
      <group position={[0, 4.4, 0]}>
        {/* Canyon bedrock + cliffs */}
        <mesh position={[0, -1.6, 0]} receiveShadow>
          <boxGeometry args={[12.8, 0.8, 7.6]} />
          <meshStandardMaterial map={cliffTex} roughness={0.95} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 5.2, 0.4, 0]} receiveShadow castShadow>
            <boxGeometry args={[2.4, 3.6, 7.6]} />
            <meshStandardMaterial map={cliffTex} roughness={0.94} />
          </mesh>
        ))}

        {/* Upstream blue water */}
        <mesh position={[0, -0.05, -2.0]}>
          <boxGeometry args={[8.1, 2.3, 3.4]} />
          <meshStandardMaterial color={V36_COLORS.reservoir} transparent opacity={0.65} depthWrite={false} />
        </mesh>

        {/* Flat straight wall bending outward & cracking at center */}
        {[-1, 1].map((s) => (
          <mesh
            key={`straight-${s}`}
            position={[s * (2.0 + crackProgress * 0.12), 0.15, bowZ * 0.65]}
            rotation={[0, -s * bowAngle, 0]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[4.1, 2.7, 0.55]} />
            <meshStandardMaterial
              map={concreteTex}
              color={crackProgress > 0.35 ? '#FCA5A5' : V36_COLORS.concrete}
              roughness={0.8}
            />
          </mesh>
        ))}

        {/* Glowing red crack seam + burst water leak when failing */}
        {crackProgress > 0.2 && (
          <group position={[0, 0.2, bowZ * 0.9]}>
            <mesh>
              <boxGeometry args={[0.22 + crackProgress * 0.25, 2.5, 0.72]} />
              <meshStandardMaterial
                color="#EF4444"
                emissive="#DC2626"
                emissiveIntensity={1.1 + 0.5 * pulse}
              />
            </mesh>
            {/* Bursting blue water jets spraying downstream */}
            {[0, 1, 2].map((k) => {
              const sprayZ = 0.5 + ((frame * 0.16 + k * 0.9) % 2.4);
              return (
                <mesh key={k} position={[(k - 1) * 0.22, -0.25, sprayZ]}>
                  <boxGeometry args={[0.24, 0.38, 0.75]} />
                  <meshStandardMaterial color="#38BDF8" emissive="#0EA5E9" emissiveIntensity={0.6} transparent opacity={0.82} />
                </mesh>
              );
            })}
          </group>
        )}
      </group>

      {/* ==================== BOTTOM DIORAMA: DINDING LENGKUNG (HOLDS) ==================== */}
      <group position={[0, -1.6, 0]}>
        <mesh position={[0, -1.6, 0]} receiveShadow>
          <boxGeometry args={[12.8, 0.8, 7.6]} />
          <meshStandardMaterial map={cliffTex} roughness={0.95} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 5.2, 0.4, 0]} receiveShadow castShadow>
            <boxGeometry args={[2.4, 3.6, 7.6]} />
            <meshStandardMaterial map={cliffTex} roughness={0.94} />
          </mesh>
        ))}

        {/* Upstream blue water safely contained up to curved arch face */}
        <mesh position={[0, -0.05, -2.65]}>
          <boxGeometry args={[8.1, 2.3, 2.3]} />
          <meshStandardMaterial color={V36_COLORS.reservoir} transparent opacity={0.65} depthWrite={false} />
        </mesh>

        {/* Rigid curved arch dam slices + conforming water fill */}
        {archSlices.map((sl) => {
          const waterFillDepth = Math.max(0.12, sl.z - 0.28 - -1.5);
          return (
            <group key={`cmp-arch-${sl.i}`} position={[sl.x, 0, sl.z]} rotation={[0, sl.rotY, 0]}>
              <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.8, 2.75, 0.52]} />
                <meshStandardMaterial
                  map={concreteTex}
                  roughness={0.78}
                  emissive={archHighlight > 0.1 ? '#F59E0B' : '#000000'}
                  emissiveIntensity={archHighlight * 0.35}
                />
              </mesh>
              <mesh position={[0, -0.05, -0.28 - waterFillDepth / 2]}>
                <boxGeometry args={[0.82, 2.3, waterFillDepth]} />
                <meshStandardMaterial color={V36_COLORS.reservoir} transparent opacity={0.65} depthWrite={false} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
};
