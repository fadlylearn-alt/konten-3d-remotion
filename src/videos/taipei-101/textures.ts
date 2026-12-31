import * as THREE from 'three';
import {
  createPbrMaterialMaps,
  mulberry32,
  PbrMaterialMaps,
  V4_LIMITS,
} from '../../utils/v4Realism';

/**
 * Token warna & tekstur prosedural PBR Episode 76 — Taipei 101 Tuned Mass Damper (660 Ton)
 * DEBUT PERDANA STANDAR V4: Cinematic Architectural Realism + Viral Retention Engine.
 * Seluruh CanvasTexture <= 256x256 agar sangat ringan untuk CPU runner --gl=swangle.
 */
export const V76_COLORS = {
  // Atmosfer topan Taiwan (langit badai biru-abu gelap dramatis + cakrawala lembap)
  stormTop: '#162436',
  stormMid: '#2D445E',
  stormHorizon: '#647C94',
  fogStorm: '#4A6075',

  // Fasad ikonik kaca biru-hijau Taipei 101
  glassTeal: '#2B6E75',
  glassTealBright: '#4A9BA2',
  mullionDark: '#1E3A42',
  towerAccent: '#7C939A',

  // Bola Emas 660 Ton Tuned Mass Damper (41 lapis pelat baja padat)
  damperGold: '#D8A83E',
  damperGoldBright: '#F2C95C',
  damperGoldSeam: '#7A5614',
  cableSteel: '#687687',
  pistonBody: '#334155',
  pistonChrome: '#E2E8F0',
  bumperRubber: '#1F242D',

  // Interior Atrium Lantai 87–92
  atriumConcrete: '#8F969E',
  atriumWall: '#424E5E',
  atriumSteel: '#303B49',
  glassRail: '#9BD2E8',

  // Semantik V4
  safeGreen: '#10B981',
  warnAmber: '#F59E0B',
  dangerRed: '#EF4444',
  forceBlueGold: '#38BDF8',
  laserCyan: '#22D3EE',
} as const;

const texCache = new Map<string, THREE.CanvasTexture>();
const pbrCache = new Map<string, PbrMaterialMaps>();

function makeTexture(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, cw: number, ch: number) => void,
  repeat = true,
  isColor = true,
): THREE.CanvasTexture {
  const safeW = Math.min(w, V4_LIMITS.maxCanvasTextureSize);
  const safeH = Math.min(h, V4_LIMITS.maxCanvasTextureSize);
  const canvas = document.createElement('canvas');
  canvas.width = safeW;
  canvas.height = safeH;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, safeW, safeH);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  t.anisotropy = 1;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

