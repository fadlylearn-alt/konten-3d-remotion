import * as THREE from 'three';

/** Token warna V2 Episode 52 — Studio terang-modern bersih + kontras hebel putih berpori, semen tebal gelap & mortar 3 mm. */
export const V52_COLORS = {
  skyTop: '#C5E1F8',
  skyMid: '#ECF4FC',
  skyHorizon: '#FAF4EA',
  fog: '#ECF4FC',

  hebelBase: '#F3F1EA',
  hebelWarm: '#E7E3D7',
  hebelPoreDark: '#B8B2A6',

  wetCementDark: '#4B5563',
  wetCementMid: '#64748B',
  drySandBase: '#C4B89B',
  drySandDark: '#9A8D72',

  mortarThin: '#6B7280',
  mortarFresh: '#5B6775',
  mortarRidge: '#475569',

  trowelSteel: '#CBD5E1',
  trowelSteelDark: '#94A3B8',
  trowelHandle: '#EA580C',
  trowelGrip: '#0F172A',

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
  return cached('v52-sky', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#BFE0FA');
      g.addColorStop(0.55, '#ECF4FC');
      g.addColorStop(1, '#F9F3E9');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      const rnd = mulberry32(5201);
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
  return cached('v52-studio-floor', () => {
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

/** Tekstur bata ringan hebel (AAC) putih berpori halus (256x256). */
export function getHebelTexture(): THREE.CanvasTexture {
  return cached('v52-hebel', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5210);
      ctx.fillStyle = '#F4F2EB';
      ctx.fillRect(0, 0, 256, 256);

      // Variasi tone tipis blok AAC
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.4)' : 'rgba(210,204,190,0.22)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 6 + rnd() * 18, 0, Math.PI * 2);
        ctx.fill();
      }

      // Pori-pori mikro khas hebel AAC
      for (let i = 0; i < 650; i++) {
        const px = rnd() * 256;
        const py = rnd() * 256;
        const pr = 0.7 + rnd() * 2.1;
        ctx.fillStyle = rnd() > 0.35 ? 'rgba(130, 124, 112, 0.34)' : 'rgba(92, 86, 76, 0.45)';
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Garis tepi bevel tipis supaya tiap blok terbaca jelas
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, 252, 252);
    });
    tex.repeat.set(1.5, 1.0);
    return tex;
  });
}

/** Tekstur macro pori-pori spons hebel AAC untuk adegan X-Ray (256x256). */
export function getHebelMacroPoreTexture(): THREE.CanvasTexture {
  return cached('v52-hebel-macro', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5220);
      ctx.fillStyle = '#EAE6DC';
      ctx.fillRect(0, 0, 256, 256);

      // Rongga pori besar seperti spons AAC zoom-in
      for (let i = 0; i < 190; i++) {
        const x = rnd() * 256;
        const y = rnd() * 256;
        const r = 3 + rnd() * 8.5;
        ctx.fillStyle = 'rgba(115, 108, 96, 0.55)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(72, 66, 58, 0.52)';
        ctx.beginPath();
        ctx.arc(x + r * 0.16, y + r * 0.16, r * 0.62, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(x - r * 0.1, y - r * 0.1, r * 0.9, Math.PI * 0.9, Math.PI * 1.7);
        ctx.stroke();
      }
      // Pori mikro tambahan
      for (let i = 0; i < 280; i++) {
        ctx.fillStyle = 'rgba(84, 78, 68, 0.4)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 1 + rnd() * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(2.2, 1.3);
    return tex;
  });
}

/** Tekstur adukan semen pasir kasar basah super tebal ("martabak") (256x256). */
export function getThickCementTexture(): THREE.CanvasTexture {
  return cached('v52-thick-cement', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5230);
      ctx.fillStyle = '#525B66';
      ctx.fillRect(0, 0, 256, 256);

      // Gumpalan adukan pasir semen kasar
      for (let i = 0; i < 160; i++) {
        ctx.fillStyle = rnd() > 0.48 ? 'rgba(30, 41, 59, 0.38)' : 'rgba(148, 163, 184, 0.28)';
        ctx.beginPath();
        ctx.ellipse(rnd() * 256, rnd() * 256, 5 + rnd() * 14, 3 + rnd() * 8, rnd() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }

      // Butiran pasir kasar hitam/cokelat/putih
      for (let i = 0; i < 720; i++) {
        const pick = rnd();
        ctx.fillStyle =
          pick < 0.4
            ? 'rgba(15, 23, 42, 0.55)'
            : pick < 0.78
            ? 'rgba(180, 168, 145, 0.42)'
            : 'rgba(226, 232, 240, 0.28)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.8 + rnd() * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(3, 1);
    return tex;
  });
}

