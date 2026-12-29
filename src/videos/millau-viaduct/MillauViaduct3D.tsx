import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  CLOSURE_X,
  DECK_BASE_Y,
  DECK_HEIGHT,
  DECK_WIDTH_Z,
  LAUNCH_NOSE_LEN,
  NORTH_ABUT_X,
  PIERS,
  PYLON_HEIGHT,
  SOUTH_ABUT_X,
} from './constants';
import {
  getAsphaltRoadTexture,
  getHydraulicSteelTexture,
  getOrthotropicSteelDeckTexture,
  getSlipformConcreteTexture,
  V71_COLORS,
} from './textures';

/** Helper garis panah silinder tipis antara dua titik 3D (kabel kipas & rangka truss) */
const RodBetween: React.FC<{
  a: [number, number, number];
  b: [number, number, number];
  radius: number;
  color: string;
  metalness?: number;
  roughness?: number;
  opacity?: number;
}> = ({ a, b, radius, color, metalness = 0.55, roughness = 0.35, opacity = 1 }) => {
  const { mid, len, quat } = useMemo(() => {
    const va = new THREE.Vector3(...a);
    const vb = new THREE.Vector3(...b);
    const dir = new THREE.Vector3().subVectors(vb, va);
    const length = dir.length();
    const center = new THREE.Vector3().addVectors(va, vb).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize()
    );
    return { mid: center, len: length, quat: q };
  }, [a[0], a[1], a[2], b[0], b[1], b[2]]);

  return (
    <mesh position={mid} quaternion={quat} castShadow={opacity > 0.7}>
      <cylinderGeometry args={[radius, radius, len, 6]} />
      <meshStandardMaterial
        color={color}
        metalness={metalness}
        roughness={roughness}
        transparent={opacity < 0.99}
        opacity={opacity}
      />
    </mesh>
  );
};

