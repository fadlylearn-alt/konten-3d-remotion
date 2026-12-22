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
  getGraniteTileTexture,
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
import { LONG01_CH05_FRAMES, LONG01_VO_OFFSETS } from './timeline';

const VO = LONG01_VO_OFFSETS.ch05; // 75
const SPLIT_AT = VO + 2261; // 2336 (75.38s "Supaya lantai rumahmu awet...")

const SFX_CH05: SfxCue[] = [
  { name: 'whoosh', frame: 0, volume: 0.36 },
  { name: 'impact', frame: VO + 1363, volume: 0.4 }, // POPPING explosion!
  { name: 'crack', frame: VO + 1410, volume: 0.38 },
  { name: 'pop', frame: VO + 1599, volume: 0.34 }, // 5-dot dab reveal
  { name: 'whoosh', frame: SPLIT_AT, volume: 0.36 },
  { name: 'pop', frame: VO + 2345, volume: 0.34 }, // tile spacer 2-3 mm
  { name: 'pop', frame: VO + 2600, volume: 0.34 }, // perekat instan
  { name: 'pop', frame: VO + 2710, volume: 0.34 }, // roskam bergigi penuh
];

const TilePoppingScene: React.FC<{ frame: number }> = ({ frame }) => {
  const local = Math.max(0, frame - VO);
  const tileTex = getGraniteTileTexture();

  const heatT = ease(local, 848, 1220); // thermal expansion
  const pushT = ease(local, 1140, 1360); // lateral pressure arrows
  const popT = ease(local, 1363, 1490); // tiles tent sharply upward!
  const cutawayT = ease(local, 1540, 1720); // reveal 5-dot dab underneath

  const popShake =
    local >= 1363 && local < 1405
      ? Math.sin(local * 5.0) * 0.1 * (1 - (local - 1363) / 42)
      : 0;

  let camPos: Vec3 = [6.4, 4.0, 7.6];
  let lookAt: Vec3 = [0, 0.35, 0];
  if (local < 1520) {
    const t = ease(local, 0, 1520);
    camPos = [lerp(6.8, 2.2, t) + popShake, lerp(4.2, 2.4, t) + popShake * 0.5, lerp(7.8, 6.2, t)];
  } else {
    const t = ease(local, 1520, 2261);
    camPos = [lerp(2.2, -3.4, t), lerp(2.4, 3.2, t), lerp(6.2, 6.0, t)];
    lookAt = [0, 0.45, 0];
  }

  return (
    <>
      <StudioLightsAndFloor floorY={-0.1} />
      <CameraRig3D camPos={camPos} lookAt={lookAt} fov={40} />

      {/* Floor Screed Base */}
      <mesh position={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[7.8, 0.2, 4.4]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.9} />
      </mesh>

      {/* Row of 4 Zero-Gap (0 mm) Tiles */}
      {[-2.1, -0.7, 0.7, 2.1].map((tx, i) => {
        const isCenterL = i === 1;
        const isCenterR = i === 2;
        const tentY = isCenterL || isCenterR ? popT * 0.52 : 0;
        const rotZ = isCenterL ? popT * 0.46 : isCenterR ? -popT * 0.46 : 0;
        const liftForDab = i === 0 ? cutawayT * 1.15 : 0;
        const tint = heatT > 0.2 && (isCenterL || isCenterR) ? '#FECACA' : '#EEF2F6';

        return (
          <group key={tx}>
            {/* Tile */}
            <mesh
              position={[tx, 0.28 + tentY + liftForDab, 0]}
              rotation={[0, 0, rotZ]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[1.39, 0.12, 2.8]} />
              <meshStandardMaterial
                map={tileTex}
                color={tint}
                roughness={0.22}
                metalness={0.08}
              />
            </mesh>

            {/* 5-Dot Dab ("Totol 5 Titik") Revealed Under Tile #0 */}
            {i === 0 && cutawayT > 0.05 && (
              <group position={[tx, 0.22, 0]}>
                {[
                  [-0.4, -0.8],
                  [0.4, -0.8],
                  [0, 0],
                  [-0.4, 0.8],
                  [0.4, 0.8],
                ].map(([dx, dz], dIdx) => (
                  <mesh key={dIdx} position={[dx, 0, dz]}>
                    <cylinderGeometry args={[0.18, 0.22, 0.08, 12]} />
                    <meshStandardMaterial color="#64748B" roughness={0.95} />
                  </mesh>
                ))}
                {/* Red hollow air void zone */}
                <mesh position={[0, -0.005, 0]}>
                  <boxGeometry args={[1.28, 0.02, 2.68]} />
                  <meshStandardMaterial
                    color={LONG01_COLORS.danger}
                    transparent
                    opacity={0.48 * cutawayT}
                  />
                </mesh>
              </group>
            )}
          </group>
        );
      })}

      {/* Horizontal Thermal Expansion Compression Arrows */}
      {pushT > 0.05 && cutawayT < 0.2 && (
        <>
          <Arrow3D
            position={[-2.95, 0.72, 0.9]}
            rotation={[0, 0, -Math.PI / 2]}
            length={1.3 * clamp01(pushT)}
            radius={0.07}
            color={LONG01_COLORS.danger}
          />
          <Arrow3D
            position={[2.95, 0.72, 0.9]}
            rotation={[0, 0, Math.PI / 2]}
            length={1.3 * clamp01(pushT)}
            radius={0.07}
            color={LONG01_COLORS.danger}
          />
        </>
      )}
    </>
  );
};

