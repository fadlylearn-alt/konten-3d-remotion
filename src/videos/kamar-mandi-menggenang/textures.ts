import * as THREE from 'three';

/** Token warna civil-3d-diorama Episode 40 (Kamar Mandi Cutaway & Waterpass). */
export const V40_COLORS = {
  ink900: '#0B1017',
  ink800: '#111827',
  ink700: '#1F2937',
  white: '#FFFFFF',
  muted: '#C3CBD8',
  amber: '#F59E0B',
  amber2: '#FBBF24',
  danger: '#EF4444',
  ok: '#22C55E',
  water: '#38BDF8',
  waterDeep: '#0284C7',
  concrete: '#B8B4AC',
  concreteDark: '#8E8A82',
  screed: '#8B877E',
  tileLight: '#E5E7EB',
  tileWall: '#F1F5F9',
  groutClean: '#94A3B8',
  moss: '#166534',
  pvcPipe: '#CBD5E1',
  pvcFitting: '#94A3B8',
  stainless: '#E2E8F0',
  aluSilver: '#D1D5DB',
  vialNeon: '#84CC16',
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

function speckle(
  ctx: CanvasRenderingContext2D,
  size: number,
  rnd: () => number,
  count: number,
  colors: string[],
  minR = 0.6,
  maxR = 2.0,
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

/** 1. Tekstur ubin keramik lantai kamar mandi dengan nat rapi (256x256). */
export function getBathroomFloorTileTexture(): THREE.CanvasTexture {
  return cached('bath-floor-tile', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(401);
      // Dasar nat abu-abu netral
      ctx.fillStyle = '#64748B';
      ctx.fillRect(0, 0, 256, 256);

      const cells = 2;
      const cell = 256 / cells;
      const grout = 5;

      for (let r = 0; r < cells; r++) {
        for (let c = 0; c < cells; c++) {
          const x = c * cell + grout / 2;
          const y = r * cell + grout / 2;
          const w = cell - grout;
          const h = cell - grout;

          // Variasi ubin keramik slate-abu cerah modern anti-slip
          const shade = (r + c) % 2 === 0 ? '#DDE4EB' : '#D5DEE7';
          ctx.fillStyle = shade;
          ctx.fillRect(x, y, w, h);

          // Tekstur mineral halus matte anti-slip
          ctx.save();
          ctx.beginPath();
          ctx.rect(x, y, w, h);
          ctx.clip();
          speckle(ctx, 256, rnd, 220, ['rgba(100,116,139,0.09)', 'rgba(255,255,255,0.22)'], 0.5, 1.5);
          ctx.restore();

          // Bevel tepi ubin
          ctx.strokeStyle = 'rgba(255,255,255,0.55)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
        }
      }
    });
    tex.repeat.set(3, 2);
    return tex;
  });
}

/** 2. Tekstur ubin keramik berlumut hijau gelap di garis nat (256x256). */
export function getMossyGroutTileTexture(): THREE.CanvasTexture {
  return cached('bath-moss-tile', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(402);
      // Nat terisi lumut hijau gelap lembap
      ctx.fillStyle = '#14532D';
      ctx.fillRect(0, 0, 256, 256);

      const cells = 2;
      const cell = 256 / cells;
      const grout = 7;

      for (let r = 0; r < cells; r++) {
        for (let c = 0; c < cells; c++) {
          const x = c * cell + grout / 2;
          const y = r * cell + grout / 2;
          const w = cell - grout;
          const h = cell - grout;

          ctx.fillStyle = (r + c) % 2 === 0 ? '#CBD5D1' : '#C3CFC9';
          ctx.fillRect(x, y, w, h);

          // Bercak lumut merambat dari garis nat ke tepi ubin
          ctx.save();
          ctx.beginPath();
          ctx.rect(x, y, w, h);
          ctx.clip();
          for (let i = 0; i < 45; i++) {
            const edgePick = rnd();
            const px = edgePick < 0.5 ? x + rnd() * 18 : x + w - rnd() * 18;
            const py = y + rnd() * h;
            ctx.fillStyle = rnd() > 0.4 ? 'rgba(22, 101, 52, 0.48)' : 'rgba(20, 83, 45, 0.62)';
            ctx.beginPath();
            ctx.arc(px, py, 2 + rnd() * 6, 0, Math.PI * 2);
            ctx.fill();
          }
          for (let i = 0; i < 45; i++) {
            const edgePick = rnd();
            const px = x + rnd() * w;
            const py = edgePick < 0.5 ? y + rnd() * 18 : y + h - rnd() * 18;
            ctx.fillStyle = rnd() > 0.4 ? 'rgba(22, 101, 52, 0.46)' : 'rgba(34, 197, 94, 0.28)';
            ctx.beginPath();
            ctx.arc(px, py, 2 + rnd() * 5, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }
    });
    tex.repeat.set(3, 2);
    return tex;
  });
}

