import * as THREE from 'three';

/**
 * STANDAR V4: Cinematic Architectural Realism + Viral Retention Engine
 * Shared deterministic toolkit untuk seluruh episode baru (ep76+ & long02+).
 *
 * ATURAN KERAS:
 * 1. 100% deterministik (murni dari `frame` + seeded PRNG `mulberry32`, DILARANG `Math.random()` / `delta`).
 * 2. Guardrail performa `--gl=swangle`: seluruh CanvasTexture <= 256x256, shadow-mapSize <= 1024x1024,
 *    tanpa Reflector, Bloom, SSAO, atau aset high-poly berat.
 */

export type Vec3 = [number, number, number];

export const V4_LIMITS = {
  maxCanvasTextureSize: 256,
  maxShadowMapSize: 1024,
  envMapWidth: 256,
  envMapHeight: 128,
  aoTextureSize: 64,
} as const;

export const V4_TONE_MAPPING_CONFIG = {
  toneMapping: THREE.ACESFilmicToneMapping,
  toneMappingExposure: 1.06,
} as const;

export const V4_GL_CONFIG = {
  antialias: true,
  powerPreference: 'low-power' as const,
  alpha: false,
  toneMapping: THREE.ACESFilmicToneMapping,
  toneMappingExposure: 1.06,
};

/* ========================================================================== */
/* 1. SEEDED PRNG DETERMINISTIK                                               */
/* ========================================================================== */

/**
 * Seeded PRNG deterministik (`mulberry32`).
 * WAJIB menggantikan `Math.random()` agar 6x Parallel Matrix bebas loncatan antar chunk.
 */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Clamp utilitas deterministik. */
export function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

