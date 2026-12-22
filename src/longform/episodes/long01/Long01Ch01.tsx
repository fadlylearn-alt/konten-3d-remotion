import React from 'react';
import { ThreeCanvas } from '@remotion/three';
import { Sequence, useCurrentFrame } from 'remotion';
import {
  LowerThirdBadge,
  ProgressChapterBar,
  SplitStage16x9,
} from '../../components';
import {
  CameraRig3D,
  clamp01,
  ease,
  getConcreteTexture,
  getGraniteTileTexture,
  getMoldStainTexture,
  InfoMetricTile,
  InfoPointCard,
  lerp,
  LONG01_CHAPTER_TITLES,
  LONG01_COLORS,
  LONG01_HEIGHT,
  LONG01_SPLIT_WIDTH,
  LONG01_TOTAL_CHAPTERS,
  LONG01_WIDTH,
  Long01AudioTrack,
  SfxCue,
  StudioLightsAndFloor,
  Vec3,
} from './shared';
import { LONG01_CH01_FRAMES, LONG01_VO_OFFSETS } from './timeline';

const SPLIT_AT = 1115; // 37.16s: "Di video kali ini, kita bakal bedah 5 kesalahan..."

const SFX_CH01: SfxCue[] = [
  { name: 'crack', frame: 255, volume: 0.36 },
  { name: 'water_drip', frame: 305, volume: 0.35 },
  { name: 'impact', frame: 365, volume: 0.38 },
  { name: 'pop', frame: 654, volume: 0.34 },
  { name: 'whoosh', frame: SPLIT_AT, volume: 0.36 },
  { name: 'pop', frame: 1245, volume: 0.32 },
  { name: 'pop', frame: 1296, volume: 0.32 },
  { name: 'pop', frame: 1335, volume: 0.32 },
  { name: 'pop', frame: 1637, volume: 0.34 },
];