/** SkyDome badai topan Taiwan (256x256). */
export function getStormSkyTexture(): THREE.CanvasTexture {
  const key = 'v76-storm-sky';
  const hit = texCache.get(key);
  if (hit) return hit;
  const tex = makeTexture(
    256,
    256,
    (ctx, w, h) => {
      const rand = mulberry32(7601);
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0.0, '#121E2D');
      g.addColorStop(0.28, '#23364C');
      g.addColorStop(0.5, '#465F78');
      g.addColorStop(0.66, '#6E8296');
      g.addColorStop(1.0, '#2B3642');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // Kilau celah awan badai lembut (warm rim highlight tipis)
      const glow = ctx.createRadialGradient(w * 0.72, h * 0.34, 6, w * 0.72, h * 0.34, 72);
      glow.addColorStop(0, 'rgba(220, 232, 244, 0.42)');
      glow.addColorStop(0.45, 'rgba(130, 160, 188, 0.16)');
      glow.addColorStop(1, 'rgba(100, 120, 140, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Awan topan berlapis dramatis
      for (let i = 0; i < 26; i++) {
        const cx = rand() * w;
        const cy = h * (0.08 + rand() * 0.42);
        const rx = 24 + rand() * 44;
        const ry = 5 + rand() * 11;
        ctx.fillStyle =
          rand() > 0.45 ? 'rgba(18, 28, 42, 0.42)' : 'rgba(148, 168, 188, 0.22)';
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, (rand() - 0.5) * 0.12, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    false,
    true,
  );
  texCache.set(key, tex);
  return tex;
}

/**
 * PBR triplet untuk permukaan **41 lapis pelat baja emas** bola TMD Taipei 101.
 * Garis nat horizontal antar pelat terlihat jelas di `map`, `bumpMap`, dan `roughnessMap`.
 */
export function getGoldDamperPlateMaps(): PbrMaterialMaps {
  const key = 'v76-gold-plates';
  const hit = pbrCache.get(key);
  if (hit) return hit;

  const size = 256;
  const dCanvas = document.createElement('canvas');
  const bCanvas = document.createElement('canvas');
  const rCanvas = document.createElement('canvas');
  dCanvas.width = dCanvas.height = size;
  bCanvas.width = bCanvas.height = size;
  rCanvas.width = rCanvas.height = size;
  const dCtx = dCanvas.getContext('2d')!;
  const bCtx = bCanvas.getContext('2d')!;
  const rCtx = rCanvas.getContext('2d')!;

  const rand = mulberry32(7602);
  const layers = 41;
  const layerH = size / layers;

  dCtx.fillStyle = '#D7A539';
  dCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#C8C8C8';
  bCtx.fillRect(0, 0, size, size);
  // Logam cat emas satin: roughness rendah-sedang agar envMap memantul dramatis
  rCtx.fillStyle = '#505050';
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < layers; i++) {
    const y = i * layerH;
    const toneShift = Math.floor((rand() - 0.5) * 18);
    dCtx.fillStyle = `rgb(${216 + toneShift}, ${166 + Math.floor(toneShift * 0.8)}, ${58 + Math.floor(toneShift * 0.4)})`;
    dCtx.fillRect(0, y, size, Math.ceil(layerH));

    // Alur sambungan antar pelat baja
    dCtx.fillStyle = 'rgba(92, 60, 12, 0.72)';
    dCtx.fillRect(0, y, size, 1.3);
    dCtx.fillStyle = 'rgba(255, 232, 160, 0.34)';
    dCtx.fillRect(0, y + 1.3, size, 0.9);

    bCtx.fillStyle = '#2A2A2A';
    bCtx.fillRect(0, y, size, 1.6);
    bCtx.fillStyle = '#E8E8E8';
    bCtx.fillRect(0, y + 1.6, size, 0.9);

    rCtx.fillStyle = '#B8B8B8';
    rCtx.fillRect(0, y, size, 1.5);
    const rv = 70 + Math.floor(rand() * 24);
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.fillRect(0, y + 1.5, size, Math.max(1, layerH - 1.5));
  }

  // Brushed horizontal metal micro-grain
  for (let i = 0; i < 380; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 8 + rand() * 28;
    dCtx.fillStyle = rand() > 0.5 ? 'rgba(255,244,196,0.12)' : 'rgba(110,76,18,0.1)';
    dCtx.fillRect(x, y, w, 1);
  }

  // Baut las/pengikat vertikal samar di sambungan segmen
  for (let bx = 16; bx < size; bx += 32) {
    dCtx.fillStyle = 'rgba(118, 82, 20, 0.42)';
    bCtx.fillStyle = '#606060';
    for (let i = 2; i < layers; i += 4) {
      dCtx.fillRect(bx, i * layerH + 2, 2, 2);
      bCtx.fillRect(bx, i * layerH + 2, 2, 2);
    }
  }

  const wrap = (c: HTMLCanvasElement, isColor: boolean) => {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    t.repeat.set(2, 1);
    t.anisotropy = 1;
    t.generateMipmaps = true;
    t.needsUpdate = true;
    return t;
  };

  const maps: PbrMaterialMaps = {
    map: wrap(dCanvas, true),
    bumpMap: wrap(bCanvas, false),
    roughnessMap: wrap(rCanvas, false),
  };
  pbrCache.set(key, maps);
  return maps;
}

/**
 * PBR triplet untuk **fasad kaca biru-hijau Taipei 101** dengan mullion aluminium rapi.
 */
export function getTaipeiGlassMaps(): PbrMaterialMaps {
  const key = 'v76-taipei-glass';
  const hit = pbrCache.get(key);
  if (hit) return hit;

  const size = 256;
  const dCanvas = document.createElement('canvas');
  const bCanvas = document.createElement('canvas');
  const rCanvas = document.createElement('canvas');
  dCanvas.width = dCanvas.height = size;
  bCanvas.width = bCanvas.height = size;
  rCanvas.width = rCanvas.height = size;
  const dCtx = dCanvas.getContext('2d')!;
  const bCtx = bCanvas.getContext('2d')!;
  const rCtx = rCanvas.getContext('2d')!;
  const rand = mulberry32(7603);

  dCtx.fillStyle = '#25616A';
  dCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#606060';
  bCtx.fillRect(0, 0, size, size);
  // Kaca sangat halus -> roughness gelap agar envMap langit topan memantul tajam!
  rCtx.fillStyle = '#262626';
  rCtx.fillRect(0, 0, size, size);

  const cellW = 32;
  const cellH = 32;
  for (let y = 0; y < size; y += cellH) {
    for (let x = 0; x < size; x += cellW) {
      const lit = rand() > 0.78;
      if (lit) {
        dCtx.fillStyle = 'rgba(255, 232, 178, 0.42)';
      } else {
        const g = 88 + Math.floor(rand() * 28);
        dCtx.fillStyle = `rgb(${32 + Math.floor(rand() * 14)}, ${g}, ${g + 12})`;
      }
      dCtx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);

      // Bingkai mullion menonjol di bumpMap & lebih matte di roughnessMap
      dCtx.strokeStyle = '#193138';
      dCtx.lineWidth = 3;
      dCtx.strokeRect(x + 1, y + 1, cellW - 2, cellH - 2);

      bCtx.strokeStyle = '#E6E6E6';
      bCtx.lineWidth = 3;
      bCtx.strokeRect(x + 1, y + 1, cellW - 2, cellH - 2);

      rCtx.strokeStyle = '#9C9C9C';
      rCtx.lineWidth = 3;
      rCtx.strokeRect(x + 1, y + 1, cellW - 2, cellH - 2);
    }
  }

  // Sabuk spandrel horizontal tiap 2 lantai
  for (let y = 0; y < size; y += 64) {
    dCtx.fillStyle = 'rgba(24, 46, 54, 0.7)';
    dCtx.fillRect(0, y, size, 6);
    bCtx.fillStyle = '#F2F2F2';
    bCtx.fillRect(0, y, size, 6);
    rCtx.fillStyle = '#A8A8A8';
    rCtx.fillRect(0, y, size, 6);
  }

  const wrap = (c: HTMLCanvasElement, isColor: boolean) => {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 1);
    t.anisotropy = 1;
    t.generateMipmaps = true;
    t.needsUpdate = true;
    return t;
  };

  const maps: PbrMaterialMaps = {
    map: wrap(dCanvas, true),
    bumpMap: wrap(bCanvas, false),
    roughnessMap: wrap(rCanvas, false),
  };
  pbrCache.set(key, maps);
  return maps;
}

