import * as THREE from 'three';

/**
 * Token warna Episode 63 — Kubah Raksasa Florence (Santa Maria del Fiore / Brunelleschi)
 * Standar Visual V3 World-First Stylized 3D.
 * Seluruh CanvasTexture dibatasi <= 256x256 agar sangat ringan untuk --gl=swangle.
 */
export const V63_COLORS = {
  // Langit biru hangat Tuscany -> Golden Hour senja Florence
  skyDayTop: '#2462AE',
  skyDayMid: '#68ADE8',
  skyDayHorizon: '#E8EEF2',
  fogDay: '#D9E8F2',

  skyGoldTop: '#24365F',
  skyGoldMid: '#D87C4C',
  skyGoldHorizon: '#FBC986',
  fogGold: '#ECC090',

  // Lanskap & perbukitan hijau Italia
  groundBase: '#B7AA91',
  hillNear: '#6B8C4F',
  hillFar: '#829A73',
  cypressDark: '#2E5430',
  cypressMid: '#3E6B3A',
  trunkBrown: '#694933',

  // Bangunan Renaissance kota Florence
  cityWallCream: '#E8DAC2',
  cityWallOchre: '#DFBF93',
  cityWallTerracotta: '#D4A588',
  cityRoofTile: '#BF5838',
  cityRoofDark: '#9E442A',
  windowDark: '#3E4652',

  // Katedral Santa Maria del Fiore (marmer putih-hijau tua-merah muda)
  marbleWhite: '#F3EEE4',
  marbleWarm: '#E5DCCB',
  marbleGreen: '#2E4E42',
  marblePink: '#C58A7D',
  marbleTrim: '#D7CEBE',

  // Kubah Duomo Brunelleschi (terakota bata & rusuk marmer putih)
  domeTerracotta: '#C35432',
  domeTerracottaDark: '#A03F24',
  domeInnerBrick: '#AE7657',
  domeCavityDark: '#422B22',
  ribWhite: '#F6F2EA',
  lanternMarble: '#F4EFE5',
  lanternGold: '#F59E0B',

  // Material konstruksi & indikator teknik
  scaffoldWood: '#A16D3F',
  chainStone: '#94A3B8',
  chainGold: '#FBBF24',
  chainWood: '#92400E',
  brickHoriz: '#C95A36',
  brickHorizAlt: '#B64C2C',
  brickVert: '#E69C3A', // highlight hangat bata pengunci vertikal (spina di pesce)
  mortar: '#D5C7B2',

  dangerRed: '#EF4444',
  safeGreen: '#10B981',
  amberGold: '#F59E0B',
  infoBlue: '#0284C7',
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

/** SkyDome siang biru hangat Tuscany (256x256). */
export function getFlorenceSkyDayTexture(): THREE.CanvasTexture {
  return cached('v63-sky-day', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, 0, s);
        g.addColorStop(0.0, '#225EA8');
        g.addColorStop(0.28, '#62A8E4');
        g.addColorStop(0.47, '#B8DDF7');
        g.addColorStop(0.55, '#F0EDE6');
        g.addColorStop(0.64, '#CAD6B8');
        g.addColorStop(1.0, '#728F5A');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);

        const sunG = ctx.createRadialGradient(s * 0.72, s * 0.27, 4, s * 0.72, s * 0.27, 74);
        sunG.addColorStop(0, 'rgba(255, 251, 232, 0.96)');
        sunG.addColorStop(0.25, 'rgba(255, 235, 185, 0.44)');
        sunG.addColorStop(1, 'rgba(255, 235, 185, 0)');
        ctx.fillStyle = sunG;
        ctx.fillRect(0, 0, s, s);
      },
      false
    )
  );
}

/** SkyDome Golden Hour sore keemasan Florence (256x256). */
export function getFlorenceSkyGoldTexture(): THREE.CanvasTexture {
  return cached('v63-sky-gold', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, 0, s);
        g.addColorStop(0.0, '#1D325B');
        g.addColorStop(0.26, '#74567F');
        g.addColorStop(0.42, '#DE7749');
        g.addColorStop(0.51, '#F9BA70');
        g.addColorStop(0.58, '#FDE0A6');
        g.addColorStop(0.68, '#A67A59');
        g.addColorStop(1.0, '#4E513A');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);

        const sunG = ctx.createRadialGradient(s * 0.28, s * 0.46, 5, s * 0.28, s * 0.46, 86);
        sunG.addColorStop(0, 'rgba(255, 245, 200, 0.98)');
        sunG.addColorStop(0.32, 'rgba(253, 174, 92, 0.62)');
        sunG.addColorStop(1, 'rgba(253, 174, 92, 0)');
        ctx.fillStyle = sunG;
        ctx.fillRect(0, 0, s, s);
      },
      false
    )
  );
}

