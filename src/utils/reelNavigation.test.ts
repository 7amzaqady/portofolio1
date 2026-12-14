import test from 'node:test';
import assert from 'node:assert/strict';
import { createLatestTransitionQueue } from './reelNavigation';

test('createLatestTransitionQueue remembers only the latest request while busy', () => {
  const q = createLatestTransitionQueue<string>();
  assert.equal(q.isBusy(), false);
  assert.deepEqual(q.enqueue('profile'), { startNow: true });
  assert.equal(q.isBusy(), true);

  // Mid-transition rapid presses: only the latest ('talk') should be remembered
  assert.deepEqual(q.enqueue('blooms'), { startNow: false });
  assert.deepEqual(q.enqueue('resume'), { startNow: false });
  assert.deepEqual(q.enqueue('talk'), { startNow: false });

  assert.equal(q.finishCurrent(), 'talk');
  assert.equal(q.isBusy(), true);
  assert.equal(q.finishCurrent(), null);
  assert.equal(q.isBusy(), false);
});
