import * as THREE from 'three';

/**
 * Procedural CanvasTexture library — Episode 74: Pont du Gard & Chorobates.
 * Standar Visual V3.5 (Architectural & Engineering Realism — benchmark ep68).
 * ALL CanvasTextures strictly <= 256x256 for fast GitHub Actions --gl=swangle rendering.
 */
export const V74_COLORS = {
  // Mediterranean Southern France daylight & golden hour palette
  skyDayTop: '#1F6EB8',
  skyDayHorizon: '#D4EBFA',
  fogDay: '#CFE5F4',
  fogGolden: '#E9B98A',

  // Pont du Gard warm ochre/cream limestone
  limestoneBase: '#DFC79C',
  limestoneLight: '#EDE0C2',
  limestoneDark: '#B89B6E',
  limestoneShadow: '#8F7552',
  cliffRock: '#C6B79D',
  cliffStrata: '#9E8F76',

  // Gardon River & Provence hills
  riverTurquoise: '#2C8EA8',
  riverDeep: '#1E647B',
  pineGreen: '#3C5E3A',
  oliveGreen: '#5B7448',
  hillMeadow: '#6F844E',

  // Chorobates Oak Timber & Aged Bronze
  oakMain: '#7E532E',
  oakDark: '#52341A',
  bronzeMain: '#B98D49',
  bronzeDark: '#7C5A28',
  waterClear: '#38BDF8',

  // Technical HUD / force indicators
  forceGold: '#FACC15',
  safeGreen: '#10B981',
  dangerRed: '#EF4444',
  warnAmber: '#F59E0B',
  blueprintBlue: '#0C4A6E',
  blueprintCyan: '#7DD3FC',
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

/** Mediterranean clear blue sky with delicate wispy clouds (256x256). */
export function getMedSkyDayTexture(): THREE.CanvasTexture {
  return cached('v74-sky-day', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, 0, s);
        g.addColorStop(0.0, '#1B65AC');
        g.addColorStop(0.28, '#4E9BDE');
        g.addColorStop(0.50, '#AED6F3');
        g.addColorStop(0.64, '#E0F0FA');
        g.addColorStop(1.0, '#BDD5C2');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);

        // Warm Mediterranean sun disk & soft halo
        const sun = ctx.createRadialGradient(s * 0.72, s * 0.24, 5, s * 0.72, s * 0.24, 68);
        sun.addColorStop(0, 'rgba(255, 252, 232, 0.96)');
        sun.addColorStop(0.28, 'rgba(255, 239, 194, 0.44)');
        sun.addColorStop(1, 'rgba(255, 239, 194, 0)');
        ctx.fillStyle = sun;
        ctx.fillRect(0, 0, s, s);

        // Wispy cirrus/cumulus bands
        ctx.fillStyle = 'rgba(255,255,255,0.52)';
        const drawCloud = (cx: number, cy: number, rx: number, ry: number) => {
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
          ctx.ellipse(cx - rx * 0.45, cy + 2, rx * 0.65, ry * 0.75, 0, 0, Math.PI * 2);
          ctx.ellipse(cx + rx * 0.42, cy + 1, rx * 0.58, ry * 0.7, 0, 0, Math.PI * 2);
          ctx.fill();
        };
        drawCloud(s * 0.24, s * 0.27, 28, 8);
        drawCloud(s * 0.52, s * 0.34, 24, 7);
        drawCloud(s * 0.85, s * 0.38, 22, 6);
      },
      false
    )
  );
}

/** Mediterranean Golden Hour sunset sky overlay (256x256). */
export function getMedSkyGoldenTexture(): THREE.CanvasTexture {
  return cached('v74-sky-golden', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, 0, s);
        g.addColorStop(0.0, '#1E3A6D');
        g.addColorStop(0.26, '#5A5B8D');
        g.addColorStop(0.46, '#D98664');
        g.addColorStop(0.58, '#F6C07B');
        g.addColorStop(0.72, '#E9B98A');
        g.addColorStop(1.0, '#8A674C');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);

        const sun = ctx.createRadialGradient(s * 0.64, s * 0.48, 8, s * 0.64, s * 0.48, 92);
        sun.addColorStop(0, 'rgba(255, 246, 200, 0.96)');
        sun.addColorStop(0.32, 'rgba(251, 176, 94, 0.56)');
        sun.addColorStop(1, 'rgba(251, 176, 94, 0)');
        ctx.fillStyle = sun;
        ctx.fillRect(0, 0, s, s);
      },
      false
    )
  );
}

