import * as THREE from 'three';

/**
 * Token warna & tekstur prosedural Episode 69 — Kuil Bawah Tanah Tokyo (G-Cans)
 * Standar Visual V3.5 — Architectural & Engineering Realism (Benchmark ep68).
 * Seluruh CanvasTexture dibatasi <= 256x256 agar sangat ringan untuk --gl=swangle.
 */
export const V69_COLORS = {
  // Atmosfer & SkyDome (Jakarta/Tokyo hujan badai & interior monumental)
  skyStormTop: '#16263A',
  skyStormMid: '#314963',
  skyStormHorizon: '#7C93AA',
  fogTemple: '#1A2029',
  fogOutdoor: '#6B8299',
  fogPump: '#141B24',
  fogUplift: '#172330',

  // Beton Arsitektural G-Cans (formwork + kelembapan bawah tanah)
  concreteLight: '#9BA2AA',
  concreteMid: '#7C848D',
  concreteDark: '#525962',
  concreteFloorWet: '#474F58',
  concreteCutEdge: '#DCE4EE',
  concreteRebarEdge: '#94A3B8',

  // Tanah, Batuan & Air Tanah (Cutaway)
  asphaltRoad: '#2F3640',
  grassUrban: '#4B6B4F',
  soilTop: '#6A4E38',
  soilClay: '#8A6242',
  soilGravel: '#645D55',
  bedrock: '#43464E',
  groundwaterBlue: '#1D6FA5',
  groundwaterGlow: '#38BDF8',

  // Air Banjir & Sungai Edo
  floodWater: '#256384',
  floodFoam: '#D8F1FF',
  edoRiver: '#1E5B7D',

  // Baja Industrial & Pompa Turbin
  steelDark: '#2D3748',
  steelMid: '#4A5568',
  steelBright: '#94A3B8',
  steelPipe: '#384656',
  warningYellow: '#EAB308',
  rustAccent: '#7C4A32',

  // Indikator Gaya & Diagram Teknik
  safeGreen: '#10B981',
  dangerRed: '#EF4444',
  upliftCyan: '#0EA5E9',
  warnAmber: '#F59E0B',
  lampWarm: '#FFE8B6',
  lampCool: '#D9F0FF',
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

/** Beton cetakan bekisting (concrete formwork seams + tie holes + kelembapan bawah tanah). */
export function getFormworkConcreteTexture(repeatX = 1, repeatY = 2): THREE.CanvasTexture {
  const key = `v69-formwork-${repeatX}-${repeatY}`;
  return cached(key, () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(6901);
      ctx.fillStyle = '#8A9199';
      ctx.fillRect(0, 0, s, s);

      // Variasi kelembapan vertikal bawah tanah (halus dari bawah ke atas)
      const wet = ctx.createLinearGradient(0, 0, 0, s);
      wet.addColorStop(0.0, 'rgba(30, 38, 48, 0.20)');
      wet.addColorStop(0.25, 'rgba(200, 208, 216, 0.06)');
      wet.addColorStop(0.68, 'rgba(60, 68, 78, 0.14)');
      wet.addColorStop(1.0, 'rgba(18, 26, 36, 0.42)');
      ctx.fillStyle = wet;
      ctx.fillRect(0, 0, s, s);

      // Garis cetakan bekisting (panel seams)
      const panelW = 128;
      const panelH = 64;
      for (let y = 0; y < s; y += panelH) {
        for (let x = 0; x < s; x += panelW) {
          const shade = (rand() - 0.5) * 18;
          ctx.fillStyle =
            shade > 0
              ? `rgba(235, 240, 245, ${(shade / 255).toFixed(3)})`
              : `rgba(20, 26, 32, ${(-shade / 255).toFixed(3)})`;
          ctx.fillRect(x, y, panelW, panelH);

          ctx.strokeStyle = 'rgba(38, 44, 52, 0.45)';
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 1, y + 1, panelW - 2, panelH - 2);

          // Highlight bevel atas panel
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.18)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x + 2, y + 3);
          ctx.lineTo(x + panelW - 2, y + 3);
          ctx.stroke();

          // Tie-rod holes khas beton arsitektural Jepang
          ctx.fillStyle = 'rgba(30, 35, 42, 0.62)';
          const holes = [
            [x + 22, y + 20],
            [x + panelW - 22, y + 20],
            [x + 22, y + panelH - 20],
            [x + panelW - 22, y + panelH - 20],
          ];
          for (const [hx, hy] of holes) {
            ctx.beginPath();
            ctx.arc(hx, hy, 2.6, 0, Math.PI * 2);
            ctx.fill();
            // Streak air tipis di bawah tie hole
            ctx.fillStyle = 'rgba(24, 32, 40, 0.16)';
            ctx.fillRect(hx - 1, hy + 2, 2, 10 + rand() * 14);
            ctx.fillStyle = 'rgba(30, 35, 42, 0.62)';
          }
        }
      }

      // Pori & bercak agregat halus
      for (let i = 0; i < 650; i++) {
        ctx.fillStyle =
          rand() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,32,0.12)';
        ctx.fillRect(rand() * s, rand() * s, 2 + rand() * 2, 1.5);
      }

      // Noda rembesan vertikal tipis
      for (let i = 0; i < 14; i++) {
        const sx = rand() * s;
        const sh = 40 + rand() * 110;
        const sg = ctx.createLinearGradient(0, 0, 0, sh);
        sg.addColorStop(0, 'rgba(32, 40, 46, 0.24)');
        sg.addColorStop(1, 'rgba(32, 40, 46, 0)');
        ctx.fillStyle = sg;
        ctx.fillRect(sx, rand() * (s * 0.4), 3 + rand() * 7, sh);
      }
    });
    tex.repeat.set(repeatX, repeatY);
    return tex;
  });
}

