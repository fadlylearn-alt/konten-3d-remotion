/**
 * Shared geometric constants for Episode 73 — Petronas Twin Towers Skybridge
 * Scale: 1 scene unit ≈ 3.9 - 4.1 m real-world height so KL skyline + towers fit cleanly on 9:16.
 * Keeping every contact coordinate here guarantees zero floating joints and zero Z-fighting.
 */

export const TOWER_SPACING_X = 14.8; // Tower 1 at -14.8, Tower 2 at +14.8 (29.6 center-to-center)
export const TOWER_BASE_RADIUS = 6.9; // Main lower facade outer radius (Tier 1, L1-L60)
export const TOWER_TIER1_TOP_Y = 58.0;
export const TOWER_TIER2_TOP_Y = 71.0;
export const TOWER_TIER3_TOP_Y = 80.0;
export const TOWER_TIER4_TOP_Y = 85.0;
export const TOWER_SPIRE_TOP_Y = 109.5;

// Skybridge actual coordinates (Levels 41 & 42 ≈ 170 m)
export const SKYBRIDGE_LEVEL41_Y = 40.4; // Lower deck structural center
export const SKYBRIDGE_LEVEL42_Y = 42.3; // Upper deck structural center
export const SKYBRIDGE_ROOF_Y = 44.1;
export const SKYBRIDGE_HALF_SPAN = 9.05; // Nominal half span entering tower pockets (x = ±9.05)
export const SKYBRIDGE_CLEAR_GAP_HALF = 7.95; // Tower inner facade edge is around ±7.9
export const SKYBRIDGE_DEPTH_Z = 2.6;

// Floor 29 V-leg springline & central Spherical Bearing
export const FLOOR29_ANCHOR_Y = 26.8;
export const FLOOR29_ANCHOR_X = 8.45; // Anchored into tower inner face around x = ±8.45
export const BEARING_CENTER_Y = 38.45; // Directly beneath central saddle girder at x = 0
export const BEARING_BALL_RADIUS = 0.88;

// Sliding joint pocket inside Tower 1 (+X side of Tower 1, facing Skybridge)
export const POCKET_INNER_X = -8.45; // Right wall of Tower 1 pocket opening facing bridge
export const POCKET_CENTER_X = -9.65; // Center of expansion chamber inside Tower 1
export const POCKET_BACK_X = -11.05; // Solid back shear wall of pocket
export const POCKET_FLOOR_Y = 39.25; // Sliding rail bed inside pocket
export const POCKET_GIRDER_Y = 40.02; // Bottom of bridge box girder sitting on PTFE pad
export const POCKET_Z = 0;

// Maximum realistic visual sway amplitude (exaggerated slightly for mobile readability)
export const SWAY_MAX_DX = 0.58; // Each tower sways horizontally ±0.58 units (total delta > 1.1)
export const SWAY_MAX_DZ = 0.72; // Opposing lateral Z-sway for dramatic perspective
export const SLIDE_MAX_DX = 0.55; // Sliding travel in Hero Close-Up (±30 cm represented visually)
