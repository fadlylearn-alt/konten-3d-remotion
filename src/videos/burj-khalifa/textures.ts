import * as THREE from 'three';

export const V32_COLORS = {
  ink900: '#0B1017',
  ink800: '#111827',
  white: '#FFFFFF',
  muted: '#C3CBD8',
  amber: '#F59E0B',
  danger: '#EF4444',
  ok: '#22C55E',
  cyan: '#38BDF8',
  concrete: '#D6D3CD',
  sandTop: '#E5B968',
  sandDense: '#AE683D',
  limestone: '#BDB6AA',
  bedrock: '#4D4740',
  skyTop: '#7CC4FA',
  skyMid: '#CBE6FA',
  skyHorizon: '#F6E6C9',
  fog: '#E5DEC9',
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

/** Tekstur penampang pasir gurun berlapis (pasir kuning, pasir padat cokelat, kapur lunak, batu keras bawah). */
export function getDesertSedimentTexture(): THREE.CanvasTexture {
  return cached('desert-sediment', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(320);
      // v=0..1 dari atas ke bawah kanvas 256px
      const bands: [number, number, string][] = [
        [0, 56, V32_COLORS.sandTop],     // Pasir gurun permukaan
        [56, 138, V32_COLORS.sandDense], // Pasir padat cokelat-kemerahan
        [138, 206, V32_COLORS.limestone], // Batu kapur lunak abu-krem
        [206, 256, V32_COLORS.bedrock],   // Dasar batu keras jauh di bawah ujung tiang
      ];
      for (const [y0, y1, color] of bands) {
        ctx.fillStyle = color;
        ctx.fillRect(0, y0, 256, y1 - y0);
        for (let i = 0; i < 420; i++) {
          ctx.fillStyle = rnd() > 0.5 ? 'rgba(0,0,0,0.14)' : 'rgba(255,255,255,0.1)';
          ctx.beginPath();
          ctx.arc(rnd() * 256, y0 + rnd() * (y1 - y0), 0.7 + rnd() * 2.0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.25)';
      ctx.lineWidth = 2;
      for (const y of [56, 138, 206]) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
    })
  );
}

/** Permukaan pasir gurun berombak halus. */
export function getDesertSurfaceTexture(): THREE.CanvasTexture {
  return cached('desert-surface', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(321);
      ctx.fillStyle = V32_COLORS.sandTop;
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 16) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.fillRect(0, y, 256, 5);
        ctx.fillStyle = 'rgba(120, 70, 20, 0.08)';
        ctx.fillRect(0, y + 6, 256, 4);
      }
      for (let i = 0; i < 650; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.1)';
        ctx.fillRect(rnd() * 256, rnd() * 256, 2, 2);
      }
    })
  );
}

/** Fasad kaca biru-perak berangka aluminium untuk menara Burj Khalifa. */
export function getBurjGlassTexture(): THREE.CanvasTexture {
  return cached('burj-glass', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(322);
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(0, 0, 256, 256);

      const cols = 8;
      const rows = 12;
      const cw = 256 / cols;
      const rh = 256 / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const highlight = rnd() > 0.65;
          ctx.fillStyle = highlight ? '#BAE6FD' : rnd() > 0.4 ? '#38BDF8' : '#0284C7';
          ctx.fillRect(c * cw + 3, r * rh + 3, cw - 6, rh - 5);
        }
      }
    })
  );
}

/** Beton struktur terang untuk pelat rakit & tiang bor. */
export function getStructuralConcreteTexture(): THREE.CanvasTexture {
  return cached('struct-concrete', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(323);
      ctx.fillStyle = V32_COLORS.concrete;
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 750; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(0,0,0,0.09)' : 'rgba(255,255,255,0.12)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.6 + rnd() * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(30,41,59,0.15)';
      ctx.lineWidth = 2;
      ctx.strokeRect(4, 4, 248, 248);
    })
  );
}

/** Langit gurun cerah hangat + awan lembut. */
export function getSkyTexture(): THREE.CanvasTexture {
  return cached('desert-sky', () => {
    const t = makeCanvasTexture(256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, V32_COLORS.skyTop);
      g.addColorStop(0.62, V32_COLORS.skyMid);
      g.addColorStop(1, V32_COLORS.skyHorizon);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
    });
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  });
}

export function getCloudTexture(): THREE.CanvasTexture {
  return cached('desert-cloud', () => {
    const t = makeCanvasTexture(256, (ctx) => {
      ctx.clearRect(0, 0, 256, 256);
      const blobs = [
        [128, 132, 90],
        [78, 140, 64],
        [182, 142, 68],
      ];
      for (const [x, y, r] of blobs) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, 'rgba(255,255,255,0.88)');
        g.addColorStop(0.6, 'rgba(255,255,255,0.35)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  });
}
