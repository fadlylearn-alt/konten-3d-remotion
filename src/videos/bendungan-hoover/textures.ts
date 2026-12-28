import * as THREE from 'three';

/**
 * Token warna & tekstur prosedural Episode 66 — Bendungan Hoover 1931
 * Standar Visual V3 World-First Stylized 3D.
 * Seluruh CanvasTexture dibatasi <= 256x256 agar sangat ringan untuk --gl=swangle.
 */
export const V66_COLORS = {
  // Langit biru gurun Nevada-Arizona cerah
  skyDayTop: '#1658A8',
  skyDayMid: '#56A4E6',
  skyDayHorizon: '#DCEAF5',
  fogDay: '#D2E2EC',

  // Langit Golden Hour senja Black Canyon
  skyGoldTop: '#24345E',
  skyGoldMid: '#D87544',
  skyGoldHorizon: '#FBC27E',
  fogGold: '#E8B27D',

  // Tebing batu terakota / cokelat kemerahan Black Canyon
  canyonTerracotta: '#A55336',
  canyonRedRock: '#8A3F29',
  canyonDark: '#5A2B1D',
  canyonSand: '#C98A5F',
  canyonGoldTint: '#8F4830',

  // Air Danau Mead & Sungai Colorado
  lakeMeadDay: '#0F6B96',
  lakeMeadGold: '#2B5B78',
  riverDay: '#187B9C',
  riverGold: '#356078',

  // Beton ikonik Bendungan Hoover (krem-abu)
  damConcrete: '#D2CBBF',
  damConcreteDark: '#9E978B',
  damConcreteShade: '#7B756C',
  intakeTower: '#E0DAD0',
  crestRoad: '#43474E',

  // Efek termal panas hidrasi & pendingin es & grouting
  heatCoreRed: '#DC2626',
  heatGlowOrange: '#F97316',
  heatAmber: '#FBBF24',
  crackDark: '#1F1210',
  iceBlue: '#38BDF8',
  iceCyan: '#7DD3FC',
  iceDeep: '#0284C7',
  pipeSteel: '#64748B',
  stableGreen: '#10B981',
  groutGoldGrey: '#CBD5E1',
  groutGlow: '#FDE68A',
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

/** SkyDome siang biru gurun Nevada-Arizona (256x256). */
export function getHooverSkyDayTexture(): THREE.CanvasTexture {
  return cached('v66-sky-day', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, 0, s);
        g.addColorStop(0.0, '#134E9B');
        g.addColorStop(0.28, '#4697DE');
        g.addColorStop(0.47, '#A7D8F5');
        g.addColorStop(0.56, '#E8EFF2');
        g.addColorStop(0.66, '#D6B79A');
        g.addColorStop(1.0, '#7B462F');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);

        const sunG = ctx.createRadialGradient(s * 0.72, s * 0.25, 4, s * 0.72, s * 0.25, 72);
        sunG.addColorStop(0, 'rgba(255, 252, 232, 0.96)');
        sunG.addColorStop(0.25, 'rgba(255, 236, 185, 0.42)');
        sunG.addColorStop(1, 'rgba(255, 236, 185, 0)');
        ctx.fillStyle = sunG;
        ctx.fillRect(0, 0, s, s);
      },
      false
    )
  );
}

/** SkyDome senja Golden Hour Black Canyon (256x256). */
export function getHooverSkyGoldTexture(): THREE.CanvasTexture {
  return cached('v66-sky-gold', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, 0, s);
        g.addColorStop(0.0, '#1C284D');
        g.addColorStop(0.26, '#5D3C5C');
        g.addColorStop(0.44, '#D96D3E');
        g.addColorStop(0.54, '#FFC270');
        g.addColorStop(0.65, '#B36640');
        g.addColorStop(1.0, '#442419');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);

        const sunG = ctx.createRadialGradient(s * 0.3, s * 0.44, 6, s * 0.3, s * 0.44, 84);
        sunG.addColorStop(0, 'rgba(255, 244, 200, 0.95)');
        sunG.addColorStop(0.26, 'rgba(255, 178, 92, 0.55)');
        sunG.addColorStop(1, 'rgba(255, 140, 66, 0)');
        ctx.fillStyle = sunG;
        ctx.fillRect(0, 0, s, s);
      },
      false
    )
  );
}

