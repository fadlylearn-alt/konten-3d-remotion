import * as THREE from 'three';

/** Token warna civil-3d-diorama + material dak beton, bata cutaway, dan waterproofing. */
export const V39_COLORS = {
  ink900: '#0B1017',
  ink800: '#111827',
  ink700: '#1F2937',
  white: '#FFFFFF',
  muted: '#C3CBD8',
  amber: '#F59E0B',
  amber2: '#FBBF24',
  danger: '#EF4444',
  ok: '#22C55E',
  waterBlue: '#38BDF8',
  waterDeep: '#0284C7',
  concrete: '#9CA3AF',
  concreteDark: '#6B7280',
  plaster: '#CBD5E1',
  brick: '#B45339',
  rebarClean: '#64748B',
  rebarRust: '#B45309',
  interiorPaint: '#F1F5F9',
  ceilingWhite: '#F8FAFC',
  membrane: '#3B6E8C',
  membraneHighlight: '#60A5FA',
  primer: '#7DD3FC',
  skyStorm: '#64748B',
  skyStormMid: '#7C8BA1',
  skyClear: '#BAE6FD',
  fogStorm: '#7B8A9E',
  fogClear: '#CFE6F7',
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
  draw: (ctx: CanvasRenderingContext2D) => void,
  repeat = true,
) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  draw(ctx);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  t.anisotropy = 1;
  t.generateMipmaps = true;
  return t;
}

function speckle(
  ctx: CanvasRenderingContext2D,
  size: number,
  rnd: () => number,
  count: number,
  colors: string[],
  minR = 0.6,
  maxR = 2.2,
) {
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = colors[Math.floor(rnd() * colors.length)];
    const r = minR + rnd() * (maxR - minR);
    ctx.beginPath();
    ctx.arc(rnd() * size, rnd() * size, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

const cache = new Map<string, THREE.CanvasTexture>();
function cached(key: string, make: () => THREE.CanvasTexture) {
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = make();
  cache.set(key, tex);
  return tex;
}

/** 1. Tekstur beton berpori cutaway dengan kerikil & rongga mikropori (256x256). */
export function getPorousConcreteTexture(): THREE.CanvasTexture {
  return cached('v39-porous-concrete', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(3901);
      ctx.fillStyle = '#9EA3AA';
      ctx.fillRect(0, 0, 256, 256);

      speckle(
        ctx,
        256,
        rnd,
        850,
        ['rgba(55,60,68,0.20)', 'rgba(255,255,255,0.14)', 'rgba(80,85,92,0.22)'],
        0.6,
        2.2,
      );

      // Agregat kerikil cor
      for (let i = 0; i < 46; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(110,115,122,0.52)' : 'rgba(218,222,226,0.38)';
        ctx.beginPath();
        ctx.ellipse(
          rnd() * 256,
          rnd() * 256,
          2 + rnd() * 4.5,
          1.5 + rnd() * 3.2,
          rnd() * 3,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }

      // Titik pori mikro gelap halus
      speckle(ctx, 256, rnd, 180, ['rgba(20,24,30,0.42)'], 0.7, 1.7);
    }),
  );
}

/** 2. Tekstur plesteran semen acian luar/dalam (256x256). */
export function getPlasterTexture(): THREE.CanvasTexture {
  return cached('v39-plaster', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(3902);
      ctx.fillStyle = '#B8C0C8';
      ctx.fillRect(0, 0, 256, 256);
      speckle(
        ctx,
        256,
        rnd,
        750,
        ['rgba(75,85,99,0.14)', 'rgba(255,255,255,0.14)', 'rgba(51,65,85,0.12)'],
        0.5,
        1.7,
      );
      // Sapuan acian halus horizontal
      for (let y = 0; y < 256; y += 16) {
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        ctx.fillRect(0, y, 256, 4);
      }
    }),
  );
}

/** 3. Tekstur bata merah cutaway dengan spesi adukan semen (256x256). */
export function getBrickCutawayTexture(): THREE.CanvasTexture {
  return cached('v39-brick', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(3903);
      // Spesi semen dasar
      ctx.fillStyle = '#8F969E';
      ctx.fillRect(0, 0, 256, 256);

      const rows = 8;
      const cols = 4;
      const rowH = 256 / rows;
      const colW = 256 / cols;
      const mortarGap = 5;

      for (let r = 0; r < rows; r++) {
        const offset = r % 2 === 1 ? colW * 0.5 : 0;
        for (let c = -1; c <= cols; c++) {
          const bx = c * colW + offset + mortarGap * 0.5;
          const by = r * rowH + mortarGap * 0.5;
          const bw = colW - mortarGap;
          const bh = rowH - mortarGap;
          const shade = Math.floor(rnd() * 22);
          ctx.fillStyle = `rgb(${178 + shade}, ${82 + Math.floor(shade * 0.5)}, ${56 + Math.floor(shade * 0.3)})`;
          ctx.fillRect(bx, by, bw, bh);
          ctx.fillStyle = 'rgba(0,0,0,0.14)';
          ctx.fillRect(bx, by + bh - 3, bw, 3);
        }
      }

      speckle(ctx, 256, rnd, 500, ['rgba(0,0,0,0.10)', 'rgba(255,255,255,0.08)'], 0.5, 1.4);
    }),
  );
}

