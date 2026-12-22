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
  getRustTexture,
  getSoilTexture,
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
import { LONG01_CH02_FRAMES, LONG01_VO_OFFSETS } from './timeline';

const VO = LONG01_VO_OFFSETS.ch02; // 75
const SPLIT_AT = VO + 2059; // 2134 (68.64s "Solusi standarnya...")

const SFX_CH02: SfxCue[] = [
  { name: 'whoosh', frame: 0, volume: 0.36 },
  { name: 'pop', frame: VO + 642, volume: 0.34 }, // "tenang bos"
  { name: 'water_drip', frame: VO + 950, volume: 0.36 }, // seepage
  { name: 'crack', frame: VO + 1545, volume: 0.38 }, // rust expands
  { name: 'impact', frame: VO + 1700, volume: 0.4 }, // concrete spalls
  { name: 'whoosh', frame: SPLIT_AT, volume: 0.36 },
  { name: 'pop', frame: VO + 2222, volume: 0.34 }, // lantai kerja 5 cm
  { name: 'pop', frame: VO + 2504, volume: 0.34 }, // tahu beton 4-5 cm
  { name: 'pop', frame: VO + 2808, volume: 0.34 }, // selimut beton
];

const RebarMeshGrid: React.FC<{
  y: number;
  rustT: number;
  expandT: number;
}> = ({ y, rustT, expandT }) => {
  const rustTex = getRustTexture();
  const radius = lerp(0.055, 0.125, expandT); // visual 4x volume expansion!
  const steelColor = rustT > 0.3 ? '#C2410C' : LONG01_COLORS.rebarSteel;

  return (
    <group position={[0, y, 0]}>
      {[-1.5, -0.75, 0, 0.75, 1.5].map((pos) => (
        <React.Fragment key={pos}>
          <mesh position={[0, 0, pos]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[radius, radius, 3.6, 12]} />
            <meshStandardMaterial
              map={rustT > 0.4 ? rustTex : undefined}
              color={steelColor}
              roughness={rustT > 0.4 ? 0.85 : 0.35}
              metalness={rustT > 0.4 ? 0.15 : 0.72}
            />
          </mesh>
          <mesh position={[pos, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[radius * 0.9, radius * 0.9, 3.6, 12]} />
            <meshStandardMaterial
              map={rustT > 0.4 ? rustTex : undefined}
              color={steelColor}
              roughness={rustT > 0.4 ? 0.85 : 0.35}
              metalness={rustT > 0.4 ? 0.15 : 0.72}
            />
          </mesh>
        </React.Fragment>
      ))}
    </group>
  );
};

const FoundationFaultScene: React.FC<{ frame: number }> = ({ frame }) => {
  const local = Math.max(0, frame - VO);
  const wetSoilTex = getSoilTexture(true);
  const concreteTex = getConcreteTexture('l01-ch2-conc', '#9AA5B1');

  const pourT = ease(local, 620, 740); // concrete covers bare rebar
  const xrayT = ease(local, 880, 960); // concrete turns translucent
  const seepT = ease(local, 940, 1220); // water particles climb into bare rebar
  const rustT = ease(local, 1320, 1520); // steel rusts
  const expandT = ease(local, 1470, 1680); // 4x volume expansion
  const spallT = ease(local, 1660, 1820); // bottom concrete cracks/drops
  const tiltT = ease(local, 1870, 2000); // footing settles/tilts

  const shake =
    local >= 1660 && local < 1715
      ? Math.sin(local * 4.2) * 0.08 * (1 - (local - 1660) / 55)
      : 0;

  let camPos: Vec3 = [6.4, 4.4, 8.2];
  let lookAt: Vec3 = [0, 0.45, 0];
  if (local < 880) {
    const t = ease(local, 0, 880);
    camPos = [lerp(6.8, 4.5, t), lerp(4.8, 2.7, t), lerp(8.4, 6.8, t)];
    lookAt = [0, 0.35, 0];
  } else if (local < 1400) {
    const t = ease(local, 880, 1400);
    camPos = [lerp(4.5, -2.0, t), lerp(2.7, 1.35, t), lerp(6.8, 6.2, t)];
    lookAt = [0, 0.35, 0];
  } else {
    const t = ease(local, 1400, 2059);
    camPos = [lerp(-2.0, 2.4, t) + shake, lerp(1.35, 2.2, t) + shake * 0.5, lerp(6.2, 6.8, t)];
    lookAt = [0, 0.4, 0];
  }

  return (
    <>
      <StudioLightsAndFloor floorY={-1.06} />
      <CameraRig3D camPos={camPos} lookAt={lookAt} fov={40} />

      {/* Wet Muddy Excavation Pit Base (stationary on studio floor) */}
      <mesh position={[0, -0.5, 0]} receiveShadow>
        <boxGeometry args={[7.2, 1.0, 5.4]} />
        <meshStandardMaterial map={wetSoilTex} roughness={0.62} metalness={0.08} />
      </mesh>

      <group rotation={[0, 0, -tiltT * 0.05]}>
        {/* Damp Ground Water Layer */}
        <mesh position={[0, 0.035, 0]}>
          <boxGeometry args={[4.4, 0.05, 4.0]} />
          <meshStandardMaterial
            color="#38BDF8"
            transparent
            opacity={0.35 + seepT * 0.3}
            roughness={0.12}
          />
        </mesh>

        {/* Bare Rebar Sitting Directly on Wet Earth */}
        <RebarMeshGrid y={0.08} rustT={rustT} expandT={expandT} />

        {/* Starter Column Rebar Rising */}
        {[-0.45, 0.45].map((rx) =>
          [-0.45, 0.45].map((rz) => (
            <mesh key={`${rx}-${rz}`} position={[rx, 1.5, rz]} castShadow>
              <cylinderGeometry args={[0.05, 0.05, 3.0, 10]} />
              <meshStandardMaterial
                color={rustT > 0.3 ? LONG01_COLORS.rustBase : LONG01_COLORS.rebarSteel}
                roughness={0.45}
                metalness={0.65}
              />
            </mesh>
          )),
        )}

        {/* Footing Concrete Block (pours in, then goes X-ray translucent) */}
        {pourT > 0.01 && (
          <mesh position={[0, 0.02 + 0.42 * pourT, 0]} castShadow receiveShadow>
            <boxGeometry args={[4.1, 0.84 * pourT, 4.1]} />
            <meshStandardMaterial
              map={concreteTex}
              transparent={xrayT > 0.05}
              opacity={lerp(1, 0.34, xrayT)}
              roughness={0.86}
            />
          </mesh>
        )}

        {/* Rising Water Seepage Spheres */}
        {seepT > 0.05 &&
          [-1.3, -0.6, 0, 0.6, 1.3].map((wx, idx) => {
            const rise = ((local * 0.025 + idx * 0.22) % 1) * 0.65;
            return (
              <React.Fragment key={wx}>
                <mesh position={[wx, -0.1 + rise, 1.3]}>
                  <sphereGeometry args={[0.085, 10, 10]} />
                  <meshStandardMaterial
                    color={LONG01_COLORS.waterBlue}
                    emissive={LONG01_COLORS.waterBlue}
                    emissiveIntensity={0.4}
                  />
                </mesh>
                <Arrow3D
                  position={[wx, 0.15, 1.85]}
                  length={0.55 * clamp01(seepT)}
                  radius={0.035}
                  color={LONG01_COLORS.waterBlue}
                />
              </React.Fragment>
            );
          })}

        {/* Concrete Spalling Chunks Ejected Outward */}
        {spallT > 0.02 &&
          [
            [-1.5, 0.0, 2.05, -0.45, -0.18, 0.65],
            [-0.4, 0.08, 2.08, -0.08, -0.25, 0.85],
            [0.65, 0.02, 2.05, 0.25, -0.2, 0.72],
            [1.55, 0.05, 2.02, 0.55, -0.14, 0.6],
          ].map(([bx, by, bz, dx, dy, dz], i) => (
            <mesh
              key={i}
              position={[bx + dx * spallT, by + dy * spallT, bz + dz * spallT]}
              rotation={[spallT * 1.1 * (i + 1), spallT * 0.7, 0]}
              castShadow
            >
              <boxGeometry args={[0.42, 0.26, 0.24]} />
              <meshStandardMaterial color="#64748B" roughness={0.95} />
            </mesh>
          ))}
      </group>
    </>
  );
};

const FoundationStandardScene: React.FC<{ frame: number }> = ({ frame }) => {
  const local = Math.max(0, frame - SPLIT_AT);
  const drySoilTex = getSoilTexture(false);
  const concTex = getConcreteTexture('l01-ch2-good', '#BCC6D0');

  const leanT = ease(local, 100, 220); // Lantai kerja 5 cm
  const deckT = ease(local, 390, 500); // 4 Tahu beton 4-5 cm
  const rebarT = ease(local, 540, 650); // Rebar sits lifted above decking
  const coverT = ease(local, 690, 810); // Full protective concrete cover

  const camAngle = lerp(0.55, -0.35, ease(local, 0, LONG01_CH02_FRAMES - SPLIT_AT));
  const camPos: Vec3 = [Math.sin(camAngle) * 7.6, 3.8, Math.cos(camAngle) * 7.6];

  return (
    <>
      <StudioLightsAndFloor floorY={-1.06} />
      <CameraRig3D camPos={camPos} lookAt={[0, 0.55, 0]} fov={40} />

      {/* Soil Base */}
      <mesh position={[0, -0.5, 0]} receiveShadow>
        <boxGeometry args={[7.2, 1.0, 5.4]} />
        <meshStandardMaterial map={drySoilTex} roughness={0.94} />
      </mesh>

      {/* Step 1: Lantai Kerja 5 cm */}
      {leanT > 0.01 && (
        <mesh position={[0, 0.11 + (1 - leanT) * 1.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.8, 0.18, 4.8]} />
          <meshStandardMaterial color={LONG01_COLORS.leanConcrete} roughness={0.88} />
        </mesh>
      )}

      {/* Step 2: 4 Tahu Beton (Decking 4-5 cm) — NOT red brick! */}
      {deckT > 0.01 &&
        [
          [-1.3, -1.3],
          [1.3, -1.3],
          [-1.3, 1.3],
          [1.3, 1.3],
        ].map(([dx, dz], idx) => (
          <mesh
            key={idx}
            position={[dx, 0.32 + (1 - deckT) * 1.6, dz]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.38, 0.22, 0.38]} />
            <meshStandardMaterial color={LONG01_COLORS.decking} roughness={0.78} />
          </mesh>
        ))}

      {/* Step 3: Clean Rebar Grid Elevated Above Decking */}
      {rebarT > 0.01 && (
        <group position={[0, (1 - rebarT) * 2.0, 0]}>
          <RebarMeshGrid y={0.48} rustT={0} expandT={0} />
          {[-0.45, 0.45].map((rx) =>
            [-0.45, 0.45].map((rz) => (
              <mesh key={`${rx}-${rz}`} position={[rx, 1.9, rz]} castShadow>
                <cylinderGeometry args={[0.055, 0.055, 3.0, 10]} />
                <meshStandardMaterial
                  color={LONG01_COLORS.rebarSteel}
                  roughness={0.35}
                  metalness={0.75}
                />
              </mesh>
            )),
          )}
        </group>
      )}

      {/* Step 4: Translucent Protective Concrete Envelope */}
      {coverT > 0.01 && (
        <mesh position={[0, 0.72, 0]}>
          <boxGeometry args={[4.2, 1.0, 4.2]} />
          <meshStandardMaterial
            map={concTex}
            color="#CBD5E1"
            transparent
            opacity={0.48 * coverT}
            roughness={0.8}
          />
        </mesh>
      )}
    </>
  );
};

