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
  getHebelTexture,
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
import { LONG01_CH04_FRAMES, LONG01_VO_OFFSETS } from './timeline';

const VO = LONG01_VO_OFFSETS.ch04; // 75
const SPLIT_AT = VO + 2295; // 2370 (76.5s "Cara yang benar secara teknik sipil...")

const SFX_CH04: SfxCue[] = [
  { name: 'whoosh', frame: 0, volume: 0.36 },
  { name: 'whoosh', frame: VO + 1050, volume: 0.34 }, // macro zoom
  { name: 'water_drip', frame: VO + 1375, volume: 0.36 }, // water sucked by pores
  { name: 'crack', frame: VO + 2005, volume: 0.38 }, // hairline cracks along joint
  { name: 'whoosh', frame: SPLIT_AT, volume: 0.36 },
  { name: 'pop', frame: VO + 2363, volume: 0.34 }, // mortar 3 mm
  { name: 'pop', frame: VO + 2563, volume: 0.34 }, // roskam bergigi
  { name: 'pop', frame: VO + 2841, volume: 0.34 }, // kolom praktis 9-12 m2
];

const HebelBadMacroScene: React.FC<{ frame: number }> = ({ frame }) => {
  const local = Math.max(0, frame - VO);
  const hebelTex = getHebelTexture();

  const macroT = ease(local, 1020, 1200); // zoom to microscopic sponge interface
  const suckT = ease(local, 1340, 1750); // water sucked out of thick mortar
  const crackT = ease(local, 1980, 2180); // mortar crumbles & block shifts

  let camPos: Vec3 = [5.2, 2.8, 7.6];
  let lookAt: Vec3 = [0, 1.45, 0];
  if (local < 1020) {
    const t = ease(local, 0, 1020);
    camPos = [lerp(5.6, 3.2, t), lerp(3.0, 2.0, t), lerp(7.8, 6.0, t)];
  } else {
    camPos = [lerp(3.2, 0.25, macroT), lerp(2.0, 1.45, macroT), lerp(6.0, 4.3, macroT)];
  }

  return (
    <>
      <StudioLightsAndFloor floorY={-0.06} />
      <CameraRig3D camPos={camPos} lookAt={lookAt} fov={40} />

      {/* Bottom Hebel Block */}
      <mesh position={[0, 0.65, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 1.3, 1.2]} />
        <meshStandardMaterial map={hebelTex} roughness={0.92} />
      </mesh>

      {/* Thick 2-3 cm Sand-Cement Mortar ("Selai Martabak") */}
      <mesh position={[0, 1.47, 0]} castShadow>
        <boxGeometry args={[4.38, 0.30, 1.18]} />
        <meshStandardMaterial
          color={suckT > 0.5 ? '#C4B59B' : '#7C7263'}
          roughness={suckT > 0.5 ? 1.0 : 0.72}
        />
      </mesh>

      {/* Top Hebel Block (slips slightly when bond fails) */}
      <mesh
        position={[crackT * 0.28, 2.28 + crackT * 0.04, crackT * 0.08]}
        rotation={[0, 0, -crackT * 0.035]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[4.4, 1.3, 1.2]} />
        <meshStandardMaterial map={hebelTex} roughness={0.92} />
      </mesh>

      {/* Pore Cavities Inside Hebel Face */}
      {[-1.5, -0.75, 0, 0.75, 1.5].map((px) => (
        <React.Fragment key={px}>
          <mesh position={[px, 1.05, 0.61]}>
            <sphereGeometry args={[0.11, 10, 10]} />
            <meshStandardMaterial color="#94A3B8" roughness={0.95} />
          </mesh>
          <mesh position={[px + 0.15, 1.88, 0.61]}>
            <sphereGeometry args={[0.11, 10, 10]} />
            <meshStandardMaterial color="#94A3B8" roughness={0.95} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Blue Water Particles Sucked Out of Mortar into Dry Sponge Hebel */}
      {suckT > 0.02 &&
        [-1.4, -0.7, 0, 0.7, 1.4].map((wx, idx) => {
          const d = ((local * 0.03 + idx * 0.2) % 1) * 0.52;
          return (
            <React.Fragment key={wx}>
              <mesh position={[wx, 1.46 + d, 0.64]}>
                <sphereGeometry args={[0.065, 10, 10]} />
                <meshStandardMaterial color={LONG01_COLORS.waterBlue} />
              </mesh>
              <mesh position={[wx, 1.46 - d, 0.64]}>
                <sphereGeometry args={[0.065, 10, 10]} />
                <meshStandardMaterial color={LONG01_COLORS.waterBlue} />
              </mesh>
              {idx % 2 === 0 && (
                <Arrow3D
                  position={[wx, 1.98, 0.72]}
                  length={0.35 * clamp01(suckT)}
                  radius={0.025}
                  color={LONG01_COLORS.waterBlue}
                />
              )}
            </React.Fragment>
          );
        })}

      {/* Hairline Joint Crack */}
      {crackT > 0.05 && (
        <mesh position={[0, 1.48, 0.63]} scale={[crackT, 1, 1]}>
          <boxGeometry args={[4.4, 0.06, 0.05]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
      )}
    </>
  );
};

const HebelStandardScene: React.FC<{ frame: number }> = ({ frame }) => {
  const local = Math.max(0, frame - SPLIT_AT);
  const hebelTex = getHebelTexture();
  const trowT = ease(local, 220, 440);
  const colT = ease(local, 460, 620);

  const camAngle = lerp(0.45, -0.3, ease(local, 0, LONG01_CH04_FRAMES - SPLIT_AT));
  const camPos: Vec3 = [Math.sin(camAngle) * 7.8, 3.0, Math.cos(camAngle) * 7.8];

  return (
    <>
      <StudioLightsAndFloor floorY={-0.06} />
      <CameraRig3D camPos={camPos} lookAt={[0, 1.6, 0]} fov={40} />

      {/* Ground Base */}
      <mesh position={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[6.4, 0.2, 2.2]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.85} />
      </mesh>

      {/* Stacked Hebel Wall with ULTRA-THIN 3 mm Instant Mortar Lines */}
      {[0, 1, 2, 3].map((row) => (
        <group key={row} position={[0, 0.56 + row * 0.72, 0]}>
          {[-1.55, 0, 1.55].map((bx, i) => (
            <mesh key={i} position={[bx, 0, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.52, 0.69, 0.42]} />
              <meshStandardMaterial map={hebelTex} roughness={0.9} />
            </mesh>
          ))}
          {/* Thin 3mm instant mortar strip */}
          <mesh position={[0, 0.36, 0]}>
            <boxGeometry args={[4.6, 0.032, 0.43]} />
            <meshStandardMaterial color="#475569" roughness={0.7} />
          </mesh>
        </group>
      ))}

      {/* Notched Trowel (Roskam Bergigi) sweeping thin adhesive */}
      {trowT > 0.02 && trowT < 0.98 && (
        <group position={[lerp(-1.9, 1.9, trowT), 1.65, 0.38]}>
          <mesh>
            <boxGeometry args={[0.9, 0.05, 0.35]} />
            <meshStandardMaterial color="#64748B" metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.14, 0]}>
            <boxGeometry args={[0.45, 0.1, 0.12]} />
            <meshStandardMaterial color={LONG01_COLORS.amber} roughness={0.6} />
          </mesh>
        </group>
      )}

      {/* Practical Columns (Kolom Praktis) on Left & Right Edges */}
      {colT > 0.01 &&
        [-2.5, 2.5].map((cx) => (
          <mesh key={cx} position={[cx, 1.68 * colT, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.38, 3.16 * colT, 0.46]} />
            <meshStandardMaterial
              color="#94A3B8"
              emissive={LONG01_COLORS.success}
              emissiveIntensity={0.22 * colT}
              roughness={0.78}
            />
          </mesh>
        ))}
    </>
  );
};

export const Long01Ch04: React.FC = () => {
  const frame = useCurrentFrame();
  const isSplit = frame >= SPLIT_AT;

  return (
    <SplitStage16x9
      mode={isSplit ? 'split' : 'full3d'}
      panelTag="STANDAR TEKNIK SIPIL · BAB 03"
      panelTitle="Pemasangan Hebel yang Benar"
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
              <HebelBadMacroScene frame={frame} />
            </ThreeCanvas>
          </Sequence>
          <Sequence from={SPLIT_AT} durationInFrames={LONG01_CH04_FRAMES - SPLIT_AT}>
            <ThreeCanvas
              width={LONG01_SPLIT_WIDTH}
              height={LONG01_HEIGHT}
              shadows
              gl={{ antialias: true, powerPreference: 'high-performance' }}
            >
              <HebelStandardScene frame={frame} />
            </ThreeCanvas>
          </Sequence>
        </>
      }
      infoPanel={
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <InfoPointCard
            indexLabel="1"
            title="Mortar Perekat Instan"
            detail="Mengandung zat pengikat air sehingga tidak tersedot habis oleh pori-pori hebel."
            badgeText="3 MM"
            tone="success"
            appearAt={VO + 2360}
          />
          <InfoPointCard
            indexLabel="2"
            title="Ratakan Pakai Roskam Bergigi"
            detail="Memastikan seluruh bidang blok menempel penuh tanpa rongga udara tersembunyi."
            tone="info"
            appearAt={VO + 2560}
          />
          <InfoPointCard
            indexLabel="3"
            title="Pasang Kolom Praktis"
            detail="Wajib setiap luasan dinding 9–12 m² agar dinding tetap kaku & tahan getaran."
            badgeText="9–12 m²"
            tone="warning"
            appearAt={VO + 2840}
          />
          <div style={{ display: 'flex', gap: 12, marginTop: 6 }}>
            <InfoMetricTile
              label="SALAH (SEMEN)"
              value="2–3 cm"
              sublabel="Dehidrasi → rapuh berpasir"
              tone="danger"
              appearAt={VO + 2880}
            />
            <InfoMetricTile
              label="STANDAR (MORTAR)"
              value="3 mm"
              sublabel="Kuat mengikat & presisi"
              tone="success"
              appearAt={VO + 2920}
            />
          </div>
        </div>
      }
    >
      <ChapterTitleCard
        chapterNumber={4}
        totalChapters={LONG01_TOTAL_CHAPTERS}
        prefix="BAB"
        title="Kesalahan 3: Dinding Hebel"
        subtitle="Kenapa adukan semen pasir tebal 2–3 cm justru bikin dinding rapuh"
        durationInFrames={LONG01_TITLE_CARD_FRAMES}
        accentColor={LONG01_COLORS.amber}
      />

      <Long01AudioTrack chapterNum={4} voStartFrame={VO} sfx={SFX_CH04} />

      <LowerThirdBadge
        label="POTONGAN MIKROSKOPIS"
        value="Pori Hebel Menyedot Air → Semen Dehidrasi & Rapuh"
        code="FISIKA MATERIAL"
        variant="warning"
        startFrame={VO + 1320}
        durationInFrames={260}
      />

      <ProgressChapterBar
        chapterIndex={4}
        totalChapters={LONG01_TOTAL_CHAPTERS}
        chapterTitle={LONG01_CHAPTER_TITLES[3]}
        accentColor={LONG01_COLORS.amber}
      />
    </SplitStage16x9>
  );
};
