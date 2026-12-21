import * as THREE from 'three';

/** Token warna V2 Episode 50 — Studio terang-modern bersih & kontras material beton tinggi. */
export const V50_COLORS = {
  skyTop: '#C5E1F8',
  skyMid: '#ECF4FC',
  skyHorizon: '#FAF4EA',
  fog: '#ECF4FC',

  concreteWet: '#7B8794',
  concreteWetDark: '#52606D',
  concreteDense: '#9AA5B1',
  concretePorous: '#8B95A1',
  cavityDark: '#1E293B',
  cavityDeep: '#0F172A',

  waterBright: '#38BDF8',
  waterSoup: '#60A5FA',
  waterClear: '#BAE6FD',
  soupTint: '#94A3B8',

  rebarSteel: '#475569',
  rebarHighlight: '#94A3B8',
  woodBase: '#C89B6E',
  woodDark: '#8F643E',
  woodFrame: '#B48458',

  pipeGreen: '#16A34A',
  coneOrange: '#F97316',
  plateSteel: '#CBD5E1',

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
  return cached('v50-sky', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#BFE0FA');
      g.addColorStop(0.55, '#ECF4FC');
      g.addColorStop(1, '#F9F3E9');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      const rnd = mulberry32(5001);
      for (let i = 0; i < 85; i++) {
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
  return cached('v50-studio-floor', () => {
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

/** Tekstur beton cair terlalu encer ala "kuah soto" (256x256). */
export function getLiquidConcreteTexture(): THREE.CanvasTexture {
  return cached('v50-liquid-concrete', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5012);
      const g = ctx.createLinearGradient(0, 0, 256, 256);
      g.addColorStop(0, '#8FA1B3');
      g.addColorStop(0.45, '#728291');
      g.addColorStop(0.75, '#9CB2C7');
      g.addColorStop(1, '#7D8E9E');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);

      // Gelombang air menggenang & streak semen encer
      for (let i = 0; i < 42; i++) {
        ctx.fillStyle = rnd() > 0.4 ? 'rgba(186,230,253,0.28)' : 'rgba(51,65,85,0.18)';
        ctx.beginPath();
        ctx.ellipse(
          rnd() * 256,
          rnd() * 256,
          12 + rnd() * 28,
          4 + rnd() * 10,
          rnd() * Math.PI,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      // Butiran halus semen melayang
      for (let i = 0; i < 320; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(241,245,249,0.25)' : 'rgba(30,41,59,0.22)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.8 + rnd() * 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(2, 2);
    return tex;
  });
}

/** Tekstur agregat kerikil koral kasar di dasar adukan (256x256). */
export function getGravelTexture(): THREE.CanvasTexture {
  return cached('v50-gravel', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5023);
      ctx.fillStyle = '#4B5563';
      ctx.fillRect(0, 0, 256, 256);
      const colors = ['#6B7280', '#9CA3AF', '#52525B', '#78716C', '#A8A29E', '#3F3F46'];
      for (let i = 0; i < 240; i++) {
        ctx.fillStyle = colors[Math.floor(rnd() * colors.length)];
        const x = rnd() * 256;
        const y = rnd() * 256;
        const rx = 5 + rnd() * 9;
        const ry = 4 + rnd() * 8;
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, rnd() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(15,23,42,0.32)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    });
    tex.repeat.set(2, 2);
    return tex;
  });
}

/** Tekstur beton keropos berongga seperti wafer / spons (256x256). */
export function getPorousConcreteTexture(): THREE.CanvasTexture {
  return cached('v50-porous-concrete', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5034);
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(0, 0, 256, 256);

      // Bercak mortar kasar tidak rata
      for (let i = 0; i < 95; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(226,232,240,0.22)' : 'rgba(51,65,85,0.22)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 6 + rnd() * 16, 0, Math.PI * 2);
        ctx.fill();
      }

      // Pori-pori besar & sarang lebah (honeycombing / keropos wafer)
      for (let i = 0; i < 95; i++) {
        const x = rnd() * 256;
        const y = rnd() * 256;
        const r = 3.2 + rnd() * 9.5;
        // Rim shadow
        ctx.fillStyle = 'rgba(15,23,42,0.78)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        // Deeper hole center
        ctx.fillStyle = '#090D16';
        ctx.beginPath();
        ctx.arc(x + r * 0.14, y + r * 0.14, r * 0.62, 0, Math.PI * 2);
        ctx.fill();
        // Bottom bevel highlight
        ctx.strokeStyle = 'rgba(203,213,225,0.34)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(x, y, r + 0.8, 0.25 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }

      // Micro pinholes
      for (let i = 0; i < 240; i++) {
        ctx.fillStyle = 'rgba(15,23,42,0.58)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 1 + rnd() * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(1.5, 1.5);
    return tex;
  });
}

/** Tekstur beton padat mulus kualitas standar sipil FAS 0,5 (256x256). */
export function getDenseConcreteTexture(): THREE.CanvasTexture {
  return cached('v50-dense-concrete', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5045);
      ctx.fillStyle = '#B0B8C2';
      ctx.fillRect(0, 0, 256, 256);

      for (let i = 0; i < 110; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(241,245,249,0.2)' : 'rgba(100,116,139,0.14)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 6 + rnd() * 18, 0, Math.PI * 2);
        ctx.fill();
      }
      // Agregat halus sangat rapat & homogen
      for (let i = 0; i < 520; i++) {
        ctx.fillStyle = rnd() > 0.45 ? 'rgba(248,250,252,0.24)' : 'rgba(71,85,105,0.18)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.7 + rnd() * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(2, 2);
    return tex;
  });
}

/** Tekstur papan kayu bekisting / triplek cor (256x256). */
export function getFormworkWoodTexture(): THREE.CanvasTexture {
  return cached('v50-formwork-wood', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5056);
      ctx.fillStyle = '#C89B6E';
      ctx.fillRect(0, 0, 256, 256);
      // Serat kayu horizontal
      for (let i = 0; i < 110; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(120,76,40,0.22)' : 'rgba(245,215,175,0.2)';
        ctx.fillRect(0, rnd() * 256, 256, 1 + rnd() * 3.2);
      }
      // Garis sambungan papan
      ctx.strokeStyle = 'rgba(78,48,24,0.45)';
      ctx.lineWidth = 2;
      for (let y = 0; y <= 256; y += 64) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
      // Sedikit noda air semen tipis di tepi
      for (let i = 0; i < 20; i++) {
        ctx.fillStyle = 'rgba(148,163,184,0.16)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 6 + rnd() * 14, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(1.5, 1.5);
    return tex;
  });
}

/** Tekstur besi tulangan ulir (rebar) metalik (256x256). */
export function getRebarTexture(): THREE.CanvasTexture {
  return cached('v50-rebar', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 16) {
        ctx.fillStyle = '#64748B';
        ctx.fillRect(0, y, 256, 5);
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(0, y + 5, 256, 3);
      }
      ctx.fillStyle = 'rgba(203,213,225,0.28)';
      ctx.fillRect(36, 0, 18, 256);
    });
    tex.repeat.set(1, 4);
    return tex;
  });
}
