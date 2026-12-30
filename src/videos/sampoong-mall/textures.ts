import * as THREE from 'three';

/**
 * Token warna & tekstur prosedural Episode 75 — Tragedi Mal Sampoong 1995 (Geser Pons / Punching Shear)
 * Standar Visual V3.5 Architectural & Engineering Realism (benchmark kualitas ep68).
 * Seluruh CanvasTexture dibatasi <= 256x256 agar sangat ringan untuk CPU runner --gl=swangle.
 */
export const V75_COLORS = {
  // Langit sore cerah-mendung Seoul
  skyTop: '#4A739C',
  skyHorizon: '#D4DCE6',
  fogSeoul: '#CBD5E1',

  // Fasad Mal Sampoong ikonik (panel beton merah muda pucat / salmon krem)
  facadePink: '#E5B8B0',
  facadePinkDark: '#CF9A92',
  facadeCream: '#EAE1D4',
  windowGlass: '#3B5670',
  windowFrame: '#CBD5E1',
  canopyMetal: '#475569',

  // Lingkungan Kota Seoul
  asphalt: '#374151',
  sidewalk: '#B8BFC7',
  cityConcreteA: '#9BA5B1',
  cityConcreteB: '#B8C0C8',
  cityConcreteC: '#8E99A5',
  cityRoof: '#6B7280',
  treeGreen: '#466847',
  treeTrunk: '#5C4433',

  // Struktur Beton & Interior Pelat Datar
  concreteMatte: '#B8B5AD',
  concreteDark: '#87837B',
  concreteCutEdge: '#E5E7EB',
  floorTile: '#D8D4CC',
  rebarSteel: '#3A4350',
  rebarCut: '#94A3B8',
  chillerSteel: '#9AA4B2',
  chillerDark: '#3E4856',
  pipeCopper: '#B8734A',

  // Semantik Teknik
  safeGreen: '#10B981',
  warnAmber: '#F59E0B',
  dangerRed: '#EF4444',
  heatOrange: '#EA580C',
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

/** SkyDome sore cerah-mendung Seoul (256x256). */
export function getSeoulSkyTexture(): THREE.CanvasTexture {
  return cached('v75-seoul-sky', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, 0, s);
        g.addColorStop(0.0, '#3C648C');
        g.addColorStop(0.32, '#7398B8');
        g.addColorStop(0.52, '#CFD8E3');
        g.addColorStop(0.68, '#DFE3E8');
        g.addColorStop(1.0, '#9AA3AE');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);

        // Cahaya matahari lembut menembus awan tipis sore
        const sun = ctx.createRadialGradient(s * 0.68, s * 0.30, 8, s * 0.68, s * 0.30, 82);
        sun.addColorStop(0, 'rgba(255, 246, 224, 0.80)');
        sun.addColorStop(0.38, 'rgba(244, 226, 200, 0.30)');
        sun.addColorStop(1, 'rgba(244, 226, 200, 0)');
        ctx.fillStyle = sun;
        ctx.fillRect(0, 0, s, s);

        // Awan mendung halus berlapis
        ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
        ctx.beginPath();
        ctx.ellipse(s * 0.25, s * 0.25, 48, 12, 0, 0, Math.PI * 2);
        ctx.ellipse(s * 0.36, s * 0.23, 34, 10, 0, 0, Math.PI * 2);
        ctx.ellipse(s * 0.72, s * 0.35, 46, 11, 0, 0, Math.PI * 2);
        ctx.ellipse(s * 0.14, s * 0.36, 36, 9, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(180, 194, 210, 0.28)';
        ctx.beginPath();
        ctx.ellipse(s * 0.50, s * 0.29, 58, 11, 0, 0, Math.PI * 2);
        ctx.fill();
      },
      false
    )
  );
}

/** Beton bertulang matte berpori (256x256). */
export function getConcreteMatteTexture(repeatX = 2, repeatY = 2): THREE.CanvasTexture {
  const key = `v75-concrete-${repeatX}x${repeatY}`;
  return cached(key, () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7501);
      ctx.fillStyle = '#B8B4AC';
      ctx.fillRect(0, 0, s, s);

      // Variasi nada beton lembut
      for (let i = 0; i < 48; i++) {
        const x = rand() * s;
        const y = rand() * s;
        const r = 12 + rand() * 34;
        ctx.fillStyle = rand() > 0.5 ? 'rgba(235, 232, 224, 0.14)' : 'rgba(110, 106, 98, 0.14)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Garis bekisting (formwork panel joints)
      ctx.strokeStyle = 'rgba(92, 88, 82, 0.24)';
      ctx.lineWidth = 1.5;
      for (let y = 0; y <= s; y += 64) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(s, y);
        ctx.stroke();
      }
      for (let x = 0; x <= s; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, s);
        ctx.stroke();
      }

      // Pori agregat halus + tie holes
      for (let i = 0; i < 650; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(72, 68, 62, 0.16)' : 'rgba(244, 240, 232, 0.15)';
        ctx.fillRect(rand() * s, rand() * s, 1.5 + rand() * 2.5, 1.5 + rand() * 2);
      }
      ctx.fillStyle = 'rgba(70, 68, 64, 0.35)';
      for (let y = 32; y < s; y += 64) {
        for (let x = 32; x < s; x += 64) {
          ctx.beginPath();
          ctx.arc(x, y, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });
    tex.repeat.set(repeatX, repeatY);
    return tex;
  });
}

