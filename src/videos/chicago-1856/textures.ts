import * as THREE from 'three';

/**
 * Token warna & tekstur prosedural Episode 64 — Raising of Chicago 1856
 * Standar Visual V3 World-First Stylized 3D.
 * Seluruh CanvasTexture dibatasi <= 256x256 agar sangat ringan untuk --gl=swangle.
 */
export const V64_COLORS = {
  // Langit mendung-hangat 1850-an -> sore cerah modern
  skyOvercastTop: '#4A5D73',
  skyOvercastMid: '#8EA1B2',
  skyOvercastHorizon: '#D9D3C7',
  fogOvercast: '#C8C5BC',

  skyClearTop: '#1F64B3',
  skyClearMid: '#68B2EC',
  skyClearHorizon: '#FBE6C2',
  fogClear: '#D9E8F2',

  // Air Danau Michigan & genangan lumpur rawa
  swampWater: '#4B3F2F',
  mudPuddle: '#5C4B36',
  lakeDark: '#1E4E6E',
  lakeClear: '#2B7BA8',
  drainWaterBlue: '#38BDF8',

  // Tanah berlapis (cutaway terbuka penuh)
  swampSoilTop: '#4A3D2E',
  clayLayer: '#6E553D',
  sandLayer: '#9B8263',
  bedrockLayer: '#5A5D63',
  fillEarth: '#9E7B56',
  fillGravel: '#8A8479',

  // Bangunan kota Chicago klasik abad ke-19
  hotelBrick: '#9E4332',
  hotelBrickDark: '#7C3225',
  hotelTrimCream: '#E8DEC8',
  hotelCornice: '#D8CEB6',
  hotelRoof: '#4A4644',
  windowDark: '#2A3340',
  windowWarm: '#FFE08A',
  windowWarmGlow: '#FBBF24',

  neighborWallA: '#A65E46',
  neighborWallB: '#B89B7A',
  neighborWallC: '#8E6B58',
  neighborWallD: '#7D6A5E',

  // Jalan batu, pipa drainase, fondasi baru, dongkrak sekrup
  cobbleNew: '#8E8B82',
  cobbleOld: '#5D554B',
  sidewalkStone: '#C7BFB0',
  pipeConcrete: '#9BA3AD',
  pipeDark: '#525B66',
  foundationStone: '#C9C1B0',

  timberBeam: '#8C5B32',
  timberDark: '#633F20',
  jackSteel: '#B8C2CC',
  jackThread: '#6B7785',
  jackBase: '#3E4854',
  jackGold: '#F59E0B',

  // Aksen UI / indikator teknik 3D
  amberGold: '#F59E0B',
  arrowGold: '#FACC15',
  dangerRed: '#EF4444',
  safeGreen: '#10B981',
  infoBlue: '#0EA5E9',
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

/** SkyDome mendung-hangat Chicago 1850-an (256x256). */
export function getChicagoSkyOvercastTexture(): THREE.CanvasTexture {
  return cached('v64-sky-overcast', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, 0, s);
        g.addColorStop(0.0, '#3C4E63');
        g.addColorStop(0.28, '#7A8EA1');
        g.addColorStop(0.47, '#B8C1C9');
        g.addColorStop(0.54, '#DDD6C8');
        g.addColorStop(0.64, '#ABA393');
        g.addColorStop(1.0, '#5B5951');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);

        const sunG = ctx.createRadialGradient(s * 0.68, s * 0.34, 4, s * 0.68, s * 0.34, 72);
        sunG.addColorStop(0, 'rgba(255, 240, 210, 0.55)');
        sunG.addColorStop(0.35, 'rgba(235, 218, 192, 0.25)');
        sunG.addColorStop(1, 'rgba(235, 218, 192, 0)');
        ctx.fillStyle = sunG;
        ctx.fillRect(0, 0, s, s);
      },
      false
    )
  );
}

