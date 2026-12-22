import type { CSSProperties } from 'react';

interface BackgroundEffectsProps {
  customPalette: readonly string[] | null;
}

const DEFAULT_SHAPE_COLORS = [
  '#FFE066', // Left Top: Star
  '#FF9EB5', // Left Mid: Zigzag
  '#B5A1FF', // Left Bottom: Ring
  '#7EE0C3', // Right Top: Plus
  '#6FA8FF', // Right Mid: Diamond
  '#9BE38C', // Right Bottom: Mini Key
] as const;

export function BackgroundEffects({ customPalette }: BackgroundEffectsProps) {
  const palette =
    customPalette && customPalette.length >= 5
      ? [
          customPalette[3],
          customPalette[2],
          customPalette[4],
          customPalette[1],
          customPalette[2],
          customPalette[3],
        ]
      : DEFAULT_SHAPE_COLORS;

  return (
    <div className="bg-fx-layer" aria-hidden="true" data-testid="bg-fx-layer">
      {/* LEFT SIDE SHAPES */}

      {/* 1. Top-Left: 4-point Neo-Brutalist sparkle star */}
      <div
        className="bg-shape bg-side-left bg-shape-star"
        data-side="left"
        style={
          {
            '--depth-x': '28px',
            '--depth-y': '22px',
            '--rot': '12deg',
            '--shape-c': palette[0],
          } as CSSProperties
        }
      >
        <div className="bg-shape-inner">
          <svg viewBox="0 0 68 68" width="54" height="54" fill="none">
            <path
              d="M36 9 L42 29 L62 35 L42 41 L36 61 L30 41 L10 35 L30 29 Z"
              fill="var(--fx-stroke)"
              transform="translate(4 5)"
            />
            <path
              d="M32 6 L38 26 L58 32 L38 38 L32 58 L26 38 L6 32 L26 26 Z"
              fill="var(--shape-c)"
              stroke="var(--fx-stroke)"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      {/* 2. Mid-Left: Neo-Brutalist zigzag ribbon */}
      <div
        className="bg-shape bg-side-left bg-shape-zig"
        data-side="left"
        style={
          {
            '--depth-x': '-24px',
            '--depth-y': '26px',
            '--rot': '-11deg',
            '--shape-c': palette[1],
          } as CSSProperties
        }
      >
        <div className="bg-shape-inner">
          <svg viewBox="0 0 84 44" width="70" height="36" fill="none">
            <path
              d="M8 31 L22 13 L36 31 L50 13 L64 31 L76 15"
              stroke="var(--fx-stroke)"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
              transform="translate(3 4)"
            />
            <path
              d="M8 29 L22 11 L36 29 L50 11 L64 29 L76 13"
              stroke="var(--fx-stroke)"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M8 29 L22 11 L36 29 L50 11 L64 29 L76 13"
              stroke="var(--shape-c)"
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      {/* 3. Bottom-Left: Ringed vinyl mark */}
      <div
        className="bg-shape bg-side-left bg-shape-ring"
        data-side="left"
        style={
          {
            '--depth-x': '32px',
            '--depth-y': '-24px',
            '--rot': '14deg',
            '--shape-c': palette[2],
          } as CSSProperties
        }
      >
        <div className="bg-shape-inner">
          <svg viewBox="0 0 64 64" width="48" height="48" fill="none">
            <circle cx="34" cy="35" r="22" fill="var(--fx-stroke)" />
            <circle
              cx="30"
              cy="31"
              r="22"
              fill="var(--shape-c)"
              stroke="var(--fx-stroke)"
              strokeWidth="3.5"
            />
            <circle
              cx="30"
              cy="31"
              r="8"
              fill="var(--bg)"
              stroke="var(--fx-stroke)"
              strokeWidth="3.5"
            />
          </svg>
        </div>
      </div>

      {/* RIGHT SIDE SHAPES */}

      {/* 4. Top-Right: Chunky plus sticker */}
      <div
        className="bg-shape bg-side-right bg-shape-plus"
        data-side="right"
        style={
          {
            '--depth-x': '-28px',
            '--depth-y': '22px',
            '--rot': '-12deg',
            '--shape-c': palette[3],
          } as CSSProperties
        }
      >
        <div className="bg-shape-inner">
          <svg viewBox="0 0 64 64" width="46" height="46" fill="none">
            <path
              d="M25 8 H39 V25 H56 V39 H39 V56 H25 V39 H8 V25 H25 Z"
              fill="var(--fx-stroke)"
              transform="translate(4 5)"
            />
            <path
              d="M23 6 H37 V23 H54 V37 H37 V54 H23 V37 H6 V23 H23 Z"
              fill="var(--shape-c)"
              stroke="var(--fx-stroke)"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      {/* 5. Mid-Right: Bold diamond badge */}
      <div
        className="bg-shape bg-side-right bg-shape-diamond"
        data-side="right"
        style={
          {
            '--depth-x': '24px',
            '--depth-y': '-26px',
            '--rot': '11deg',
            '--shape-c': palette[4],
          } as CSSProperties
        }
      >
        <div className="bg-shape-inner">
          <svg viewBox="0 0 64 64" width="46" height="46" fill="none">
            <rect
              x="16"
              y="16"
              width="34"
              height="34"
              rx="7"
              transform="rotate(45 33 33) translate(4 4)"
              fill="var(--fx-stroke)"
            />
            <rect
              x="14"
              y="14"
              width="34"
              height="34"
              rx="7"
              transform="rotate(45 31 31)"
              fill="var(--shape-c)"
              stroke="var(--fx-stroke)"
              strokeWidth="3.5"
            />
          </svg>
        </div>
      </div>

      {/* 6. Bottom-Right: Mini keycap silhouette */}
      <div
        className="bg-shape bg-side-right bg-shape-minikey"
        data-side="right"
        style={
          {
            '--depth-x': '-30px',
            '--depth-y': '-22px',
            '--rot': '-14deg',
            '--shape-c': palette[5],
          } as CSSProperties
        }
      >
        <div className="bg-shape-inner">
          <svg viewBox="0 0 64 68" width="46" height="50" fill="none">
            <rect x="10" y="10" width="46" height="50" rx="11" fill="var(--fx-stroke)" />
            <rect
              x="6"
              y="6"
              width="46"
              height="50"
              rx="11"
              fill="var(--fx-stroke)"
              stroke="var(--fx-stroke)"
              strokeWidth="3.5"
            />
            <rect
              x="10"
              y="8"
              width="38"
              height="36"
              rx="8"
              fill="var(--shape-c)"
              stroke="var(--fx-stroke)"
              strokeWidth="3"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