/** Tekstur panel fasad khas Mal Sampoong (beton merah muda pucat / salmon krem, 256x256). */
export function getSampoongFacadeTexture(): THREE.CanvasTexture {
  const tex = cached('v75-sampoong-facade', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7502);
      ctx.fillStyle = '#E2B4AC';
      ctx.fillRect(0, 0, s, s);

      for (let y = 0; y < s; y += 64) {
        for (let x = 0; x < s; x += 64) {
          const v = Math.floor((rand() - 0.5) * 14);
          ctx.fillStyle = `rgb(${226 + v}, ${180 + v}, ${172 + v})`;
          ctx.fillRect(x, y, 64, 64);

          // Garis bevel nat panel precast
          ctx.strokeStyle = 'rgba(130, 88, 82, 0.34)';
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 1, y + 1, 62, 62);
          ctx.strokeStyle = 'rgba(255, 240, 236, 0.22)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x + 3, y + 61);
          ctx.lineTo(x + 3, y + 3);
          ctx.lineTo(x + 61, y + 3);
          ctx.stroke();
        }
      }
      for (let i = 0; i < 320; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(98, 66, 62, 0.08)' : 'rgba(255, 244, 240, 0.08)';
        ctx.fillRect(rand() * s, rand() * s, 2, 2);
      }
    })
  );
  tex.repeat.set(3, 1);
  return tex;
}

/** Ubin lantai beton pelat datar interior pusat perbelanjaan (256x256). */
export function getMallFloorTileTexture(repeatX = 4, repeatY = 4): THREE.CanvasTexture {
  const key = `v75-floor-tile-${repeatX}x${repeatY}`;
  return cached(key, () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7503);
      ctx.fillStyle = '#D6D1C8';
      ctx.fillRect(0, 0, s, s);
      const tile = 64;
      for (let y = 0; y < s; y += tile) {
        for (let x = 0; x < s; x += tile) {
          const alt = ((x / tile) + (y / tile)) % 2 === 0;
          ctx.fillStyle = alt ? '#DCD7CF' : '#CFC9BF';
          ctx.fillRect(x, y, tile, tile);
          for (let i = 0; i < 16; i++) {
            ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(90,85,78,0.10)';
            ctx.fillRect(x + rand() * tile, y + rand() * tile, 4 + rand() * 5, 2);
          }
          ctx.strokeStyle = 'rgba(105, 100, 92, 0.34)';
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, tile, tile);
        }
      }
    });
    tex.repeat.set(repeatX, repeatY);
    return tex;
  });
}

/** Tekstur baja tulangan besi ulir (ribbed rebar, 128x256). */
export function getRebarTexture(): THREE.CanvasTexture {
  const tex = cached('v75-rebar', () =>
    makeCanvasTexture(128, (ctx, s) => {
      ctx.fillStyle = '#333C48';
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 10) {
        ctx.fillStyle = '#1E2530';
        ctx.fillRect(0, y, s, 4);
        ctx.fillStyle = '#6B7A8F';
        ctx.fillRect(0, y + 4, s, 3);
      }
      // Garis rusuk memanjang
      ctx.fillStyle = '#7E8FA6';
      ctx.fillRect(s * 0.22, 0, 5, s);
      ctx.fillRect(s * 0.72, 0, 5, s);
    })
  );
  tex.repeat.set(1, 6);
  return tex;
}