/** Smoothstep 0..1 deterministik. */
export function smoothstep01(t: number): number {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

/* ========================================================================== */
/* 2. SOFFIT & STRESS HEATMAP COLOR HELPERS                                   */
/* ========================================================================== */

/**
 * Gelapkan warna permukaan sisi bawah pelat lantai (*soffit*) sekitar 25%
 * dibandingkan sisi atasnya untuk memberikan kontras kedalaman arsitektural.
 */
export function getSoffitColor(hexColor: string, darkenFactor = 0.25): string {
  const factor = Math.max(0, Math.min(0.85, darkenFactor));
  const color = new THREE.Color(hexColor);
  color.multiplyScalar(1 - factor);
  return `#${color.getHexString()}`;
}

/**
 * Interpolasi warna *stress heatmap* progresif:
 * abu beton (0.0) -> kuning (0.38) -> oranye (0.7) -> merah kritis (1.0).
 */
export function getStressHeatmapColor(stress01: number): string {
  const s = clamp01(stress01);
  const c0 = new THREE.Color('#94A3B8'); // abu
  const c1 = new THREE.Color('#FACC15'); // kuning
  const c2 = new THREE.Color('#F97316'); // oranye
  const c3 = new THREE.Color('#DC2626'); // merah kritis
  const out = new THREE.Color();

  if (s < 0.38) {
    out.lerpColors(c0, c1, s / 0.38);
  } else if (s < 0.7) {
    out.lerpColors(c1, c2, (s - 0.38) / 0.32);
  } else {
    out.lerpColors(c2, c3, (s - 0.7) / 0.3);
  }
  return `#${out.getHexString()}`;
}

/* ========================================================================== */
/* 3. LIGHTWEIGHT PROCEDURAL ENVIRONMENT MAP (256x128)                        */
/* ========================================================================== */

export type MiniEnvPreset = 'daylight' | 'golden' | 'overcast' | 'blueprint';

const envMapCache = new Map<string, THREE.CanvasTexture>();

export interface MiniEnvPalette {
  skyTop: string;
  skyMid: string;
  horizonWarm: string;
  groundColor: string;
  silhouetteColor: string;
  sunGlowColor: string;
}

const ENV_PRESETS: Record<MiniEnvPreset, MiniEnvPalette> = {
  daylight: {
    skyTop: '#2E6DA4',
    skyMid: '#7FB3DC',
    horizonWarm: '#F1DFC4',
    groundColor: '#5B5954',
    silhouetteColor: '#6E7F91',
    sunGlowColor: 'rgba(255, 247, 224, 0.90)',
  },
  golden: {
    skyTop: '#2B4C7E',
    skyMid: '#C07B5F',
    horizonWarm: '#F7C88B',
    groundColor: '#4A3F35',
    silhouetteColor: '#5F4B4A',
    sunGlowColor: 'rgba(255, 220, 155, 0.92)',
  },
  overcast: {
    skyTop: '#4A6B8A',
    skyMid: '#8EA3B5',
    horizonWarm: '#D6DCE3',
    groundColor: '#5A5E63',
    silhouetteColor: '#76828E',
    sunGlowColor: 'rgba(245, 244, 240, 0.65)',
  },
  blueprint: {
    skyTop: '#082F49',
    skyMid: '#0C4A6E',
    horizonWarm: '#38BDF8',
    groundColor: '#051E30',
    silhouetteColor: '#0F3D5E',
    sunGlowColor: 'rgba(186, 230, 253, 0.72)',
  },
};

/**
 * Generate 1 peta lingkungan equirectangular mini (256x128) berbasis Canvas.
 * Dipasang ke `scene.environment` lewat `PMREMGenerator` agar kaca gedung dan baja
 * memiliki pantulan langit/cakrawala realistis tanpa `Reflector`.
 */
export function createMiniEnvMap(
  preset: MiniEnvPreset = 'daylight',
  customPalette?: Partial<MiniEnvPalette>,
): THREE.CanvasTexture {
  const key = customPalette
    ? `custom-${preset}-${JSON.stringify(customPalette)}`
    : `preset-${preset}`;
  const hit = envMapCache.get(key);
  if (hit) return hit;

  const palette: MiniEnvPalette = { ...ENV_PRESETS[preset], ...customPalette };
  const w = V4_LIMITS.envMapWidth;
  const h = V4_LIMITS.envMapHeight;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Gradien langit -> cakrawala hangat -> pantulan tanah
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0.0, palette.skyTop);
  g.addColorStop(0.32, palette.skyMid);
  g.addColorStop(0.5, palette.horizonWarm);
  g.addColorStop(0.56, palette.groundColor);
  g.addColorStop(1.0, '#2C2D30');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Pantulan matahari lembut (highlight specular alami untuk logam & kaca)
  const sun = ctx.createRadialGradient(w * 0.68, h * 0.28, 3, w * 0.68, h * 0.28, 40);
  sun.addColorStop(0, palette.sunGlowColor);
  sun.addColorStop(0.4, 'rgba(255, 240, 210, 0.28)');
  sun.addColorStop(1, 'rgba(255, 240, 210, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, w, h);

  // Siluet kota lembut di garis cakrawala (deterministik)
  const rand = mulberry32(4041);
  ctx.fillStyle = palette.silhouetteColor;
  ctx.globalAlpha = 0.55;
  let x = 0;
  while (x < w) {
    const bw = 6 + Math.floor(rand() * 14);
    const bh = 4 + Math.floor(rand() * 13);
    ctx.fillRect(x, Math.floor(h * 0.5) - bh, bw, bh + 3);
    x += bw + Math.floor(rand() * 4);
  }
  ctx.globalAlpha = 1;

  // Strip pantulan jendela horizon tipis
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.fillRect(0, Math.floor(h * 0.49), w, 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;

  envMapCache.set(key, tex);
  return tex;
}

/* ========================================================================== */
/* 4. PBR PROCEDURAL TEXTURE GENERATOR (map + bumpMap + roughnessMap)         */
/* ========================================================================== */

export type PbrSurfaceType =
  | 'concrete-formwork'
  | 'cutaway-aggregate'
  | 'asphalt'
  | 'architectural-wall'
  | 'rebar-ribbed';

export interface PbrMaterialMaps {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

export interface PbrMapOptions {
  size?: number;
  repeatX?: number;
  repeatY?: number;
  seed?: number;
  tintHex?: string;
}

const pbrCache = new Map<string, PbrMaterialMaps>();

function configureTiling(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  isColor: boolean,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 1;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

function makeTripletCanvases(size: number): {
  diff: HTMLCanvasElement;
  bump: HTMLCanvasElement;
  rough: HTMLCanvasElement;
  dCtx: CanvasRenderingContext2D;
  bCtx: CanvasRenderingContext2D;
  rCtx: CanvasRenderingContext2D;
  s: number;
} {
  const s = Math.max(32, Math.min(V4_LIMITS.maxCanvasTextureSize, Math.round(size)));
  const diff = document.createElement('canvas');
  const bump = document.createElement('canvas');
  const rough = document.createElement('canvas');
  diff.width = diff.height = s;
  bump.width = bump.height = s;
  rough.width = rough.height = s;
  return {
    diff,
    bump,
    rough,
    dCtx: diff.getContext('2d')!,
    bCtx: bump.getContext('2d')!,
    rCtx: rough.getContext('2d')!,
    s,
  };
}

/** Draw seamless dot wrapped across canvas borders so tiling has no seams. */
function fillWrappedRect(
  ctx: CanvasRenderingContext2D,
  s: number,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  ctx.fillRect(x, y, w, h);
  if (x + w > s) ctx.fillRect(x - s, y, w, h);
  if (y + h > s) ctx.fillRect(x, y - s, w, h);
  if (x + w > s && y + h > s) ctx.fillRect(x - s, y - s, w, h);
}

/**
 * Helper PBR prosedural seragam (`map`, `bumpMap`, `roughnessMap`) seamless tiling `<= 256x256`.
 * Mendukung: beton berpori/bekisting, agregat potongan cutaway, aspal berbutir,
 * dinding arsitektur, dan besi tulangan ulir.
 */
export function createPbrMaterialMaps(
  type: PbrSurfaceType,
  options: PbrMapOptions = {},
): PbrMaterialMaps {
  const size = Math.min(options.size ?? 256, V4_LIMITS.maxCanvasTextureSize);
  const repeatX = options.repeatX ?? 2;
  const repeatY = options.repeatY ?? 2;
  const seed = options.seed ?? 4000;
  const tintHex = options.tintHex ?? '';
  const key = `${type}|${size}|${repeatX}x${repeatY}|${seed}|${tintHex}`;

  const hit = pbrCache.get(key);
  if (hit) return hit;

  const { diff, bump, rough, dCtx, bCtx, rCtx, s } = makeTripletCanvases(size);
  const rand = mulberry32(seed + type.length * 97);

  if (type === 'concrete-formwork') {
    dCtx.fillStyle = tintHex || '#BDB9B1';
    dCtx.fillRect(0, 0, s, s);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, s, s);
    // Beton matte: roughness ~0.82 - 0.94 (nilai grayscale tinggi)
    rCtx.fillStyle = '#DCDCDC';
    rCtx.fillRect(0, 0, s, s);

    // Variasi tonal lembut
    for (let i = 0; i < 42; i++) {
      const x = rand() * s;
      const y = rand() * s;
      const r = 10 + rand() * 30;
      const light = rand() > 0.5;
      dCtx.fillStyle = light ? 'rgba(240,237,230,0.12)' : 'rgba(95,91,85,0.12)';
      bCtx.fillStyle = light ? 'rgba(155,155,155,0.15)' : 'rgba(105,105,105,0.15)';
      rCtx.fillStyle = light ? 'rgba(205,205,205,0.18)' : 'rgba(240,240,240,0.18)';
      for (const ctx of [dCtx, bCtx, rCtx]) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Sambungan panel bekisting
    const step = Math.max(32, Math.round(s / 4));
    dCtx.strokeStyle = 'rgba(78,74,69,0.28)';
    bCtx.strokeStyle = 'rgba(55,55,55,0.75)';
    rCtx.strokeStyle = 'rgba(248,248,248,0.6)';
    for (const ctx of [dCtx, bCtx, rCtx]) {
      ctx.lineWidth = 1.6;
      for (let i = 0; i <= s; i += step) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(s, i);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, s);
        ctx.stroke();
      }
    }

    // Lubang tie-rod bekisting
    for (let y = step / 2; y < s; y += step) {
      for (let x = step / 2; x < s; x += step) {
        dCtx.fillStyle = 'rgba(65,62,58,0.4)';
        bCtx.fillStyle = '#383838';
        rCtx.fillStyle = '#F2F2F2';
        for (const ctx of [dCtx, bCtx, rCtx]) {
          ctx.beginPath();
          ctx.arc(x, y, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Pori udara beton halus
    const poreCount = Math.floor((s * s) / 100);
    for (let i = 0; i < poreCount; i++) {
      const px = rand() * s;
      const py = rand() * s;
      const pw = 1 + rand() * 2;
      const ph = 1 + rand() * 1.8;
      const dark = rand() > 0.35;
      dCtx.fillStyle = dark ? 'rgba(68,64,58,0.18)' : 'rgba(245,242,235,0.14)';
      fillWrappedRect(dCtx, s, px, py, pw, ph);
      bCtx.fillStyle = dark ? 'rgba(52,52,52,0.55)' : 'rgba(175,175,175,0.3)';
      fillWrappedRect(bCtx, s, px, py, pw, ph);
      rCtx.fillStyle = dark ? 'rgba(246,246,246,0.4)' : 'rgba(195,195,195,0.25)';
      fillWrappedRect(rCtx, s, px, py, pw, ph);
    }
  } else if (type === 'cutaway-aggregate') {
    dCtx.fillStyle = tintHex || '#A6A29A';
    dCtx.fillRect(0, 0, s, s);
    bCtx.fillStyle = '#7A7A7A';
    bCtx.fillRect(0, 0, s, s);
    rCtx.fillStyle = '#E4E4E4';
    rCtx.fillRect(0, 0, s, s);

    // Matriks pasir halus
    for (let i = 0; i < 800; i++) {
      const px = rand() * s;
      const py = rand() * s;
      const sz = 1 + rand() * 2;
      dCtx.fillStyle = rand() > 0.5 ? 'rgba(232,226,216,0.22)' : 'rgba(72,68,62,0.22)';
      fillWrappedRect(dCtx, s, px, py, sz, sz);
      bCtx.fillStyle = rand() > 0.5 ? 'rgba(165,165,165,0.45)' : 'rgba(75,75,75,0.45)';
      fillWrappedRect(bCtx, s, px, py, sz, sz);
    }

    // Potongan kerikil agregat kasar (memberi kedalaman cutaway nyata, bukan karton tipis)
    const stones = ['#73716C', '#5C5852', '#C5BFB4', '#8B857C', '#4E4B47'];
    for (let i = 0; i < 95; i++) {
      const cx = rand() * s;
      const cy = rand() * s;
      const rx = 2.5 + rand() * 5.2;
      const ry = 2.0 + rand() * 4.4;
      const rot = rand() * Math.PI;
      const stone = stones[Math.floor(rand() * stones.length)];

      dCtx.save();
      dCtx.translate(cx, cy);
      dCtx.rotate(rot);
      dCtx.fillStyle = stone;
      dCtx.beginPath();
      dCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      dCtx.fill();
      dCtx.strokeStyle = 'rgba(40,38,34,0.38)';
      dCtx.lineWidth = 0.8;
      dCtx.stroke();
      dCtx.restore();

      bCtx.save();
      bCtx.translate(cx, cy);
      bCtx.rotate(rot);
      bCtx.fillStyle = rand() > 0.4 ? '#B8B8B8' : '#585858';
      bCtx.beginPath();
      bCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      bCtx.fill();
      bCtx.restore();

      // Kerikil terpotong sedikit lebih licin dibanding mortar
      rCtx.save();
      rCtx.translate(cx, cy);
      rCtx.rotate(rot);
      rCtx.fillStyle = '#B8B8B8';
      rCtx.beginPath();
      rCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      rCtx.fill();
      rCtx.restore();
    }
  } else if (type === 'asphalt') {
    dCtx.fillStyle = tintHex || '#343C46';
    dCtx.fillRect(0, 0, s, s);
    bCtx.fillStyle = '#787878';
    bCtx.fillRect(0, 0, s, s);
    rCtx.fillStyle = '#EAEAEA';
    rCtx.fillRect(0, 0, s, s);

    // Butiran agregat aspal rapat
    for (let i = 0; i < 1200; i++) {
      const px = rand() * s;
      const py = rand() * s;
      const pw = 1.2 + rand() * 2.4;
      const ph = 1.0 + rand() * 2.0;
      const v = rand();
      dCtx.fillStyle =
        v > 0.65
          ? 'rgba(118,128,140,0.35)'
          : v > 0.3
            ? 'rgba(30,34,40,0.38)'
            : 'rgba(84,92,102,0.30)';
      fillWrappedRect(dCtx, s, px, py, pw, ph);
      bCtx.fillStyle = v > 0.5 ? 'rgba(182,182,182,0.52)' : 'rgba(58,58,58,0.52)';
      fillWrappedRect(bCtx, s, px, py, pw, ph);
      // Sebagian batu bitumen sedikit memantulkan cahaya miring
      rCtx.fillStyle = v > 0.8 ? 'rgba(148,148,148,0.55)' : 'rgba(244,244,244,0.45)';
      fillWrappedRect(rCtx, s, px, py, pw, ph);
    }

    // Jejak ban tipis realistis
    dCtx.fillStyle = 'rgba(18,22,28,0.16)';
    dCtx.fillRect(s * 0.16, 0, s * 0.12, s);
    dCtx.fillRect(s * 0.72, 0, s * 0.12, s);
    rCtx.fillStyle = 'rgba(190,190,190,0.28)';
    rCtx.fillRect(s * 0.16, 0, s * 0.12, s);
    rCtx.fillRect(s * 0.72, 0, s * 0.12, s);
  } else if (type === 'architectural-wall') {
    dCtx.fillStyle = tintHex || '#E0DBD1';
    dCtx.fillRect(0, 0, s, s);
    bCtx.fillStyle = '#888888';
    bCtx.fillRect(0, 0, s, s);
    rCtx.fillStyle = '#D4D4D4';
    rCtx.fillRect(0, 0, s, s);

    const tile = Math.max(32, Math.round(s / 4));
    for (let y = 0; y < s; y += tile) {
      for (let x = 0; x < s; x += tile) {
        const shift = Math.floor((rand() - 0.5) * 14);
        dCtx.fillStyle = `rgba(${220 + shift}, ${214 + shift}, ${205 + shift}, 0.35)`;
        dCtx.fillRect(x, y, tile, tile);

        // Bevel nat panel arsitektur
        dCtx.strokeStyle = 'rgba(92,88,82,0.3)';
        dCtx.lineWidth = 2;
        dCtx.strokeRect(x + 1, y + 1, tile - 2, tile - 2);

        bCtx.strokeStyle = '#3A3A3A';
        bCtx.lineWidth = 2.4;
        bCtx.strokeRect(x + 1, y + 1, tile - 2, tile - 2);

        rCtx.strokeStyle = '#F2F2F2';
        rCtx.lineWidth = 2;
        rCtx.strokeRect(x + 1, y + 1, tile - 2, tile - 2);
      }
    }

    for (let i = 0; i < 420; i++) {
      const px = rand() * s;
      const py = rand() * s;
      dCtx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.09)' : 'rgba(72,68,62,0.09)';
      fillWrappedRect(dCtx, s, px, py, 2, 2);
      bCtx.fillStyle = rand() > 0.5 ? 'rgba(150,150,150,0.3)' : 'rgba(100,100,100,0.3)';
      fillWrappedRect(bCtx, s, px, py, 2, 2);
    }
  } else {
    // rebar-ribbed: besi tulangan ulir
    dCtx.fillStyle = tintHex || '#3B4452';
    dCtx.fillRect(0, 0, s, s);
    bCtx.fillStyle = '#6A6A6A';
    bCtx.fillRect(0, 0, s, s);
    // Logam semi-matte / sedikit sikat: roughness ~0.32 - 0.58
    rCtx.fillStyle = '#707070';
    rCtx.fillRect(0, 0, s, s);

    const ribStep = Math.max(8, Math.round(s / 16));
    for (let y = 0; y < s; y += ribStep) {
      dCtx.fillStyle = '#202630';
      dCtx.fillRect(0, y, s, ribStep * 0.38);
      dCtx.fillStyle = '#7A889C';
      dCtx.fillRect(0, y + ribStep * 0.38, s, ribStep * 0.28);

      bCtx.fillStyle = '#303030';
      bCtx.fillRect(0, y, s, ribStep * 0.38);
      bCtx.fillStyle = '#E6E6E6';
      bCtx.fillRect(0, y + ribStep * 0.38, s, ribStep * 0.32);

      rCtx.fillStyle = '#A8A8A8';
      rCtx.fillRect(0, y, s, ribStep * 0.38);
      rCtx.fillStyle = '#484848';
      rCtx.fillRect(0, y + ribStep * 0.38, s, ribStep * 0.28);
    }

    // Rusuk memanjang kanan & kiri
    for (const rx of [s * 0.22, s * 0.72]) {
      dCtx.fillStyle = '#8999AE';
      dCtx.fillRect(rx, 0, Math.max(3, s * 0.04), s);
      bCtx.fillStyle = '#F0F0F0';
      bCtx.fillRect(rx, 0, Math.max(3, s * 0.04), s);
      rCtx.fillStyle = '#444444';
      rCtx.fillRect(rx, 0, Math.max(3, s * 0.04), s);
    }
  }

  const maps: PbrMaterialMaps = {
    map: configureTiling(diff, repeatX, repeatY, true),
    bumpMap: configureTiling(bump, repeatX, repeatY, false),
    roughnessMap: configureTiling(rough, repeatX, repeatY, false),
  };
  pbrCache.set(key, maps);
  return maps;
}

/* ========================================================================== */
/* 5. FAKE AMBIENT OCCLUSION TEXTURE (64x64)                                  */
/* ========================================================================== */

export type AoTextureMode = 'radial' | 'linear';

const aoCache = new Map<string, THREE.CanvasTexture>();

/**
 * Generate tekstur *Fake Ambient Occlusion* `64x64` gradasi gelap transparan
 * untuk ditempel di pangkal/puncak kolom, bawah mesin atap, dan pertemuan dinding-lantai.
 */
export function createAoTexture(
  mode: AoTextureMode = 'radial',
  strength = 0.58,
): THREE.CanvasTexture {
  const clamped = Math.max(0.1, Math.min(0.92, strength));
  const key = `ao-${mode}-${clamped.toFixed(2)}`;
  const hit = aoCache.get(key);
  if (hit) return hit;

  const s = V4_LIMITS.aoTextureSize;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = s;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, s, s);

  if (mode === 'radial') {
    const cx = s / 2;
    const g = ctx.createRadialGradient(cx, cx, s * 0.08, cx, cx, s * 0.49);
    g.addColorStop(0.0, `rgba(10, 14, 22, ${clamped})`);
    g.addColorStop(0.55, `rgba(10, 14, 22, ${clamped * 0.45})`);
    g.addColorStop(1.0, 'rgba(10, 14, 22, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, s);
    g.addColorStop(0.0, `rgba(10, 14, 22, ${clamped})`);
    g.addColorStop(0.45, `rgba(10, 14, 22, ${clamped * 0.36})`);
    g.addColorStop(1.0, 'rgba(10, 14, 22, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;

  aoCache.set(key, tex);
  return tex;
}

/* ========================================================================== */
/* 6. VIRAL CAMERA, BULLET-TIME, ROLLING COUNTER & AUDIO ENVELOPE HELPERS     */
/* ========================================================================== */

/**
 * Handheld *micro-drift* sinus super halus berbasis `frame` agar kamera terasa
 * hidup seperti dokumenter (100% deterministik).
 */
export function getHandheldCameraOffset(
  frame: number,
  amplitude = 0.08,
  phaseOffset = 0,
): Vec3 {
  const f = frame + phaseOffset;
  return [
    Math.sin(f * 0.04) * amplitude + Math.sin(f * 0.017) * amplitude * 0.35,
    Math.sin(f * 0.031 + 1.4) * amplitude * 0.65,
    Math.cos(f * 0.024 + 0.7) * amplitude * 0.45,
  ];
}

/**
 * Getaran kamera deterministik tepat di titik benturan/retakan selama `0.3–0.5 detik`
 * (9–15 frame @ 30fps). Tidak memakai `Math.random()`.
 */
export function getCameraShakeOffset(
  frame: number,
  impactFrame: number,
  durationFrames = 12,
  intensity = 0.28,
): Vec3 {
  if (frame < impactFrame || frame >= impactFrame + durationFrames || durationFrames <= 0) {
    return [0, 0, 0];
  }
  const dt = frame - impactFrame;
  const u = dt / durationFrames;
  const decay = Math.pow(1 - u, 1.85);
  return [
    Math.sin(dt * 3.7 + 0.4) * intensity * decay,
    Math.cos(dt * 4.9 + 1.1) * intensity * 0.85 * decay,
    Math.sin(dt * 2.9 + 2.3) * intensity * 0.55 * decay,
  ];
}

/**
 * Helper waktu *bullet-time* deterministik (default 5% kecepatan selama jendela klimaks).
 * Mengembalikan nilai waktu ter-remap dalam satuan frame efektif untuk menggerakkan
 * serpihan melayang, retakan, dan rotasi kamera ~30° di momen puncak.
 */
export function getBulletTimeProgress(
  frame: number,
  slowStartFrame: number,
  slowEndFrame: number,
  slowFactor = 0.05,
): number {
  if (frame <= slowStartFrame) return frame;
  if (frame <= slowEndFrame) {
    return slowStartFrame + (frame - slowStartFrame) * slowFactor;
  }
  const slowElapsed = (slowEndFrame - slowStartFrame) * slowFactor;
  return slowStartFrame + slowElapsed + (frame - slowEndFrame);
}

/**
 * Helper animasi angka berjalan (*rolling counter*) deterministik dengan easing ease-out cubic
 * dan dukungan konversi skala manusia (mis. `45 TON ≈ 30 MOBIL`).
 */
export function formatRollingCounter(
  frame: number,
  startFrame: number,
  endFrame: number,
  fromVal: number,
  toVal: number,
  options?: {
    decimals?: number;
    suffix?: string;
    prefix?: string;
    locale?: string;
    comparePerUnit?: number;
    compareUnitLabel?: string;
  },
): string {
  const span = Math.max(1, endFrame - startFrame);
  const rawT = clamp01((frame - startFrame) / span);
  const eased = 1 - Math.pow(1 - rawT, 3);
  const value = fromVal + (toVal - fromVal) * eased;

  const decimals = options?.decimals ?? 0;
  const locale = options?.locale ?? 'id-ID';
  const formatted = value.toLocaleString(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  const prefix = options?.prefix ?? '';
  const suffix = options?.suffix ? ` ${options.suffix}` : '';

  if (options?.comparePerUnit && options.comparePerUnit > 0 && options.compareUnitLabel) {
    const eq = Math.max(1, Math.round(value / options.comparePerUnit));
    return `${prefix}${formatted}${suffix} ≈ ${eq.toLocaleString(locale)} ${options.compareUnitLabel}`;
  }
  return `${prefix}${formatted}${suffix}`;
}

/**
 * Envelope volume BGM V4 dengan dukungan:
 * - Fade-in awal & fade-out akhir (kecuali saat Seamless Loop aktif, bisa set `fadeOutFrames = 0`).
 * - **Cut-to-Silence BGM** selama `0.4 detik` (`12 frame @ 30fps`) tepat sebelum klimaks fatal.
 */
export function getV4BgmVolume(
  frame: number,
  totalFrames: number,
  options?: {
    baseVolume?: number;
    fadeInFrames?: number;
    fadeOutFrames?: number;
    silenceCues?: readonly { impactFrame: number; silenceFrames?: number; recoverFrames?: number }[];
  },
): number {
  const baseVolume = options?.baseVolume ?? 0.065;
  const fadeInFrames = options?.fadeInFrames ?? 12;
  const fadeOutFrames = options?.fadeOutFrames ?? 12;

  let env = 1;
  if (fadeInFrames > 0) {
    env *= clamp01(frame / fadeInFrames);
  }
  if (fadeOutFrames > 0) {
    env *= clamp01((totalFrames - frame) / fadeOutFrames);
  }

  const cues = options?.silenceCues ?? [];
  for (const cue of cues) {
    const silenceFrames = cue.silenceFrames ?? 12; // 0.4s @ 30fps
    const recoverFrames = cue.recoverFrames ?? 10;
    const silenceStart = cue.impactFrame - silenceFrames;
    if (frame >= silenceStart && frame < cue.impactFrame) {
      env = 0; // cut-to-silence total
    } else if (frame >= cue.impactFrame && frame < cue.impactFrame + recoverFrames) {
      const rec = clamp01((frame - cue.impactFrame) / recoverFrames);
      env = Math.min(env, rec * 0.85);
    }
  }

  return baseVolume * env;
}

/**
 * Katalog jalur SFX sinematik V4 di `public/audio/sfx_v2/`
 * agar episode baru tidak perlu menebak nama file audio.
 */
export const V4_SFX_PATHS = {
  tensionRiser: 'audio/sfx_v2/tension_riser.mp3',
  subBassImpact: 'audio/sfx_v2/sub_bass_impact.mp3',
  steelCreak: 'audio/sfx_v2/steel_creak.mp3',
  uiTick: 'audio/sfx_v2/ui_tick.mp3',
  impact: 'audio/sfx_v2/impact.mp3',
  crack: 'audio/sfx_v2/crack.mp3',
  whoosh: 'audio/sfx_v2/whoosh.mp3',
  pop: 'audio/sfx_v2/pop.mp3',
  bgmPulse: 'audio/sfx_v2/bgm_pulse.mp3',
  vineBoom: 'audio/sfx_v2/vine_boom.mp3',
} as const;
