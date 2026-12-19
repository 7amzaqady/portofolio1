import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { flushSync } from 'react-dom';
import {
  SPARKLE_SPECS,
  buildScribbleGeometry,
  computePhaseDurations,
  generateBubbleSpecs,
} from '../utils/scribbleTransition';

export interface NeoBrutalTransitionConfig {
  scribbleColor: string;
  outlineColor: string;
  bubbleColors: readonly string[];
  borderWidth: number;
  shadowOffset: number;
  showMidpointStamp: boolean;
  durationMs: number;
  bubbleCount: number;
}

/**
 * Customize every visual and timing parameter of the Bubble Scribble transition here.
 */
export const NEOBRUTAL_TRANSITION_CONFIG: NeoBrutalTransitionConfig = {
  scribbleColor: '#FFDE00',
  outlineColor: '#000000',
  bubbleColors: ['#FF4D94', '#00E5FF', '#A3FF12', '#FFFDF5'],
  borderWidth: 18,
  shadowOffset: 10,
  showMidpointStamp: true,
  durationMs: 750,
  bubbleCount: 10,
};

export interface ScribbleTransitionRunOptions {
  /** Text shown on the midpoint brutalist stamp (falls back to "LOADING..."). */
  label?: string;
  /** Optional per-navigation override for the flat fill color. */
  scribbleColor?: string;
  /** Called strictly during Phase 2 once the screen is 100% covered. */
  onSwap: () => void;
}

export interface NeoBrutalScribbleTransitionHandle {
  runTransition: (options: ScribbleTransitionRunOptions) => Promise<void>;
  cancel: () => void;
}

export interface NeoBrutalScribbleTransitionProps {
  config?: Partial<NeoBrutalTransitionConfig>;
}

type TransitionPhase = 'idle' | 'in' | 'hold' | 'out';

interface ActiveSnapshot {
  width: number;
  height: number;
  label: string;
  scribbleColor: string;
  reducedMotion: boolean;
}

const SCRIBBLE_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const BUBBLE_POP_EASE = 'cubic-bezier(0.34, 1.56, 0.64, 1)';
const BUBBLE_OUT_EASE = 'cubic-bezier(0.55, 0, 1, 0.45)';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export const NeoBrutalScribbleTransition = forwardRef<
  NeoBrutalScribbleTransitionHandle,
  NeoBrutalScribbleTransitionProps