const TileStandardScene: React.FC<{ frame: number }> = ({ frame }) => {
  const local = Math.max(0, frame - SPLIT_AT);
  const tileTex = getGraniteTileTexture();
  const spacerT = ease(local, 100, 240);
  const adhesiveT = ease(local, 280, 420);

  const camAngle = lerp(0.5, -0.32, ease(local, 0, LONG01_CH05_FRAMES - SPLIT_AT));
  const camPos: Vec3 = [Math.sin(camAngle) * 7.2, 4.1, Math.cos(camAngle) * 7.2];

  return (
    <>
      <StudioLightsAndFloor floorY={-0.1} />
      <CameraRig3D camPos={camPos} lookAt={[0, 0.3, 0]} fov={40} />

      {/* Floor Screed Base */}
      <mesh position={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[7.4, 0.2, 4.6]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.85} />
      </mesh>

      {/* Full Combed Instant Adhesive Layer (Roskam Bergigi ribs!) */}
      {adhesiveT > 0.02 &&
        Array.from({ length: 14 }).map((_, i) => (
          <mesh key={i} position={[-2.9 + i * 0.44, 0.23, 0]}>
            <boxGeometry args={[0.24, 0.07, 4.1]} />
            <meshStandardMaterial color="#64748B" roughness={0.8} />
          </mesh>
        ))}

      {/* Tiles Separated by Crisp 2-3 mm Grout Gaps */}
      {[-1.55, 0, 1.55].map((tx) =>
        [-1.05, 1.05].map((tz) => (
          <mesh key={`${tx}-${tz}`} position={[tx, 0.32, tz]} castShadow receiveShadow>
            <boxGeometry args={[1.42, 0.11, 1.96]} />
            <meshStandardMaterial map={tileTex} color="#F8FAFC" roughness={0.22} />
          </mesh>
        )),
      )}

      {/* Bright Tile Spacers (2–3 mm cross indicators) */}
      {spacerT > 0.02 &&
        [-0.775, 0.775].map((sx) => (
          <group key={sx} position={[sx, 0.4 + (1 - spacerT) * 0.5, 0]}>
            <mesh>
              <boxGeometry args={[0.16, 0.08, 0.045]} />
              <meshStandardMaterial color={LONG01_COLORS.success} />
            </mesh>
            <mesh>
              <boxGeometry args={[0.045, 0.08, 0.16]} />
              <meshStandardMaterial color={LONG01_COLORS.success} />
            </mesh>
          </group>
        ))}
    </>
  );
};

