import React, { useMemo } from 'react';
import * as THREE from 'three';
import { DESERT } from './timeline';

const WING_ANGLES = [Math.PI / 6, Math.PI / 6 + (2 * Math.PI) / 3, Math.PI / 6 + (4 * Math.PI) / 3];

export interface ForceAndFriction3DProps {
  frame: number;
  showSkinFriction: boolean;
  upArrowsProgress: number; // 0..1 cyan upward grip arrows on pile sides
  showSpreadFlow: boolean;  // Scene 6 glowing load spread particles down tower -> Y-raft -> piles
}

/**
 * 3D Force Visualizations:
 * - Scene 4: Close-up orange downward shaft load vs cyan upward sidewall skin friction arrows.
 * - Scene 6: Uniform glowing amber/cyan load particles spreading down Y-raft wings into all piles.
 */
export const ForceAndFriction3D: React.FC<ForceAndFriction3DProps> = ({
  frame,
  showSkinFriction,
  upArrowsProgress,
  showSpreadFlow,
}) => {
  // Foreground front-wing piles along angle +PI/6 + 2*PI/3 (= +150 deg? Wait: let's place markers along front-facing wing!)
  // Wait: WING_ANGLES = [30 deg (+X,+Z), 150 deg (-X,+Z), 270 deg (-Z)]!
  // Wing 0 (30 deg: cos=0.866, sin=0.5) and Wing 1 (150 deg: cos=-0.866, sin=0.5) BOTH extend toward +Z (front cutaway)!
  const frontWingPiles = useMemo(() => {
    const ang = WING_ANGLES[0];
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    return [1.15, 1.65, 2.15, 2.55].map((dist) => [cosA * dist, sinA * dist] as [number, number]);
  }, []);

  // Scene 6: Load distribution particles flowing down tower core -> 3 Y-wings -> down piles
  const spreadGeo = useMemo(() => {
    const count = 135;
    const pos = new Float32Array(count * 3);
    const phase = (frame * 0.04) % 1;
    for (let i = 0; i < count; i++) {
      const t = ((i / count) + phase) % 1;
      const wingAng = WING_ANGLES[i % 3];
      const cosA = Math.cos(wingAng);
      const sinA = Math.sin(wingAng);
      const laneOffset = ((i % 5) - 2) * 0.12;

      if (t < 0.28) {
        // Vertical drop through tower core to raft (y = +3.6 -> -0.55)
        const u = t / 0.28;
        pos[i * 3] = Math.cos(i) * 0.28;
        pos[i * 3 + 1] = 3.6 - u * 4.15;
        pos[i * 3 + 2] = Math.sin(i) * 0.28;
      } else if (t < 0.56) {
        // Radial spread horizontally across all 3 wings of Y-raft
        const u = (t - 0.28) / 0.28;
        const dist = 0.2 + u * 2.4;
        pos[i * 3] = cosA * dist - sinA * laneOffset;
        pos[i * 3 + 1] = DESERT.PILE_TOP_Y + 0.08;
        pos[i * 3 + 2] = sinA * dist + cosA * laneOffset;
      } else {
        // Uniform downward distribution into the 192 piles
        const u = (t - 0.56) / 0.44;
        const dist = 0.9 + ((i % 7) / 6) * 1.65;
        pos[i * 3] = cosA * dist - sinA * laneOffset;
        pos[i * 3 + 1] = DESERT.PILE_TOP_Y - u * (DESERT.PILE_LEN - 0.4);
        pos[i * 3 + 2] = sinA * dist + cosA * laneOffset;
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geo;
  }, [frame]);

  const pulseDown = (frame * 0.06) % 0.8;
  const pulseUp = (frame * 0.06) % 0.6;

  return (
    <group>
      {/* Scene 4: Skin Friction Mechanics on Front-Row Piles */}
      {showSkinFriction && (
        <group>
          {frontWingPiles.map(([px, pz], pi) => (
            <group key={pi} position={[px, 0, pz]}>
              {/* Highlight glowing concrete pile core */}
              <mesh position={[0, DESERT.PILE_TOP_Y - DESERT.PILE_LEN / 2, 0]}>
                <cylinderGeometry args={[0.065, 0.065, DESERT.PILE_LEN, 10]} />
                <meshStandardMaterial
                  color="#FDE68A"
                  emissive="#F59E0B"
                  emissiveIntensity={0.4}
                  roughness={0.5}
                />
              </mesh>

              {/* Orange Downward Load Arrows inside Pile Core */}
              {[-1.4, -3.2, -5.0].map((ay, ai) => (
                <group key={ai} position={[0, ay - pulseDown, 0.13]}>
                  <mesh position={[0, 0.22, 0]}>
                    <cylinderGeometry args={[0.032, 0.032, 0.42, 6]} />
                    <meshBasicMaterial color="#F59E0B" />
                  </mesh>
                  <mesh position={[0, -0.05, 0]} rotation={[Math.PI, 0, 0]}>
                    <coneGeometry args={[0.085, 0.2, 8]} />
                    <meshBasicMaterial color="#F59E0B" />
                  </mesh>
                </group>
              ))}

              {/* Dozens of Small Cyan Upward Skin Friction Arrows hugging Pile Sidewalls */}
              {upArrowsProgress > 0.05 &&
                [-1.3, -2.2, -3.1, -4.0, -4.9, -5.8].map((sy, si) => (
                  <group key={si} scale={upArrowsProgress}>
                    {[-0.14, 0.14].map((sideX, sIdx) => (
                      <group key={sIdx} position={[sideX, sy + pulseUp * 0.7, 0.12]}>
                        <mesh position={[0, -0.14, 0]}>
                          <cylinderGeometry args={[0.025, 0.025, 0.28, 6]} />
                          <meshBasicMaterial color="#38BDF8" />
                        </mesh>
                        <mesh position={[0, 0.06, 0]}>
                          <coneGeometry args={[0.075, 0.16, 8]} />
                          <meshBasicMaterial color="#38BDF8" />
                        </mesh>
                      </group>
                    ))}
                  </group>
                ))}
            </group>
          ))}
        </group>
      )}

      {/* Scene 6: Uniform Load Spread Particles */}
      {showSpreadFlow && (
        <points geometry={spreadGeo}>
          <pointsMaterial color="#FBBF24" size={0.18} transparent opacity={0.92} depthWrite={false} />
        </points>
      )}
    </group>
  );
};
