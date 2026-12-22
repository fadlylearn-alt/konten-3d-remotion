import React from 'react';
import { AbsoluteFill } from 'remotion';

export type SplitStageMode = 'full3d' | 'split';

export interface SplitStage16x9Props {
  /** Layout mode: full 3D canvas or 60% 3D left + 40% 2D info panel right */
  mode: SplitStageMode;
  /** 3D diorama content (e.g. ThreeCanvas scene) */
  stage3D: React.ReactNode;
  /** 2D infographic / diagram / SNI / checklist panel (used when mode === 'split') */
  infoPanel?: React.ReactNode;
  /** Optional header tag inside the right info panel */
  panelTag?: string;
  /** Optional header title inside the right info panel */
  panelTitle?: string;
  /** Light-modern background color for the canvas & right panel */
  backgroundColor?: string;
  /** Right info panel background color */
  panelBackgroundColor?: string;
  /** Accent stripe color */
  accentColor?: string;
  /** Subtle divider line color between 3D and 2D panes */
  dividerColor?: string;
  /** Optional overlays (ChapterTitleCard, LowerThirdBadge, ProgressChapterBar) */
  children?: React.ReactNode;
}

const FONT_SANS = "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif";
const FONT_MONO = "'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace";

export const SplitStage16x9: React.FC<SplitStage16x9Props> = ({
  mode,
  stage3D,
  infoPanel,
  panelTag,
  panelTitle,
  backgroundColor = '#F1F5F9',
  panelBackgroundColor = '#FFFFFF',
  accentColor = '#0284C7',
  dividerColor = 'rgba(15, 23, 42, 0.10)',
  children,
}) => {
  const isSplit = mode === 'split';

  return (
    <AbsoluteFill
      style={{
        backgroundColor,
        fontFamily: FONT_SANS,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'row',
          width: '100%',
          height: '100%',
        }}
      >
        {/* Left / Full 3D Diorama Area */}
        <div
          style={{
            position: 'relative',
            width: isSplit ? '60%' : '100%',
            height: '100%',
            overflow: 'hidden',
            flexShrink: 0,
          }}
        >
          {stage3D}
        </div>

        {/* Right 40% 2D Infographic / Standard SNI / Checklist Panel */}
        {isSplit ? (
          <div
            style={{
              position: 'relative',
              width: '40%',
              height: '100%',
              backgroundColor: panelBackgroundColor,
              borderLeft: `2px solid ${dividerColor}`,
              boxShadow: '-12px 0 36px rgba(15, 23, 42, 0.06)',
              display: 'flex',
              flexDirection: 'column',
              padding: '48px 52px 56px 52px',
              boxSizing: 'border-box',
              overflow: 'hidden',
            }}
          >
            {/* Thin top accent bar */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: 6,
                backgroundColor: accentColor,
              }}
            />

            {(panelTag || panelTitle) ? (
              <div style={{ marginBottom: 28 }}>
                {panelTag ? (
                  <div
                    style={{
                      display: 'inline-block',
                      fontFamily: FONT_MONO,
                      fontSize: 16,
                      fontWeight: 700,
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase',
                      color: accentColor,
                      backgroundColor: 'rgba(2, 132, 199, 0.10)',
                      padding: '6px 14px',
                      borderRadius: 6,
                      marginBottom: 14,
                    }}
                  >
                    {panelTag}
                  </div>
                ) : null}

                {panelTitle ? (
                  <h2
                    style={{
                      margin: 0,
                      fontSize: 40,
                      lineHeight: 1.15,
                      fontWeight: 800,
                      color: '#0F172A',
                      letterSpacing: '-0.02em',
                    }}
                  >
                    {panelTitle}
                  </h2>
                ) : null}
              </div>
            ) : null}

            <div
              style={{
                flex: 1,
                minHeight: 0,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
              }}
            >
              {infoPanel}
            </div>
          </div>
        ) : null}
      </div>

      {/* Overlay Layer (ChapterTitleCard, LowerThirdBadge, ProgressChapterBar) */}
      {children}
    </AbsoluteFill>
  );
};
