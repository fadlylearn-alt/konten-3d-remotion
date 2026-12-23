import * as THREE from 'three';

/** Token warna V2 Episode 55 — Studio terang-modern bersih, beton arsitektural, pipa PVC abu-abu, gipsum putih rapi. */
export const V55_COLORS = {
  skyTop: '#C4E0F7',
  skyMid: '#ECF4FC',
  skyHorizon: '#FAF4EA',
  fog: '#ECF4FC',

  floorStudio: '#EFF4F8',
  floorTile: '#F3EFE7',
  plinth: '#CBD5E1',
  plinthDark: '#94A3B8',

  concrete: '#B4BCC7',
  concreteLight: '#CBD2DC',
  concreteDark: '#7B8492',
  concreteCore: '#9EA7B4',
  concreteChipped: '#8A929E',

  wallCream: '#F4EFE6',
  wallSide: '#EAE3D6',
  brickRed: '#B85A3F',
  roofSlab: '#94A3B8',
  roofEdge: '#64748B',

  pvcGray: '#647D94',
  pvcLight: '#85A1BA',
  pvcCollar: '#475F75',
  conduitOrange: '#E87C2E',

  rebar: '#475569',
  rebarDark: '#334155',
  stirrup: '#D97706',
  stirrupSafe: '#16A34A',
  stirrupDanger: '#DC2626',

  gypsum: '#F8FAFC',
  gypsumTrim: '#E2E8F0',
  gypsumStud: '#94A3B8',
  clampMetal: '#64748B',

  danger: '#DC2626',
  dangerBright: '#EF4444',
  amber: '#F59E0B',
  yellow: '#FACC15',
  ok: '#16A34A',
  okBright: '#22C55E',
  info: '#0284C9',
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
  return cached('v55-sky', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#BFE0FA');
      g.addColorStop(0.54, '#EDF5FC');
      g.addColorStop(1, '#FAF3E8');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      const rnd = mulberry32(5501);
      for (let i = 0; i < 60; i++) {
        ctx.fillStyle = `rgba(255,255,255,${0.05 + rnd() * 0.08})`;
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 4 + rnd() * 12, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(1, 1);
    return tex;
  });
}

/** Lantai studio arsitektur grid halus (256x256). */
export function getStudioFloorTexture(): THREE.CanvasTexture {
  return cached('v55-studio-floor', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      ctx.fillStyle = '#EEF3F8';
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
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

/** Lantai keramik sudut ruang bersih (256x256). */
export function getTileFloorTexture(): THREE.CanvasTexture {
  return cached('v55-tile', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      ctx.fillStyle = '#F5F1E9';
      ctx.fillRect(0, 0, 256, 256);
      const rnd = mulberry32(5510);
      for (let gx = 0; gx < 4; gx++) {
        for (let gy = 0; gy < 4; gy++) {
          const tint = Math.round(240 + (rnd() - 0.5) * 9);
          ctx.fillStyle = `rgb(${tint}, ${tint - 2}, ${tint - 5})`;
          ctx.fillRect(gx * 64 + 2, gy * 64 + 2, 60, 60);
        }
      }
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 3;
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

/** Tekstur beton cor halus (256x256). */
export function getConcreteTexture(): THREE.CanvasTexture {
  return cached('v55-concrete', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5521);
      ctx.fillStyle = '#B4BCC7';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 60; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(30,41,59,0.07)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 8 + rnd() * 22, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 340; i++) {
        ctx.fillStyle = rnd() > 0.45 ? 'rgba(51,65,85,0.2)' : 'rgba(248,250,252,0.22)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.8 + rnd() * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(2, 2);
    return tex;
  });
}

/** Tekstur beton retak diagonal getas (256x256). */
export function getCrackedConcreteTexture(): THREE.CanvasTexture {
  return cached('v55-concrete-crack', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5529);
      ctx.fillStyle = '#99A2AF';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 240; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(30,41,59,0.2)' : 'rgba(241,245,249,0.16)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.9 + rnd() * 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let c = 0; c < 6; c++) {
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.86)';
        ctx.lineWidth = 2.0 + rnd() * 1.8;
        ctx.beginPath();
        let cx = 20 + rnd() * 216;
        let cy = rnd() * 60;
        ctx.moveTo(cx, cy);
        for (let step = 0; step < 7; step++) {
          cx += (rnd() - 0.5) * 44;
          cy += 34;
          ctx.lineTo(cx, cy);
        }
        ctx.stroke();
      }
    });
    tex.repeat.set(1.2, 1.8);
    return tex;
  });
}

