import * as THREE from 'three';

/** Token warna V2 Episode 54 — Studio terang-modern bersih, dinding krem, lembap gelap, bata merah, trasram abu padat, waterproofing biru-abu. */
export const V54_COLORS = {
  skyTop: '#C5E1F8',
  skyMid: '#ECF4FC',
  skyHorizon: '#FAF4EA',
  fog: '#ECF4FC',

  wallCream: '#F4EFE6',
  wallWarm: '#EAE2D1',
  dampDark: '#6A6557',
  dampDeep: '#4B483E',
  moldGreen: '#2F3D2A',
  moldDark: '#1F261E',

  tileFloor: '#F1F5F9',
  tileGrout: '#CBD5E1',
  woodSkirt: '#8C6239',

  brickRed: '#B85A3F',
  brickDark: '#8F402A',
  mortarLight: '#C6BEB0',
  plasterLight: '#DDD8CE',
  acianSmooth: '#EAECEF',

  soilWet: '#4E3B2C',
  soilMid: '#6A503B',
  soilWater: '#0EA5E9',
  saltWhite: '#F8FAFC',

  trasramGrey: '#5B6470',
  trasramDark: '#3F4752',
  wpBlueGrey: '#3B6E8C',
  wpEdge: '#0284C9',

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
  return cached('v54-sky', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#BFE0FA');
      g.addColorStop(0.56, '#ECF4FC');
      g.addColorStop(1, '#F9F3E9');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      const rnd = mulberry32(5401);
      for (let i = 0; i < 65; i++) {
        ctx.fillStyle = `rgba(255,255,255,${0.06 + rnd() * 0.08})`;
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 4 + rnd() * 10, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(1, 1);
    return tex;
  });
}