/** Lantai beton basah ruang tangki bawah tanah (nat ekspansi + genangan tipis). */
export function getWetFloorConcreteTexture(repeatX = 6, repeatY = 8): THREE.CanvasTexture {
  const key = `v69-wet-floor-${repeatX}-${repeatY}`;
  return cached(key, () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(6902);
      ctx.fillStyle = '#4B535D';
      ctx.fillRect(0, 0, s, s);

      // Slab ekspansi beton
      const tile = 64;
      for (let y = 0; y < s; y += tile) {
        for (let x = 0; x < s; x += tile) {
          ctx.fillStyle =
            ((x / tile + y / tile) % 2 === 0)
              ? 'rgba(105, 114, 126, 0.24)'
              : 'rgba(62, 70, 80, 0.26)';
          ctx.fillRect(x, y, tile, tile);
          ctx.strokeStyle = 'rgba(20, 26, 34, 0.56)';
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, tile, tile);
        }
      }

      // Bercak lembap / genangan tipis (specular feel lewat warna gelap halus)
      for (let i = 0; i < 16; i++) {
        const px = rand() * s;
        const py = rand() * s;
        const rx = 18 + rand() * 34;
        const ry = 14 + rand() * 26;
        const pg = ctx.createRadialGradient(px, py, 2, px, py, Math.max(rx, ry));
        pg.addColorStop(0, 'rgba(34, 48, 62, 0.42)');
        pg.addColorStop(1, 'rgba(34, 48, 62, 0)');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.ellipse(px, py, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }

      // Pori pasir halus
      for (let i = 0; i < 500; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(220,230,240,0.06)' : 'rgba(15,20,28,0.12)';
        ctx.fillRect(rand() * s, rand() * s, 2, 2);
      }
    });
    tex.repeat.set(repeatX, repeatY);
    return tex;
  });
}

