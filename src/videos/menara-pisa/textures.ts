import * as THREE from 'three';

/** Token warna Episode 60 — Dunia Outdoor Tuscany / Piazza dei Miracoli (Stylized Low-Poly, Ramah --gl=swangle). */
export const V60_COLORS = {
  // Langit siang Italia & Golden Hour
  skyDayTop: '#4A90D9',
  skyDayMid: '#98CCF4',
  skyDayHorizon: '#E4F1FA',
  fogDay: '#DCECF7',

  skyGoldTop: '#355A8C',
  skyGoldMid: '#D98E6A',
  skyGoldHorizon: '#F9D6A3',
  fogGold: '#F2CCA0',

  // Lanskap Piazza dei Miracoli
  grassBase: '#63A346',
  grassLight: '#76B852',
  grassDark: '#4D8236',
  hillNear: '#749B54',
  hillFar: '#8CA884',
  stonePath: '#E8DFC9',
  cypressDark: '#2E5930',
  cypressMid: '#3C6E3B',
  trunkBrown: '#6B4A33',

  // Menara Miring Pisa (marmer putih-krem hangat Carrara)
  marbleMain: '#F1ECE1',
  marbleTrim: '#DFD6C5',
  marbleBand: '#CFC4B0',
  marbleDark: '#B5A892',
  bronzeBell: '#9D7A41',
  foundationStone: '#9B9488',

  // Lapisan tanah cutaway geoteknik
  soilTop: '#7D6344',
  claySoft: '#5C3D28',
  clayDense: '#4A3120',
  waterPocket: '#2E8BC0',
  sandBase: '#9D835C',
  cutWallDark: '#3B281B',

  // Teknik & indikator
  leadMetal: '#64748B',
  leadDark: '#475569',
  steelPipe: '#94A3B8',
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

/** SkyDome siang biru cerah hangat ala Italia (256x256, equirectangular gradient). */
export function getSkyDayDomeTexture(): THREE.CanvasTexture {
  return cached('v60-sky-day-dome', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, 0, s);
        g.addColorStop(0.0, '#2F74C0');
        g.addColorStop(0.28, '#5CA2E0');
        g.addColorStop(0.46, '#AED8F7');
        g.addColorStop(0.54, '#E8F3FC');
        g.addColorStop(0.62, '#D8EBD2');
        g.addColorStop(1.0, '#86B369');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);

        // Kilau matahari lembut di kuadran kiri-atas belakang
        const sunG = ctx.createRadialGradient(s * 0.24, s * 0.31, 4, s * 0.24, s * 0.31, 68);
        sunG.addColorStop(0, 'rgba(255, 250, 232, 0.92)');
        sunG.addColorStop(0.22, 'rgba(255, 240, 200, 0.42)');
        sunG.addColorStop(1, 'rgba(255, 240, 200, 0)');
        ctx.fillStyle = sunG;
        ctx.fillRect(0, 0, s, s);
      },
      false
    )
  );
}

/** SkyDome Golden Hour sore keemasan Italia (256x256). */
export function getSkyGoldDomeTexture(): THREE.CanvasTexture {
  return cached('v60-sky-gold-dome', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, 0, s);
        g.addColorStop(0.0, '#264473');
        g.addColorStop(0.26, '#6E6F9A');
        g.addColorStop(0.42, '#D88D68');
        g.addColorStop(0.51, '#F6C78B');
        g.addColorStop(0.58, '#FCE1B2');
        g.addColorStop(1.0, '#B08F63');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);

        const sunG = ctx.createRadialGradient(s * 0.28, s * 0.46, 5, s * 0.28, s * 0.46, 78);
        sunG.addColorStop(0, 'rgba(255, 244, 204, 0.98)');
        sunG.addColorStop(0.3, 'rgba(253, 186, 116, 0.56)');
        sunG.addColorStop(1, 'rgba(253, 186, 116, 0)');
        ctx.fillStyle = sunG;
        ctx.fillRect(0, 0, s, s);
      },
      false
    )
  );
}

/** Tekstur rumput hijau luas Piazza dei Miracoli (256x256, repeat tiling lembut). */
export function getGrassTexture(): THREE.CanvasTexture {
  return cached('v60-grass', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#65A448';
      ctx.fillRect(0, 0, s, s);
      const rnd = mulberry32(6001);
      // Bercak lembut rumput stylized
      for (let i = 0; i < 120; i++) {
        const x = rnd() * s;
        const y = rnd() * s;
        const r = 8 + rnd() * 24;
        ctx.fillStyle = rnd() > 0.48 ? 'rgba(128, 192, 86, 0.22)' : 'rgba(67, 118, 44, 0.18)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      // Garis halus pemotongan rumput ala taman Italia
      ctx.fillStyle = 'rgba(255,255,255,0.045)';
      for (let y = 0; y < s; y += 64) {
        ctx.fillRect(0, y, s, 32);
      }
    });
    tex.repeat.set(14, 14);
    return tex;
  });
}

