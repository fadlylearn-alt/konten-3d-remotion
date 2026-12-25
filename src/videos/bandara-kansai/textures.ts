import * as THREE from 'three';

/**
 * Token warna Episode 62 — Bandara Internasional Kansai (Standar Visual V3 World-First Stylized 3D).
 * Semua CanvasTexture dibatasi <= 256x256 agar sangat ringan untuk --gl=swangle.
 */
export const V62_COLORS = {
  // Langit biru laut Jepang cerah -> Golden Hour senja
  skyDayTop: '#1A56A0',
  skyDayMid: '#5BA3E2',
  skyDayHorizon: '#D8EEFC',
  fogDay: '#CBE6F6',

  skyGoldTop: '#243C66',
  skyGoldMid: '#D47B52',
  skyGoldHorizon: '#FBC98B',
  fogGold: '#EEBE8E',

  // Air Teluk Osaka
  oceanBase: '#1978A5',
  oceanDeep: '#0B3E5E',
  oceanCutBack: '#156A90',
  foamLight: '#E0F2FE',

  // Pulau buatan & infrastruktur Bandara Kansai
  asphalt: '#2E3440',
  asphaltLight: '#3B4252',
  rockArmor: '#6E747A',
  rockFill: '#8B8175',
  sandFill: '#B2A082',
  mountainDay: '#5C7C8F',
  mountainGold: '#7C6264',
  bridgeSteel: '#94A3B8',

  // Terminal ikonik atap lengkung perak (Renzo Piano)
  roofSilver: '#CBD5E1',
  roofHighlight: '#E2E8F0',
  glassCyan: '#38BDF8',
  glassDark: '#1E3A5F',
  concreteHall: '#D4D7DD',
  concreteDark: '#9CA3AF',
  concreteFloor: '#B8BEC8',

  // Geoteknik dasar laut (cutaway)
  softClay: '#7A6858',
  softClayWet: '#5E4D40',
  clayBand: '#8E7B6A',
  hardLayer: '#4B5563',
  hardLayerDeep: '#333C4A',
  poreWater: '#38BDF8',

  // Sistem Dongkrak Hidrolik & Pelat Baja
  steelColumn: '#64748B',
  steelColumnLight: '#94A3B8',
  jackRed: '#DC2626',
  jackRedDark: '#991B1B',
  chromePiston: '#E5E7EB',
  shimSteel: '#1E293B',
  shimEdge: '#475569',
  laserGreen: '#10B981',
  warningAmber: '#F59E0B',
  dangerRed: '#EF4444',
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

/** SkyDome siang biru laut Jepang cerah (256x256). */
export function getKansaiSkyDayTexture(): THREE.CanvasTexture {
  return cached('v62-sky-day', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, 0, s);
        g.addColorStop(0.0, '#184F96');
        g.addColorStop(0.27, '#4B97DD');
        g.addColorStop(0.47, '#A7DBF8');
        g.addColorStop(0.55, '#E2F2FD');
        g.addColorStop(0.62, '#99C7DB');
        g.addColorStop(1.0, '#12547A');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);

        const sunG = ctx.createRadialGradient(s * 0.72, s * 0.28, 4, s * 0.72, s * 0.28, 72);
        sunG.addColorStop(0, 'rgba(255, 252, 236, 0.96)');
        sunG.addColorStop(0.24, 'rgba(255, 238, 195, 0.44)');
        sunG.addColorStop(1, 'rgba(255, 238, 195, 0)');
        ctx.fillStyle = sunG;
        ctx.fillRect(0, 0, s, s);
      },
      false
    )
  );
}

/** SkyDome senja Golden Hour Teluk Osaka (256x256). */
export function getKansaiSkyGoldTexture(): THREE.CanvasTexture {
  return cached('v62-sky-gold', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        const g = ctx.createLinearGradient(0, 0, 0, s);
        g.addColorStop(0.0, '#1E3560');
        g.addColorStop(0.26, '#705D86');
        g.addColorStop(0.42, '#DE7B50');
        g.addColorStop(0.51, '#F9BA72');
        g.addColorStop(0.58, '#FDE0A6');
        g.addColorStop(0.66, '#9D7460');
        g.addColorStop(1.0, '#1E3748');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);

        const sunG = ctx.createRadialGradient(s * 0.26, s * 0.47, 5, s * 0.26, s * 0.47, 84);
        sunG.addColorStop(0, 'rgba(255, 245, 200, 0.98)');
        sunG.addColorStop(0.32, 'rgba(253, 174, 92, 0.58)');
        sunG.addColorStop(1, 'rgba(253, 174, 92, 0)');
        ctx.fillStyle = sunG;
        ctx.fillRect(0, 0, s, s);
      },
      false
    )
  );
}

/** Tekstur riak air laut Teluk Osaka (256x256). */
export function getOsakaOceanTexture(): THREE.CanvasTexture {
  return cached('v62-ocean', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#1875A2';
      ctx.fillRect(0, 0, s, s);
      const rnd = mulberry32(6201);
      for (let i = 0; i < 72; i++) {
        const x = rnd() * s;
        const y = rnd() * s;
        const rx = 16 + rnd() * 36;
        const ry = 5 + rnd() * 11;
        ctx.fillStyle = rnd() > 0.46 ? 'rgba(86, 190, 224, 0.22)' : 'rgba(10, 68, 102, 0.26)';
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(224, 245, 255, 0.26)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 30; i++) {
        const y = rnd() * s;
        const x = rnd() * s;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 18, y - 3, x + 36, y);
        ctx.stroke();
      }
    });
    tex.repeat.set(20, 20);
    return tex;
  });
}

