import * as THREE from 'three';

/** Token warna V2 Episode 56 — Studio terang-modern bersih, tangga beton-kayu minimalis, aksen merah/hijau/kuning teknis. */
export const V56_COLORS = {
  skyTop: '#C4E0F7',
  skyMid: '#ECF4FC',
  skyHorizon: '#FAF4EA',
  fog: '#ECF4FC',

  floorStudio: '#EEF3F8',
  plinth: '#CBD5E1',
  plinthDark: '#94A3B8',

  concrete: '#B8C0CB',
  concreteLight: '#CFD6E0',
  concreteDark: '#7C8594',
  concreteSide: '#A4AEBC',

  woodOak: '#C99864',
  woodOakLight: '#DDA975',
  woodOakDark: '#9A6D3F',

  wallCream: '#F4EFE6',
  steelDark: '#1E293B',
  steelMid: '#334155',
  glassTint: '#CBE6FA',

  danger: '#DC2626',
  dangerBright: '#EF4444',
  dangerSoft: '#FCA5A5',
  amber: '#F59E0B',
  yellow: '#FACC15',
  ok: '#16A34A',
  okBright: '#22C55E',
  okSoft: '#86EFAC',
  info: '#0284C9',
  slate: '#0F172A',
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
  const safeSize = Math.min(size, 256);
  const c = document.createElement('canvas');
  c.width = c.height = safeSize;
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

/** Latar studio terang gradien bersih (256x256). */
export function getSkyTexture(): THREE.CanvasTexture {
  return cached('v56-sky', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#BFE0FA');
      g.addColorStop(0.55, '#EDF5FC');
      g.addColorStop(1, '#FAF3E8');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      const rnd = mulberry32(5601);
      for (let i = 0; i < 48; i++) {
        ctx.fillStyle = `rgba(255,255,255,${0.05 + rnd() * 0.07})`;
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 5 + rnd() * 14, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(1, 1);
    return tex;
  });
}

/** Lantai studio arsitektur grid halus (256x256). */
export function getStudioFloorTexture(): THREE.CanvasTexture {
  return cached('v56-studio-floor', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      ctx.fillStyle = '#EEF3F8';
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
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

/** Tekstur beton arsitektural minimalis halus (256x256). */
export function getConcreteTexture(): THREE.CanvasTexture {
  return cached('v56-concrete', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5621);
      ctx.fillStyle = '#BCC3CE';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 65; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(51,65,85,0.06)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 8 + rnd() * 24, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 320; i++) {
        ctx.fillStyle = rnd() > 0.45 ? 'rgba(71,85,105,0.16)' : 'rgba(248,250,252,0.22)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.7 + rnd() * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      // Garis tipis bekisting beton ekspos
      ctx.strokeStyle = 'rgba(100,116,139,0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 128);
      ctx.lineTo(256, 128);
      ctx.stroke();
    });
    tex.repeat.set(1.5, 1.5);
    return tex;
  });
}

/** Tekstur kayu ek hangat untuk pijakan tangga modern (256x256). */
export function getOakWoodTexture(): THREE.CanvasTexture {
  return cached('v56-oak', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5644);
      ctx.fillStyle = '#C99864';
      ctx.fillRect(0, 0, 256, 256);
      // Serat kayu memanjang
      for (let y = 0; y < 256; y += 3) {
        const wave = Math.sin(y * 0.08) * 6;
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(154,109,63,0.18)' : 'rgba(235,198,150,0.16)';
        ctx.fillRect(0, y, 256, 2 + rnd() * 2);
        if (y % 18 === 0) {
          ctx.strokeStyle = 'rgba(120,78,38,0.22)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.bezierCurveTo(85, y + wave, 170, y - wave, 256, y);
          ctx.stroke();
        }
      }
      // Sambungan papan halus
      ctx.strokeStyle = 'rgba(110,70,34,0.24)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 86);
      ctx.lineTo(256, 86);
      ctx.moveTo(0, 172);
      ctx.lineTo(256, 172);
      ctx.stroke();
    });
    tex.repeat.set(1, 1);
    return tex;
  });
}

/** Tekstur lantai keramik terang bersih untuk plinth & lantai atas (256x256). */
export function getTileFloorTexture(): THREE.CanvasTexture {
  return cached('v56-tile', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      ctx.fillStyle = '#F5F1E9';
      ctx.fillRect(0, 0, 256, 256);
      const rnd = mulberry32(5610);
      for (let gx = 0; gx < 4; gx++) {
        for (let gy = 0; gy < 4; gy++) {
          const tint = Math.round(240 + (rnd() - 0.5) * 8);
          ctx.fillStyle = `rgb(${tint}, ${tint - 2}, ${tint - 5})`;
          ctx.fillRect(gx * 64 + 2, gy * 64 + 2, 60, 60);
        }
      }
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 2.5;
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
    tex.repeat.set(2.5, 2.5);
    return tex;
  });
}

/** Tekstur dinding plester krem terang (256x256). */
export function getPlasterWallTexture(): THREE.CanvasTexture {
  return cached('v56-plaster', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5677);
      ctx.fillStyle = '#F4EFE7';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 220; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.16)' : 'rgba(148,163,184,0.08)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 2 + rnd() * 6, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(2, 2);
    return tex;
  });
}