/** 3. Tekstur keramik dinding kamar mandi (subway / persegi panjang bersih). */
export function getBathroomWallTileTexture(): THREE.CanvasTexture {
  return cached('bath-wall-tile', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(403);
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(0, 0, 256, 256);

      const cols = 2;
      const rows = 4;
      const cw = 256 / cols;
      const ch = 256 / rows;
      const g = 3;

      for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const x = c * cw + offset + g / 2;
          const y = r * ch + g / 2;
          ctx.fillStyle = rnd() > 0.5 ? '#F8FAFC' : '#F1F5F9';
          ctx.fillRect(x, y, cw - g, ch - g);
          ctx.fillStyle = 'rgba(255,255,255,0.6)';
          ctx.fillRect(x, y, cw - g, 3);
        }
      }
    });
    tex.repeat.set(3, 1.5);
    return tex;
  });
}

/** 4. Tekstur lapisan adukan semen screed pembentuk kemiringan (256x256). */
export function getScreedTexture(): THREE.CanvasTexture {
  return cached('bath-screed', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(404);
      ctx.fillStyle = V40_COLORS.screed;
      ctx.fillRect(0, 0, 256, 256);
      speckle(
        ctx,
        256,
        rnd,
        1100,
        ['rgba(0,0,0,0.18)', 'rgba(255,255,255,0.14)', 'rgba(70,65,55,0.22)'],
        0.5,
        1.8,
      );
      // Garis acian horizontal tipis
      ctx.strokeStyle = 'rgba(0,0,0,0.08)';
      ctx.lineWidth = 1;
      for (let y = 16; y < 256; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
    }),
  );
}

/** 5. Tekstur pelat beton bertulang dengan agregat kerikil (256x256). */
export function getConcreteSlabTexture(): THREE.CanvasTexture {
  return cached('bath-concrete', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(405);
      ctx.fillStyle = V40_COLORS.concrete;
      ctx.fillRect(0, 0, 256, 256);
      speckle(ctx, 256, rnd, 950, ['rgba(0,0,0,0.13)', 'rgba(255,255,255,0.12)', 'rgba(82,82,91,0.16)'], 0.6, 2.2);
      // Agregat batu pecah
      for (let i = 0; i < 48; i++) {
        ctx.fillStyle = rnd() > 0.45 ? 'rgba(120,113,108,0.42)' : 'rgba(68,64,60,0.38)';
        ctx.beginPath();
        ctx.ellipse(rnd() * 256, rnd() * 256, 2 + rnd() * 5, 1.5 + rnd() * 3.5, rnd() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(0,0,0,0.16)';
      ctx.lineWidth = 1.5;
      for (const y of [85, 170]) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
    }),
  );
}

/** 6. Tekstur dinding plester ruang sebelah (untuk melihat bercak rembesan). */
export function getAdjacentWallPlasterTexture(): THREE.CanvasTexture {
  return cached('adjacent-plaster', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(406);
      ctx.fillStyle = '#EAE6DF';
      ctx.fillRect(0, 0, 256, 256);
      speckle(ctx, 256, rnd, 450, ['rgba(0,0,0,0.05)', 'rgba(255,255,255,0.08)'], 0.6, 1.8);
    }),
  );
}

/** 7. Tekstur logam aluminium brushed untuk bodi Waterpass (256x256). */
export function getBrushedAluminumTexture(): THREE.CanvasTexture {
  return cached('brushed-alu', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(407);
      const grad = ctx.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, '#E2E8F0');
      grad.addColorStop(0.5, '#CBD5E1');
      grad.addColorStop(1, '#94A3B8');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);

      // Goresan brushed memanjang horizontal
      for (let i = 0; i < 180; i++) {
        ctx.strokeStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(30,41,59,0.09)';
        ctx.lineWidth = 1;
        const y = rnd() * 256;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y + (rnd() - 0.5) * 2);
        ctx.stroke();
      }
      // Garis skala penggaris di tepi atas
      ctx.fillStyle = 'rgba(15,23,42,0.7)';
      for (let x = 8; x < 256; x += 12) {
        const h = x % 48 === 8 ? 14 : 8;
        ctx.fillRect(x, 0, 1.5, h);
      }
    }),
  );
}

/** 8. Tekstur langit/latar studio lembut. */
export function getSkyTexture(): THREE.CanvasTexture {
  return cached('bath-sky', () => {
    const t = makeCanvasTexture(256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, V40_COLORS.skyTop);
      g.addColorStop(0.55, V40_COLORS.skyMid);
      g.addColorStop(1, V40_COLORS.skyHorizon);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
    });
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  });
}