/** Tekstur marmer putih-krem Pisa dengan garis batu horizontal halus (256x256). */
export function getMarbleTexture(): THREE.CanvasTexture {
  return cached('v60-marble', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#F2EDE2';
      ctx.fillRect(0, 0, s, s);
      const rnd = mulberry32(6022);
      // Banding batu horizontal halus khas Pisa (putih & abu-krem pucat)
      for (let y = 0; y < s; y += 32) {
        ctx.fillStyle = y % 64 === 0 ? 'rgba(214, 204, 188, 0.34)' : 'rgba(255, 252, 245, 0.28)';
        ctx.fillRect(0, y, s, 14);
        ctx.fillStyle = 'rgba(148, 134, 116, 0.24)';
        ctx.fillRect(0, y, s, 2);
      }
      // Sambungan blok batu vertikal
      ctx.fillStyle = 'rgba(148, 134, 116, 0.16)';
      for (let row = 0; row < 8; row++) {
        const ox = row % 2 === 0 ? 0 : 32;
        for (let x = ox; x < s; x += 64) {
          ctx.fillRect(x, row * 32, 2, 32);
        }
      }
      // Bintik mineral halus
      for (let i = 0; i < 60; i++) {
        ctx.fillStyle = 'rgba(180, 168, 148, 0.12)';
        ctx.fillRect(rnd() * s, rnd() * s, 6 + rnd() * 14, 2);
      }
    });
    tex.repeat.set(2, 1);
    return tex;
  });
}

/** Tekstur jalan setapak batu krem travertine (256x256). */
export function getStonePathTexture(): THREE.CanvasTexture {
  return cached('v60-stone-path', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#E8DFCA';
      ctx.fillRect(0, 0, s, s);
      const rnd = mulberry32(6033);
      for (let r = 0; r < 8; r++) {
        const ox = r % 2 === 0 ? 0 : 32;
        for (let c = -1; c < 5; c++) {
          const d = Math.round((rnd() - 0.5) * 16);
          ctx.fillStyle = `rgb(${230 + d}, ${220 + d}, ${198 + d})`;
          ctx.fillRect(c * 64 + ox + 2, r * 32 + 2, 60, 28);
        }
      }
    });
    tex.repeat.set(3, 3);
    return tex;
  });
}

/** Tekstur stratifikasi tanah lempung lunak cokelat tua untuk penampang cutaway (256x256). */
export function getClaySoilTexture(): THREE.CanvasTexture {
  return cached('v60-clay-soil', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#5E3E29';
      ctx.fillRect(0, 0, s, s);
      const rnd = mulberry32(6044);
      // Lapisan gelombang sedimen rawa
      for (let y = 0; y < s; y += 18) {
        ctx.fillStyle = y % 36 === 0 ? 'rgba(72, 46, 29, 0.48)' : 'rgba(116, 82, 56, 0.32)';
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= s; x += 32) {
          ctx.lineTo(x, y + Math.sin((x / s) * Math.PI * 2 + y * 0.08) * 4);
        }
        ctx.lineTo(s, y + 12);
        ctx.lineTo(0, y + 12);
        ctx.closePath();
        ctx.fill();
      }
      // Kerikil kecil / pori tanah
      for (let i = 0; i < 85; i++) {
        ctx.fillStyle = rnd() > 0.4 ? 'rgba(42, 26, 16, 0.36)' : 'rgba(148, 118, 86, 0.25)';
        ctx.beginPath();
        ctx.arc(rnd() * s, rnd() * s, 1.5 + rnd() * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(3, 1);
    return tex;
  });
}

/** Tekstur fondasi batu tua dangkal (256x256). */
export function getFoundationTexture(): THREE.CanvasTexture {
  return cached('v60-foundation', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#9E978B';
      ctx.fillRect(0, 0, s, s);
      const rnd = mulberry32(6055);
      for (let r = 0; r < 6; r++) {
        const y = r * (s / 6);
        const ox = r % 2 === 0 ? 0 : 28;
        for (let c = -1; c < 6; c++) {
          const v = Math.round((rnd() - 0.5) * 26);
          ctx.fillStyle = `rgb(${155 + v}, ${148 + v}, ${136 + v})`;
          ctx.fillRect(c * 52 + ox + 2, y + 2, 48, s / 6 - 4);
        }
      }
    });
    tex.repeat.set(3, 1);
    return tex;
  });
}