/** Satu Pilar Beton Raksasa Bercabang-Y khas Millau Viaduct (P1..P7) */
const MillauSplitYPier: React.FC<{
  x: number;
  footY: number;
  concreteTex: THREE.CanvasTexture;
  hideSaddle?: boolean;
}> = ({ x, footY, concreteTex, hideSaddle = false }) => {
  const totalH = DECK_BASE_Y - footY;
  const splitStartRatio = 0.56;
  const lowerH = totalH * splitStartRatio;
  const upperH = totalH * (1 - splitStartRatio);

  return (
    <group position={[x, 0, 0]}>
      {/* Tapak fondasi beton di tebing/dasar jurang */}
      <mesh position={[0, footY + 0.5, 0]} receiveShadow castShadow>
        <boxGeometry args={[6.4, 1.8, 9.2]} />
        <meshStandardMaterial map={concreteTex} color={V71_COLORS.concreteFooting} roughness={0.86} />
      </mesh>

      {/* Batang Bawah Pilar (meruncing elegan ke atas) */}
      <mesh position={[0, footY + lowerH * 0.5 + 0.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.4, lowerH, 6.2]} />
        <meshStandardMaterial map={concreteTex} color={V71_COLORS.concreteMain} roughness={0.76} />
      </mesh>

      {/* Sabuk beton penanda peralihan cabang-Y */}
      <mesh position={[0, footY + lowerH + 0.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.8, 0.9, 6.5]} />
        <meshStandardMaterial map={concreteTex} color={V71_COLORS.concreteShadow} roughness={0.74} />
      </mesh>

      {/* Dua Kaki Atas Bercabang (Split Y-Shaft khas Millau Viaduct!) */}
      {([-1, 1] as const).map((side) => (
        <mesh
          key={`leg-${side}`}
          position={[side * 1.48, footY + lowerH + upperH * 0.5 + 0.2, 0]}
          rotation={[0, 0, -side * 0.085]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[1.38, upperH + 0.3, 5.2]} />
          <meshStandardMaterial map={concreteTex} color={V71_COLORS.concreteMain} roughness={0.74} />
        </mesh>
      ))}

      {/* Pelat kepala pilar + bantalan geser launching sementara (disembunyikan saat hero cutaway P3) */}
      {!hideSaddle && (
        <group position={[0, DECK_BASE_Y - 0.32, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[4.9, 0.64, 7.6]} />
            <meshStandardMaterial map={concreteTex} color="#B8BCB6" roughness={0.72} />
          </mesh>
          {/* Rel baja & bantalan teflon mini di puncak pilar */}
          {([-2.1, 2.1] as const).map((rz) => (
            <group key={`pad-${rz}`} position={[0, 0.34, rz]}>
              <mesh>
                <boxGeometry args={[4.5, 0.14, 0.72]} />
                <meshStandardMaterial color={V71_COLORS.hydDark} roughness={0.45} metalness={0.62} />
              </mesh>
              <mesh position={[0, 0.09, 0]}>
                <boxGeometry args={[4.2, 0.06, 0.58]} />
                <meshStandardMaterial color={V71_COLORS.teflonWhite} roughness={0.22} metalness={0.1} />
              </mesh>
            </group>
          ))}
        </group>
      )}
    </group>
  );
};

/** Pylon Cable-Stayed Split Inverted-Y + 11 Pasang Kabel Kipas Putih */
const MillauPylon: React.FC<{
  x: number;
  opacity?: number;
  steelTex: THREE.CanvasTexture;
}> = ({ x, opacity = 1, steelTex }) => {
  if (opacity <= 0.02) return null;
  const cableCount = 7;
  return (
    <group position={[x, DECK_BASE_Y + DECK_HEIGHT - 0.1, 0]}>
      {/* Dua kaki pylon miring bertemu di puncak membentuk jarum khas Norman Foster */}
      {([-1, 1] as const).map((side) => (
        <mesh
          key={`mast-leg-${side}`}
          position={[side * 0.72, PYLON_HEIGHT * 0.42, 0]}
          rotation={[0, 0, side * 0.095]}
          castShadow
        >
          <boxGeometry args={[0.85, PYLON_HEIGHT * 0.88, 1.32]} />
          <meshStandardMaterial
            map={steelTex}
            color={V71_COLORS.pylonWhite}
            roughness={0.34}
            metalness={0.45}
            transparent={opacity < 0.99}
            opacity={opacity}
          />
        </mesh>
      ))}
      {/* Ujung menara meruncing putih */}
      <mesh position={[0, PYLON_HEIGHT * 0.86, 0]} castShadow>
        <boxGeometry args={[1.05, PYLON_HEIGHT * 0.34, 1.05]} />
        <meshStandardMaterial
          color={V71_COLORS.pylonWhite}
          roughness={0.32}
          metalness={0.48}
          transparent={opacity < 0.99}
          opacity={opacity}
        />
      </mesh>
      {/* Ujung penangkal petir / puncak mast */}
      <mesh position={[0, PYLON_HEIGHT + 0.55, 0]}>
        <cylinderGeometry args={[0.06, 0.14, 1.1, 6]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.8} roughness={0.25} />
      </mesh>

      {/* Kabel Kipas Putih (sisi kiri & kanan, berjajar rapi ke tengah as jalan) */}
      {Array.from({ length: cableCount }).map((_, idx) => {
        const anchorY = PYLON_HEIGHT * (0.48 + (idx / cableCount) * 0.48);
        const spanX = 2.6 + idx * 1.12;
        return (
          <React.Fragment key={`cab-${idx}`}>
            <RodBetween
              a={[0, anchorY, 0]}
              b={[-spanX, 0.15, 0]}
              radius={0.055}
              color={V71_COLORS.cableWhite}
              metalness={0.3}
              roughness={0.32}
              opacity={opacity}
            />
            <RodBetween
              a={[0, anchorY, 0]}
              b={[spanX, 0.15, 0]}
              radius={0.055}
              color={V71_COLORS.cableWhite}
              metalness={0.3}
              roughness={0.32}
              opacity={opacity}
            />
          </React.Fragment>
        );
      })}
    </group>
  );
};

/** Hidung Peluncur Baja Kuning (Launching Nose Truss) di ujung depan dek */
const LaunchingNose: React.FC<{
  tipX: number;
  direction: 1 | -1; // +1 = menunjuk ke kanan (+X), -1 = menunjuk ke kiri (-X)
  opacity?: number;
}> = ({ tipX, direction, opacity = 1 }) => {
  if (opacity <= 0.02) return null;
  const len = LAUNCH_NOSE_LEN;
  const xEnd = tipX + direction * len;
  const zOff = 2.35;
  return (
    <group position={[0, DECK_BASE_Y + 0.12, 0]}>
      {([-zOff, zOff] as const).map((z) => (
        <React.Fragment key={`nose-${z}`}>
          {/* Balok bawah datar meluncur menyentuh bantalan */}
          <RodBetween
            a={[tipX, 0.15, z]}
            b={[xEnd, 0.55, z]}
            radius={0.18}
            color={V71_COLORS.noseSteel}
            metalness={0.62}
            roughness={0.36}
            opacity={opacity}
          />
          {/* Balok atas miring aerodinamis */}
          <RodBetween
            a={[tipX, 1.38, z]}
            b={[xEnd, 0.72, z]}
            radius={0.16}
            color={V71_COLORS.noseSteel}
            metalness={0.62}
            roughness={0.36}
            opacity={opacity}
          />
          {/* Diagonal rangka batang truss */}
          {[0.25, 0.52, 0.78].map((r, i) => {
            const x0 = tipX + direction * (len * (r - 0.25));
            const x1 = tipX + direction * (len * r);
            return (
              <RodBetween
                key={`diag-${z}-${i}`}
                a={[x0, i % 2 === 0 ? 1.25 : 0.2, z]}
                b={[x1, i % 2 === 0 ? 0.35 : 1.05, z]}
                radius={0.1}
                color={V71_COLORS.noseSteelDark}
                metalness={0.55}
                roughness={0.42}
                opacity={opacity}
              />
            );
          })}
        </React.Fragment>
      ))}
      {/* Balok melintang ujung hidung */}
      <RodBetween
        a={[xEnd, 0.62, -zOff]}
        b={[xEnd, 0.62, zOff]}
        radius={0.16}
        color={V71_COLORS.noseSteelDark}
        opacity={opacity}
      />
    </group>
  );
};

/** Satu Bentang Dek Baja Kotak Aerodinamis (Orthotropic Steel Box Girder) */
const DeckSpan: React.FC<{
  xStart: number;
  xEnd: number;
  deckTex: THREE.CanvasTexture;
  asphaltTex: THREE.CanvasTexture;
  opacity?: number;
}> = ({ xStart, xEnd, deckTex, asphaltTex, opacity = 1 }) => {
  const len = Math.max(0.2, xEnd - xStart);
  const cx = (xStart + xEnd) * 0.5;
  if (len <= 0.25 || opacity <= 0.02) return null;

  return (
    <group position={[cx, DECK_BASE_Y, 0]}>
      {/* Badan kotak baja aerodinamis utama (bawah lebih sempit dari atas) */}
      <mesh position={[0, DECK_HEIGHT * 0.38, 0]} castShadow receiveShadow>
        <boxGeometry args={[len, DECK_HEIGHT * 0.68, DECK_WIDTH_Z * 0.72]} />
        <meshStandardMaterial
          map={deckTex}
          color={V71_COLORS.deckUnderside}
          roughness={0.38}
          metalness={0.62}
          transparent={opacity < 0.99}
          opacity={opacity}
        />
      </mesh>
      {/* Sayap kantilever kiri & kanan meruncing tipis khas sayap pesawat Millau */}
      <mesh position={[0, DECK_HEIGHT * 0.78, 0]} castShadow receiveShadow>
        <boxGeometry args={[len, DECK_HEIGHT * 0.34, DECK_WIDTH_Z]} />
        <meshStandardMaterial
          map={deckTex}
          color={V71_COLORS.deckSteel}
          roughness={0.34}
          metalness={0.64}
          transparent={opacity < 0.99}
          opacity={opacity}
        />
      </mesh>
      {/* Aspal jalan tol di atas dek (+0.04 anti Z-fighting) */}
      <mesh position={[0, DECK_HEIGHT + 0.04, 0]} receiveShadow>
        <boxGeometry args={[len, 0.09, DECK_WIDTH_Z - 0.72]} />
        <meshStandardMaterial
          map={asphaltTex}
          roughness={0.86}
          metalness={0.05}
          transparent={opacity < 0.99}
          opacity={opacity}
        />
      </mesh>
      {/* Pagar penahan angin melengkung transparan tipis di kedua sisi */}
      {([-1, 1] as const).map((side) => (
        <mesh key={`guard-${side}`} position={[0, DECK_HEIGHT + 0.32, side * (DECK_WIDTH_Z * 0.47)]}>
          <boxGeometry args={[len, 0.46, 0.14]} />
          <meshStandardMaterial
            color="#CBD5E1"
            roughness={0.28}
            metalness={0.55}
            transparent
            opacity={0.72 * opacity}
          />
        </mesh>
      ))}
    </group>
  );
};

/** Siluet Menara Eiffel untuk perbandingan tinggi di Scene 1 (324 m vs 343 m Millau) */
const EiffelComparisonSilhouette: React.FC<{ opacity: number }> = ({ opacity }) => {
  if (opacity <= 0.02) return null;
  const h = 35.1; // 324 / 343 * 37.2 ≈ 35.1
  return (
    <group position={[-28, 0.2, -16]}>
      {/* 4 kaki lengkung menara */}
      {[
        [-3.4, -3.4],
        [3.4, -3.4],
        [-3.4, 3.4],
        [3.4, 3.4],
      ].map(([lx, lz], i) => (
        <RodBetween
          key={`ef-leg-${i}`}
          a={[lx, 0, lz]}
          b={[lx * 0.22, h * 0.62, lz * 0.22]}
          radius={0.34}
          color={V71_COLORS.eiffelSilhouette}
          metalness={0.6}
          roughness={0.45}
          opacity={opacity * 0.72}
        />
      ))}
      {/* Dek observasi tingkat 1, 2, dan puncak */}
      <mesh position={[0, h * 0.18, 0]}>
        <boxGeometry args={[5.4, 0.45, 5.4]} />
        <meshStandardMaterial color={V71_COLORS.eiffelSilhouette} transparent opacity={opacity * 0.74} />
      </mesh>
      <mesh position={[0, h * 0.36, 0]}>
        <boxGeometry args={[3.6, 0.42, 3.6]} />
        <meshStandardMaterial color={V71_COLORS.eiffelSilhouette} transparent opacity={opacity * 0.74} />
      </mesh>
      <mesh position={[0, h * 0.64, 0]}>
        <boxGeometry args={[1.6, h * 0.56, 1.6]} />
        <meshStandardMaterial color={V71_COLORS.eiffelSilhouette} transparent opacity={opacity * 0.68} />
      </mesh>
      {/* Antena puncak */}
      <mesh position={[0, h * 0.96, 0]}>
        <cylinderGeometry args={[0.08, 0.22, h * 0.12, 6]} />
        <meshStandardMaterial color={V71_COLORS.eiffelSilhouette} transparent opacity={opacity * 0.78} />
      </mesh>
      {/* Garis ukur horizontal hijau di puncak Millau vs garis amber di puncak Eiffel */}
      <mesh position={[6, h, 0]}>
        <boxGeometry args={[15, 0.18, 0.18]} />
        <meshBasicMaterial color={V71_COLORS.warnAmber} transparent opacity={opacity * 0.9} />
      </mesh>
      <mesh position={[12, 37.5, 0]}>
        <boxGeometry args={[18, 0.22, 0.22]} />
        <meshBasicMaterial color={V71_COLORS.safeGreen} transparent opacity={opacity * 0.95} />
      </mesh>
    </group>
  );
};

/** Crane kecil di dasar jurang + tanda silang merah (Scene 2: "CRANE MUSTAHIL") */
const TinyValleyCraneWithCross: React.FC<{ opacity: number; crossMix: number }> = ({
  opacity,
  crossMix,
}) => {
  if (opacity <= 0.02) return null;
  return (
    <group position={[-8, 0.1, 4]}>
      {/* Basis crane mini */}
      <mesh position={[0, 0.6, 0]} castShadow>
        <boxGeometry args={[2.6, 1.2, 2.6]} />
        <meshStandardMaterial color="#D97706" roughness={0.5} metalness={0.4} transparent opacity={opacity} />
      </mesh>
      {/* Menara crane kecil (cuma ~9.5 m dibanding pilar 26 m!) */}
      <mesh position={[0, 5.2, 0]} castShadow>
        <boxGeometry args={[0.72, 8.8, 0.72]} />
        <meshStandardMaterial color="#F59E0B" roughness={0.45} metalness={0.5} transparent opacity={opacity} />
      </mesh>
      {/* Lengan jib pendek */}
      <mesh position={[2.8, 9.6, 0]} castShadow>
        <boxGeometry args={[7.4, 0.52, 0.58]} />
        <meshStandardMaterial color="#F59E0B" roughness={0.45} metalness={0.5} transparent opacity={opacity} />
      </mesh>
      {/* Silang X Merah Besar 3D */}
      {crossMix > 0.02 && (
        <group position={[0, 7.6, 2.6]}>
          <mesh rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[11.2, 1.35, 0.55]} />
            <meshStandardMaterial
              color={V71_COLORS.dangerRed}
              emissive={V71_COLORS.dangerRed}
              emissiveIntensity={0.65}
              transparent
              opacity={crossMix}
            />
          </mesh>
          <mesh rotation={[0, 0, -Math.PI / 4]}>
            <boxGeometry args={[11.2, 1.35, 0.55]} />
            <meshStandardMaterial
              color={V71_COLORS.dangerRed}
              emissive={V71_COLORS.dangerRed}
              emissiveIntensity={0.65}
              transparent
              opacity={crossMix}
            />
          </mesh>
        </group>
      )}
    </group>
  );
};

