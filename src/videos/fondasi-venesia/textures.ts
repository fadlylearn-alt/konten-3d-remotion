import * as THREE from 'three';

/**
 * Token warna Episode 61 — Kota Venesia (Standar Visual V3 World-First Stylized 3D).
 * Semua CanvasTexture dibatasi <= 256x256 agar sangat ringan untuk --gl=swangle.
 */
export const V61_COLORS = {
  // Langit Mediterania cerah -> Golden Hour senja
  skyDayTop: '#2466B0',
  skyDayMid: '#68ACE4',
  skyDayHorizon: '#DCEFFA',
  fogDay: '#CFE8F5',

  skyGoldTop: '#2A436D',
  skyGoldMid: '#CF7E5D',
  skyGoldHorizon: '#F9CFA0',
  fogGold: '#EDC398',

  // Air laguna Venesia (biru-toska jernih di permukaan -> biru-hijau tua di kedalaman)
  waterTop: '#2A9BB5',
  waterDeep: '#0D4E63',
  waterCutTint: '#1E7E98',
  foamLight: '#D8F3F8',

  // Fasad bangunan ikonik Venesia
  terracotta: '#C86446',
  terracottaDark: '#A04B32',
  creamWall: '#EFE4CE',
  ochreWall: '#DFAD59',
  salmonWall: '#D9856C',
  roofTile: '#AE4F38',
  roofDark: '#873A28',
  domeCopper: '#6D8C85',
  domeLead: '#7B8A8E',
  istriaStone: '#DDD9CF',
  istriaDark: '#B8B3A7',
  windowDark: '#233042',
  shutterGreen: '#3C6A58',

  // Lapisan tanah & fondasi bawah air (cutaway)
  mudSoft: '#4E3727',
  mudDark: '#382518',
  siltBand: '#6B503B',
  carantoClay: '#7A6D5E',
  carantoDeep: '#5C5247',
  sandPocket: '#9A8465',
  woodFresh: '#8F5F35',
  woodFreshDark: '#694322',
  woodMineral: '#787E84',
  woodMineralDark: '#51575D',
  zatteroneWood: '#754D2B',

  // Aksen & UI
  mineralGlow: '#7DD3FC',
  decayPurple: '#A855F7',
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

/** SkyDome siang biru Mediterania cerah (256x256). */
export function getVeniceSkyDayTexture(): THREE.CanvasTexture {
  return cached('v61-sky-day', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, 0, s);
        g.addColorStop(0.0, '#1E5FA8');
        g.addColorStop(0.28, '#4F9BE0');
        g.addColorStop(0.47, '#A7DBF7');
        g.addColorStop(0.55, '#E3F3FC');
        g.addColorStop(0.62, '#9ECAD6');
        g.addColorStop(1.0, '#1F6C82');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);

        const sunG = ctx.createRadialGradient(s * 0.25, s * 0.3, 4, s * 0.25, s * 0.3, 72);
        sunG.addColorStop(0, 'rgba(255, 250, 232, 0.95)');
        sunG.addColorStop(0.24, 'rgba(255, 238, 195, 0.44)');
        sunG.addColorStop(1, 'rgba(255, 238, 195, 0)');
        ctx.fillStyle = sunG;
        ctx.fillRect(0, 0, s, s);
      },
      false
    )
  );
}

/** SkyDome senja Golden Hour Venesia (256x256). */
export function getVeniceSkyGoldTexture(): THREE.CanvasTexture {
  return cached('v61-sky-gold', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, 0, s);
        g.addColorStop(0.0, '#223B68');
        g.addColorStop(0.26, '#75688F');
        g.addColorStop(0.42, '#DC8460');
        g.addColorStop(0.51, '#F8C483');
        g.addColorStop(0.58, '#FDE0AF');
        g.addColorStop(0.66, '#A67C65');
        g.addColorStop(1.0, '#264352');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);

        const sunG = ctx.createRadialGradient(s * 0.32, s * 0.46, 5, s * 0.32, s * 0.46, 82);
        sunG.addColorStop(0, 'rgba(255, 245, 205, 0.98)');
        sunG.addColorStop(0.32, 'rgba(253, 180, 108, 0.56)');
        sunG.addColorStop(1, 'rgba(253, 180, 108, 0)');
        ctx.fillStyle = sunG;
        ctx.fillRect(0, 0, s, s);
      },
      false
    )
  );
}

/** Tekstur riak air laguna biru-toska Venesia (256x256, tiling halus). */
export function getLagoonWaterTexture(): THREE.CanvasTexture {
  return cached('v61-lagoon-water', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#2591AC';
      ctx.fillRect(0, 0, s, s);
      const rnd = mulberry32(6101);
      // Bercak variasi biru-toska alami
      for (let i = 0; i < 65; i++) {
        const x = rnd() * s;
        const y = rnd() * s;
        const rx = 14 + rnd() * 34;
        const ry = 6 + rnd() * 14;
        ctx.fillStyle = rnd() > 0.48 ? 'rgba(92, 198, 218, 0.20)' : 'rgba(14, 96, 120, 0.24)';
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // Garis riak cahaya tipis
      ctx.strokeStyle = 'rgba(218, 245, 250, 0.24)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 28; i++) {
        const y = rnd() * s;
        const x = rnd() * s;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 16, y - 3, x + 32, y);
        ctx.stroke();
      }
    });
    tex.repeat.set(16, 16);
    return tex;
  });
}

