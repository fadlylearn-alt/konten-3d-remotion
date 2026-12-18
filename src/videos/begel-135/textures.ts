import * as THREE from 'three';

/** Token warna Episode 46 (Tekukan Besi Begel 135° Anti-Gempa). */
export const V46_COLORS = {
  ink900: '#0B1017',
  ink800: '#111827',
  ink700: '#1F2937',
  white: '#FFFFFF',
  muted: '#C3CBD8',
  amber: '#F59E0B',
  amber2: '#FBBF24',
  danger: '#EF4444',
  ok: '#22C55E',
  cyan: '#06B6D4',
  cyanBright: '#22D3EE',
  concrete: '#9CA3AF',
  concreteCore: '#7F8894',
  concreteCrack: '#4B5563',
  rebarSteel: '#525E6E',
  rebarHighlight: '#94A3B8',
  stirrupSteel: '#D97706',
  stirrupSafe: '#22C55E',
  stirrupDanger: '#EF4444',
  toolSteel: '#1E293B',
  toolPlate: '#334155',
  toolHandle: '#F59E0B',
  gravel: '#78716C',
  soilTop: '#6B4F35',
  soilDeep: '#3F2B1A',
  seismic: '#F97316',
  skyTop: '#C4D0DC',
  skyMid: '#DCE3E8',
  skyHorizon: '#EAE3D5',
  fog: '#DCE3E8',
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

/** Latar studio gradasi lembut (256x256). */
export function getSkyTexture(): THREE.CanvasTexture {
  return cached('v46-sky', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#C2CFD9');
      g.addColorStop(0.55, '#DCE3E8');
      g.addColorStop(1, '#E8E1D3');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      const rnd = mulberry32(4601);
      for (let i = 0; i < 200; i++) {
        ctx.fillStyle = `rgba(255,255,255,${0.03 + rnd() * 0.04})`;
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 1 + rnd() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(1, 1);
    return tex;
  });
}

/** Tekstur beton cor struktur kolom & sloof (256x256). */
export function getConcreteTexture(): THREE.CanvasTexture {
  return cached('v46-concrete', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4611);
      ctx.fillStyle = '#9EA4AC';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 75; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.07)' : 'rgba(30,41,59,0.08)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 8 + rnd() * 26, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = rnd() > 0.45 ? 'rgba(51,65,85,0.3)' : 'rgba(241,245,249,0.26)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.7 + rnd() * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(2, 2);
    return tex;
  });
}

/** Tekstur beton retak dengan jalur rekahan gelap (256x256). */
export function getCrackedConcreteTexture(): THREE.CanvasTexture {
  return cached('v46-concrete-crack', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4619);
      ctx.fillStyle = '#8B929B';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 280; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(30,41,59,0.22)' : 'rgba(241,245,249,0.16)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.8 + rnd() * 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
      // Jaringan retak gempa diagonal & vertikal
      for (let c = 0; c < 6; c++) {
        ctx.strokeStyle = 'rgba(24, 24, 27, 0.78)';
        ctx.lineWidth = 1.6 + rnd() * 1.8;
        ctx.beginPath();
        let cx = 20 + rnd() * 216;
        let cy = 0;
        ctx.moveTo(cx, cy);
        for (let step = 0; step < 8; step++) {
          cx += (rnd() - 0.5) * 34;
          cy += 32;
          ctx.lineTo(cx, cy);
        }
        ctx.stroke();
      }
    });
    tex.repeat.set(1.5, 2);
    return tex;
  });
}

/** Tekstur strata tanah cutaway dalam + kerikil (256x256). */
export function getSoilTexture(): THREE.CanvasTexture {
  return cached('v46-soil', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4625);
      const grad = ctx.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, '#785A3D');
      grad.addColorStop(0.42, '#5F442B');
      grad.addColorStop(0.78, '#47311E');
      grad.addColorStop(1, '#332215');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);

      // Pita strata halus horizontal
      for (let y = 24; y < 256; y += 36) {
        ctx.fillStyle = 'rgba(20, 12, 6, 0.14)';
        ctx.fillRect(0, y, 256, 6 + rnd() * 8);
      }

      // Kerikil & butiran tanah
      for (let i = 0; i < 520; i++) {
        ctx.fillStyle = rnd() > 0.42 ? 'rgba(24,16,9,0.32)' : 'rgba(190,156,115,0.24)';
        ctx.beginPath();
        ctx.arc(rnd() * 256, rnd() * 256, 0.9 + rnd() * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(3, 1);
    return tex;
  });
}

/** Tekstur batu kerikil lantai kerja / pasir urug (256x256). */
export function getGravelTexture(): THREE.CanvasTexture {
  return cached('v46-gravel', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4631);
      ctx.fillStyle = '#756E67';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 360; i++) {
        const shade = Math.floor(85 + rnd() * 85);
        ctx.fillStyle = `rgb(${shade}, ${shade - 4}, ${shade - 8})`;
        ctx.beginPath();
        ctx.ellipse(
          rnd() * 256,
          rnd() * 256,
          2 + rnd() * 5,
          1.5 + rnd() * 3.5,
          rnd() * Math.PI,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
    });
    tex.repeat.set(3, 2);
    return tex;
  });
}

/** Tekstur besi ulir (deformed rebar ribs) (256x256). */
export function getRebarRibTexture(): THREE.CanvasTexture {
  return cached('v46-rebar', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4641);
      const grad = ctx.createLinearGradient(0, 0, 256, 0);
      grad.addColorStop(0, '#475569');
      grad.addColorStop(0.5, '#64748B');
      grad.addColorStop(1, '#334155');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);

      // Rusuk ulir miring berulang
      for (let y = 0; y < 256; y += 16) {
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.36)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y + 10);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(15, 23, 42, 0.48)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, y + 5);
        ctx.lineTo(256, y + 15);
        ctx.stroke();
      }

      for (let i = 0; i < 160; i++) {
        ctx.fillStyle = 'rgba(180, 83, 9, 0.14)';
        ctx.fillRect(rnd() * 256, rnd() * 256, 2, 2);
      }
    });
    tex.repeat.set(1, 5);
    return tex;
  });
}

/** Tekstur baja pelat alat tekuk besi begel (256x256). */
export function getSteelPlateTexture(): THREE.CanvasTexture {
  return cached('v46-steel-plate', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4651);
      const grad = ctx.createLinearGradient(0, 0, 256, 256);
      grad.addColorStop(0, '#293548');
      grad.addColorStop(0.5, '#3A4A61');
      grad.addColorStop(1, '#1E293B');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);

      for (let i = 0; i < 140; i++) {
        const y = rnd() * 256;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.18)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
      // Garis tepi chamfer halus
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, 248, 248);
    });
    tex.repeat.set(1, 1);
    return tex;
  });
}

/** Tekstur meja kerja kayu proyek (256x256). */
export function getWoodBenchTexture(): THREE.CanvasTexture {
  return cached('v46-wood-bench', () => {
    const tex = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(4661);
      ctx.fillStyle = '#8B5A2B';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 42; i++) {
        const y = rnd() * 256;
        ctx.strokeStyle = i % 3 === 0 ? 'rgba(67, 36, 12, 0.45)' : 'rgba(217, 119, 6, 0.22)';
        ctx.lineWidth = 1 + rnd() * 2.5;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(85, y + rnd() * 8, 170, y - rnd() * 8, 256, y + rnd() * 4);
        ctx.stroke();
      }
    });
    tex.repeat.set(2, 1);
    return tex;
  });
}
