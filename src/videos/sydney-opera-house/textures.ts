import * as THREE from 'three';

/**
 * Token warna & tekstur prosedural Episode 67 — Sydney Opera House
 * Standar Visual V3 World-First Stylized 3D.
 * Seluruh CanvasTexture dibatasi <= 256x256 agar sangat ringan untuk --gl=swangle.
 */
export const V67_COLORS = {
  // Langit biru cerah pelabuhan Sydney Australia
  skyDayTop: '#0E4E9E',
  skyDayMid: '#48A0E8',
  skyDayHorizon: '#DDF0FC',
  fogDay: '#CFE6F5',

  // Langit Golden Hour senja Sydney Harbour
  skyGoldTop: '#1E2D58',
  skyGoldMid: '#D96E3B',
  skyGoldHorizon: '#FFC985',
  fogGold: '#EBB785',

  // Perairan Sydney Harbour
  waterDay: '#0B6C9E',
  waterGold: '#2B5B7D',

  // Keramik putih-krem ikonik Sydney Opera House (1.056.006 ubin!)
  shellWhite: '#F4F1EA',
  shellCream: '#E5DEC9',
  shellInnerRib: '#D2CCC1',
  glassBronze: '#3B281A',
  glassWarmGlow: '#F5B663',

  // Podium granit Bennelong Point
  podiumGranite: '#C9B3A1',
  podiumWall: '#9A8473',
  seawallDark: '#6C645E',

  // Harbour Bridge & Skyline
  bridgeSteel: '#475569',
  bridgePylon: '#A8A29E',
  cityDay: '#94A3B8',
  cityGold: '#645A6B',

  // Visualisasi geometri & struktur
  warpRed: '#EF4444',
  sphereCyan: '#38BDF8',
  sphereDeep: '#0284C7',
  orangePeel: '#F97316',
  precastGrey: '#D1D5DB',
  precastShade: '#9CA3AF',
  cableGold: '#FACC15',
  cableAmber: '#F59E0B',
  lockGreen: '#10B981',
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

/** SkyDome siang biru cerah pelabuhan Sydney (256x256). */
export function getSydneySkyDayTexture(): THREE.CanvasTexture {
  return cached('v67-sky-day', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, 0, s);
        g.addColorStop(0.0, '#0B4691');
        g.addColorStop(0.28, '#3B95DF');
        g.addColorStop(0.47, '#A7DBF8');
        g.addColorStop(0.56, '#E8F4FC');
        g.addColorStop(0.68, '#7AB3D4');
        g.addColorStop(1.0, '#0C4C75');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);

        const sunG = ctx.createRadialGradient(s * 0.74, s * 0.24, 5, s * 0.74, s * 0.24, 72);
        sunG.addColorStop(0, 'rgba(255, 253, 238, 0.96)');
        sunG.addColorStop(0.24, 'rgba(255, 240, 195, 0.44)');
        sunG.addColorStop(1, 'rgba(255, 240, 195, 0)');
        ctx.fillStyle = sunG;
        ctx.fillRect(0, 0, s, s);
      },
      false
    )
  );
}

/** SkyDome senja Golden Hour Sydney Harbour (256x256). */
export function getSydneySkyGoldTexture(): THREE.CanvasTexture {
  return cached('v67-sky-gold', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, 0, s);
        g.addColorStop(0.0, '#19264C');
        g.addColorStop(0.26, '#5A3A60');
        g.addColorStop(0.44, '#D96C3C');
        g.addColorStop(0.54, '#FFC977');
        g.addColorStop(0.64, '#C47755');
        g.addColorStop(1.0, '#1E3552');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);

        const sunG = ctx.createRadialGradient(s * 0.28, s * 0.45, 5, s * 0.28, s * 0.45, 86);
        sunG.addColorStop(0, 'rgba(255, 245, 204, 0.96)');
        sunG.addColorStop(0.28, 'rgba(255, 178, 86, 0.56)');
        sunG.addColorStop(1, 'rgba(255, 140, 66, 0)');
        ctx.fillStyle = sunG;
        ctx.fillRect(0, 0, s, s);
      },
      false
    )
  );
}

/** Tekstur riak air laut biru Sydney Harbour (256x256). */
export function getHarbourWaterTexture(): THREE.CanvasTexture {
  const tex = cached('v67-harbour-water', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(6701);
      ctx.fillStyle = '#0D6E9E';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 120; i++) {
        const x = rand() * s;
        const y = rand() * s;
        const w = 16 + rand() * 44;
        const h = 2 + rand() * 4;
        ctx.fillStyle = rand() > 0.36 ? 'rgba(186, 230, 253, 0.28)' : 'rgba(8, 56, 86, 0.28)';
        ctx.fillRect(x, y, w, h);
      }
      for (let i = 0; i < 36; i++) {
        const x = rand() * s;
        const y = rand() * s;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.fillRect(x, y, 10 + rand() * 16, 2);
      }
    })
  );
  tex.repeat.set(9, 9);
  return tex;
}

/** Tekstur ubin keramik chevron putih-krem Sydney Opera House (256x256). */
export function getOperaTileTexture(): THREE.CanvasTexture {
  return cached('v67-opera-tiles', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(6702);
      ctx.fillStyle = '#F2EFE8';
      ctx.fillRect(0, 0, s, s);

      // Garis ubin chevron/rib diagonal khas cangkang Opera House
      const step = 32;
      for (let y = 0; y < s; y += step) {
        for (let x = 0; x < s; x += step) {
          ctx.fillStyle = rand() > 0.45 ? 'rgba(255, 255, 255, 0.52)' : 'rgba(218, 210, 194, 0.46)';
          ctx.fillRect(x, y, step, step);
          ctx.strokeStyle = 'rgba(162, 152, 138, 0.28)';
          ctx.lineWidth = 1.2;
          ctx.strokeRect(x, y, step, step);
        }
      }
      // Garis sambungan panel ubin utama (lids)
      ctx.strokeStyle = 'rgba(130, 122, 110, 0.34)';
      ctx.lineWidth = 2;
      for (let x = 0; x <= s; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, s);
        ctx.stroke();
      }
    })
  );
}

/** Tekstur granit hangat podium Bennelong Point (256x256). */
export function getPodiumGraniteTexture(): THREE.CanvasTexture {
  const tex = cached('v67-podium-granite', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(6703);
      ctx.fillStyle = '#C6B09E';
      ctx.fillRect(0, 0, s, s);
      // Garis paving granit persegi
      ctx.strokeStyle = 'rgba(92, 74, 62, 0.22)';
      ctx.lineWidth = 1.5;
      for (let y = 0; y <= s; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(s, y);
        ctx.stroke();
      }
      for (let x = 0; x <= s; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, s);
        ctx.stroke();
      }
      // Bintik mineral granit pink-abu khas Bennelong Point
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,244,234,0.22)' : 'rgba(84,64,54,0.18)';
        ctx.fillRect(rand() * s, rand() * s, 2.2, 2.2);
      }
    })
  );
  tex.repeat.set(3, 3);
  return tex;
}

/** Tekstur beton pracetak halus untuk segmen rusuk dalam (256x256). */
export function getPrecastRibTexture(): THREE.CanvasTexture {
  return cached('v67-precast-rib', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(6704);
      ctx.fillStyle = '#CFCBC2';
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 32) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(72,72,72,0.09)';
        ctx.fillRect(0, y, s, 32);
      }
      for (let i = 0; i < 380; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(70,74,80,0.20)' : 'rgba(255,255,255,0.20)';
        ctx.fillRect(rand() * s, rand() * s, 2, 2);
      }
    })
  );
}