/** Lantai studio terang dengan grid arsitektur halus (256x256). */
export function getStudioFloorTexture(): THREE.CanvasTexture {
  return cached('v54-studio-floor', () => {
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

/** Lantai keramik interior bersih (256x256). */
export function getTileFloorTexture(): THREE.CanvasTexture {
  return cached('v54-tile', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      ctx.fillStyle = '#F4F1EA';
      ctx.fillRect(0, 0, 256, 256);
      const rnd = mulberry32(5410);
      for (let gx = 0; gx < 4; gx++) {
        for (let gy = 0; gy < 4; gy++) {
          const tint = Math.round(240 + (rnd() - 0.5) * 9);
          ctx.fillStyle = `rgb(${tint}, ${tint - 2}, ${tint - 5})`;
          ctx.fillRect(gx * 64 + 2, gy * 64 + 2, 60, 60);
          ctx.strokeStyle = 'rgba(203, 213, 225, 0.24)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(gx * 64 + 8, gy * 64 + rnd() * 54);
          ctx.lineTo(gx * 64 + 56, gy * 64 + rnd() * 54);
          ctx.stroke();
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
    tex.repeat.set(3, 2);
    return tex;
  });
}

/** Tekstur dinding cat krem halus bersih (256x256). */
export function getCreamWallTexture(): THREE.CanvasTexture {
  return cached('v54-wall-cream', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5420);
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#F9F6F0');
      g.addColorStop(1, '#EEE7D9');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 260; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(180,166,142,0.08)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 1 + rnd() * 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(1, 1);
    return tex;
  });
}

/** Tekstur bercak lembap + jamur pada bagian bawah tembok (256x256). */
export function getDampMoldTexture(): THREE.CanvasTexture {
  return cached('v54-damp-mold', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5425);
      // Gradient lembap gelap dari bawah ke tepi bergelombang di atas
      const g = ctx.createLinearGradient(0, 256, 0, 0);
      g.addColorStop(0, 'rgba(64, 58, 48, 0.92)');
      g.addColorStop(0.45, 'rgba(92, 85, 70, 0.84)');
      g.addColorStop(0.82, 'rgba(130, 122, 102, 0.52)');
      g.addColorStop(1, 'rgba(155, 148, 128, 0.08)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);

      // Peta noda lembap tak beraturan
      for (let i = 0; i < 85; i++) {
        const y = 60 + rnd() * 196;
        const x = rnd() * 256;
        const r = 10 + rnd() * 28;
        ctx.fillStyle = rnd() > 0.4 ? 'rgba(54, 50, 42, 0.25)' : 'rgba(120, 114, 96, 0.2)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Bercak jamur hijau-hitam & efflorescence garam putih
      for (let i = 0; i < 120; i++) {
        const y = 90 + rnd() * 164;
        const x = rnd() * 256;
        const r = 2 + rnd() * 8;
        ctx.fillStyle =
          rnd() > 0.28
            ? `rgba(${34 + Math.floor(rnd() * 18)}, ${46 + Math.floor(rnd() * 22)}, ${30 + Math.floor(rnd() * 15)}, ${0.45 + rnd() * 0.42})`
            : `rgba(241, 245, 249, ${0.35 + rnd() * 0.35})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(1, 1);
    return tex;
  });
}

/** Tekstur pasangan bata merah berpori dengan siar adukan (256x256). */
export function getRedBrickTexture(): THREE.CanvasTexture {
  return cached('v54-brick', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5430);
      // Dasar adukan semen siar
      ctx.fillStyle = '#C9C0B1';
      ctx.fillRect(0, 0, 256, 256);

      const rows = 8;
      const cols = 4;
      const bh = 256 / rows;
      const bw = 256 / cols;
      const gap = 4;

      for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (bw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const x = c * bw + offset + gap * 0.5;
          const y = r * bh + gap * 0.5;
          const w = bw - gap;
          const h = bh - gap;
          const shade = Math.round((rnd() - 0.5) * 26);
          ctx.fillStyle = `rgb(${184 + shade}, ${88 + Math.round(shade * 0.5)}, ${62 + Math.round(shade * 0.4)})`;
          ctx.fillRect(x, y, w, h);

          // Pori mikro bata merah
          for (let p = 0; p < 16; p++) {
            ctx.fillStyle = rnd() > 0.45 ? 'rgba(92, 34, 20, 0.25)' : 'rgba(232, 165, 130, 0.16)';
            ctx.beginPath();
            ctx.arc(x + rnd() * w, y + rnd() * h, 0.8 + rnd() * 2.0, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    });
    tex.repeat.set(1.5, 1.5);
    return tex;
  });
}

/** Tekstur tanah basah & kerikil bawah dinding (256x256). */
export function getWetSoilTexture(): THREE.CanvasTexture {
  return cached('v54-soil', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5440);
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#5E4633');
      g.addColorStop(0.55, '#4A3728');
      g.addColorStop(1, '#362920');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);

      // Lapisan lembap biru halus di bawah
      for (let i = 0; i < 60; i++) {
        ctx.fillStyle = `rgba(14, 165, 233, ${0.06 + rnd() * 0.12})`;
        ctx.beginPath();
        ctx.ellipse(rnd() * 256, 95 + rnd() * 160, 14 + rnd() * 26, 6 + rnd() * 14, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // Kerikil & butir tanah
      for (let i = 0; i < 420; i++) {
        const pick = rnd();
        ctx.fillStyle =
          pick < 0.45
            ? 'rgba(30, 20, 14, 0.45)'
            : pick < 0.8
            ? 'rgba(138, 106, 78, 0.36)'
            : 'rgba(148, 163, 184, 0.34)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 1.0 + rnd() * 3.8, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(2, 1);
    return tex;
  });
}

/** Tekstur adukan Trasram 1:2 padat abu-abu gelap kedap air (256x256). */
export function getTrasramTexture(): THREE.CanvasTexture {
  return cached('v54-trasram', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5450);
      ctx.fillStyle = '#525B67';
      ctx.fillRect(0, 0, 256, 256);

      // Motif padat & rapi semen 1:2 tanpa celah besar
      for (let i = 0; i < 160; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(203, 213, 225, 0.12)' : 'rgba(15, 23, 42, 0.18)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 3 + rnd() * 10, 0, Math.PI * 2);
        ctx.fill();
      }
      // Butir pasir halus terikat rapat
      for (let i = 0; i < 520; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(241, 245, 249, 0.16)' : 'rgba(30, 41, 59, 0.24)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.6 + rnd() * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      // Garis tipis course bata trasram
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.48)';
      ctx.lineWidth = 3;
      for (let y = 64; y < 256; y += 64) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
    });
    tex.repeat.set(2, 1);
    return tex;
  });
}

/** Tekstur pelapis cementitious waterproofing biru-abu ber-sapuan kuas (256x256). */
export function getWaterproofingTexture(): THREE.CanvasTexture {
  return cached('v54-wp-coat', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5460);
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#447A9C');
      g.addColorStop(1, '#315D79');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      // Sapuan kuas elastis waterproofing
      for (let x = 0; x < 256; x += 6) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(186, 230, 253, 0.12)' : 'rgba(15, 23, 42, 0.14)';
        ctx.fillRect(x, 0, 3 + rnd() * 3, 256);
      }
      for (let i = 0; i < 200; i++) {
        ctx.fillStyle = 'rgba(224, 242, 254, 0.14)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 1 + rnd() * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(2, 1);
    return tex;
  });
}

/** Tekstur plesteran kasar abu muda sebelum aci (256x256). */
export function getPlasterTexture(): THREE.CanvasTexture {
  return cached('v54-plaster', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5470);
      ctx.fillStyle = '#C8C3B8';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.2)' : 'rgba(71, 85, 105, 0.18)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 1 + rnd() * 3.0, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(1.5, 1.5);
    return tex;
  });
}