/** Roman porous yellow-cream ashlar limestone masonry with sharp dry-stone joints (256x256). */
export function getLimestoneBlockTexture(repeatX = 2, repeatY = 2): THREE.CanvasTexture {
  const base = cached('v74-limestone-ashlar', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7401);
      ctx.fillStyle = '#D9BF93';
      ctx.fillRect(0, 0, s, s);

      const rows = 8;
      const rowH = s / rows;
      const tones = ['#E4CFA7', '#DBC194', '#CEB180', '#EAD8B3', '#C9A978'];

      for (let r = 0; r < rows; r++) {
        const y = r * rowH;
        const offset = (r % 2) * 32;
        const colW = 64;
        for (let x = -colW; x < s + colW; x += colW) {
          const bx = x + offset;
          ctx.fillStyle = tones[Math.floor(rand() * tones.length)];
          ctx.fillRect(bx + 1, y + 1, colW - 2, rowH - 2);

          // Subtle chisel bevel top highlight & bottom shadow
          ctx.fillStyle = 'rgba(255, 248, 228, 0.25)';
          ctx.fillRect(bx + 1, y + 1, colW - 2, 3);
          ctx.fillStyle = 'rgba(92, 68, 40, 0.22)';
          ctx.fillRect(bx + 1, y + rowH - 3, colW - 2, 2);

          // Crisp dry-stone seam joint
          ctx.strokeStyle = 'rgba(84, 60, 34, 0.62)';
          ctx.lineWidth = 2;
          ctx.strokeRect(bx + 0.5, y + 0.5, colW - 1, rowH - 1);
        }
      }

      // Limestone pores & warm weathering speckles
      for (let i = 0; i < 620; i++) {
        const px = rand() * s;
        const py = rand() * s;
        ctx.fillStyle = rand() > 0.45 ? 'rgba(98, 72, 42, 0.22)' : 'rgba(255, 246, 222, 0.22)';
        ctx.fillRect(px, py, 1.5 + rand() * 2.5, 1.2 + rand() * 1.6);
      }
    })
  );
  const cloned = base.clone();
  cloned.needsUpdate = true;
  cloned.repeat.set(repeatX, repeatY);
  return cloned;
}

/** Single sculpted porous limestone voussoir block face (256x256). */
export function getVoussoirStoneTexture(): THREE.CanvasTexture {
  return cached('v74-voussoir', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7402);
      ctx.fillStyle = '#DEC598';
      ctx.fillRect(0, 0, s, s);

      // Subtle fossil/sedimentary strata bands
      for (let y = 0; y < s; y += 6) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255, 248, 230, 0.16)' : 'rgba(130, 98, 62, 0.12)';
        ctx.fillRect(0, y, s, 3 + rand() * 4);
      }
      // Pitting pores
      for (let i = 0; i < 520; i++) {
        ctx.fillStyle = rand() > 0.45 ? 'rgba(92, 66, 38, 0.22)' : 'rgba(255, 250, 232, 0.22)';
        ctx.fillRect(rand() * s, rand() * s, 2 + rand() * 3, 1.5 + rand() * 2);
      }
      // Subtle chiselled border frame
      ctx.strokeStyle = 'rgba(84, 58, 32, 0.52)';
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, s - 8, s - 8);
    })
  );
}

/** Stratified limestone cliff face of the Gardon gorge (256x256). */
export function getLimestoneCliffTexture(): THREE.CanvasTexture {
  const tex = cached('v74-cliff', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7403);
      ctx.fillStyle = '#B8A88D';
      ctx.fillRect(0, 0, s, s);

      for (let y = 0; y < s; y += 10) {
        const shades = ['#C9BA9E', '#B1A186', '#9D8E75', '#D2C5AC', '#8C7E66'];
        ctx.fillStyle = shades[Math.floor(rand() * shades.length)];
        ctx.fillRect(0, y, s, 6 + rand() * 8);
        ctx.fillStyle = 'rgba(65, 56, 42, 0.28)';
        ctx.fillRect(0, y + 6, s, 2);
      }
      // Vertical fracture cracks
      ctx.strokeStyle = 'rgba(62, 52, 38, 0.34)';
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 18; i++) {
        const x = rand() * s;
        ctx.beginPath();
        ctx.moveTo(x, rand() * s * 0.4);
        ctx.lineTo(x + (rand() - 0.5) * 18, rand() * s);
        ctx.stroke();
      }
    })
  );
  tex.repeat.set(3, 2);
  return tex;
}

/** Clear turquoise Gardon River ripples texture (256x256, scrolls smoothly). */
export function getRiverWaterTexture(): THREE.CanvasTexture {
  const tex = cached('v74-river', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7404);
      const g = ctx.createLinearGradient(0, 0, s, 0);
      g.addColorStop(0.0, '#1D6B82');
      g.addColorStop(0.28, '#2C8EA8');
      g.addColorStop(0.55, '#3AA7BE');
      g.addColorStop(0.82, '#2B8BA5');
      g.addColorStop(1.0, '#1C667D');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);

      // Sparkling sunlit current streaks
      for (let i = 0; i < 110; i++) {
        const x = rand() * s;
        const y = rand() * s;
        const h = 14 + rand() * 34;
        ctx.fillStyle =
          rand() > 0.35 ? 'rgba(210, 244, 255, 0.24)' : 'rgba(22, 78, 99, 0.25)';
        ctx.fillRect(x, y, 2.2 + rand() * 3.5, h);
      }
    })
  );
  tex.repeat.set(2, 5);
  return tex;
}

