import * as THREE from 'three';

/**
 * Token warna & tekstur prosedural Episode 68 — Tragedi Jembatan Langit Hyatt Regency 1981
 * Standar Visual V3 World-First Stylized 3D Interior Arsitektur.
 * Seluruh CanvasTexture dibatasi <= 256x256 agar sangat ringan untuk --gl=swangle.
 */
export const V68_COLORS = {
  // Langit siang lembut terlihat di atas atap kaca skylight
  skyTop: '#3A89C9',
  skyHorizon: '#DCEEFB',
  fogAtrium: '#ECE4D8',

  // Arsitektur atrium hotel 1980-an mewah hangat (travertine / krem / perunggu)
  travertineMain: '#E6D9C6',
  travertineDark: '#C9B8A0',
  marbleFloor: '#EFEAE1',
  marbleVein: '#D6CCBC',
  marbleBorder: '#B49A74',
  bronzeDark: '#3E332A',
  bronzeTrim: '#8A6F4E',
  glassRail: '#BFDDF0',
  skylightGlass: '#C7E7FA',
  skylightFrame: '#475569',
  carpetDeck: '#8C3E3B', // Nuansa hangat arsitektural lantai jembatan (subtle)

  // Elemen struktur baja hero cutaway
  boxBeamOuter: '#3B4656',
  boxBeamInner: '#1E2530',
  boxBeamCutEdge: '#E2E8F0',
  boxBeamStress: '#EF4444',
  rodSteel: '#CBD5E1',
  rodHighlight: '#F1F5F9',
  nutSteel: '#94A3B8',
  nutSafe: '#10B981',
  nutDanger: '#EF4444',
  washerSteel: '#E2E8F0',

  // Indikator gaya & diagram teknis
  safeGreen: '#10B981',
  dangerRed: '#EF4444',
  warnAmber: '#F59E0B',
  blueprintBlue: '#0EA5E9',
  leafGreen: '#3F6A47',
  planterStone: '#D4C9BA',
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

function makeCanvasTexture(
  size: number,
  draw: (ctx: CanvasRenderingContext2D, s: number) => void,
  repeat = true
) {
  const safeSize = Math.min(size, 256);
  const c = document.createElement('canvas');
  c.width = c.height = safeSize;
  const ctx = c.getContext('2d')!;
  draw(ctx, safeSize);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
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

/** SkyDome lembut di atas atap kaca skylight atrium (256x256). */
export function getAtriumSkyTexture(): THREE.CanvasTexture {
  return cached('v68-atrium-sky', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, 0, s);
        g.addColorStop(0.0, '#2B7BC1');
        g.addColorStop(0.32, '#78BDE9');
        g.addColorStop(0.54, '#E0F1FC');
        g.addColorStop(0.75, '#EDE5D8');
        g.addColorStop(1.0, '#C8BCA8');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);

        // Glow matahari lembut menembus skylight
        const sun = ctx.createRadialGradient(s * 0.62, s * 0.22, 6, s * 0.62, s * 0.22, 76);
        sun.addColorStop(0, 'rgba(255, 252, 240, 0.94)');
        sun.addColorStop(0.3, 'rgba(255, 244, 214, 0.42)');
        sun.addColorStop(1, 'rgba(255, 244, 214, 0)');
        ctx.fillStyle = sun;
        ctx.fillRect(0, 0, s, s);

        // Awan tipis lembut
        ctx.fillStyle = 'rgba(255,255,255,0.46)';
        ctx.beginPath();
        ctx.ellipse(s * 0.28, s * 0.24, 38, 12, 0, 0, Math.PI * 2);
        ctx.ellipse(s * 0.34, s * 0.22, 26, 10, 0, 0, Math.PI * 2);
        ctx.ellipse(s * 0.78, s * 0.30, 32, 10, 0, 0, Math.PI * 2);
        ctx.fill();
      },
      false
    )
  );
}