/** PBR triplet kabel baja berulir untuk 8 kabel penggantung utama TMD. */
export function getCableStrandMaps(): PbrMaterialMaps {
  const key = 'v76-cable-strand';
  const hit = pbrCache.get(key);
  if (hit) return hit;

  const size = 128;
  const dCanvas = document.createElement('canvas');
  const bCanvas = document.createElement('canvas');
  const rCanvas = document.createElement('canvas');
  dCanvas.width = dCanvas.height = size;
  bCanvas.width = bCanvas.height = size;
  rCanvas.width = rCanvas.height = size;
  const dCtx = dCanvas.getContext('2d')!;
  const bCtx = bCanvas.getContext('2d')!;
  const rCtx = rCanvas.getContext('2d')!;

  dCtx.fillStyle = '#6B7786';
  dCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#6A6A6A';
  rCtx.fillRect(0, 0, size, size);

  // Alur pilinan heliks baja diagonal
  for (let i = -size; i < size * 2; i += 10) {
    dCtx.strokeStyle = '#39424E';
    dCtx.lineWidth = 4;
    dCtx.beginPath();
    dCtx.moveTo(i, 0);
    dCtx.lineTo(i + size, size);
    dCtx.stroke();

    dCtx.strokeStyle = '#A8B5C4';
    dCtx.lineWidth = 2;
    dCtx.beginPath();
    dCtx.moveTo(i + 4, 0);
    dCtx.lineTo(i + size + 4, size);
    dCtx.stroke();

    bCtx.strokeStyle = '#242424';
    bCtx.lineWidth = 4;
    bCtx.beginPath();
    bCtx.moveTo(i, 0);
    bCtx.lineTo(i + size, size);
    bCtx.stroke();

    bCtx.strokeStyle = '#EAEAEA';
    bCtx.lineWidth = 2;
    bCtx.beginPath();
    bCtx.moveTo(i + 4, 0);
    bCtx.lineTo(i + size + 4, size);
    bCtx.stroke();
  }

  const wrap = (c: HTMLCanvasElement, isColor: boolean) => {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1, 10);
    t.anisotropy = 1;
    t.generateMipmaps = true;
    t.needsUpdate = true;
    return t;
  };

  const maps: PbrMaterialMaps = {
    map: wrap(dCanvas, true),
    bumpMap: wrap(bCanvas, false),
    roughnessMap: wrap(rCanvas, false),
  };
  pbrCache.set(key, maps);
  return maps;
}

