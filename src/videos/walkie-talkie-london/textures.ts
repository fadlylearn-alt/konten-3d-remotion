import * as THREE from 'three';
import { mulberry32 } from '../../utils/v4Realism';

/**
 * Shared palette & lightweight procedural textures (<= 256x256, 100% deterministic)
 * for Episode 77 — Gedung Walkie-Talkie London 2013 (20 Fenchurch Street).
 */
export const V77_COLORS = {
  skyLondon: '#8EB5D8',
  skyLondonHorizon: '#D8E3EC',
  fogLondon: '#CBD7E3',
  glassTint: '#3D6F99',
  glassHighlight: '#8AC2E8',
  steelFrame: '#2A333E',
  steelLight: '#94A3B8',
  aluminiumLouvre: '#D5DCE4',
  podiumStone: '#C7C1B5',
  brickLondonA: '#8E4B3B',
  brickLondonB: '#9E624C',
  brickLondonC: '#B8A895',
  asphalt: '#343A43',
  sidewalk: '#A8A59E',
  kerb: '#8C8983',
  yellowLine: '#E3B341',
  jaguarPaint: '#171C24',
  jaguarChrome: '#D1D9E2',
  heatYellow: '#FACC15',
  heatOrange: '#F97316',
  heatRed: '#EF4444',
  safeGreen: '#10B981',
} as const;

const texCache = new Map<string, THREE.CanvasTexture>();

/** Curtain wall glass facade texture with crisp floor spandrels, subtle mullions & sky bands (<= 256x256). */
export function createWalkieGlassTexture(seed = 7701): THREE.CanvasTexture {
  const key = `wt-glass-${seed}`;
  const hit = texCache.get(key);
  if (hit) return hit;

  const w = 256;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const rand = mulberry32(seed);

  // Deep reflective blue-silver sky gradient
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0.0, '#72AAD4');
  grad.addColorStop(0.35, '#467BA6');
  grad.addColorStop(0.7, '#2F5B82');
  grad.addColorStop(1.0, '#22425F');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Individual glazing panes (8 cols x 8 rows tiled)
  const cols = 8;
  const rows = 8;
  const cw = w / cols;
  const rh = h / rows;

  for (let r = 0; r < rows; r++) {
    // Dark spandrel floor slab band at top of each floor row
    ctx.fillStyle = 'rgba(20, 34, 48, 0.56)';
    ctx.fillRect(0, r * rh, w, rh * 0.24);

    // Subtle interior office ceiling glow band
    ctx.fillStyle = 'rgba(235, 245, 255, 0.14)';
    ctx.fillRect(0, r * rh + rh * 0.28, w, rh * 0.16);

    for (let c = 0; c < cols; c++) {
      const tintShift = rand();
      ctx.fillStyle =
        tintShift > 0.65
          ? 'rgba(186, 224, 255, 0.16)'
          : tintShift > 0.3
            ? 'rgba(30, 58, 86, 0.14)'
            : 'rgba(255, 250, 238, 0.08)';
      ctx.fillRect(c * cw + 2, r * rh + rh * 0.24, cw - 4, rh * 0.74);

      // Vertical mullion line
      ctx.fillStyle = 'rgba(18, 28, 38, 0.78)';
      ctx.fillRect(c * cw, 0, 2.5, h);
    }
    // Horizontal transom line
    ctx.fillStyle = 'rgba(18, 28, 38, 0.85)';
    ctx.fillRect(0, r * rh, w, 2.2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 3);
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

/** Sidewalk stone paving slab texture (256x256, seamless). */
export function createLondonPavingTexture(repeatX = 4, repeatY = 18): THREE.CanvasTexture {
  const key = `ldn-paving-${repeatX}x${repeatY}`;
  const hit = texCache.get(key);
  if (hit) return hit;

  const s = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = s;
  const ctx = canvas.getContext('2d')!;
  const rand = mulberry32(7715);

  ctx.fillStyle = '#A8A49B';
  ctx.fillRect(0, 0, s, s);

  const cols = 4;
  const rows = 4;
  const cw = s / cols;
  const rh = s / rows;
  for (let r = 0; r < rows; r++) {
    const ox = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const shade = Math.floor((rand() - 0.5) * 18);
      ctx.fillStyle = `rgb(${168 + shade}, ${164 + shade}, ${155 + shade})`;
      ctx.fillRect(c * cw + ox + 1.5, r * rh + 1.5, cw - 3, rh - 3);
    }
  }
  ctx.strokeStyle = 'rgba(65, 62, 58, 0.45)';
  ctx.lineWidth = 2.5;
  for (let r = 0; r <= rows; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * rh);
    ctx.lineTo(s, r * rh);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

/** Victorian London brick storefront texture with shopfront windows (256x256). */
export function createLondonBrickTexture(tint = '#8E4B3B', seed = 7721): THREE.CanvasTexture {
  const key = `ldn-brick-${tint}-${seed}`;
  const hit = texCache.get(key);
  if (hit) return hit;

  const s = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = s;
  const ctx = canvas.getContext('2d')!;
  const rand = mulberry32(seed);

  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, s, s);

  // Subtle brick mortar courses
  ctx.fillStyle = 'rgba(215, 205, 192, 0.25)';
  for (let y = 0; y < s; y += 8) {
    ctx.fillRect(0, y, s, 1);
  }
  for (let i = 0; i < 160; i++) {
    const bx = Math.floor(rand() * 16) * 16;
    const by = Math.floor(rand() * 32) * 8;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(55, 25, 20, 0.16)' : 'rgba(235, 205, 185, 0.12)';
    ctx.fillRect(bx, by, 14, 7);
  }

  // Tall classic sash windows with stone lintels
  const winCols = 3;
  const winRows = 3;
  for (let r = 0; r < winRows; r++) {
    for (let c = 0; c < winCols; c++) {
      const wx = 18 + c * 82;
      const wy = 18 + r * 82;
      const ww = 44;
      const wh = 54;
      // Stone lintel & sill
      ctx.fillStyle = '#D6CEBF';
      ctx.fillRect(wx - 4, wy - 7, ww + 8, 7);
      ctx.fillRect(wx - 3, wy + wh, ww + 6, 5);
      // Dark window frame & glass reflection
      ctx.fillStyle = '#24303B';
      ctx.fillRect(wx, wy, ww, wh);
      ctx.fillStyle = '#4A6884';
      ctx.fillRect(wx + 4, wy + 4, ww - 8, wh - 8);
      // White sash muntin bars
      ctx.fillStyle = '#E5E7EB';
      ctx.fillRect(wx + ww / 2 - 1.5, wy + 3, 3, wh - 6);
      ctx.fillRect(wx + 3, wy + wh / 2 - 1.5, ww - 6, 3);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 1);
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

/** Radial glowing heat-spot decal texture (128x128) for focused sunlight hotspot on asphalt/pavement. */
export function createHeatSpotTexture(): THREE.CanvasTexture {
  const key = 'wt-heat-spot';
  const hit = texCache.get(key);
  if (hit) return hit;

  const s = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = s;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(s / 2, s / 2, 4, s / 2, s / 2, s / 2);
  g.addColorStop(0.0, 'rgba(255, 255, 235, 1.0)');
  g.addColorStop(0.24, 'rgba(254, 215, 72, 0.92)');
  g.addColorStop(0.55, 'rgba(249, 115, 22, 0.56)');
  g.addColorStop(0.82, 'rgba(220, 38, 38, 0.22)');
  g.addColorStop(1.0, 'rgba(220, 38, 38, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}
