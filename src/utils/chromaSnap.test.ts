import test from 'node:test';
import assert from 'node:assert/strict';
import {
  contrastRatio,
  extractPaletteFromRgba,
  isSupportedImageFile,
  mapPaletteToKeys,
  pickAccessibleInk,
  relativeLuminance,
} from './chromaSnap';

test('isSupportedImageFile validates JPG, PNG, WEBP, GIF and rejects other files', () => {
  assert.equal(isSupportedImageFile({ type: 'image/jpeg', name: 'a.jpg' }), true);
  assert.equal(isSupportedImageFile({ type: 'image/png', name: 'a.png' }), true);
  assert.equal(isSupportedImageFile({ type: 'image/webp', name: 'a.webp' }), true);
  assert.equal(isSupportedImageFile({ type: 'image/gif', name: 'a.gif' }), true);
  assert.equal(isSupportedImageFile({ type: '', name: 'photo.JPEG' }), true);
  assert.equal(isSupportedImageFile({ type: 'application/pdf', name: 'cv.pdf' }), false);
  assert.equal(isSupportedImageFile({ type: 'image/svg+xml', name: 'icon.svg' }), false);
  assert.equal(isSupportedImageFile({ type: 'text/plain', name: 'notes.txt' }), false);
});

test('extractPaletteFromRgba extracts 5 distinct colors sorted darkest to lightest', () => {
  // Build synthetic RGBA buffer containing 5 distinct color blocks
  const paletteRgb = [
    [16, 58, 44],   // dark green
    [183, 127, 127], // dusty rose
    [248, 245, 238], // cream
    [14, 42, 71],   // deep navy
    [255, 224, 102], // bright yellow
  ];
  const rgba = new Uint8ClampedArray(paletteRgb.length * 40 * 4);
  let offset = 0;
  for (const [r, g, b] of paletteRgb) {
    for (let i = 0; i < 40; i++) {
      rgba[offset++] = r;
      rgba[offset++] = g;
      rgba[offset++] = b;
      rgba[offset++] = 255;
    }
  }

  const out = extractPaletteFromRgba(rgba, 5, 1);
  assert.equal(out.length, 5);
  for (const hex of out) {
    assert.match(hex, /^#[0-9A-F]{6}$/);
  }
  for (let i = 0; i < out.length - 1; i++) {
    assert.ok(relativeLuminance(out[i]) <= relativeLuminance(out[i + 1]));
  }
});

test('mapPaletteToKeys guarantees >= 4.5:1 WCAG contrast on every keycap and 30ms column wave', () => {
  const sample = ['#0E2A47', '#3E342F', '#B77F7F', '#FFE066', '#FAF6EE'];
  const mapped = mapPaletteToKeys(sample);
  const keyIds = ['P', 'O1', 'R', 'T', 'F', 'O2', 'L', 'I', 'O3'] as const;

  for (const id of keyIds) {
    const entry = mapped[id];
    assert.ok(entry);
    const ratio = contrastRatio(entry.bg, entry.ink);
    assert.ok(ratio >= 4.5, `Expected >= 4.5 contrast for ${id} (${entry.bg} / ${entry.ink}), got ${ratio}`);
  }

  assert.equal(mapped.F.waveDelayMs, 0);
  assert.equal(mapped.P.waveDelayMs, 30);
  assert.equal(mapped.O1.waveDelayMs, 60);
  assert.equal(mapped.R.waveDelayMs, 90);
  assert.equal(mapped.T.waveDelayMs, 120);
  assert.equal(pickAccessibleInk('#141414'), '#FFFFFF');
  assert.equal(pickAccessibleInk('#FAF6EE'), '#141414');
});
