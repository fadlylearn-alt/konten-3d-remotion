import React from 'react';
import * as THREE from 'three';
import { Easing, interpolate } from 'remotion';
import {
  getHebelTexture,
  getNylonTexture,
  getWoodTexture,
  V43_COLORS,
} from './textures';
import { V43_SCENES } from './timeline';

const ease = (frame: number, from: number, to: number, a = 0, b = 1) =>
  interpolate(frame, [from, to], [a, b], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

function hash(i: number, salt: number) {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

type Vec3 = [number, number, number];

/* ------------------------------------------------------------------ */
/* Reusable hardware models                                           */
/* ------------------------------------------------------------------ */

export const ForceArrow: React.FC<{
  position: Vec3;
  rotationZ?: number;
  length: number;
  color: string;
  opacity?: number;
  radius?: number;
}> = ({ position, rotationZ = 0, length, color, opacity = 1, radius = 0.045 }) => (
  <group position={position} rotation={[0, 0, rotationZ]}>
    <mesh position={[0, length / 2, 0]}>
      <cylinderGeometry args={[radius, radius, length, 12]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.45}
        roughness={0.35}
        transparent
        opacity={opacity}
      />
    </mesh>
    <mesh position={[0, length + 0.1, 0]}>
      <coneGeometry args={[radius * 2.4, 0.22, 14]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.45}
        roughness={0.35}
        transparent
        opacity={opacity}
      />
    </mesh>
  </group>
);

export const PlainNail: React.FC = () => (
  <group>
    <mesh castShadow rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.15]}>
      <cylinderGeometry args={[0.07, 0.07, 1.6, 16]} />
      <meshStandardMaterial color={V43_COLORS.steel} metalness={0.55} roughness={0.38} />
    </mesh>
    <mesh castShadow rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.7]}>
      <cylinderGeometry args={[0.17, 0.17, 0.11, 20]} />
      <meshStandardMaterial color="#CBD5E1" metalness={0.6} roughness={0.3} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1.02]}>
      <coneGeometry args={[0.07, 0.24, 14]} />
      <meshStandardMaterial color={V43_COLORS.steel} metalness={0.55} roughness={0.4} />
    </mesh>
  </group>
);