/** Warm seasoned oak timber grain for the Roman Chorobates surveying bench (256x256). */
export function getOakWoodTexture(): THREE.CanvasTexture {
  const tex = cached('v74-oak', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7405);
      ctx.fillStyle = '#875930';
      ctx.fillRect(0, 0, s, s);

      for (let y = 0; y < s; y += 2) {
        const wave = Math.sin(y * 0.14) * 0.5 + 0.5;
        ctx.fillStyle =
          wave > 0.5 ? 'rgba(168, 114, 62, 0.28)' : 'rgba(66, 38, 16, 0.28)';
        ctx.fillRect(0, y, s, 2);
      }
      // Subtle long wood fibres
      ctx.strokeStyle = 'rgba(54, 30, 12, 0.34)';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 28; i++) {
        const yy = rand() * s;
        ctx.beginPath();
        ctx.moveTo(0, yy);
        ctx.bezierCurveTo(s * 0.35, yy + (rand() - 0.5) * 14, s * 0.7, yy + (rand() - 0.5) * 14, s, yy);
        ctx.stroke();
      }
      // Occasional timber knot
      ctx.fillStyle = 'rgba(58, 32, 14, 0.45)';
      ctx.beginPath();
      ctx.ellipse(s * 0.35, s * 0.62, 14, 6, 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(s * 0.74, s * 0.28, 10, 5, -0.08, 0, Math.PI * 2);
      ctx.fill();
    })
  );
  tex.repeat.set(2, 1);
  return tex;
}

/** Sunlit Mediterranean dry grass & olive meadow terrain (256x256). */
export function getTerrainGrassTexture(): THREE.CanvasTexture {
  const tex = cached('v74-grass', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7406);
      ctx.fillStyle = '#6B8249';
      ctx.fillRect(0, 0, s, s);

      for (let i = 0; i < 700; i++) {
        const c = rand();
        ctx.fillStyle =
          c < 0.33
            ? 'rgba(84, 110, 54, 0.45)'
            : c < 0.66
            ? 'rgba(134, 152, 82, 0.38)'
            : 'rgba(182, 166, 114, 0.24)';
        ctx.fillRect(rand() * s, rand() * s, 4 + rand() * 8, 3 + rand() * 6);
      }
    })
  );
  tex.repeat.set(8, 8);
  return tex;
}

/** Striped Roman wooden sighting staff / target rod (128x256). */
export function getLevelingStaffTexture(): THREE.CanvasTexture {
  return cached('v74-staff', () =>
    makeCanvasTexture(
      128,
      (ctx, s) => {
        ctx.fillStyle = '#F5EFE2';
        ctx.fillRect(0, 0, s, s);
        const bands = 12;
        const bh = s / bands;
        for (let i = 0; i < bands; i++) {
          ctx.fillStyle = i % 2 === 0 ? '#991B1B' : '#F5EFE2';
          ctx.fillRect(0, i * bh, s, bh);
          ctx.fillStyle = '#1E293B';
          ctx.fillRect(0, i * bh, s * 0.32, bh * 0.22);
        }
        // Center target cross marker near beam sight height
        const ty = s * 0.44;
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(0, ty - 6, s, 12);
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(0, ty - 2, s, 4);
      },
      false
    )
  );
}

/** Crisp architectural blueprint grid texture for Scene 5 closing overlay (256x256). */
export function getBlueprintGridTexture(): THREE.CanvasTexture {
  const tex = cached('v74-blueprint', () =>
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
  tex.repeat.set(3, 2);
  return tex;
}

/** Fine engraved bronze index plate texture for Chorobates plumb bob zero line (128x128). */
export function getBronzeScaleTexture(): THREE.CanvasTexture {
  return cached('v74-bronze-scale', () =>
    makeCanvasTexture(
      128,
      (ctx, s) => {
        ctx.fillStyle = '#B88943';
        ctx.fillRect(0, 0, s, s);
        // Subtle brushed sheen
        for (let y = 0; y < s; y += 3) {
          ctx.fillStyle = y % 6 === 0 ? 'rgba(255, 232, 178, 0.16)' : 'rgba(66, 44, 14, 0.14)';
          ctx.fillRect(0, y, s, 2);
        }
        // Dark border
        ctx.strokeStyle = '#3F280B';
        ctx.lineWidth = 4;
        ctx.strokeRect(2, 2, s - 4, s - 4);
        // Graduation ticks left & right
        ctx.fillStyle = '#2B1B06';
        for (let i = -3; i <= 3; i++) {
          const x = s / 2 + i * 14;
          const h = i === 0 ? s * 0.72 : s * 0.28;
          ctx.fillRect(x - (i === 0 ? 2 : 1), s - h - 8, i === 0 ? 4 : 2, h);
        }
        // Highlighted zero arrow
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(s / 2 - 1.5, 10, 3, s - 20);
      },
      false
    )
  );
}
