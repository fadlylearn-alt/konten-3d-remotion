import React from 'react';
import { ThreeCanvas } from '@remotion/three';
import { Sequence, useCurrentFrame } from 'remotion';
import {
  ChapterTitleCard,
  LowerThirdBadge,
  ProgressChapterBar,
  SplitStage16x9,
} from '../../components';
import {
  Arrow3D,
  CameraRig3D,
  clamp01,
  ease,
  getConcreteTexture,
  getMoldStainTexture,
  getRustTexture,
  InfoMetricTile,
  InfoPointCard,
  lerp,
  LONG01_CHAPTER_TITLES,
  LONG01_COLORS,
  LONG01_HEIGHT,
  LONG01_SPLIT_WIDTH,
  LONG01_TITLE_CARD_FRAMES,
  LONG01_TOTAL_CHAPTERS,
  LONG01_WIDTH,
  Long01AudioTrack,
  SfxCue,
  StudioLightsAndFloor,
  Vec3,
} from './shared';
import { LONG01_CH06_FRAMES, LONG01_VO_OFFSETS } from './timeline';

const VO = LONG01_VO_OFFSETS.ch06; // 75
const SPLIT_AT = VO + 2005; // 2080 (66.84s "Standar sipil untuk dak beton...")

const SFX_CH06: SfxCue[] = [
  { name: 'whoosh', frame: 0, volume: 0.36 },
  { name: 'water_drip', frame: VO + 841, volume: 0.36 }, // puddle forms
  { name: 'crack', frame: VO + 1559, volume: 0.38 }, // seepage & mold
  { name: 'whoosh', frame: SPLIT_AT, volume: 0.36 },
  { name: 'pop', frame: VO + 2085, volume: 0.34 }, // kemiringan 1-2%
  { name: 'pop', frame: VO + 2245, volume: 0.34 }, // 1-2 cm per 1m
  { name: 'pop', frame: VO + 2615, volume: 0.34 }, // pingulan + waterproofing 2 lapis
];

const FlatRoofLeakScene: React.FC<{ frame: number }> = ({ frame }) => {
  const local = Math.max(0, frame - VO);
  const concTex = getConcreteTexture('l01-ch6-conc', '#9AA5B1');
  const moldTex = getMoldStainTexture();
  const rustTex = getRustTexture();

  const puddleT = ease(local, 800, 1080); // stagnant rainwater on 0° slab
  const blisterT = ease(local, 1280, 1490); // coating blisters/peels
  const leakT = ease(local, 1520, 1820); // water seeps down -> moldy ceiling & rusted rebar

  let camPos: Vec3 = [7.4, 5.2, 8.2];
  let lookAt: Vec3 = [0, 1.9, 0];
  if (local < 1480) {
    const t = ease(local, 0, 1480);
    camPos = [lerp(7.8, 4.6, t), lerp(5.4, 3.8, t), lerp(8.4, 6.8, t)];
  } else {
    const t = ease(local, 1480, 2005);
    camPos = [lerp(4.6, 5.4, t), lerp(3.8, 1.45, t), lerp(6.8, 7.6, t)];
    lookAt = [0, 1.6, 0];
  }

  return (
    <>
      <StudioLightsAndFloor floorY={-0.06} />
      <CameraRig3D camPos={camPos} lookAt={lookAt} fov={40} />

      {/* Support Walls Below Flat Roof */}
      <mesh position={[-3.3, 1.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.35, 2.5, 4.6]} />
        <meshStandardMaterial color={LONG01_COLORS.wallCream} roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.25, -2.15]} castShadow receiveShadow>
        <boxGeometry args={[6.9, 2.5, 0.32]} />
        <meshStandardMaterial color={LONG01_COLORS.wallWarm} roughness={0.9} />
      </mesh>

      {/* Gypsum Ceiling Slab Underneath Roof (gets dark mold stain!) */}
      <mesh position={[0, 2.25, 0]}>
        <boxGeometry args={[6.4, 0.14, 4.3]} />
        <meshStandardMaterial map={leakT > 0.25 ? moldTex : undefined} color="#F4F1EA" roughness={0.92} />
      </mesh>

      {/* 0° Flat Concrete Roof Deck Slab */}
      <mesh position={[0, 2.65, 0]} castShadow receiveShadow>
        <boxGeometry args={[7.2, 0.42, 4.8]} />
        <meshStandardMaterial
          map={concTex}
          transparent={leakT > 0.1}
          opacity={lerp(1, 0.56, leakT)}
          roughness={0.86}
        />
      </mesh>

      {/* Embedded Slab Rebar (rusting when water penetrates) */}
      {[-1.5, -0.5, 0.5, 1.5].map((rx) => (
        <mesh key={rx} position={[rx, 2.58, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.055, 0.055, 4.4, 10]} />
          <meshStandardMaterial
            map={leakT > 0.4 ? rustTex : undefined}
            color={leakT > 0.4 ? LONG01_COLORS.rustBase : LONG01_COLORS.rebarSteel}
          />
        </mesh>
      ))}

      {/* Parapet Walls */}
      <mesh position={[0, 3.25, -2.25]} castShadow>
        <boxGeometry args={[7.2, 0.85, 0.28]} />
        <meshStandardMaterial color={LONG01_COLORS.wallCream} roughness={0.88} />
      </mesh>
      <mesh position={[-3.45, 3.25, 0]} castShadow>
        <boxGeometry args={[0.28, 0.85, 4.8]} />
        <meshStandardMaterial color={LONG01_COLORS.wallWarm} roughness={0.88} />
      </mesh>

      {/* Waterproofing Coating Layer (blisters & peels!) */}
      {[-1.2, 0.4, 1.8].map((bx, i) => (
        <mesh
          key={i}
          position={[bx, 2.905 + (i === 1 ? blisterT * 0.14 : 0), 0.15]}
          rotation={[blisterT * 0.12 * (i - 1), 0, blisterT * 0.18]}
        >
          <boxGeometry args={[1.65, 0.05, 3.6]} />
          <meshStandardMaterial color="#475569" roughness={0.55} />
        </mesh>
      ))}

      {/* Stagnant Rain Puddle on 0° Roof */}
      {puddleT > 0.02 && (
        <mesh position={[0.4, 2.98, 0.1]}>
          <boxGeometry args={[4.4 * clamp01(puddleT), 0.08, 3.0 * clamp01(puddleT)]} />
          <meshStandardMaterial
            color={LONG01_COLORS.waterBlue}
            transparent
            opacity={0.72}
            roughness={0.08}
          />
        </mesh>
      )}

      {/* Leaking Water Drops Straight Through Slab to Floor */}
      {leakT > 0.08 &&
        [-0.4, 0.4, 1.1].map((lx, idx) => {
          const dropY = ((local * 0.05 + idx * 0.34) % 1) * 2.15;
          return (
            <mesh key={lx} position={[lx, 2.2 - dropY, 0.25]}>
              <sphereGeometry args={[0.08, 10, 10]} />
              <meshStandardMaterial color={LONG01_COLORS.waterBlue} />
            </mesh>
          );
        })}
    </>
  );
};

