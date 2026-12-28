import * as THREE from 'three';

/**
 * Token warna & tekstur prosedural Episode 65 — Jembatan Akashi Kaikyo 1995
 * Standar Visual V3 World-First Stylized 3D.
 * Seluruh CanvasTexture dibatasi <= 256x256 agar sangat ringan untuk --gl=swangle.
 */
export const V65_COLORS = {
  // Langit biru laut Jepang cerah
  skyDayTop: '#1A5AA3',
  skyDayMid: '#59A6E6',
  skyDayHorizon: '#D8EEFC',
  fogDay: '#C9E4F5',

  // Langit dramatis mendung saat Gempa Kobe 1995
  skyQuakeTop: '#242938',
  skyQuakeMid: '#4A5164',
  skyQuakeHorizon: '#8A7370',
  fogQuake: '#6A656B',

  // Langit Golden Hour senja Selat Akashi
  skyGoldTop: '#233A66',
  skyGoldMid: '#D67C52',
  skyGoldHorizon: '#FCCA8D',
  fogGold: '#EEBE8E',

  // Air Selat Akashi
  oceanDay: '#176F9E',
  oceanQuake: '#1E3445',
  oceanGold: '#355D7A',
  oceanCutBack: '#125F88',

  // Baja & beton ikonik Jembatan Akashi Kaikyo (hijau-abu pucat khas)
  towerSteel: '#8BA6A2',
  towerSteelDark: '#5A7370',
  towerSteelLight: '#ABC2BE',
  deckTruss: '#7E9694',
  deckRoad: '#363E4A',
  cableSteel: '#C8D3DC',
  caissonConcrete: '#B4B9BE',
  caissonWet: '#6F777E',
  anchorageConcrete: '#C2C4BE',
  beaconRed: '#EF4444',

  // Gunung Kobe & Pulau Awaji
  mountainDay: '#4C6F7D',
  mountainGreen: '#4A7259',
  mountainQuake: '#3A424D',
  mountainGold: '#6D545B',

  // Geologi cutaway dasar Selat Akashi
  sandSeabed: '#9E8D70',
  clayLayer: '#6C5A48',
  bedrockLayer: '#454C57',
  bedrockDeep: '#2C323B',

  // Aksen teknik & efek seismik
  faultRed: '#FF2D2D',
  faultAmber: '#F59E0B',
  stableGreen: '#10B981',
  closureBlue: '#38BDF8',
  closureGold: '#FACC15',
  arrowGold: '#FACC15',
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

/** SkyDome siang biru laut Selat Akashi (256x256). */
export function getAkashiSkyDayTexture(): THREE.CanvasTexture {
  return cached('v65-sky-day', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, 0, s);
        g.addColorStop(0.0, '#164F96');
        g.addColorStop(0.28, '#4D9BE0');
        g.addColorStop(0.47, '#A7DBF8');
        g.addColorStop(0.55, '#E2F2FD');
        g.addColorStop(0.64, '#8EC2DC');
        g.addColorStop(1.0, '#134E73');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);

        const sunG = ctx.createRadialGradient(s * 0.74, s * 0.27, 4, s * 0.74, s * 0.27, 74);
        sunG.addColorStop(0, 'rgba(255, 252, 236, 0.96)');
        sunG.addColorStop(0.25, 'rgba(255, 238, 195, 0.42)');
        sunG.addColorStop(1, 'rgba(255, 238, 195, 0)');
        ctx.fillStyle = sunG;
        ctx.fillRect(0, 0, s, s);
      },
      false
    )
  );
}

/** SkyDome mendung dramatis saat Gempa Kobe 1995 (256x256). */
export function getAkashiSkyQuakeTexture(): THREE.CanvasTexture {
  return cached('v65-sky-quake', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, 0, s);
        g.addColorStop(0.0, '#171C28');
        g.addColorStop(0.3, '#3B4254');
        g.addColorStop(0.48, '#7A6364');
        g.addColorStop(0.56, '#A37568');
        g.addColorStop(0.66, '#4D4B54');
        g.addColorStop(1.0, '#19222C');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);
      },
      false
    )
  );
}

/** SkyDome senja Golden Hour Selat Akashi (256x256). */
export function getAkashiSkyGoldTexture(): THREE.CanvasTexture {
  return cached('v65-sky-gold', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, 0, s);
        g.addColorStop(0.0, '#1D335E');
        g.addColorStop(0.25, '#6F5B84');
        g.addColorStop(0.42, '#DE7B50');
        g.addColorStop(0.51, '#F9BA72');
        g.addColorStop(0.58, '#FDE0A6');
        g.addColorStop(0.66, '#9B725E');
        g.addColorStop(1.0, '#1E3648');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);

        const sunG = ctx.createRadialGradient(s * 0.28, s * 0.46, 5, s * 0.28, s * 0.46, 86);
        sunG.addColorStop(0, 'rgba(255, 245, 200, 0.98)');
        sunG.addColorStop(0.32, 'rgba(253, 174, 92, 0.56)');
        sunG.addColorStop(1, 'rgba(253, 174, 92, 0)');
        ctx.fillStyle = sunG;
        ctx.fillRect(0, 0, s, s);
      },
      false
    )
  );
}

