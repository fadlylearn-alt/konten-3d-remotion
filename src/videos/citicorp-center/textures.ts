import * as THREE from 'three';

/** Token warna V2 Episode 59 — Studio terang-modern bersih, Citicorp Center putih-perak, gereja bata merah-hangat, aksen teknik & malam las. */
export const V59_COLORS = {
  skyTop: '#B9DAF6',
  skyMid: '#EDF4FC',
  skyHorizon: '#F9F4EC',
  fogDay: '#ECF4FC',
  skyNightTop: '#0B162C',
  skyNightMid: '#13274A',
  fogNight: '#122443',

  floorStudio: '#EEF3F8',
  plinth: '#CBD5E1',
  plinthDark: '#94A3B8',

  // Citicorp Center ikonik (aluminium putih-perak & pita kaca biru-gelap)
  towerAlum: '#E9EEF4',
  towerAlumShade: '#C8D3E0',
  towerGlass: '#335273',
  towerCore: '#64748B',
  towerCrown: '#F1F5F9',

  // Rangka baja chevron V-terbalik
  steelNormal: '#475569',
  steelSafe: '#10B981',
  steelDanger: '#EF4444',
  steelWarn: '#F59E0B',
  steelGusset: '#38BDF8',
  steelBolt: '#CBD5E1',
  steelWeldGold: '#FACC15',

  // Gereja St. Peter's tua (kontras hangat di bawah sudut kantilever)
  churchBrick: '#A65D4E',
  churchTrim: '#E7E0D6',
  churchRoof: '#4B5563',
  churchWood: '#7C4A32',
  churchGold: '#F59E0B',

  // Bangunan konteks kota Manhattan (abu lembut minimalis)
  cityLight: '#DCE4EE',
  cityMid: '#CBD5E1',

  // Aksen angin & indikator
  windSafe: '#10B981',
  windBlue: '#0284C7',
  windCyan: '#38BDF8',
  windDanger: '#EF4444',
  amber: '#F59E0B',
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

/** Latar studio terang gradien siang (256x256). */
export function getSkyDayTexture(): THREE.CanvasTexture {
  return cached('v59-sky-day', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#B6D9F7');
      g.addColorStop(0.58, '#EDF4FC');
      g.addColorStop(1, '#FAF4EB');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      const rnd = mulberry32(5901);
      for (let i = 0; i < 30; i++) {
        ctx.fillStyle = `rgba(255,255,255,${0.06 + rnd() * 0.08})`;
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 8 + rnd() * 18, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(1, 1);
    return tex;
  });
}

/** Latar dramatis biru malam untuk adegan pengelasan rahasia (256x256). */
export function getSkyNightTexture(): THREE.CanvasTexture {
  return cached('v59-sky-night', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#071124');
      g.addColorStop(0.58, '#102447');
      g.addColorStop(1, '#1E3A5F');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      const rnd = mulberry32(5909);
      for (let i = 0; i < 48; i++) {
        ctx.fillStyle = `rgba(226,232,240,${0.18 + rnd() * 0.42})`;
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 180, 0.8 + rnd() * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(1, 1);
    return tex;
  });
}

/** Lantai studio arsitektur grid halus (256x256). */
export function getStudioFloorTexture(): THREE.CanvasTexture {
  return cached('v59-studio-floor', () => {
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
    tex.repeat.set(10, 10);
    return tex;
  });
}

/** Tekstur alas plinth arsitektur kota Manhattan (256x256). */
export function getPlinthTopTexture(): THREE.CanvasTexture {
  return cached('v59-plinth-top', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      ctx.fillStyle = '#E5EBF2';
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = 'rgba(148,163,184,0.34)';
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
      // Kotak trotoar halus
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(8, 8, 240, 240);
    });
    tex.repeat.set(3, 3);
    return tex;
  });
}