const SlopedRoofStandardScene: React.FC<{ frame: number }> = ({ frame }) => {
  const local = Math.max(0, frame - SPLIT_AT);
  const concTex = getConcreteTexture('l01-ch6-good', '#BCC6D0');
  const pingulT = ease(local, 420, 560);
  const wpT = ease(local, 540, 720);

  const camAngle = lerp(0.32, -0.25, ease(local, 0, LONG01_CH06_FRAMES - SPLIT_AT));
  const camPos: Vec3 = [Math.sin(camAngle) * 8.4, 3.8, Math.cos(camAngle) * 8.4];

  return (
    <>
      <StudioLightsAndFloor floorY={-0.06} />
      <CameraRig3D camPos={camPos} lookAt={[0, 1.5, 0]} fov={40} />

      {/* Structural Slab Base */}
      <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
        <boxGeometry args={[7.2, 0.55, 4.4]} />
        <meshStandardMaterial map={concTex} roughness={0.86} />
      </mesh>

      {/* Sloped Screed Layer (1–2% visual exaggeration toward right floor drain!) */}
      <mesh position={[-0.25, 1.48, 0]} rotation={[0, 0, -0.075]} castShadow receiveShadow>
        <boxGeometry args={[6.4, 0.28, 4.32]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.8} />
      </mesh>

      {/* 2-Layer Cross Waterproofing Sheet on Top of Slope */}
      {wpT > 0.02 && (
        <mesh position={[-0.25, 1.65, 0]} rotation={[0, 0, -0.075]}>
          <boxGeometry args={[6.45, 0.06, 4.36]} />
          <meshStandardMaterial
            color="#0284C7"
            transparent
            opacity={0.78 * wpT}
            roughness={0.35}
          />
        </mesh>
      )}

      {/* Parapet Wall on Left */}
      <mesh position={[-3.42, 2.2, 0]} castShadow>
        <boxGeometry args={[0.36, 2.2, 4.4]} />
        <meshStandardMaterial color={LONG01_COLORS.wallCream} roughness={0.88} />
      </mesh>

      {/* PINGULAN (45° Cove Fillet at Wall-Slab Corner!) */}
      {pingulT > 0.02 && (
        <mesh position={[-3.08, 1.82, 0]} rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.48 * pingulT, 0.48 * pingulT, 4.34]} />
          <meshStandardMaterial color={LONG01_COLORS.success} roughness={0.55} />
        </mesh>
      )}

      {/* Floor Drain Pipe on Right Low Point */}
      <mesh position={[3.05, 1.15, 0]}>
        <cylinderGeometry args={[0.32, 0.32, 0.95, 16]} />
        <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.35} />
      </mesh>

      {/* Animated Blue Water Flow Arrows Heading Straight Into Drain */}
      {[-1.8, -0.2, 1.4].map((ax, idx) => {
        const slide = ((local * 0.04 + idx * 0.33) % 1) * 0.55;
        return (
          <Arrow3D
            key={ax}
            position={[ax + slide, 1.98 - ax * 0.075, 0.3]}
            rotation={[0, 0, -Math.PI / 2 - 0.075]}
            length={0.95}
            radius={0.055}
            color={LONG01_COLORS.waterBlue}
          />
        );
      })}
    </>
  );
};

