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
import { LONG01_CH03_FRAMES, LONG01_VO_OFFSETS } from './timeline';

const VO = LONG01_VO_OFFSETS.ch03; // 75
const FULL3D_AT = VO + 1208; // 1283 (40.26s "Kebiasaan kedua...")
const SPLIT2_AT = VO + 2432; // 2507 (81.06s "Jadi catat dua aturan wajib...")

const SFX_CH03: SfxCue[] = [
  { name: 'whoosh', frame: 0, volume: 0.36 },
  { name: 'pop', frame: VO + 355, volume: 0.33 }, // short lap splice
  { name: 'pop', frame: VO + 683, volume: 0.33 }, // begel 90°
  { name: 'crack', frame: VO + 965, volume: 0.38 }, // weak hinge opens
  { name: 'impact', frame: VO + 1140, volume: 0.4 }, // core crushes
  { name: 'whoosh', frame: FULL3D_AT, volume: 0.36 },
  { name: 'impact', frame: VO + 1534, volume: 0.39 }, // column demolished
  { name: 'crack', frame: VO + 2245, volume: 0.38 }, // slab sags & diagonal crack
  { name: 'whoosh', frame: SPLIT2_AT, volume: 0.36 },
  { name: 'pop', frame: VO + 2520, volume: 0.34 }, // 40×D
  { name: 'pop', frame: VO + 2687, volume: 0.34 }, // 135°
  { name: 'pop', frame: VO + 2997, volume: 0.34 }, // balok transfer
];

/** Stirrup (begel) ring — supports open 90° vs closed 135° hooks */
const StirrupRing: React.FC<{
  y: number;
  hookDeg: 90 | 135;
  openT: number;
  color: string;
}> = ({ y, hookDeg, openT, color }) => {
  const s = 0.82;
  const t = 0.045;
  return (
    <group position={[0, y, 0]}>
      <mesh position={[0, 0, s / 2]}>
        <boxGeometry args={[s, t, t]} />
        <meshStandardMaterial color={color} metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0, -s / 2]}>
        <boxGeometry args={[s, t, t]} />
        <meshStandardMaterial color={color} metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[-s / 2, 0, 0]}>
        <boxGeometry args={[t, t, s]} />
        <meshStandardMaterial color={color} metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[s / 2, 0, 0]}>
        <boxGeometry args={[t, t, s]} />
        <meshStandardMaterial color={color} metalness={0.6} roughness={0.35} />
      </mesh>
      {/* Hook corner */}
      {hookDeg === 90 ? (
        <mesh
          position={[s / 2 + 0.14 + openT * 0.25, 0, s / 2 + openT * 0.18]}
          rotation={[0, -openT * 0.7, 0]}
        >
          <boxGeometry args={[0.28, t, t]} />
          <meshStandardMaterial color={LONG01_COLORS.danger} roughness={0.3} />
        </mesh>
      ) : (
        <mesh position={[s / 2 - 0.16, 0, s / 2 - 0.16]} rotation={[0, Math.PI / 4, 0]}>
          <boxGeometry args={[0.38, t, t]} />
          <meshStandardMaterial color={LONG01_COLORS.success} roughness={0.3} />
        </mesh>
      )}
    </group>
  );
};