/** Re-export cepat helper PBR dari toolkit V4 untuk atrium beton & aspal Taipei. */
export const getAtriumConcreteMaps = () =>
  createPbrMaterialMaps('concrete-formwork', { repeatX: 3, repeatY: 2, seed: 7610, tintHex: '#9DA4AD' });

export const getTaipeiAsphaltMaps = () =>
  createPbrMaterialMaps('asphalt', { repeatX: 10, repeatY: 10, seed: 7611, tintHex: '#2F3640' });

export const getMegaColumnSteelMaps = () =>
  createPbrMaterialMaps('architectural-wall', { repeatX: 2, repeatY: 4, seed: 7612, tintHex: '#4B5868' });

/**
 * Tekstur pelat pengukur lantai laser (`±100 CM · TOPAN 2015`, 256x256).
 */
export function getFloorScaleGaugeTexture(): THREE.CanvasTexture {
  const key = 'v76-floor-gauge';
  const hit = texCache.get(key);
  if (hit) return hit;

  const tex = makeTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2;
      const cy = h / 2;

      // Cincin batas ayunan aman & ekstrem topan 2015
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, 52, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
      ctx.lineWidth = 5;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.arc(cx, cy, 102, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Garis sumbu X-Z pengukuran
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.85)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(16, cy);
      ctx.lineTo(w - 16, cy);
      ctx.moveTo(cx, 16);
      ctx.lineTo(cx, h - 16);
      ctx.stroke();

      // Tanda tick tiap 25 cm
      for (let d = -100; d <= 100; d += 25) {
        const px = cx + d * 1.02;
        ctx.beginPath();
        ctx.moveTo(px, cy - 8);
        ctx.lineTo(px, cy + 8);
        ctx.stroke();
      }
    },
    false,
    true,
  );
  texCache.set(key, tex);
  return tex;
}
