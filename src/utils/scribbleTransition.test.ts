import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildScribbleGeometry,
  computePhaseDurations,
  generateBubbleSpecs,
  isPointCoveredByScribble,
} from './scribbleTransition';

test('computePhaseDurations matches 350/60/340 split at 750ms and preserves total', () => {
  assert.deepEqual(computePhaseDurations(750), { inMs: 350, holdMs: 60, outMs: 340 });

  for (const total of [500, 750, 900, 1200]) {
    const phases = computePhaseDurations(total);
    assert.equal(phases.inMs + phases.holdMs + phases.outMs, total);
    assert.ok(phases.inMs > 0 && phases.holdMs >= 40 && phases.outMs > 0);
  }
});

test('buildScribbleGeometry maintains exact outline (+borderWidth) and shadow dimensions', () => {
  const geo = buildScribbleGeometry(1440, 900, 18, 10);
  assert.equal(geo.outlineWidth, geo.fillWidth + 18);
  assert.equal(geo.shadowWidth, geo.outlineWidth);
  assert.equal(geo.viewBox, '0 0 1440 900');
  assert.ok(geo.pathD.startsWith('M '));
  assert.ok(geo.points.length >= 6);
});

test('buildScribbleGeometry fill layer covers 100% of viewport including all 4 corners', () => {
  const viewports: Array<[number, number]> = [
    [1920, 1080],
    [1440, 900],
    [1280, 720],
    [768, 1024],
    [390, 844],
    [320, 568],
  ];

  for (const [w, h] of viewports) {
    const geo = buildScribbleGeometry(w, h, 18, 10);

    // Check all 4 corners strictly
    const corners: Array<[number, number]> = [
      [0, 0],
      [w, 0],
      [0, h],
      [w, h],
    ];
    for (const [cx, cy] of corners) {
      assert.equal(
        isPointCoveredByScribble(cx, cy, geo),
        true,
        `Corner (${cx}, ${cy}) uncovered on ${w}x${h}`,
      );
    }

    // Check dense viewport grid for zero gaps
    const cols = 30;
    const rows = 24;
    for (let r = 0; r <= rows; r += 1) {
      for (let c = 0; c <= cols; c += 1) {
        const px = (w * c) / cols;
        const py = (h * r) / rows;
        assert.equal(
          isPointCoveredByScribble(px, py, geo),
          true,
          `Grid point (${px.toFixed(1)}, ${py.toFixed(1)}) uncovered on ${w}x${h}`,
        );
      }
    }
  }
});

test('buildScribbleGeometry places start and end endpoints safely offscreen beyond linecap radius', () => {
  const geo = buildScribbleGeometry(1440, 900, 18, 10);
  const pad = geo.outlineWidth / 2;
  const first = geo.points[0];
  const last = geo.points[geo.points.length - 1];

  const isOffscreen = (p: { x: number; y: number }) =>
    p.x < -pad || p.x > geo.width + pad || p.y < -pad || p.y > geo.height + pad;

  assert.equal(isOffscreen(first), true, 'Start point must be offscreen beyond cap radius');
  assert.equal(isOffscreen(last), true, 'End point must be offscreen beyond cap radius');
});

test('generateBubbleSpecs returns requested count with round sizes and configured colors', () => {
  const colors = ['#FF4D94', '#00E5FF', '#A3FF12', '#FFFDF5'];
  const desktop = generateBubbleSpecs(10, colors, 1440, 900);
  assert.equal(desktop.length, 10);
  for (const b of desktop) {
    assert.ok(colors.includes(b.color));
    assert.ok(b.sizePx >= 24 && b.sizePx <= 120);
    assert.ok(b.leftPct >= 0 && b.leftPct <= 100);
    assert.ok(b.topPct >= 0 && b.topPct <= 100);
    const insideCenterStamp =
      b.leftPct > 36 && b.leftPct < 64 && b.topPct > 36 && b.topPct < 64;
    assert.equal(insideCenterStamp, false, `Bubble ${b.id} overlaps center stamp (${b.leftPct}, ${b.topPct})`);
  }

  const mobile = generateBubbleSpecs(6, colors, 390, 844);
  assert.equal(mobile.length, 6);
  assert.ok(mobile[0].sizePx <= desktop[0].sizePx);
});
