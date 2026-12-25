import * as THREE from 'three';

/** Token warna V2 Episode 57 — Studio terang-modern bersih, batu andesit Borobudur, tanah bukit inti, aksen teknis. */
export const V57_COLORS = {
  skyTop: '#C2DDF5',
  skyMid: '#ECF4FC',
  skyHorizon: '#FAF4EA',
  fog: '#ECF4FC',

  floorStudio: '#EEF3F8',
  plinth: '#CBD5E1',
  plinthDark: '#94A3B8',
  plinthTrim: '#64748B',

  andesite: '#555B64',
  andesiteLight: '#717985',
  andesiteDark: '#393E46',
  andesiteWarm: '#636058',
  andesiteMoss: '#525E4E',

  soilCore: '#7A5638',
  soilCoreDark: '#5B3E26',
  soilCoreWet: '#422B18',
  soilPebble: '#8E755B',

  concreteWall: '#C2C8D0',
  concreteCrack: '#1F2937',

  water: '#0EA5E9',
  waterDeep: '#0284C7',
  waterFoam: '#E0F2FE',
  rainStreak: '#38BDF8',

  seismicRed: '#EF4444',
  seismicDark: '#DC2626',
  dampGreen: '#22C55E',
  dampGlow: '#16A34A',
  goldAccent: '#F59E0B',
  yellow: '#FACC15',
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
  const safeSize = Math.min(size, 256);
  const c = document.createElement('canvas');
  c.width = c.height = safeSize;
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

/** Latar studio terang gradien bersih (256x256). */
export function getSkyTexture(): THREE.CanvasTexture {
  return cached('v57-sky', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#BDDDF8');
      g.addColorStop(0.55, '#EDF4FC');
      g.addColorStop(1, '#FAF3E8');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      const rnd = mulberry32(5701);
      for (let i = 0; i < 42; i++) {
        ctx.fillStyle = `rgba(255,255,255,${0.06 + rnd() * 0.08})`;
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 6 + rnd() * 15, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(1, 1);
    return tex;
  });
}

/** Lantai studio arsitektur grid halus (256x256). */
export function getStudioFloorTexture(): THREE.CanvasTexture {
  return cached('v57-studio-floor', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      ctx.fillStyle = '#EEF3F8';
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

/** Tekstur batu andesit vulkanik berpori (256x256). */
export function getAndesiteTexture(): THREE.CanvasTexture {
  return cached('v57-andesite', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5712);
      ctx.fillStyle = '#565D66';
      ctx.fillRect(0, 0, 256, 256);

      // Variasi mineral gelap-terang vulkanik
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle =
          i % 3 === 0
            ? 'rgba(128,136,148,0.14)'
            : i % 3 === 1
              ? 'rgba(38,42,48,0.18)'
              : 'rgba(92,98,84,0.09)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 6 + rnd() * 20, 0, Math.PI * 2);
        ctx.fill();
      }

      // Pori-pori khas batu andesit
      for (let i = 0; i < 520; i++) {
        const dark = rnd() > 0.35;
        ctx.fillStyle = dark ? 'rgba(26,30,36,0.34)' : 'rgba(182,190,200,0.22)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.7 + rnd() * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Garis pahat halus
      ctx.strokeStyle = 'rgba(28,32,38,0.14)';
      ctx.lineWidth = 1;
      for (let y = 16; y < 256; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y + (rnd() - 0.5) * 4);
        ctx.lineTo(256, y + (rnd() - 0.5) * 4);
        ctx.stroke();
      }
    });
    tex.repeat.set(1.2, 1.2);
    return tex;
  });
}

