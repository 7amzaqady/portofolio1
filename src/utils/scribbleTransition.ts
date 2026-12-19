export interface ScribblePoint {
  x: number;
  y: number;
}

export interface ScribbleGeometry {
  width: number;
  height: number;
  viewBox: string;
  pathD: string;
  points: ScribblePoint[];
  fillWidth: number;
  outlineWidth: number;
  shadowWidth: number;
  passCount: number;
  step: number;
}

export interface BubbleSpec {
  id: number;
  leftPct: number;
  topPct: number;
  sizePx: number;
  color: string;
  delayInMs: number;
  delayOutMs: number;
  borderPx: number;
  shadowPx: number;
}

export interface SparkleSpec {
  id: number;
  leftPct: number;
  topPct: number;
  sizePx: number;
  rotateDeg: number;
  delayInMs: number;
}

export interface PhaseDurations {
  inMs: number;
  holdMs: number;
  outMs: number;
}

/**
 * Splits total transition duration into the three Neo-Brutalist phases:
 * ~350ms Slam & Scribble In, ~60ms Covered Swap, ~340ms Snap Reveal (at 750ms).
 */
export function computePhaseDurations(durationMs: number): PhaseDurations {
  const safeTotal = Math.max(180, Math.round(durationMs));
  const inMs = Math.round(safeTotal * (350 / 750));
  const holdMs = Math.max(40, Math.round(safeTotal * (60 / 750)));
  const outMs = Math.max(80, safeTotal - inMs - holdMs);
  return { inMs, holdMs, outMs };
}

/**
 * Generates a diagonal zigzag SVG path spanning beyond all four viewport corners,
 * with stroke widths mathematically sized so adjacent diagonal sweeps overlap
 * with zero gaps on desktop, tablet, and mobile viewports.
 */
export function buildScribbleGeometry(
  rawWidth: number,
  rawHeight: number,
  borderWidth: number,
  shadowOffset: number,
): ScribbleGeometry {
  const width = Math.max(320, Math.round(rawWidth));
  const height = Math.max(320, Math.round(rawHeight));

  // Stroke width scales with viewport diagonal so adjacent diagonal slashes overlap
  // completely with zero gaps on every aspect ratio (desktop ultra-wide to tall mobile).
  const diag = Math.hypot(width, height);
  // Stroke width comfortably covers the spacing between consecutive diagonal slashes
  // along all four viewport edges and across the center.
  const fillWidth = Math.ceil(diag * 0.24);
  const outlineWidth = fillWidth + Math.max(0, borderWidth);
  const shadowWidth = outlineWidth;

  // Compact edge overhang keeps rounded caps outside the viewport at ±totalLength.
  const padX = Math.ceil(outlineWidth * 0.56 + Math.abs(shadowOffset) + 12);
  const padY = Math.ceil(outlineWidth * 0.56 + Math.abs(shadowOffset) + 12);

  // Evenly spaced comic-zine diagonal scribble sweeping TL -> BR along viewport edges.
  const rawPoints: ScribblePoint[] = [
    { x: -padX, y: -padY },
    { x: -padX, y: height * 0.30 },
    { x: width * 0.34, y: -padY * 0.22 },
    { x: -padX * 0.22, y: height * 0.76 },
    { x: width * 0.74, y: -padY * 0.22 },
    { x: -padX * 0.22, y: height + padY * 0.22 },
    { x: width + padX * 0.22, y: -padY * 0.22 },
    { x: width * 0.26, y: height + padY * 0.22 },
    { x: width + padX * 0.22, y: height * 0.24 },
    { x: width * 0.66, y: height + padY * 0.22 },
    { x: width + padX, y: height * 0.70 },
    { x: width + padX, y: height + padY },
  ];

  const points = rawPoints.map((p) => ({
    x: Math.round(p.x * 10) / 10,
    y: Math.round(p.y * 10) / 10,
  }));

  const pathD = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
    .join(' ');

  return {
    width,
    height,
    viewBox: `0 0 ${width} ${height}`,
    pathD,
    points,
    fillWidth,
    outlineWidth,
    shadowWidth,
    passCount: points.length,
    step: Math.round(diag / points.length),
  };
}

/**
 * Euclidean distance from point (px, py) to segment AB.
 */
