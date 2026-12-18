import * as THREE from 'three';

/** Token warna Episode 44 (Aturan Siku 3-4-5 & Penggaris Siku Tukang Aluminium). */
export const V44_COLORS = {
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
  tileLight: '#EFECE6',
  tileWarm: '#E6E0D6',
  grout: '#64748B',
  concrete: '#9CA3AF',
  concreteDark: '#6B7280',
  gravel: '#78716C',
  soilTop: '#6B4F35',
  soilDeep: '#4B3623',
  wallPlaster: '#E2E8F0',
  aluminium: '#D1D5DB',
  aluminiumDark: '#1E293B',
  wood: '#B45309',
  woodDark: '#78350F',
  skyTop: '#CBD5E1',
  skyMid: '#DCE3E8',
  skyHorizon: '#EAE4D8',
  fog: '#DCE3E8',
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

/** Studio gradient backdrop (256x256). */
export function getSkyTexture(): THREE.CanvasTexture {
  return cached('v44-sky', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#C4D0DC');
      g.addColorStop(0.55, '#DCE3E8');
      g.addColorStop(1, '#E6DFD2');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      const rnd = mulberry32(4401);
      for (let i = 0; i < 240; i++) {
        ctx.fillStyle = `rgba(255,255,255,${0.03 + rnd() * 0.04})`;
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 1 + rnd() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(1, 1);
    return tex;
  });
}

/** Tekstur ubin keramik/granit mengkilap bermotif marmer halus (256x256). */
export function getCeramicTileTexture(variant = 0): THREE.CanvasTexture {
  return cached(`v44-tile-${variant}`, () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4410 + variant * 29);
      const grad = ctx.createLinearGradient(0, 0, 256, 256);
      grad.addColorStop(0, variant % 2 === 0 ? '#F3F0EA' : '#EAE6DE');
      grad.addColorStop(0.5, '#E7E3DA');
      grad.addColorStop(1, '#DDD8CE');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);

      // Urat marmer halus
      for (let i = 0; i < 10; i++) {
        ctx.strokeStyle =
          i % 3 === 0 ? 'rgba(130, 125, 118, 0.22)' : 'rgba(255, 255, 255, 0.36)';
        ctx.lineWidth = 0.8 + rnd() * 2.0;
        ctx.beginPath();
        const y0 = rnd() * 256;
        ctx.moveTo(0, y0);
        ctx.bezierCurveTo(64 + rnd() * 40, rnd() * 256, 150 + rnd() * 40, rnd() * 256, 256, rnd() * 256);
        ctx.stroke();
      }

      // Bintik mineral halus
      for (let i = 0; i < 280; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.2)' : 'rgba(110,108,100,0.1)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.5 + rnd() * 1.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Garis tepi bevel tipis
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 3;
      ctx.strokeRect(2, 2, 252, 252);
    }),
  );
}

/** Tekstur screed / beton cor lantai (256x256). */
export function getConcreteTexture(): THREE.CanvasTexture {
  return cached('v44-concrete', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4421);
      ctx.fillStyle = '#9BA1A8';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 65; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(30,41,59,0.07)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 8 + rnd() * 28, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = rnd() > 0.45 ? 'rgba(51,65,85,0.28)' : 'rgba(241,245,249,0.24)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.6 + rnd() * 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(3, 2);
    return tex;
  });
}

/** Tekstur lapisan tanah & kerikil sub-base cutaway (256x256). */
export function getSoilTexture(): THREE.CanvasTexture {
  return cached('v44-soil', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4431);
      const grad = ctx.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, '#785A3C');
      grad.addColorStop(0.55, '#5E442C');
      grad.addColorStop(1, '#43301E');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);

      for (let i = 0; i < 480; i++) {
        ctx.fillStyle = rnd() > 0.4 ? 'rgba(30,20,12,0.26)' : 'rgba(180,145,105,0.22)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.8 + rnd() * 3.0, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(3, 1);
    return tex;
  });
}

/** Tekstur dinding plester ruang rapi (256x256). */
export function getWallPlasterTexture(): THREE.CanvasTexture {
  return cached('v44-wall', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4441);
      ctx.fillStyle = '#DFE5EC';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 320; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.16)' : 'rgba(100,116,139,0.10)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.6 + rnd() * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(3, 1);
    return tex;
  });
}

/** Tekstur bilah aluminium penggaris siku berskala ukur emboss hitam tegas (256x256). */
export function getAluminiumRulerTexture(): THREE.CanvasTexture {
  return cached('v44-alu-ruler', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4451);
      const grad = ctx.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, '#E5E7EB');
      grad.addColorStop(0.45, '#D1D5DB');
      grad.addColorStop(1, '#B8BEC8');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);

      // Brushed metal streaks
      for (let i = 0; i < 120; i++) {
        const y = rnd() * 256;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(75,85,99,0.12)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }

      // Garis tepi skala ukur atas dan bawah
      ctx.fillStyle = '#111827';
      const numTicks = 40;
      for (let i = 0; i <= numTicks; i++) {
        const x = (i / numTicks) * 246 + 5;
        const isMajor = i % 5 === 0;
        const isMid = i % 5 !== 0 && i % 2 === 0;
        const tickH = isMajor ? 52 : isMid ? 34 : 22;
        ctx.fillRect(x - 1, 0, isMajor ? 2.4 : 1.4, tickH);
        ctx.fillRect(x - 1, 256 - tickH, isMajor ? 2.4 : 1.4, tickH);

        if (isMajor && i > 0 && i < numTicks) {
          ctx.font = 'bold 24px Inter, Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(String(i / 5), x, 82);
        }
      }

      // Garis tengah tipis aksen teknik
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 128);
      ctx.lineTo(256, 128);
      ctx.stroke();
    });
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  });
}

/** Tekstur kayu kusen pintu hangat (256x256). */
export function getWoodTexture(): THREE.CanvasTexture {
  return cached('v44-wood', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4461);
      ctx.fillStyle = '#9A5B25';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 36; i++) {
        const y = rnd() * 256;
        ctx.strokeStyle = i % 3 === 0 ? 'rgba(92,45,12,0.45)' : 'rgba(245,158,11,0.20)';
        ctx.lineWidth = 1 + rnd() * 2.4;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(85, y + rnd() * 8, 170, y - rnd() * 8, 256, y + rnd() * 4);
        ctx.stroke();
      }
    });
    tex.repeat.set(1, 2);
    return tex;
  });
}