/** Tekstur fasad aluminium-kaca pita horizontal ikonik Citicorp Center (256x256). */
export function getCiticorpFacadeTexture(): THREE.CanvasTexture {
  return cached('v59-citicorp-facade', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      // Aluminium putih-perak terang
      ctx.fillStyle = '#ECF1F6';
      ctx.fillRect(0, 0, 256, 256);

      // Pita jendela horizontal tiap lantai (ciri khas Citicorp Center!)
      const rows = 8;
      const rowH = 256 / rows;
      for (let r = 0; r < rows; r++) {
        const y = r * rowH;
        // Band aluminium
        ctx.fillStyle = r % 2 === 0 ? '#E8EEF5' : '#DFE7F0';
        ctx.fillRect(0, y, 256, rowH * 0.56);
        // Garis sambungan panel aluminium
        ctx.fillStyle = 'rgba(100,116,139,0.22)';
        for (let x = 0; x < 256; x += 32) {
          ctx.fillRect(x, y, 1.5, rowH * 0.56);
        }
        // Pita kaca gelap reflektif
        const glassG = ctx.createLinearGradient(0, y + rowH * 0.56, 0, y + rowH);
        glassG.addColorStop(0, '#1E3A5F');
        glassG.addColorStop(0.5, '#355A82');
        glassG.addColorStop(1, '#264463');
        ctx.fillStyle = glassG;
        ctx.fillRect(0, y + rowH * 0.56, 256, rowH * 0.42);
        // Mullion tipis vertikal di pita kaca
        ctx.fillStyle = 'rgba(203,213,225,0.32)';
        for (let x = 16; x < 256; x += 32) {
          ctx.fillRect(x, y + rowH * 0.56, 1.5, rowH * 0.42);
        }
      }
      // Garis tepi sudut menara tegas
      ctx.strokeStyle = 'rgba(71,85,105,0.32)';
      ctx.lineWidth = 4;
      ctx.strokeRect(0, 0, 256, 256);
    });
    tex.repeat.set(1, 3.2);
    return tex;
  });
}

/** Tekstur atap panel surya / kisi-kisi miring 45° ikonik Citicorp Center (256x256). */
export function getCrownLouverTexture(): THREE.CanvasTexture {
  return cached('v59-crown-louver', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 16) {
        ctx.fillStyle = y % 32 === 0 ? '#CBD5E1' : '#94A3B8';
        ctx.fillRect(0, y, 256, 6);
        ctx.fillStyle = 'rgba(30,41,59,0.22)';
        ctx.fillRect(0, y + 6, 256, 2);
      }
      for (let x = 0; x < 256; x += 64) {
        ctx.fillStyle = 'rgba(71,85,105,0.28)';
        ctx.fillRect(x, 0, 3, 256);
      }
    });
    tex.repeat.set(1, 1);
    return tex;
  });
}

/** Tekstur dinding baja struktur bertekstur halus untuk zoom sambungan baut/pelat las (256x256). */
export function getSteelGrainTexture(): THREE.CanvasTexture {
  return cached('v59-steel-grain', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5931);
      ctx.fillStyle = '#64748B';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 240; i++) {
        const y = rnd() * 256;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(226,232,240,0.08)' : 'rgba(15,23,42,0.12)';
        ctx.fillRect(0, y, 256, 1.5);
      }
      ctx.strokeStyle = 'rgba(30,41,59,0.28)';
      ctx.lineWidth = 3;
      ctx.strokeRect(2, 2, 252, 252);
    });
    tex.repeat.set(1, 1);
    return tex;
  });
}

/** Tekstur batu & bata hangat gereja tua (256x256). */
export function getChurchStoneTexture(): THREE.CanvasTexture {
  return cached('v59-church-stone', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5945);
      ctx.fillStyle = '#9E5A4C';
      ctx.fillRect(0, 0, 256, 256);
      const bh = 32;
      const bw = 64;
      for (let row = 0; row < 256 / bh; row++) {
        const ox = row % 2 === 0 ? 0 : bw * 0.5;
        for (let col = -1; col <= 256 / bw; col++) {
          const shade = Math.round((rnd() - 0.5) * 18);
          ctx.fillStyle = `rgb(${158 + shade},${90 + shade},${76 + shade})`;
          ctx.fillRect(col * bw + ox + 2, row * bh + 2, bw - 4, bh - 4);
        }
      }
      ctx.strokeStyle = 'rgba(235,226,216,0.25)';
      ctx.lineWidth = 2;
      for (let y = 0; y <= 256; y += bh) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
    });
    tex.repeat.set(2, 1.5);
    return tex;
  });
}

/** Tekstur jendela gedung konteks kota Manhattan minimalis (256x256). */
export function getCityBuildingTexture(): THREE.CanvasTexture {
  return cached('v59-city-bldg', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      ctx.fillStyle = '#DCE4EE';
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = 'rgba(100,116,139,0.28)';
      for (let y = 16; y < 248; y += 32) {
        for (let x = 16; x < 248; x += 32) {
          ctx.fillRect(x, y, 18, 18);
        }
      }
    });
    tex.repeat.set(1, 2);
    return tex;
  });
}