export const Long01Ch05: React.FC = () => {
  const frame = useCurrentFrame();
  const isSplit = frame >= SPLIT_AT;

  return (
    <SplitStage16x9
      mode={isSplit ? 'split' : 'full3d'}
      panelTag="STANDAR TEKNIK SIPIL · BAB 04"
      panelTitle="Lantai Anti-Popping & Anti-Kopong"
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
              <TilePoppingScene frame={frame} />
            </ThreeCanvas>
          </Sequence>
          <Sequence from={SPLIT_AT} durationInFrames={LONG01_CH05_FRAMES - SPLIT_AT}>
            <ThreeCanvas
              width={LONG01_SPLIT_WIDTH}
              height={LONG01_HEIGHT}
              shadows
              gl={{ antialias: true, powerPreference: 'high-performance' }}
            >
              <TileStandardScene frame={frame} />
            </ThreeCanvas>
          </Sequence>
        </>
      }
      infoPanel={
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <InfoPointCard
            indexLabel="1"
            title="Celah Nat + Tile Spacer"
            detail="Beri ruang muai-susut termal antar keping keramik/granit lalu isi nat fleksibel."
            badgeText="2–3 MM"
            tone="success"
            appearAt={VO + 2340}
          />
          <InfoPointCard
            indexLabel="2"
            title="Perekat Keramik/Granit Instan"
            detail="Daya rekat tinggi khusus homogenous tile berpori sangat rapat."
            tone="info"
            appearAt={VO + 2595}
          />
          <InfoPointCard
            indexLabel="3"
            title="Oles Penuh Pakai Roskam Bergigi"
            detail="Haram sistem totol 5 titik yang menyisakan rongga kopong & gampang pecah."
            tone="warning"
            appearAt={VO + 2710}
          />
          <div style={{ display: 'flex', gap: 12, marginTop: 6 }}>
            <InfoMetricTile
              label="SALAH"
              value="0 mm"
              sublabel="Mepet → popping meledak"
              tone="danger"
              appearAt={VO + 2780}
            />
            <InfoMetricTile
              label="STANDAR"
              value="2–3 mm"
              sublabel="Aman muai-susut puluhan tahun"
              tone="success"
              appearAt={VO + 2810}
            />
          </div>
        </div>
      }
    >
      <ChapterTitleCard
        chapterNumber={5}
        totalChapters={LONG01_TOTAL_CHAPTERS}
        prefix="BAB"
        title="Kesalahan 4: Lantai Keramik"
        subtitle="Fenomena popping meledak akibat pasang mepet 0 mm & perekat totol 5 titik"
        durationInFrames={LONG01_TITLE_CARD_FRAMES}
        accentColor={LONG01_COLORS.amber}
      />

      <Long01AudioTrack chapterNum={5} voStartFrame={VO} sfx={SFX_CH05} />

      <LowerThirdBadge
        label="FENOMENA POPPING"
        value="Memuai Tanpa Celah Nat → Melenting Pecah ke Atas"
        code="BAHAYA LANTAI"
        variant="danger"
        startFrame={VO + 1355}
        durationInFrames={200}
      />
      <LowerThirdBadge
        label="KESALAHAN #2"
        value="Totol 5 Titik → Rongga Kopong & Mudah Pecah"
        code="BUKAN STANDAR"
        variant="warning"
        startFrame={VO + 1600}
        durationInFrames={220}
      />

      <ProgressChapterBar
        chapterIndex={5}
        totalChapters={LONG01_TOTAL_CHAPTERS}
        chapterTitle={LONG01_CHAPTER_TITLES[4]}
        accentColor={LONG01_COLORS.amber}
      />
    </SplitStage16x9>
  );
};
