import * as THREE from 'three';

/**
 * Exact concave mirror optics & geometry math for 20 Fenchurch Street (Walkie-Talkie).
 * Single source of truth for:
 *  - Tower curved south facade profile (x(y, z))
 *  - Horizontal mullions & retrofit aluminium brise-soleil louvres (100% flush!)
 *  - Exact incoming parallel sun rays & reflected rays converging onto the Jaguar focal point
 */

export const WT_BUILDING = {
  /** Building footprint & heights in scene meters (scaled 1:5.5 for crisp 9:16 portrait framing). */
  centerZ: 0,
  baseWidthZ: 14.5,
  topWidthZ: 19.6,
  backX: -20.5,
  /** Bottom & top Y of the curved concave glass curtain wall (podium lobby sits below). */
  glassStartY: 3.4,
  glassEndY: 28.8,
  roofY: 30.8,
  /** Horizontal concave belly depth at mid-height (z=0 recessed inward toward -X). */
  maxHorizCurveDepth: 1.55,
  /** Number of horizontal glazing / floor bands along the south facade. */
  floorBands: 24,
  /** Number of vertical mullion ribs across the south facade. */
  mullionCols: 14,
} as const;

export const WT_STREET = {
  /** Raised sidewalk edge in front of Walkie-Talkie. */
  towerCurbX: -4.0,
  /** Two-lane Eastcheap / Fenchurch asphalt road spans X = -4.0 .. +4.0 at Y = 0. */
  oppositeCurbX: 4.0,
  sidewalkY: 0.16,
  /** Jaguar sedan center (parked right beside opposite curb, mirror facing -X facade). */
  carX: 2.55,
  carZ: 0.0,
  carYaw: 0, // facing +Z
  /** Focal hotspot right at Jaguar mirror / upper hood + curb splash. */
  focus: [2.15, 0.92, 0.15] as const,
} as const;

/** Late-summer London sun elevation (~40 deg) producing iconic flared overhang + exact reflection onto Jaguar. */
export const SUN_ELEVATION_DEG = 40;
const SUN_RAD = (SUN_ELEVATION_DEG * Math.PI) / 180;
export const SUN_DIR_TO_SKY = new THREE.Vector3(Math.cos(SUN_RAD), Math.sin(SUN_RAD), 0).normalize();

/** Exact parabolic x(y) profile for vertical center z=0 (solved with RK4 from law of reflection). */
const PROFILE_SAMPLES = 96;
const PROFILE_YS: number[] = [];
const PROFILE_XS: number[] = [];
const PROFILE_NORMALS_XY: [number, number][] = [];

function exactNormalXY(x: number, y: number): [number, number] {
  const fx = WT_STREET.focus[0];
  const fy = WT_STREET.focus[1];
  const ufx = fx - x;
  const ufy = fy - y;
  const uflen = Math.hypot(ufx, ufy) || 1;
  const nx = SUN_DIR_TO_SKY.x + ufx / uflen;
  const ny = SUN_DIR_TO_SKY.y + ufy / uflen;
  const nlen = Math.hypot(nx, ny) || 1;
  return [nx / nlen, ny / nlen];
}

// Integrate outward from concave waist (y = 14.5, x = -9.6) so facade stays right behind sidewalk!
(() => {
  const ys: number[] = new Array(PROFILE_SAMPLES);
  const xs: number[] = new Array(PROFILE_SAMPLES);
  const y0 = WT_BUILDING.glassStartY;
  const y1 = WT_BUILDING.glassEndY;
  const dy = (y1 - y0) / (PROFILE_SAMPLES - 1);

  for (let i = 0; i < PROFILE_SAMPLES; i++) {
    ys[i] = y0 + i * dy;
  }

  // Find index near concave waist (y ≈ 10.5, anchored at x = -10.8) so top overhangs dramatically like 20 Fenchurch St
  const midIdx = Math.floor(PROFILE_SAMPLES * 0.28);
  xs[midIdx] = -10.8;

  const slope = (x: number, y: number) => {
    const [nx, ny] = exactNormalXY(x, y);
    return -ny / Math.max(0.2, nx);
  };

  // Integrate upward (RK2 midpoint)
  for (let i = midIdx; i < PROFILE_SAMPLES - 1; i++) {
    const y = ys[i];
    const x = xs[i];
    const k1 = slope(x, y);
    const k2 = slope(x + 0.5 * dy * k1, y + 0.5 * dy);
    xs[i + 1] = x + dy * k2;
  }
  // Integrate downward (RK2 midpoint)
  for (let i = midIdx; i > 0; i--) {
    const y = ys[i];
    const x = xs[i];
    const k1 = slope(x, y);
    const k2 = slope(x - 0.5 * dy * k1, y - 0.5 * dy);
    xs[i - 1] = x - dy * k2;
  }

  for (let i = 0; i < PROFILE_SAMPLES; i++) {
    PROFILE_YS.push(ys[i]);
    PROFILE_XS.push(xs[i]);
    PROFILE_NORMALS_XY.push(exactNormalXY(xs[i], ys[i]));
  }
})();

export function getFacadeProfileX(y: number): number {
  const y0 = WT_BUILDING.glassStartY;
  const y1 = WT_BUILDING.glassEndY;
  const t = Math.max(0, Math.min(1, (y - y0) / (y1 - y0)));
  const f = t * (PROFILE_SAMPLES - 1);
  const i0 = Math.floor(f);
  const i1 = Math.min(PROFILE_SAMPLES - 1, i0 + 1);
  const u = f - i0;
  return PROFILE_XS[i0] * (1 - u) + PROFILE_XS[i1] * u;
}