/** Tekstur stratifikasi tanah & batuan cutaway realistis (topsoil -> clay -> gravel -> bedrock). */
export function getSoilStrataTexture(repeatX = 3, repeatY = 1): THREE.CanvasTexture {
  const key = `v69-soil-strata-${repeatX}-${repeatY}`;
  return cached(key, () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(6903);
      const bands: [number, number, string][] = [
        [0.0, 0.14, '#5E4632'],   // Tanah urug / topsoil
        [0.14, 0.36, '#7E5D40'],  // Lempung cokelat
        [0.36, 0.58, '#5C6166'],  // Lapisan lanau / pasir padat
        [0.58, 0.78, '#4E5866'],  // Lapisan kerikil jenuh air tanah
        [0.78, 1.0, '#363A42'],   // Batuan dasar (bedrock)
      ];
      for (const [y0, y1, col] of bands) {
        ctx.fillStyle = col;
        ctx.fillRect(0, y0 * s, s, (y1 - y0) * s + 1);
      }

      // Gelombang batas lapisan tanah organik
      for (const boundary of [0.14, 0.36, 0.58, 0.78]) {
        const by = boundary * s;
        ctx.strokeStyle = 'rgba(20, 18, 16, 0.35)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, by);
        for (let x = 0; x <= s; x += 16) {
          ctx.lineTo(x, by + Math.sin(x * 0.08 + boundary * 10) * 3.5);
        }
        ctx.stroke();
      }

      // Kerikil & batu kecil acak di seluruh lapisan
      for (let i = 0; i < 420; i++) {
        const y = rand() * s;
        const x = rand() * s;
        const r = 1.2 + rand() * (y > s * 0.55 ? 3.8 : 2.2);
        ctx.fillStyle =
          rand() > 0.45
            ? 'rgba(210, 200, 185, 0.18)'
            : 'rgba(20, 22, 26, 0.28)';
        ctx.beginPath();
        ctx.ellipse(x, y, r * 1.4, r, rand() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }

      // Streak air tanah biru tipis di lapisan jenuh (58%-82%)
      for (let i = 0; i < 20; i++) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
        ctx.fillRect(rand() * s, s * (0.56 + rand() * 0.24), 16 + rand() * 44, 2.5);
      }
    });
    tex.repeat.set(repeatX, repeatY);
    return tex;
  });
}

/** Baja pipa/turbin metalik gelap sikat (brushed dark industrial steel). */
export function getIndustrialSteelTexture(repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const key = `v69-steel-${repeatX}-${repeatY}`;
  return cached(key, () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(6904);
      ctx.fillStyle = '#384452';
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 2) {
        ctx.fillStyle =
          rand() > 0.5 ? 'rgba(226, 232, 240, 0.08)' : 'rgba(15, 23, 36, 0.12)';
        ctx.fillRect(0, y, s, 2);
      }
      // Garis sambungan pelat baja + paku keling
      ctx.strokeStyle = 'rgba(15, 23, 32, 0.5)';
      ctx.lineWidth = 3;
      ctx.strokeRect(4, 4, s - 8, s - 8);
      ctx.fillStyle = 'rgba(203, 213, 225, 0.35)';
      for (let i = 16; i < s; i += 32) {
        ctx.beginPath();
        ctx.arc(i, 12, 2.5, 0, Math.PI * 2);
        ctx.arc(i, s - 12, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(repeatX, repeatY);
    return tex;
  });
}

/** Tekstur fasad gedung kota Tokyo modern (jendela grid realistis). */
export function getTokyoBuildingTexture(seed = 1): THREE.CanvasTexture {
  return cached(`v69-tokyo-bldg-${seed}`, () =>
    makeCanvasTexture(128, (ctx, s) => {
      const rand = mulberry32(6910 + seed * 17);
      const baseCols = ['#6E7A88', '#838C96', '#566474', '#979EA6'];
      ctx.fillStyle = baseCols[seed % baseCols.length];
      ctx.fillRect(0, 0, s, s);

      for (let y = 6; y < s - 6; y += 14) {
        for (let x = 6; x < s - 6; x += 14) {
          const lit = rand() > 0.62;
          ctx.fillStyle = lit ? '#FDE68A' : rand() > 0.35 ? '#263445' : '#3A4E63';
          ctx.fillRect(x, y, 10, 9);
          ctx.fillStyle = 'rgba(255,255,255,0.12)';
          ctx.fillRect(x, y, 10, 2);
        }
      }
    })
  );
}

