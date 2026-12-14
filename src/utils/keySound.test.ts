import test from 'node:test';
import assert from 'node:assert/strict';
import { playKeyClick, resetKeySoundForTests } from './keySound';

interface FakeAudioEvents {
  constructions: number;
  resumes: number;
  bufferStarts: number;
  oscStarts: number;
}

function createFakeAudioContextClass(
  initialState: AudioContextState,
  events: FakeAudioEvents,
  options?: { resolveResume?: boolean },
) {
  return class FakeAudioContext {
    state: AudioContextState = initialState;
    sampleRate = 44100;
    currentTime = 0.25;
    destination = {};

    constructor() {
      events.constructions += 1;
    }

    resume(): Promise<void> {
      events.resumes += 1;
      if (options?.resolveResume === false) {
        return Promise.reject(new Error('Autoplay blocked'));
      }
      return Promise.resolve().then(() => {
        this.state = 'running';
      });
    }

    createBuffer(_channels: number, length: number, sampleRate: number) {
      const data = new Float32Array(length);
      return {
        sampleRate,
        getChannelData: () => data,
      };
    }

    createBufferSource() {
      return {
        buffer: null,
        onended: null as null | (() => void),
        connect() {},
        disconnect() {},
        start() {
          events.bufferStarts += 1;
        },
        stop() {},
      };
    }

    createBiquadFilter() {
      return {
        type: 'lowpass',
        frequency: { setValueAtTime() {} },
        Q: { setValueAtTime() {} },
        connect() {},
        disconnect() {},
      };
    }

    createOscillator() {
      return {
        type: 'sine',
        frequency: {
          setValueAtTime() {},
          exponentialRampToValueAtTime() {},
        },
        onended: null as null | (() => void),
        connect() {},
        disconnect() {},
        start() {
          events.oscStarts += 1;
        },
        stop() {},
      };
    }

    createGain() {
      return {
        gain: {
          setValueAtTime() {},
          linearRampToValueAtTime() {},
          exponentialRampToValueAtTime() {},
        },
        connect() {},
        disconnect() {},
      };
    }
  };
}

function withMockAudioContext(
  ctor: unknown,
  fn: () => Promise<void> | void,
): Promise<void> {
  const scope = globalThis as unknown as Record<string, unknown>;
  const prevAudio = scope.AudioContext;
  const prevWebkit = scope.webkitAudioContext;
  resetKeySoundForTests();
  scope.AudioContext = ctor;
  scope.webkitAudioContext = undefined;

  return Promise.resolve()
    .then(() => fn())
    .finally(() => {
      resetKeySoundForTests();
      scope.AudioContext = prevAudio;
      scope.webkitAudioContext = prevWebkit;
    });
}

test('playKeyClick(false) does not allocate or start AudioContext', async () => {
  const events: FakeAudioEvents = { constructions: 0, resumes: 0, bufferStarts: 0, oscStarts: 0 };
  await withMockAudioContext(createFakeAudioContextClass('running', events), () => {
    playKeyClick(false);
    assert.equal(events.constructions, 0);
    assert.equal(events.bufferStarts, 0);
    assert.equal(events.oscStarts, 0);
  });
});

test('playKeyClick(true) starts layered snap + thock immediately when AudioContext is running', async () => {
  const events: FakeAudioEvents = { constructions: 0, resumes: 0, bufferStarts: 0, oscStarts: 0 };
  await withMockAudioContext(createFakeAudioContextClass('running', events), () => {
    playKeyClick(true);
    assert.equal(events.constructions, 1);
    assert.equal(events.resumes, 0);
    assert.equal(events.bufferStarts, 1);
    assert.equal(events.oscStarts, 1);
  });
});

test('playKeyClick(true) awaits resume() before starting nodes when AudioContext starts suspended', async () => {
  const events: FakeAudioEvents = { constructions: 0, resumes: 0, bufferStarts: 0, oscStarts: 0 };
  await withMockAudioContext(createFakeAudioContextClass('suspended', events), async () => {
    playKeyClick(true);
    assert.equal(events.constructions, 1);
    assert.equal(events.resumes, 1);
    // Must NOT schedule sound while still suspended
    assert.equal(events.bufferStarts, 0);
    assert.equal(events.oscStarts, 0);

    // After resume resolves, both layers start on the running context
    await new Promise((r) => setTimeout(r, 0));
    assert.equal(events.bufferStarts, 1);
    assert.equal(events.oscStarts, 1);

    // Subsequent click plays immediately without calling resume() again
    playKeyClick(true);
    assert.equal(events.resumes, 1);
    assert.equal(events.bufferStarts, 2);
    assert.equal(events.oscStarts, 2);
  });
});

test('playKeyClick(true) recreates AudioContext if the previous one was closed', async () => {
  const events: FakeAudioEvents = { constructions: 0, resumes: 0, bufferStarts: 0, oscStarts: 0 };
  let lastInstance: { state: AudioContextState } | null = null;
  const Base = createFakeAudioContextClass('running', events);
  class TrackedAudioContext extends Base {
    constructor() {
      super();
      lastInstance = this;
    }
  }

  await withMockAudioContext(TrackedAudioContext, () => {
    playKeyClick(true);
    assert.equal(events.constructions, 1);
    assert.equal(events.bufferStarts, 1);

    // Simulate browser closing the audio context
    lastInstance!.state = 'closed';

    playKeyClick(true);
    assert.equal(events.constructions, 2);
    assert.equal(events.bufferStarts, 2);
    assert.equal(events.oscStarts, 2);
  });
});

test('playKeyClick(true) fails silently when AudioContext is unavailable or resume rejects', async () => {
  await withMockAudioContext(undefined, () => {
    assert.doesNotThrow(() => playKeyClick(true));
  });

  const events: FakeAudioEvents = { constructions: 0, resumes: 0, bufferStarts: 0, oscStarts: 0 };
  await withMockAudioContext(
    createFakeAudioContextClass('suspended', events, { resolveResume: false }),
    async () => {
      assert.doesNotThrow(() => playKeyClick(true));
      await new Promise((r) => setTimeout(r, 0));
      assert.equal(events.resumes, 1);
      assert.equal(events.bufferStarts, 0);
      assert.equal(events.oscStarts, 0);
    },
  );
});
