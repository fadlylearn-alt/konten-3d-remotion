import React, { useMemo } from 'react';
import * as THREE from 'three';
import { FakeAoShadow } from '../../components/v4';
import { createPbrMaterialMaps } from '../../utils/v4Realism';
import {
  getFacadeHalfWidthZ,
  getFacadeNormal,
  getFacadePointX,
  getFacadeProfileX,
  WT_BUILDING,
  WT_STREET,
} from './optics';
import { createWalkieGlassTexture, V77_COLORS } from './textures';

export interface WalkieTalkieBuilding3DProps {
  /** 0..1 animation progress for sliding/mounting the permanent aluminium brise-soleil retrofit. */
  louvreProgress?: number;
  /** Optional subtle early-design shading fins (for S4 split comparison). */
  showEarlyFins?: boolean;
  /** Highlights the exact concave parabolic glass silhouette line for S3 optics diagram. */
  highlightCurve01?: number;
  /** Optional warm glare pulse on the concave south glass (0..1). */
  glareIntensity?: number;
  /** Optional override for roof/facade dimming in cutaway/diagram shots. */
  dimSides?: boolean;
}

/**
 * Iconic 20 Fenchurch Street ("Walkie-Talkie") London skyscraper.
 * Every mullion, glazing floor band, and retrofit aluminium louvre is derived directly
 * from `getFacadePointX(y, z)` in `optics.ts` so ALL parts sit 100% flush (zero floating gaps!).
 */