/** Tekstur casing baja unit chiller AC industrial dengan kisi ventilasi (256x256). */
export function getChillerSteelTexture(): THREE.CanvasTexture {
  return cached('v75-chiller-steel', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7504);
      ctx.fillStyle = '#8F9AA8';
      ctx.fillRect(0, 0, s, s);

      // Brushed metal horizontal streaks
      for (let y = 0; y < s; y += 2) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';
        ctx.fillRect(0, y, s, 2);
      }

      // Panel seams & rivets
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.42)';
      ctx.lineWidth = 3;
      ctx.strokeRect(8, 8, s - 16, s - 16);
      ctx.beginPath();
      ctx.moveTo(s / 2, 8);
      ctx.lineTo(s / 2, s - 8);
      ctx.stroke();

      // Louvered vent grille area on lower half
      ctx.fillStyle = '#2B3440';
      ctx.fillRect(24, 134, 88, 92);
      ctx.fillRect(144, 134, 88, 92);
      for (let y = 140; y < 222; y += 8) {
        ctx.fillStyle = '#64748B';
        ctx.fillRect(26, y, 84, 3);
        ctx.fillRect(146, y, 84, 3);
      }

      // Corner rivets
      ctx.fillStyle = '#CBD5E1';
      for (const rx of [16, s - 16, s / 2 - 8, s / 2 + 8]) {
        for (const ry of [16, s - 16, 64, 120]) {
          ctx.beginPath();
          ctx.arc(rx, ry, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    })
  );
}

/** Tekstur aspal jalan kota Seoul (256x256). */
export function getAsphaltTexture(): THREE.CanvasTexture {
  const tex = cached('v75-asphalt', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7505);
      ctx.fillStyle = '#38414C';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 900; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(90,98,108,0.28)' : 'rgba(28,32,38,0.32)';
        ctx.fillRect(rand() * s, rand() * s, 2 + rand() * 3, 2);
      }
      // Subtle weathered tire streaks
      ctx.fillStyle = 'rgba(20, 24, 30, 0.16)';
      ctx.fillRect(42, 0, 28, s);
      ctx.fillRect(186, 0, 28, s);
    })
  );
  tex.repeat.set(6, 6);
  return tex;
}

/** Tekstur gedung kota Seoul latar belakang (jendela grid realistis low-poly, 256x256). */
export function getCityBuildingTexture(variant: number): THREE.CanvasTexture {
  return cached(`v75-city-bldg-${variant}`, () =>
    makeCanvasTexture(256, (ctx, s) => {
      const bases = ['#98A3AF', '#B2BAC2', '#8B96A2', '#A89F96'];
      ctx.fillStyle = bases[variant % bases.length];
      ctx.fillRect(0, 0, s, s);

      for (let y = 16; y < s - 12; y += 32) {
        for (let x = 14; x < s - 12; x += 28) {
          ctx.fillStyle = (x + y + variant * 17) % 5 === 0 ? '#6E859A' : '#3E5468';
          ctx.fillRect(x, y, 18, 20);
          ctx.strokeStyle = 'rgba(220, 228, 236, 0.35)';
          ctx.lineWidth = 1.2;
          ctx.strokeRect(x, y, 18, 20);
        }
      }
    })
  );
}

/** Tekstur retakan beton struktural gelap (256x256, alpha transparan). */
export function getConcreteCrackTexture(): THREE.CanvasTexture {
  return cached('v75-crack-overlay', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        ctx.clearRect(0, 0, s, s);
        const cx = s / 2;
        const cy = s / 2;

        // Cincin retakan konsentris sekitar kepala kolom
        ctx.strokeStyle = 'rgba(20, 12, 12, 0.92)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, 42, 0, Math.PI * 2);
        ctx.stroke();

        // Glow merah halus di dalam retakan
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.72)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, 42, 0, Math.PI * 2);
        ctx.stroke();

        // Cabang retakan radial menyebar
        const branches = [0.2, 0.95, 1.75, 2.5, 3.3, 4.15, 5.0, 5.75];
        for (const a of branches) {
          ctx.strokeStyle = 'rgba(22, 12, 12, 0.9)';
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          let px = cx + Math.cos(a) * 32;
          let py = cy + Math.sin(a) * 32;
          ctx.moveTo(px, py);
          for (let step = 1; step <= 4; step++) {
            const jitter = (step % 2 === 0 ? 1 : -1) * 0.16;
            const r = 32 + step * 22;
            px = cx + Math.cos(a + jitter) * r;
            py = cy + Math.sin(a + jitter) * r;
            ctx.lineTo(px, py);
          }
          ctx.stroke();

          ctx.strokeStyle = 'rgba(239, 68, 68, 0.58)';
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
      },
      false
    )
  );
}

/** Tekstur blueprint grid teknik sipil halus untuk Closing Scene 5 (256x256). */
export function getBlueprintGridTexture(): THREE.CanvasTexture {
  const tex = cached('v75-blueprint', () =>
    makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#0C4A6E';
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.22)';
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
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
      ctx.lineWidth = 1.8;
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
