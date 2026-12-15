import * as THREE from 'three';

export const V33_COLORS = {
  ink900: '#0B1017',
  ink800: '#111827',
  white: '#FFFFFF',
  muted: '#C3CBD8',
  amber: '#F59E0B',
  danger: '#EF4444',
  ok: '#22C55E',
  cyan: '#38BDF8',
  seaBody: '#0284C7',
  seaSurface: '#38BDF8',
  concrete: '#C9C5BC',
  mud: '#5E554B',
  sand: '#8F7A5C',
  rock: '#3B4252',
  gravel: '#94A3B8',
  skyTop: '#7DD3FC',
  skyMid: '#CFEAFE',
  skyHorizon: '#EAE6DA',
  fog: '#CBE5F6',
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

/** 3 Lapisan Dasar Laut: lumpur laut cokelat-abu, pasir padat, batuan dasar keras. */
export function getSeabedTexture(): THREE.CanvasTexture {
  return cached('seabed-sediment', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(330);
      const bands: [number, number, string][] = [
        [0, 72, V33_COLORS.mud],
        [72, 168, V33_COLORS.sand],
        [168, 256, V33_COLORS.rock],
      ];
      for (const [y0, y1, color] of bands) {
        ctx.fillStyle = color;
        ctx.fillRect(0, y0, 256, y1 - y0);
        for (let i = 0; i < 420; i++) {
          ctx.fillStyle = rnd() > 0.5 ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.09)';
          ctx.beginPath();
          ctx.arc(rnd() * 256, y0 + rnd() * (y1 - y0), 0.7 + rnd() * 2.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.strokeStyle = 'rgba(0,0,0,0.28)';
      ctx.lineWidth = 2;
      for (const y of [72, 168]) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
    })
  );
}

/** Tekstur beton pracetak segmen terowongan dengan sambungan panel. */
export function getTunnelConcreteTexture(): THREE.CanvasTexture {
  return cached('tunnel-concrete', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(331);
      ctx.fillStyle = V33_COLORS.concrete;
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 720; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(0,0,0,0.09)' : 'rgba(255,255,255,0.12)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.6 + rnd() * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(30,41,59,0.22)';
      ctx.lineWidth = 2;
      for (const x of [64, 128, 192]) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 256);
        ctx.stroke();
      }
      ctx.strokeRect(2, 2, 252, 252);
    })
  );
}

/** Tekstur lapisan kerikil pondasi / batu pelindung berbintik kasar. */
export function getGravelTexture(): THREE.CanvasTexture {
  return cached('gravel-bed', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(332);
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle =
          rnd() > 0.65 ? '#CBD5E1' : rnd() > 0.3 ? '#64748B' : '#475569';
        ctx.beginPath();
        ctx.ellipse(rnd() * 256, rnd() * 256, 3 + rnd() * 5, 2 + rnd() * 4, rnd() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    })
  );
}

/** Tekstur batu pelindung (armor rock) di atas terowongan. */
export function getArmorRockTexture(): THREE.CanvasTexture {
  return cached('armor-rock', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(333);
      ctx.fillStyle = '#64748B';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 240; i++) {
        ctx.fillStyle =
          rnd() > 0.6 ? '#94A3B8' : rnd() > 0.3 ? '#475569' : '#334155';
        ctx.beginPath();
        ctx.ellipse(rnd() * 256, rnd() * 256, 5 + rnd() * 9, 4 + rnd() * 7, rnd() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    })
  );
}

export function getSkyTexture(): THREE.CanvasTexture {
  return cached('sea-sky', () => {
    const t = makeCanvasTexture(256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, V33_COLORS.skyTop);
      g.addColorStop(0.6, V33_COLORS.skyMid);
      g.addColorStop(1, V33_COLORS.skyHorizon);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
    });
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  });
}

export function getCloudTexture(): THREE.CanvasTexture {
  return cached('sea-cloud', () => {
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