/** SkyDome sore cerah modern Chicago (256x256). */
export function getChicagoSkyClearTexture(): THREE.CanvasTexture {
  return cached('v64-sky-clear', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, 0, s);
        g.addColorStop(0.0, '#1D5BA8');
        g.addColorStop(0.28, '#5DA8E8');
        g.addColorStop(0.46, '#BCE0FA');
        g.addColorStop(0.54, '#FDE8C4');
        g.addColorStop(0.64, '#C8D4DE');
        g.addColorStop(1.0, '#5E7C94');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);

        const sunG = ctx.createRadialGradient(s * 0.74, s * 0.38, 6, s * 0.74, s * 0.38, 86);
        sunG.addColorStop(0, 'rgba(255, 250, 224, 0.96)');
        sunG.addColorStop(0.3, 'rgba(255, 220, 150, 0.48)');
        sunG.addColorStop(1, 'rgba(255, 220, 150, 0)');
        ctx.fillStyle = sunG;
        ctx.fillRect(0, 0, s, s);
      },
      false
    )
  );
}

/** Tekstur dinding bata merah-cokelat klasik hotel abad ke-19 (256x256). */
export function getClassicBrickTexture(): THREE.CanvasTexture {
  return cached('v64-classic-brick', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#C9BDAE'; // mortar krem kusam
      ctx.fillRect(0, 0, s, s);
      const rnd = mulberry32(6401);
      const rowH = 16;
      const brickW = 32;
      for (let r = 0; r < s / rowH; r++) {
        const y = r * rowH;
        const ox = (r % 2) * 16;
        for (let c = -1; c < s / brickW + 1; c++) {
          const d = Math.round((rnd() - 0.5) * 24);
          ctx.fillStyle = `rgb(${158 + d}, ${68 + Math.round(d * 0.55)}, ${50 + Math.round(d * 0.45)})`;
          ctx.fillRect(c * brickW + ox + 1, y + 1, brickW - 2, rowH - 2);
        }
      }
      // Sedikit patina gelap di bawah garis
      ctx.fillStyle = 'rgba(35, 20, 16, 0.08)';
      for (let y = 0; y < s; y += 64) {
        ctx.fillRect(0, y, s, 8);
      }
    });
    tex.repeat.set(3, 2);
    return tex;
  });
}

/** Tekstur bata kusam bangunan tetangga Chicago abad 19 (256x256). */
export function getNeighborBrickTexture(): THREE.CanvasTexture {
  return cached('v64-neighbor-brick', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#BEB6A9';
      ctx.fillRect(0, 0, s, s);
      const rnd = mulberry32(6402);
      const rowH = 16;
      const brickW = 32;
      for (let r = 0; r < s / rowH; r++) {
        const ox = (r % 2) * 16;
        for (let c = -1; c < 9; c++) {
          const d = Math.round((rnd() - 0.5) * 22);
          ctx.fillStyle = `rgb(${168 + d}, ${134 + d}, ${116 + d})`;
          ctx.fillRect(c * brickW + ox + 1, r * rowH + 1, brickW - 2, rowH - 2);
        }
      }
    });
    tex.repeat.set(2, 2);
    return tex;
  });
}

/** Tekstur jalan batu bulat / cobblestone abad 19 (256x256). */
export function getCobblestoneRoadTexture(): THREE.CanvasTexture {
  return cached('v64-cobblestone', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#565048';
      ctx.fillRect(0, 0, s, s);
      const rnd = mulberry32(6403);
      const rowH = 16;
      const colW = 24;
      for (let r = 0; r < s / rowH; r++) {
        const ox = (r % 2) * 12;
        for (let c = -1; c < s / colW + 1; c++) {
          const d = Math.round((rnd() - 0.5) * 26);
          ctx.fillStyle = `rgb(${132 + d}, ${126 + d}, ${116 + d})`;
          ctx.fillRect(c * colW + ox + 1.5, r * rowH + 1.5, colW - 3, rowH - 3);
        }
      }
    });
    tex.repeat.set(6, 4);
    return tex;
  });
}

/** Tekstur tanah rawa & lumpur untuk potongan melintang cutaway (256x256). */
export function getSoilCutawayTexture(): THREE.CanvasTexture {
  return cached('v64-soil-cutaway', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      const g = ctx.createLinearGradient(0, 0, 0, s);
      g.addColorStop(0.0, '#463A2C');
      g.addColorStop(0.35, '#5D4834');
      g.addColorStop(0.7, '#755D44');
      g.addColorStop(1.0, '#4F4942');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);

      const rnd = mulberry32(6404);
      for (let i = 0; i < 240; i++) {
        const x = rnd() * s;
        const y = rnd() * s;
        const rad = 1.5 + rnd() * 5.5;
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(38, 28, 18, 0.32)' : 'rgba(165, 138, 102, 0.28)';
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      // Garis stratifikasi tanah tipis
      ctx.fillStyle = 'rgba(28, 22, 16, 0.2)';
      for (let y = 24; y < s; y += 38) {
        ctx.fillRect(0, y, s, 3);
      }
    });
    tex.repeat.set(3, 1);
    return tex;
  });
}

