import * as THREE from 'three';

/** Token warna civil-3d-diorama (references/design-system.md). */
export const V30_COLORS = {
  ink900: '#0B1017',
  ink800: '#111827',
  ink700: '#1F2937',
  white: '#FFFFFF',
  muted: '#C3CBD8',
  amber: '#F59E0B',
  amber2: '#FBBF24',
  danger: '#EF4444',
  ok: '#22C55E',
  water: '#2E86AB',
  concrete: '#C9C4BA',
  steel: '#EAB308',
  soil1: '#5C4632',
  soil2: '#7A5C3E',
  soil3: '#A98B63',
  asphalt: '#3A3F45',
  skyTop: '#BFD4E6',
  skyMid: '#DCE3E6',
  skyHorizon: '#E8E2D6',
  fog: '#DCE3E6',
} as const;

/* Deterministic PRNG — jangan Math.random() per frame. */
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

/** Tiga band tanah: topsoil, clay, pasir/kerikil (v 0..1 = bawah..atas). */
export function getSoilTexture(): THREE.CanvasTexture {
  return cached('soil', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(30);
      const bands: [number, number, string][] = [
        [0, 256 / 3, V30_COLORS.soil3],
        [256 / 3, (256 * 2) / 3, V30_COLORS.soil2],
        [(256 * 2) / 3, 256, V30_COLORS.soil1],
      ];
      for (const [y0, y1, color] of bands) {
        ctx.fillStyle = color;
        ctx.fillRect(0, y0, 256, y1 - y0);
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, y0, 256, y1 - y0);
        ctx.clip();
        speckle(ctx, 256, rnd, 420, ['rgba(0,0,0,0.16)', 'rgba(255,255,255,0.10)', 'rgba(60,40,20,0.18)']);
        // kerikil elips
        for (let i = 0; i < 26; i++) {
          ctx.fillStyle = rnd() > 0.5 ? 'rgba(210,200,180,0.35)' : 'rgba(40,30,20,0.32)';
          ctx.beginPath();
          ctx.ellipse(rnd() * 256, y0 + rnd() * (y1 - y0), 2 + rnd() * 5, 1.5 + rnd() * 3, rnd() * 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      // garis batas lapisan
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      ctx.lineWidth = 2;
      for (const y of [256 / 3, (256 * 2) / 3]) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
    }),
  );
}

export function getConcreteTexture(): THREE.CanvasTexture {
  return cached('concrete', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(31);
      ctx.fillStyle = V30_COLORS.concrete;
      ctx.fillRect(0, 0, 256, 256);
      speckle(ctx, 256, rnd, 700, ['rgba(0,0,0,0.10)', 'rgba(255,255,255,0.12)', 'rgba(90,90,90,0.12)']);
      ctx.strokeStyle = 'rgba(0,0,0,0.16)';
      ctx.lineWidth = 1;
      for (const y of [64, 128, 192]) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
      for (const x of [85, 170]) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 256);
        ctx.stroke();
      }
      const g = ctx.createLinearGradient(0, 180, 0, 256);
      g.addColorStop(0, 'rgba(60,70,60,0)');
      g.addColorStop(1, 'rgba(60,70,60,0.22)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 180, 256, 76);
    }),
  );
}

/** Aspal + marka putih putus-putus (marka digambar di kanvas, 0 mesh tambahan). */
export function getAsphaltTexture(): THREE.CanvasTexture {
  return cached('asphalt', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(32);
      ctx.fillStyle = V30_COLORS.asphalt;
      ctx.fillRect(0, 0, 256, 256);
      speckle(ctx, 256, rnd, 900, ['rgba(255,255,255,0.07)', 'rgba(0,0,0,0.16)'], 0.5, 1.6);
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      for (let x = 16; x < 256; x += 64) ctx.fillRect(x, 124, 34, 8);
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.fillRect(0, 10, 256, 5);
      ctx.fillRect(0, 241, 256, 5);
    }),
  );
}

/** Fasad gedung dengan jendela teratur. */
export function getFacadeTexture(variant: 'glass' | 'concrete'): THREE.CanvasTexture {
  return cached(`facade-${variant}`, () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(variant === 'glass' ? 33 : 34);
      ctx.fillStyle = variant === 'glass' ? '#7C8FA3' : '#B9B2A6';
      ctx.fillRect(0, 0, 256, 256);
      speckle(ctx, 256, rnd, 260, ['rgba(0,0,0,0.06)', 'rgba(255,255,255,0.06)'], 0.5, 1.5);
      const cols = 4;
      const rows = 4;
      const padX = 14;
      const padY = 14;
      const cellW = (256 - padX * 2) / cols;
      const cellH = (256 - padY * 2) / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const lit = rnd() > 0.55;
          ctx.fillStyle = lit ? '#FFE9B0' : variant === 'glass' ? '#3D566E' : '#55606B';
          ctx.fillRect(padX + c * cellW + 5, padY + r * cellH + 5, cellW - 10, cellH - 10);
          ctx.fillStyle = 'rgba(255,255,255,0.18)';
          ctx.fillRect(padX + c * cellW + 5, padY + r * cellH + 5, cellW - 10, 4);
        }
      }
    }),
  );
}

/** Baja dengan goresan vertikal tipis. */
export function getSteelTexture(): THREE.CanvasTexture {
  return cached('steel', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(35);
      ctx.fillStyle = '#EAB308';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 90; i++) {
        ctx.strokeStyle = rnd() > 0.5 ? 'rgba(0,0,0,0.10)' : 'rgba(255,255,255,0.14)';
        ctx.lineWidth = 1;
        const x = rnd() * 256;
        ctx.beginPath();
        ctx.moveTo(x, rnd() * 256);
        ctx.lineTo(x + (rnd() - 0.5) * 4, rnd() * 256);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      ctx.lineWidth = 2;
      for (const x of [64, 128, 192]) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 256);
        ctx.stroke();
      }
    }),
  );
}

/** Langit gradien 3 stop (dipakai plane besar di belakang). */
export function getSkyTexture(): THREE.CanvasTexture {
  return cached('sky', () => {
    const t = makeCanvasTexture(256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, V30_COLORS.skyTop);
      g.addColorStop(0.55, V30_COLORS.skyMid);
      g.addColorStop(1, V30_COLORS.skyHorizon);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
    });
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  });
}

/** Awan lembut (radial gradient putih → transparan). */
export function getCloudTexture(): THREE.CanvasTexture {
  return cached('cloud', () => {
    const t = makeCanvasTexture(256, (ctx) => {
      ctx.clearRect(0, 0, 256, 256);
      const blobs = [
        [128, 132, 92],
        [78, 140, 66],
        [182, 142, 70],
        [120, 104, 60],
      ];
      for (const [x, y, r] of blobs) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, 'rgba(255,255,255,0.95)');
        g.addColorStop(0.6, 'rgba(255,255,255,0.45)');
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
