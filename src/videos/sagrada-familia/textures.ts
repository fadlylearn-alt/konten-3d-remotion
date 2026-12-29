import * as THREE from 'three';

/**
 * Token warna & tekstur prosedural Episode 72 — Sagrada Família (Antoni Gaudí)
 * Model Rantai Terbalik & Kurva Katenaria.
 * Standar Visual V3.5 (Architectural & Engineering Realism — benchmark ep68).
 * Seluruh CanvasTexture WAJIB <= 256x256 agar sangat cepat di CPU runner (--gl=swangle).
 */
export const V72_COLORS = {
  // Interior Katedral Sagrada Família
  fogCathedral: '#E6D6BE',
  fogCathedralGolden: '#D9A773',
  sandstoneLight: '#E8CFA8',
  sandstoneMid: '#D4B082',
  sandstoneDark: '#A8835A',
  graniteFloor: '#DDD6CA',
  brassInlay: '#B8893D',
  vaultIvory: '#EFE2CB',
  vaultGold: '#F4C97A',
  stainedWarm: '#F59E0B',
  stainedCool: '#0EA5E9',
  stainedEmerald: '#10B981',

  // Bengkel Kerja Abad ke-19 (Workshop Gaudí)
  fogWorkshop: '#3B2C20',
  plasterWall: '#C49A74',
  brickBase: '#8E4B35',
  oakDark: '#4A3121',
  oakMid: '#6E4A30',
  oakLight: '#916745',
  parchment: '#F1E5C8',
  ironChain: '#595E66',
  brassPivot: '#C99A44',
  burlapBag: '#B8976B',
  twine: '#8C6D46',
  mirrorTint: '#A9CEE0',

  // Indikator Fisika & Blueprint
  tensionBlue: '#38BDF8',
  tensionDeep: '#0284C7',
  compressionGold: '#F59E0B',
  compressionGreen: '#10B981',
  dangerRed: '#EF4444',
  blueprintBg: '#0C4A6E',
  blueprintLine: '#7DD3FC',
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

/** Tekstur batu pasir Montjuïc hangat berpori dengan sambungan blok halus (256x256). */
export function getSandstoneTexture(repeatX = 1, repeatY = 2): THREE.CanvasTexture {
  const key = `v72-sandstone-${repeatX}-${repeatY}`;
  const tex = cached(key, () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7201);
      ctx.fillStyle = '#DFC39B';
      ctx.fillRect(0, 0, s, s);

      // Lapisan sedimen horizontal halus khas batu pasir
      for (let y = 0; y < s; y += 6) {
        const bright = rand() > 0.5;
        ctx.fillStyle = bright ? 'rgba(255, 245, 224, 0.20)' : 'rgba(155, 118, 76, 0.14)';
        ctx.fillRect(0, y, s, 3 + rand() * 4);
      }

      // Garis blok batu ashlar tersusun staggered
      const rowH = 32;
      ctx.strokeStyle = 'rgba(122, 88, 52, 0.26)';
      ctx.lineWidth = 1.4;
      for (let row = 0; row < s / rowH; row++) {
        const y = row * rowH;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(s, y);
        ctx.stroke();
        const offset = row % 2 === 0 ? 0 : 32;
        for (let x = offset; x < s; x += 64) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + rowH);
          ctx.stroke();
          // Variasi tonal per blok
          ctx.fillStyle = rand() > 0.5 ? 'rgba(255,248,232,0.08)' : 'rgba(130,96,58,0.09)';
          ctx.fillRect(x + 1, y + 1, 62, rowH - 2);
        }
      }

      // Pori pasir halus
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = rand() > 0.48 ? 'rgba(110, 80, 48, 0.16)' : 'rgba(255, 248, 234, 0.18)';
        ctx.fillRect(rand() * s, rand() * s, 1.8 + rand() * 2.2, 1.4);
      }
    })
  );
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