/** Tekstur timbunan tanah baru +3m (lebih terang & padat berpasir-kerikil). */
export function getFillSoilTexture(): THREE.CanvasTexture {
  return cached('v64-fill-soil', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#9D7A54';
      ctx.fillRect(0, 0, s, s);
      const rnd = mulberry32(6405);
      for (let i = 0; i < 220; i++) {
        const x = rnd() * s;
        const y = rnd() * s;
        const w = 3 + rnd() * 9;
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(218, 186, 146, 0.35)' : 'rgba(92, 66, 40, 0.3)';
        ctx.fillRect(x, y, w, 2.5 + rnd() * 3.5);
      }
      ctx.fillStyle = 'rgba(120, 110, 96, 0.22)';
      ctx.fillRect(0, 0, s, 18);
    });
    tex.repeat.set(4, 1);
    return tex;
  });
}

/** Tekstur dinding fondasi batu kapur baru yang kokoh (256x256). */
export function getStoneFoundationTexture(): THREE.CanvasTexture {
  return cached('v64-stone-foundation', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#8F8A7F';
      ctx.fillRect(0, 0, s, s);
      const rnd = mulberry32(6406);
      const rowH = 32;
      const blockW = 64;
      for (let r = 0; r < s / rowH; r++) {
        const ox = (r % 2) * 32;
        for (let c = -1; c < 5; c++) {
          const d = Math.round((rnd() - 0.5) * 20);
          ctx.fillStyle = `rgb(${198 + d}, ${190 + d}, ${174 + d})`;
          ctx.fillRect(c * blockW + ox + 2, r * rowH + 2, blockW - 4, rowH - 4);
        }
      }
    });
    tex.repeat.set(3, 1);
    return tex;
  });
}

/** Tekstur balok kayu ek penopang (cribbing) di atas dongkrak sekrup (256x256). */
export function getTimberBeamTexture(): THREE.CanvasTexture {
  return cached('v64-timber-beam', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#8A5A32';
      ctx.fillRect(0, 0, s, s);
      const rnd = mulberry32(6407);
      for (let y = 0; y < s; y += 6) {
        const d = Math.round((rnd() - 0.5) * 22);
        ctx.fillStyle = `rgb(${132 + d}, ${86 + Math.round(d * 0.7)}, ${48 + Math.round(d * 0.5)})`;
        ctx.fillRect(0, y, s, 4);
      }
    });
    tex.repeat.set(2, 1);
    return tex;
  });
}

/** Tekstur ulir dongkrak sekrup metalik untuk silinder vertikal (256x256). */
export function getScrewThreadTexture(): THREE.CanvasTexture {
  return cached('v64-screw-thread', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#AEB8C2';
      ctx.fillRect(0, 0, s, s);
      // Garis spiral/horizontal ulir sekrup berirama tegas
      for (let y = 0; y < s; y += 16) {
        ctx.fillStyle = '#4B5563';
        ctx.fillRect(0, y, s, 6);
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(0, y + 6, s, 4);
        ctx.fillStyle = '#7C8794';
        ctx.fillRect(0, y + 10, s, 6);
      }
    });
    tex.repeat.set(1, 3);
    return tex;
  });
}

/** Tekstur pipa beton pembuangan modern dengan sambungan cincin (256x256). */
export function getConcretePipeTexture(): THREE.CanvasTexture {
  return cached('v64-concrete-pipe', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#9BA3AD';
      ctx.fillRect(0, 0, s, s);
      const rnd = mulberry32(6408);
      for (let i = 0; i < 160; i++) {
        const d = Math.round((rnd() - 0.5) * 20);
        ctx.fillStyle = `rgba(${145 + d}, ${152 + d}, ${160 + d}, 0.45)`;
        ctx.fillRect(rnd() * s, rnd() * s, 8 + rnd() * 14, 4 + rnd() * 8);
      }
      ctx.fillStyle = 'rgba(55, 65, 81, 0.35)';
      ctx.fillRect(0, 0, s, 10);
      ctx.fillRect(0, s / 2 - 5, s, 10);
    });
    tex.repeat.set(4, 1);
    return tex;
  });
}
