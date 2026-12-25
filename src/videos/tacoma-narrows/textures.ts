import * as THREE from 'three';

/** Token warna V2 Episode 58 — Studio terang-modern bersih, baja Tacoma 1940, laut Puget Sound, aksen aerodinamis. */
export const V58_COLORS = {
  skyTop: '#BFDDF6',
  skyMid: '#EDF4FC',
  skyHorizon: '#F9F4EC',
  fog: '#ECF4FC',

  floorStudio: '#EEF3F8',
  plinth: '#CBD5E1',
  plinthDark: '#94A3B8',

  // Air laut Puget Sound
  waterSurface: '#0EA5E9',
  waterDeep: '#0369A1',
  waterFoam: '#E0F2FE',

  // Tebing pesisir diorama
  coastTop: '#5E8C61',
  coastRock: '#6B7280',
  coastSoil: '#8B7355',

  // Baja Jembatan Tacoma 1940 (abu kebiruan industrial khas foto arsip)
  steelTower: '#475569',
  steelTowerLight: '#64748B',
  steelTowerDark: '#334155',
  steelGirder: '#3B4859',
  steelGirderTrim: '#1E293B',
  steelCable: '#273240',
  steelCableSnap: '#EF4444',

  // Beton & aspal jalan dek
  deckAsphalt: '#4B5563',
  deckConcrete: '#CBD5E1',
  deckLane: '#F8FAFC',
  deckYellow: '#FACC15',

  // Baja modern aerodinamis (cerah bersih perak-putih arsitektural)
  modernSteel: '#E2E8F0',
  modernSteelTrim: '#64748B',
  modernDeck: '#334155',
  modernTower: '#F1F5F9',

  // Aksen aliran angin & gaya
  windBlue: '#0284C7',
  windCyan: '#38BDF8',
  vortexRed: '#EF4444',
  vortexDark: '#DC2626',
  flowGreen: '#10B981',
  flowGreenBright: '#22C55E',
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

/** Latar studio terang gradien bersih (256x256). */
export function getSkyTexture(): THREE.CanvasTexture {
  return cached('v58-sky', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#B9DAF6');
      g.addColorStop(0.58, '#ECF4FC');
      g.addColorStop(1, '#FAF4EB');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      const rnd = mulberry32(5801);
      for (let i = 0; i < 36; i++) {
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

/** Lantai studio arsitektur grid halus (256x256). */
export function getStudioFloorTexture(): THREE.CanvasTexture {
  return cached('v58-studio-floor', () => {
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
    tex.repeat.set(10, 10);
    return tex;
  });
}

/** Tekstur permukaan air laut tenang dengan riak tipis (256x256). */
export function getWaterTexture(): THREE.CanvasTexture {
  return cached('v58-water', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5820);
      ctx.fillStyle = '#0C87C8';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 60; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(186,230,253,0.16)' : 'rgba(3,105,161,0.18)';
        ctx.beginPath();
        ctx.ellipse(rnd() * 256, rnd() * 256, 18 + rnd() * 34, 3 + rnd() * 5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(224,242,254,0.22)';
      ctx.lineWidth = 1.5;
      for (let y = 16; y < 256; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= 256; x += 32) {
          ctx.lineTo(x, y + Math.sin((x / 256) * Math.PI * 4 + y) * 3.5);
        }
        ctx.stroke();
      }
    });
    tex.repeat.set(3, 2);
    return tex;
  });
}

/** Tekstur baja pelat paku keling untuk dinding girder Tacoma 1940 (256x256). */
export function getSteelPlateTexture(): THREE.CanvasTexture {
  return cached('v58-steel-plate', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5834);
      ctx.fillStyle = '#404E61';
      ctx.fillRect(0, 0, 256, 256);

      // Panel baja vertikal
      for (let x = 0; x < 256; x += 64) {
        const shade = Math.round((rnd() - 0.5) * 14);
        ctx.fillStyle = `rgb(${64 + shade}, ${78 + shade}, ${97 + shade})`;
        ctx.fillRect(x + 2, 2, 60, 252);
        ctx.strokeStyle = 'rgba(15,23,42,0.45)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, 1, 62, 254);

        // Baris paku keling (rivets)
        ctx.fillStyle = 'rgba(203,213,225,0.34)';
        for (let y = 16; y < 256; y += 24) {
          ctx.beginPath();
          ctx.arc(x + 8, y, 2, 0, Math.PI * 2);
          ctx.arc(x + 56, y, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Garis pengaku horizontal atas-bawah
      ctx.fillStyle = 'rgba(30,41,59,0.45)';
      ctx.fillRect(0, 0, 256, 12);
      ctx.fillRect(0, 244, 256, 12);
    });
    tex.repeat.set(3, 1);
    return tex;
  });
}

/** Tekstur aspal jalan dek jembatan dengan marka ganda kuning (256x256). */
export function getRoadDeckTexture(): THREE.CanvasTexture {
  return cached('v58-road-deck', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5844);
      ctx.fillStyle = '#47515F';
      ctx.fillRect(0, 0, 256, 256);

      // Butiran aspal
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(226,232,240,0.08)' : 'rgba(15,23,42,0.16)';
        ctx.fillRect(rnd() * 256, rnd() * 256, 2, 2);
      }

      // Garis tepi putih
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(0, 14, 256, 10);
      ctx.fillRect(0, 232, 256, 10);

      // Marka tengah kuning putus-putus
      ctx.fillStyle = '#FACC15';
      for (let x = 12; x < 256; x += 64) {
        ctx.fillRect(x, 122, 36, 12);
      }
    });
    tex.repeat.set(1, 1);
    return tex;
  });
}

/** Tekstur penampang potongan beton bertulang (cross-section) (256x256). */
export function getCrossSectionConcreteTexture(): THREE.CanvasTexture {
  return cached('v58-concrete-cut', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(5855);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(0, 0, 256, 256);
      // Agregat halus
      for (let i = 0; i < 160; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(100,116,139,0.28)' : 'rgba(255,255,255,0.28)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 1.5 + rnd() * 4, 0, Math.PI * 2);
        ctx.fill();
      }
      // Garis arsiran diagonal tipis penampang teknik
      ctx.strokeStyle = 'rgba(71,85,105,0.18)';
      ctx.lineWidth = 2;
      for (let i = -256; i < 512; i += 28) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + 256, 256);
        ctx.stroke();
      }
    });
    tex.repeat.set(2, 1);
    return tex;
  });
}

/** Tekstur alas plinth arsitektur terang bersih (256x256). */
export function getPlinthTopTexture(): THREE.CanvasTexture {
  return cached('v58-plinth-top', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      ctx.fillStyle = '#E8EDF2';
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = 'rgba(148,163,184,0.38)';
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
    tex.repeat.set(3, 2);
    return tex;
  });
}
