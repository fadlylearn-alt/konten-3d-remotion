import * as THREE from 'three';

/**
 * Token warna & tekstur prosedural Episode 71 — Millau Viaduct Prancis 2004
 * Teknik Incremental Launching 36.000 Ton
 * Standar Visual V3.5 (Architectural & Engineering Realism — Benchmark ep68).
 * Seluruh CanvasTexture dibatasi <= 256x256 agar sangat ringan untuk --gl=swangle.
 */
export const V71_COLORS = {
  // Langit sejuk Prancis selatan (Lembah Sungai Tarn) -> Golden Hour
  skyDayTop: '#2463A6',
  skyDayMid: '#77B2DF',
  skyDayHorizon: '#DCEBF6',
  fogDay: '#D1E2EE',
  fogGolden: '#F0CFA8',

  // Lanskap Lembah Sungai Tarn (tebing batu kapur + hutan pinus/zaitun)
  grassDark: '#365632',
  grassMid: '#4A6E3E',
  grassOlive: '#647D4A',
  cliffStone: '#9E9688',
  cliffDark: '#736C60',
  riverWater: '#2F6E82',
  pineDark: '#233E28',
  pineMid: '#315436',
  cloudWhite: '#F4F8FC',
  cloudWarm: '#FCE8D2',

  // Pilar Beton Raksasa Bercabang-Y khas Millau (P1..P7)
  concreteMain: '#D0D2CD',
  concreteShadow: '#A2A6A0',
  concreteFooting: '#868B85',

  // Dek Baja Kotak Aerodinamis (Orthotropic Steel Box Girder)
  deckSteel: '#E5EAF0',
  deckUnderside: '#BCC7D4',
  deckTrim: '#64748B',
  asphalt: '#2E343D',
  noseSteel: '#F59E0B',      // Hidung peluncur baja kuning-oranye industri
  noseSteelDark: '#B45309',

  // Pylon Cable-Stayed & Kabel Kipas Putih
  pylonWhite: '#EEF2F6',
  cableWhite: '#F8FAFC',
  cableAnchor: '#475569',

  // Unit Penggeser Hidrolik (Hydraulic Translator) — Hero Scene 3
  hydRed: '#DC2626',
  hydRedDark: '#991B1B',
  hydYellow: '#EAB308',
  hydSteel: '#475569',
  hydDark: '#1E293B',
  chromePiston: '#E2E8F0',
  teflonWhite: '#F8FAFC',
  teflonBlueTint: '#E0F2FE',
  wedgeSteel: '#94A3B8',

  // Semantik Indikator & Blueprint Closing
  safeGreen: '#10B981',
  infoBlue: '#0EA5E9',
  warnAmber: '#F59E0B',
  dangerRed: '#EF4444',
  blueprintCyan: '#38BDF8',
  eiffelSilhouette: '#334155',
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

/** SkyDome siang sejuk Prancis selatan di atas Lembah Tarn (256x256). */
export function getMillauSkyDayTexture(): THREE.CanvasTexture {
  return cached('v71-sky-day', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, 0, s);
        g.addColorStop(0.0, '#1B5A9E');
        g.addColorStop(0.28, '#5B9BD5');
        g.addColorStop(0.50, '#BDD9EE');
        g.addColorStop(0.62, '#DFEBF4');
        g.addColorStop(0.76, '#C4D6E2');
        g.addColorStop(1.0, '#8FA3AD');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);

        // Matahari cerah Prancis selatan
        const sun = ctx.createRadialGradient(s * 0.72, s * 0.24, 5, s * 0.72, s * 0.24, 72);
        sun.addColorStop(0, 'rgba(255, 252, 240, 0.96)');
        sun.addColorStop(0.26, 'rgba(255, 242, 206, 0.45)');
        sun.addColorStop(1, 'rgba(255, 242, 206, 0)');
        ctx.fillStyle = sun;
        ctx.fillRect(0, 0, s, s);

        // Garis awan cirrus tinggi
        ctx.fillStyle = 'rgba(255,255,255,0.44)';
        const cloud = (cx: number, cy: number, rx: number, ry: number) => {
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
          ctx.ellipse(cx - rx * 0.42, cy + 2, rx * 0.62, ry * 0.75, 0, 0, Math.PI * 2);
          ctx.ellipse(cx + rx * 0.46, cy + 2, rx * 0.56, ry * 0.70, 0, 0, Math.PI * 2);
          ctx.fill();
        };
        cloud(s * 0.24, s * 0.26, 30, 7);
        cloud(s * 0.56, s * 0.34, 26, 6);
        cloud(s * 0.86, s * 0.29, 24, 6);
      },
      false
    )
  );
}

