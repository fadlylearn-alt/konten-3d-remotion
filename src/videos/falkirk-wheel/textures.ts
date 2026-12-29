import * as THREE from 'three';

/**
 * Token warna & tekstur prosedural Episode 70 — Falkirk Wheel Skotlandia
 * Standar Visual V3.5 (Architectural & Engineering Realism — Benchmark ep68).
 * Seluruh CanvasTexture dibatasi <= 256x256 agar sangat ringan untuk --gl=swangle.
 */
export const V70_COLORS = {
  // Langit sejuk Skotlandia -> Golden Hour
  skyDayTop: '#2E6FA8',
  skyDayMid: '#8ABCE2',
  skyDayHorizon: '#DCEAF4',
  fogDay: '#CFDDE8',
  fogGolden: '#EED6B5',

  // Lanskap & perbukitan hijau Skotlandia
  hillGrassDark: '#3E5E3A',
  hillGrassMid: '#4E7546',
  hillGrassLight: '#658F54',
  heatherBrown: '#6D6249',
  pineDark: '#26422C',
  pineLight: '#355A3B',

  // Beton bertulang akuaduk & dinding kanal
  concreteMain: '#C7C9C4',
  concreteDark: '#9A9F99',
  concreteWet: '#6D7772',
  graniteQuay: '#A8ACA7',

  // Baja putih-perak kincir Falkirk Wheel (real-world painted steel)
  wheelSteel: '#E6ECEF',
  wheelSteelRib: '#CBD5DF',
  wheelSteelDark: '#475569',
  wheelRimAccent: '#94A3B8',

  // Air kanal Skotlandia (biru-kehijauan sejuk semi-transparan)
  waterSurface: '#2C7A96',
  waterDeep: '#184A5E',
  waterHighlight: '#7CCCE0',
  waterSplash: '#B6E6F2',

  // Mekanisme roda gigi planet (baja gelap industri + tembaga/perunggu bantalan)
  gearSun: '#334155',
  gearIdler: '#D97706',
  gearOuter: '#0EA5E9',
  gearHousing: '#1E293B',
  bronzeBearing: '#B4834C',

  // Kapal kanal (traditional Scottish narrowboat)
  boatHull: '#1F3B4D',
  boatCabin: '#8C2D2D',
  boatRoof: '#EAE3D5',
  boatTrim: '#D4A843',
  boatWood: '#6E4A2E',

  // Indikator fisika & blueprint closing
  safeGreen: '#10B981',
  infoBlue: '#0EA5E9',
  warnAmber: '#F59E0B',
  dangerRed: '#EF4444',
  blueprintCyan: '#38BDF8',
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

/** SkyDome siang sejuk Skotlandia dengan matahari lembut & awan tipis (256x256). */
export function getScotlandSkyTexture(): THREE.CanvasTexture {
  return cached('v70-sky-day', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, 0, s);
        g.addColorStop(0.0, '#22639E');
        g.addColorStop(0.28, '#5C9ED0');
        g.addColorStop(0.49, '#BBD7EC');
        g.addColorStop(0.58, '#DCE8EF');
        g.addColorStop(0.75, '#BAC8CC');
        g.addColorStop(1.0, '#7B8F85');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);

        // Glow matahari lembut di kuadran kanan atas
        const sun = ctx.createRadialGradient(s * 0.68, s * 0.24, 4, s * 0.68, s * 0.24, 68);
        sun.addColorStop(0, 'rgba(255, 251, 235, 0.92)');
        sun.addColorStop(0.28, 'rgba(255, 240, 200, 0.44)');
        sun.addColorStop(1, 'rgba(255, 240, 200, 0)');
        ctx.fillStyle = sun;
        ctx.fillRect(0, 0, s, s);

        // Awan Skotlandia lembut berlapis
        ctx.fillStyle = 'rgba(255,255,255,0.52)';
        const drawCloud = (cx: number, cy: number, rx: number, ry: number) => {
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
          ctx.ellipse(cx - rx * 0.45, cy + 3, rx * 0.65, ry * 0.78, 0, 0, Math.PI * 2);
          ctx.ellipse(cx + rx * 0.48, cy + 2, rx * 0.58, ry * 0.72, 0, 0, Math.PI * 2);
          ctx.fill();
        };
        drawCloud(s * 0.24, s * 0.26, 28, 8);
        drawCloud(s * 0.54, s * 0.34, 24, 7);
        drawCloud(s * 0.84, s * 0.28, 26, 7);
        drawCloud(s * 0.14, s * 0.40, 20, 6);
      },
      false
    )
  );
}

/** SkyDome Golden Hour Skotlandia untuk Scene 5 Closing (256x256). */
export function getScotlandGoldenSkyTexture(): THREE.CanvasTexture {
  return cached('v70-sky-golden', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, 0, s);
        g.addColorStop(0.0, '#2B4268');
        g.addColorStop(0.24, '#6A6584');
        g.addColorStop(0.42, '#C88463');
        g.addColorStop(0.52, '#F2BE79');
        g.addColorStop(0.62, '#EED6B5');
        g.addColorStop(1.0, '#8A7B67');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);

        const sun = ctx.createRadialGradient(s * 0.36, s * 0.46, 5, s * 0.36, s * 0.46, 74);
        sun.addColorStop(0, 'rgba(255, 245, 210, 0.96)');
        sun.addColorStop(0.32, 'rgba(250, 192, 108, 0.55)');
        sun.addColorStop(1, 'rgba(250, 192, 108, 0)');
        ctx.fillStyle = sun;
        ctx.fillRect(0, 0, s, s);

        ctx.fillStyle = 'rgba(255, 224, 180, 0.38)';
        ctx.beginPath();
        ctx.ellipse(s * 0.65, s * 0.32, 34, 8, 0, 0, Math.PI * 2);
        ctx.ellipse(s * 0.22, s * 0.36, 26, 6, 0, 0, Math.PI * 2);
        ctx.fill();
      },
      false
    )
  );
}