/** Tekstur marmer krem lantai lobi hotel bersih (256x256, bukan grid putih polos). */
export function getLobbyMarbleTexture(): THREE.CanvasTexture {
  const tex = cached('v68-lobby-marble', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(6801);
      ctx.fillStyle = '#EFE9DF';
      ctx.fillRect(0, 0, s, s);

      // Ubin marmer besar bergantian nada krem hangat
      const tile = 64;
      for (let y = 0; y < s; y += tile) {
        for (let x = 0; x < s; x += tile) {
          const alt = ((x / tile) + (y / tile)) % 2 === 0;
          ctx.fillStyle = alt ? '#F3EEE6' : '#E8DFD1';
          ctx.fillRect(x, y, tile, tile);

          // Garis urat marmer tipis organik
          ctx.strokeStyle = alt ? 'rgba(182, 168, 148, 0.24)' : 'rgba(164, 148, 126, 0.26)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          const sy = y + rand() * tile;
          ctx.moveTo(x, sy);
          ctx.bezierCurveTo(
            x + tile * 0.35,
            sy + (rand() - 0.5) * 20,
            x + tile * 0.65,
            sy + (rand() - 0.5) * 22,
            x + tile,
            y + rand() * tile
          );
          ctx.stroke();

          // Garis nat emas/krem halus
          ctx.strokeStyle = 'rgba(165, 144, 114, 0.34)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x, y, tile, tile);
        }
      }
      // Inlay berlian kecil di sudut pertemuan ubin
      ctx.fillStyle = '#B89E77';
      for (let y = 0; y <= s; y += tile) {
        for (let x = 0; x <= s; x += tile) {
          ctx.beginPath();
          ctx.moveTo(x, y - 4);
          ctx.lineTo(x + 4, y);
          ctx.lineTo(x, y + 4);
          ctx.lineTo(x - 4, y);
          ctx.closePath();
          ctx.fill();
        }
      }
    })
  );
  tex.repeat.set(5, 5);
  return tex;
}

/** Tekstur dinding batu travertine krem hangat (256x256). */
export function getTravertineTexture(): THREE.CanvasTexture {
  const tex = cached('v68-travertine', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(6802);
      ctx.fillStyle = '#E4D6C1';
      ctx.fillRect(0, 0, s, s);

      // Pita horizontal khas batu travertine
      for (let y = 0; y < s; y += 8) {
        const shade = rand() > 0.5 ? 'rgba(255, 248, 236, 0.22)' : 'rgba(168, 148, 120, 0.16)';
        ctx.fillStyle = shade;
        ctx.fillRect(0, y, s, 4 + rand() * 5);
      }

      // Garis blok panel arsitektur
      ctx.strokeStyle = 'rgba(130, 112, 88, 0.26)';
      ctx.lineWidth = 1.5;
      for (let y = 0; y <= s; y += 64) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(s, y);
        ctx.stroke();
      }
      for (let x = 0; x <= s; x += 128) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, s);
        ctx.stroke();
      }

      // Pori batu halus
      for (let i = 0; i < 360; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(116,96,72,0.14)' : 'rgba(255,250,242,0.14)';
        ctx.fillRect(rand() * s, rand() * s, 2 + rand() * 3, 1.5);
      }
    })
  );
  tex.repeat.set(3, 2);
  return tex;
}

/** Tekstur batang baja berulir (threaded rod) kontras tinggi (128x256). */
export function getThreadedRodTexture(): THREE.CanvasTexture {
  const tex = cached('v68-threaded-rod', () =>
    makeCanvasTexture(128, (ctx, s) => {
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(0, 0, s, s);
      const step = 12;
      for (let y = 0; y < s; y += step) {
        ctx.fillStyle = '#64748B';
        ctx.fillRect(0, y, s, 4);
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(0, y + 4, s, 3);
      }
    })
  );
  tex.repeat.set(1, 5);
  return tex;
}

/** Tekstur baja sikat (brushed steel) untuk balok kotak (256x256). */
export function getSteelPlateTexture(): THREE.CanvasTexture {
  return cached('v68-steel-plate', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(6803);
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 2) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(226,232,240,0.08)' : 'rgba(15,23,42,0.10)';
        ctx.fillRect(0, y, s, 2);
      }
      // Garis las halus tepi pelat
      ctx.strokeStyle = 'rgba(203,213,225,0.22)';
      ctx.lineWidth = 3;
      ctx.strokeRect(4, 4, s - 8, s - 8);
    })
  );
}

/** Tekstur blueprint arsitektur/struktur halus untuk tampilan aturan emas Scene 5 (256x256). */
export function getBlueprintGridTexture(): THREE.CanvasTexture {
  const tex = cached('v68-blueprint', () =>
    makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#0C4A6E';
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.22)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= s; i += 16) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, s);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(s, i);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
      ctx.lineWidth = 1.6;
      for (let i = 0; i <= s; i += 64) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, s);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(s, i);
        ctx.stroke();
      }
    })
  );
  tex.repeat.set(2, 2);
  return tex;
}
