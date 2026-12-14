import test from 'node:test';
import assert from 'node:assert/strict';
import {
  KEY_BY_WINDOW,
  PORTFOLIO_KEYS,
  buildQueryString,
  getContrastInk,
  getNextProjectId,
  getPrevProjectId,
  isProjectWindow,
  isSectionPage,
  nextProjectForO,
  parseInitialPage,
  parseInitialProject,
  parseInitialRoute,
  resolveInitialLanguage,
  resolvePhysicalKey,
} from './portfolioKeys';
import { playKeyClick, resolveSwipeDirection } from './keySound';

test('nine keys spell PORTFOLIO with exact specified colors', () => {
  assert.equal(PORTFOLIO_KEYS.length, 9);
  assert.equal(PORTFOLIO_KEYS.map((k) => k.letter).join(''), 'PORTFOLIO');
  assert.deepEqual(
    PORTFOLIO_KEYS.map((k) => k.color),
    [
      '#FFB38A',
      '#FF9EB5',
      '#FFE066',
      '#9BE38C',
      '#B5A1FF',
      '#6FA8FF',
      '#B5E2FA',
      '#FF8A75',
      '#7EE0C3',
    ],
  );
});

test('KeyO cycles through Blooms, Qantra, and ChromaSnap', () => {
  assert.deepEqual(nextProjectForO(null), { windowId: 'blooms', keyId: 'O1' });
  assert.deepEqual(nextProjectForO('profile'), { windowId: 'blooms', keyId: 'O1' });
  assert.deepEqual(nextProjectForO('blooms'), { windowId: 'qantra', keyId: 'O2' });
  assert.deepEqual(nextProjectForO('qantra'), { windowId: 'chromasnap', keyId: 'O3' });
  assert.deepEqual(nextProjectForO('chromasnap'), { windowId: 'blooms', keyId: 'O1' });
});

test('physical keyboard event.code maps P R T F L I O 1 2 3 Enter Escape cleanly', () => {
  assert.deepEqual(resolvePhysicalKey('KeyP', null), { type: 'window', windowId: 'profile', keyId: 'P' });
  assert.deepEqual(resolvePhysicalKey('KeyR', null), { type: 'window', windowId: 'resume', keyId: 'R' });
  assert.deepEqual(resolvePhysicalKey('KeyT', null), { type: 'window', windowId: 'talk', keyId: 'T' });
  assert.deepEqual(resolvePhysicalKey('KeyF', null), { type: 'window', windowId: 'hire', keyId: 'F' });
  assert.deepEqual(resolvePhysicalKey('KeyL', null), { type: 'toggle-lang', keyId: 'L' });
  assert.deepEqual(resolvePhysicalKey('KeyI', null), { type: 'window', windowId: 'services', keyId: 'I' });
  assert.deepEqual(resolvePhysicalKey('KeyO', 'blooms'), { type: 'window', windowId: 'qantra', keyId: 'O2' });
  assert.deepEqual(resolvePhysicalKey('Digit1', null), { type: 'window', windowId: 'blooms', keyId: 'O1' });
  assert.deepEqual(resolvePhysicalKey('Digit1', 'blooms'), { type: 'open-project', projectId: 'blooms', keyId: 'O1' });
  assert.deepEqual(resolvePhysicalKey('Digit2', null), { type: 'window', windowId: 'qantra', keyId: 'O2' });
  assert.deepEqual(resolvePhysicalKey('Digit2', 'qantra'), { type: 'open-project', projectId: 'qantra', keyId: 'O2' });
  assert.deepEqual(resolvePhysicalKey('Digit3', null), { type: 'window', windowId: 'chromasnap', keyId: 'O3' });
  assert.deepEqual(resolvePhysicalKey('Digit3', 'chromasnap'), { type: 'open-project', projectId: 'chromasnap', keyId: 'O3' });
  assert.deepEqual(resolvePhysicalKey('Enter', 'qantra'), { type: 'open-project', projectId: 'qantra' });
  assert.equal(resolvePhysicalKey('Enter', 'profile'), null);
  assert.equal(resolvePhysicalKey('Enter', null), null);
  assert.deepEqual(resolvePhysicalKey('Escape', 'profile'), { type: 'close' });
  assert.equal(resolvePhysicalKey('KeyZ', null), null);
});

test('project page helpers, contrast ink, work metadata, and swipe direction', () => {
  assert.equal(isProjectWindow('blooms'), true);
  assert.equal(isProjectWindow('profile'), false);
  assert.equal(isProjectWindow('work'), false);
  assert.equal(KEY_BY_WINDOW.work.label.en, 'Work');
  assert.equal(KEY_BY_WINDOW.work.label.ar, 'الأعمال');
  assert.equal(getNextProjectId('blooms'), 'qantra');
  assert.equal(getNextProjectId('qantra'), 'chromasnap');
  assert.equal(getNextProjectId('chromasnap'), 'blooms');
  assert.equal(getPrevProjectId('blooms'), 'chromasnap');
  assert.equal(getPrevProjectId('qantra'), 'blooms');
  assert.equal(getPrevProjectId('chromasnap'), 'qantra');
  assert.equal(getContrastInk('#103A2C'), '#FFFFFF');
  assert.equal(getContrastInk('#F8F5EE'), '#141414');
  assert.equal(getContrastInk('#0E2A47'), '#FFFFFF');
  assert.equal(getContrastInk('#D7C9B2'), '#141414');
  assert.equal(resolveInitialLanguage('?lang=ar', ['en-US']), 'ar');
  assert.equal(resolveInitialLanguage('', ['ar-SY']), 'ar');
  assert.equal(resolveInitialLanguage('', ['en-GB']), 'en');
  assert.equal(parseInitialProject('?project=qantra'), 'qantra');
  assert.equal(parseInitialProject('?project=invalid'), null);
  assert.equal(buildQueryString('', { projectPage: 'blooms', lang: 'en' }), '?project=blooms&lang=en');
  assert.equal(buildQueryString('?project=blooms', { projectPage: null, lang: 'ar' }), '?lang=ar');
  assert.equal(resolveSwipeDirection(-80, 10), 'next');
  assert.equal(resolveSwipeDirection(80, -12), 'prev');
  assert.equal(resolveSwipeDirection(20, 0), null);
  assert.equal(resolveSwipeDirection(-70, 90), null);
  assert.doesNotThrow(() => playKeyClick(false));
});
