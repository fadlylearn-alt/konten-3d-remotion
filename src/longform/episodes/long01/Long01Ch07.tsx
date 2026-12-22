import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ChapterTitleCard, ProgressChapterBar } from '../../components';
import {
  clamp01,
  easeBack,
  easeOut,
  FONT_MONO,
  FONT_SANS,
  LONG01_CHAPTER_TITLES,
  LONG01_COLORS,
  LONG01_TITLE_CARD_FRAMES,
  LONG01_TOTAL_CHAPTERS,
  Long01AudioTrack,
  SfxCue,
} from './shared';
import { LONG01_VO_OFFSETS } from './timeline';

const VO = LONG01_VO_OFFSETS.ch07; // 75

const SFX_CH07: SfxCue[] = [
  { name: 'whoosh', frame: 0, volume: 0.36 },
  { name: 'pop', frame: VO + 260, volume: 0.34 }, // Row 1 Fondasi
  { name: 'pop', frame: VO + 508, volume: 0.34 }, // Row 2 Struktur
  { name: 'pop', frame: VO + 814, volume: 0.34 }, // Row 3 Hebel
  { name: 'pop', frame: VO + 1115, volume: 0.34 }, // Row 4 Lantai
  { name: 'pop', frame: VO + 1357, volume: 0.34 }, // Row 5 Dak Atap
  { name: 'impact', frame: VO + 1695, volume: 0.38 }, // 3-5x LEBIH MAHAL
  { name: 'pop', frame: VO + 2085, volume: 0.35 }, // Subscribe CTA
];

interface ChecklistItem {
  num: string;
  part: string;
  standard: string;
  metric: string;
  avoid: string;
  appearAt: number;
}

const CHECKLIST_ITEMS: ChecklistItem[] = [
  {
    num: '01',
    part: 'FONDASI',
    standard: 'Lantai kerja tipis + ganjal tahu beton (decking)',
    metric: '5 cm · 4–5 cm',
    avoid: 'Jangan menempel tanah / bata merah',
    appearAt: VO + 260,
  },
  {
    num: '02',
    part: 'STRUKTUR KOLOM',
    standard: 'Sambungan selang-seling + kait begel masuk inti beton',
    metric: '40×D · 135°',
    avoid: 'Dilarang asal bobok kolom struktur',
    appearAt: VO + 508,
  },
  {
    num: '03',
    part: 'DINDING HEBEL',
    standard: 'Mortar perekat instan tipis diratakan roskam bergigi',
    metric: '3 mm',
    avoid: 'Jangan pakai adukan semen pasir tebal',
    appearAt: VO + 814,
  },
  {
    num: '04',
    part: 'LANTAI KERAMIK & GRANIT',
    standard: 'Celah nat pakai tile spacer + oles perekat penuh',
    metric: '2–3 mm',
    avoid: 'Jangan mepet 0 mm atau totol 5 titik',
    appearAt: VO + 1115,
  },
  {
    num: '05',
    part: 'DAK BETON ATAP',
    standard: 'Kemiringan ke saluran buang + pingulan & waterproofing 2 lapis',
    metric: '1–2%',
    avoid: 'Jangan cor rata 0° tanpa kemiringan',
    appearAt: VO + 1357,
  },
];