export const MillauViaduct3D: React.FC<{
  /** Progress peluncuran dek utara (0 = diam di tebing utara x=-62, 1 = sampai titik tengah x=-8) */
  northLaunchT: number;
  /** Progress peluncuran dek selatan (0 = diam di tebing selatan x=+62, 1 = sampai titik tengah x=-8) */
  southLaunchT: number;
  /** Tampilkan semua 7 pylon cable-stayed penuh (Scene 1 & 5) */
  fullPylonsMix: number;
  /** Tampilkan hidung peluncur baja kuning saat fase peluncuran */
  noseOpacity: number;
  /** Tampilkan siluet pembanding Menara Eiffel (Scene 1) */
  eiffelMix: number;
  /** Tampilkan crane kecil + tanda X merah di dasar jurang (Scene 2) */
  craneMix: number;
  craneCrossMix: number;
  /** Sembunyikan sebagian dek & saddle P3 saat zoom close-up hero hydraulic translator Scene 3 */
  heroCutawayMix: number;
  /** Kilau laser hijau pertemuan presisi di tengah jurang (Scene 4) */
  closureGlowMix: number;
  /** Tampilkan pylon depan yang ikut meluncur pada ujung dek utara & selatan (Scene 4) */
  movingPylonsMix: number;
}> = ({
  northLaunchT,
  southLaunchT,
  fullPylonsMix,
  noseOpacity,
  eiffelMix,
  craneMix,
  craneCrossMix,
  heroCutawayMix,
  closureGlowMix,
  movingPylonsMix,
}) => {
  const concreteTex = useMemo(() => getSlipformConcreteTexture(), []);
  const deckTex = useMemo(() => getOrthotropicSteelDeckTexture(), []);
  const asphaltTex = useMemo(() => getAsphaltRoadTexture(), []);
  const yellowSteelTex = useMemo(() => getHydraulicSteelTexture('#D97706'), []);

  // Ujung depan dek utara & selatan yang meluncur menuju CLOSURE_X = -8.0
  const northTipX = THREE.MathUtils.lerp(NORTH_ABUT_X + 6.0, CLOSURE_X, northLaunchT);
  const southTipX = THREE.MathUtils.lerp(SOUTH_ABUT_X - 6.0, CLOSURE_X, southLaunchT);

  // Fade dek global sedikit saat zoom hero closeup P3 agar tak bertabrakan dengan cutaway dek hero
  const globalDeckOpacity = Math.max(0.0, 1 - heroCutawayMix * 0.96);

  return (
    <group>
      {/* 7 Pilar Beton Bercabang-Y khas Millau (P1..P7) */}
      {PIERS.map((p) => (
        <MillauSplitYPier
          key={p.id}
          x={p.x}
          footY={p.footY}
          concreteTex={concreteTex}
          hideSaddle={Boolean(p.isHero && heroCutawayMix > 0.2)}
        />
      ))}

      {/* Segmen dek cadangan yang sedang dirakit rapi di daratan datar utara & selatan */}
      <DeckSpan
        xStart={NORTH_ABUT_X - 42}
        xEnd={NORTH_ABUT_X - 2}
        deckTex={deckTex}
        asphaltTex={asphaltTex}
        opacity={globalDeckOpacity}
      />
      <DeckSpan
        xStart={SOUTH_ABUT_X + 2}
        xEnd={SOUTH_ABUT_X + 42}
        deckTex={deckTex}
        asphaltTex={asphaltTex}
        opacity={globalDeckOpacity}
      />

      {/* Dek Utama Sisi Utara (meluncur dari tebing utara ke tengah jurang) */}
      {globalDeckOpacity > 0.02 && (
        <group>
          <DeckSpan
            xStart={NORTH_ABUT_X - 4}
            xEnd={northTipX}
            deckTex={deckTex}
            asphaltTex={asphaltTex}
            opacity={globalDeckOpacity}
          />
          <LaunchingNose
            tipX={northTipX}
            direction={1}
            opacity={noseOpacity * globalDeckOpacity * (northLaunchT > 0.02 && northLaunchT < 0.99 ? 1 : 0.0)}
          />
          {/* Pylon depan utara yang ikut meluncur di atas dek baja! */}
          {movingPylonsMix > 0.02 && northTipX > NORTH_ABUT_X + 12 && (
            <MillauPylon
              x={northTipX - 9.0}
              opacity={movingPylonsMix * globalDeckOpacity}
              steelTex={deckTex}
            />
          )}
        </group>
      )}

      {/* Dek Utama Sisi Selatan (meluncur dari tebing selatan ke tengah jurang) */}
      {globalDeckOpacity > 0.02 && (
        <group>
          <DeckSpan
            xStart={southTipX}
            xEnd={SOUTH_ABUT_X + 4}
            deckTex={deckTex}
            asphaltTex={asphaltTex}
            opacity={globalDeckOpacity}
          />
          <LaunchingNose
            tipX={southTipX}
            direction={-1}
            opacity={noseOpacity * globalDeckOpacity * (southLaunchT > 0.02 && southLaunchT < 0.99 ? 1 : 0.0)}
          />
          {/* Pylon depan selatan yang ikut meluncur di atas dek baja! */}
          {movingPylonsMix > 0.02 && southTipX < SOUTH_ABUT_X - 12 && (
            <MillauPylon
              x={southTipX + 9.0}
              opacity={movingPylonsMix * globalDeckOpacity}
              steelTex={deckTex}
            />
          )}
        </group>
      )}

      {/* Seluruh 7 Tiang Pylon Cable-Stayed Lengkap (Scene 1 & Scene 5 Closing) */}
      {fullPylonsMix > 0.02 &&
        PIERS.map((p) => (
          <MillauPylon
            key={`pylon-${p.id}`}
            x={p.x}
            opacity={fullPylonsMix * globalDeckOpacity}
            steelTex={deckTex}
          />
        ))}

      {/* Siluet Tanda Kuning Stasiun Rel Luncur di Ujung Tebing Utara & Selatan */}
      {[NORTH_ABUT_X - 14, SOUTH_ABUT_X + 14].map((gx, idx) => (
        <group key={`gantry-${idx}`} position={[gx, DECK_BASE_Y + 0.1, 0]}>
          {([-4.6, 4.6] as const).map((gz) => (
            <mesh key={`gl-${gz}`} position={[0, 2.2, gz]} castShadow>
              <boxGeometry args={[0.55, 4.4, 0.55]} />
              <meshStandardMaterial map={yellowSteelTex} roughness={0.44} metalness={0.58} />
            </mesh>
          ))}
          <mesh position={[0, 4.5, 0]} castShadow>
            <boxGeometry args={[0.65, 0.65, 10.2]} />
            <meshStandardMaterial map={yellowSteelTex} roughness={0.44} metalness={0.58} />
          </mesh>
        </group>
      ))}

      {/* Kilau Garis Laser Hijau Pertemuan Presisi Milimeter di Tengah Jurang (Scene 4) */}
      {closureGlowMix > 0.02 && (
        <group position={[CLOSURE_X, DECK_BASE_Y + DECK_HEIGHT * 0.5, 0]}>
          <mesh>
            <boxGeometry args={[0.28, DECK_HEIGHT + 2.8, DECK_WIDTH_Z + 1.2]} />
            <meshBasicMaterial
              color={V71_COLORS.safeGreen}
              transparent
              opacity={closureGlowMix * 0.85}
            />
          </mesh>
          <mesh position={[0, 0, DECK_WIDTH_Z * 0.5 + 0.7]}>
            <ringGeometry args={[1.1, 1.65, 28]} />
            <meshBasicMaterial
              color="#A7F3D0"
              side={THREE.DoubleSide}
              transparent
              opacity={closureGlowMix * 0.9}
            />
          </mesh>
        </group>
      )}

      {/* Siluet Menara Eiffel Pembanding Tinggi (Scene 1) */}
      <EiffelComparisonSilhouette opacity={eiffelMix} />

      {/* Crane Kecil + Silang X Merah di Dasar Lembah (Scene 2) */}
      <TinyValleyCraneWithCross opacity={craneMix} crossMix={craneCrossMix} />
    </group>
  );
};
