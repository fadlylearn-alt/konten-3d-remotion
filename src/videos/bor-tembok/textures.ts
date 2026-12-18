import * as THREE from 'three';

/** Token warna civil-3d-diorama Episode 42 (Bahaya Bor Tembok Asal-Asalan). */
export const V42_COLORS = {
  ink900: '#0B1017',
  ink800: '#111827',
  ink700: '#1F2937',
  white: '#FFFFFF',
  muted: '#C3CBD8',
  amber: '#F59E0B',
  amber2: '#FBBF24',
  danger: '#EF4444',
  ok: '#22C55E',
  cyan: '#06B6D4',
  cyanBright: '#22D3EE',
  paintModern: '#F1EFEA',
  plasterGrey: '#94A3B8',
  brickRed: '#B4533C',
  concrete: '#9AA5B4',
  rebarSteel: '#64748B',
  pipeBlue: '#0284C7',
  conduitOrange: '#EA580C',
  cableYellow: '#FACC15',
  tileLight: '#E2E8F0',
  floorTile: '#CBD5E1',
  soilTop: '#6B4F35',
  soilDeep: '#4B3624',
  scannerBlack: '#1E293B',
  scannerYellow: '#F59E0B',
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
  minR = 0.5,
  maxR = 1.9,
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

/** 1. Tekstur cat dinding interior modern halus (256x256). */
export function getModernPaintTexture(): THREE.CanvasTexture {
  return cached('v42-modern-paint', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4201);
      ctx.fillStyle = '#F2F0EB';
      ctx.fillRect(0, 0, 256, 256);
      speckle(
        ctx,
        256,
        rnd,
        360,
        ['rgba(255,255,255,0.3)', 'rgba(148,163,184,0.09)', 'rgba(203,213,225,0.14)'],
        0.5,
        1.7,
      );
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 16; i++) {
        const y = i * 16;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
    });
    tex.repeat.set(2, 2);
    return tex;
  });
}

/** 2. Tekstur plesteran semen abu kasar (256x256). */
export function getPlasterTexture(): THREE.CanvasTexture {
  return cached('v42-plaster', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4202);
      ctx.fillStyle = '#9BA3AE';
      ctx.fillRect(0, 0, 256, 256);
      speckle(
        ctx,
        256,
        rnd,
        950,
        ['rgba(51,65,85,0.24)', 'rgba(226,232,240,0.22)', 'rgba(30,41,59,0.2)'],
        0.5,
        2.3,
      );
    });
    tex.repeat.set(2, 2);
    return tex;
  });
}

/** 3. Tekstur pasangan bata merah & adukan spesi di dalam dinding (256x256). */
export function getRedBrickTexture(): THREE.CanvasTexture {
  return cached('v42-red-brick', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4203);
      ctx.fillStyle = '#A8A29E';
      ctx.fillRect(0, 0, 256, 256);

      const rows = 8;
      const cols = 4;
      const rowH = 256 / rows;
      const colW = 256 / cols;
      const mortar = 4;

      for (let r = 0; r < rows; r++) {
        const offset = r % 2 === 1 ? colW * 0.5 : 0;
        for (let c = -1; c <= cols; c++) {
          const x = c * colW + offset + mortar * 0.5;
          const y = r * rowH + mortar * 0.5;
          const w = colW - mortar;
          const h = rowH - mortar;
          const shade = Math.floor((rnd() - 0.5) * 24);
          ctx.fillStyle = `rgb(${176 + shade}, ${78 + Math.floor(shade * 0.5)}, ${56 + Math.floor(shade * 0.4)})`;
          ctx.fillRect(x, y, w, h);
        }
      }
      speckle(ctx, 256, rnd, 560, ['rgba(0,0,0,0.14)', 'rgba(255,220,180,0.1)'], 0.5, 1.6);
    });
    tex.repeat.set(2.5, 2.2);
    return tex;
  });
}

/** 4. Tekstur keramik dinding area dapur/kamar mandi (256x256). */
export function getBathroomTileTexture(): THREE.CanvasTexture {
  return cached('v42-bathroom-tile', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4204);
      ctx.fillStyle = '#DCE8F2';
      ctx.fillRect(0, 0, 256, 256);
      const cells = 4;
      const s = 256 / cells;
      for (let r = 0; r < cells; r++) {
        for (let c = 0; c < cells; c++) {
          ctx.fillStyle = rnd() > 0.5 ? '#E2EEF7' : '#D5E5F2';
          ctx.fillRect(c * s + 3, r * s + 3, s - 6, s - 6);
        }
      }
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 3;
      for (let i = 0; i <= cells; i++) {
        ctx.beginPath();
        ctx.moveTo(i * s, 0);
        ctx.lineTo(i * s, 256);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * s);
        ctx.lineTo(256, i * s);
        ctx.stroke();
      }
    });
    tex.repeat.set(1.5, 2.0);
    return tex;
  });
}

/** 5. Tekstur lantai keramik & pondasi tanah cutaway bawah (256x256). */
export function getFloorTileTexture(): THREE.CanvasTexture {
  return cached('v42-floor-tile', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4205);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(0, 0, 256, 256);
      const cells = 4;
      const s = 256 / cells;
      for (let r = 0; r < cells; r++) {
        for (let c = 0; c < cells; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? '#D8DEE6' : '#CBD5E1';
          ctx.fillRect(c * s + 2, r * s + 2, s - 4, s - 4);
        }
      }
      speckle(ctx, 256, rnd, 220, ['rgba(255,255,255,0.2)', 'rgba(100,116,139,0.12)'], 0.4, 1.3);
    });
    tex.repeat.set(4, 2);
    return tex;
  });
}