export const FischerSleeve: React.FC<{ expansion?: number }> = ({ expansion = 0 }) => {
  const nylonTex = getNylonTexture();
  const radial = 0.145 + expansion * 0.19;
  return (
    <group>
      {/* Body selongsong nilon */}
      <mesh castShadow rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 0.82, 20]} />
        <meshStandardMaterial map={nylonTex} color={V43_COLORS.nylonGrey} roughness={0.82} />
      </mesh>
      {/* Bantalan/oranye collar */}
      <mesh castShadow rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.38]}>
        <cylinderGeometry args={[0.21, 0.21, 0.12, 24]} />
        <meshStandardMaterial color={V43_COLORS.nylonOrange} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0, 0.445]}>
        <torusGeometry args={[0.19, 0.042, 10, 28]} />
        <meshStandardMaterial color={V43_COLORS.nylonOrange} roughness={0.5} />
      </mesh>
      {/* Empat sayap nilon bergerigi */}
      {[0, 1, 2, 3].map((k) => {
        const angle = (k * Math.PI) / 2;
        return (
          <group key={`wing-${k}`} rotation={[0, 0, angle]}>
            <mesh castShadow position={[radial, 0, -0.02]}>
              <boxGeometry args={[0.075, 0.26, 0.62]} />
              <meshStandardMaterial color={V43_COLORS.nylonGrey} roughness={0.85} />
            </mesh>
            {[-0.24, 0.02, 0.28].map((z, j) => (
              <mesh key={`tooth-${k}-${j}`} position={[radial + 0.045, 0, z]}>
                <boxGeometry args={[0.045, 0.32, 0.055]} />
                <meshStandardMaterial color={V43_COLORS.nylonOrange} roughness={0.55} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
};

export const SteelScrew: React.FC = () => (
  <group>
    <mesh castShadow rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
      <cylinderGeometry args={[0.085, 0.085, 1.0, 16]} />
      <meshStandardMaterial color="#E2E8F0" metalness={0.6} roughness={0.28} />
    </mesh>
    {Array.from({ length: 11 }).map((_, i) => (
      <mesh key={`thread-${i}`} position={[0, 0, -0.44 + i * 0.088]}>
        <torusGeometry args={[0.092, 0.022, 8, 20]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.55} roughness={0.32} />
      </mesh>
    ))}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.56]}>
      <coneGeometry args={[0.085, 0.2, 16]} />
      <meshStandardMaterial color="#CBD5E1" metalness={0.55} roughness={0.32} />
    </mesh>
    <mesh castShadow rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.58]}>
      <cylinderGeometry args={[0.21, 0.21, 0.16, 6]} />
      <meshStandardMaterial color="#CBD5E1" metalness={0.6} roughness={0.3} />
    </mesh>
    <mesh position={[0, 0, 0.665]}>
      <boxGeometry args={[0.24, 0.05, 0.02]} />
      <meshStandardMaterial color="#475569" roughness={0.5} />
    </mesh>
    <mesh position={[0, 0, 0.665]}>
      <boxGeometry args={[0.05, 0.24, 0.02]} />
      <meshStandardMaterial color="#475569" roughness={0.5} />
    </mesh>
  </group>
);

/* ------------------------------------------------------------------ */
/* Cutaway block + pores                                              */
/* ------------------------------------------------------------------ */

const ALL_PORES = Array.from({ length: 150 }).map((_, i) => ({
  x: -2.02 + hash(i, 1) * 4.04,
  y: -1.22 + hash(i, 2) * 2.44,
  z: -0.2 + hash(i, 3) * 0.54,
  r: 0.042 + hash(i, 4) * 0.065,
}));

const WallBlock: React.FC<{ pores: number }> = ({ pores }) => {
  const hebelTex = getHebelTexture();
  return (
    <group>
      {/* Back slab */}
      <mesh castShadow receiveShadow position={[0, 0, -0.45]}>
        <boxGeometry args={[4.6, 3.0, 0.12]} />
        <meshStandardMaterial map={hebelTex} roughness={0.96} />
      </mesh>
      {/* Frosted cutaway volume */}
      <mesh position={[0, 0, -0.03]}>
        <boxGeometry args={[4.6, 3.0, 0.78]} />
        <meshStandardMaterial
          map={hebelTex}
          color="#F1F3EC"
          transparent
          opacity={0.18}
          roughness={0.95}
          depthWrite={false}
        />
      </mesh>
      {/* Solid cut-away frame */}
      {[
        { pos: [0, 1.43, 0] as Vec3, size: [4.6, 0.14, 0.86] as Vec3 },
        { pos: [0, -1.43, 0] as Vec3, size: [4.6, 0.14, 0.86] as Vec3 },
        { pos: [-2.23, 0, 0] as Vec3, size: [0.14, 2.72, 0.86] as Vec3 },
        { pos: [2.23, 0, 0] as Vec3, size: [0.14, 2.72, 0.86] as Vec3 },
      ].map((b, i) => (
        <mesh key={`frame-${i}`} castShadow receiveShadow position={b.pos}>
          <boxGeometry args={b.size} />
          <meshStandardMaterial map={hebelTex} roughness={0.94} />
        </mesh>
      ))}
      {/* Micro pores / gelembung udara */}
      {ALL_PORES.slice(0, pores).map((p, i) => (
        <mesh key={`pore-${i}`} position={[p.x, p.y, p.z]}>
          <sphereGeometry args={[p.r, 8, 8]} />
          <meshStandardMaterial
            color={i % 4 === 0 ? '#8C9284' : '#6C7366'}
            roughness={1}
            metalness={0}
          />
        </mesh>
      ))}
    </group>
  );
};

const FallingDebris: React.FC<{
  frame: number;
  start: number;
  count?: number;
  originX?: number;
  originY?: number;
}> = ({ frame, start, count = 16, originX = 0, originY = 0.1 }) => {
  const t = Math.max(0, frame - start);
  return (
    <group>
      {Array.from({ length: count }).map((_, i) => {
        const cycle = (t * 1.7 + i * 31) % 170;
        const y = originY - cycle / 100;
        const x = originX + (hash(i, 41) - 0.5) * 1.0;
        const z = 0.45 + hash(i, 42) * 0.45;
        const s = 0.04 + hash(i, 43) * 0.05;
        const rot = (t * 0.09 + i) * 2;
        return (
          <mesh key={`debris-${i}`} position={[x, y, z]} rotation={[rot, rot * 0.7, 0]}>
            <boxGeometry args={[s, s * 0.8, s * 0.7]} />
            <meshStandardMaterial color={i % 3 === 0 ? '#B8B7AC' : '#D0CEC4'} roughness={1} />
          </mesh>
        );
      })}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* Main world diorama for scenes 1, 3, 4, 5, 6, 7A                     */
/* ------------------------------------------------------------------ */

export const World43: React.FC<{ frame: number }> = ({ frame }) => {
  const hebelTex = getHebelTexture();
  const woodTex = getWoodTexture();

  const inS1 = frame < V43_SCENES.S1_HOOK.end;
  const inS3 = frame >= V43_SCENES.S3_PORI.start && frame < V43_SCENES.S3_PORI.end;
  const inS4 = frame >= V43_SCENES.S4_LONGGAR.start && frame < V43_SCENES.S4_LONGGAR.end;
  const inS5 = frame >= V43_SCENES.S5_FISCHER.start && frame < V43_SCENES.S5_FISCHER.end;
  const inS6 = frame >= V43_SCENES.S6_KUNCI.start && frame < V43_SCENES.S6_KUNCI.end;
  const inS7 = frame >= V43_SCENES.S7_RESULT.start;

  const poreCount = inS3 ? 130 : inS7 ? 55 : 85;

  /* Scene 1 — Hook: paku polos melorot */
  const s1Pull = inS1 ? ease(frame, 18, 210) : 0;
  const nailZ1 = 0.62 + s1Pull * 0.32;
  const nailY1 = 0.14 - s1Pull * 0.28;
  const nailRot1 = -s1Pull * 0.4;

  /* Scene 4 — Longgar: paku dihantam lalu lepas */
  const s4Start = V43_SCENES.S4_LONGGAR.start;
  const s4End = V43_SCENES.S4_LONGGAR.end;
  const s4HammerIn = inS4 ? ease(frame, s4Start + 18, s4Start + 100) : 1;
  const s4PullOut = inS4 ? ease(frame, s4Start + 142, s4End - 14) : 0;
  const s4HammerActive = inS4 && frame < s4Start + 118;
  const s4NailZ = THREE.MathUtils.lerp(0.62, -0.28, s4HammerIn) + s4PullOut * 1.18;
  const s4NailY = 0.14 - s4PullOut * 0.3;
  const s4NailRot = -s4PullOut * 0.36;
  const s4HammerZ =
    s4NailZ + 0.7 + 0.24 + Math.abs(Math.sin((frame - s4Start) * 0.65)) * 0.42;
  const s4HoleR = THREE.MathUtils.lerp(0.15, 0.3, s4HammerIn) + s4PullOut * 0.04;

  /* Scene 5 — Fischer: bor lalu selongsong masuk */
  const s5Start = V43_SCENES.S5_FISCHER.start;
  const s5End = V43_SCENES.S5_FISCHER.end;
  const s5DrillIn = inS5 ? ease(frame, s5Start + 16, s5Start + 92) : 1;
  const s5DrillOut = inS5 ? ease(frame, s5Start + 98, s5Start + 138) : 1;
  const s5DrillZ = THREE.MathUtils.lerp(1.55, 0.58, s5DrillIn) + s5DrillOut * 1.15;
  const s5ShowDrill = inS5 && frame < s5Start + 152;
  const s5SleeveIn = inS5 ? ease(frame, s5Start + 122, s5End - 14) : 1;
  const s5SleeveZ = THREE.MathUtils.lerp(1.55, -0.1, s5SleeveIn);
  const s5HoleVisible = s5DrillIn > 0.45;

  /* Scene 6 — Kunci 4 sisi: sekrup masuk, sayap mekar */
  const s6Start = V43_SCENES.S6_KUNCI.start;
  const s6End = V43_SCENES.S6_KUNCI.end;
  const s6ScrewIn = inS6 ? ease(frame, s6Start + 14, s6Start + 118) : 1;
  const s6Expand = inS6 ? ease(frame, s6Start + 68, s6Start + 162) : 1;
  const s6Load = inS6 ? ease(frame, s6Start + 122, s6End - 18) : 0;
  const s6Exp = THREE.MathUtils.lerp(0.12, 1, s6Expand);
  const s6ScrewZ = THREE.MathUtils.lerp(1.5, 0.6, s6ScrewIn);
  const s6Spin = frame * 0.55;

  /* Scene 7 — Hasil: rak terpasang */
  const s7Mount = inS7 ? ease(frame, V43_SCENES.S7_RESULT.start, V43_SCENES.S7_RESULT.start + 38) : 1;
  const s7YOff = (1 - s7Mount) * 0.55;
  const anchorPulse = 0.72 + 0.28 * Math.abs(Math.sin(frame * 0.1));

  return (
    <group position={[0, 1.55, 0]}>
      {/* Diorama base plinth */}
      <mesh position={[0, -1.68, 0.05]} receiveShadow castShadow>
        <boxGeometry args={[5.4, 0.26, 1.95]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.9} />
      </mesh>

      <WallBlock pores={poreCount} />

      {/* Scene 1 — paku polos melorot + beban turun + plester rontok */}
      {inS1 && (
        <group>
          <mesh position={[0, 0.14, 0.365]}>
            <ringGeometry args={[0.14, 0.25, 28]} />
            <meshBasicMaterial color="#111827" side={THREE.DoubleSide} transparent opacity={0.9} />
          </mesh>
          <group position={[0, nailY1, nailZ1]} rotation={[0, 0, nailRot1]}>
            <PlainNail />
          </group>
          {/* beban menggantung */}
          <mesh position={[0, nailY1 - 0.34, 0.95]}>
            <cylinderGeometry args={[0.02, 0.02, 0.42, 8]} />
            <meshStandardMaterial color="#334155" roughness={0.5} />
          </mesh>
          <mesh castShadow position={[0, nailY1 - 0.76, 0.92]}>
            <boxGeometry args={[0.36, 0.44, 0.3]} />
            <meshStandardMaterial color="#475569" roughness={0.62} metalness={0.2} />
          </mesh>
          <ForceArrow
            position={[0.62, nailY1 - 1.0, 0.9]}
            rotationZ={Math.PI}
            length={0.56}
            color={V43_COLORS.danger}
            opacity={0.9}
          />
          <FallingDebris frame={frame} start={0} count={18} originX={0.02} originY={0.1} />
        </group>
      )}

      {/* Scene 3 — pori mikro AAC: ring pindai cyan halus */}
      {inS3 && (
        <group>
          <mesh position={[0, 0.08, 0.37]}>
            <ringGeometry args={[0.62, 0.68, 48]} />
            <meshBasicMaterial
              color={V43_COLORS.cyanBright}
              side={THREE.DoubleSide}
              transparent
              opacity={0.45 + Math.sin(frame * 0.09) * 0.22}
            />
          </mesh>
          <mesh position={[0, 0.08, 0.37]}>
            <ringGeometry args={[0.3, 0.34, 36]} />
            <meshBasicMaterial
              color={V43_COLORS.amber2}
              side={THREE.DoubleSide}
              transparent
              opacity={0.4 + Math.sin(frame * 0.11 + 1.2) * 0.2}
            />
          </mesh>
        </group>
      )}

      {/* Scene 4 — paku dihantam, pori remuk, paku lepas saat ditarik beban */}
      {inS4 && (
        <group>
          {/* lubang remuk */}
          <mesh position={[0, 0.14, 0.365]}>
            <ringGeometry args={[0.1, s4HoleR, 30]} />
            <meshBasicMaterial color="#111827" side={THREE.DoubleSide} transparent opacity={0.92} />
          </mesh>
          <mesh position={[0, 0.14, -0.22]}>
            <circleGeometry args={[s4HoleR * 0.72, 24]} />
            <meshBasicMaterial color="#111827" transparent opacity={0.5} />
          </mesh>
          <group position={[0, s4NailY, s4NailZ]} rotation={[0, 0, s4NailRot]}>
            <PlainNail />
          </group>

          {/* gelombang getaran merah saat palu menghantam */}
          {s4HammerActive &&
            [0, 1, 2].map((i) => {
              const cycle = ((frame - (s4Start + 18)) * 0.075 + i * 0.33) % 1;
              const sc = 1 + cycle * 3.4;
              return (
                <mesh key={`vib-${i}`} position={[0, 0.14, 0.38]} scale={[sc, sc, 1]}>
                  <ringGeometry args={[0.2, 0.27, 32]} />
                  <meshBasicMaterial
                    color={V43_COLORS.danger}
                    side={THREE.DoubleSide}
                    transparent
                    opacity={Math.max(0, 1 - cycle) * 0.7 * s4HammerIn}
                  />
                </mesh>
              );
            })}

          {/* palu */}
          {s4HammerActive && (
            <group position={[0, 0.14, s4HammerZ]}>
              <mesh castShadow>
                <boxGeometry args={[0.56, 0.34, 0.28]} />
                <meshStandardMaterial color="#64748B" metalness={0.4} roughness={0.45} />
              </mesh>
              <mesh castShadow rotation={[0.75, 0, 0.35]} position={[0.42, 0.34, 0.36]}>
                <cylinderGeometry args={[0.06, 0.07, 1.0, 12]} />
                <meshStandardMaterial color={V43_COLORS.wood} roughness={0.8} />
              </mesh>
            </group>
          )}

          <FallingDebris frame={frame} start={s4Start + 18} count={20} originX={0} originY={0.1} />

          {s4PullOut > 0.03 && (
            <ForceArrow
              position={[0, s4NailY - 0.52, 1.08]}
              rotationZ={Math.PI}
              length={0.72}
              color={V43_COLORS.danger}
              opacity={Math.min(1, s4PullOut * 1.3)}
            />
          )}
        </group>
      )}

      {/* Scene 5 — bor presisi lalu selongsong Fischer meluncur rata */}
      {inS5 && (
        <group>
          {s5HoleVisible && (
            <>
              <mesh position={[0, 0.14, 0.365]}>
                <ringGeometry args={[0.11, 0.2, 30]} />
                <meshBasicMaterial color="#111827" side={THREE.DoubleSide} transparent opacity={0.9} />
              </mesh>
              <mesh position={[0, 0.14, -0.22]}>
                <circleGeometry args={[0.17, 24]} />
                <meshBasicMaterial color="#0B1017" transparent opacity={0.82} />
              </mesh>
            </>
          )}

          {s5ShowDrill && (
            <group position={[0, 0.14, s5DrillZ]} rotation={[0, 0, frame * 0.85]}>
              <mesh castShadow rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
                <cylinderGeometry args={[0.075, 0.075, 1.05, 16]} />
                <meshStandardMaterial color="#CBD5E1" metalness={0.6} roughness={0.3} />
              </mesh>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.63]}>
                <coneGeometry args={[0.075, 0.2, 16]} />
                <meshStandardMaterial color="#94A3B8" metalness={0.55} roughness={0.32} />
              </mesh>
              {[0, 1, 2, 3].map((i) => (
                <mesh key={`flute-${i}`} position={[0, 0, -0.38 + i * 0.22]}>
                  <torusGeometry args={[0.08, 0.025, 8, 18]} />
                  <meshStandardMaterial color="#64748B" metalness={0.5} roughness={0.35} />
                </mesh>
              ))}
            </group>
          )}

          <group position={[0, 0.14, s5SleeveZ]}>
            <FischerSleeve expansion={0.06} />
          </group>
        </group>
      )}

      {/* Scene 6 — sekrup baja mekarkan 4 sayap nilon (terkunci) */}
      {inS6 && (
        <group>
          {/* fischer sudah rata & mengembang */}
          <group position={[0, 0.14, -0.1]}>
            <FischerSleeve expansion={s6Exp} />
          </group>
          <group position={[0, 0.14, s6ScrewZ]} rotation={[0, 0, s6Spin]}>
            <SteelScrew />
          </group>

          {/* Panah gaya cyan-amber ke segala sisi */}
          {s6Expand > 0.05 &&
            [45, 135, 225, 315].map((deg, i) => {
              const a = (deg * Math.PI) / 180;
              const r = 0.34 + s6Expand * 0.1;
              return (
                <ForceArrow
                  key={`force-${deg}`}
                  position={[Math.cos(a) * r, 0.14 + Math.sin(a) * r, 0.5]}
                  rotationZ={a - Math.PI / 2}
                  length={0.28 + s6Expand * 0.38}
                  color={i % 2 === 0 ? V43_COLORS.cyanBright : V43_COLORS.amber2}
                  opacity={Math.min(1, s6Expand * 1.25) * 0.95}
                />
              );
            })}

          {/* Beban berat ditarik ke bawah, sambungan tetap kokoh */}
          {s6Load > 0.03 && (
            <group>
              <mesh position={[1.42, 0.2, 0.86]} castShadow>
                <boxGeometry args={[0.72, 0.09, 0.52]} />
                <meshStandardMaterial color="#475569" roughness={0.5} metalness={0.3} />
              </mesh>
              <ForceArrow
                position={[1.42, 0.08, 0.96]}
                rotationZ={Math.PI}
                length={0.72}
                color={V43_COLORS.amber}
                opacity={Math.min(1, s6Load * 1.2)}
              />
              <mesh position={[1.42, -0.92 - s6Load * 0.1, 0.96]} castShadow>
                <boxGeometry args={[0.32, 0.38, 0.28]} />
                <meshStandardMaterial color="#334155" roughness={0.6} metalness={0.15} />
              </mesh>
            </group>
          )}
        </group>
      )}

      {/* Scene 7A — rak dinding terpasang kokoh dengan 2 titik fischer */}
      {inS7 && (
        <group>
          {/* titik angkur fischer menyala halus di balik dinding */}
          {[-1.0, 1.0].map((ax, i) => (
            <group key={`anchor-${i}`} position={[ax, 0.22, 0.42]}>
              <mesh position={[0, 0, -0.15]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.11, 0.11, 0.42, 16]} />
                <meshStandardMaterial color="#94A3B8" metalness={0.55} roughness={0.35} />
              </mesh>
              <mesh>
                <ringGeometry args={[0.13, 0.2, 28]} />
                <meshBasicMaterial
                  color={V43_COLORS.cyanBright}
                  side={THREE.DoubleSide}
                  transparent
                  opacity={anchorPulse}
                />
              </mesh>
              <mesh position={[0, 0, 0.01]}>
                <circleGeometry args={[0.08, 20]} />
                <meshBasicMaterial color={V43_COLORS.amber2} transparent opacity={0.95} />
              </mesh>
            </group>
          ))}

          <group position={[0, 0.56 + s7YOff, 0.96]}>
            {/* papan rak kayu */}
            <mesh castShadow receiveShadow position={[0, 0, 0]}>
              <boxGeometry args={[2.95, 0.12, 0.88]} />
              <meshStandardMaterial map={woodTex} roughness={0.74} />
            </mesh>
            {/* bracket TV / rak */}
            {[-1.05, 1.05].map((bx, i) => (
              <group key={`bracket-${i}`} position={[bx, 0, 0]}>
                <mesh castShadow position={[0, -0.34, -0.4]}>
                  <boxGeometry args={[0.075, 0.64, 0.085]} />
                  <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.35} />
                </mesh>
                <mesh castShadow position={[0, -0.62, 0.02]}>
                  <boxGeometry args={[0.075, 0.075, 0.8]} />
                  <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.35} />
                </mesh>
              </group>
            ))}
            {/* tanaman kecil */}
            <mesh castShadow position={[0.8, 0.25, 0]}>
              <cylinderGeometry args={[0.18, 0.14, 0.34, 16]} />
              <meshStandardMaterial color="#D97706" roughness={0.6} />
            </mesh>
            {[0, 1, 2].map((i) => (
              <mesh key={`leaf-${i}`} position={[0.8 + (i - 1) * 0.12, 0.52 + (i % 2) * 0.12, (i - 1) * 0.1]}>
                <sphereGeometry args={[0.15, 12, 10]} />
                <meshStandardMaterial color={V43_COLORS.foliage} roughness={0.8} />
              </mesh>
            ))}
            {/* buku / aksesori kotak */}
            <mesh castShadow position={[-0.72, 0.21, 0]}>
              <boxGeometry args={[0.56, 0.3, 0.34]} />
              <meshStandardMaterial color="#0F766E" roughness={0.65} />
            </mesh>
            <mesh castShadow position={[-0.72, 0.39, 0]}>
              <boxGeometry args={[0.42, 0.07, 0.26]} />
              <meshStandardMaterial color="#F59E0B" roughness={0.6} />
            </mesh>
          </group>
        </group>
      )}
    </group>
  );
};