/** Tekstur dinding plester cat krem hangat (256x256). */
export function getPlasterWallTexture(): THREE.CanvasTexture {
  return cached('v55-plaster-wall', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5533);
      ctx.fillStyle = '#F3EEE4';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 260; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.16)' : 'rgba(148,163,184,0.08)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 1.5 + rnd() * 6, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(2, 2);
    return tex;
  });
}

/** Tekstur bata merah biasa non-struktur (256x256). */
export function getBrickTexture(): THREE.CanvasTexture {
  return cached('v55-brick', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5541);
      ctx.fillStyle = '#C8C2B7';
      ctx.fillRect(0, 0, 256, 256);
      const rows = 8;
      const cols = 4;
      const rh = 256 / rows;
      const cw = 256 / cols;
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const x = c * cw + off + 2;
          const y = r * rh + 2;
          const shade = Math.round((rnd() - 0.5) * 26);
          ctx.fillStyle = `rgb(${184 + shade}, ${90 + Math.round(shade * 0.5)}, ${62 + Math.round(shade * 0.4)})`;
          ctx.fillRect(x, y, cw - 4, rh - 4);
        }
      }
    });
    tex.repeat.set(1.5, 2.2);
    return tex;
  });
}

/** Tekstur pipa PVC abu-abu kilap lembut (256x256). */
export function getPvcPipeTexture(): THREE.CanvasTexture {
  return cached('v55-pvc', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 256, 0);
      g.addColorStop(0, '#556D84');
      g.addColorStop(0.28, '#87A2BC');
      g.addColorStop(0.5, '#6B859D');
      g.addColorStop(0.78, '#91ABC4');
      g.addColorStop(1, '#526A80');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      for (let y = 24; y < 256; y += 64) {
        ctx.fillRect(0, y, 256, 4);
      }
      ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
      ctx.fillRect(104, 118, 48, 8);
      ctx.fillRect(104, 130, 32, 5);
    });
    tex.repeat.set(1, 1);
    return tex;
  });
}

/** Tekstur besi ulir tulangan utama (256x256). */
export function getRebarRibTexture(): THREE.CanvasTexture {
  return cached('v55-rebar', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 16) {
        ctx.fillStyle = '#64748B';
        ctx.fillRect(0, y, 256, 6);
        ctx.fillStyle = '#334155';
        ctx.fillRect(0, y + 6, 256, 4);
      }
    });
    tex.repeat.set(1, 5);
    return tex;
  });
}

/** Tekstur papan gipsum putih bersih dengan nat tipis (256x256). */
export function getGypsumTexture(): THREE.CanvasTexture {
  return cached('v55-gypsum', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5555);
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 160; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(226,232,240,0.28)' : 'rgba(255,255,255,0.4)';
        ctx.fillRect(rnd() * 256, rnd() * 256, 4, 4);
      }
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.55)';
      ctx.lineWidth = 2;
      ctx.strokeRect(2, 2, 252, 252);
    });
    tex.repeat.set(1, 2);
    return tex;
  });
}

/** Tekstur beton bobokan kasar bagian dalam kolom (256x256). */
export function getChippedConcreteTexture(): THREE.CanvasTexture {
  return cached('v55-chipped', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5567);
      ctx.fillStyle = '#737B88';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 420; i++) {
        const size = 2 + rnd() * 8;
        const pick = rnd();
        ctx.fillStyle = pick < 0.38 ? '#4B5563' : pick < 0.72 ? '#9CA3AF' : '#D1D5DB';
        ctx.fillRect(rnd() * 256, rnd() * 256, size, size * (0.6 + rnd() * 0.6));
      }
    });
    tex.repeat.set(1, 2.5);
    return tex;
  });
}