export const Long01Ch06: React.FC = () => {
  const frame = useCurrentFrame();
  const isSplit = frame >= SPLIT_AT;

  return (
    <SplitStage16x9
      mode={isSplit ? 'split' : 'full3d'}
      panelTag="STANDAR TEKNIK SIPIL · BAB 05"
      panelTitle="Dak Beton Anti-Genang & Anti-Bocor"
      accentColor={LONG01_COLORS.brand}
      stage3D={
        <>
          <Sequence from={0} durationInFrames={SPLIT_AT}>
            <ThreeCanvas
              width={LONG01_WIDTH}
              height={LONG01_HEIGHT}
              shadows
              gl={{ antialias: true, powerPreference: 'high-performance' }}
            >
              <FlatRoofLeakScene frame={frame} />
            </ThreeCanvas>
          </Sequence>
          <Sequence from={SPLIT_AT} durationInFrames={LONG01_CH06_FRAMES - SPLIT_AT}>
            <ThreeCanvas
              width={LONG01_SPLIT_WIDTH}
              height={LONG01_HEIGHT}
              shadows
              gl={{ antialias: true, powerPreference: 'high-performance' }}
            >
              <SlopedRoofStandardScene frame={frame} />
            </ThreeCanvas>
          </Sequence>
        </>
      }
      infoPanel={
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <InfoPointCard
            indexLabel="1"
            title="Kemiringan Screed 1–2%"
            detail="Setiap jarak 1 meter ke arah floor drain wajib turun 1–2 cm agar air langsung mengalir habis."
            badgeText="1–2%"
            tone="info"
            appearAt={VO + 2085}
          />
          <InfoPointCard
            indexLabel="2"
            title="Sudut Dinding Wajib Pingulan"
            detail="Sudut siku 90° pertemuan lantai dak dan dinding dibuat miring melengkung sebelum dilapis."
            tone="success"
            appearAt={VO + 2520}
          />
          <InfoPointCard
            indexLabel="3"
            title="Waterproofing 2 Lapis Menyilang"
            detail="Lapisan kedua tegak lurus lapisan pertama agar pori-pori tertutup sempurna."
            tone="success"
            appearAt={VO + 2660}
          />
          <div style={{ display: 'flex', gap: 12, marginTop: 6 }}>
            <InfoMetricTile
              label="TURUN PER 1 M"
              value="1–2 cm"
              sublabel="Arah lubang pembuangan"
              tone="info"
              appearAt={VO + 2250}
            />
            <InfoMetricTile
              label="HINDARI"
              value="0°"
              sublabel="Air menggenang permanen"
              tone="danger"
              appearAt={VO + 2360}
            />
          </div>
        </div>
      }
    >
      <ChapterTitleCard
        chapterNumber={6}
        totalChapters={LONG01_TOTAL_CHAPTERS}
        prefix="BAB"
        title="Kesalahan 5: Dak Beton & Atap"
        subtitle="Dak rata 0° bikin genangan, lapisan melepuh, bocor plafon & besi berkarat"
        durationInFrames={LONG01_TITLE_CARD_FRAMES}
        accentColor={LONG01_COLORS.brand}
      />

      <Long01AudioTrack chapterNum={6} voStartFrame={VO} sfx={SFX_CH06} />

      <LowerThirdBadge
        label="PENYEBAB BOCOR UTAMA"
        value="Dak Rata 0° → Genangan Permanen Merusak Pelapis"
        code="DAK ATAP"
        variant="danger"
        startFrame={VO + 840}
        durationInFrames={220}
      />

      <ProgressChapterBar
        chapterIndex={6}
        totalChapters={LONG01_TOTAL_CHAPTERS}
        chapterTitle={LONG01_CHAPTER_TITLES[5]}
        accentColor={LONG01_COLORS.brand}
      />
    </SplitStage16x9>
  );
};
