import * as THREE from 'three';

/** Token warna V2 Episode 49 — Studio terang-modern bersih & kontras material tinggi. */
export const V49_COLORS = {
  skyTop: '#CBE4F9',
  skyMid: '#E9F3FC',
  skyHorizon: '#F9F3EA',
  fog: '#E9F3FC',

  zincBase: '#94A3B8',
  zincLight: '#CBD5E1',
  zincDark: '#64748B',
  cement: '#9CA3AF',
  cementDark: '#6B7280',
  foilSilver: '#E2E8F0',
  butylBlack: '#18181B',
  linerBlue: '#38BDF8',

  wallCream: '#F8FAFC',
  ceilingWhite: '#F1F5F9',
  bucketBlue: '#2563EB',
  bucketRed: '#EF4444',
  waterBlue: '#38BDF8',
  waterDeep: '#0284C7',

  heatOrange: '#F97316',
  heatGold: '#FACC15',
  danger: '#EF4444',
  ok: '#22C55E',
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

/** Latar studio terang gradien bersih V2 (256x256). */
export function getSkyTexture(): THREE.CanvasTexture {
  return cached('v49-sky', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#C5DFF6');
      g.addColorStop(0.55, '#E9F3FC');
      g.addColorStop(1, '#F8F2E8');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      const rnd = mulberry32(4901);
      for (let i = 0; i < 95; i++) {
        ctx.fillStyle = `rgba(255,255,255,${0.05 + rnd() * 0.08})`;
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 2 + rnd() * 8, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(1, 1);
    return tex;
  });
}

/** Lantai studio grid arsitektur halus (256x256). */
export function getStudioFloorTexture(): THREE.CanvasTexture {
  return cached('v49-studio-floor', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      ctx.fillStyle = '#EEF3F8';
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i <= 256; i += 64) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 256);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(256, i);
        ctx.stroke();
      }
    });
    tex.repeat.set(8, 8);
    return tex;
  });
}

/** Tekstur lembaran seng / spandek logam bergelombang dengan kilau logam halus (256x256). */
export function getCorrugatedZincTexture(): THREE.CanvasTexture {
  return cached('v49-zinc-spandek', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4912);
      // Horizontal/vertical rib gradient simulation
      for (let x = 0; x < 256; x++) {
        const wave = Math.sin((x / 256) * Math.PI * 8);
        const shade = Math.round(162 + wave * 34);
        ctx.fillStyle = `rgb(${shade}, ${shade + 8}, ${shade + 18})`;
        ctx.fillRect(x, 0, 1, 256);
      }
      // Subtle brushed metal streaks
      for (let i = 0; i < 180; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(51,65,85,0.09)';
        ctx.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 2, 12 + rnd() * 28);
      }
    });
    tex.repeat.set(2, 2);
    return tex;
  });
}

/** Tekstur adukan semen abu kasar berpori (256x256). */
export function getCementTexture(): THREE.CanvasTexture {
  return cached('v49-cement', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4923);
      ctx.fillStyle = '#9CA3AF';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(229,231,235,0.18)' : 'rgba(55,65,81,0.16)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 4 + rnd() * 14, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 550; i++) {
        ctx.fillStyle = rnd() > 0.45 ? 'rgba(31,41,55,0.28)' : 'rgba(243,244,246,0.26)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.8 + rnd() * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(2, 2);
    return tex;
  });
}

/** Tekstur aluminium foil perak berpola wajik (diamond emboss) berkilau (256x256). */
export function getFoilDiamondTexture(): THREE.CanvasTexture {
  return cached('v49-foil-diamond', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 256, 256);
      g.addColorStop(0, '#CBD5E1');
      g.addColorStop(0.35, '#F8FAFC');
      g.addColorStop(0.68, '#CBD5E1');
      g.addColorStop(1, '#F1F5F9');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);

      const step = 32;
      for (let y = 0; y < 256; y += step) {
        for (let x = 0; x < 256; x += step) {
          const cx = x + step / 2;
          const cy = y + step / 2;
          // Faceted diamond highlight & shadow
          ctx.fillStyle = 'rgba(255,255,255,0.52)';
          ctx.beginPath();
          ctx.moveTo(cx, y + 2);
          ctx.lineTo(x + step - 2, cy);
          ctx.lineTo(cx, cy);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = 'rgba(100,116,139,0.26)';
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(x + step - 2, cy);
          ctx.lineTo(cx, y + step - 2);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = 'rgba(71,85,105,0.34)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(cx, y + 2);
          ctx.lineTo(x + step - 2, cy);
          ctx.lineTo(cx, y + step - 2);
          ctx.lineTo(x + 2, cy);
          ctx.closePath();
          ctx.stroke();
        }
      }
    });
    tex.repeat.set(3, 2);
    return tex;
  });
}

/** Tekstur karet butil hitam pekat kenyal (256x256). */
export function getButylRubberTexture(): THREE.CanvasTexture {
  return cached('v49-butyl-rubber', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4945);
      ctx.fillStyle = '#18181B';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 240; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(63,63,70,0.28)' : 'rgba(9,9,11,0.45)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 1 + rnd() * 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(2, 2);
    return tex;
  });
}

/** Tekstur keramik lantai ruang tamu bersih terang (256x256). */
export function getLivingRoomTileTexture(): THREE.CanvasTexture {
  return cached('v49-living-tile', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4956);
      ctx.fillStyle = '#F3EFE8';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 160; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.42)' : 'rgba(214,211,209,0.25)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 1 + rnd() * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(168,162,158,0.42)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(1, 1, 254, 254);
      ctx.beginPath();
      ctx.moveTo(128, 0);
      ctx.lineTo(128, 256);
      ctx.moveTo(0, 128);
      ctx.lineTo(256, 128);
      ctx.stroke();
    });
    tex.repeat.set(3, 3);
    return tex;
  });
}
