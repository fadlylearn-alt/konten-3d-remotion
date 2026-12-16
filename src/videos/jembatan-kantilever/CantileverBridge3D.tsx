import React, { useMemo } from 'react';
import * as THREE from 'three';
import { getBridgeAsphaltTexture, getBridgeConcreteTexture } from './textures';
import { BRIDGE } from './timeline';

/* ------------------------------------------------------------------ */
/* Kereta Cetakan Baja Kuning (Form Traveler) di ujung pengecoran      */
/* ------------------------------------------------------------------ */
const FormTraveler3D: React.FC<{ x: number; dir: 1 | -1 }> = ({ x, dir }) => (
  <group position={[x, BRIDGE.DECK_Y, 0]}>
    {/* Frame atas kuning mencengkeram ujung segmen */}
    <mesh position={[0, 0.52, 0]} castShadow>
      <boxGeometry args={[1.18, 0.22, 2.35]} />
      <meshStandardMaterial color="#FACC15" roughness={0.45} metalness={0.25} />
    </mesh>
    {/* Kaki gantung samping membungkus segmen */}
    {[-1.08, 1.08].map((fz, i) => (
      <mesh key={i} position={[dir * 0.12, -0.05, fz]}>
        <boxGeometry args={[0.92, 1.15, 0.14]} />
        <meshStandardMaterial color="#EAB308" roughness={0.5} />
      </mesh>
    ))}
    {/* Penopang diagonal atas */}
    <mesh position={[-dir * 0.22, 0.85, 0]} rotation={[0, 0, dir * 0.45]}>
      <boxGeometry args={[0.16, 0.95, 2.0]} />
      <meshStandardMaterial color="#F59E0B" />
    </mesh>
  </group>
);

export interface CantileverBridgeProps {
  frame: number;
  segmentsProgress: number; // 0..4 (e.g. 2.5 = 2 pairs built + 3rd pair growing symmetrically)
  girderOpacity: number;    // 1 = solid concrete, 0.32 = semi-transparent X-ray for tendon cables
  showTravelers: boolean;
  showPierForceArrows: boolean; // Scene 3 downward vertical load arrows on pier shaft
  showTopTendons: boolean;      // Scene 5 glowing gold post-tension tendons
  tendonPullActive: boolean;    // Scene 5 animated tension pull particles
  closureDropProgress: number;  // 0..1 mid-span closure segment snapping at x=0 (Scene 6)
  bottomLockGlow: number;       // 0..1 bottom continuity cable cyan-amber lock wave (Scene 6)
  showCompletedRoadAndCars: boolean; // Scene 7 asphalt road + mini cars
}

