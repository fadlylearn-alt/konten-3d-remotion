import * as THREE from 'three';

/**
 * Color tokens & procedural CanvasTexture library for Episode 73:
 * Petronas Twin Towers Skybridge — V3.5 Architectural & Engineering Realism (benchmark ep68).
 * ALL CanvasTextures strictly <= 256x256 for fast CPU rendering on --gl=swangle.
 */
export const V73_COLORS = {
  // Tropical Kuala Lumpur sky & atmospheric fog
  skyDayTop: '#1D6FC2',
  skyDayMid: '#5CA9E6',
  skyDayHorizon: '#DCEFFA',
  fogDay: '#CFE5F6',
  fogGolden: '#E9BC8D',

  // Petronas Towers stainless steel & reflective blue-silver glazing
  steelBright: '#DFE7EF',
  steelMid: '#B8C6D4',
  steelDark: '#6E7F91',
  glassBlue: '#4A79A5',
  glassDeep: '#2C5175',
  skybridgeGlass: '#A7D5F2',
  skybridgeWarmGlow: '#FFF4DC',

  // Structural steel & mechanical bearing materials
  darkGirder: '#2D3A49',
  gunmetal: '#1F2937',
  machinedSteel: '#D6DEE8',
  chromeBall: '#E8EFF6',
  ptfeBlue: '#0EA5B7', // Low-friction PTFE/Teflon engineering bearing pad
  bronzeLiner: '#B48844',
  concretePocket: '#7D8792',
  concreteCutEdge: '#E2E8F0',
  elastomerSeal: '#262C34',

  // KLCC Park & city surroundings
  parkGrass: '#3F7A47',
  parkGrassDark: '#2E5E36',
  poolWater: '#2F88A8',
  plazaStone: '#D5CFC3',
  cityMid: '#7A8C9E',
  cityFar: '#9DB0C2',

  // Semantic engineering indicators
  safeGreen: '#10B981',
  dangerRed: '#EF4444',
  warnAmber: '#F59E0B',
  blueprintCyan: '#38BDF8',
  windWhite: '#E0F2FE',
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

/** Tropical blue Kuala Lumpur daytime sky dome (256x256). */
export function getKlSkyDayTexture(): THREE.CanvasTexture {
  return cached('v73-sky-day', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, 0, s);
        g.addColorStop(0.0, '#1863B8');
        g.addColorStop(0.28, '#4F9EE3');
        g.addColorStop(0.50, '#BDE1F8');
        g.addColorStop(0.62, '#EAF5FC');
        g.addColorStop(0.75, '#C8D9E6');
        g.addColorStop(1.0, '#9DB3C4');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);

        // Bright tropical sun halo
        const sun = ctx.createRadialGradient(s * 0.72, s * 0.24, 5, s * 0.72, s * 0.24, 68);
        sun.addColorStop(0, 'rgba(255,253,242,0.96)');
        sun.addColorStop(0.28, 'rgba(255,244,210,0.45)');
        sun.addColorStop(1, 'rgba(255,244,210,0)');
        ctx.fillStyle = sun;
        ctx.fillRect(0, 0, s, s);

        // Soft wispy cumulus bands
        ctx.fillStyle = 'rgba(255,255,255,0.42)';
        const puffs: [number, number, number, number][] = [
          [0.2, 0.34, 34, 9],
          [0.26, 0.33, 24, 8],
          [0.52, 0.39, 42, 8],
          [0.84, 0.36, 30, 9],
          [0.12, 0.44, 36, 7],
          [0.68, 0.46, 38, 7],
        ];
        for (const [cx, cy, rx, ry] of puffs) {
          ctx.beginPath();
          ctx.ellipse(s * cx, s * cy, rx, ry, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      },
      false
    )
  );
}