/** Tekstur lantai batu granit berubin halus ala katedral dengan inlay kuningan (256x256). */
export function getCathedralFloorTexture(): THREE.CanvasTexture {
  const tex = cached('v72-cathedral-floor', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7202);
      ctx.fillStyle = '#DDD6CA';
      ctx.fillRect(0, 0, s, s);

      const tile = 64;
      for (let y = 0; y < s; y += tile) {
        for (let x = 0; x < s; x += tile) {
          const alt = ((x / tile) + (y / tile)) % 2 === 0;
          ctx.fillStyle = alt ? '#EAE3D6' : '#C8BEB0';
          ctx.fillRect(x, y, tile, tile);

          // Bintik granit halus
          for (let i = 0; i < 48; i++) {
            ctx.fillStyle = rand() > 0.5 ? 'rgba(85,78,68,0.12)' : 'rgba(255,252,246,0.18)';
            ctx.fillRect(x + rand() * tile, y + rand() * tile, 2, 2);
          }

          // Nat halus
          ctx.strokeStyle = 'rgba(112, 96, 76, 0.35)';
          ctx.lineWidth = 1.6;
          ctx.strokeRect(x, y, tile, tile);
        }
      }

      // Inlay berlian kuningan di titik temu ubin
      ctx.fillStyle = '#B8893D';
      for (let y = 0; y <= s; y += tile) {
        for (let x = 0; x <= s; x += tile) {
          ctx.beginPath();
          ctx.moveTo(x, y - 5);
          ctx.lineTo(x + 5, y);
          ctx.lineTo(x, y + 5);
          ctx.lineTo(x - 5, y);
          ctx.closePath();
          ctx.fill();
        }
      }
    })
  );
  tex.repeat.set(8, 12);
  return tex;
}

/** Tekstur kaca patri (stained glass) geometris warna-warni Sagrada Família (256x256). */
export function getStainedGlassTexture(side: 'warm' | 'cool'): THREE.CanvasTexture {
  return cached(`v72-stained-${side}`, () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        const rand = mulberry32(side === 'warm' ? 7203 : 7204);
        const palette =
          side === 'warm'
            ? ['#FDE68A', '#F59E0B', '#EA580C', '#DC2626', '#FBBF24', '#FB923C']
            : ['#BAE6FD', '#0EA5E9', '#06B6D4', '#10B981', '#38BDF8', '#34D399'];

        ctx.fillStyle = '#1E1B18';
        ctx.fillRect(0, 0, s, s);

        const cols = 6;
        const rows = 10;
        const cw = s / cols;
        const rh = s / rows;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const idx = Math.floor(rand() * palette.length);
            ctx.fillStyle = palette[idx];
            ctx.fillRect(c * cw + 2, r * rh + 2, cw - 4, rh - 4);
            // Gradasi kaca tembus cahaya
            const g = ctx.createLinearGradient(c * cw, r * rh, c * cw, (r + 1) * rh);
            g.addColorStop(0, 'rgba(255,255,255,0.28)');
            g.addColorStop(1, 'rgba(0,0,0,0.14)');
            ctx.fillStyle = g;
            ctx.fillRect(c * cw + 2, r * rh + 2, cw - 4, rh - 4);
          }
        }

        // Rose rosette lingkaran atas
        const cx = s * 0.5;
        const cy = s * 0.22;
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#1F1A17';
        ctx.fillStyle = side === 'warm' ? '#FEF08A' : '#A7F3D0';
        ctx.beginPath();
        ctx.arc(cx, cy, 42, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(a) * 42, cy + Math.sin(a) * 42);
          ctx.stroke();
        }
      },
      false
    )
  );
}

/** Tekstur dinding bata & plester tua hangat bengkel abad ke-19 (256x256). */
export function getWorkshopWallTexture(): THREE.CanvasTexture {
  const tex = cached('v72-workshop-wall', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7205);
      // Dasar mortar plester krem kecokelatan
      ctx.fillStyle = '#B89778';
      ctx.fillRect(0, 0, s, s);

      const brickH = 16;
      const brickW = 42;
      for (let row = 0; row < s / brickH; row++) {
        const y = row * brickH;
        const offset = row % 2 === 0 ? 0 : -brickW / 2;
        for (let x = offset; x < s; x += brickW) {
          const r = 138 + Math.floor((rand() - 0.5) * 32);
          const g = 78 + Math.floor((rand() - 0.5) * 20);
          const b = 55 + Math.floor((rand() - 0.5) * 16);
          ctx.fillStyle = `rgb(${r},${g},${b})`;
          ctx.fillRect(x + 2, y + 2, brickW - 4, brickH - 4);
        }
      }

      // Lapisan plester tua sebagian (aged workshop patina)
      for (let i = 0; i < 9; i++) {
        const px = rand() * s;
        const py = rand() * s;
        const rad = 26 + rand() * 44;
        const grad = ctx.createRadialGradient(px, py, 4, px, py, rad);
        grad.addColorStop(0, 'rgba(205, 174, 138, 0.58)');
        grad.addColorStop(1, 'rgba(205, 174, 138, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, s, s);
      }
    })
  );
  tex.repeat.set(3, 2);
  return tex;
}

