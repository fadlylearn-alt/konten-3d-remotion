import * as THREE from 'three';

export const V36_COLORS = {
  ink900: '#0B1017',
  ink800: '#111827',
  white: '#FFFFFF',
  muted: '#C3CBD8',
  amber: '#F59E0B',
  danger: '#EF4444',
  ok: '#22C55E',
  cyan: '#38BDF8',
  concrete: '#DCD9D0',
  concreteDark: '#B8B3A8',
  graniteTop: '#4D7C0F',
  graniteUpper: '#6B6661',
  graniteMid: '#57534E',
  graniteDeep: '#3D3935',
  riverBed: '#64594E',
  reservoir: '#0284C7',
  spillFoam: '#E0F2FE',
  skyTop: '#7CC4FA',
  skyMid: '#CFEAFE',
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

/** Tekstur tebing batu granit berlapis dengan sedikit lumut puncak. */
export function getGraniteCliffTexture(): THREE.CanvasTexture {
  return cached('v36-granite-cliff', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(360);
      const bands: [number, number, string][] = [
        [0, 32, V36_COLORS.graniteTop],
        [32, 118, V36_COLORS.graniteUpper],
        [118, 194, V36_COLORS.graniteMid],
        [194, 256, V36_COLORS.graniteDeep],
      ];
      for (const [y0, y1, color] of bands) {
        ctx.fillStyle = color;
        ctx.fillRect(0, y0, 256, y1 - y0);
        for (let i = 0; i < 420; i++) {
          ctx.fillStyle = rnd() > 0.48 ? 'rgba(0,0,0,0.18)' : 'rgba(255,255,255,0.08)';
          ctx.beginPath();
          ctx.arc(rnd() * 256, y0 + rnd() * (y1 - y0), 0.7 + rnd() * 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Subtle strata cracks in granite
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      ctx.lineWidth = 2;
      for (const y of [32, 118, 194]) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
    })
  );
}

/** Tekstur beton cor bertingkat khas dinding bendungan lengkung. */
export function getDamConcreteTexture(): THREE.CanvasTexture {
  return cached('v36-dam-concrete', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(361);
      ctx.fillStyle = V36_COLORS.concrete;
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 700; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.12)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.7 + rnd() * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      // Concrete lift joints (horizontal & vertical monolith seams)
      ctx.strokeStyle = 'rgba(51,65,85,0.18)';
      ctx.lineWidth = 2;
      for (let y = 32; y < 256; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
      for (let x = 64; x < 256; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 256);
        ctx.stroke();
      }
    })
  );
}

/** Tekstur dasar sungai berbatu di hilir bendungan. */
export function getRiverbedTexture(): THREE.CanvasTexture {
  return cached('v36-riverbed', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(362);
      ctx.fillStyle = V36_COLORS.riverBed;
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 520; i++) {
        const tone = rnd() > 0.5 ? '#78716C' : '#44403C';
        ctx.fillStyle = tone;
        ctx.beginPath();
        ctx.ellipse(
          rnd() * 256,
          rnd() * 256,
          2 + rnd() * 5,
          1.5 + rnd() * 3.5,
          rnd() * Math.PI,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    })
  );
}

/** Tekstur langit gradien cerah. */
export function getSkyTexture(): THREE.CanvasTexture {
  return cached('v36-sky', () =>
    makeCanvasTexture(256, (ctx) => {
      const grad = ctx.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, V36_COLORS.skyTop);
      grad.addColorStop(0.55, V36_COLORS.skyMid);
      grad.addColorStop(1, '#EDE8DC');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
    })
  );
}

/** Awan lembut transparan. */
export function getCloudTexture(): THREE.CanvasTexture {
  return cached('v36-cloud', () =>
    makeCanvasTexture(256, (ctx) => {
      ctx.clearRect(0, 0, 256, 256);
      const puffs = [
        [75, 140, 44],
        [125, 118, 56],
        [176, 136, 46],
        [128, 154, 48],
      ];
      for (const [cx, cy, r] of puffs) {
        const g = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r);
        g.addColorStop(0, 'rgba(255,255,255,0.92)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    })
  );
}