export const Long01Ch02: React.FC = () => {
  const frame = useCurrentFrame();
  const isSplit = frame >= SPLIT_AT;

  return (
    <SplitStage16x9
      mode={isSplit ? 'split' : 'full3d'}
      panelTag="STANDAR TEKNIK SIPIL · BAB 01"
      panelTitle="Solusi Benar Fondasi Anti-Karat"
      accentColor={LONG01_COLORS.success}
      stage3D={
        <>
          <Sequence from={0} durationInFrames={SPLIT_AT}>
            <ThreeCanvas
              width={LONG01_WIDTH}
              height={LONG01_HEIGHT}
              shadows
              gl={{ antialias: true, powerPreference: 'high-performance' }}
            >
              <FoundationFaultScene frame={frame} />
            </ThreeCanvas>
          </Sequence>
          <Sequence from={SPLIT_AT} durationInFrames={LONG01_CH02_FRAMES - SPLIT_AT}>
            <ThreeCanvas
              width={LONG01_SPLIT_WIDTH}
              height={LONG01_HEIGHT}
              shadows
              gl={{ antialias: true, powerPreference: 'high-performance' }}
            >
              <FoundationStandardScene frame={frame} />
            </ThreeCanvas>
          </Sequence>
        </>
      }
      infoPanel={
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <InfoPointCard
            indexLabel="1"
            title="Lantai Kerja (Lean Concrete)"
            detail="Adukan semen-pasir tipis agar dasar galian rata dan lumpur tidak tercampur coran beton."
            badgeText="5 CM"
            tone="info"
            appearAt={VO + 2160}
          />
          <InfoPointCard
            indexLabel="2"
            title="Tahu Beton (Beton Decking)"
            detail="Ganjal anyaman besi agar terangkat penuh dari lantai kerja. Jangan pakai pecahan bata merah."
            badgeText="4–5 CM"
            tone="success"
            appearAt={VO + 2450}
          />
          <div style={{ display: 'flex', gap: 14, marginTop: 8 }}>
            <InfoMetricTile
              label="SELIMUT BETON"
              value="4–5 cm"
              sublabel="Rapat di seluruh sisi besi"
              tone="success"
              appearAt={VO + 2720}
            />
            <InfoMetricTile
              label="RISIKO KARAT"
              value="4× MELAR"
              sublabel="Memicu beton pecah (spalling)"
              tone="danger"
              appearAt={VO + 2810}
            />
          </div>
        </div>
      }
    >
      <ChapterTitleCard
        chapterNumber={2}
        totalChapters={LONG01_TOTAL_CHAPTERS}
        prefix="BAB"
        title="Kesalahan 1: Fondasi"
        subtitle="Besi nempel tanah lembap, karat mengembang 4×, dan standar selimut beton"
        durationInFrames={LONG01_TITLE_CARD_FRAMES}
        accentColor={LONG01_COLORS.danger}
      />

      <Long01AudioTrack chapterNum={2} voStartFrame={VO} sfx={SFX_CH02} />

      <LowerThirdBadge
        label="ANGGAPAN KELIRU"
        value="“Tenang Bos, Nanti Ketutup Coran Beton”"
        code="MITOS"
        variant="warning"
        startFrame={VO + 635}
        durationInFrames={160}
      />
      <LowerThirdBadge
        label="MEKANISME KERUSAKAN"
        value="Karat Mengembang 4× → Beton Pecah (Spalling)"
        code="BAHAYA"
        variant="danger"
        startFrame={VO + 1460}
        durationInFrames={240}
      />

      <ProgressChapterBar
        chapterIndex={2}
        totalChapters={LONG01_TOTAL_CHAPTERS}
        chapterTitle={LONG01_CHAPTER_TITLES[1]}
        accentColor={LONG01_COLORS.danger}
      />
    </SplitStage16x9>
  );
};