export function distancePointToSegment(
  px: number,
  py: number,
  a: ScribblePoint,
  b: ScribblePoint,
): number {
  const abx = b.x - a.x;
  const aby = b.y - a.y;
  const lenSq = abx * abx + aby * aby;
  if (lenSq === 0) return Math.hypot(px - a.x, py - a.y);
  const t = Math.max(0, Math.min(1, ((px - a.x) * abx + (py - a.y) * aby) / lenSq));
  return Math.hypot(px - (a.x + t * abx), py - (a.y + t * aby));
}

/**
 * Checks whether point (px, py) is solidly covered by the fill stroke of a polyline.
 */
export function isPointCoveredByScribble(
  px: number,
  py: number,
  geometry: ScribbleGeometry,
): boolean {
  const halfWidth = geometry.fillWidth / 2;
  for (let i = 0; i < geometry.points.length - 1; i += 1) {
    if (
      distancePointToSegment(px, py, geometry.points[i], geometry.points[i + 1]) <=
      halfWidth
    ) {
      return true;
    }
  }
  return false;
}

const BUBBLE_ANCHORS: readonly { leftPct: number; topPct: number; scale: number }[] = [
  { leftPct: 10, topPct: 18, scale: 1.04 },
  { leftPct: 24, topPct: 74, scale: 1.16 },
  { leftPct: 34, topPct: 22, scale: 0.70 },
  { leftPct: 50, topPct: 84, scale: 0.88 },
  { leftPct: 68, topPct: 17, scale: 1.18 },
  { leftPct: 84, topPct: 68, scale: 1.02 },
  { leftPct: 14, topPct: 50, scale: 0.62 },
  { leftPct: 50, topPct: 14, scale: 0.72 },
  { leftPct: 80, topPct: 36, scale: 0.68 },
  { leftPct: 90, topPct: 18, scale: 0.82 },
  { leftPct: 32, topPct: 88, scale: 0.58 },
  { leftPct: 70, topPct: 82, scale: 0.64 },
];

/**
 * Deterministic hard-edged circular bubbles laid out across the wipe trajectory.
 * Rendered as regular HTML elements (never inside a stretched SVG) so circles stay 100% round.
 * Keeps the central stamp zone clear so the midpoint badge always reads crisply.
 */
export function generateBubbleSpecs(
  count: number,
  colors: readonly string[],
  viewportWidth: number,
  viewportHeight: number,
): BubbleSpec[] {
  const safeCount = Math.max(0, Math.min(24, Math.floor(count)));
  const safeColors = colors.length > 0 ? colors : ['#FF4D94', '#00E5FF', '#A3FF12', '#FFFDF5'];
  const minDim = Math.max(320, Math.min(viewportWidth, viewportHeight));
  const baseSize = Math.round(Math.max(40, Math.min(82, minDim * 0.085)));

  const specs: BubbleSpec[] = [];
  for (let i = 0; i < safeCount; i += 1) {
    const anchor = BUBBLE_ANCHORS[i % BUBBLE_ANCHORS.length];
    const lap = Math.floor(i / BUBBLE_ANCHORS.length);
    const shiftX = lap === 0 ? 0 : (lap % 2 === 1 ? 6 : -6);
    const shiftY = lap === 0 ? 0 : (lap % 2 === 1 ? 5 : -5);
    const progress = safeCount > 1 ? i / (safeCount - 1) : 0;

    specs.push({
      id: i,
      leftPct: Math.max(6, Math.min(94, anchor.leftPct + shiftX)),
      topPct: Math.max(8, Math.min(92, anchor.topPct + shiftY)),
      sizePx: Math.round(baseSize * anchor.scale),
      color: safeColors[i % safeColors.length],
      delayInMs: Math.round(progress * 110),
      delayOutMs: Math.round((1 - progress) * 70),
      borderPx: 3,
      shadowPx: 5,
    });
  }

  return specs;
}

export const SPARKLE_SPECS: readonly SparkleSpec[] = [
  { id: 0, leftPct: 22, topPct: 30, sizePx: 32, rotateDeg: 8, delayInMs: 25 },
  { id: 1, leftPct: 48, topPct: 68, sizePx: 26, rotateDeg: -12, delayInMs: 65 },
  { id: 2, leftPct: 73, topPct: 28, sizePx: 36, rotateDeg: 14, delayInMs: 90 },
  { id: 3, leftPct: 84, topPct: 76, sizePx: 24, rotateDeg: -6, delayInMs: 115 },
];