const RebarSpliceCompareScene: React.FC<{ frame: number; focusGood: boolean }> = ({
  frame,
  focusGood,
}) => {
  const local = Math.max(0, frame - VO);
  const quakeT = !focusGood ? ease(local, 875, 1180) : 0;
  const shakeX = !focusGood && local >= 875 && local < 1180 ? Math.sin(local * 0.65) * 0.2 * quakeT : 0;
  const openT = !focusGood ? ease(local, 1010, 1150) : 0;

  const camPos: Vec3 = focusGood ? [3.6, 2.5, 6.2] : [shakeX + 0.4, 2.4, 6.6];
  return (
    <>
      <StudioLightsAndFloor floorY={-0.6} />
      <CameraRig3D camPos={camPos} lookAt={[focusGood ? 1.3 : -1.0, 2.0, 0]} fov={40} />

      {/* Left: BAD Column (short aligned splice + 90° open stirrup) */}
      <group position={[-1.5, 0, 0]} rotation={[0, 0, shakeX * 0.18]}>
        <mesh position={[0, 2.0, 0]}>
          <boxGeometry args={[1.2, 4.4, 1.2]} />
          <meshStandardMaterial color="#CBD5E1" transparent opacity={0.28} roughness={0.85} />
        </mesh>
        {[-0.36, 0.36].map((rx) =>
          [-0.36, 0.36].map((rz) => (
            <React.Fragment key={`${rx}-${rz}`}>
              <mesh position={[rx, 0.9, rz]}>
                <cylinderGeometry args={[0.06, 0.06, 2.1, 10]} />
                <meshStandardMaterial color={LONG01_COLORS.rebarSteel} metalness={0.7} roughness={0.35} />
              </mesh>
              {/* ALL splices aligned at exact same height y=1.8 */}
              <mesh position={[rx + 0.08, 2.95, rz]}>
                <cylinderGeometry args={[0.06, 0.06, 2.25, 10]} />
                <meshStandardMaterial color={LONG01_COLORS.danger} metalness={0.5} roughness={0.4} />
              </mesh>
            </React.Fragment>
          )),
        )}
        {/* Danger band showing single weak splice plane */}
        <mesh position={[0, 1.88, 0]}>
          <boxGeometry args={[1.38, 0.38, 1.38]} />
          <meshStandardMaterial color={LONG01_COLORS.danger} transparent opacity={0.28} />
        </mesh>
        {[0.8, 1.45, 2.15, 2.8, 3.4].map((sy) => (
          <StirrupRing key={sy} y={sy} hookDeg={90} openT={openT} color={LONG01_COLORS.danger} />
        ))}
      </group>

      {/* Right: GOOD Column (40×D staggered splice + 135° closed stirrup) */}
      <group position={[1.6, 0, 0]}>
        <mesh position={[0, 2.0, 0]}>
          <boxGeometry args={[1.2, 4.4, 1.2]} />
          <meshStandardMaterial color="#CBD5E1" transparent opacity={0.28} roughness={0.85} />
        </mesh>
        {[
          [-0.36, -0.36, 1.45],
          [0.36, -0.36, 2.55],
          [-0.36, 0.36, 2.55],
          [0.36, 0.36, 1.45],
        ].map(([rx, rz, splitY], idx) => (
          <React.Fragment key={idx}>
            <mesh position={[rx, splitY / 2 - 0.1, rz]}>
              <cylinderGeometry args={[0.06, 0.06, splitY + 0.55, 10]} />
              <meshStandardMaterial color={LONG01_COLORS.rebarSteel} metalness={0.7} roughness={0.35} />
            </mesh>
            <mesh position={[rx + 0.08, splitY + 1.15, rz]}>
              <cylinderGeometry args={[0.06, 0.06, 2.55, 10]} />
              <meshStandardMaterial color={LONG01_COLORS.success} metalness={0.45} roughness={0.4} />
            </mesh>
          </React.Fragment>
        ))}
        {[0.7, 1.35, 2.0, 2.65, 3.3].map((sy) => (
          <StirrupRing key={sy} y={sy} hookDeg={135} openT={0} color={LONG01_COLORS.success} />
        ))}
      </group>
    </>
  );
};