/** Tekstur lumpur lunak bawah air (256x256, lapisan sedimen cokelat gelap). */
export function getSoftMudTexture(): THREE.CanvasTexture {
  return cached('v61-soft-mud', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#4B3424';
      ctx.fillRect(0, 0, s, s);
      const rnd = mulberry32(6102);
      for (let y = 0; y < s; y += 20) {
        ctx.fillStyle = y % 40 === 0 ? 'rgba(56, 36, 22, 0.52)' : 'rgba(104, 76, 52, 0.30)';
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= s; x += 32) {
          ctx.lineTo(x, y + Math.sin((x / s) * Math.PI * 2 + y * 0.09) * 4.5);
        }
        ctx.lineTo(s, y + 13);
        ctx.lineTo(0, y + 13);
        ctx.closePath();
        ctx.fill();
      }
      for (let i = 0; i < 95; i++) {
        ctx.fillStyle = rnd() > 0.4 ? 'rgba(32, 20, 12, 0.42)' : 'rgba(128, 98, 72, 0.22)';
        ctx.beginPath();
        ctx.arc(rnd() * s, rnd() * s, 1.5 + rnd() * 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(3, 1);
    return tex;
  });
}

/** Tekstur lapisan lempung keras Caranto (256x256, padat abu-cokelat berbatu). */
export function getCarantoClayTexture(): THREE.CanvasTexture {
  return cached('v61-caranto', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#75685A';
      ctx.fillRect(0, 0, s, s);
      const rnd = mulberry32(6103);
      // Garis strata kompak padat
      for (let y = 0; y < s; y += 16) {
        ctx.fillStyle = y % 32 === 0 ? 'rgba(84, 74, 62, 0.42)' : 'rgba(148, 138, 124, 0.26)';
        ctx.fillRect(0, y, s, 8);
      }
      // Inklusi kerikil/mineral padat
      for (let i = 0; i < 120; i++) {
        const w = 4 + rnd() * 10;
        const h = 3 + rnd() * 5;
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(182, 174, 160, 0.34)' : 'rgba(58, 50, 44, 0.36)';
        ctx.fillRect(rnd() * s, rnd() * s, w, h);
      }
    });
    tex.repeat.set(3, 1);
    return tex;
  });
}

/** Tekstur serat kayu alder (untuk tiang pancang & balok zatterone, 256x256). */
export function getAlderWoodTexture(): THREE.CanvasTexture {
  return cached('v61-alder-wood', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#8C5C32';
      ctx.fillRect(0, 0, s, s);
      const rnd = mulberry32(6104);
      // Serat kayu vertikal
      for (let x = 0; x < s; x += 6) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(110, 68, 34, 0.38)' : 'rgba(166, 118, 72, 0.26)';
        ctx.fillRect(x, 0, 2 + rnd() * 3, s);
      }
      // Simpul kulit kayu
      for (let i = 0; i < 16; i++) {
        ctx.fillStyle = 'rgba(72, 42, 20, 0.32)';
        ctx.beginPath();
        ctx.ellipse(rnd() * s, rnd() * s, 4 + rnd() * 4, 10 + rnd() * 14, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(1, 2);
    return tex;
  });
}

/** Tekstur blok Batu Istria putih-abu kedap air (256x256). */
export function getIstriaStoneTexture(): THREE.CanvasTexture {
  return cached('v61-istria-stone', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#DCD7CC';
      ctx.fillRect(0, 0, s, s);
      const rnd = mulberry32(6105);
      for (let r = 0; r < 6; r++) {
        const y = r * (s / 6);
        const ox = r % 2 === 0 ? 0 : 28;
        for (let c = -1; c < 6; c++) {
          const d = Math.round((rnd() - 0.5) * 18);
          ctx.fillStyle = `rgb(${216 + d}, ${212 + d}, ${202 + d})`;
          ctx.fillRect(c * 56 + ox + 2, y + 2, 52, s / 6 - 4);
        }
      }
    });
    tex.repeat.set(2.5, 1);
    return tex;
  });
}

/** Tekstur bata terakota hangat fasad Venesia (256x256). */
export function getVeniceBrickTexture(): THREE.CanvasTexture {
  return cached('v61-venice-brick', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#C86446';
      ctx.fillRect(0, 0, s, s);
      const rnd = mulberry32(6106);
      for (let r = 0; r < 8; r++) {
        const y = r * 32;
        const ox = r % 2 === 0 ? 0 : 24;
        ctx.fillStyle = 'rgba(232, 214, 194, 0.22)';
        ctx.fillRect(0, y, s, 2);
        for (let c = -1; c < 7; c++) {
          const d = Math.round((rnd() - 0.5) * 20);
          ctx.fillStyle = `rgb(${198 + d}, ${98 + Math.round(d * 0.6)}, ${68 + Math.round(d * 0.5)})`;
          ctx.fillRect(c * 48 + ox + 2, y + 2, 44, 28);
        }
      }
    });
    tex.repeat.set(2, 2);
    return tex;
  });
}

/** Tekstur atap genteng merah Venesia (256x256). */
export function getRoofTileTexture(): THREE.CanvasTexture {
  return cached('v61-roof-tile', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#A84A34';
      ctx.fillRect(0, 0, s, s);
      const rnd = mulberry32(6107);
      for (let x = 0; x < s; x += 16) {
        const d = Math.round((rnd() - 0.5) * 18);
        ctx.fillStyle = `rgb(${168 + d}, ${74 + Math.round(d * 0.5)}, ${52 + Math.round(d * 0.4)})`;
        ctx.fillRect(x + 1, 0, 14, s);
        ctx.fillStyle = 'rgba(72, 28, 18, 0.24)';
        ctx.fillRect(x, 0, 2, s);
      }
    });
    tex.repeat.set(2, 2);
    return tex;
  });
}
