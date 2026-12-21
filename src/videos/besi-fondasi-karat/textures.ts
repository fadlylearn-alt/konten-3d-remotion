import * as THREE from 'three';

/** Token warna V2 Episode 51 — Studio terang-modern bersih + kontras tanah becek, besi ulir, karat oranye & beton. */
export const V51_COLORS = {
  skyTop: '#C5E1F8',
  skyMid: '#ECF4FC',
  skyHorizon: '#FAF4EA',
  fog: '#ECF4FC',

  soilDark: '#4E3422',
  soilWet: '#3E2717',
  soilMid: '#6E4A30',
  soilStrata: '#8C6239',
  mudGloss: '#2E1C10',

  rebarSteel: '#52606D',
  rebarLight: '#94A3B8',
  rustBase: '#C2410C',
  rustBright: '#EA580C',
  rustDeep: '#7C2D12',
  rustFlake: '#9A3412',

  concreteBody: '#9AA5B1',
  concreteDark: '#64748B',
  concreteXray: '#CBD5E1',
  leanConcrete: '#B8BFC7',
  deckingBlock: '#D6D3CE',
  deckingDark: '#9CA3AF',

  waterBright: '#0EA5E9',
  waterGlow: '#38BDF8',
  waterClear: '#BAE6FD',

  danger: '#EF4444',
  dangerDark: '#B91C1C',
  amber: '#F59E0B',
  yellow: '#FACC15',
  ok: '#22C55E',
  okDark: '#15803D',
  slate: '#0F172A',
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
  return cached('v51-sky', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#BFE0FA');
      g.addColorStop(0.55, '#ECF4FC');
      g.addColorStop(1, '#F9F3E9');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      const rnd = mulberry32(5101);
      for (let i = 0; i < 80; i++) {
        ctx.fillStyle = `rgba(255,255,255,${0.06 + rnd() * 0.08})`;
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 3 + rnd() * 9, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(1, 1);
    return tex;
  });
}

/** Lantai studio terang dengan grid arsitektur halus (256x256). */
export function getStudioFloorTexture(): THREE.CanvasTexture {
  return cached('v51-studio-floor', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      ctx.fillStyle = '#F0F4F8';
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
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

/** Tekstur tanah galian lembap / lumpur basah (256x256). */
export function getWetSoilTexture(): THREE.CanvasTexture {
  return cached('v51-wet-soil', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5111);
      ctx.fillStyle = '#4E3422';
      ctx.fillRect(0, 0, 256, 256);

      // Genangan gelap basah
      for (let i = 0; i < 60; i++) {
        ctx.fillStyle = rnd() > 0.45 ? 'rgba(42, 24, 12, 0.36)' : 'rgba(120, 82, 52, 0.25)';
        ctx.beginPath();
        ctx.ellipse(rnd() * 256, rnd() * 256, 10 + rnd() * 26, 6 + rnd() * 14, rnd() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
      // Kerikil halus & gumpalan tanah
      for (let i = 0; i < 360; i++) {
        const pick = rnd();
        ctx.fillStyle =
          pick < 0.35
            ? 'rgba(30, 18, 10, 0.45)'
            : pick < 0.72
            ? 'rgba(138, 98, 66, 0.35)'
            : 'rgba(186, 230, 253, 0.14)'; // kilau lembap
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 1 + rnd() * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(2, 2);
    return tex;
  });
}

/** Tekstur lapisan strata tanah cutaway dinding galian (256x256). */
export function getSoilStrataTexture(): THREE.CanvasTexture {
  return cached('v51-soil-strata', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5121);
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#8B6240');
      g.addColorStop(0.28, '#6B472B');
      g.addColorStop(0.65, '#4A311F');
      g.addColorStop(1, '#332013');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);

      // Pita strata tanah horizontal bergelombang
      for (let y = 18; y < 256; y += 22) {
        ctx.strokeStyle = rnd() > 0.5 ? 'rgba(35,20,10,0.34)' : 'rgba(176,132,88,0.22)';
        ctx.lineWidth = 3 + rnd() * 5;
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= 256; x += 32) {
          ctx.lineTo(x, y + Math.sin(x * 0.05 + y) * 4);
        }
        ctx.stroke();
      }
      // Butiran tanah & batu kecil
      for (let i = 0; i < 240; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(148,116,86,0.35)' : 'rgba(28,16,8,0.42)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 1.2 + rnd() * 3.8, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(2, 1);
    return tex;
  });
}

