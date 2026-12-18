import * as THREE from 'three';

/** Token warna civil-3d-diorama Episode 41 (Retak Rambut vs Retak Struktur). */
export const V41_COLORS = {
  ink900: '#0B1017',
  ink800: '#111827',
  ink700: '#1F2937',
  white: '#FFFFFF',
  muted: '#C3CBD8',
  amber: '#F59E0B',
  amber2: '#FBBF24',
  danger: '#EF4444',
  ok: '#22C55E',
  paintWhite: '#EDEBE4',
  skimCoat: '#D4D6D9',
  plasterGrey: '#9CA3AF',
  brickRed: '#B4533C',
  brickDark: '#8C3B28',
  mortarGrey: '#A8A29E',
  concrete: '#94A3B8',
  concreteDark: '#64748B',
  soilTop: '#6B4F35',
  soilDeep: '#4B3624',
  puttyWhite: '#F8FAFC',
  tubeBlue: '#1D4ED8',
  tubeSky: '#3B82F6',
  kapiHandle: '#F59E0B',
  water: '#38BDF8',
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

/** 1. Tekstur cat tembok putih pudar ringan dengan efek roller halus (256x256). */
export function getFadedPaintTexture(): THREE.CanvasTexture {
  return cached('v41-faded-paint', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4101);
      ctx.fillStyle = '#EAE7DF';
      ctx.fillRect(0, 0, 256, 256);

      // Noda cuaca tipis agar terasa seperti tembok rumah asli
      for (let i = 0; i < 24; i++) {
        const g = ctx.createRadialGradient(
          rnd() * 256,
          rnd() * 256,
          4,
          rnd() * 256,
          rnd() * 256,
          28 + rnd() * 36,
        );
        g.addColorStop(0, 'rgba(180, 174, 162, 0.14)');
        g.addColorStop(1, 'rgba(180, 174, 162, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 256, 256);
      }
      speckle(
        ctx,
        256,
        rnd,
        420,
        ['rgba(255,255,255,0.28)', 'rgba(148,163,184,0.12)', 'rgba(120,113,108,0.08)'],
        0.5,
        1.8,
      );
    });
    tex.repeat.set(2, 2);
    return tex;
  });
}

/** 2. Tekstur lapisan acian semen halus abu terang (256x256). */
export function getSkimCoatTexture(): THREE.CanvasTexture {
  return cached('v41-skim-coat', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4102);
      ctx.fillStyle = '#CFD4DA';
      ctx.fillRect(0, 0, 256, 256);
      speckle(
        ctx,
        256,
        rnd,
        520,
        ['rgba(100,116,139,0.16)', 'rgba(255,255,255,0.22)', 'rgba(71,85,105,0.12)'],
        0.4,
        1.6,
      );
    });
    tex.repeat.set(2, 2);
    return tex;
  });
}

/** 3. Tekstur plesteran semen abu kasar (256x256). */
export function getRoughPlasterTexture(): THREE.CanvasTexture {
  return cached('v41-rough-plaster', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4103);
      ctx.fillStyle = '#979DA6';
      ctx.fillRect(0, 0, 256, 256);
      speckle(
        ctx,
        256,
        rnd,
        1100,
        ['rgba(51,65,85,0.28)', 'rgba(226,232,240,0.22)', 'rgba(30,41,59,0.24)'],
        0.6,
        2.6,
      );
    });
    tex.repeat.set(2, 2);
    return tex;
  });
}

/** 4. Tekstur susunan bata merah dengan spesi mortar abu-abu (256x256). */
export function getRedBrickTexture(): THREE.CanvasTexture {
  return cached('v41-red-brick', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4104);
      // Dasar spesi mortar semen
      ctx.fillStyle = '#9CA3AF';
      ctx.fillRect(0, 0, 256, 256);
      speckle(ctx, 256, rnd, 450, ['rgba(71,85,105,0.24)', 'rgba(226,232,240,0.2)'], 0.6, 1.8);

      const rows = 8;
      const cols = 4;
      const rowH = 256 / rows;
      const brickW = 256 / cols;
      const mortar = 4;

      for (let r = 0; r < rows; r++) {
        const offset = r % 2 === 1 ? brickW * 0.5 : 0;
        for (let c = -1; c <= cols; c++) {
          const x = c * brickW + offset + mortar / 2;
          const y = r * rowH + mortar / 2;
          const w = brickW - mortar;
          const h = rowH - mortar;

          const tonePick = rnd();
          ctx.fillStyle =
            tonePick < 0.33 ? '#B4533C' : tonePick < 0.66 ? '#A64631' : '#C25E44';
          ctx.fillRect(x, y, w, h);

          // Tekstur pori tanah liat bata bakar
          ctx.save();
          ctx.beginPath();
          ctx.rect(x, y, w, h);
          ctx.clip();
          speckle(
            ctx,
            256,
            rnd,
            60,
            ['rgba(69,26,18,0.22)', 'rgba(251,146,60,0.12)'],
            0.5,
            1.7,
          );
          ctx.restore();
        }
      }
    });
    tex.repeat.set(2.4, 2.2);
    return tex;
  });
}

/** 5. Tekstur beton bertulang kolom praktis & balok sloof (256x256). */
export function getConcreteColumnTexture(): THREE.CanvasTexture {
  return cached('v41-concrete-col', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4105);
      ctx.fillStyle = '#9BA3AE';
      ctx.fillRect(0, 0, 256, 256);
      speckle(
        ctx,
        256,
        rnd,
        850,
        ['rgba(51,65,85,0.25)', 'rgba(241,245,249,0.24)', 'rgba(30,41,59,0.2)'],
        0.5,
        2.3,
      );
      // Garis halus bekas cetakan bekisting kayu
      ctx.strokeStyle = 'rgba(71,85,105,0.18)';
      ctx.lineWidth = 1.5;
      for (let y = 16; y < 256; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
    });
    tex.repeat.set(1.5, 2.5);
    return tex;
  });
}

/** 6. Tekstur potongan lapisan tanah dasar bawah sloof (256x256). */
export function getSoilCutawayTexture(): THREE.CanvasTexture {
  return cached('v41-soil-cutaway', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4106);
      const grad = ctx.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, '#6B4F35');
      grad.addColorStop(0.45, '#59402B');
      grad.addColorStop(1, '#44301F');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
      speckle(
        ctx,
        256,
        rnd,
        900,
        ['rgba(41,27,16,0.38)', 'rgba(146,112,80,0.25)', 'rgba(168,162,158,0.2)'],
        0.7,
        3.2,
      );
    });
    tex.repeat.set(2.5, 1.5);
    return tex;
  });
}

/** 7. Tekstur pasta dempul putih mulus (256x256). */
export function getSmoothPuttyTexture(): THREE.CanvasTexture {
  return cached('v41-smooth-putty', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4107);
      const g = ctx.createLinearGradient(0, 0, 256, 256);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(1, '#F1F5F9');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      speckle(ctx, 256, rnd, 160, ['rgba(203,213,225,0.18)', 'rgba(255,255,255,0.45)'], 0.5, 1.4);
    });
    return tex;
  });
}

/** 8. Tekstur langit/studio backdrop gradien lembut (256x256). */
export function getSkyTexture(): THREE.CanvasTexture {
  return cached('v41-sky-bg', () =>
    makeCanvasTexture(256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, V41_COLORS.skyTop);
      g.addColorStop(0.55, V41_COLORS.skyMid);
      g.addColorStop(1, V41_COLORS.skyHorizon);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
    }),
  );
}