/** Tekstur susunan balok andesit kering tanpa semen (dry-stone masonry) (256x256). */
export function getAndesiteBlocksTexture(): THREE.CanvasTexture {
  return cached('v57-andesite-blocks', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5724);
      ctx.fillStyle = '#31363E';
      ctx.fillRect(0, 0, 256, 256);

      const rows = 8;
      const rowH = 256 / rows;
      const cols = 4;
      const colW = 256 / cols;

      for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (colW * 0.5);
        for (let c = -1; c <= cols; c++) {
          const x = c * colW + offset;
          const y = r * rowH;
          const base = Math.round(78 + (rnd() - 0.5) * 26);
          const moss = rnd() > 0.8 ? 5 : 0;
          ctx.fillStyle = `rgb(${base - 2}, ${base + moss}, ${base + 4})`;
          ctx.fillRect(x + 1.5, y + 1.5, colW - 3, rowH - 3);

          // Highlight tepi atas balok
          ctx.fillStyle = 'rgba(210,218,228,0.13)';
          ctx.fillRect(x + 1.5, y + 1.5, colW - 3, 2.5);

          // Bayangan bawah balok (sambungan kering tanpa mortar)
          ctx.fillStyle = 'rgba(18,22,28,0.28)';
          ctx.fillRect(x + 1.5, y + rowH - 3.5, colW - 3, 2);
        }
      }

      // Bintik pori vulkanik
      for (let i = 0; i < 360; i++) {
        ctx.fillStyle = rnd() > 0.45 ? 'rgba(20,24,30,0.22)' : 'rgba(200,208,218,0.14)';
        ctx.fillRect(rnd() * 256, rnd() * 256, 1.5, 1.5);
      }
    });
    tex.repeat.set(2, 1);
    return tex;
  });
}

/** Tekstur bukit tanah & kerikil inti candi (256x256). */
export function getSoilCoreTexture(): THREE.CanvasTexture {
  return cached('v57-soil-core', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5755);
      ctx.fillStyle = '#7A5638';
      ctx.fillRect(0, 0, 256, 256);

      // Lapisan tanah padat horizontal
      for (let y = 0; y < 256; y += 24) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(92,62,38,0.34)' : 'rgba(148,108,74,0.22)';
        ctx.fillRect(0, y, 256, 12 + rnd() * 14);
      }

      // Kerikil & butiran tanah
      for (let i = 0; i < 280; i++) {
        ctx.fillStyle =
          i % 4 === 0
            ? 'rgba(168,144,116,0.45)'
            : i % 4 === 1
              ? 'rgba(64,42,24,0.42)'
              : 'rgba(120,90,62,0.35)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 1.2 + rnd() * 3.8, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(1.5, 1.5);
    return tex;
  });
}

/** Tekstur beton modern untuk blok perbandingan kaku yang retak (256x256). */
export function getConcreteTexture(): THREE.CanvasTexture {
  return cached('v57-concrete', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5788);
      ctx.fillStyle = '#C3C9D2';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 65; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(51,65,85,0.06)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 8 + rnd() * 22, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(100,116,139,0.16)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 85);
      ctx.lineTo(256, 85);
      ctx.moveTo(0, 170);
      ctx.lineTo(256, 170);
      ctx.stroke();
    });
    tex.repeat.set(1, 1);
    return tex;
  });
}

/** Tekstur alas plinth travertine/batu terang bersih (256x256). */
export function getPlinthTopTexture(): THREE.CanvasTexture {
  return cached('v57-plinth-top', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5733);
      ctx.fillStyle = '#E8E3DA';
      ctx.fillRect(0, 0, 256, 256);
      for (let gx = 0; gx < 4; gx++) {
        for (let gy = 0; gy < 4; gy++) {
          const v = Math.round(230 + (rnd() - 0.5) * 10);
          ctx.fillStyle = `rgb(${v}, ${v - 4}, ${v - 10})`;
          ctx.fillRect(gx * 64 + 2, gy * 64 + 2, 60, 60);
        }
      }
      ctx.strokeStyle = 'rgba(148,163,184,0.45)';
      ctx.lineWidth = 2;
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
    tex.repeat.set(2, 2);
    return tex;
  });
}
