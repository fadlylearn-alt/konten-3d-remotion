import React, { useMemo } from 'react';
import * as THREE from 'three';
import { getStressHeatmapColor } from '../../utils/v4Realism';
import { buildOpticalRayBundle, buildProfileRayBundle, OpticalRay, WT_STREET } from './optics';
import { createHeatSpotTexture } from './textures';

interface BeamSegmentProps {
  from: THREE.Vector3;
  to: THREE.Vector3;
  radius: number;
  color: string;
  opacity: number;
  showArrow?: boolean;
  pulsePhase?: number;
}

const BeamSegment: React.FC<BeamSegmentProps> = ({
  from,
  to,
  radius,
  color,
  opacity,
  showArrow = false,
  pulsePhase,
}) => {
  const { mid, quat, len } = useMemo(() => {
    const dir = new THREE.Vector3().subVectors(to, from);
    const length = dir.length();
    const midpoint = new THREE.Vector3().addVectors(from, to).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize(),
    );
    return { mid: midpoint, quat: q, len: length };
  }, [from, to]);

  if (opacity <= 0.01 || len < 0.05) return null;

  const pulsePos =
    pulsePhase !== undefined ? new THREE.Vector3().lerpVectors(from, to, pulsePhase) : null;

  return (
    <group>
      <mesh position={mid} quaternion={quat}>
        <cylinderGeometry args={[radius, radius, len, 6]} />
        <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} />
      </mesh>
      {showArrow && (
        <mesh
          position={new THREE.Vector3().lerpVectors(from, to, 0.72)}
          quaternion={quat}
        >
          <coneGeometry args={[radius * 3.1, Math.min(0.68, len * 0.22), 7]} />
          <meshBasicMaterial color={color} transparent opacity={Math.min(1, opacity + 0.14)} depthWrite={false} />
        </mesh>
      )}
      {pulsePos && (
        <mesh position={pulsePos}>
          <sphereGeometry args={[radius * 2.1, 6, 6]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={Math.min(1, opacity * 1.15)} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
};

export interface OpticalRays3DProps {
  frame: number;
  /** 'full3d' uses 3 vertical columns for exterior/hook, 'profile' keeps a crisp clean 2D central plane. */
  mode?: 'full3d' | 'profile';
  /** 0..1 visibility of incoming parallel sun rays. */
  incomingOpacity?: number;
  /** 0..1 visibility of reflected rays converging onto the Jaguar focal point. */
  reflectedOpacity?: number;
  /** 0..1 heat intensity driving stress heatmap color (yellow -> orange -> red). */
  heat01?: number;
  /** 0..1 louvre diffusion scatter mix (0 = razor focal laser, 1 = scattered safe light). */
  diffusion01?: number;
  /** 0..1 visibility of the glowing asphalt/curb heat spot decal. */
  spotOpacity?: number;
}

/**
 * Physically accurate sunlight reflection rays for the concave south facade of 20 Fenchurch Street.
 * Every ray stays strictly proportional and 100% inside the 9:16 portrait frame!
 */
export const OpticalRays3D: React.FC<OpticalRays3DProps> = ({
  frame,
  mode = 'full3d',
  incomingOpacity = 0.75,
  reflectedOpacity = 0.85,
  heat01 = 0.65,
  diffusion01 = 0,
  spotOpacity = 0.9,
}) => {
  const rays: OpticalRay[] = useMemo(
    () => (mode === 'profile' ? buildProfileRayBundle(8) : buildOpticalRayBundle(6, [-0.52, 0, 0.52])),
    [mode],
  );
  const heatSpotTex = useMemo(() => createHeatSpotTexture(), []);

  const diff = Math.max(0, Math.min(1, diffusion01));
  const heat = Math.max(0, Math.min(1, heat01));
  const reflectedColor = diff > 0.5 ? '#A7F3D0' : getStressHeatmapColor(0.35 + heat * 0.65);
  const focalRadius = 1.65 + heat * 1.35 + Math.sin(frame * 0.22) * 0.14;
  const spotColor = diff > 0.45 ? '#34D399' : heat > 0.65 ? '#FF4517' : '#F97316';

  return (
    <group>
      {rays.map((ray) => {
        const pIn = ((frame * 0.03 + ray.id * 0.17) % 1 + 1) % 1;
        const pOut = ((frame * 0.038 + ray.id * 0.13) % 1 + 1) % 1;
        const radiusBase = mode === 'profile' ? 0.085 : 0.068;

        return (
          <group key={`ray-${ray.id}`}>
            {/* Incoming parallel sunlight ray */}
            <BeamSegment
              from={ray.incomingStart}
              to={ray.hitPoint}
              radius={radiusBase}
              color="#FFF4B8"
              opacity={incomingOpacity * 0.72}
              showArrow={mode === 'profile' && ray.id % 2 === 0}
              pulsePhase={pIn}
            />

            {/* Small specular glint dot where ray hits the glass panel */}
            {incomingOpacity > 0.1 && (
              <mesh position={ray.hitPoint}>
                <sphereGeometry args={[diff > 0.45 ? 0.15 : 0.22, 6, 6]} />
                <meshBasicMaterial
                  color={diff > 0.45 ? '#E2E8F0' : '#FEF08A'}
                  transparent
                  opacity={Math.min(1, incomingOpacity * 0.9)}
                  depthWrite={false}
                />
              </mesh>
            )}

            {/* Focused reflected ray converging onto Jaguar / sidewalk hotspot */}
            {diff < 0.95 && (
              <BeamSegment
                from={ray.hitPoint}
                to={ray.reflectedEnd}
                radius={radiusBase * (1.05 + heat * 0.4)}
                color={reflectedColor}
                opacity={reflectedOpacity * (1 - diff) * 0.88}
                showArrow={mode === 'profile'}
                pulsePhase={pOut}
              />
            )}

            {/* Safe scattered diffused rays after aluminium brise-soleil retrofit */}
            {diff > 0.05 &&
              ray.diffusedEnds.map((de, di) => (
                <BeamSegment
                  key={`df-${di}`}
                  from={ray.hitPoint}
                  to={de}
                  radius={0.042}
                  color="#D1FAE5"
                  opacity={reflectedOpacity * diff * 0.42}
                  showArrow={mode === 'profile' && di === 1 && ray.id % 2 === 0}
                />
              ))}
          </group>
        );
      })}

      {/* Intense glowing heat spot concentrated on asphalt & sidewalk beside Jaguar */}
      {spotOpacity > 0.02 && (
        <>
          <mesh
            position={[WT_STREET.focus[0] + 0.55, 0.025, WT_STREET.focus[2]]}
            rotation={[-Math.PI / 2, 0, 0]}
            renderOrder={2}
          >
            <planeGeometry args={[focalRadius * 2.1, focalRadius * 2.5]} />
            <meshBasicMaterial
              map={heatSpotTex}
              color={spotColor}
              transparent
              opacity={spotOpacity * (diff > 0.45 ? 0.35 : 0.92)}
              depthWrite={false}
            />
          </mesh>
          {/* Glowing focal core orb for S3 optics climax */}
          {diff < 0.5 && (
            <mesh
              position={[WT_STREET.focus[0], WT_STREET.focus[1], WT_STREET.focus[2]]}
              scale={0.78 + heat * 0.55 + Math.sin(frame * 0.28) * 0.08}
            >
              <sphereGeometry args={[0.56, 12, 10]} />
              <meshBasicMaterial
                color={getStressHeatmapColor(0.55 + heat * 0.45)}
                transparent
                opacity={spotOpacity * (1 - diff) * 0.52}
                depthWrite={false}
              />
            </mesh>
          )}
          {/* Subtle animated ground heat ring */}
          <mesh
            position={[WT_STREET.focus[0] + 0.35, 0.032, WT_STREET.focus[2]]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={0.9 + ((frame * 0.035) % 1) * 0.85}
          >
            <ringGeometry args={[0.92, 1.08, 28]} />
            <meshBasicMaterial
              color={diff > 0.45 ? '#34D399' : '#FB923C'}
              transparent
              opacity={spotOpacity * (1 - ((frame * 0.035) % 1)) * 0.58}
              depthWrite={false}
            />
          </mesh>
        </>
      )}
    </group>
  );
};