export const WalkieTalkieBuilding3D: React.FC<WalkieTalkieBuilding3DProps> = ({
  louvreProgress = 0,
  showEarlyFins = false,
  highlightCurve01 = 0,
  glareIntensity = 0.25,
  dimSides = false,
}) => {
  const glassTex = useMemo(() => createWalkieGlassTexture(7701), []);
  const podiumMaps = useMemo(
    () =>
      createPbrMaterialMaps('architectural-wall', {
        repeatX: 4,
        repeatY: 2,
        seed: 7709,
        tintHex: V77_COLORS.podiumStone,
      }),
    [],
  );

  // Build curved geometries strictly once
  const {
    facadeGeo,
    sideNorthGeo,
    sideSouthGeo,
    backGeo,
    roofDeckGeo,
    curveEdgeGeo,
    floorBandsData,
    mullionRibsData,
    louvreRowsData,
    earlyFinRowsData,
  } = useMemo(() => {
    const ySteps = 28;
    const zSteps = 16;
    const y0 = WT_BUILDING.glassStartY;
    const y1 = WT_BUILDING.glassEndY;
    const backX = WT_BUILDING.backX;

    // 1. Curved concave south glass facade (+X face)
    const fPos: number[] = [];
    const fUv: number[] = [];
    const fIdx: number[] = [];

    for (let iy = 0; iy <= ySteps; iy++) {
      const v = iy / ySteps;
      const y = y0 + v * (y1 - y0);
      const halfW = getFacadeHalfWidthZ(y);
      for (let iz = 0; iz <= zSteps; iz++) {
        const u = iz / zSteps;
        const z = -halfW + u * (halfW * 2);
        const x = getFacadePointX(y, z);
        fPos.push(x, y, z);
        fUv.push(u * 2.2, v * 3.4);
      }
    }
    const stride = zSteps + 1;
    for (let iy = 0; iy < ySteps; iy++) {
      for (let iz = 0; iz < zSteps; iz++) {
        const a = iy * stride + iz;
        const b = a + 1;
        const c = (iy + 1) * stride + iz;
        const d = c + 1;
        // Outward normal facing +X
        fIdx.push(a, c, b, b, c, d);
      }
    }
    const fGeo = new THREE.BufferGeometry();
    fGeo.setAttribute('position', new THREE.Float32BufferAttribute(fPos, 3));
    fGeo.setAttribute('uv', new THREE.Float32BufferAttribute(fUv, 2));
    fGeo.setIndex(fIdx);
    fGeo.computeVertexNormals();

    // 2. Tapered side walls connecting front edge to back wall
    const buildSide = (signZ: 1 | -1) => {
      const pos: number[] = [];
      const uv: number[] = [];
      const idx: number[] = [];
      for (let iy = 0; iy <= ySteps; iy++) {
        const v = iy / ySteps;
        const y = y0 + v * (y1 - y0);
        const halfW = getFacadeHalfWidthZ(y);
        const z = signZ * halfW;
        const frontX = getFacadePointX(y, z);
        pos.push(backX, y, z, frontX, y, z);
        uv.push(0, v * 3.0, 1.5, v * 3.0);
      }
      for (let iy = 0; iy < ySteps; iy++) {
        const a = iy * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        if (signZ === 1) {
          idx.push(a, b, c, b, d, c);
        } else {
          idx.push(a, c, b, b, c, d);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    };

    const sNorth = buildSide(-1);
    const sSouth = buildSide(1);

    // 3. Back wall (-X face)
    const bPos: number[] = [];
    const bUv: number[] = [];
    const bIdx: number[] = [];
    for (let iy = 0; iy <= ySteps; iy++) {
      const v = iy / ySteps;
      const y = y0 + v * (y1 - y0);
      const halfW = getFacadeHalfWidthZ(y);
      bPos.push(backX, y, -halfW, backX, y, halfW);
      bUv.push(0, v * 3.0, 2.0, v * 3.0);
    }
    for (let iy = 0; iy < ySteps; iy++) {
      const a = iy * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      bIdx.push(a, b, c, b, d, c);
    }
    const bGeo = new THREE.BufferGeometry();
    bGeo.setAttribute('position', new THREE.Float32BufferAttribute(bPos, 3));
    bGeo.setAttribute('uv', new THREE.Float32BufferAttribute(bUv, 2));
    bGeo.setIndex(bIdx);
    bGeo.computeVertexNormals();

    // 4. Flat roof deck connecting top of facade to back
    const topHW = getFacadeHalfWidthZ(y1);
    const rPos: number[] = [];
    const rIdx: number[] = [];
    for (let iz = 0; iz <= zSteps; iz++) {
      const u = iz / zSteps;
      const z = -topHW + u * (topHW * 2);
      const fx = getFacadePointX(y1, z);
      rPos.push(backX, y1, z, fx, y1, z);
    }
    for (let iz = 0; iz < zSteps; iz++) {
      const a = iz * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      rIdx.push(a, c, b, b, c, d);
    }
    const rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3));
    rGeo.setIndex(rIdx);
    rGeo.computeVertexNormals();

    // 5. Crisp concave profile highlight curve along z = halfW + 0.08 (front-facing edge for S3 optics!)
    const edgePts: THREE.Vector3[] = [];
    for (let iy = 0; iy <= ySteps; iy++) {
      const v = iy / ySteps;
      const y = y0 + v * (y1 - y0);
      const halfW = getFacadeHalfWidthZ(y);
      edgePts.push(new THREE.Vector3(getFacadePointX(y, halfW * 0.01) + 0.08, y, halfW + 0.14));
    }
    const cEdgeCurve = new THREE.CatmullRomCurve3(edgePts);
    const cEdgeGeo = new THREE.TubeGeometry(cEdgeCurve, 44, 0.19, 8, false);

    // 6. Horizontal steel mullions & vertical ribs strictly embedded on facade curve (0 floating!)
    const makeCurvedStrip = (y: number, zInset = 0, radius = 0.08, xOffset = 0.03) => {
      const halfW = getFacadeHalfWidthZ(y) - zInset;
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 10; i++) {
        const z = -halfW + (i / 10) * halfW * 2;
        pts.push(new THREE.Vector3(getFacadePointX(y, z) + xOffset, y, z));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      return new THREE.TubeGeometry(curve, 14, radius, 6, false);
    };

    const bands: THREE.BufferGeometry[] = [];
    const bandCount = 14;
    for (let i = 0; i <= bandCount; i++) {
      const y = y0 + (i / bandCount) * (y1 - y0);
      bands.push(makeCurvedStrip(y, 0.02, i === 0 || i === bandCount ? 0.18 : 0.075, 0.02));
    }

    const ribs: THREE.BufferGeometry[] = [];
    const ribFracs = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1];
    for (const zf of ribFracs) {
      const pts: THREE.Vector3[] = [];
      for (let iy = 0; iy <= 20; iy++) {
        const v = iy / 20;
        const y = y0 + v * (y1 - y0);
        const z = zf * getFacadeHalfWidthZ(y);
        pts.push(new THREE.Vector3(getFacadePointX(y, z) + 0.03, y, z));
      }
      const isEdge = Math.abs(zf) === 1;
      ribs.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 22, isEdge ? 0.22 : 0.08, 6, false));
    }

    // 7. Retrofit permanent aluminium brise-soleil louvres (tightly anchored right into facade curve!)
    const louvreRows: Array<{
      id: number;
      geo: THREE.BufferGeometry;
      bracketPositions: Array<{ pos: [number, number, number]; tilt: number }>;
      frac: number;
    }> = [];
    const louvreCount = 24;
    for (let i = 0; i < louvreCount; i++) {
      const frac = (i + 0.5) / louvreCount;
      const y = y0 + frac * (y1 - y0);
      const halfW = getFacadeHalfWidthZ(y) - 0.16;
      const n = getFacadeNormal(y, 0);
      // Horizontal rectangular blade profile extruded along curved line using Tube/Ribbon
      const segs = 12;
      const pos: number[] = [];
      const idx: number[] = [];
      const depthOut = 0.56; // anchored at facade (x - 0.08 embedded!) protruding +0.48 out
      const tiltY = -0.14; // slightly angled down to block high midday London sun
      const thick = 0.10;

      for (let s = 0; s <= segs; s++) {
        const z = -halfW + (s / segs) * halfW * 2;
        const xBase = getFacadePointX(y, z) - 0.08;
        const xTip = xBase + depthOut * Math.max(0.85, n.x);
        const yTip = y + tiltY;
        // 4 vertices per ring (inner-top, outer-top, outer-bot, inner-bot)
        pos.push(
          xBase, y + thick * 0.5, z,
          xTip, yTip + thick * 0.5, z,
          xTip, yTip - thick * 0.5, z,
          xBase, y - thick * 0.5, z,
        );
      }
      for (let s = 0; s < segs; s++) {
        const r0 = s * 4;
        const r1 = (s + 1) * 4;
        // Top, outer edge, bottom
        idx.push(r0 + 0, r0 + 1, r1 + 0, r0 + 1, r1 + 1, r1 + 0);
        idx.push(r0 + 1, r0 + 2, r1 + 1, r0 + 2, r1 + 2, r1 + 1);
        idx.push(r0 + 2, r0 + 3, r1 + 2, r0 + 3, r1 + 3, r1 + 2);
      }
      const lGeo = new THREE.BufferGeometry();
      lGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      lGeo.setIndex(idx);
      lGeo.computeVertexNormals();

      const brackets = [-0.75, -0.35, 0, 0.35, 0.75].map((zf) => {
        const bz = zf * halfW;
        return {
          pos: [getFacadePointX(y, bz) + 0.14, y - 0.08, bz] as [number, number, number],
          tilt: 0.25,
        };
      });
      louvreRows.push({ id: i, geo: lGeo, bracketPositions: brackets, frac });
    }

    // 8. Early-design thicker wooden/bronze sun-shading fins (only 7 prominent bands on upper facade)
    const earlyRows: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 8; i++) {
      const frac = 0.14 + (i / 7) * 0.76;
      const y = y0 + frac * (y1 - y0);
      earlyRows.push(makeCurvedStrip(y, 0.12, 0.24, 0.36));
    }

    return {
      facadeGeo: fGeo,
      sideNorthGeo: sNorth,
      sideSouthGeo: sSouth,
      backGeo: bGeo,
      roofDeckGeo: rGeo,
      curveEdgeGeo: cEdgeGeo,
      floorBandsData: bands,
      mullionRibsData: ribs,
      louvreRowsData: louvreRows,
      earlyFinRowsData: earlyRows,
    };
  }, []);

  const topHW = getFacadeHalfWidthZ(WT_BUILDING.glassEndY);
  const topFrontX = getFacadeProfileX(WT_BUILDING.glassEndY);
  const podiumFrontX = getFacadeProfileX(WT_BUILDING.glassStartY);
  const podiumW = WT_BUILDING.baseWidthZ;
  const podiumDepth = podiumFrontX - WT_BUILDING.backX;
  const podiumCenterX = (podiumFrontX + WT_BUILDING.backX) * 0.5;
  const skyCenterX = (topFrontX + WT_BUILDING.backX) * 0.5;

  const sideColor = dimSides ? '#3D4E5E' : '#4E7291';
  const lp = Math.max(0, Math.min(1, louvreProgress));

  return (
    <group>
      {/* Grounding Fake AO shadow along tower podium base on sidewalk */}
      <FakeAoShadow
        position={[podiumCenterX + 0.4, WT_STREET.sidewalkY + 0.015, 0]}
        width={podiumDepth + 2.6}
        depth={podiumW + 2.4}
        opacity={0.62}
        strength={0.68}
      />

      {/* Stone & recessed glass ground podium (sits strictly flush on sidewalk Y = 0.16) */}
      <mesh
        position={[podiumCenterX, WT_STREET.sidewalkY + (WT_BUILDING.glassStartY - WT_STREET.sidewalkY) * 0.5, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[podiumDepth, WT_BUILDING.glassStartY - WT_STREET.sidewalkY, podiumW]} />
        <meshStandardMaterial
          map={podiumMaps.map}
          bumpMap={podiumMaps.bumpMap}
          bumpScale={0.04}
          roughnessMap={podiumMaps.roughnessMap}
          roughness={0.82}
        />
      </mesh>
      {/* Dark glass lobby glazing wrapped tight on podium front */}
      <mesh position={[podiumFrontX - 0.18, WT_STREET.sidewalkY + 1.48, 0]}>
        <boxGeometry args={[0.52, 2.55, podiumW - 1.2]} />
        <meshStandardMaterial color="#1B3045" roughness={0.12} metalness={0.85} envMapIntensity={1.2} />
      </mesh>
      {/* Entrance canopy */}
      <mesh position={[podiumFrontX + 0.55, 2.95, 0]} castShadow>
        <boxGeometry args={[1.35, 0.22, 7.2]} />
        <meshStandardMaterial color={V77_COLORS.steelFrame} roughness={0.35} metalness={0.78} />
      </mesh>

      {/* Main Curved Concave South Glass Facade */}
      <mesh geometry={facadeGeo} castShadow receiveShadow>
        <meshStandardMaterial
          map={glassTex}
          color={V77_COLORS.glassHighlight}
          roughness={0.07}
          metalness={0.88}
          envMapIntensity={1.65}
          emissive="#FDBA74"
          emissiveIntensity={Math.max(0, glareIntensity) * 0.28}
        />
      </mesh>

      {/* Tapered North / South / Back Walls */}
      <mesh geometry={sideNorthGeo} castShadow receiveShadow>
        <meshStandardMaterial
          map={glassTex}
          color={sideColor}
          roughness={0.22}
          metalness={0.72}
          envMapIntensity={1.05}
        />
      </mesh>
      <mesh geometry={sideSouthGeo} castShadow receiveShadow>
        <meshStandardMaterial
          map={glassTex}
          color={sideColor}
          roughness={0.22}
          metalness={0.72}
          envMapIntensity={1.05}
        />
      </mesh>
      <mesh geometry={backGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#415263" roughness={0.48} metalness={0.55} />
      </mesh>
      <mesh geometry={roofDeckGeo} receiveShadow>
        <meshStandardMaterial color="#475569" roughness={0.82} metalness={0.25} />
      </mesh>

      {/* Sky Garden Iconic Glass Crown & Steel Arched Roof */}
      <group position={[skyCenterX, WT_BUILDING.glassEndY, 0]}>
        <mesh position={[0, 1.05, 0]} castShadow>
          <boxGeometry args={[topFrontX - WT_BUILDING.backX - 0.8, 2.1, topHW * 2 - 0.8]} />
          <meshStandardMaterial
            color="#6BA6CF"
            roughness={0.12}
            metalness={0.82}
            envMapIntensity={1.4}
          />
        </mesh>
        {/* Slight curved top fin crown signature */}
        <mesh position={[0.2, 2.25, 0]} castShadow>
          <boxGeometry args={[topFrontX - WT_BUILDING.backX + 0.15, 0.36, topHW * 2 + 0.15]} />
          <meshStandardMaterial color={V77_COLORS.steelFrame} roughness={0.35} metalness={0.82} />
        </mesh>
        {/* Rooftop greenery silhouette visible inside Sky Garden */}
        <mesh position={[1.4, 0.65, -3.2]}>
          <dodecahedronGeometry args={[1.1, 0]} />
          <meshStandardMaterial color="#3F6B43" roughness={0.88} />
        </mesh>
        <mesh position={[1.6, 0.72, 2.9]}>
          <dodecahedronGeometry args={[1.25, 0]} />
          <meshStandardMaterial color="#4C7D4C" roughness={0.86} />
        </mesh>
      </group>

      {/* Horizontal steel floor mullions (embedded right into curve) */}
      {floorBandsData.map((g, i) => (
        <mesh key={`fb-${i}`} geometry={g}>
          <meshStandardMaterial color={V77_COLORS.steelFrame} roughness={0.32} metalness={0.82} />
        </mesh>
      ))}

      {/* Vertical structural edge ribs */}
      {mullionRibsData.map((g, i) => (
        <mesh key={`mr-${i}`} geometry={g}>
          <meshStandardMaterial
            color={i === 0 || i === mullionRibsData.length - 1 ? '#CBD5E1' : V77_COLORS.steelFrame}
            roughness={0.32}
            metalness={0.82}
          />
        </mesh>
      ))}

      {/* Optional bright parabolic concave edge highlight for S3 optics diagram */}
      {highlightCurve01 > 0.02 && (
        <mesh geometry={curveEdgeGeo}>
          <meshStandardMaterial
            color="#38BDF8"
            emissive="#FACC15"
            emissiveIntensity={highlightCurve01 * 0.95}
            transparent
            opacity={highlightCurve01}
            roughness={0.2}
          />
        </mesh>
      )}

      {/* Early-design green/bronze shading fins (for S4 comparison) */}
      {showEarlyFins &&
        earlyFinRowsData.map((g, i) => (
          <mesh key={`ef-${i}`} geometry={g} castShadow>
            <meshStandardMaterial
              color="#34D399"
              emissive="#10B981"
              emissiveIntensity={0.28}
              roughness={0.35}
              metalness={0.65}
            />
          </mesh>
        ))}

      {/* Permanent retrofit aluminium brise-soleil louvres (tightly anchored!) */}
      {lp > 0.005 &&
        louvreRowsData.map((row) => {
          // Staggered top-down installation reveal
          const rowStart = (1 - row.frac) * 0.62;
          const rowT = Math.max(0, Math.min(1, (lp - rowStart) / 0.38));
          if (rowT <= 0.001) return null;
          // Slides straight from +X into its tight socket on the facade (never floats once rowT=1!)
          const slideX = (1 - rowT) * 1.45;
          return (
            <group key={`lv-${row.id}`} position={[slideX, 0, 0]}>
              <mesh geometry={row.geo} castShadow receiveShadow>
                <meshStandardMaterial
                  color={V77_COLORS.aluminiumLouvre}
                  roughness={0.26}
                  metalness={0.86}
                  envMapIntensity={1.25}
                />
              </mesh>
              {row.bracketPositions.map((b, bi) => (
                <mesh key={`bk-${bi}`} position={b.pos} rotation={[0, 0, b.tilt]}>
                  <boxGeometry args={[0.38, 0.08, 0.07]} />
                  <meshStandardMaterial color="#475569" roughness={0.38} metalness={0.82} />
                </mesh>
              ))}
            </group>
          );
        })}
    </group>
  );
};
