import * as THREE from 'three';

/** Token warna V2 Episode 53 — Studio terang-modern bersih + rumah 2 lantai minimalis krem, keramik, beton & X-Ray. */
export const V53_COLORS = {
  skyTop: '#C5E1F8',
  skyMid: '#ECF4FC',
  skyHorizon: '#FAF4EA',
  fog: '#ECF4FC',

  wallCream: '#F4EFE6',
  wallShade: '#E6DEC8',
  tileFloor: '#F1F5F9',
  tileGrout: '#CBD5E1',

  concreteBody: '#A8B1BC',
  concreteDark: '#64748B',
  concreteBeam: '#94A3B8',
  plasterWhite: '#F8FAFC',

  doorWood: '#B47B48',
  doorFrame: '#6B4423',
  windowGlass: '#BAE6FD',
  windowFrame: '#334155',

  rebarSteel: '#475569',
  danger: '#EF4444',
  dangerDark: '#B91C1C',
  amber: '#F59E0B',
  yellow: '#FACC15',
  ok: '#22C55E',
  okDark: '#15803D',
  info: '#0EA5E9',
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
  return cached('v53-sky', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#BFE0FA');
      g.addColorStop(0.55, '#ECF4FC');
      g.addColorStop(1, '#F9F3E9');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      const rnd = mulberry32(5301);
      for (let i = 0; i < 70; i++) {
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
  return cached('v53-studio-floor', () => {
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

/** Lantai keramik ruang tamu bersih (256x256). */
export function getTileFloorTexture(): THREE.CanvasTexture {
  return cached('v53-tile', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      ctx.fillStyle = '#F4F1EA';
      ctx.fillRect(0, 0, 256, 256);
      const rnd = mulberry32(5310);
      // Ubin keramik 64x64 dengan sedikit variasi tone
      for (let gx = 0; gx < 4; gx++) {
        for (let gy = 0; gy < 4; gy++) {
          const tint = Math.round(240 + (rnd() - 0.5) * 10);
          ctx.fillStyle = `rgb(${tint}, ${tint - 2}, ${tint - 6})`;
          ctx.fillRect(gx * 64 + 2, gy * 64 + 2, 60, 60);
          // Kilap marble halus
          ctx.strokeStyle = 'rgba(203, 213, 225, 0.26)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(gx * 64 + 6, gy * 64 + rnd() * 56);
          ctx.lineTo(gx * 64 + 58, gy * 64 + rnd() * 56);
          ctx.stroke();
        }
      }
      // Nat keramik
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
    tex.repeat.set(3, 2);
    return tex;
  });
}

/** Tekstur beton bertulang kolom / balok / pelat dak (256x256). */
export function getConcreteStructTexture(): THREE.CanvasTexture {
  return cached('v53-concrete', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5320);
      ctx.fillStyle = '#B0B8C1';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 120; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(241,245,249,0.22)' : 'rgba(71,85,105,0.16)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 4 + rnd() * 14, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.24)' : 'rgba(30,41,59,0.2)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.8 + rnd() * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(1.5, 1.5);
    return tex;
  });
}

/** Tekstur dinding cat krem bersih minimalis (256x256). */
export function getCreamWallTexture(): THREE.CanvasTexture {
  return cached('v53-wall-cream', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5330);
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#F7F3EA');
      g.addColorStop(1, '#EBE3D3');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 240; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.16)' : 'rgba(180,166,142,0.1)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 1.2 + rnd() * 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(1, 1);
    return tex;
  });
}

/** Tekstur dinding dengan retak struktur diagonal 45° tajam (256x256). */
export function getWallCrackTexture(): THREE.CanvasTexture {
  return cached('v53-wall-crack', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5340);
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#F2EDE2');
      g.addColorStop(1, '#E2D8C4');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);

      const drawCrack = (x0: number, y0: number, dx: number, dy: number, steps: number, width: number) => {
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        let x = x0;
        let y = y0;
        for (let s = 0; s < steps; s++) {
          x += dx + (rnd() - 0.5) * 20;
          y += dy + (rnd() - 0.5) * 16;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      };
      // Retak diagonal 45° struktur tajam
      drawCrack(16, 16, 28, 28, 8, 4.2);
      drawCrack(240, 24, -30, 28, 7, 3.8);
      drawCrack(120, 128, 18, 26, 5, 2.4);
      drawCrack(96, 98, -22, 16, 4, 2.0);
    });
    tex.repeat.set(1, 1);
    return tex;
  });
}

/** Tekstur pintu kayu kamar lantai 2 (256x256). */
export function getWoodDoorTexture(): THREE.CanvasTexture {
  return cached('v53-wood', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5350);
      ctx.fillStyle = '#B87E4A';
      ctx.fillRect(0, 0, 256, 256);
      for (let x = 0; x < 256; x += 6) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(92, 54, 24, 0.16)' : 'rgba(222, 178, 130, 0.14)';
        ctx.fillRect(x, 0, 3 + rnd() * 3, 256);
      }
      ctx.strokeStyle = 'rgba(72, 42, 18, 0.45)';
      ctx.lineWidth = 6;
      ctx.strokeRect(24, 24, 208, 92);
      ctx.strokeRect(24, 140, 208, 92);
    });
    tex.repeat.set(1, 1);
    return tex;
  });
}

/** Tekstur besi ulir rangka struktur X-Ray (256x256). */
export function getRebarTexture(): THREE.CanvasTexture {
  return cached('v53-rebar', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 16) {
        ctx.fillStyle = '#64748B';
        ctx.fillRect(0, y, 256, 5);
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(0, y + 5, 256, 3);
      }
    });
    tex.repeat.set(1, 3);
    return tex;
  });
}