export function getConcreteTexture(): THREE.CanvasTexture {
  return cached('v42-concrete', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4206);
      ctx.fillStyle = '#9AA5B4';
      ctx.fillRect(0, 0, 256, 256);
      speckle(ctx, 256, rnd, 720, ['rgba(0,0,0,0.14)', 'rgba(255,255,255,0.16)', 'rgba(51,65,85,0.18)'], 0.5, 2.2);
    });
    tex.repeat.set(2, 2);
    return tex;
  });
}

export function getSoilCutawayTexture(): THREE.CanvasTexture {
  return cached('v42-soil', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4207);
      const bands: [number, number, string][] = [
        [0, 96, '#7C5E40'],
        [96, 176, '#5D442C'],
        [176, 256, '#463220'],
      ];
      for (const [y0, y1, col] of bands) {
        ctx.fillStyle = col;
        ctx.fillRect(0, y0, 256, y1 - y0);
        speckle(ctx, 256, rnd, 320, ['rgba(0,0,0,0.16)', 'rgba(255,255,255,0.08)'], 0.6, 2.2);
      }
      for (let i = 0; i < 32; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(180,170,155,0.34)' : 'rgba(30,22,14,0.32)';
        ctx.beginPath();
        ctx.ellipse(rnd() * 256, 40 + rnd() * 210, 3 + rnd() * 6, 2 + rnd() * 4, rnd() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(3, 1.5);
    return tex;
  });
}

/** 6. Tekstur logam ulir besi tulangan & mata bor (256x256). */
export function getRebarMetalTexture(): THREE.CanvasTexture {
  return cached('v42-rebar-metal', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4208);
      ctx.fillStyle = '#64748B';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 16) {
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.fillRect(0, y, 256, 4);
        ctx.fillStyle = 'rgba(15,23,42,0.35)';
        ctx.fillRect(0, y + 8, 256, 4);
      }
      speckle(ctx, 256, rnd, 250, ['rgba(255,255,255,0.14)', 'rgba(15,23,42,0.2)'], 0.5, 1.5);
    });
    tex.repeat.set(1, 4);
    return tex;
  });
}

/** 7. Tekstur bodi plastik ABS hitam-kuning Wall Scanner 5-in-1 (256x256). */
export function getAbsPlasticTexture(variant: 'black' | 'yellow'): THREE.CanvasTexture {
  return cached(`v42-abs-${variant}`, () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(variant === 'black' ? 4209 : 4210);
      ctx.fillStyle = variant === 'black' ? '#1E293B' : '#F59E0B';
      ctx.fillRect(0, 0, 256, 256);
      speckle(
        ctx,
        256,
        rnd,
        650,
        variant === 'black'
          ? ['rgba(255,255,255,0.06)', 'rgba(0,0,0,0.22)']
          : ['rgba(255,255,255,0.14)', 'rgba(120,53,15,0.12)'],
        0.4,
        1.2,
      );
    });
    return tex;
  });
}

/** 8. Tekstur layar LCD Wall Scanner 5-in-1 untuk mode merah, hijau, & showcase (256x256). */
export function getScannerLcdTexture(mode: 'danger' | 'safe' | 'showcase'): THREE.CanvasTexture {
  return cached(`v42-lcd-${mode}`, () => {
    const t = makeCanvasTexture(256, (ctx) => {
      const bg =
        mode === 'danger' ? '#450A0A' : mode === 'safe' ? '#052E16' : '#082F49';
      const fg =
        mode === 'danger' ? '#FCA5A5' : mode === 'safe' ? '#86EFAC' : '#67E8F9';
      const accent =
        mode === 'danger' ? '#EF4444' : mode === 'safe' ? '#22C55E' : '#22D3EE';

      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 256, 256);

      // Bingkai dalam LCD
      ctx.strokeStyle = accent;
      ctx.lineWidth = 6;
      ctx.strokeRect(10, 10, 236, 236);

      // Bar indikator mode di atas
      ctx.fillStyle = accent;
      ctx.fillRect(22, 24, 212, 28);
      ctx.fillStyle = '#0B1017';
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        mode === 'danger' ? 'AC / METAL ALERT!' : mode === 'safe' ? 'SAFE ZONE OK' : '5-IN-1 SCANNER',
        128,
        45,
      );

      // Lengkungan gelombang sinyal
      ctx.strokeStyle = fg;
      ctx.lineWidth = 5;
      for (const r of [24, 42, 60]) {
        ctx.beginPath();
        ctx.arc(128, 128, r, -Math.PI * 0.78, -Math.PI * 0.22);
        ctx.stroke();
      }

      // Panah pusat & ikon target di tengah
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(128, 122);
      ctx.lineTo(106, 152);
      ctx.lineTo(150, 152);
      ctx.closePath();
      ctx.fill();

      // Bar kekuatan sinyal di bawah
      const bars = mode === 'safe' ? 2 : 5;
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i < bars ? accent : 'rgba(255,255,255,0.16)';
        ctx.fillRect(36 + i * 32, 182, 24, 34);
      }

      // Angka kedalaman
      ctx.fillStyle = fg;
      ctx.font = 'bold 19px monospace';
      ctx.fillText(mode === 'danger' ? 'DEPTH: 35mm' : mode === 'safe' ? 'CLEAR: OK' : 'AC 51mm | FE 60mm', 128, 236);
    });
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  });
}

/** 9. Langit gradien lembut (dipakai plane latar belakang). */
export function getSkyTexture(): THREE.CanvasTexture {
  return cached('v42-sky', () => {
    const t = makeCanvasTexture(256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, V42_COLORS.skyTop);
      g.addColorStop(0.55, V42_COLORS.skyMid);
      g.addColorStop(1, V42_COLORS.skyHorizon);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
    });
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  });
}
