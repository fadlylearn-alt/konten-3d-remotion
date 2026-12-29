import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  getBlueprintGridTexture,
  getFormworkConcreteTexture,
  getIndustrialSteelTexture,
  getWetFloorConcreteTexture,
  V69_COLORS,
} from './textures';

/**
 * Interior Monumental "Kuil Bawah Tanah" G-Cans Tokyo (Scene 1 Hook & Scene 5 Closing Blueprint).
 * - Tepat 59 pilar beton persegi raksasa dengan chamfer tepi (InstancedMesh untuk performa --gl=swangle).
 * - Rusuk balok plafon (waffle/ribbed ceiling), lampu sorot industri, tangga inspeksi baja ber-railing,
 *   pintu gerbang air baja besar di ujung lorong.
 * - Bayangan jatuh panjang presisi dari deretan pilar ke lantai beton basah.
 * - Panel blueprint teknik sipil halus saat closing Scene 5.
 */

function createChamferedPillarGeo(width: number, height: number, depth: number, bevel = 0.14): THREE.BufferGeometry {
  const hw = width / 2;
  const hd = depth / 2;
  const b = Math.min(bevel, hw * 0.25, hd * 0.25);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + b, -hd);
  shape.lineTo(hw - b, -hd);
  shape.lineTo(hw, -hd + b);
  shape.lineTo(hw, hd - b);
  shape.lineTo(hw - b, hd);
  shape.lineTo(-hw + b, hd);
  shape.lineTo(-hw, hd - b);
  shape.lineTo(-hw, -hd + b);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
    curveSegments: 1,
  });
  // Rotate so extrusion goes +Y from 0..height
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/** 59 koordinat pilar beton G-Cans (4 baris × 12 kolom + 11 kolom belakang = tepat 59 pilar). */
export const PILLAR_POSITIONS_59: [number, number][] = (() => {
  const pts: [number, number][] = [];
  // Buat lorong tengah lapang (x = -4.0 dan +4.0 mengapit koridor utama!)
  const colsX = [-14.0, -9.0, -4.0, 4.0, 9.0, 14.0]; // 6 kolom (koridor tengah lebar 8m!)
  const rowsZ: number[] = [];
  for (let r = 0; r < 10; r++) {
    rowsZ.push(-34 + r * 5.2); // 10 baris ke dalam -> 60 posisi
  }
  for (let r = 0; r < rowsZ.length; r++) {
    for (let c = 0; c < colsX.length; c++) {
      // Hilangkan 1 pilar paling belakang di ujung tengah? Supaya tepat 59: hilangkan (r=0, c=5)
      if (r === 0 && c === 5) continue;
      pts.push([colsX[c], rowsZ[r]]);
    }
  }
  return pts; // tepat 59 pilar!
})();

export const TEMPLE_CEILING_Y = 12.6;
const PILLAR_W = 1.65;
const PILLAR_D = 3.2;