/* ------------------------------------------------------------------ */
/* CTA Affiliate turntable 3D model                                   */
/* ------------------------------------------------------------------ */

export const ProductTurntable43: React.FC<{ frame: number }> = ({ frame }) => {
  const spin = frame * 0.02;
  return (
    <group>
      {/* Pedestal glow rings (tetap, tidak ikut berputar) */}
      <mesh position={[0, 2.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.15, 0.035, 10, 64]} />
        <meshStandardMaterial
          color={V43_COLORS.cyanBright}
          emissive={V43_COLORS.cyanBright}
          emissiveIntensity={0.8}
          roughness={0.3}
        />
      </mesh>
      <mesh position={[0, 2.03, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.55, 0.022, 8, 64]} />
        <meshStandardMaterial
          color={V43_COLORS.amber}
          emissive={V43_COLORS.amber}
          emissiveIntensity={0.6}
          roughness={0.35}
          transparent
          opacity={0.55}
        />
      </mesh>

      {/* Model produk: Fischer nilon mekar + sekrup baja (turntable) */}
      <group position={[0, 2.78, 0]} scale={1.5} rotation={[0, spin, 0]}>
        <group position={[0, 0, -0.18]}>
          <FischerSleeve expansion={1} />
          <group position={[0, 0, 0.06]} rotation={[0, 0, frame * 0.25]}>
            <SteelScrew />
          </group>
        </group>
      </group>
    </group>
  );
};