export const Long01Ch07: React.FC = () => {
  const frame = useCurrentFrame();
  const costReveal = easeBack(frame, VO + 1680, VO + 1705, 0, 1);
  const ctaReveal = easeOut(frame, VO + 1900, VO + 1925, 0, 1);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#F8FAFC',
        fontFamily: FONT_SANS,
        overflow: 'hidden',
        padding: '44px 72px 62px 72px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {/* Subtle architectural blueprint grid background */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.4,
          backgroundImage:
            'linear-gradient(to right, rgba(15, 23, 42, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.05) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          pointerEvents: 'none',
        }}
      />

      {/* Top accent bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 8,
          background: 'linear-gradient(90deg, #0284C7 0%, #059669 100%)',
        }}
      />

      {/* Header */}
      <div
        style={{
          position: 'relative',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '2px solid rgba(15, 23, 42, 0.08)',
          paddingBottom: 20,
        }}
      >
        <div>
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: '0.14em',
              color: LONG01_COLORS.brand,
              textTransform: 'uppercase',
            }}
          >
            RINGKASAN STANDAR WAJIB · DIKIT LAGI ENGINEER
          </div>
          <h1
            style={{
              margin: '6px 0 0 0',
              fontSize: 48,
              fontWeight: 900,
              color: '#0F172A',
              letterSpacing: '-0.025em',
            }}
          >
            5 Ceklis Anti-Gagal Bangun Rumah
          </h1>
        </div>

        <div
          style={{
            backgroundColor: '#E0F2FE',
            border: '2px solid #0284C733',
            borderRadius: 12,
            padding: '12px 22px',
            textAlign: 'right',
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 14,
              fontWeight: 800,
              color: '#0369A1',
              letterSpacing: '0.08em',
            }}
          >
            SIAP TANGKAP LAYAR
          </div>
          <div style={{ fontSize: 18, fontWeight: 700, color: '#0F172A', marginTop: 2 }}>
            Pegangan Cek Bareng Tukang
          </div>
        </div>
      </div>

      {/* 5 High-Resolution Screenshot-Friendly Checklist Rows */}
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          margin: '20px 0',
          flex: 1,
          justifyContent: 'center',
        }}
      >
        {CHECKLIST_ITEMS.map((item) => {
          const t = easeOut(frame, item.appearAt, item.appearAt + 16, 0, 1);
          const visible = frame >= item.appearAt;
          return (
            <div
              key={item.num}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 24,
                padding: '18px 28px',
                borderRadius: 16,
                backgroundColor: visible ? '#FFFFFF' : 'rgba(255,255,255,0.42)',
                border: visible ? '2px solid rgba(5, 150, 105, 0.25)' : '2px dashed rgba(148,163,184,0.35)',
                boxShadow: visible ? '0 8px 22px rgba(15, 23, 42, 0.06)' : 'none',
                transform: visible ? `translateX(${(1 - t) * -28}px)` : 'none',
                opacity: visible ? 0.25 + t * 0.75 : 0.32,
              }}
            >
              {/* Green Check Circle */}
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 28,
                  backgroundColor: visible ? LONG01_COLORS.success : '#CBD5E1',
                  color: '#FFFFFF',
                  fontSize: 30,
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {visible ? '✓' : item.num}
              </div>

              {/* Part & Standard Description */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 15,
                      fontWeight: 800,
                      color: LONG01_COLORS.brand,
                      letterSpacing: '0.08em',
                    }}
                  >
                    {item.num} · {item.part}
                  </span>
                  <span
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: '#B91C1C',
                      backgroundColor: '#FEE2E2',
                      padding: '2px 10px',
                      borderRadius: 6,
                    }}
                  >
                    ✕ {item.avoid}
                  </span>
                </div>
                <div
                  style={{
                    fontSize: 25,
                    fontWeight: 800,
                    color: '#0F172A',
                    marginTop: 5,
                    letterSpacing: '-0.015em',
                  }}
                >
                  {item.standard}
                </div>
              </div>

              {/* Large Standard Metric Badge */}
              <div
                style={{
                  backgroundColor: visible ? '#ECFDF5' : '#F1F5F9',
                  border: `2px solid ${visible ? '#05966944' : '#CBD5E1'}`,
                  borderRadius: 12,
                  padding: '12px 24px',
                  minWidth: 220,
                  textAlign: 'center',
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 28,
                    fontWeight: 900,
                    color: visible ? '#047857' : '#64748B',
                    letterSpacing: '-0.02em',
                  }}
                >
                  {item.metric}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Bar: Cost Multiplier Badge + Subscribe CTA */}
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 24,
          minHeight: 96,
        }}
      >
        {/* 3–5x Cost Multiplier Comparison */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            gap: 20,
            padding: '16px 26px',
            borderRadius: 14,
            backgroundColor: '#FEF2F2',
            border: '2px solid #DC262644',
            opacity: clamp01((frame - (VO + 1680)) / 10),
            transform: `scale(${0.92 + costReveal * 0.08})`,
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 36,
              fontWeight: 900,
              color: LONG01_COLORS.danger,
              backgroundColor: '#FEE2E2',
              padding: '8px 18px',
              borderRadius: 10,
              flexShrink: 0,
            }}
          >
            3–5×
          </div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#991B1B' }}>
              LEBIH MAHAL MEMPERBAIKI SETELAH JADI
            </div>
            <div style={{ fontSize: 16, fontWeight: 600, color: '#475569' }}>
              Jauh lebih hemat diawasi sejak awal daripada bongkar ulang di belakang.
            </div>
          </div>
        </div>

        {/* Comment & Subscribe Badge */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            padding: '16px 28px',
            borderRadius: 14,
            backgroundColor: '#0F172A',
            color: '#FFFFFF',
            opacity: ctaReveal,
            transform: `translateY(${(1 - ctaReveal) * 20}px)`,
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: 7,
              backgroundColor: '#EF4444',
              boxShadow: '0 0 12px #EF4444',
            }}
          />
          <div>
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: '0.1em',
                color: '#38BDF8',
              }}
            >
              KOMENTAR &amp; SUBSCRIBE
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, letterSpacing: '-0.015em' }}>
              Dikit Lagi Engineer
            </div>
          </div>
        </div>
      </div>

      <ChapterTitleCard
        chapterNumber={7}
        totalChapters={LONG01_TOTAL_CHAPTERS}
        prefix="PENUTUP"
        title="Ringkasan & Ceklis Wajib"
        subtitle="Simpan 5 standar lapangan ini sebelum mulai bangun atau renovasi rumah"
        durationInFrames={LONG01_TITLE_CARD_FRAMES}
        accentColor={LONG01_COLORS.success}
      />

      <Long01AudioTrack chapterNum={7} voStartFrame={VO} sfx={SFX_CH07} />

      <ProgressChapterBar
        chapterIndex={7}
        totalChapters={LONG01_TOTAL_CHAPTERS}
        chapterTitle={LONG01_CHAPTER_TITLES[6]}
        accentColor={LONG01_COLORS.success}
      />
    </AbsoluteFill>
  );
};