export const GCansTempleHall3D: React.FC<{
  frame: number;
  blueprintMix: number;
  waterLevel?: number;
}> = ({ frame, blueprintMix, waterLevel = 0 }) => {
  const concreteTex = useMemo(() => getFormworkConcreteTexture(1, 3), []);
  const wallConcreteTex = useMemo(() => getFormworkConcreteTexture(6, 2), []);
  const floorTex = useMemo(() => getWetFloorConcreteTexture(7, 10), []);
  const steelTex = useMemo(() => getIndustrialSteelTexture(2, 2), []);
  const blueprintTex = useMemo(() => getBlueprintGridTexture(), []);

  const pillarGeo = useMemo(
    () => createChamferedPillarGeo(PILLAR_W, TEMPLE_CEILING_Y - 0.5, PILLAR_D, 0.22),
    []
  );
  const plinthGeo = useMemo(
    () => createChamferedPillarGeo(PILLAR_W + 0.34, 0.55, PILLAR_D + 0.34, 0.26),
    []
  );
  const capGeo = useMemo(
    () => createChamferedPillarGeo(PILLAR_W + 0.52, 0.65, PILLAR_D + 0.52, 0.28),
    []
  );

  const shaftRef = useRef<THREE.InstancedMesh>(null);
  const plinthRef = useRef<THREE.InstancedMesh>(null);
  const capRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    PILLAR_POSITIONS_59.forEach(([x, z], idx) => {
      dummy.position.set(x, 0, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      shaftRef.current?.setMatrixAt(idx, dummy.matrix);
      plinthRef.current?.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(x, TEMPLE_CEILING_Y - 1.15, z);
      dummy.updateMatrix();
      capRef.current?.setMatrixAt(idx, dummy.matrix);
    });
    if (shaftRef.current) shaftRef.current.instanceMatrix.needsUpdate = true;
    if (plinthRef.current) plinthRef.current.instanceMatrix.needsUpdate = true;
    if (capRef.current) capRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  // Balok rusuk plafon (waffle/ribbed ceiling)
  const ribZPositions = useMemo(() => {
    const arr: number[] = [];
    for (let z = -36; z <= 18; z += 5.2) arr.push(z);
    return arr;
  }, []);
  const ribXPositions = [-14, -9, -4, 4, 9, 14];

  // Lampu sorot industri di langit-langit lorong utama
  const lightZPositions = [-28.8, -18.4, -8.0, 2.4, 12.8];

  // Warna aksen saat closing blueprint
  const wallTint = useMemo(() => new THREE.Color('#FFFFFF'), []);
  wallTint.set('#FFFFFF').lerp(new THREE.Color('#C5DFEE'), blueprintMix * 0.42);

  // Anak tangga inspeksi baja di dinding kiri
  const stairSteps = useMemo(() => Array.from({ length: 14 }, (_, i) => i), []);

  return (
    <group>
      {/* Lantai Beton Basah Utama (y = 0) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -9]} receiveShadow>
        <planeGeometry args={[42, 68]} />
        <meshStandardMaterial
          map={floorTex}
          color={wallTint}
          roughness={0.38}
          metalness={0.14}
        />
      </mesh>

      {/* Saluran Drainase / Parit Lantai di Tengah Koridor (y = 0.03, bebas Z-fighting) */}
      <mesh position={[0, 0.03, -9]} receiveShadow>
        <boxGeometry args={[2.2, 0.03, 58]} />
        <meshStandardMaterial color="#252E38" roughness={0.28} metalness={0.35} />
      </mesh>
      {/* Garis pengaman kuning pudar di tepi parit lantai (y = 0.06) */}
      {([-1.28, 1.28] as const).map((lx) => (
        <mesh key={`lane-${lx}`} position={[lx, 0.06, -9]}>
          <boxGeometry args={[0.14, 0.02, 58]} />
          <meshStandardMaterial color="#A88A3B" roughness={0.78} />
        </mesh>
      ))}

      {/* Genangan air tipis di dasar tangki (opsional saat transisi) */}
      {waterLevel > 0.01 && (
        <mesh position={[0, waterLevel * 0.5, -9]}>
          <boxGeometry args={[38.5, waterLevel, 62]} />
          <meshStandardMaterial
            color={V69_COLORS.floodWater}
            transparent
            opacity={0.72}
            roughness={0.18}
            metalness={0.22}
          />
        </mesh>
      )}

      {/* 59 Pilar Beton Masif G-Cans (InstancedMesh: Shaft + Base Plinth + Capital) */}
      <instancedMesh
        ref={shaftRef}
        args={[pillarGeo, undefined, PILLAR_POSITIONS_59.length]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          map={concreteTex}
          color={wallTint}
          roughness={0.82}
          metalness={0.04}
        />
      </instancedMesh>
      <instancedMesh
        ref={plinthRef}
        args={[plinthGeo, undefined, PILLAR_POSITIONS_59.length]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={V69_COLORS.concreteDark} roughness={0.76} />
      </instancedMesh>
      <instancedMesh
        ref={capRef}
        args={[capGeo, undefined, PILLAR_POSITIONS_59.length]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={V69_COLORS.concreteDark} roughness={0.78} />
      </instancedMesh>

      {/* Dinding Keliling Beton (Belakang, Kiri, Kanan) */}
      <mesh position={[0, TEMPLE_CEILING_Y / 2, -40.0]} receiveShadow>
        <boxGeometry args={[39.6, TEMPLE_CEILING_Y + 1, 1.0]} />
        <meshStandardMaterial map={wallConcreteTex} color={wallTint} roughness={0.86} />
      </mesh>
      <mesh position={[-19.2, TEMPLE_CEILING_Y / 2, -9.0]} receiveShadow>
        <boxGeometry args={[1.0, TEMPLE_CEILING_Y + 1, 64.0]} />
        <meshStandardMaterial map={wallConcreteTex} color={wallTint} roughness={0.86} />
      </mesh>
      <mesh position={[19.2, TEMPLE_CEILING_Y / 2, -9.0]} receiveShadow>
        <boxGeometry args={[1.0, TEMPLE_CEILING_Y + 1, 64.0]} />
        <meshStandardMaterial map={wallConcreteTex} color={wallTint} roughness={0.86} />
      </mesh>

      {/* Pintu Gerbang Air Baja Raksasa di Dinding Belakang (Ujung Koridor Monumental) */}
      <group position={[0, 4.6, -39.3]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[6.4, 9.2, 0.45]} />
          <meshStandardMaterial map={steelTex} color="#34404E" roughness={0.48} metalness={0.68} />
        </mesh>
        {/* Bingkai beton menonjol */}
        <mesh position={[-3.55, 0, 0.16]}>
          <boxGeometry args={[0.7, 9.8, 0.65]} />
          <meshStandardMaterial color={V69_COLORS.concreteDark} roughness={0.78} />
        </mesh>
        <mesh position={[3.55, 0, 0.16]}>
          <boxGeometry args={[0.7, 9.8, 0.65]} />
          <meshStandardMaterial color={V69_COLORS.concreteDark} roughness={0.78} />
        </mesh>
        <mesh position={[0, 4.85, 0.16]}>
          <boxGeometry args={[7.8, 0.7, 0.65]} />
          <meshStandardMaterial color={V69_COLORS.concreteDark} roughness={0.78} />
        </mesh>
        {/* Rusuk horizontal pengaku pintu baja */}
        {[-3.2, -1.6, 0, 1.6, 3.2].map((ry) => (
          <mesh key={`gate-rib-${ry}`} position={[0, ry, 0.28]}>
            <boxGeometry args={[6.2, 0.22, 0.16]} />
            <meshStandardMaterial color="#1F2937" roughness={0.42} metalness={0.72} />
          </mesh>
        ))}
        {/* Garis peringatan kuning-hitam di dasar */}
        <mesh position={[0, -4.35, 0.3]}>
          <boxGeometry args={[6.2, 0.28, 0.08]} />
          <meshStandardMaterial color={V69_COLORS.warningYellow} roughness={0.62} />
        </mesh>
      </group>

      {/* Langit-langit Beton & Rusuk Balok Waffle / Ribbed Ceiling */}
      <mesh position={[0, TEMPLE_CEILING_Y, -9]} receiveShadow>
        <boxGeometry args={[40.0, 0.9, 64.0]} />
        <meshStandardMaterial color="#4A525C" roughness={0.86} />
      </mesh>
      {ribZPositions.map((rz) => (
        <mesh key={`rib-z-${rz}`} position={[0, TEMPLE_CEILING_Y - 0.58, rz]} castShadow receiveShadow>
          <boxGeometry args={[38.8, 0.85, 0.68]} />
          <meshStandardMaterial color="#58616B" roughness={0.82} />
        </mesh>
      ))}
      {ribXPositions.map((rx) => (
        <mesh key={`rib-x-${rx}`} position={[rx, TEMPLE_CEILING_Y - 0.54, -9]} receiveShadow>
          <boxGeometry args={[0.72, 0.72, 62.0]} />
          <meshStandardMaterial color="#58616B" roughness={0.82} />
        </mesh>
      ))}

      {/* Lampu Sorot Industri & Bukaan Cahaya Dramatis dari Plafon */}
      {lightZPositions.map((lz, i) => (
        <group key={`lamp-${i}`} position={[0, TEMPLE_CEILING_Y - 0.42, lz]}>
          {/* Rumah lampu baja */}
          <mesh position={[0, -0.08, 0]}>
            <boxGeometry args={[2.8, 0.18, 0.75]} />
            <meshStandardMaterial color="#27303A" roughness={0.5} metalness={0.65} />
          </mesh>
          {/* Diffuser menyala */}
          <mesh position={[0, -0.19, 0]}>
            <boxGeometry args={[2.45, 0.06, 0.52]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#FFF7E6' : '#E0F2FE'}
              emissive={i % 2 === 0 ? '#FFE6B3' : '#BAE6FD'}
              emissiveIntensity={1.25}
            />
          </mesh>
          {/* Volumetric light cone halus (tanpa Bloom!) */}
          <mesh position={[0, -5.8, 0]}>
            <coneGeometry args={[4.4, 11.4, 16, 1, true]} />
            <meshBasicMaterial
              color={i % 2 === 0 ? '#FFE8C2' : '#CFE9FA'}
              transparent
              opacity={0.055 + Math.sin(frame * 0.04 + i) * 0.008}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}

      {/* Bukaan Hatch Cahaya Alami Dramatis di Ujung Atas Koridor (mirip foto asli G-Cans) */}
      <group position={[0, TEMPLE_CEILING_Y - 0.3, -13.2]}>
        <mesh position={[0, -5.9, 0]} rotation={[0.14, 0, 0]}>
          <coneGeometry args={[5.8, 12.2, 18, 1, true]} />
          <meshBasicMaterial
            color="#D8EEFF"
            transparent
            opacity={0.085}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Tangga Inspeksi Baja Ber-railing di Dinding Kiri (Detail Arsitektural) */}
      <group position={[-17.8, 0, -6.5]}>
        {/* Stringer baja miring */}
        <mesh position={[0.4, 5.2, -3.5]} rotation={[0.72, 0, 0]} castShadow>
          <boxGeometry args={[0.18, 0.32, 13.8]} />
          <meshStandardMaterial color="#334155" roughness={0.42} metalness={0.72} />
        </mesh>
        <mesh position={[1.4, 5.2, -3.5]} rotation={[0.72, 0, 0]} castShadow>
          <boxGeometry args={[0.18, 0.32, 13.8]} />
          <meshStandardMaterial color="#334155" roughness={0.42} metalness={0.72} />
        </mesh>
        {/* Handrail atas kuning keselamatan */}
        <mesh position={[1.4, 6.25, -3.5]} rotation={[0.72, 0, 0]}>
          <boxGeometry args={[0.08, 0.08, 13.8]} />
          <meshStandardMaterial color={V69_COLORS.warningYellow} roughness={0.45} metalness={0.35} />
        </mesh>
        {/* Anak tangga baja */}
        {stairSteps.map((si) => (
          <mesh
            key={`step-${si}`}
            position={[0.9, 0.4 + si * 0.72, 1.3 - si * 0.76]}
            castShadow
          >
            <boxGeometry args={[1.05, 0.09, 0.36]} />
            <meshStandardMaterial color="#475569" roughness={0.5} metalness={0.68} />
          </mesh>
        ))}
        {/* Platform inspeksi atas */}
        <mesh position={[0.9, 10.2, -9.8]} castShadow>
          <boxGeometry args={[1.6, 0.22, 3.2]} />
          <meshStandardMaterial color="#334155" roughness={0.48} metalness={0.7} />
        </mesh>
      </group>

      {/* Panel Blueprint Teknik Sipil Halus untuk Scene 5 Closing */}
      {blueprintMix > 0.02 && (
        <group position={[0, 6.6, -15.5]}>
          <mesh>
            <planeGeometry args={[19.5, 11.4]} />
            <meshStandardMaterial
              map={blueprintTex}
              transparent
              opacity={blueprintMix * 0.88}
              roughness={0.52}
            />
          </mesh>
          {/* Bingkai cyan blueprint */}
          <mesh position={[0, 5.74, 0.05]}>
            <boxGeometry args={[19.8, 0.16, 0.08]} />
            <meshStandardMaterial
              color="#7DD3FC"
              emissive="#38BDF8"
              emissiveIntensity={0.48}
              transparent
              opacity={blueprintMix}
            />
          </mesh>
          <mesh position={[0, -5.74, 0.05]}>
            <boxGeometry args={[19.8, 0.16, 0.08]} />
            <meshStandardMaterial
              color="#7DD3FC"
              emissive="#38BDF8"
              emissiveIntensity={0.48}
              transparent
              opacity={blueprintMix}
            />
          </mesh>
          {/* Diagram siluet 3 pilar simbolis di atas blueprint */}
          {[-4.4, 0, 4.4].map((bx) => (
            <group key={`bp-p-${bx}`} position={[bx, -0.4, 0.09]}>
              <mesh>
                <boxGeometry args={[1.1, 5.8, 0.06]} />
                <meshStandardMaterial
                  color="#E0F2FE"
                  emissive="#38BDF8"
                  emissiveIntensity={0.28}
                  transparent
                  opacity={blueprintMix * 0.65}
                />
              </mesh>
              <mesh position={[0, 3.15, 0]}>
                <boxGeometry args={[2.1, 0.48, 0.06]} />
                <meshStandardMaterial
                  color="#7DD3FC"
                  transparent
                  opacity={blueprintMix * 0.72}
                />
              </mesh>
              <mesh position={[0, -3.15, 0]}>
                <boxGeometry args={[2.1, 0.48, 0.06]} />
                <meshStandardMaterial
                  color="#7DD3FC"
                  transparent
                  opacity={blueprintMix * 0.72}
                />
              </mesh>
            </group>
          ))}
        </group>
      )}
    </group>
  );
};
