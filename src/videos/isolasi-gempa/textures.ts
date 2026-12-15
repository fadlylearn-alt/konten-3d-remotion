import * as THREE from 'three';

export const V34_COLORS = {
  ink900: '#0B1017',
  ink800: '#111827',
  white: '#FFFFFF',
  muted: '#C3CBD8',
  amber: '#F59E0B',
  danger: '#EF4444',
  ok: '#22C55E',
  cyan: '#38BDF8',
  concrete: '#D6D3CD',
  rubber: '#1E293B',
  steel: '#CBD5E1',
  lead: '#64748B',
  soilTop: '#6B533E',
  soilMid: '#8C6239',
  soilDeep: '#4B453E',
  skyTop: '#7CC4FA',
  skyMid: '#CFEAFE',
  skyHorizon: '#EDE8DC',
  fog: '#D8E8F4',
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

/** 3 Lapisan Tanah Seismik Bertekstur Prosedural. */
export function getSeismicSoilTexture(): THREE.CanvasTexture {
  return cached('seismic-soil', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(340);
      const bands: [number, number, string][] = [
        [0, 68, V34_COLORS.soilTop],
        [68, 162, V34_COLORS.soilMid],
        [162, 256, V34_COLORS.soilDeep],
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
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.lineWidth = 2;
      for (const y of [68, 162]) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
    })
  );
}

/** Fasad gedung modern berkerangka beton putih & kaca biru cerah. */
export function getTowerFacadeTexture(): THREE.CanvasTexture {
  return cached('iso-tower-glass', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(341);
      ctx.fillStyle = '#F1F5F9'; // rangka beton putih bersih
      ctx.fillRect(0, 0, 256, 256);

      const cols = 5;
      const rows = 10;
      const cw = 256 / cols;
      const rh = 256 / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const lit = rnd() > 0.6;
          ctx.fillStyle = lit ? '#FEF08A' : rnd() > 0.45 ? '#38BDF8' : '#0284C7';
          ctx.fillRect(c * cw + 4, r * rh + 3, cw - 8, rh - 6);
        }
      }
    })
  );
}

/** Pelat baja perak bergaris tipis. */
export function getSteelPlateTexture(): THREE.CanvasTexture {
  return cached('steel-plate', () =>
    makeCanvasTexture(256, (ctx) => {
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(0, 0, 256, 256);
      for (let x = 0; x < 256; x += 12) {
        ctx.fillStyle = x % 24 === 0 ? 'rgba(255,255,255,0.25)' : 'rgba(15,23,42,0.1)';
        ctx.fillRect(x, 0, 6, 256);
      }
    })
  );
}

/** Karet elastomer gelap dengan tekstur serat padat. */
export function getElastomerTexture(): THREE.CanvasTexture {
  return cached('elastomer-rubber', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(342);
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 650; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.24)';
        ctx.fillRect(rnd() * 256, rnd() * 256, 2, 2);
      }
    })
  );
}

export function getConcreteTexture(): THREE.CanvasTexture {
  return cached('iso-concrete', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(343);
      ctx.fillStyle = V34_COLORS.concrete;
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 700; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(0,0,0,0.09)' : 'rgba(255,255,255,0.12)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.6 + rnd() * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    })
  );
}

export function getSkyTexture(): THREE.CanvasTexture {
  return cached('iso-sky', () => {
    const t = makeCanvasTexture(256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, V34_COLORS.skyTop);
      g.addColorStop(0.6, V34_COLORS.skyMid);
      g.addColorStop(1, V34_COLORS.skyHorizon);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
    });
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  });
}

export function getCloudTexture(): THREE.CanvasTexture {
  return cached('iso-cloud', () => {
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