/** Tekstur timbunan batu pemecah ombak / urukan reklamasi (256x256). */
export function getRockFillTexture(): THREE.CanvasTexture {
  return cached('v62-rock-fill', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#7A7269';
      ctx.fillRect(0, 0, s, s);
      const rnd = mulberry32(6202);
      for (let i = 0; i < 160; i++) {
        const x = rnd() * s;
        const y = rnd() * s;
        const rw = 8 + rnd() * 18;
        const rh = 6 + rnd() * 12;
        const shade = 92 + Math.round(rnd() * 68);
        ctx.fillStyle = `rgb(${shade}, ${shade - 4}, ${shade - 10})`;
        ctx.beginPath();
        ctx.roundRect(x - rw / 2, y - rh / 2, rw, rh, 3);
        ctx.fill();
        ctx.strokeStyle = 'rgba(35, 30, 25, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    });
    tex.repeat.set(4, 1.5);
    return tex;
  });
}

/** Tekstur lapisan lempung lunak dasar laut seperti spons basah (256x256). */
export function getSoftClayTexture(): THREE.CanvasTexture {
  return cached('v62-soft-clay', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#736151';
      ctx.fillRect(0, 0, s, s);
      const rnd = mulberry32(6203);
      // Lapisan sedimen bergelombang halus
      for (let y = 0; y < s; y += 18) {
        ctx.fillStyle = y % 36 === 0 ? 'rgba(84, 68, 54, 0.5)' : 'rgba(138, 120, 102, 0.32)';
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= s; x += 32) {
          ctx.lineTo(x, y + Math.sin((x / s) * Math.PI * 2 + y * 0.1) * 4);
        }
        ctx.lineTo(s, y + 11);
        ctx.lineTo(0, y + 11);
        ctx.closePath();
        ctx.fill();
      }
      // Pori-pori mikro berisi air (kesan spons basah)
      for (let i = 0; i < 110; i++) {
        ctx.fillStyle = rnd() > 0.38 ? 'rgba(56, 189, 248, 0.24)' : 'rgba(42, 32, 24, 0.35)';
        ctx.beginPath();
        ctx.ellipse(rnd() * s, rnd() * s, 2 + rnd() * 4.5, 1.5 + rnd() * 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    tex.repeat.set(3.5, 1.2);
    return tex;
  });
}

/** Tekstur lapisan dasar keras (Pleistocene clay / batuan dasar, 256x256). */
export function getHardBedrockTexture(): THREE.CanvasTexture {
  return cached('v62-bedrock', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#4B5563';
      ctx.fillRect(0, 0, s, s);
      const rnd = mulberry32(6204);
      for (let y = 0; y < s; y += 22) {
        ctx.fillStyle = y % 44 === 0 ? 'rgba(55, 65, 81, 0.55)' : 'rgba(107, 114, 128, 0.28)';
        ctx.fillRect(0, y, s, 10);
      }
      for (let i = 0; i < 100; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(156, 163, 175, 0.28)' : 'rgba(31, 41, 55, 0.4)';
        ctx.fillRect(rnd() * s, rnd() * s, 5 + rnd() * 12, 3 + rnd() * 6);
      }
    });
    tex.repeat.set(3.5, 1);
    return tex;
  });
}

/** Tekstur panel atap perak melengkung Terminal Kansai (256x256). */
export function getTerminalRoofTexture(): THREE.CanvasTexture {
  return cached('v62-terminal-roof', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#CFD8E3';
      ctx.fillRect(0, 0, s, s);
      for (let x = 0; x < s; x += 16) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.fillRect(x, 0, 2, s);
        ctx.fillStyle = 'rgba(100, 116, 139, 0.24)';
        ctx.fillRect(x + 14, 0, 2, s);
      }
      for (let y = 0; y < s; y += 64) {
        ctx.fillStyle = 'rgba(71, 85, 105, 0.2)';
        ctx.fillRect(0, y, s, 2);
      }
    });
    tex.repeat.set(6, 2);
    return tex;
  });
}

/** Tekstur dinding beton arsitektural ruang bawah tanah (256x256). */
export function getConcretePanelTexture(): THREE.CanvasTexture {
  return cached('v62-concrete', () => {
    const tex = makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#CFD4DC';
      ctx.fillRect(0, 0, s, s);
      const rnd = mulberry32(6205);
      for (let i = 0; i < 60; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.14)' : 'rgba(100,116,139,0.12)';
        ctx.fillRect(rnd() * s, rnd() * s, 10 + rnd() * 20, 8 + rnd() * 14);
      }
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.32)';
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
    });
    tex.repeat.set(4, 2);
    return tex;
  });
}

/** Tekstur landasan pacu aspal bersih ber marka tengah (256x256). */
export function getRunwayTexture(): THREE.CanvasTexture {
  return cached('v62-runway', () =>
    makeCanvasTexture(
      256,
      (ctx, s) => {
        ctx.fillStyle = '#2B313C';
        ctx.fillRect(0, 0, s, s);
        const rnd = mulberry32(6206);
        for (let i = 0; i < 120; i++) {
          ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.08)';
          ctx.fillRect(rnd() * s, rnd() * s, 4 + rnd() * 12, 2 + rnd() * 4);
        }
        // Garis tepi putih bersih
        ctx.fillStyle = '#E5E7EB';
        ctx.fillRect(0, 16, s, 8);
        ctx.fillRect(0, s - 24, s, 8);
        // Garis putus-putus tengah
        ctx.fillStyle = '#F8FAFC';
        for (let x = 12; x < s; x += 64) {
          ctx.fillRect(x, s / 2 - 5, 36, 10);
        }
      },
      true
    )
  );
}