/** Tekstur dinding batu tebing berlapis terakota Black Canyon (256x256). */
export function getCanyonRockTexture(): THREE.CanvasTexture {
  return cached('v66-canyon-rock', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(6601);
      ctx.fillStyle = '#9C4D33';
      ctx.fillRect(0, 0, s, s);

      // Pita sedimen horizontal khas gurun Nevada-Arizona
      const palette = ['#843B26', '#AD5A3B', '#BA6F49', '#6F3322', '#C28157', '#7A3724'];
      let y = 0;
      while (y < s) {
        const h = 6 + rand() * 20;
        ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
        ctx.globalAlpha = 0.72 + rand() * 0.25;
        ctx.fillRect(0, y, s, h);
        // Garis bayangan retakan strata
        ctx.fillStyle = 'rgba(42, 18, 12, 0.32)';
        ctx.fillRect(0, y + h - 2, s, 2);
        y += h;
      }
      // Retakan vertikal kecil & bercak butiran batu
      for (let i = 0; i < 65; i++) {
        const rx = rand() * s;
        const ry = rand() * s;
        const rw = 2 + rand() * 4;
        const rh = 12 + rand() * 34;
        ctx.fillStyle = rand() > 0.4 ? 'rgba(48, 20, 14, 0.26)' : 'rgba(232, 180, 138, 0.16)';
        ctx.fillRect(rx, ry, rw, rh);
      }
      ctx.globalAlpha = 1;
    })
  );
}

/** Tekstur beton krem-abu khas dinding lengkung Bendungan Hoover (256x256). */
export function getHooverConcreteTexture(): THREE.CanvasTexture {
  return cached('v66-hoover-concrete', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(6602);
      ctx.fillStyle = '#CEC7BB';
      ctx.fillRect(0, 0, s, s);

      // Sambungan blok cor vertikal tipis khas Hoover Dam
      ctx.strokeStyle = 'rgba(84, 78, 70, 0.28)';
      ctx.lineWidth = 2;
      for (let x = 0; x <= s; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, s);
        ctx.stroke();
      }
      // Pita horizontal pengecoran lapis demi lapis (lifts)
      for (let y = 0; y <= s; y += 16) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,250,242,0.12)' : 'rgba(80,74,66,0.10)';
        ctx.fillRect(0, y, s, 16);
        ctx.strokeStyle = 'rgba(84, 78, 70, 0.16)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(s, y);
        ctx.stroke();
      }
      // Bintik agregat halus
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(70,66,60,0.13)' : 'rgba(255,252,244,0.15)';
        ctx.fillRect(rand() * s, rand() * s, 2, 2);
      }
    })
  );
}

/** Tekstur beton potongan blok kolom dengan agregat kasar (256x256). */
export function getConcreteBlockTexture(): THREE.CanvasTexture {
  return cached('v66-concrete-block', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(6603);
      ctx.fillStyle = '#C6C0B6';
      ctx.fillRect(0, 0, s, s);

      // Lapisan cor horizontal halus
      for (let y = 0; y < s; y += 32) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(55,50,46,0.09)';
        ctx.fillRect(0, y, s, 32);
        ctx.fillStyle = 'rgba(60, 54, 48, 0.25)';
        ctx.fillRect(0, y, s, 2);
      }
      // Agregat batu split
      for (let i = 0; i < 500; i++) {
        const px = rand() * s;
        const py = rand() * s;
        const r = 1 + rand() * 2.5;
        ctx.fillStyle = rand() > 0.45 ? 'rgba(65, 62, 58, 0.22)' : 'rgba(242, 238, 230, 0.24)';
        ctx.fillRect(px, py, r, r);
      }
    })
  );
}

/** Tekstur riak air Danau Mead / Sungai Colorado (256x256). */
export function getLakeMeadTexture(): THREE.CanvasTexture {
  const tex = cached('v66-lake-mead', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(6604);
      ctx.fillStyle = '#11709C';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 90; i++) {
        const x = rand() * s;
        const y = rand() * s;
        const w = 18 + rand() * 44;
        const h = 2 + rand() * 4;
        ctx.fillStyle = rand() > 0.35 ? 'rgba(125, 211, 252, 0.25)' : 'rgba(10, 62, 92, 0.26)';
        ctx.fillRect(x, y, w, h);
      }
    })
  );
  tex.repeat.set(6, 6);
  return tex;
}

/** Tekstur aliran sungai Colorado di dasar ngarai (256x256). */
export function getColoradoRiverTexture(): THREE.CanvasTexture {
  const tex = cached('v66-river', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(6605);
      ctx.fillStyle = '#187B9C';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 110; i++) {
        const x = rand() * s;
        const y = rand() * s;
        const w = 3 + rand() * 6;
        const h = 16 + rand() * 38;
        ctx.fillStyle = rand() > 0.35 ? 'rgba(186, 230, 253, 0.28)' : 'rgba(12, 74, 110, 0.28)';
        ctx.fillRect(x, y, w, h);
      }
    })
  );
  tex.repeat.set(2, 6);
  return tex;
}