/** Golden hour Kuala Lumpur sky dome for Scene 5 closing (256x256). */
export function getKlSkyGoldenTexture(): THREE.CanvasTexture {
  return cached('v73-sky-golden', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, 0, s);
        g.addColorStop(0.0, '#1C366B');
        g.addColorStop(0.26, '#5A5C92');
        g.addColorStop(0.45, '#E4895E');
        g.addColorStop(0.58, '#F9CB8A');
        g.addColorStop(0.69, '#FCE1B5');
        g.addColorStop(1.0, '#8A6F62');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);

        const sun = ctx.createRadialGradient(s * 0.25, s * 0.46, 6, s * 0.25, s * 0.46, 76);
        sun.addColorStop(0, 'rgba(255,248,214,0.95)');
        sun.addColorStop(0.32, 'rgba(253,186,116,0.52)');
        sun.addColorStop(1, 'rgba(253,186,116,0)');
        ctx.fillStyle = sun;
        ctx.fillRect(0, 0, s, s);

        ctx.fillStyle = 'rgba(255,214,165,0.34)';
        ctx.beginPath();
        ctx.ellipse(s * 0.56, s * 0.41, 48, 8, 0, 0, Math.PI * 2);
        ctx.ellipse(s * 0.80, s * 0.38, 34, 7, 0, 0, Math.PI * 2);
        ctx.fill();
      },
      false
    )
  );
}

/** Iconic Petronas Towers stainless-steel & blue-silver curtain wall facade (256x256). */
export function getPetronasFacadeTexture(): THREE.CanvasTexture {
  const tex = cached('v73-petronas-facade', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7301);
      // Base reflective blue-silver glazing
      ctx.fillStyle = '#537EA3';
      ctx.fillRect(0, 0, s, s);

      // Horizontal floor spandrels & sunshade stainless ribbons (16 floors per tile)
      const rows = 16;
      const rh = s / rows;
      const cols = 16;
      const cw = s / cols;

      for (let r = 0; r < rows; r++) {
        const y = r * rh;
        // Upper window band gradient (sky reflection hint)
        const g = ctx.createLinearGradient(0, y, 0, y + rh);
        g.addColorStop(0, '#365B80');
        g.addColorStop(0.45, '#5C8EB8');
        g.addColorStop(1, '#2D4D6E');
        ctx.fillStyle = g;
        ctx.fillRect(0, y + 4, s, rh - 5);

        // Occasional subtle warm/cool lit interior window variation
        for (let c = 0; c < cols; c++) {
          const rnd = rand();
          if (rnd > 0.72) {
            ctx.fillStyle = 'rgba(224,242,254,0.28)';
            ctx.fillRect(c * cw + 1, y + 5, cw - 2, rh - 7);
          } else if (rnd < 0.08) {
            ctx.fillStyle = 'rgba(255,243,205,0.22)';
            ctx.fillRect(c * cw + 1, y + 5, cw - 2, rh - 7);
          }
        }

        // Crisp bright brushed stainless-steel spandrel + sunshade edge
        ctx.fillStyle = '#DCE4EC';
        ctx.fillRect(0, y, s, 4.2);
        ctx.fillStyle = '#92A4B6';
        ctx.fillRect(0, y + 4.2, s, 1.4);
      }

      // Vertical stainless steel mullions
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = c % 4 === 0 ? 'rgba(226,232,240,0.85)' : 'rgba(186,200,214,0.52)';
        ctx.fillRect(c * cw, 0, c % 4 === 0 ? 2.4 : 1.1, s);
      }
    })
  );
  tex.repeat.set(3, 4);
  return tex;
}

/** Brushed stainless steel cladding for Petronas columns, ribs, and roof caps (256x256). */
export function getBrushedSteelTexture(): THREE.CanvasTexture {
  return cached('v73-brushed-steel', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7302);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 2) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.14)' : 'rgba(71,85,105,0.10)';
        ctx.fillRect(0, y, s, 2);
      }
      // Subtle architectural cladding panel seams
      ctx.strokeStyle = 'rgba(71,85,105,0.28)';
      ctx.lineWidth = 2;
      for (let p = 0; p < s; p += 64) {
        ctx.beginPath();
        ctx.moveTo(0, p);
        ctx.lineTo(s, p);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(p, 0);
        ctx.lineTo(p, s);
        ctx.stroke();
      }
    })
  );
}

