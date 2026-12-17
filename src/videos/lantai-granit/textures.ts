import * as THREE from 'three';

/** Token warna civil-3d-diorama + material lantai granit teknik sipil. */
export const V38_COLORS = {
  ink900: '#0B1017',
  ink800: '#111827',
  ink700: '#1F2937',
  white: '#FFFFFF',
  muted: '#C3CBD8',
  amber: '#F59E0B',
  amber2: '#FBBF24',
  danger: '#EF4444',
  ok: '#22C55E',
  orangeTool: '#F97316',
  orangeDark: '#EA580C',
  graniteBase: '#E5E1D8',
  graniteVein: '#A8A29E',
  mortar: '#7B807D',
  concrete: '#A6A29B',
  rebar: '#64748B',
  soil1: '#5C4632',
  soil2: '#7A5C3E',
  soil3: '#A98B63',
  wallLight: '#E8E4DC',
  bgTop: '#CBD5E1',
  bgMid: '#DCE2E8',
  bgBottom: '#1E293B',
  fog: '#D6DDE4',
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

function speckle(
  ctx: CanvasRenderingContext2D,
  size: number,
  rnd: () => number,
  count: number,
  colors: string[],
  minR = 0.6,
  maxR = 2.2,
) {
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = colors[Math.floor(rnd() * colors.length)];
    const r = minR + rnd() * (maxR - minR);
    ctx.beginPath();
    ctx.arc(rnd() * size, rnd() * size, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

const cache = new Map<string, THREE.CanvasTexture>();
function cached(key: string, make: () => THREE.CanvasTexture) {
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = make();
  cache.set(key, tex);
  return tex;
}

/** 1. Tekstur ubin granit krem-abu mengkilap bermotif marmer halus (256x256). */
export function getGraniteTexture(variant = 0): THREE.CanvasTexture {
  return cached(`granite-${variant}`, () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(380 + variant * 17);
      const grad = ctx.createLinearGradient(0, 0, 256, 256);
      grad.addColorStop(0, variant % 2 === 0 ? '#ECE9E2' : '#E5E2DA');
      grad.addColorStop(0.5, '#E2DFD7');
      grad.addColorStop(1, '#DAD7CE');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);

      // Urat marmer halus
      for (let i = 0; i < 11; i++) {
        ctx.strokeStyle =
          i % 3 === 0 ? 'rgba(130, 126, 118, 0.24)' : 'rgba(255, 255, 255, 0.35)';
        ctx.lineWidth = 0.8 + rnd() * 2.2;
        ctx.beginPath();
        const y0 = rnd() * 256;
        ctx.moveTo(0, y0);
        ctx.bezierCurveTo(
          64 + rnd() * 40,
          rnd() * 256,
          140 + rnd() * 40,
          rnd() * 256,
          256,
          rnd() * 256,
        );
        ctx.stroke();
      }

      // Bintik mineral granit halus
      speckle(
        ctx,
        256,
        rnd,
        360,
        ['rgba(120,115,108,0.12)', 'rgba(255,255,255,0.22)', 'rgba(90,95,100,0.08)'],
        0.5,
        1.4,
      );

      // Garis tepi bevel sangat tipis agar potongan & sambungan ubin jelas
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 3;
      ctx.strokeRect(2, 2, 252, 252);
    }),
  );
}

/** 2. Tekstur adukan semen kasar (256x256). */
export function getMortarTexture(): THREE.CanvasTexture {
  return cached('mortar', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(381);
      ctx.fillStyle = V38_COLORS.mortar;
      ctx.fillRect(0, 0, 256, 256);
      speckle(
        ctx,
        256,
        rnd,
        950,
        ['rgba(0,0,0,0.18)', 'rgba(255,255,255,0.12)', 'rgba(65,68,66,0.24)'],
        0.6,
        2.1,
      );
    }),
  );
}

/** 3. Tekstur perekat penuh bergerigi (notched trowel lines, 256x256). */
export function getNotchedMortarTexture(): THREE.CanvasTexture {
  return cached('notched-mortar', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(382);
      ctx.fillStyle = '#6E7370';
      ctx.fillRect(0, 0, 256, 256);

      // Alur bergerigi paralel rapi (16 gigi)
      const step = 16;
      for (let x = 0; x < 256; x += step) {
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        ctx.fillRect(x, 0, 7, 256);
        ctx.fillStyle = 'rgba(0,0,0,0.26)';
        ctx.fillRect(x + 8, 0, 5, 256);
      }
      speckle(ctx, 256, rnd, 500, ['rgba(0,0,0,0.12)', 'rgba(255,255,255,0.10)'], 0.5, 1.4);
    }),
  );
}

/** 4. Tekstur pelat beton struktur bertulang (256x256). */
export function getConcreteSlabTexture(): THREE.CanvasTexture {
  return cached('concrete-slab', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(383);
      ctx.fillStyle = V38_COLORS.concrete;
      ctx.fillRect(0, 0, 256, 256);
      speckle(
        ctx,
        256,
        rnd,
        820,
        ['rgba(0,0,0,0.14)', 'rgba(255,255,255,0.14)', 'rgba(85,82,76,0.18)'],
        0.7,
        2.6,
      );
      // Kerikil agregat beton cor
      for (let i = 0; i < 42; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(130,126,120,0.45)' : 'rgba(210,208,202,0.35)';
        ctx.beginPath();
        ctx.ellipse(rnd() * 256, rnd() * 256, 2 + rnd() * 4.5, 1.5 + rnd() * 3, rnd() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      // Garis pembatas lapisan tipis
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.fillRect(0, 0, 256, 4);
      ctx.fillRect(0, 250, 256, 6);
    }),
  );
}

/** 5. Tekstur lapisan tanah padat berlapis (256x256). */
export function getSoilTexture(): THREE.CanvasTexture {
  return cached('soil-v38', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(384);
      const bands: [number, number, string][] = [
        [0, 86, V38_COLORS.soil1],
        [86, 174, V38_COLORS.soil2],
        [174, 256, V38_COLORS.soil3],
      ];
      for (const [y0, y1, color] of bands) {
        ctx.fillStyle = color;
        ctx.fillRect(0, y0, 256, y1 - y0);
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, y0, 256, y1 - y0);
        ctx.clip();
        speckle(ctx, 256, rnd, 460, ['rgba(0,0,0,0.18)', 'rgba(255,255,255,0.09)', 'rgba(55,38,22,0.2)']);
        for (let i = 0; i < 30; i++) {
          ctx.fillStyle = rnd() > 0.5 ? 'rgba(205,192,172,0.32)' : 'rgba(38,28,18,0.34)';
          ctx.beginPath();
          ctx.ellipse(rnd() * 256, y0 + rnd() * (y1 - y0), 2 + rnd() * 5, 1.5 + rnd() * 3.5, rnd() * 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.strokeStyle = 'rgba(0,0,0,0.24)';
      ctx.lineWidth = 2;
      for (const y of [86, 174]) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
    }),
  );
}

/** 6. Latar studio arsitektur / interior hangat (256x256). */
export function getBackdropTexture(): THREE.CanvasTexture {
  return cached('backdrop-v38', () => {
    const t = makeCanvasTexture(256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#CBD5E1');
      g.addColorStop(0.55, '#DCE2E8');
      g.addColorStop(1, '#C8D1DC');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
    });
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  });
}