/** Tekstur besi ulir baja (deformed rebar) metalik (256x256). */
export function getRebarTexture(): THREE.CanvasTexture {
  return cached('v51-rebar', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 16) {
        ctx.fillStyle = '#64748B';
        ctx.fillRect(0, y, 256, 5);
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(0, y + 5, 256, 3);
      }
      // Rusuk miring besi ulir
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.28)';
      ctx.lineWidth = 3;
      for (let y = -16; y < 272; y += 16) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y + 20);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(203,213,225,0.28)';
      ctx.fillRect(36, 0, 18, 256);
    });
    tex.repeat.set(1, 3.5);
    return tex;
  });
}

/** Tekstur karat oranye-cokelat kasar bersisik (256x256). */
export function getRustTexture(): THREE.CanvasTexture {
  return cached('v51-rust', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5133);
      ctx.fillStyle = '#9A3412';
      ctx.fillRect(0, 0, 256, 256);

      const palette = ['#EA580C', '#C2410C', '#7C2D12', '#D97706', '#431407', '#F97316'];
      for (let i = 0; i < 220; i++) {
        ctx.fillStyle = palette[Math.floor(rnd() * palette.length)];
        ctx.globalAlpha = 0.42 + rnd() * 0.48;
        ctx.beginPath();
        ctx.ellipse(
          rnd() * 256,
          rnd() * 256,
          4 + rnd() * 14,
          3 + rnd() * 11,
          rnd() * Math.PI,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      // Pitting karat kasar
      for (let i = 0; i < 360; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(67, 20, 7, 0.7)' : 'rgba(251, 146, 60, 0.45)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 1 + rnd() * 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(1.5, 2.5);
    return tex;
  });
}

/** Tekstur lantai kerja semen rata (lean concrete 5 cm) (256x256). */
export function getLeanConcreteTexture(): THREE.CanvasTexture {
  return cached('v51-lean-concrete', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5144);
      ctx.fillStyle = '#C4C9CF';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 120; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(241,245,249,0.22)' : 'rgba(100,116,139,0.16)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 6 + rnd() * 18, 0, Math.PI * 2);
        ctx.fill();
      }
      // Butiran pasir semen halus
      for (let i = 0; i < 480; i++) {
        ctx.fillStyle = rnd() > 0.45 ? 'rgba(248,250,252,0.28)' : 'rgba(71,85,105,0.2)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.7 + rnd() * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(2, 2);
    return tex;
  });
}

/** Tekstur tahu beton / concrete decking spacer (256x256). */
export function getDeckingConcreteTexture(): THREE.CanvasTexture {
  return cached('v51-decking', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5155);
      ctx.fillStyle = '#D6D3CE';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 240; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.32)' : 'rgba(120,113,108,0.22)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 1 + rnd() * 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      // Bevel tepi tipis supaya blok tahu beton terbaca tajam
      ctx.strokeStyle = 'rgba(71,85,105,0.25)';
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, 248, 248);
    });
    tex.repeat.set(1, 1);
    return tex;
  });
}

/** Tekstur beton cor padat dengan garis retak halus (untuk Scene 4 spalling) (256x256). */
export function getConcreteTexture(): THREE.CanvasTexture {
  return cached('v51-concrete', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5166);
      ctx.fillStyle = '#A0AAB5';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 110; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(241,245,249,0.2)' : 'rgba(51,65,85,0.16)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 5 + rnd() * 16, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(248,250,252,0.22)' : 'rgba(30,41,59,0.2)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.8 + rnd() * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(2, 2);
    return tex;
  });
}