/** Tekstur riak air laut Selat Akashi (256x256). */
export function getAkashiOceanTexture(): THREE.CanvasTexture {
  return cached('v65-ocean', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#186E9B';
      ctx.fillRect(0, 0, s, s);
      const rnd = mulberry32(6501);
      for (let i = 0; i < 82; i++) {
        const x = rnd() * s;
        const y = rnd() * s;
        const rx = 18 + rnd() * 38;
        const ry = 4 + rnd() * 10;
        ctx.fillStyle = rnd() > 0.48 ? 'rgba(92, 198, 232, 0.22)' : 'rgba(8, 58, 88, 0.26)';
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(224, 245, 255, 0.24)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 34; i++) {
        const x = rnd() * s;
        const y = rnd() * s;
        const w = 14 + rnd() * 24;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + w * 0.5, y - 3, x + w, y);
        ctx.stroke();
      }
    });
    tex.repeat.set(16, 16);
    return tex;
  });
}

/** Tekstur potongan lapisan tanah & batuan dasar laut (256x256). */
export function getSeabedStrataTexture(): THREE.CanvasTexture {
  return cached('v65-strata', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      const g = ctx.createLinearGradient(0, 0, 0, s);
      g.addColorStop(0.0, '#A69473');
      g.addColorStop(0.18, '#8C785A');
      g.addColorStop(0.42, '#6A5847');
      g.addColorStop(0.62, '#4A515C');
      g.addColorStop(1.0, '#2E343D');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);

      const rnd = mulberry32(6502);
      // Garis sedimen tipis horizontal
      for (let y = 10; y < s; y += 14) {
        ctx.strokeStyle = y < s * 0.45 ? 'rgba(225, 205, 170, 0.18)' : 'rgba(130, 145, 165, 0.14)';
        ctx.lineWidth = 2 + rnd() * 2;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(s * 0.3, y + (rnd() - 0.5) * 6, s * 0.7, y + (rnd() - 0.5) * 6, s, y);
        ctx.stroke();
      }
      // Kerikil & tekstur batuan
      for (let i = 0; i < 160; i++) {
        const x = rnd() * s;
        const y = rnd() * s;
        const r = 1.5 + rnd() * 3.5;
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(0,0,0,0.16)' : 'rgba(255,248,230,0.10)';
        ctx.fillRect(x, y, r * 1.4, r);
      }
    });
    tex.repeat.set(3, 1);
    return tex;
  });
}

/** Tekstur beton caisson dengan pita basah pasang surut di bagian bawah (256x256). */
export function getCaissonConcreteTexture(): THREE.CanvasTexture {
  return cached('v65-caisson', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, 0, s);
        g.addColorStop(0.0, '#C5C9CE');
        g.addColorStop(0.24, '#B0B6BC');
        g.addColorStop(0.32, '#798187');
        g.addColorStop(1.0, '#5B646B');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);

        const rnd = mulberry32(6503);
        // Sambungan cetakan beton
        ctx.strokeStyle = 'rgba(40, 48, 56, 0.22)';
        ctx.lineWidth = 2;
        for (let y = 24; y < s; y += 28) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(s, y);
          ctx.stroke();
        }
        for (let i = 0; i < 140; i++) {
          ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.09)';
          ctx.fillRect(rnd() * s, rnd() * s, 3 + rnd() * 6, 2 + rnd() * 4);
        }
      },
      true
    )
  );
}

/** Tekstur baja panel menara Akashi Kaikyo hijau-abu pucat (256x256). */
export function getTowerSteelTexture(): THREE.CanvasTexture {
  return cached('v65-tower-steel', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        ctx.fillStyle = '#8EA8A4';
        ctx.fillRect(0, 0, s, s);

        ctx.strokeStyle = 'rgba(42, 60, 58, 0.24)';
        ctx.lineWidth = 2;
        for (let y = 0; y < s; y += 32) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(s, y);
          ctx.stroke();
        }
        for (let x = 0; x < s; x += 64) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, s);
          ctx.stroke();
        }
        const rnd = mulberry32(6504);
        for (let i = 0; i < 90; i++) {
          ctx.fillStyle = rnd() > 0.5 ? 'rgba(235, 248, 246, 0.08)' : 'rgba(30, 48, 46, 0.08)';
          ctx.fillRect(rnd() * s, rnd() * s, 6 + rnd() * 14, 4 + rnd() * 8);
        }
      },
      true
    )
  );
}

/** Tekstur aspal jalan tol 6 lajur di atas dek rangka baja (256x256). */
export function getBridgeRoadTexture(): THREE.CanvasTexture {
  return cached('v65-road', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#333A46';
      ctx.fillRect(0, 0, s, s);
      // Marka lajur putih
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(0, 14, s, 5);
      ctx.fillRect(0, s - 19, s, 5);
      // Pembatas tengah kuning
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(0, s * 0.5 - 4, s, 8);
      // Garis putus-putus
      ctx.fillStyle = '#CBD5E1';
      for (let x = 0; x < s; x += 48) {
        ctx.fillRect(x, s * 0.28, 26, 4);
        ctx.fillRect(x, s * 0.72, 26, 4);
      }
    });
    tex.repeat.set(8, 1);
    return tex;
  });
}