/** SkyDome Golden Hour Prancis selatan untuk Scene 5 Closing (256x256). */
export function getMillauSkyGoldenTexture(): THREE.CanvasTexture {
  return cached('v71-sky-golden', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, 0, s);
        g.addColorStop(0.0, '#243C66');
        g.addColorStop(0.22, '#625E84');
        g.addColorStop(0.40, '#CE825C');
        g.addColorStop(0.51, '#F6BF75');
        g.addColorStop(0.62, '#F3D8B4');
        g.addColorStop(1.0, '#9E856B');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);

        const sun = ctx.createRadialGradient(s * 0.34, s * 0.47, 5, s * 0.34, s * 0.47, 78);
        sun.addColorStop(0, 'rgba(255, 248, 218, 0.98)');
        sun.addColorStop(0.32, 'rgba(250, 186, 98, 0.58)');
        sun.addColorStop(1, 'rgba(250, 186, 98, 0)');
        ctx.fillStyle = sun;
        ctx.fillRect(0, 0, s, s);

        ctx.fillStyle = 'rgba(255, 224, 180, 0.42)';
        ctx.beginPath();
        ctx.ellipse(s * 0.68, s * 0.32, 36, 8, 0, 0, Math.PI * 2);
        ctx.ellipse(s * 0.18, s * 0.36, 26, 6, 0, 0, Math.PI * 2);
        ctx.fill();
      },
      false
    )
  );
}

/**
 * Tekstur beton bertulang pilar bercabang-Y Millau (slipform seams vertikal +
 * sambungan cetakan bertingkat + variasi warna beton natural, 256x256).
 */
export function getSlipformConcreteTexture(): THREE.CanvasTexture {
  const tex = cached('v71-slipform-concrete', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7101);
      ctx.fillStyle = '#CFD1CC';
      ctx.fillRect(0, 0, s, s);

      // Lapisan horizontal cor slipform bertahap
      const liftH = 32;
      for (let y = 0; y < s; y += liftH) {
        const base = Math.floor(198 + (rand() - 0.5) * 16);
        ctx.fillStyle = `rgb(${base}, ${base + 2}, ${base - 2})`;
        ctx.fillRect(0, y, s, liftH);

        ctx.strokeStyle = 'rgba(84, 90, 86, 0.24)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(s, y);
        ctx.stroke();
      }

      // Garis cetakan slipform vertikal khas pilar ramping Millau
      for (let x = 0; x < s; x += 32) {
        ctx.strokeStyle = x % 64 === 0 ? 'rgba(72, 78, 76, 0.34)' : 'rgba(92, 98, 94, 0.18)';
        ctx.lineWidth = x % 64 === 0 ? 1.8 : 1.0;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, s);
        ctx.stroke();
      }

      // Tie-rod holes berbaris rapi
      for (let y = 16; y < s; y += 32) {
        for (let x = 16; x < s; x += 32) {
          ctx.fillStyle = 'rgba(68, 72, 70, 0.38)';
          ctx.beginPath();
          ctx.arc(x, y, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Pelapukan hujan vertikal tipis & pori beton
      for (let i = 0; i < 48; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(88, 94, 90, 0.08)' : 'rgba(244, 246, 242, 0.09)';
        ctx.fillRect(rand() * s, 0, 2 + rand() * 4, s);
      }
      for (let i = 0; i < 360; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(72,76,74,0.12)' : 'rgba(248,248,244,0.12)';
        ctx.fillRect(rand() * s, rand() * s, 2, 2);
      }
    })
  );
  tex.repeat.set(2, 4);
  return tex;
}

/**
 * Tekstur pelat dek baja kotak aerodinamis (orthotropic steel box girder)
 * dengan garis las panel, sapuan metalik & pengaku memanjang (256x256).
 */
export function getOrthotropicSteelDeckTexture(): THREE.CanvasTexture {
  const tex = cached('v71-orthotropic-steel', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7102);
      ctx.fillStyle = '#E1E7EE';
      ctx.fillRect(0, 0, s, s);

      // Sapuan metalik halus memanjang
      for (let y = 0; y < s; y += 2) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.16)' : 'rgba(100,116,139,0.09)';
        ctx.fillRect(0, y, s, 2);
      }

      // Garis las melintang segmen dek baja
      for (let x = 0; x <= s; x += 64) {
        ctx.strokeStyle = 'rgba(71, 85, 105, 0.42)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, s);
        ctx.stroke();

        // Highlight tipis di samping las
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x + 2.5, 0);
        ctx.lineTo(x + 2.5, s);
        ctx.stroke();
      }

      // Garis pengaku memanjang tipis
      for (let y = 0; y <= s; y += 32) {
        ctx.strokeStyle = 'rgba(100, 116, 139, 0.22)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(s, y);
        ctx.stroke();
      }

      // Baut/paku keling halus di sambungan segmen
      for (let x = 6; x < s; x += 64) {
        for (let y = 10; y < s; y += 16) {
          ctx.fillStyle = 'rgba(51, 65, 85, 0.42)';
          ctx.beginPath();
          ctx.arc(x, y, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    })
  );
  tex.repeat.set(4, 1);
  return tex;
}