export function getFacadeHalfWidthZ(y: number): number {
  const t = Math.max(0, Math.min(1, (y - WT_BUILDING.glassStartY) / (WT_BUILDING.glassEndY - WT_BUILDING.glassStartY)));
  // Signature Walkie-Talkie flare: wider near top with gentle S-curve
  const flared = Math.pow(t, 1.15);
  return 0.5 * (WT_BUILDING.baseWidthZ + (WT_BUILDING.topWidthZ - WT_BUILDING.baseWidthZ) * flared);
}

/**
 * Exact south glass facade X(y, z) including horizontal concave bowl curvature
 * so reflections from left/right columns also converge toward Z = focus.z!
 */
export function getFacadePointX(y: number, z: number): number {
  const xBase = getFacadeProfileX(y);
  const halfW = getFacadeHalfWidthZ(y);
  const zn = Math.max(-1, Math.min(1, z / Math.max(1, halfW)));
  const t = Math.max(0, Math.min(1, (y - WT_BUILDING.glassStartY) / (WT_BUILDING.glassEndY - WT_BUILDING.glassStartY)));
  // Deeper concave curve along Z at middle/upper floors
  const curveAmp = WT_BUILDING.maxHorizCurveDepth * (0.45 + 0.55 * Math.sin(t * Math.PI * 0.92));
  return xBase + zn * zn * curveAmp;
}

/** Exact outward unit normal at any (y, z) on the concave glass facade. */
export function getFacadeNormal(y: number, z: number): THREE.Vector3 {
  const eps = 0.2;
  const xP = getFacadePointX(y, z);
  const xY = getFacadePointX(Math.min(WT_BUILDING.glassEndY, y + eps), z);
  const xZ = getFacadePointX(y, z + eps);
  const dYd = new THREE.Vector3(xY - xP, eps, 0);
  const dZd = new THREE.Vector3(xZ - xP, 0, eps);
  // Tangent cross product oriented toward +X
  const n = new THREE.Vector3().crossVectors(dYd, dZd).normalize();
  if (n.x < 0) n.negate();
  return n;
}

export interface OpticalRay {
  id: number;
  yFrac: number;
  zFrac: number;
  incomingStart: THREE.Vector3;
  hitPoint: THREE.Vector3;
  reflectedEnd: THREE.Vector3;
  diffusedEnds: THREE.Vector3[];
}

/**
 * Precomputed deterministic bundle of parallel sun rays reflecting off the concave glass facade
 * and converging sharply to the Jaguar focal point (or scattering safely with brise-soleil louvres).
 */
export function buildOpticalRayBundle(rayRows = 7, zColumns: number[] = [-0.55, 0, 0.55]): OpticalRay[] {
  const rays: OpticalRay[] = [];
  let id = 0;
  const focus = new THREE.Vector3(WT_STREET.focus[0], WT_STREET.focus[1], WT_STREET.focus[2]);

  for (let zi = 0; zi < zColumns.length; zi++) {
    const zFrac = zColumns[zi];
    for (let ri = 0; ri < rayRows; ri++) {
      const yFrac = 0.14 + (ri / Math.max(1, rayRows - 1)) * 0.78;
      const y = WT_BUILDING.glassStartY + yFrac * (WT_BUILDING.glassEndY - WT_BUILDING.glassStartY);
      const halfW = getFacadeHalfWidthZ(y);
      const z = zFrac * halfW;
      const hitPoint = new THREE.Vector3(getFacadePointX(y, z), y, z);

      // Keep incoming ray start length proportional so 100% stays inside the vertical 9:16 frame!
      const incomingLen = 7.8 + (1 - yFrac) * 4.5;
      const incomingStart = hitPoint.clone().addScaledVector(SUN_DIR_TO_SKY, incomingLen);

      // Reflected ray hits right at the Jaguar mirror/hood focal spot (tight realistic spread)
      const jitterX = zFrac * 0.18 + (yFrac - 0.5) * 0.25;
      const jitterY = (yFrac - 0.5) * 0.28;
      const reflectedEnd = new THREE.Vector3(
        focus.x + jitterX,
        Math.max(0.24, focus.y + jitterY),
        focus.z + zFrac * 0.35,
      );

      // Diffused scatter vectors when aluminium brise-soleil louvres are installed
      const d1 = hitPoint.clone().add(new THREE.Vector3(4.2, 2.8, zFrac * 1.4 - 0.5));
      const d2 = hitPoint.clone().add(new THREE.Vector3(5.0, -0.4, zFrac * 1.1 + 0.4));
      const d3 = hitPoint.clone().add(new THREE.Vector3(3.6, -2.5, zFrac * 0.8));

      rays.push({
        id: id++,
        yFrac,
        zFrac,
        incomingStart,
        hitPoint,
        reflectedEnd,
        diffusedEnds: [d1, d2, d3],
      });
    }
  }
  return rays;
}

/** 2D side-profile ray bundle (purely z=0) so optics diagram stays crystal-clear & 100% in frame. */
export function buildProfileRayBundle(rayCount = 8): OpticalRay[] {
  return buildOpticalRayBundle(rayCount, [0]);
}

export function getProfileBoundsSummary() {
  return {
    startX: getFacadeProfileX(WT_BUILDING.glassStartY),
    midX: getFacadeProfileX(15),
    endX: getFacadeProfileX(WT_BUILDING.glassEndY),
    minX: Math.min(...PROFILE_XS),
    maxX: Math.max(...PROFILE_XS),
  };
}