const DemolishedColumnScene: React.FC<{ frame: number }> = ({ frame }) => {
  const local = Math.max(0, frame - FULL3D_AT); // 0 .. 1224
  const concTex = getConcreteTexture('l01-ch3-slab', '#A8B3BE');

  const removeT = ease(local, 260, 360); // column demolished
  const arrowT = ease(local, 420, 560); // red downward load arrows appear
  const sagT = ease(local, 880, 1060); // upper slab sags down & cracks!

  const tCam = ease(local, 0, 1224);
  const camPos: Vec3 = [lerp(7.2, -3.2, tCam), lerp(4.1, 2.9, tCam), lerp(10.6, 9.2, tCam)];

  return (
    <>
      <StudioLightsAndFloor floorY={-0.06} />
      <CameraRig3D camPos={camPos} lookAt={[0, 2.3, 0]} fov={40} />

      {/* Ground Floor */}
      <mesh position={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[9.2, 0.2, 5.6]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.8} />
      </mesh>

      {/* Outer Columns (intact) */}
      {[-3.6, 3.6].map((cx) =>
        [-2.0, 2.0].map((cz) => (
          <mesh key={`${cx}-${cz}`} position={[cx, 2.6, cz]} castShadow receiveShadow>
            <boxGeometry args={[0.42, 5.0, 0.42]} />
            <meshStandardMaterial map={concTex} roughness={0.82} />
          </mesh>
        )),
      )}

      {/* Center Structural Column (BEING DEMOLISHED!) */}
      {removeT < 0.98 && (
        <group position={[0, 1.5, 0.2]} scale={[1 - removeT * 0.4, 1 - removeT, 1 - removeT * 0.4]}>
          <mesh castShadow>
            <boxGeometry args={[0.45, 2.8, 0.45]} />
            <meshStandardMaterial
              color={removeT > 0.1 ? LONG01_COLORS.danger : '#94A3B8'}
              transparent={removeT > 0.15}
              opacity={1 - removeT}
              roughness={0.8}
            />
          </mesh>
        </group>
      )}

      {/* Back Wall + Diagonal Structural Cracks + Jammed Door Frame */}
      <mesh position={[0, 1.55, -2.0]} receiveShadow>
        <boxGeometry args={[7.2, 2.8, 0.24]} />
        <meshStandardMaterial color={LONG01_COLORS.wallCream} roughness={0.9} />
      </mesh>

      {/* Door Frame Skewing under Sagging Beam */}
      <group position={[1.4, 1.25, -1.84]} rotation={[0, 0, -sagT * 0.08]}>
        <mesh position={[-0.6, 0, 0]}>
          <boxGeometry args={[0.12, 2.2, 0.14]} />
          <meshStandardMaterial color={LONG01_COLORS.woodFrame} />
        </mesh>
        <mesh position={[0.6, 0, 0]}>
          <boxGeometry args={[0.12, 2.2, 0.14]} />
          <meshStandardMaterial color={LONG01_COLORS.woodFrame} />
        </mesh>
        <mesh position={[0, 1.05, 0]}>
          <boxGeometry args={[1.32, 0.12, 0.14]} />
          <meshStandardMaterial color={LONG01_COLORS.woodFrame} />
        </mesh>
        <mesh position={[0, -0.02, 0]} rotation={[0, 0, sagT * 0.06]}>
          <boxGeometry args={[1.06, 2.04, 0.08]} />
          <meshStandardMaterial color={LONG01_COLORS.woodDoor} />
        </mesh>
      </group>

      {/* Diagonal Crack Across Wall */}
      {sagT > 0.05 && (
        <mesh position={[-1.4, 1.85, -1.84]} rotation={[0, 0, 0.72]} scale={[sagT, 1, 1]}>
          <boxGeometry args={[2.5, 0.09, 0.06]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
      )}

      {/* Upper Floor Slab + Beam Sagging in the Middle */}
      <group position={[0, 2.95, 0]}>
        <mesh position={[-1.85, -sagT * 0.18, 0]} rotation={[0, 0, -sagT * 0.085]} castShadow receiveShadow>
          <boxGeometry args={[3.9, 0.34, 4.4]} />
          <meshStandardMaterial map={concTex} roughness={0.84} />
        </mesh>
        <mesh position={[1.85, -sagT * 0.18, 0]} rotation={[0, 0, sagT * 0.085]} castShadow receiveShadow>
          <boxGeometry args={[3.9, 0.34, 4.4]} />
          <meshStandardMaterial map={concTex} roughness={0.84} />
        </mesh>
      </group>

      {/* Downward Load Arrows (Roof -> Beam -> Missing Column!) */}
      {arrowT > 0.02 &&
        [-1.8, -0.9, 0, 0.9, 1.8].map((ax) => (
          <Arrow3D
            key={ax}
            position={[ax, 4.25 - (ax === 0 ? sagT * 0.35 : 0), 0.2]}
            rotation={[Math.PI, 0, 0]}
            length={1.35 * clamp01(arrowT)}
            radius={0.075}
            color={LONG01_COLORS.danger}
          />
        ))}

      {/* Upper Roof Plate */}
      <mesh position={[0, 4.95 - sagT * 0.18, 0]} castShadow receiveShadow>
        <boxGeometry args={[8.2, 0.28, 4.8]} />
        <meshStandardMaterial color="#64748B" transparent opacity={0.42} roughness={0.75} />
      </mesh>
    </>
  );
};

export const Long01Ch03: React.FC = () => {
  const frame = useCurrentFrame();
  const isSplit1 = frame < FULL3D_AT;
  const isFull3d = frame >= FULL3D_AT && frame < SPLIT2_AT;
  const isSplit2 = frame >= SPLIT2_AT;

  return (
    <SplitStage16x9
      mode={isFull3d ? 'full3d' : 'split'}
      panelTag={isSplit1 ? 'PERBANDINGAN TULANGAN KOLOM' : 'ATURAN WAJIB STRUKTUR · BAB 02'}
      panelTitle={isSplit1 ? 'Salah vs Standar Besi Kolom' : '2 Aturan Emas Kolom & Balok'}
      accentColor={isSplit2 ? LONG01_COLORS.success : LONG01_COLORS.danger}
      stage3D={
        <>
          <Sequence from={0} durationInFrames={FULL3D_AT}>
            <ThreeCanvas
              width={LONG01_SPLIT_WIDTH}
              height={LONG01_HEIGHT}
              shadows
              gl={{ antialias: true, powerPreference: 'high-performance' }}
            >
              <RebarSpliceCompareScene frame={frame} focusGood={false} />
            </ThreeCanvas>
          </Sequence>
          <Sequence from={FULL3D_AT} durationInFrames={SPLIT2_AT - FULL3D_AT}>
            <ThreeCanvas
              width={LONG01_WIDTH}
              height={LONG01_HEIGHT}
              shadows
              gl={{ antialias: true, powerPreference: 'high-performance' }}
            >
              <DemolishedColumnScene frame={frame} />
            </ThreeCanvas>
          </Sequence>
          <Sequence from={SPLIT2_AT} durationInFrames={LONG01_CH03_FRAMES - SPLIT2_AT}>
            <ThreeCanvas
              width={LONG01_SPLIT_WIDTH}
              height={LONG01_HEIGHT}
              shadows
              gl={{ antialias: true, powerPreference: 'high-performance' }}
            >
              <RebarSpliceCompareScene frame={frame} focusGood />
            </ThreeCanvas>
          </Sequence>
        </>
      }
      infoPanel={
        isSplit1 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <InfoPointCard
              indexLabel="✕"
              title="Sambungan Pendek & Sejajar"
              detail="Semua besi disambung di 1 bidang ketinggian yang sama → jadi engsel lemah saat gempa."
              tone="danger"
              appearAt={VO + 355}
            />
            <InfoPointCard
              indexLabel="✕"
              title="Tekukan Begel 90° Terbuka"
              detail="Saat beton tertekan/diguncang, kait siku 90° gampang membuka & inti beton hancur."
              tone="danger"
              appearAt={VO + 683}
            />
            <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
              <InfoMetricTile
                label="SALAH"
                value="90°"
                sublabel="Kait gampang terbuka"
                tone="danger"
                appearAt={VO + 960}
              />
              <InfoMetricTile
                label="STANDAR"
                value="135°"
                sublabel="Masuk ke inti beton"
                tone="success"
                appearAt={VO + 1020}
              />
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <InfoPointCard
              indexLabel="1"
              title="Sambungan Minimal 40×D Selang-Seling"
              detail="Misal besi Ø12 mm → panjang tumpang tindih minimal 48 cm, tidak boleh sejajar satu garis."
              badgeText="40×D"
              tone="success"
              appearAt={VO + 2520}
            />
            <InfoPointCard
              indexLabel="2"
              title="Kait Begel Tekuk 135°"
              detail="Cincin pengikat wajib menekuk masuk ke inti beton agar mengunci saat gempa."
              badgeText="135°"
              tone="success"
              appearAt={VO + 2687}
            />
            <InfoPointCard
              indexLabel="3"
              title="Haram Bobok Kolom Tanpa Hitungan"
              detail="Jika wajib digeser, gunakan balok transfer khusus yang dihitung insinyur struktur."
              tone="warning"
              appearAt={VO + 2997}
            />
          </div>
        )
      }
    >
      <ChapterTitleCard
        chapterNumber={3}
        totalChapters={LONG01_TOTAL_CHAPTERS}
        prefix="BAB"
        title="Kesalahan 2: Kolom & Balok"
        subtitle="Sambungan sejajar, begel 90°, dan bahaya asal membobok tiang struktur"
        durationInFrames={LONG01_TITLE_CARD_FRAMES}
        accentColor={LONG01_COLORS.danger}
      />

      <Long01AudioTrack chapterNum={3} voStartFrame={VO} sfx={SFX_CH03} />

      <LowerThirdBadge
        label="KEBIASAAN BERBAHAYA #2"
        value="Kolom Tengah Dibobok → Beban Kehilangan Tumpuan"
        code="BAHAYA STRUKTUR"
        variant="danger"
        startFrame={VO + 1530}
        durationInFrames={260}
      />

      <ProgressChapterBar
        chapterIndex={3}
        totalChapters={LONG01_TOTAL_CHAPTERS}
        chapterTitle={LONG01_CHAPTER_TITLES[2]}
        accentColor={LONG01_COLORS.danger}
      />
    </SplitStage16x9>
  );
};