/** Tekstur beton bertulang akuaduk dengan garis sambungan bekisting & variasi halus (256x256). */
export function getAqueductConcreteTexture(): THREE.CanvasTexture {
  const tex = cached('v70-concrete', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7001);
      ctx.fillStyle = '#C6C8C2';
      ctx.fillRect(0, 0, s, s);

      // Panel cetakan beton
      const pw = 64;
      const ph = 32;
      for (let y = 0; y < s; y += ph) {
        for (let x = 0; x < s; x += pw) {
          const v = Math.floor(190 + (rand() - 0.5) * 18);
          ctx.fillStyle = `rgb(${v}, ${v + 2}, ${v - 2})`;
          ctx.fillRect(x, y, pw, ph);
          ctx.strokeStyle = 'rgba(90, 96, 92, 0.30)';
          ctx.lineWidth = 1.4;
          ctx.strokeRect(x, y, pw, ph);

          // Lubang tie-rod bekisting
          ctx.fillStyle = 'rgba(72, 78, 74, 0.38)';
          ctx.beginPath();
          ctx.arc(x + 12, y + ph * 0.5, 1.8, 0, Math.PI * 2);
          ctx.arc(x + pw - 12, y + ph * 0.5, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Garis hujan/pelapukan vertikal tipis khas Skotlandia
      for (let i = 0; i < 42; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(90,96,90,0.08)' : 'rgba(240,242,238,0.08)';
        ctx.fillRect(rand() * s, 0, 2 + rand() * 5, s);
      }

      // Bintik pori beton
      for (let i = 0; i < 380; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(75,80,75,0.14)' : 'rgba(245,246,242,0.14)';
        ctx.fillRect(rand() * s, rand() * s, 2, 2);
      }
    })
  );
  tex.repeat.set(3, 2);
  return tex;
}

/** Tekstur pelat baja putih-perak kincir Falkirk Wheel dengan sambungan & paku keling (256x256). */
export function getWheelSteelTexture(): THREE.CanvasTexture {
  const tex = cached('v70-wheel-steel', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7002);
      ctx.fillStyle = '#E4EAEF';
      ctx.fillRect(0, 0, s, s);

      // Sapuan metalik halus horizontal
      for (let y = 0; y < s; y += 2) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(148,163,184,0.10)';
        ctx.fillRect(0, y, s, 2);
      }

      // Sambungan pelat baja
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.34)';
      ctx.lineWidth = 2;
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

      // Paku keling (rivets/bolts) di sepanjang tepi pelat
      for (let y = 0; y < s; y += 64) {
        for (let x = 0; x < s; x += 64) {
          for (let k = 8; k < 64; k += 14) {
            ctx.fillStyle = 'rgba(71, 85, 105, 0.45)';
            ctx.beginPath();
            ctx.arc(x + k, y + 6, 1.8, 0, Math.PI * 2);
            ctx.arc(x + 6, y + k, 1.8, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
            ctx.beginPath();
            ctx.arc(x + k - 0.6, y + 5.4, 0.8, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    })
  );
  tex.repeat.set(2, 2);
  return tex;
}

/** Tekstur rumput bukit Skotlandia organik berlapis (256x256). */
export function getScottishGrassTexture(): THREE.CanvasTexture {
  const tex = cached('v70-grass', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7003);
      ctx.fillStyle = '#4E7345';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 420; i++) {
        const shade = rand();
        ctx.fillStyle =
          shade < 0.35
            ? 'rgba(58, 92, 50, 0.40)'
            : shade < 0.7
            ? 'rgba(92, 132, 74, 0.35)'
            : 'rgba(118, 108, 76, 0.22)';
        const rx = 6 + rand() * 18;
        const ry = 4 + rand() * 10;
        ctx.beginPath();
        ctx.ellipse(rand() * s, rand() * s, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
    })
  );
  tex.repeat.set(6, 6);
  return tex;
}

/** Tekstur permukaan air kanal dengan riak halus (256x256). */
export function getCanalWaterTexture(): THREE.CanvasTexture {
  const tex = cached('v70-water', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7004);
      ctx.fillStyle = '#256F8C';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 90; i++) {
        const y = rand() * s;
        const x = rand() * s;
        const w = 18 + rand() * 44;
        ctx.strokeStyle =
          rand() > 0.38 ? 'rgba(148, 224, 240, 0.26)' : 'rgba(16, 62, 82, 0.32)';
        ctx.lineWidth = 1.5 + rand() * 2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + w * 0.5, y + (rand() - 0.5) * 8, x + w, y);
        ctx.stroke();
      }
    })
  );
  tex.repeat.set(4, 4);
  return tex;
}

/** Tekstur baja industri gelap bergurat untuk roda gigi planet (256x256). */
export function getGearSteelTexture(): THREE.CanvasTexture {
  return cached('v70-gear-steel', () =>
    makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(7005);
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, 0, s, s);
      // Cincin guratan bubut melingkar
      const cx = s * 0.5;
      const cy = s * 0.5;
      for (let r = 10; r < s * 0.55; r += 5) {
        ctx.strokeStyle =
          rand() > 0.5 ? 'rgba(203, 213, 225, 0.14)' : 'rgba(15, 23, 42, 0.20)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    })
  );
}

/** Tekstur blueprint teknik halus untuk aksen Scene 5 Closing (256x256). */
export function getBlueprintGridTexture(): THREE.CanvasTexture {
  const tex = cached('v70-blueprint', () =>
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
