// Synthesized mechanical keycap click ("snap + thock") using WebAudio.
// Lazily initializes and resumes AudioContext inside user interaction gestures,
// waiting for resume() before scheduling audio so the first click never drops.

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof globalThis === 'undefined') return null;
  const scope = globalThis as typeof globalThis & {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  };
  return scope.AudioContext || scope.webkitAudioContext || null;
}

function getAudioContext(): AudioContext | null {
  const Ctor = getAudioContextConstructor();
  if (!Ctor) return null;
  if (audioCtx && audioCtx.state === 'closed') {
    audioCtx = null;
    noiseBuffer = null;
  }
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const durationSec = 0.024; // 24ms crisp switch transient
  const frameCount = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, frameCount, ctx.sampleRate);
  const channel = buffer.getChannelData(0);
  const fadeStart = Math.floor(frameCount * 0.72);
  for (let i = 0; i < frameCount; i++) {
    const tailFade = i > fadeStart ? 1 - (i - fadeStart) / Math.max(1, frameCount - fadeStart) : 1;
    channel[i] = (Math.random() * 2 - 1) * tailFade;
  }
  noiseBuffer = buffer;
  return buffer;
}

function synthesizeKeyClick(ctx: AudioContext): void {
  const now = ctx.currentTime;
  const pitchJitter = 0.96 + Math.random() * 0.08;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.82, now);
  master.connect(ctx.destination);

  // Layer 1: Crisp mechanical switch leaf snap (wide bandpass filtered noise)
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(2600 * pitchJitter, now);
  filter.Q.setValueAtTime(0.85, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.68, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.022);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(master);

  noise.onended = () => {
    try {
      noise.disconnect();
      filter.disconnect();
      noiseGain.disconnect();
    } catch {
      // Ignore disconnect errors
    }
  };

  noise.start(now);
  noise.stop(now + 0.024);

  // Layer 2: Warm keycap bottom-out "thock" body (fast downward triangle sweep)
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(340 * pitchJitter, now);
  osc.frequency.exponentialRampToValueAtTime(105 * pitchJitter, now + 0.042);

  const oscGain = ctx.createGain();
  oscGain.gain.setValueAtTime(0.001, now);
  oscGain.gain.linearRampToValueAtTime(0.48, now + 0.002);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.048);

  osc.connect(oscGain);
  oscGain.connect(master);

  osc.onended = () => {
    try {
      osc.disconnect();
      oscGain.disconnect();
      master.disconnect();
    } catch {
      // Ignore disconnect errors
    }
  };

  osc.start(now);
  osc.stop(now + 0.05);
}

export function playKeyClick(enabled: boolean): void {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    if (ctx.state === 'running') {
      synthesizeKeyClick(ctx);
      return;
    }

    const resumeResult = ctx.resume();
    if (resumeResult && typeof resumeResult.then === 'function') {
      void resumeResult
        .then(() => {
          if (ctx.state === 'running') {
            synthesizeKeyClick(ctx);
          }
        })
        .catch(() => {
          // Ignore WebAudio restriction errors silently
        });
    } else if ((ctx.state as AudioContextState) === 'running') {
      synthesizeKeyClick(ctx);
    }
  } catch {
    // Ignore WebAudio restriction errors silently
  }
}

export function resetKeySoundForTests(): void {
  audioCtx = null;
  noiseBuffer = null;
}

export function resolveSwipeDirection(
  deltaX: number,
  deltaY: number,
  threshold = 48,
): 'next' | 'prev' | null {
  if (Math.abs(deltaX) < threshold) return null;
  if (Math.abs(deltaY) > Math.abs(deltaX) * 0.75) return null;
  return deltaX < 0 ? 'next' : 'prev';
}
