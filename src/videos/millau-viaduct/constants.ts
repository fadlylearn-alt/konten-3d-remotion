/**
 * Konstanta geometri & koordinat bersama Episode 71 — Millau Viaduct Prancis 2004
 * Menjamin seluruh pilar, abutmen, dek baja, pylon, dan unit hidrolik menempel presisi
 * tanpa gap & tanpa Z-fighting (selisih bidang >= 0.03).
 */

export const DECK_BASE_Y = 26.0;       // Elevasi dasar dek baja (puncak pilar & bantalan geser)
export const DECK_HEIGHT = 1.55;       // Tinggi penampang trapesium aerodinamis dek baja
export const DECK_WIDTH_Z = 7.4;       // Lebar melintang dek jalan tol (arah Z)
export const DECK_TOP_Y = DECK_BASE_Y + DECK_HEIGHT; // 27.55
export const PYLON_HEIGHT = 10.2;      // Tinggi tiang cable-stayed di atas dek (total puncak ≈ 37.75 m skala)

export const NORTH_ABUT_X = -62.0;     // Ujung tebing utara (mulai jurang)
export const SOUTH_ABUT_X = 62.0;      // Ujung tebing selatan (mulai jurang)
export const CLOSURE_X = -8.0;         // Titik pertemuan presisi di tengah jurang (antara P3 & P4)

export interface PierSpec {
  id: string;
  x: number;
  footY: number;
  isHero?: boolean;
}

/** 7 pilar beton bercabang-Y khas Millau Viaduct (P1..P7), jarak rata 16 unit */
export const PIERS: readonly PierSpec[] = [
  { id: 'P1', x: -48, footY: 13.5 },
  { id: 'P2', x: -32, footY: 4.5 },
  { id: 'P3', x: -16, footY: 0.0, isHero: true }, // Pilar tertinggi + lokasi hero hydraulic translator Scene 3
  { id: 'P4', x: 0, footY: 0.4 },
  { id: 'P5', x: 16, footY: 4.5 },
  { id: 'P6', x: 32, footY: 10.5 },
  { id: 'P7', x: 48, footY: 15.5 },
] as const;

export const HERO_PIER_X = -16.0;      // P3 — tempat close-up cutaway penggeser hidrolik
export const LAUNCH_NOSE_LEN = 11.5;   // Panjang hidung peluncur baja kuning di ujung dek
export const TOWER_BASE_WIDTH_X = 2.6;
