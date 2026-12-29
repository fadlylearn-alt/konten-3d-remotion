/**
 * Konstanta matematis kurva katenaria & dimensi arsitektural Sagrada Família (ep72).
 */
export const CATENARY_A = 2.45;
export const CATENARY_SPAN_HALF = 4.2; // Total bentang 8.4m untuk model hero & transformasi

/**
 * Evaluasi kurva katenaria klasik: y(x) = a * (cosh(x/a) - 1)
 * Ketika menggantung: titik tengah (x=0) di posisi terendah, ujung di puncak yMax.
 * Ketika dibalik 180°: titik tengah di puncak (+yMax), kaki di y=0!
 */
export function catenaryDrop(x: number, a = CATENARY_A): number {
  return a * (Math.cosh(x / a) - 1);
}

export function catenaryHeight(x: number, spanHalf = CATENARY_SPAN_HALF, a = CATENARY_A): number {
  const yEdge = catenaryDrop(spanHalf, a);
  return Math.max(0, yEdge - catenaryDrop(x, a));
}

export function catenarySlope(x: number, a = CATENARY_A): number {
  return Math.sinh(x / a);
}