/** Dark structural steel plate texture for V-legs, girders, and bearing housing (256x256). */
export function getDarkStructuralSteelTexture(): THREE.CanvasTexture {
  return cached('v73-dark-steel', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7303);
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 2) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(226,232,240,0.06)' : 'rgba(15,23,42,0.11)';
        ctx.fillRect(0, y, s, 2);
      }
      ctx.strokeStyle = 'rgba(203,213,225,0.18)';
      ctx.lineWidth = 2;
      ctx.strokeRect(4, 4, s - 8, s - 8);
      // Faint bolt seam line accents
      ctx.fillStyle = 'rgba(203,213,225,0.22)';
      for (let x = 20; x < s - 12; x += 28) {
        ctx.fillRect(x, 10, 3, 3);
        ctx.fillRect(x, s - 13, 3, 3);
      }
    })
  );
}

/** Machined forged chrome sphere texture so bearing ball rotation is unmistakably readable (256x256). */
export function getMachinedBallTexture(): THREE.CanvasTexture {
  return cached('v73-machined-ball', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7304);
      ctx.fillStyle = '#D9E3EE';
      ctx.fillRect(0, 0, s, s);

      // Subtle concentric lathe turning grooves
      for (let y = 0; y < s; y += 4) {
        ctx.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.24)' : 'rgba(71,85,105,0.14)';
        ctx.fillRect(0, y, s, 2);
      }
      // Subtle lubrication / alignment reference meridian bands (makes rotation clearly visible!)
      ctx.fillStyle = 'rgba(30,64,96,0.38)';
      ctx.fillRect(0, s * 0.48, s, 5);
      ctx.fillStyle = 'rgba(14,165,233,0.42)';
      ctx.fillRect(s * 0.24, 0, 5, s);
      ctx.fillRect(s * 0.74, 0, 5, s);

      for (let i = 0; i < 180; i++) {
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.fillRect(rand() * s, rand() * s, 2, 1.5);
      }
    })
  );
}

/** Reinforced concrete wall texture for tower shear pocket cutaway (256x256). */
export function getPocketConcreteTexture(): THREE.CanvasTexture {
  return cached('v73-pocket-concrete', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7305);
      ctx.fillStyle = '#85909B';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 650; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(30,41,59,0.10)';
        ctx.fillRect(rand() * s, rand() * s, 3 + rand() * 5, 2 + rand() * 3);
      }
      // Formwork tie seams
      ctx.strokeStyle = 'rgba(51,65,85,0.24)';
      ctx.lineWidth = 2;
      for (let y = 0; y <= s; y += 64) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(s, y);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(128, 0);
      ctx.lineTo(128, s);
      ctx.stroke();
    })
  );
}

/** KLCC Park lush tropical grass texture (256x256). */
export function getKlccGrassTexture(): THREE.CanvasTexture {
  const tex = cached('v73-klcc-grass', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7306);
      ctx.fillStyle = '#3F7846';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 500; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(92,158,86,0.28)' : 'rgba(35,76,42,0.24)';
        ctx.fillRect(rand() * s, rand() * s, 8 + rand() * 14, 6 + rand() * 10);
      }
      // Soft curved mowed lawn stripes
      ctx.fillStyle = 'rgba(130,196,112,0.10)';
      for (let x = 0; x < s; x += 32) {
        ctx.fillRect(x, 0, 14, s);
      }
    })
  );
  tex.repeat.set(8, 8);
  return tex;
}

/** Surrounding Kuala Lumpur skyscraper window grid texture (128x256). */
export function getCityBuildingTexture(): THREE.CanvasTexture {
  const tex = cached('v73-city-bldg', () =>
    makeCanvasTexture(128, (ctx, s) => {
      const rand = mulberry32(7307);
      ctx.fillStyle = '#62788E';
      ctx.fillRect(0, 0, s, s);
      for (let y = 4; y < s; y += 12) {
        for (let x = 4; x < s; x += 10) {
          const lit = rand() > 0.62;
          ctx.fillStyle = lit ? 'rgba(219,234,254,0.62)' : 'rgba(30,41,59,0.42)';
          ctx.fillRect(x, y, 6, 8);
        }
      }
    })
  );
  tex.repeat.set(1, 2);
  return tex;
}

/** Engineering blueprint grid texture for Scene 5 closing schematic accent (256x256). */
export function getBlueprintGridTexture(): THREE.CanvasTexture {
  const tex = cached('v73-blueprint', () =>
    makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#0B3E61';
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = 'rgba(125,211,252,0.22)';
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
      ctx.strokeStyle = 'rgba(186,230,253,0.44)';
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
  tex.repeat.set(3, 2);
  return tex;
}