>(function NeoBrutalScribbleTransition({ config: overrides }, ref) {
  const config = useMemo<NeoBrutalTransitionConfig>(
    () => ({
      ...NEOBRUTAL_TRANSITION_CONFIG,
      ...overrides,
      bubbleColors: overrides?.bubbleColors ?? NEOBRUTAL_TRANSITION_CONFIG.bubbleColors,
    }),
    [overrides],
  );

  const [snapshot, setSnapshot] = useState<ActiveSnapshot | null>(null);
  const [phase, setPhase] = useState<TransitionPhase>('idle');

  const overlayRef = useRef<HTMLDivElement | null>(null);
  const shadowPathRef = useRef<SVGPathElement | null>(null);
  const outlinePathRef = useRef<SVGPathElement | null>(null);
  const fillPathRef = useRef<SVGPathElement | null>(null);
  const fadeLayerRef = useRef<HTMLDivElement | null>(null);
  const bubbleLayerRef = useRef<HTMLDivElement | null>(null);
  const stampRef = useRef<HTMLDivElement | null>(null);

  const activeAnimationsRef = useRef<Animation[]>([]);
  const runTokenRef = useRef(0);
  const mountedRef = useRef(true);

  const clearAnimations = useCallback(() => {
    for (const anim of activeAnimationsRef.current) {
      try {
        anim.cancel();
      } catch {
        // Ignore already-cancelled animations
      }
    }
    activeAnimationsRef.current = [];
  }, []);

  const cancel = useCallback(() => {
    runTokenRef.current += 1;
    clearAnimations();
    if (mountedRef.current) {
      setPhase('idle');
      setSnapshot(null);
    }
  }, [clearAnimations]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      runTokenRef.current += 1;
      clearAnimations();
    };
  }, [clearAnimations]);

  const geometry = useMemo(() => {
    if (!snapshot) return null;
    return buildScribbleGeometry(
      snapshot.width,
      snapshot.height,
      config.borderWidth,
      config.shadowOffset,
    );
  }, [snapshot, config.borderWidth, config.shadowOffset]);

  const bubbles = useMemo(() => {
    if (!snapshot) return [];
    return generateBubbleSpecs(
      config.bubbleCount,
      config.bubbleColors,
      snapshot.width,
      snapshot.height,
    );
  }, [snapshot, config.bubbleCount, config.bubbleColors]);

  const runTransition = useCallback(
    async ({ label, scribbleColor, onSwap }: ScribbleTransitionRunOptions): Promise<void> => {
      const token = ++runTokenRef.current;
      clearAnimations();

      const reduced = prefersReducedMotion();
      const vw = Math.max(320, window.innerWidth || 1280);
      const vh = Math.max(320, window.innerHeight || 720);
      const resolvedColor = scribbleColor || config.scribbleColor;
      const resolvedLabel = (label?.trim() || 'LOADING...').toUpperCase();

      const isStale = () => !mountedRef.current || token !== runTokenRef.current;

      // Mount overlay synchronously so SVG path refs and bubble elements are ready immediately
      flushSync(() => {
        setSnapshot({
          width: vw,
          height: vh,
          label: resolvedLabel,
          scribbleColor: resolvedColor,
          reducedMotion: reduced,
        });
        setPhase('in');
      });

      const resetOverlay = () => {
        if (mountedRef.current && token === runTokenRef.current) {
          // 1. Immediately conceal overlay so zero frames can flash if any style reverts
          const overlayEl = overlayRef.current;
          if (overlayEl) {
            overlayEl.style.visibility = 'hidden';
            overlayEl.style.opacity = '0';
            overlayEl.style.pointerEvents = 'none';
          }
          // 2. Unmount overlay synchronously BEFORE cancelling fill:'forwards' animations
          flushSync(() => {
            setPhase('idle');
            setSnapshot(null);
          });
        }
        // 3. Release animations only after the overlay nodes are detached from the DOM
        clearAnimations();
      };

      try {
        if (reduced) {
          // Clean fast hard-cut fade when prefers-reduced-motion: reduce
          const fadeEl = fadeLayerRef.current;
          if (fadeEl && typeof fadeEl.animate === 'function') {
            const fadeIn = fadeEl.animate([{ opacity: 0 }, { opacity: 1 }], {
              duration: 75,
              easing: 'linear',
              fill: 'forwards',
            });
            activeAnimationsRef.current.push(fadeIn);
            await fadeIn.finished.catch(() => undefined);
          } else {
            await waitMs(75);
          }

          if (isStale()) return;

          setPhase('hold');
          onSwap();
          window.scrollTo(0, 0);
          await waitMs(30);
          if (isStale()) return;

          setPhase('out');
          if (fadeEl && typeof fadeEl.animate === 'function') {
            fadeEl.style.opacity = '1';
            const fadeOut = fadeEl.animate([{ opacity: 1 }, { opacity: 0 }], {
              duration: 90,
              easing: 'linear',
              fill: 'forwards',
            });
            activeAnimationsRef.current.push(fadeOut);
            await fadeOut.finished.catch(() => undefined);
            fadeEl.style.opacity = '0';
          } else {
            await waitMs(90);
          }
          return;
        }

        const paths = [shadowPathRef.current, outlinePathRef.current, fillPathRef.current].filter(
          (el): el is SVGPathElement => el !== null,
        );

        // Fallback if Web Animations API or SVG DOM is unavailable
        if (paths.length !== 3 || typeof paths[0].animate !== 'function') {
          onSwap();
          window.scrollTo(0, 0);
          return;
        }

        const { inMs, holdMs, outMs } = computePhaseDurations(config.durationMs);
        const rawLength = paths[0].getTotalLength();
        const startOffset = rawLength;
        const endOffset = -rawLength;

        for (const p of paths) {
          p.style.strokeDasharray = `${rawLength}px`;
          p.style.strokeDashoffset = `${startOffset}px`;
        }

        const bubbleEls = Array.from(
          bubbleLayerRef.current?.querySelectorAll<HTMLElement>('[data-nb-bubble]') ?? [],
        );
        const sparkleEls = Array.from(
          bubbleLayerRef.current?.querySelectorAll<HTMLElement>('[data-nb-sparkle]') ?? [],
        );
        const stampEl = stampRef.current;

        // ============================================================
        // PHASE 1 — SLAM & SCRIBBLE IN (~350ms)
        // ============================================================
        const phase1Anims: Animation[] = paths.map((p) =>
          p.animate(
            [{ strokeDashoffset: `${startOffset}px` }, { strokeDashoffset: '0px' }],
            { duration: inMs, easing: SCRIBBLE_EASE, fill: 'forwards' },
          ),
        );

        bubbleEls.forEach((el) => {
          const delay = Math.min(140, Number(el.dataset.delayIn || 0) + 35);
          const popDuration = Math.max(150, inMs - delay);
          phase1Anims.push(
            el.animate(
              [
                { transform: 'translate(-50%, -50%) scale(0)' },
                { transform: 'translate(-50%, -50%) scale(1)' },
              ],
              { duration: popDuration, delay, easing: BUBBLE_POP_EASE, fill: 'forwards' },
            ),
          );
        });

        sparkleEls.forEach((el) => {
          const delay = Math.min(150, Number(el.dataset.delayIn || 0) + 45);
          const rot = Number(el.dataset.rotate || 0);
          const popDuration = Math.max(130, inMs - delay);
          phase1Anims.push(
            el.animate(
              [
                { transform: `translate(-50%, -50%) rotate(${rot - 35}deg) scale(0)` },
                { transform: `translate(-50%, -50%) rotate(${rot}deg) scale(1)` },
              ],
              { duration: popDuration, delay, easing: BUBBLE_POP_EASE, fill: 'forwards' },
            ),
          );
        });

        if (stampEl) {
          const stampDelay = Math.max(0, Math.round(inMs * 0.45));
          phase1Anims.push(
            stampEl.animate(
              [
                { transform: 'rotate(-8deg) scale(0)', opacity: 0 },
                { transform: 'rotate(-4deg) scale(1)', opacity: 1 },
              ],
              {
                duration: Math.max(120, inMs - stampDelay),
                delay: stampDelay,
                easing: BUBBLE_POP_EASE,
                fill: 'forwards',
              },
            ),
          );
        }

        activeAnimationsRef.current = phase1Anims;
        await Promise.all(phase1Anims.map((a) => a.finished.catch(() => undefined)));
        if (isStale()) return;

        // ============================================================
        // PHASE 2 — COVERED SWAP (~60ms)
        // Screen is 100% covered before switching routes & scrolling to top.
        // ============================================================
        setPhase('hold');
        onSwap();
        window.scrollTo(0, 0);
        await waitMs(holdMs);
        if (isStale()) return;

        // ============================================================
        // PHASE 3 — SNAP REVEAL (~340ms)
        // ============================================================
        setPhase('out');

        const phase3Anims: Animation[] = paths.map((p) =>
          p.animate(
            [{ strokeDashoffset: '0px' }, { strokeDashoffset: `${endOffset}px` }],
            { duration: outMs, easing: SCRIBBLE_EASE, fill: 'forwards' },
          ),
        );

        bubbleEls.forEach((el) => {
          const delay = Number(el.dataset.delayOut || 0);
          const shrinkDuration = Math.max(120, Math.round(outMs * 0.68));
          phase3Anims.push(
            el.animate(
              [
                { transform: 'translate(-50%, -50%) scale(1)' },
                { transform: 'translate(-50%, -50%) scale(0)' },
              ],
              { duration: shrinkDuration, delay, easing: BUBBLE_OUT_EASE, fill: 'forwards' },
            ),
          );
        });

        sparkleEls.forEach((el) => {
          const rot = Number(el.dataset.rotate || 0);
          phase3Anims.push(
            el.animate(
              [
                { transform: `translate(-50%, -50%) rotate(${rot}deg) scale(1)` },
                { transform: `translate(-50%, -50%) rotate(${rot + 40}deg) scale(0)` },
              ],
              {
                duration: Math.max(100, Math.round(outMs * 0.52)),
                easing: BUBBLE_OUT_EASE,
                fill: 'forwards',
              },
            ),
          );
        });

        if (stampEl) {
          phase3Anims.push(
            stampEl.animate(
              [
                { transform: 'rotate(-4deg) scale(1)', opacity: 1 },
                { transform: 'rotate(2deg) scale(0.75)', opacity: 0 },
              ],
              {
                duration: Math.max(90, Math.round(outMs * 0.35)),
                easing: BUBBLE_OUT_EASE,
                fill: 'forwards',
              },
            ),
          );
        }

        // Lock Phase 2 covered state on inline styles before releasing Phase 1 fill locks
        for (const p of paths) {
          p.style.strokeDashoffset = '0px';
        }
        bubbleEls.forEach((el) => {
          el.style.transform = 'translate(-50%, -50%) scale(1)';
        });
        sparkleEls.forEach((el) => {
          const rot = Number(el.dataset.rotate || 0);
          el.style.transform = `translate(-50%, -50%) rotate(${rot}deg) scale(1)`;
        });
        if (stampEl) {
          stampEl.style.transform = 'rotate(-4deg) scale(1)';
          stampEl.style.opacity = '1';
        }
        for (const prev of phase1Anims) {
          prev.cancel();
        }
        activeAnimationsRef.current = phase3Anims;

        await Promise.all(phase3Anims.map((a) => a.finished.catch(() => undefined)));

        // Commit final hidden inline state before resetOverlay unmounts & releases animations
        if (!isStale()) {
          for (const p of paths) {
            p.style.strokeDashoffset = `${endOffset}px`;
          }
          bubbleEls.forEach((el) => {
            el.style.transform = 'translate(-50%, -50%) scale(0)';
          });
          sparkleEls.forEach((el) => {
            const rot = Number(el.dataset.rotate || 0);
            el.style.transform = `translate(-50%, -50%) rotate(${rot + 40}deg) scale(0)`;
          });
          if (stampEl) {
            stampEl.style.transform = 'rotate(2deg) scale(0.75)';
            stampEl.style.opacity = '0';
          }
        }
      } finally {
        resetOverlay();
      }
    },
    [
      clearAnimations,
      config.borderWidth,
      config.bubbleColors,
      config.bubbleCount,
      config.durationMs,
      config.scribbleColor,
      config.shadowOffset,
    ],
  );

  useImperativeHandle(ref, () => ({ runTransition, cancel }), [runTransition, cancel]);

  if (!snapshot || phase === 'idle') {
    return null;
  }

  return (
    <div
      ref={overlayRef}
      className={`nb-transition-overlay${snapshot.reducedMotion ? ' is-reduced' : ''}`}
      data-testid="nb-transition-overlay"
      data-phase={phase}
      aria-hidden="true"
    >
      {snapshot.reducedMotion ? (
        <div
          ref={fadeLayerRef}
          className="nb-transition-fade"
          style={{ backgroundColor: snapshot.scribbleColor }}
        />
      ) : (
        geometry && (
          <>
            {/* Layer A: Triple-Layered Outlined Scribble Wipe (exact pixel viewBox, zero stretch) */}
            <svg
              className="nb-scribble-svg"
              viewBox={geometry.viewBox}
              width={geometry.width}
              height={geometry.height}
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* 1. Bottom Layer: Pure Black Hard Offset Shadow */}
              <path
                ref={shadowPathRef}
                data-testid="nb-scribble-shadow"
                d={geometry.pathD}
                stroke={config.outlineColor}
                strokeWidth={geometry.shadowWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
                transform={`translate(${config.shadowOffset}, ${config.shadowOffset})`}
              />
              {/* 2. Middle Layer: Brutalist Outline (+borderWidth wider than fill) */}
              <path
                ref={outlinePathRef}
                data-testid="nb-scribble-outline"
                d={geometry.pathD}
                stroke={config.outlineColor}
                strokeWidth={geometry.outlineWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* 3. Top Layer: Vibrant Flat Fill */}
              <path
                ref={fillPathRef}
                data-testid="nb-scribble-fill"
                d={geometry.pathD}
                stroke={snapshot.scribbleColor}
                strokeWidth={geometry.fillWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            {/* Layer B: Non-Stretched HTML Bubbles & Geometric Stickers */}
            <div ref={bubbleLayerRef} className="nb-bubble-layer">
              {bubbles.map((bubble) => {
                const bubbleStyle: CSSProperties = {
                  left: `${bubble.leftPct}%`,
                  top: `${bubble.topPct}%`,
                  width: `${bubble.sizePx}px`,
                  height: `${bubble.sizePx}px`,
                  backgroundColor: bubble.color,
                  border: `${bubble.borderPx}px solid ${config.outlineColor}`,
                  boxShadow: `${bubble.shadowPx}px ${bubble.shadowPx}px 0px ${config.outlineColor}`,
                };
                return (
                  <div
                    key={bubble.id}
                    className="nb-bubble"
                    data-nb-bubble="true"
                    data-testid="nb-transition-bubble"
                    data-delay-in={bubble.delayInMs}
                    data-delay-out={bubble.delayOutMs}
                    style={bubbleStyle}
                  />
                );
              })}

              {SPARKLE_SPECS.map((sparkle) => {
                const sparkleStyle: CSSProperties = {
                  left: `${sparkle.leftPct}%`,
                  top: `${sparkle.topPct}%`,
                  width: `${sparkle.sizePx}px`,
                  height: `${sparkle.sizePx}px`,
                  backgroundColor: config.outlineColor,
                };
                return (
                  <div
                    key={sparkle.id}
                    className="nb-sparkle"
                    data-nb-sparkle="true"
                    data-delay-in={sparkle.delayInMs}
                    data-rotate={sparkle.rotateDeg}
                    style={sparkleStyle}
                  />
                );
              })}
            </div>

            {/* Layer C: Optional Midpoint Brutalist Stamp */}
            {config.showMidpointStamp && (
              <div className="nb-stamp-stage">
                <div
                  ref={stampRef}
                  className="nb-midpoint-stamp"
                  data-testid="nb-transition-stamp"
                >
                  {snapshot.label}
                </div>
              </div>
            )}
          </>
        )
      )}
    </div>
  );
});