/** Tekstur aspal jalan tol dengan marka putus-putus putih (256x256). */
export function getAsphaltRoadTexture(): THREE.CanvasTexture {
  const tex = cached('v71-asphalt', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7103);
      ctx.fillStyle = '#323842';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 650; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(15,20,28,0.14)';
        ctx.fillRect(rand() * s, rand() * s, 2, 2);
      }
      // Garis tepi solid
      ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
      ctx.fillRect(0, 22, s, 6);
      ctx.fillRect(0, s - 28, s, 6);
      // Marka putus-putus tengah
      ctx.fillStyle = 'rgba(248, 250, 252, 0.82)';
      for (let x = 8; x < s; x += 64) {
        ctx.fillRect(x, s / 2 - 3, 34, 6);
      }
    })
  );
  tex.repeat.set(12, 1);
  return tex;
}

/** Tekstur lereng hijau berbatu Lembah Sungai Tarn (256x256). */
export function getTarnValleyGrassTexture(): THREE.CanvasTexture {
  const tex = cached('v71-valley-grass', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7104);
      ctx.fillStyle = '#47693D';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 420; i++) {
        const r = rand();
        ctx.fillStyle =
          r < 0.34
            ? 'rgba(46, 80, 42, 0.44)'
            : r < 0.72
            ? 'rgba(84, 118, 62, 0.36)'
            : 'rgba(148, 138, 118, 0.28)';
        const rx = 6 + rand() * 20;
        const ry = 4 + rand() * 11;
        ctx.beginPath();
        ctx.ellipse(rand() * s, rand() * s, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
    })
  );
  tex.repeat.set(6, 5);
  return tex;
}

/** Tekstur dinding tebing batu kapur berlapis khas Aveyron/Tarn Gorge (256x256). */
export function getLimestoneCliffTexture(): THREE.CanvasTexture {
  const tex = cached('v71-limestone-cliff', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7105);
      ctx.fillStyle = '#9B9284';
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 10) {
        const shade = Math.floor(132 + (rand() - 0.45) * 42);
        ctx.fillStyle = `rgb(${shade + 8}, ${shade}, ${shade - 12})`;
        ctx.fillRect(0, y, s, 8 + rand() * 6);
      }
      for (let i = 0; i < 24; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(66, 98, 52, 0.30)' : 'rgba(60, 54, 46, 0.22)';
        ctx.fillRect(rand() * s, rand() * s, 14 + rand() * 28, 3 + rand() * 5);
      }
    })
  );
  tex.repeat.set(4, 2);
  return tex;
}

/** Tekstur baja industri perangkat penggeser hidrolik (merah/kuning, 256x256). */
export function getHydraulicSteelTexture(baseHex = '#DC2626'): THREE.CanvasTexture {
  const key = `v71-hyd-steel-${baseHex}`;
  return cached(key, () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7106);
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 3) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.12)';
        ctx.fillRect(0, y, s, 2);
      }
      // Garis sambungan pelat baja & baut
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.36)';
      ctx.lineWidth = 3;
      ctx.strokeRect(5, 5, s - 10, s - 10);
      ctx.fillStyle = 'rgba(226, 232, 240, 0.65)';
      for (let k = 22; k < s - 16; k += 44) {
        ctx.beginPath();
        ctx.arc(k, 16, 3.2, 0, Math.PI * 2);
        ctx.arc(k, s - 16, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    })
  );
}

/** Tekstur bantalan geser PTFE / Teflon putih-kebiruan halus berpola grid mikro (128x128). */
export function getTeflonPadTexture(): THREE.CanvasTexture {
  return cached('v71-teflon', () =>
    makeCanvasTexture(128, (ctx, s) => {
      ctx.fillStyle = '#F0F9FF';
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
      ctx.lineWidth = 1.5;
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
      // Dimple pelumas silikon khas bantalan PTFE jembatan
      ctx.fillStyle = 'rgba(14, 165, 233, 0.22)';
      for (let y = 8; y < s; y += 16) {
        for (let x = 8; x < s; x += 16) {
          ctx.beginPath();
          ctx.arc(x, y, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    })
  );
}

/** Tekstur blueprint teknik halus untuk aksen Scene 5 Closing (256x256). */
export function getBlueprintGridTexture(): THREE.CanvasTexture {
  const tex = cached('v71-blueprint', () =>
    makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#0C4A6E';
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.24)';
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
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.48)';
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
  tex.repeat.set(3, 3);
  return tex;
}