/** Tekstur marmer polikrom khas Katedral Santa Maria del Fiore (putih, hijau tua Prato, aksen merah muda). */
export function getFlorentineMarbleTexture(): THREE.CanvasTexture {
  return cached('v63-florentine-marble', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      // Dasar marmer putih Carrara hangat
      ctx.fillStyle = '#F3EEE4';
      ctx.fillRect(0, 0, s, s);

      // Bingkai garis hijau tua Prato horizontal
      ctx.fillStyle = '#2F5044';
      ctx.fillRect(0, 10, s, 14);
      ctx.fillRect(0, 34, s, 6);
      ctx.fillRect(0, s - 24, s, 14);
      ctx.fillRect(0, s - 42, s, 6);
      ctx.fillRect(0, 120, s, 10);

      // Panel geometris persegi panjang vertikal ala Renaissance Florence
      for (let i = 0; i < 4; i++) {
        const x = i * 64;
        // Bingkai luar hijau tua
        ctx.strokeStyle = '#2E4E42';
        ctx.lineWidth = 6;
        ctx.strokeRect(x + 8, 52, 48, 56);
        ctx.strokeRect(x + 8, 142, 48, 60);
        // Garis tipis merah muda Maremma di dalam panel
        ctx.strokeStyle = '#C48A7C';
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 15, 59, 34, 42);
        ctx.strokeRect(x + 15, 149, 34, 46);
        // Isian marmer putih krem terang
        ctx.fillStyle = '#ECE4D6';
        ctx.fillRect(x + 19, 63, 26, 34);
        ctx.fillRect(x + 19, 153, 26, 38);
      }

      // Garis blok batu sangat halus
      ctx.fillStyle = 'rgba(130, 120, 104, 0.14)';
      for (let y = 0; y < s; y += 16) {
        ctx.fillRect(0, y, s, 1);
      }
    });
    tex.repeat.set(2, 1);
    return tex;
  });
}

/** Tekstur atap bata terakota Kubah Duomo Florence (256x256). */
export function getTerracottaTileTexture(): THREE.CanvasTexture {
  return cached('v63-terracotta-tile', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#C25231';
      ctx.fillRect(0, 0, s, s);
      const rnd = mulberry32(6301);

      // Lajur genteng terakota vertikal
      for (let x = 0; x < s; x += 16) {
        const d = Math.round((rnd() - 0.5) * 18);
        ctx.fillStyle = `rgb(${194 + d}, ${82 + Math.round(d * 0.6)}, ${49 + Math.round(d * 0.4)})`;
        ctx.fillRect(x, 0, 13, s);
        ctx.fillStyle = 'rgba(84, 28, 16, 0.28)';
        ctx.fillRect(x + 13, 0, 3, s);
        ctx.fillStyle = 'rgba(248, 180, 140, 0.18)';
        ctx.fillRect(x + 2, 0, 2, s);
      }

      // Garis susunan genteng horizontal
      for (let y = 0; y < s; y += 24) {
        ctx.fillStyle = 'rgba(72, 22, 12, 0.28)';
        ctx.fillRect(0, y, s, 3);
      }
    });
    tex.repeat.set(3, 3);
    return tex;
  });
}

/** Tekstur dinding bata tulang ikan (herringbone / spina di pesce) untuk shell dalam kubah. */
export function getHerringboneBrickTexture(): THREE.CanvasTexture {
  return cached('v63-herringbone', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      // Mortar hangat
      ctx.fillStyle = '#CBB9A1';
      ctx.fillRect(0, 0, s, s);
      const rnd = mulberry32(6302);
      const rowH = 16;
      const brickW = 30;
      const vertW = 12;

      for (let r = 0; r < s / rowH; r++) {
        const y = r * rowH;
        const offset = (r % 4) * 18;
        let x = -32 + offset;
        let idx = 0;
        while (x < s + 32) {
          if (idx % 4 === 3) {
            // Bata vertikal pengunci
            ctx.fillStyle = '#D9863B';
            ctx.fillRect(x + 1, y - rowH + 1, vertW - 2, rowH * 2 - 2);
            x += vertW;
          } else {
            const v = Math.round((rnd() - 0.5) * 20);
            ctx.fillStyle = `rgb(${182 + v}, ${96 + Math.round(v * 0.5)}, ${62 + Math.round(v * 0.4)})`;
            ctx.fillRect(x + 1, y + 1, brickW - 2, rowH - 2);
            x += brickW;
          }
          idx++;
        }
      }
    });
    tex.repeat.set(3, 3);
    return tex;
  });
}

/** Tekstur lantai batu Piazza del Duomo Florence (256x256). */
export function getPiazzaStoneTexture(): THREE.CanvasTexture {
  return cached('v63-piazza-stone', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#C9BFA9';
      ctx.fillRect(0, 0, s, s);
      const rnd = mulberry32(6303);
      for (let r = 0; r < 8; r++) {
        const ox = r % 2 === 0 ? 0 : 16;
        for (let c = -1; c < 9; c++) {
          const d = Math.round((rnd() - 0.5) * 20);
          ctx.fillStyle = `rgb(${198 + d}, ${188 + d}, ${166 + d})`;
          ctx.fillRect(c * 32 + ox + 1, r * 32 + 1, 30, 30);
        }
      }
    });
    tex.repeat.set(16, 16);
    return tex;
  });
}
