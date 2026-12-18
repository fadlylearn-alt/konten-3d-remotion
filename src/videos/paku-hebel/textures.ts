import * as THREE from 'three';

/** Token warna Episode 43 (Paku Copot di Bata Ringan Hebel). */
export const V43_COLORS = {
  ink900: '#0B1017',
  ink800: '#111827',
  ink700: '#1F2937',
  white: '#FFFFFF',
  muted: '#C3CBD8',
  amber: '#F59E0B',
  amber2: '#FBBF24',
  danger: '#EF4444',
  ok: '#22C55E',
  cyan: '#06B6D4',
  cyanBright: '#22D3EE',
  hebelLight: '#D9DCD2',
  hebelMid: '#BFC4B8',
  plaster: '#CFCDC3',
  steel: '#9CA3AF',
  steelDark: '#4B5563',
  nylonGrey: '#CBD5E1',
  nylonOrange: '#F97316',
  wood: '#B45309',
  woodDark: '#78350F',
  foliage: '#16A34A',
  skyTop: '#CBD5E1',
  skyMid: '#DCE3E6',
  skyHorizon: '#E8E2D6',
  fog: '#DCE3E6',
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

/** Studio gradient backdrop. */
export function getSkyTexture(): THREE.CanvasTexture {
  return cached('v43-sky', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#C7D2DC');
      g.addColorStop(0.55, '#DCE3E6');
      g.addColorStop(1, '#EAE5DA');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      const rnd = mulberry32(4301);
      for (let i = 0; i < 260; i++) {
        ctx.fillStyle = `rgba(255,255,255,${0.03 + rnd() * 0.05})`;
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 1 + rnd() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(1, 1);
    return tex;
  });
}

/** Bata ringan AAC / Hebel: terang, berpori halus (256x256). */
export function getHebelTexture(): THREE.CanvasTexture {
  return cached('v43-hebel', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4302);
      ctx.fillStyle = '#DADDD3';
      ctx.fillRect(0, 0, 256, 256);
      // soft tonal clouding
      for (let i = 0; i < 80; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(120,128,112,0.06)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 10 + rnd() * 34, 0, Math.PI * 2);
        ctx.fill();
      }
      // micro pores / gelembung udara
      for (let i = 0; i < 520; i++) {
        const r = 0.7 + rnd() * 2.6;
        ctx.fillStyle = rnd() > 0.35 ? 'rgba(86,94,80,0.5)' : 'rgba(255,255,255,0.5)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, r, 0, Math.PI * 2);
        ctx.fill();
      }
      // faint aggregate flecks
      for (let i = 0; i < 150; i++) {
        ctx.fillStyle = 'rgba(153,160,143,0.28)';
        ctx.fillRect(rnd() * 256, rnd() * 256, 1.5, 1.5);
      }
    });
    tex.repeat.set(2, 1.4);
    return tex;
  });
}

/** Plester semen abu lembut. */
export function getPlasterTexture(): THREE.CanvasTexture {
  return cached('v43-plaster', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4303);
      ctx.fillStyle = '#CCC9BE';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 340; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(100,98,88,0.12)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.6 + rnd() * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(2, 2);
    return tex;
  });
}

/** Kayu rak hangat. */
export function getWoodTexture(): THREE.CanvasTexture {
  return cached('v43-wood', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4304);
      ctx.fillStyle = '#B45309';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 38; i++) {
        const y = rnd() * 256;
        ctx.strokeStyle = i % 3 === 0 ? 'rgba(120,53,15,0.45)' : 'rgba(251,191,36,0.22)';
        ctx.lineWidth = 1 + rnd() * 2.4;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(85, y + rnd() * 8, 170, y - rnd() * 8, 256, y + rnd() * 4);
        ctx.stroke();
      }
    });
    tex.repeat.set(1.6, 1);
    return tex;
  });
}

/** Fiser nilon abu-abu bertekstur halus. */
export function getNylonTexture(): THREE.CanvasTexture {
  return cached('v43-nylon', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4305);
      ctx.fillStyle = '#C8CFD8';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 180; i++) {
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.fillRect(rnd() * 256, rnd() * 256, 1.5, 3);
      }
      for (let i = 0; i < 70; i++) {
        ctx.fillStyle = 'rgba(71,85,105,0.16)';
        ctx.fillRect(rnd() * 256, rnd() * 256, 1, 4);
      }
    });
    tex.repeat.set(1, 1);
    return tex;
  });
}