/** Tekstur jalan aspal kota Tokyo dengan marka halus. */
export function getAsphaltTexture(): THREE.CanvasTexture {
  return cached('v69-asphalt', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(6905);
      ctx.fillStyle = '#333A44';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 900; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(10,14,18,0.18)';
        ctx.fillRect(rand() * s, rand() * s, 2, 2);
      }
      // Garis marka putus-putus tengah
      ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
      for (let x = 10; x < s; x += 48) {
        ctx.fillRect(x, s / 2 - 4, 28, 8);
      }
    });
    tex.repeat.set(4, 1);
    return tex;
  });
}

/** Tekstur aliran air banjir / sungai dengan buih putih (bisa digeser via offset). */
export function getWaterFlowTexture(repeatX = 3, repeatY = 1): THREE.CanvasTexture {
  const key = `v69-water-${repeatX}-${repeatY}`;
  return cached(key, () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(6906);
      ctx.fillStyle = '#1E6487';
      ctx.fillRect(0, 0, s, s);
      // Pita arus horizontal
      for (let i = 0; i < 28; i++) {
        ctx.fillStyle =
          rand() > 0.4 ? 'rgba(125, 211, 252, 0.28)' : 'rgba(12, 74, 110, 0.36)';
        const y = rand() * s;
        ctx.fillRect(rand() * s, y, 40 + rand() * 80, 3 + rand() * 7);
      }
      // Buih arus putih tipis
      for (let i = 0; i < 18; i++) {
        ctx.fillStyle = 'rgba(240, 249, 255, 0.55)';
        ctx.fillRect(rand() * s, rand() * s, 18 + rand() * 38, 2.5);
      }
    });
    tex.repeat.set(repeatX, repeatY);
    return tex;
  });
}

/** SkyDome Tokyo badai hujan dramatis (outdoor cutaway Scene 2). */
export function getTokyoStormSkyTexture(): THREE.CanvasTexture {
  return cached('v69-tokyo-storm-sky', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, 0, s);
        g.addColorStop(0.0, '#16283D');
        g.addColorStop(0.28, '#2C4663');
        g.addColorStop(0.50, '#6B8299');
        g.addColorStop(0.68, '#3B4856');
        g.addColorStop(1.0, '#18212C');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);

        // Awan badai berlapis
        const clouds = [
          [0.24, 0.22, 54, 18, 'rgba(30, 44, 62, 0.55)'],
          [0.62, 0.18, 66, 20, 'rgba(24, 36, 52, 0.62)'],
          [0.44, 0.29, 72, 16, 'rgba(148, 172, 196, 0.34)'],
          [0.82, 0.31, 48, 14, 'rgba(164, 186, 206, 0.32)'],
        ] as const;
        for (const [cx, cy, rx, ry, col] of clouds) {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.ellipse(cx * s, cy * s, rx, ry, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      },
      false
    )
  );
}

/** Grid blueprint teknik sipil halus untuk closing Scene 5 (selaras ep68). */
export function getBlueprintGridTexture(): THREE.CanvasTexture {
  return cached('v69-blueprint', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#0B3A5C';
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
    });
    tex.repeat.set(3, 2);
    return tex;
  });
}

/** Tekstur beton melingkar untuk dinding dalam sumur silinder & terowongan. */
export function getTunnelRingTexture(repeatX = 4, repeatY = 2): THREE.CanvasTexture {
  const key = `v69-tunnel-ring-${repeatX}-${repeatY}`;
  return cached(key, () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      const rand = mulberry32(6907);
      ctx.fillStyle = '#6E7782';
      ctx.fillRect(0, 0, s, s);
      // Cincin segmen beton pracetak (segmental lining)
      const step = 32;
      for (let y = 0; y < s; y += step) {
        ctx.strokeStyle = 'rgba(20, 26, 34, 0.58)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(s, y);
        ctx.stroke();
        const offset = ((y / step) % 2) * 32;
        for (let x = offset; x < s; x += 64) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + step);
          ctx.stroke();
        }
      }
      for (let i = 0; i < 280; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(220,230,240,0.08)' : 'rgba(18,24,30,0.14)';
        ctx.fillRect(rand() * s, rand() * s, 3, 2);
      }
    });
    tex.repeat.set(repeatX, repeatY);
    return tex;
  });
}