export const CantileverBridge3D: React.FC<CantileverBridgeProps> = ({
  frame,
  segmentsProgress,
  girderOpacity,
  showTravelers,
  showPierForceArrows,
  showTopTendons,
  tendonPullActive,
  closureDropProgress,
  bottomLockGlow,
  showCompletedRoadAndCars,
}) => {
  const concreteTex = getBridgeConcreteTexture();
  const asphaltTex = getBridgeAsphaltTexture();

  const girderTransparent = girderOpacity < 0.99;
  const builtFullCount = Math.floor(segmentsProgress);
  const partialFrac = segmentsProgress - builtFullCount;

  // Scene 5: Animated gold tension pull particles streaming inward toward pier head
  const pullGeo = useMemo(() => {
    const count = 84;
    const pos = new Float32Array(count * 3);
    const phase = (frame * 0.055) % 1;
    for (let i = 0; i < count; i++) {
      const t = ((i / count) + phase) % 1;
      const pierX = i % 2 === 0 ? BRIDGE.PIER_L_X : BRIDGE.PIER_R_X;
      const sideSign = (i % 4 < 2 ? -1 : 1);
      const dist = (1 - t) * 4.5;
      pos[i * 3] = pierX + sideSign * dist;
      pos[i * 3 + 1] = BRIDGE.DECK_Y - 0.14;
      pos[i * 3 + 2] = ((i % 3) - 1) * 0.45 + 0.85;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geo;
  }, [frame]);

  const piers = [BRIDGE.PIER_L_X, BRIDGE.PIER_R_X];
  const carColors = ['#EF4444', '#F59E0B', '#38BDF8', '#10B981', '#F8FAFC'];
  const arrowSlide = (frame * 0.08) % 1.4;

  return (
    <group>
      {/* 1. Twin Giant Concrete Piers rooted in Canyon Slopes */}
      {piers.map((px, pi) => (
        <group key={`pier-${pi}`} position={[px, 0, -0.4]}>
          {/* Rock Footing anchored firmly at y = -2.6 */}
          <mesh position={[0, -2.55, 0]} receiveShadow>
            <boxGeometry args={[2.5, 0.9, 2.8]} />
            <meshStandardMaterial map={concreteTex} roughness={0.9} />
          </mesh>
          {/* Tapered Tall Pier Column (y = -2.2 .. +3.6) */}
          <mesh position={[0, 0.7, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.25, 5.8, 1.9]} />
            <meshStandardMaterial map={concreteTex} roughness={0.85} />
          </mesh>
          {/* Pier Head Table (y = +3.6 .. +4.8) */}
          <mesh position={[0, BRIDGE.DECK_Y - 0.65, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.95, 1.3, 2.1]} />
            <meshStandardMaterial map={concreteTex} roughness={0.82} />
          </mesh>

          {/* Scene 3: Vertical Load Transfer Arrows down Pier Shaft */}
          {showPierForceArrows &&
            [2.4, 0.6, -1.2].map((ay, ai) => (
              <group key={ai} position={[0, ay - arrowSlide, 1.15]}>
                <mesh position={[0, 0.35, 0]}>
                  <cylinderGeometry args={[0.08, 0.08, 0.7, 8]} />
                  <meshBasicMaterial color="#F59E0B" />
                </mesh>
                <mesh position={[0, -0.1, 0]} rotation={[Math.PI, 0, 0]}>
                  <coneGeometry args={[0.2, 0.42, 10]} />
                  <meshBasicMaterial color="#38BDF8" />
                </mesh>
              </group>
            ))}

          {/* 2. Balanced Symmetrical Box Girder Segments Left & Right of Pier */}
          {Array.from({ length: BRIDGE.SEG_COUNT }).map((_, si) => {
            const segIdx = si + 1; // 1..4
            const scaleAmt =
              segIdx <= builtFullCount
                ? 1
                : segIdx === builtFullCount + 1 && partialFrac > 0.05
                ? partialFrac
                : 0;
            if (scaleAmt <= 0.03) return null;

            const h = 1.35 - si * 0.18; // tapers cleanly toward mid-span!
            const centerDist = 0.98 + si * BRIDGE.SEG_W + BRIDGE.SEG_W / 2;

            return [-1, 1].map((sideSign) => {
              const sx = sideSign * centerDist;
              return (
                <mesh
                  key={`seg-${si}-${sideSign}`}
                  position={[sx, BRIDGE.DECK_Y - h / 2, 0]}
                  scale={[scaleAmt, scaleAmt, 1]}
                  castShadow
                  receiveShadow
                >
                  <boxGeometry args={[BRIDGE.SEG_W - 0.04, h, 2.1]} />
                  <meshStandardMaterial
                    map={concreteTex}
                    roughness={0.82}
                    transparent={girderTransparent}
                    opacity={girderOpacity}
                    depthWrite={!girderTransparent}
                  />
                </mesh>
              );
            });
          })}

          {/* Twin Yellow Form Travelers at active leading tips */}
          {showTravelers && segmentsProgress >= 0.4 && (
            <>
              <FormTraveler3D
                x={-(0.98 + Math.min(BRIDGE.SEG_COUNT - 0.3, segmentsProgress) * BRIDGE.SEG_W)}
                dir={-1}
              />
              <FormTraveler3D
                x={0.98 + Math.min(BRIDGE.SEG_COUNT - 0.3, segmentsProgress) * BRIDGE.SEG_W}
                dir={1}
              />
            </>
          )}

          {/* Scene 5: Glowing Gold Post-Tensioning Steel Tendon Cables along Top Deck */}
          {showTopTendons && (
            <group position={[0, BRIDGE.DECK_Y - 0.18, 0.4]}>
              {[-0.4, 0.4].map((tz, ti) => (
                <mesh key={ti} position={[0, 0, tz]}>
                  <boxGeometry args={[10.4, 0.1, 0.1]} />
                  <meshStandardMaterial
                    color="#FDE047"
                    emissive="#F59E0B"
                    emissiveIntensity={0.85}
                    metalness={0.5}
                  />
                </mesh>
              ))}
            </group>
          )}
        </group>
      ))}

      {/* Scene 5: Animated Inward Tension Pull Particles */}
      {tendonPullActive && (
        <points geometry={pullGeo}>
          <pointsMaterial color="#FBBF24" size={0.18} transparent opacity={0.95} depthWrite={false} />
        </points>
      )}

      {/* 3. Outer Approach Deck Connectors tying Piers to Valley Cliffs (+-11.2 .. +-14.0) */}
      {[-1, 1].map((sign) => (
        <mesh key={`app-${sign}`} position={[sign * 12.6, BRIDGE.DECK_Y - 0.32, -0.4]} receiveShadow>
          <boxGeometry args={[2.9, 0.65, 2.1]} />
          <meshStandardMaterial map={concreteTex} roughness={0.85} />
        </mesh>
      ))}

      {/* 4. Scene 6: Mid-Span Closure Segment at x = 0 */}
      {closureDropProgress > 0.02 && (
        <group position={[0, BRIDGE.DECK_Y - 0.33 + (1 - closureDropProgress) * 2.4, -0.4]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.96, 0.66, 2.1]} />
            <meshStandardMaterial
              map={concreteTex}
              emissive={bottomLockGlow > 0.2 ? '#38BDF8' : '#000000'}
              emissiveIntensity={bottomLockGlow * 0.45}
            />
          </mesh>
        </group>
      )}

      {/* Bottom Continuity Tendon Glow across Center Span (Scene 6) */}
      {bottomLockGlow > 0.05 && (
        <mesh position={[0, BRIDGE.DECK_Y - 0.58, 0.25]}>
          <boxGeometry args={[12.5, 0.14, 0.18]} />
          <meshBasicMaterial color="#38BDF8" transparent opacity={bottomLockGlow} />
        </mesh>
      )}

      {/* 5. Scene 7: Completed Asphalt Roadway, Guardrails & Mini Cars */}
      {showCompletedRoadAndCars && (
        <group position={[0, BRIDGE.DECK_Y + 0.02, -0.4]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[28, 2.0]} />
            <meshStandardMaterial map={asphaltTex} roughness={0.88} />
          </mesh>
          {/* Concrete Road Guardrails */}
          {[-0.98, 0.98].map((rz, i) => (
            <mesh key={i} position={[0, 0.12, rz]}>
              <boxGeometry args={[28, 0.22, 0.12]} />
              <meshStandardMaterial color="#E2E8F0" />
            </mesh>
          ))}
          {/* Mini Cars driving across high above canyon */}
          {carColors.map((col, idx) => {
            const laneZ = idx % 2 === 0 ? 0.42 : -0.42;
            const dir = idx % 2 === 0 ? 1 : -1;
            const speed = 0.11 + (idx % 3) * 0.025;
            const cx = ((((frame * speed * dir + idx * 5.8) % 26) + 26) % 26) - 13;
            return (
              <group key={idx} position={[cx, 0.16, laneZ]}>
                <mesh castShadow>
                  <boxGeometry args={[0.88, 0.26, 0.46]} />
                  <meshStandardMaterial color={col} />
                </mesh>
                <mesh position={[0, 0.18, 0]}>
                  <boxGeometry args={[0.48, 0.18, 0.4]} />
                  <meshStandardMaterial color="#1E293B" />
                </mesh>
                <mesh position={[dir * 0.45, 0.03, 0]}>
                  <boxGeometry args={[0.04, 0.1, 0.35]} />
                  <meshBasicMaterial color="#FEF08A" />
                </mesh>
              </group>
            );
          })}
        </group>
      )}
    </group>
  );
};
