import * as THREE from 'three';

/** Token warna V2 Episode 48 — Studio terang-modern bersih & kontras tinggi. */
export const V48_COLORS = {
  skyTop: '#CFE5F7',
  skyMid: '#E8F2FB',
  skyHorizon: '#F7F1E7',
  fog: '#E8F2FB',

  studioFloor: '#EEF2F6',
  concrete: '#B4BCC8',
  concreteLight: '#CBD5E1',
  concreteDark: '#7D8796',
  plaster: '#F8FAFC',
  plasterWarm: '#F1EFEA',
  woodTread: '#D4A373',
  woodDark: '#A47148',
  graniteTread: '#E2E8F0',

  sneakerUpper: '#2563EB',
  sneakerAccent: '#F8FAFC',
  sneakerSole: '#F1F5F9',

  danger: '#EF4444',
  dangerDeep: '#DC2626',
  cyan: '#06B6D4',
  amber: '#F59E0B',
  gold: '#FACC15',
  ok: '#22C55E',
  okDeep: '#16A34A',
} as const;

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvasTexture(size: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  draw(ctx);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 1;
  t.generateMipmaps = true;
  return t;
}

const cache = new Map<string, THREE.CanvasTexture>();
function cached(key: string, make: () => THREE.CanvasTexture) {
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = make();
  cache.set(key, tex);
  return tex;
}

/** Latar studio/langit gradien terang-modern V2 (256x256). */
export function getSkyTexture(): THREE.CanvasTexture {
  return cached('v48-sky', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#C7E0F4');
      g.addColorStop(0.54, '#E8F2FB');
      g.addColorStop(1, '#F7F1E7');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      const rnd = mulberry32(4801);
      for (let i = 0; i < 110; i++) {
        ctx.fillStyle = `rgba(255,255,255,${0.05 + rnd() * 0.08})`;
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 2 + rnd() * 8, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(1, 1);
    return tex;
  });
}

/** Tekstur beton struktur bersih (256x256). */
export function getConcreteTexture(): THREE.CanvasTexture {
  return cached('v48-concrete', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4811);
      ctx.fillStyle = '#B8C0CC';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 65; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(30,41,59,0.07)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 8 + rnd() * 24, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 340; i++) {
        ctx.fillStyle = rnd() > 0.45 ? 'rgba(51,65,85,0.20)' : 'rgba(248,250,252,0.24)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.7 + rnd() * 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(2, 2);
    return tex;
  });
}

/** Tekstur papan kayu / keramik motif kayu untuk pijakan tangga (256x256). */
export function getWoodTreadTexture(): THREE.CanvasTexture {
  return cached('v48-wood-tread', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4822);
      ctx.fillStyle = '#D6A472';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 6) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(139, 90, 43, 0.14)' : 'rgba(255, 237, 213, 0.10)';
        ctx.fillRect(0, y, 256, 2 + rnd() * 3);
      }
      for (let i = 0; i < 24; i++) {
        ctx.strokeStyle = 'rgba(120, 74, 34, 0.18)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        const sy = rnd() * 256;
        ctx.moveTo(0, sy);
        ctx.bezierCurveTo(85, sy + (rnd() - 0.5) * 14, 170, sy + (rnd() - 0.5) * 14, 256, sy);
        ctx.stroke();
      }
    });
    tex.repeat.set(1, 1);
    return tex;
  });
}

/** Tekstur keramik granit halus terang untuk lantai & pijakan (256x256). */
export function getGraniteTileTexture(): THREE.CanvasTexture {
  return cached('v48-granite', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4833);
      ctx.fillStyle = '#E8EEF5';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 280; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(100,116,139,0.16)' : 'rgba(255,255,255,0.45)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.8 + rnd() * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, 254, 254);
      ctx.beginPath();
      ctx.moveTo(128, 0);
      ctx.lineTo(128, 256);
      ctx.moveTo(0, 128);
      ctx.lineTo(256, 128);
      ctx.stroke();
    });
    tex.repeat.set(3, 3);
    return tex;
  });
}

/** Tekstur dinding plester cat putih bersih (256x256). */
export function getPlasterTexture(): THREE.CanvasTexture {
  return cached('v48-plaster', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4844);
      ctx.fillStyle = '#F7F9FC';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 160; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.4)' : 'rgba(148,163,184,0.11)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 1 + rnd() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(2, 2);
    return tex;
  });
}

/** Tekstur lantai studio terang dengan grid arsitektur halus (256x256). */
export function getStudioFloorTexture(): THREE.CanvasTexture {
  return cached('v48-studio-floor', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      ctx.fillStyle = '#EDF2F7';
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i <= 256; i += 64) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 256);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(256, i);
        ctx.stroke();
      }
    });
    tex.repeat.set(8, 8);
    return tex;
  });
}
