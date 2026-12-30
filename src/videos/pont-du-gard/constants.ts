/**
 * Shared 3D world geometry constants — Episode 74: Pont du Gard & Chorobates.
 * Single source of truth to prevent floating, clipping, or Z-fighting (>= 0.03 separation).
 * Scale convention: ~1 unit ≈ 1.6 m for the monumental valley aqueduct; local hero assemblies
 * are placed in dedicated clear coordinates so camera transitions remain crisp and uncluttered.
 */

// ─── Gardon River & Valley Floor ───────────────────────────────────────────────
export const RIVER_Y = 0.0;
export const RIVER_WIDTH_Z = 42.0; // along Z upstream/downstream
export const RIVER_SPAN_X = 28.0;  // channel width across X

// ─── Monumental 3-Tier Pont du Gard Aqueduct (centered at X=0, Z=0) ───────────
// Real heights: Tier 1 = 22 m, Tier 2 = 20 m, Tier 3 + specus = 7 m => Total = 49 m.
// Scaled by 0.62 -> total visual height ≈ 30.4 units (grand, crisp in vertical 9:16!).
export const T1_BASE_Y = -0.6;
export const T1_SPRING_Y = 7.4;      // where main arch curves begin
export const T1_ARCH_R = 4.6;        // half span (inner radius)
export const T1_PIER_W = 2.6;
export const T1_BAY = T1_ARCH_R * 2 + T1_PIER_W; // 11.8
export const T1_DEPTH_Z = 4.2;
export const T1_DECK_Y = 13.4;       // top of Tier 1 cornice

export const T2_BASE_Y = T1_DECK_Y;
export const T2_SPRING_Y = 20.6;
export const T2_ARCH_R = 3.2;
export const T2_PIER_W = 1.9;
export const T2_BAY = T2_ARCH_R * 2 + T2_PIER_W; // 8.3
export const T2_DEPTH_Z = 3.1;
export const T2_DECK_Y = 25.0;       // top of Tier 2 cornice

export const T3_BASE_Y = T2_DECK_Y;
export const T3_SPRING_Y = 27.0;
export const T3_ARCH_R = 1.15;
export const T3_PIER_W = 0.72;
export const T3_BAY = T3_ARCH_R * 2 + T3_PIER_W; // 3.02
export const T3_DEPTH_Z = 2.2;
export const T3_SPECUS_FLOOR_Y = 28.9;
export const T3_SPECUS_TOP_Y = 30.6; // ~49 m apex in world scale!

// Number of bays centered around X = 0
export const T1_COUNT = 5;   // 5 full grand arches spanning the valley floor
export const T2_COUNT = 7;   // 7 medium arches on Tier 2
export const T3_COUNT = 19;  // 19 crisp small arches supporting the specus

// ─── Dedicated Hero Assembly Stations (well separated horizontally/in Z) ───────
// Scene 2: Longitudinal Elevation Profile Cutaway (placed high & far in front-right stage)
export const ELEV_ORIGIN: [number, number, number] = [0, 74, 0];
export const ELEV_SPAN = 18.0; // X from -9 to +9

// Scene 3: Chorobates Surveying Terrace (placed cleanly on upper-left sunlit stage)
export const CHORO_ORIGIN: [number, number, number] = [0, 128, 0];
export const CHORO_BEAM_LEN = 7.4;   // represents 6 m oak beam clearly in 9:16
export const CHORO_BEAM_H = 0.44;
export const CHORO_BEAM_D = 0.48;
export const CHORO_BEAM_Y = 2.55;    // above terrace ground Y=0

// Scene 4 Hero 2: Single Arch Keystone Cutaway (isolated crisp engineering stage)
export const ARCH_HERO_ORIGIN: [number, number, number] = [0, 184, 0];
export const ARCH_INNER_R = 3.1;
export const ARCH_OUTER_R = 4.35;
export const ARCH_DEPTH_Z = 2.15;
export const ARCH_SPRING_Y = 2.25;
export const ARCH_VOUSSOIR_COUNT = 11; // odd number => index 5 is the hero central Keystone!