/** Tekstur semen kering pucat berdebu / rapuh seperti pasir (Scene 4) (256x256). */
export function getDrySandMortarTexture(): THREE.CanvasTexture {
  return cached('v52-dry-sand', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5240);
      ctx.fillStyle = '#C2B49A';
      ctx.fillRect(0, 0, 256, 256);

      // Bercak debu pucat & retakan kering
      for (let i = 0; i < 120; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(235, 226, 206, 0.42)' : 'rgba(130, 114, 88, 0.35)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 5 + rnd() * 14, 0, Math.PI * 2);
        ctx.fill();
      }
      // Butir pasir lepas kasar
      for (let i = 0; i < 950; i++) {
        const pick = rnd();
        ctx.fillStyle =
          pick < 0.4
            ? 'rgba(92, 78, 58, 0.55)'
            : pick < 0.75
            ? 'rgba(245, 238, 220, 0.5)'
            : 'rgba(160, 142, 112, 0.48)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.9 + rnd() * 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      // Retak halus kering
      ctx.strokeStyle = 'rgba(71, 60, 44, 0.65)';
      ctx.lineWidth = 2;
      for (let c = 0; c < 8; c++) {
        let cx = rnd() * 256;
        let cy = rnd() * 256;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        for (let s = 0; s < 5; s++) {
          cx += (rnd() - 0.5) * 38;
          cy += (rnd() - 0.5) * 26;
          ctx.lineTo(cx, cy);
        }
        ctx.stroke();
      }
    });
    tex.repeat.set(3, 1);
    return tex;
  });
}

/** Tekstur mortar perekat khusus tipis 3 mm dengan alur garis paralel roskam bergigi (256x256). */
export function getNotchedMortarTexture(): THREE.CanvasTexture {
  return cached('v52-notched-mortar', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5250);
      ctx.fillStyle = '#64748B';
      ctx.fillRect(0, 0, 256, 256);

      // Alur sisir paralel rapi dari roskam bergigi
      for (let z = 0; z < 256; z += 24) {
        ctx.fillStyle = '#334155';
        ctx.fillRect(0, z, 256, 8);
        ctx.fillStyle = '#94A3B8';
        ctx.fillRect(0, z + 8, 256, 10);
        ctx.fillStyle = '#475569';
        ctx.fillRect(0, z + 18, 256, 6);
      }

      // Tekstur perekat polimer halus
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(241, 245, 249, 0.2)' : 'rgba(15, 23, 42, 0.24)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.7 + rnd() * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(2.0, 1.5);
    return tex;
  });
}

/** Tekstur hebel dengan overlay retak rambut menyilang (untuk Scene 1 & Scene 6 kiri) (256x256). */
export function getHebelCrackedTexture(): THREE.CanvasTexture {
  return cached('v52-hebel-cracked', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5260);
      ctx.fillStyle = '#EFECE4';
      ctx.fillRect(0, 0, 256, 256);

      for (let i = 0; i < 520; i++) {
        ctx.fillStyle = rnd() > 0.4 ? 'rgba(128, 122, 110, 0.34)' : 'rgba(84, 78, 68, 0.42)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.7 + rnd() * 2.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Retak rambut menyilang tajam
      const drawCrack = (x0: number, y0: number, dx: number, dy: number, steps: number, width: number) => {
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.88)';
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        let x = x0;
        let y = y0;
        for (let s = 0; s < steps; s++) {
          x += dx + (rnd() - 0.5) * 28;
          y += dy + (rnd() - 0.5) * 24;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      };
      drawCrack(20, 18, 32, 26, 7, 3.2);
      drawCrack(236, 30, -34, 24, 6, 2.8);
      drawCrack(48, 220, 28, -28, 6, 2.4);
      drawCrack(110, 0, 8, 38, 7, 2.2);
      drawCrack(160, 256, -12, -32, 5, 2.0);
    });
    tex.repeat.set(1.2, 1.0);
    return tex;
  });
}

/** Tekstur gagang kayu/karet & bilah baja tipis roskam bergigi (256x256). */
export function getBrushedSteelTexture(): THREE.CanvasTexture {
  return cached('v52-steel', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(0, 0, 256, 256);
      const rnd = mulberry32(5270);
      for (let y = 0; y < 256; y += 2) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.22)' : 'rgba(71,85,105,0.12)';
        ctx.fillRect(0, y, 256, 1.5);
      }
    });
    tex.repeat.set(1, 1);
    return tex;
  });
}
