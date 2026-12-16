import * as THREE from 'three';

export const V35_COLORS = {
  ink900: '#0B1017',
  ink800: '#111827',
  white: '#FFFFFF',
  muted: '#C3CBD8',
  amber: '#F59E0B',
  danger: '#EF4444',
  ok: '#22C55E',
  cyan: '#38BDF8',
  concrete: '#D6D3CB',
  asphalt: '#334155',
  river: '#0284C7',
  cliffTop: '#4D7C0F',
  cliffRock: '#785A40',
  cliffDeep: '#4B443E',
  skyTop: '#7CC4FA',
  skyMid: '#CFEAFE',
  skyHorizon: '#EDE8DC',
  fog: '#D6E7F4',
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

/** Tekstur tebing batu-tanah berlapis hijau-cokelat. */
export function getCanyonCliffTexture(): THREE.CanvasTexture {
  return cached('canyon-cliff', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(350);
      const bands: [number, number, string][] = [
        [0, 38, V35_COLORS.cliffTop],
        [38, 148, V35_COLORS.cliffRock],
        [148, 256, V35_COLORS.cliffDeep],
      ];
      for (const [y0, y1, color] of bands) {
        ctx.fillStyle = color;
        ctx.fillRect(0, y0, 256, y1 - y0);
        for (let i = 0; i < 400; i++) {
          ctx.fillStyle = rnd() > 0.5 ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.09)';
          ctx.beginPath();
          ctx.arc(rnd() * 256, y0 + rnd() * (y1 - y0), 0.7 + rnd() * 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      ctx.lineWidth = 2;
      for (const y of [38, 148]) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
    })
  );
}

/** Tekstur beton jembatan box girder dengan sambungan cor segmental. */
export function getBridgeConcreteTexture(): THREE.CanvasTexture {
  return cached('bridge-concrete', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(351);
      ctx.fillStyle = V35_COLORS.concrete;
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 720; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(0,0,0,0.09)' : 'rgba(255,255,255,0.12)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.6 + rnd() * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(30,41,59,0.2)';
      ctx.lineWidth = 2;
      ctx.strokeRect(3, 3, 250, 250);
    })
  );
}

/** Aspal jalan raya bermarka putih di atas jembatan. */
export function getBridgeAsphaltTexture(): THREE.CanvasTexture {
  return cached('bridge-asphalt', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(352);
      ctx.fillStyle = V35_COLORS.asphalt;
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 750; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.16)';
        ctx.fillRect(rnd() * 256, rnd() * 256, 2, 2);
      }
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      for (let x = 16; x < 256; x += 64) ctx.fillRect(x, 124, 34, 8);
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.fillRect(0, 12, 256, 5);
      ctx.fillRect(0, 239, 256, 5);
    })
  );
}

export function getSkyTexture(): THREE.CanvasTexture {
  return cached('bridge-sky', () => {
    const t = makeCanvasTexture(256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, V35_COLORS.skyTop);
      g.addColorStop(0.6, V35_COLORS.skyMid);
      g.addColorStop(1, V35_COLORS.skyHorizon);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
    });
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  });
}

export function getCloudTexture(): THREE.CanvasTexture {
  return cached('bridge-cloud', () => {
    const t = makeCanvasTexture(256, (ctx) => {
      ctx.clearRect(0, 0, 256, 256);
      for (const [x, y, r] of [
        [128, 132, 90],
        [78, 140, 64],
        [182, 142, 68],
      ]) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, 'rgba(255,255,255,0.9)');
        g.addColorStop(0.6, 'rgba(255,255,255,0.38)');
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