const CutawayHouseScene: React.FC<{ frame: number; isSplit: boolean }> = ({ frame, isSplit }) => {
  const concreteTex = getConcreteTexture('l01-ch1-conc', '#B0BAC4');
  const tileTex = getGraniteTileTexture();
  const moldTex = getMoldStainTexture();

  // Damage timings synced to Ch01 SRT
  const wallCrackT = ease(frame, 251, 300);
  const leakT = ease(frame, 298, 360);
  const tilePopT = ease(frame, 360, 415);
  const plasterHideT = frame >= 845 && frame < 1030 ? ease(frame, 845, 890) * (1 - ease(frame, 980, 1030)) : 0;

  // Roadmap zone highlights during Split 60:40
  const activeZone =
    frame < 1265 ? 0 : frame < 1290 ? 1 : frame < 1312 ? 2 : frame < 1332 ? 3 : frame < 1420 ? 4 : -1;

  // Camera choreography
  let camPos: Vec3 = [9.2, 5.2, 11.4];
  let lookAt: Vec3 = [0, 2.3, 0];
  let fov = 38;

  if (!isSplit) {
    if (frame < 500) {
      const t = ease(frame, 0, 500);
      camPos = [lerp(10.5, 7.6, t), lerp(6.0, 3.8, t), lerp(12.2, 9.8, t)];
      lookAt = [0, lerp(2.5, 2.0, t), 0];
    } else if (frame < 840) {
      const t = ease(frame, 500, 840);
      camPos = [lerp(7.6, -5.8, t), lerp(3.8, 4.4, t), lerp(9.8, 10.6, t)];
      lookAt = [0, 2.3, 0];
    } else {
      const t = ease(frame, 840, SPLIT_AT);
      camPos = [lerp(-5.8, 6.2, t), lerp(4.4, 4.9, t), lerp(10.6, 11.6, t)];
      lookAt = [0, 2.5, 0];
    }
  } else {
    const t = ease(frame, SPLIT_AT, LONG01_CH01_FRAMES);
    const orbitAngle = lerp(0.45, -0.35, t);
    const targetY =
      activeZone === 0
        ? 0.4
        : activeZone === 1
          ? 2.2
          : activeZone === 2
            ? 2.5
            : activeZone === 3
              ? 1.0
              : activeZone === 4
                ? 5.0
                : 2.5;
    camPos = [Math.sin(orbitAngle) * 11.4, lerp(4.2, 5.1, t), Math.cos(orbitAngle) * 11.4];
    lookAt = [0, lerp(2.3, targetY, 0.35), 0];
    fov = 40;
  }

  const dripY = ((frame * 0.08) % 1) * 1.9;
  const zoneGlow = (idx: number) => (activeZone === idx ? 0.45 : 0);

  return (
    <>
      <StudioLightsAndFloor floorY={-1.26} />
      <CameraRig3D camPos={camPos} lookAt={lookAt} fov={fov} />

      <group position={[0, 0, 0]}>
        {/* Underground Soil Cutaway Block */}
        <mesh position={[0, -0.75, 0]} receiveShadow>
          <boxGeometry args={[9.4, 0.9, 6.8]} />
          <meshStandardMaterial color={LONG01_COLORS.soilDeep} roughness={0.95} />
        </mesh>

        {/* Foundation Footings (Zone 0) */}
        {[-3.2, 0, 3.2].map((fx) => (
          <group key={fx} position={[fx, -0.18, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[1.45, 0.36, 1.45]} />
              <meshStandardMaterial
                map={concreteTex}
                emissive={LONG01_COLORS.danger}
                emissiveIntensity={zoneGlow(0)}
                roughness={0.85}
              />
            </mesh>
            {/* Rebar hint */}
            <mesh position={[0, -0.19, 0]}>
              <boxGeometry args={[1.25, 0.05, 1.25]} />
              <meshStandardMaterial color={LONG01_COLORS.rustBright} roughness={0.75} />
            </mesh>
          </group>
        ))}

        {/* Ground Floor Slab */}
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <boxGeometry args={[8.4, 0.28, 5.4]} />
          <meshStandardMaterial map={concreteTex} roughness={0.86} />
        </mesh>

        {/* Ceramic Tiles on Ground Floor (Zone 3 - popping demo) */}
        {[-2.4, -1.2, 0, 1.2, 2.4].map((tx, i) => {
          const isPop = i === 2 || i === 3;
          const lift = isPop ? tilePopT * 0.28 : 0;
          const tilt = i === 2 ? tilePopT * 0.32 : i === 3 ? -tilePopT * 0.32 : 0;
          return (
            <mesh
              key={tx}
              position={[tx, 0.34 + lift, 1.2]}
              rotation={[0, 0, tilt]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[1.15, 0.08, 2.2]} />
              <meshStandardMaterial
                map={tileTex}
                color={isPop && tilePopT > 0.3 ? '#FCA5A5' : '#EEF2F6'}
                emissive={LONG01_COLORS.amber}
                emissiveIntensity={zoneGlow(3)}
                roughness={0.32}
              />
            </mesh>
          );
        })}

        {/* Structural Columns (Zone 1) */}
        {[-3.4, 0, 3.4].map((cx) =>
          [-2.2, 2.2].map((cz) => {
            if (cz > 0 && cx === 0) return null; // leave cutaway opening in front center
            return (
              <mesh key={`${cx}-${cz}`} position={[cx, 2.65, cz]} castShadow receiveShadow>
                <boxGeometry args={[0.38, 4.9, 0.38]} />
                <meshStandardMaterial
                  color="#94A3B8"
                  emissive={LONG01_COLORS.danger}
                  emissiveIntensity={zoneGlow(1)}
                  roughness={0.78}
                />
              </mesh>
            );
          }),
        )}

        {/* Back Wall 1st & 2nd Floor (Zone 2 - Hebel cracks) */}
        <mesh position={[0, 2.65, -2.25]} castShadow receiveShadow>
          <boxGeometry args={[8.0, 4.85, 0.28]} />
          <meshStandardMaterial
            color={LONG01_COLORS.wallCream}
            emissive={LONG01_COLORS.brand}
            emissiveIntensity={zoneGlow(2)}
            roughness={0.9}
          />
        </mesh>

        {/* Left Side Wall */}
        <mesh position={[-3.85, 2.65, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.28, 4.85, 4.8]} />
          <meshStandardMaterial color={LONG01_COLORS.wallWarm} roughness={0.9} />
        </mesh>

        {/* Diagonal Wall Cracks (appear on cue, covered briefly by plaster overlay) */}
        {wallCrackT > 0.02 && (
          <group position={[-1.4, 1.85, -2.08]} scale={[wallCrackT, wallCrackT, 1]}>
            <mesh rotation={[0, 0, 0.72]}>
              <boxGeometry args={[2.1, 0.07, 0.05]} />
              <meshStandardMaterial color="#1E293B" roughness={0.95} />
            </mesh>
            <mesh position={[0.45, -0.32, 0]} rotation={[0, 0, -0.65]}>
              <boxGeometry args={[0.85, 0.05, 0.05]} />
              <meshStandardMaterial color="#1E293B" roughness={0.95} />
            </mesh>
          </group>
        )}

        {/* Smooth plaster overlay briefly hiding damage */}
        {plasterHideT > 0.02 && (
          <mesh position={[-1.4, 1.85, -2.02]}>
            <boxGeometry args={[3.4, 2.5, 0.08]} />
            <meshStandardMaterial
              color="#FFFFFF"
              transparent
              opacity={plasterHideT * 0.92}
              roughness={0.75}
            />
          </mesh>
        )}

        {/* 2nd Floor Slab & Beam */}
        <mesh position={[0, 2.65, 0]} castShadow receiveShadow>
          <boxGeometry args={[8.2, 0.28, 5.2]} />
          <meshStandardMaterial map={concreteTex} roughness={0.85} />
        </mesh>

        {/* Mold Stain on Ceiling under Roof Slab */}
        {leakT > 0.05 && (
          <mesh position={[1.4, 4.91, -0.3]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.4 * clamp01(leakT), 2.0 * clamp01(leakT)]} />
            <meshStandardMaterial map={moldTex} transparent opacity={0.88} roughness={0.95} />
          </mesh>
        )}

        {/* Rainwater Drip Particle from Leaking Ceiling */}
        {leakT > 0.15 && (
          <mesh position={[1.4, 4.82 - dripY, -0.25]}>
            <sphereGeometry args={[0.09, 10, 10]} />
            <meshStandardMaterial color={LONG01_COLORS.waterBlue} roughness={0.1} metalness={0.2} />
          </mesh>
        )}

        {/* 2nd Floor Window */}
        <mesh position={[1.8, 3.85, -2.08]}>
          <boxGeometry args={[2.2, 1.25, 0.08]} />
          <meshStandardMaterial color={LONG01_COLORS.windowGlass} roughness={0.15} metalness={0.3} />
        </mesh>

        {/* Flat Concrete Roof Deck (Zone 4) + Parapet */}
        <mesh position={[0, 5.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[8.5, 0.32, 5.5]} />
          <meshStandardMaterial
            map={concreteTex}
            emissive={LONG01_COLORS.waterBlue}
            emissiveIntensity={zoneGlow(4)}
            roughness={0.84}
          />
        </mesh>
        <mesh position={[0, 5.5, -2.55]} castShadow>
          <boxGeometry args={[8.5, 0.55, 0.24]} />
          <meshStandardMaterial color={LONG01_COLORS.wallCream} roughness={0.88} />
        </mesh>
        <mesh position={[-4.1, 5.5, 0]} castShadow>
          <boxGeometry args={[0.24, 0.55, 5.5]} />
          <meshStandardMaterial color={LONG01_COLORS.wallWarm} roughness={0.88} />
        </mesh>

        {/* Puddle on Flat Roof */}
        <mesh position={[1.4, 5.31, -0.25]}>
          <boxGeometry args={[3.2, 0.05, 2.4]} />
          <meshStandardMaterial
            color={LONG01_COLORS.waterBlue}
            transparent
            opacity={0.72 * clamp01(0.35 + leakT * 0.65)}
            roughness={0.08}
          />
        </mesh>

        {/* Floating Damage Markers on Full 3D Intro */}
        {wallCrackT > 0.2 && (
          <mesh position={[-1.4, 2.3, -1.7]}>
            <sphereGeometry args={[0.22, 16, 16]} />
            <meshStandardMaterial
              color={LONG01_COLORS.danger}
              emissive={LONG01_COLORS.danger}
              emissiveIntensity={0.6}
            />
          </mesh>
        )}
        {leakT > 0.2 && (
          <mesh position={[1.4, 5.55, -0.25]}>
            <sphereGeometry args={[0.22, 16, 16]} />
            <meshStandardMaterial
              color={LONG01_COLORS.waterBlue}
              emissive={LONG01_COLORS.waterBlue}
              emissiveIntensity={0.6}
            />
          </mesh>
        )}
        {tilePopT > 0.2 && (
          <mesh position={[0.6, 0.9, 1.2]}>
            <sphereGeometry args={[0.22, 16, 16]} />
            <meshStandardMaterial
              color={LONG01_COLORS.amber}
              emissive={LONG01_COLORS.amber}
              emissiveIntensity={0.6}
            />
          </mesh>
        )}
      </group>
    </>
  );
};

export const Long01Ch01: React.FC = () => {
  const frame = useCurrentFrame();
  const isSplit = frame >= SPLIT_AT;

  return (
    <SplitStage16x9
      mode={isSplit ? 'split' : 'full3d'}
      panelTag="ROADMAP PEMBAHASAN"
      panelTitle="5 Kesalahan Fatal Bangun Rumah"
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
              <CutawayHouseScene frame={frame} isSplit={false} />
            </ThreeCanvas>
          </Sequence>
          <Sequence from={SPLIT_AT} durationInFrames={LONG01_CH01_FRAMES - SPLIT_AT}>
            <ThreeCanvas
              width={LONG01_SPLIT_WIDTH}
              height={LONG01_HEIGHT}
              shadows
              gl={{ antialias: true, powerPreference: 'high-performance' }}
            >
              <CutawayHouseScene frame={frame} isSplit />
            </ThreeCanvas>
          </Sequence>
        </>
      }
      infoPanel={
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <InfoPointCard
            indexLabel="01"
            title="Fondasi & Karat Besi"
            detail="Besi menempel tanah lembap tanpa lantai kerja & tahu beton"
            tone="danger"
            appearAt={1170}
          />
          <InfoPointCard
            indexLabel="02"
            title="Struktur Kolom & Balok"
            detail="Sambungan sejajar, begel 90°, atau asal bobok kolom"
            tone="danger"
            appearAt={1245}
          />
          <InfoPointCard
            indexLabel="03"
            title="Dinding Bata Ringan (Hebel)"
            detail="Adukan semen pasir tebal 2–3 cm tersedot pori hebel"
            tone="warning"
            appearAt={1272}
          />
          <InfoPointCard
            indexLabel="04"
            title="Lantai Keramik & Granit"
            detail="Pasang mepet 0 mm (popping) & perekat totol 5 titik"
            tone="warning"
            appearAt={1296}
          />
          <InfoPointCard
            indexLabel="05"
            title="Dak Beton & Atap Datar"
            detail="Kemiringan 0° bikin genangan & bocor sudut dinding"
            tone="info"
            appearAt={1320}
          />
          <div style={{ display: 'flex', gap: 12, marginTop: 6 }}>
            <InfoMetricTile
              label="PENYEBAB UTAMA"
              value="90%"
              sublabel="Kesalahan pengerjaan sepele"
              tone="danger"
              appearAt={1420}
            />
            <InfoMetricTile
              label="BONUS PENUTUP"
              value="CEKLIS"
              sublabel="Siap tangkap layar di akhir"
              tone="success"
              appearAt={1637}
            />
          </div>
        </div>
      }
    >
      <Long01AudioTrack chapterNum={1} voStartFrame={LONG01_VO_OFFSETS.ch01} sfx={SFX_CH01} />

      <LowerThirdBadge
        label="FAKTA LAPANGAN SIPIL"
        value="90% Kerusakan Berasal dari Salah Pengerjaan"
        code="INTRO"
        variant="danger"
        startFrame={654}
        durationInFrames={180}
      />
      <LowerThirdBadge
        label="TIPS MENONTON"
        value="Tonton Sampai Akhir: Ceklis Siap Screenshot"
        code="BAB 07"
        variant="success"
        startFrame={1637}
        durationInFrames={200}
      />

      <ProgressChapterBar
        chapterIndex={1}
        totalChapters={LONG01_TOTAL_CHAPTERS}
        chapterTitle={LONG01_CHAPTER_TITLES[0]}
        accentColor={LONG01_COLORS.brand}
      />
    </SplitStage16x9>
  );
};
