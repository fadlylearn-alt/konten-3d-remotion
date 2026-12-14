import * as THREE from 'three';

export const V31_COLORS = {
  ink900: '#0B1017',
  ink800: '#111827',
  white: '#FFFFFF',
  muted: '#C3CBD8',
  amber: '#F59E0B',
  danger: '#EF4444',
  ok: '#22C55E',
  waterSurface: '#0EA5E9',
  waterDeep: '#0369A1',
  cyanFlow: '#38BDF8',
  concrete: '#C8C3B8',
  steelGate: '#334155',
  soilTop: '#3F6212',
  soilMid: '#785A3C',
  soilDeep: '#574331',
  skyTop: '#93C5FD',
  skyMid: '#CFE8F7',
  skyHorizon: '#EAE4D7',
  fog: '#D6E8F5',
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

function makeCanvasTexture(size: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  draw(ctx);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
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

/** Tekstur beton dinding kanal bertingkat dengan garis cetakan & lumut garis air. */
export function getCanalConcreteTexture(): THREE.CanvasTexture {
  return cached('canal-concrete', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(310);
      ctx.fillStyle = V31_COLORS.concrete;
      ctx.fillRect(0, 0, 256, 256);

      for (let i = 0; i < 850; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(0,0,0,0.09)' : 'rgba(255,255,255,0.12)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.6 + rnd() * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Garis sambungan blok beton
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.22)';
      ctx.lineWidth = 2;
      for (const y of [64, 128, 192]) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
      for (const x of [64, 128, 192]) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 256);
        ctx.stroke();
      }

      // Jejak kelembaban air di bagian bawah beton
      const g = ctx.createLinearGradient(0, 145, 0, 256);
      g.addColorStop(0, 'rgba(34, 65, 58, 0)');
      g.addColorStop(1, 'rgba(22, 54, 48, 0.34)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 145, 256, 111);
    })
  );
}

/** Tekstur tanah berlapis bukit Terusan Panama (rumput atas, lempung cokelat, batuan dasar). */
export function getPanamaSoilTexture(): THREE.CanvasTexture {
  return cached('panama-soil', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(311);
      const bands: [number, number, string][] = [
        [0, 32, '#4D7C0F'],
        [32, 145, '#785A3C'],
        [145, 256, '#574331'],
      ];
      for (const [y0, y1, color] of bands) {
        ctx.fillStyle = color;
        ctx.fillRect(0, y0, 256, y1 - y0);
        for (let i = 0; i < 320; i++) {
          ctx.fillStyle = rnd() > 0.5 ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.09)';
          ctx.beginPath();
          ctx.arc(rnd() * 256, y0 + rnd() * (y1 - y0), 0.7 + rnd() * 2.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      ctx.lineWidth = 2;
      for (const y of [32, 145]) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
    })
  );
}

/** Tekstur kontainer kargo bergelombang. */
export function getContainerTexture(baseColor: string): THREE.CanvasTexture {
  return cached(`container-${baseColor}`, () =>
    makeCanvasTexture(256, (ctx) => {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 256, 256);

      // Gelombang vertikal baja kontainer
      for (let x = 0; x < 256; x += 16) {
        ctx.fillStyle = 'rgba(0,0,0,0.16)';
        ctx.fillRect(x, 0, 6, 256);
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.fillRect(x + 6, 0, 4, 256);
      }

      // Bingkai sudut kontainer
      ctx.strokeStyle = 'rgba(15,23,42,0.4)';
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, 246, 246);
    })
  );
}

/** Tekstur langit gradien 3-stop & awan lembut. */
export function getSkyTexture(): THREE.CanvasTexture {
  return cached('panama-sky', () => {
    const t = makeCanvasTexture(256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, V31_COLORS.skyTop);
      g.addColorStop(0.55, V31_COLORS.skyMid);
      g.addColorStop(1, V31_COLORS.skyHorizon);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
    });
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  });
}

export function getCloudTexture(): THREE.CanvasTexture {
  return cached('panama-cloud', () => {
    const t = makeCanvasTexture(256, (ctx) => {
      ctx.clearRect(0, 0, 256, 256);
      const blobs = [
        [128, 132, 90],
        [78, 140, 64],
        [182, 142, 68],
        [120, 104, 58],
      ];
      for (const [x, y, r] of blobs) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, 'rgba(255,255,255,0.92)');
        g.addColorStop(0.6, 'rgba(255,255,255,0.4)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  });
}