/** 4. Tekstur bercak lembap cokelat-kuning & bintik jamur cat dalam (256x256). */
export function getDampMoldTexture(): THREE.CanvasTexture {
  return cached('v39-damp-mold', () =>
    makeCanvasTexture(
      256,
      (ctx) => {
        const rnd = mulberry32(3904);
        ctx.clearRect(0, 0, 256, 256);

        // Bercak rembesan cokelat-kuning lembut
        for (let i = 0; i < 6; i++) {
          const cx = 60 + rnd() * 136;
          const cy = 50 + rnd() * 136;
          const rad = 36 + rnd() * 48;
          const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
          grad.addColorStop(0, 'rgba(133, 94, 42, 0.72)');
          grad.addColorStop(0.55, 'rgba(180, 134, 62, 0.45)');
          grad.addColorStop(1, 'rgba(180, 134, 62, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.fill();
        }

        // Koloni bintik jamur gelap kehijauan/kehitaman
        speckle(
          ctx,
          256,
          rnd,
          220,
          ['rgba(30,41,35,0.72)', 'rgba(55,65,51,0.58)', 'rgba(17,24,39,0.65)'],
          0.9,
          3.4,
        );
      },
      false,
    ),
  );
}

/** 5. Tekstur lapisan membran karet waterproofing halus (256x256). */
export function getMembraneTexture(): THREE.CanvasTexture {
  return cached('v39-membrane', () =>
    makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(3905);
      const grad = ctx.createLinearGradient(0, 0, 256, 256);
      grad.addColorStop(0, '#447A9C');
      grad.addColorStop(0.5, '#3A6B8A');
      grad.addColorStop(1, '#315C78');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);

      // Tekstur elastomer karet halus dari sapuan kuas rol
      for (let i = 0; i < 64; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(15,23,42,0.05)';
        ctx.fillRect(0, rnd() * 256, 256, 1.5 + rnd() * 2);
      }
      speckle(ctx, 256, rnd, 220, ['rgba(255,255,255,0.06)', 'rgba(0,0,0,0.06)'], 0.5, 1.2);
    }),
  );
}

/** 6. Tekstur jaring serat fiber putih semi-transparan (256x256). */
export function getFiberMeshTexture(): THREE.CanvasTexture {
  return cached('v39-fiber-mesh', () => {
    const t = makeCanvasTexture(256, (ctx) => {
      ctx.clearRect(0, 0, 256, 256);
      // Isi semi-transparan sangat tipis agar benang menonjol jelas
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.fillRect(0, 0, 256, 256);

      const step = 16;
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.92)';
      ctx.lineWidth = 3.2;
      for (let i = 0; i <= 256; i += step) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 256);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(256, i);
        ctx.stroke();
      }
    });
    t.repeat.set(3, 2);
    return t;
  });
}

/** 7. Tekstur lantai keramik interior ruang bawah agar frame bawah penuh rapi (256x256). */
export function getInteriorFloorTexture(): THREE.CanvasTexture {
  return cached('v39-interior-floor', () => {
    const t = makeCanvasTexture(256, (ctx) => {
      const rnd = mulberry32(3907);
      ctx.fillStyle = '#E5E7EB';
      ctx.fillRect(0, 0, 256, 256);
      speckle(ctx, 256, rnd, 240, ['rgba(156,163,175,0.16)', 'rgba(255,255,255,0.22)'], 0.5, 1.4);
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, 252, 252);
      ctx.beginPath();
      ctx.moveTo(128, 0);
      ctx.lineTo(128, 256);
      ctx.moveTo(0, 128);
      ctx.lineTo(256, 128);
      ctx.stroke();
    });
    t.repeat.set(4, 3);
    return t;
  });
}

/** 8. Tekstur label grafis minimalis kaleng cat waterproofing (abu-biru-amber, 256x256). */
export function getPaintCanLabelTexture(): THREE.CanvasTexture {
  return cached('v39-can-label', () =>
    makeCanvasTexture(
      256,
      (ctx) => {
        // Latar abu-biru bersih modern
        ctx.fillStyle = '#F1F5F9';
        ctx.fillRect(0, 0, 256, 256);

        // Strip atas biru slate
        ctx.fillStyle = '#1E3A5F';
        ctx.fillRect(0, 0, 256, 78);

        // Strip aksen amber tajam
        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(0, 78, 256, 18);

        // Panel gelap bawah minimalis
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(0, 206, 256, 50);

        // Ikon tetesan air terproteksi di tengah label
        ctx.fillStyle = '#2563EB';
        ctx.beginPath();
        ctx.moveTo(128, 108);
        ctx.bezierCurveTo(154, 138, 152, 168, 128, 168);
        ctx.bezierCurveTo(104, 168, 102, 138, 128, 108);
        ctx.fill();

        // Garis shield putih di bawah tetesan
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(128, 146, 36, 0.25 * Math.PI, 0.75 * Math.PI);
        ctx.stroke();

        // Teks grafis tegas
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 24px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('AQUA SHIELD', 128, 48);

        ctx.fillStyle = '#0F172A';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText('ELASTOMER', 128, 195);

        ctx.fillStyle = '#FBBF24';
        ctx.font = 'bold 16px sans-serif';
        ctx.fillText('WATERPROOFING', 128, 236);
      },
      false,
    ),
  );
}