/** Tekstur serat kayu oak hangat untuk plafon, meja gambar & lantai bengkel (256x256). */
export function getOakWoodTexture(repeatX = 2, repeatY = 2, dark = false): THREE.CanvasTexture {
  const key = `v72-oak-${repeatX}-${repeatY}-${dark ? 'd' : 'l'}`;
  const tex = cached(key, () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(dark ? 7206 : 7207);
      ctx.fillStyle = dark ? '#563925' : '#855C3B';
      ctx.fillRect(0, 0, s, s);

      // Papan kayu horizontal
      const plankH = 32;
      for (let p = 0; p < s / plankH; p++) {
        const y0 = p * plankH;
        const shade = (rand() - 0.5) * 18;
        ctx.fillStyle = dark
          ? `rgb(${84 + shade}, ${56 + shade * 0.7}, ${36 + shade * 0.5})`
          : `rgb(${132 + shade}, ${92 + shade * 0.7}, ${58 + shade * 0.5})`;
        ctx.fillRect(0, y0, s, plankH);

        // Serat kayu memanjang
        for (let i = 0; i < 16; i++) {
          const gy = y0 + rand() * plankH;
          ctx.strokeStyle = rand() > 0.5 ? 'rgba(40,22,10,0.18)' : 'rgba(210,170,120,0.10)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.bezierCurveTo(s * 0.33, gy + (rand() - 0.5) * 5, s * 0.66, gy + (rand() - 0.5) * 5, s, gy);
          ctx.stroke();
        }

        // Sambungan papan
        ctx.strokeStyle = 'rgba(28, 16, 8, 0.45)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, y0);
        ctx.lineTo(s, y0);
        ctx.stroke();
      }
    })
  );
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

/** Tekstur kain goni tenun halus untuk kantong pemberat pasir mini (128x128). */
export function getBurlapTexture(): THREE.CanvasTexture {
  return cached('v72-burlap', () =>
    makeCanvasTexture(128, (ctx, s) => {
      const rand = mulberry32(7208);
      ctx.fillStyle = '#B89566';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < s; i += 4) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(92, 66, 38, 0.25)' : 'rgba(232, 206, 162, 0.22)';
        ctx.fillRect(0, i, s, 2);
        ctx.fillRect(i, 0, 2, s);
      }
    })
  );
}

/** Tekstur plester kubah batu langit-langit hiperboloid Sagrada Família (256x256). */
export function getVaultTexture(): THREE.CanvasTexture {
  const tex = cached('v72-vault', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7209);
      ctx.fillStyle = '#F0E3CC';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 160; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,250,240,0.22)' : 'rgba(176,144,104,0.12)';
        ctx.beginPath();
        ctx.arc(rand() * s, rand() * s, 4 + rand() * 14, 0, Math.PI * 2);
        ctx.fill();
      }
      // Garis rusuk kubah tipis
      ctx.strokeStyle = 'rgba(148,118,82,0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, s / 2);
      ctx.lineTo(s, s / 2);
      ctx.moveTo(s / 2, 0);
      ctx.lineTo(s / 2, s);
      ctx.stroke();
    })
  );
  tex.repeat.set(3, 3);
  return tex;
}

/** Tekstur blueprint arsitektural gelap untuk aksen kurva katenaria di penutup (256x256). */
export function getBlueprintTexture(): THREE.CanvasTexture {
  const tex = cached('v72-blueprint', () =>
    makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#0B3F61';
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.20)';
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
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.44)';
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
  tex.repeat.set(2, 2);
  return tex;
}

/** Tekstur kertas gambar arsitek abad ke-19 di meja bengkel Gaudí (256x256). */
export function getParchmentSketchTexture(): THREE.CanvasTexture {
  return cached('v72-parchment', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        ctx.fillStyle = '#F2E5C6';
        ctx.fillRect(0, 0, s, s);
        ctx.strokeStyle = 'rgba(120, 82, 48, 0.25)';
        ctx.lineWidth = 2;
        ctx.strokeRect(10, 10, s - 20, s - 20);

        // Sketsa lengkungan katenaria tinta sepia
        ctx.strokeStyle = '#5C3A21';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let i = 0; i <= 40; i++) {
          const t = i / 40;
          const x = 32 + t * (s - 64);
          const u = (t - 0.5) * 2.4;
          const y = s * 0.72 - (Math.cosh(1.2) - Math.cosh(u)) * 90;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Sketsa bayangan terbalik putus-putus
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = '#0369A1';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i <= 40; i++) {
          const t = i / 40;
          const x = 32 + t * (s - 64);
          const u = (t - 0.5) * 2.4;
          const y = s * 0.72 + (Math.cosh(1.2) - Math.cosh(u)) * 42;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      },
      false
    )
  );
}
