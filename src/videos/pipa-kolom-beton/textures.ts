import * as THREE from 'three';

/** Token warna V2 Episode 47 — Terang, bersih, kontras tinggi di layar 9:16. */
export const V47_COLORS = {
  skyTop: '#CFE5F7',
  skyMid: '#E6F1FA',
  skyHorizon: '#F5EFE4',
  fog: '#E6F1FA',

  concrete: '#AEB6C2',
  concreteLight: '#C5CCD6',
  concreteDark: '#7C8594',
  concreteCrack: '#8D95A2',

  plaster: '#F8FAFC',
  brick: '#B94A34',
  roofTile: '#9A3412',
  soil: '#6E533B',
  plinth: '#CBD5E1',

  pvcPipe: '#5A768E',
  pvcHighlight: '#7FA1BD',
  pvcRing: '#476075',

  rebar: '#475569',
  stirrup: '#D97706',
  stirrupSafe: '#16A34A',
  stirrupDanger: '#DC2626',

  danger: '#EF4444',
  dangerBright: '#FF3B30',
  warning: '#F59E0B',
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

/** Latar studio/langit terang-modern V2 (256x256). */
export function getSkyTexture(): THREE.CanvasTexture {
  return cached('v47-sky', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#C7E0F4');
      g.addColorStop(0.52, '#E7F1FA');
      g.addColorStop(1, '#F6F0E6');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      const rnd = mulberry32(4701);
      for (let i = 0; i < 120; i++) {
        ctx.fillStyle = `rgba(255,255,255,${0.05 + rnd() * 0.07})`;
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 2 + rnd() * 8, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(1, 1);
    return tex;
  });
}

/** Tekstur beton cor bersih (256x256). */
export function getConcreteTexture(): THREE.CanvasTexture {
  return cached('v47-concrete', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4711);
      ctx.fillStyle = '#B2BAC4';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 65; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(30,41,59,0.07)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 8 + rnd() * 24, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 380; i++) {
        ctx.fillStyle = rnd() > 0.45 ? 'rgba(51,65,85,0.22)' : 'rgba(248,250,252,0.25)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.7 + rnd() * 1.9, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(2, 2);
    return tex;
  });
}

/** Tekstur beton retak (256x256). */
export function getCrackedConcreteTexture(): THREE.CanvasTexture {
  return cached('v47-concrete-crack', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4719);
      ctx.fillStyle = '#9BA3AE';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 240; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(30,41,59,0.18)' : 'rgba(241,245,249,0.16)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.8 + rnd() * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let c = 0; c < 6; c++) {
        ctx.strokeStyle = 'rgba(24, 24, 27, 0.82)';
        ctx.lineWidth = 1.8 + rnd() * 1.6;
        ctx.beginPath();
        let cx = 24 + rnd() * 208;
        let cy = 0;
        ctx.moveTo(cx, cy);
        for (let step = 0; step < 8; step++) {
          cx += (rnd() - 0.5) * 30;
          cy += 32;
          ctx.lineTo(cx, cy);
        }
        ctx.stroke();
      }
    });
    tex.repeat.set(1.5, 2);
    return tex;
  });
}

/** Tekstur bata merah dengan siar adukan semen (256x256). */
export function getBrickTexture(): THREE.CanvasTexture {
  return cached('v47-brick', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4723);
      ctx.fillStyle = '#CBD5E1'; // mortar
      ctx.fillRect(0, 0, 256, 256);
      const rows = 8;
      const cols = 4;
      const rowH = 256 / rows;
      const colW = 256 / cols;
      const gap = 3;
      for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (colW * 0.5);
        for (let c = -1; c <= cols; c++) {
          const shade = Math.floor(rnd() * 24 - 12);
          ctx.fillStyle = `rgb(${188 + shade}, ${76 + Math.floor(shade * 0.5)}, ${52 + Math.floor(shade * 0.4)})`;
          const x = c * colW + offset + gap * 0.5;
          const y = r * rowH + gap * 0.5;
          ctx.fillRect(x, y, colW - gap, rowH - gap);
        }
      }
    });
    tex.repeat.set(2, 2);
    return tex;
  });
}

/** Tekstur pipa PVC abu-biru mengilap (256x256). */
export function getPvcPipeTexture(): THREE.CanvasTexture {
  return cached('v47-pvc', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 256, 0);
      g.addColorStop(0, '#4B647A');
      g.addColorStop(0.3, '#6F8FA9');
      g.addColorStop(0.55, '#89AAC4');
      g.addColorStop(1, '#445B70');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      // Cincin garis label pabrik halus
      ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
      ctx.fillRect(0, 118, 256, 4);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.fillRect(0, 124, 256, 2);
    });
    tex.repeat.set(1, 2);
    return tex;
  });
}

/** Tekstur besi ulir baja (256x256). */
export function getRebarRibTexture(): THREE.CanvasTexture {
  return cached('v47-rebar', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 256, 0);
      g.addColorStop(0, '#475569');
      g.addColorStop(0.5, '#64748B');
      g.addColorStop(1, '#334155');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 16) {
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y + 10);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, y + 5);
        ctx.lineTo(256, y + 15);
        ctx.stroke();
      }
    });
    tex.repeat.set(1, 5);
    return tex;
  });
}

/** Tekstur dinding plester cat putih bersih (256x256). */
export function getPlasterTexture(): THREE.CanvasTexture {
  return cached('v47-plaster', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4741);
      ctx.fillStyle = '#F5F7FA';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 180; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.4)' : 'rgba(148,163,184,0.12)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 1 + rnd() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(2, 2);
    return tex;
  });
}

/** Tekstur genteng atap rumah (256x256). */
export function getRoofTileTexture(): THREE.CanvasTexture {
  return cached('v47-roof', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      ctx.fillStyle = '#A83E1B';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 32) {
        ctx.fillStyle = 'rgba(67, 20, 7, 0.35)';
        ctx.fillRect(0, y, 256, 4);
      }
      for (let x = 0; x < 256; x += 32) {
        ctx.fillStyle = 'rgba(255, 237, 213, 0.14)';
        ctx.fillRect(x, 0, 3, 256);
      }
    });
    tex.repeat.set(3, 2);
    return tex;
  });
}

/** Tekstur dasar tanah & lantai kerja bersih (256x256). */
export function getSoilTexture(): THREE.CanvasTexture {
  return cached('v47-soil', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4751);
      const grad = ctx.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, '#856547');
      grad.addColorStop(0.55, '#684B32');
      grad.addColorStop(1, '#4A3422');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 320; i++) {
        ctx.fillStyle = rnd() > 0.45 ? 'rgba(24,16,9,0.26)' : 'rgba(214,185,148,0.22)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.8 + rnd() * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(3, 1);
    return tex;
  });
}
