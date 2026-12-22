import { useEffect, useState, type CSSProperties } from 'react';
import { COPY, type Lang, type WindowId } from '../content';
import type { KeyThemeOverride } from '../utils/chromaSnap';
import {
  PORTFOLIO_KEYS,
  type PortfolioKeyDef,
  type PortfolioKeyId,
} from '../utils/portfolioKeys';

interface PortfolioWordProps {
  lang: Lang;
  activeWindow: WindowId | null;
  downKeys: ReadonlySet<PortfolioKeyId>;
  keyThemes: Readonly<Record<PortfolioKeyId, KeyThemeOverride>> | null;
  idleAttract: boolean;
  onActivateKey: (key: PortfolioKeyDef) => void;
}

export function PortfolioWord({
  lang,
  activeWindow,
  downKeys,
  keyThemes,
  idleAttract,
  onActivateKey,
}: PortfolioWordProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [introDone, setIntroDone] = useState<boolean>(
    () => (window as Window & { __introDone?: boolean }).__introDone !== false,
  );

  useEffect(() => {
    if (introDone) return;
    if ((window as Window & { __introDone?: boolean }).__introDone !== false) {
      setIntroDone(true);
      return;
    }
    const handleIntroDone = () => setIntroDone(true);
    window.addEventListener('intro-done', handleIntroDone, { once: true });
    const safetyTimer = window.setTimeout(handleIntroDone, 3700);
    return () => {
      window.removeEventListener('intro-done', handleIntroDone);
      window.clearTimeout(safetyTimer);
    };
  }, [introDone]);

  const showPCallout = idleAttract && !isHovered;
  const topRow = PORTFOLIO_KEYS.slice(0, 4); // P O R T
  const bottomRow = PORTFOLIO_KEYS.slice(4); // F O L I O

  const renderKey = (item: PortfolioKeyDef, idx: number) => {
    const isActive =
      item.action.type === 'window' && item.action.windowId === activeWindow;
    const isDown = downKeys.has(item.id);
    const isPCalloutKey = item.id === 'P' && showPCallout;
    const theme = keyThemes ? keyThemes[item.id] : null;
    const keyBg = theme ? theme.bg : item.color;
    const capInk = theme ? theme.ink : '#141414';
    const waveDelay = theme ? `${theme.waveDelayMs}ms` : '0ms';

    return (
      <div
        key={item.id}
        className={`key-wrap${isPCalloutKey ? ' is-inviting-wrap' : ''}`}
        style={{ '--i': idx } as CSSProperties}
      >
        {isPCalloutKey && (
          <div
            className="p-callout"
            data-testid="key-invite-bubble"
            aria-hidden="true"
          >
            <span className="p-callout-box" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
              {COPY.pressMe[lang]}
            </span>
            <svg
              className="p-callout-arrow"
              viewBox="0 0 42 48"
              width="42"
              height="48"
              fill="none"
            >
              <path
                d="M2 7 H14 L37 42"
                stroke="var(--ink)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M28 41.5 L37.5 42.5 L37.5 33"
                stroke="var(--ink)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        )}
        <div className="key-well">
          <button
            type="button"
            className={`key${isDown ? ' down' : ''}${isActive ? ' active' : ''}${theme ? ' is-themed' : ''}`}
            style={
              {
                '--c': keyBg,
                '--cap-ink': capInk,
                '--wave-delay': waveDelay,
              } as CSSProperties
            }
            data-key-id={item.id}
            aria-label={`${item.letter} — ${item.label[lang]}`}
            aria-pressed={item.action.type === 'window' ? isActive : undefined}
            onClick={() => onActivateKey(item)}
          >
            {/* Sculpted Cherry/OEM 4-wall trapezoid frustum bevels */}
            <svg
              className="key-facets"
              viewBox="0 0 100 104"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {/* Top (north) highlight bevel */}
              <polygon className="facet-top" points="0,0 100,0 87,7 13,7" />
              {/* Left tapered side wall */}
              <polygon className="facet-left" points="0,0 13,7 13,79 0,104" />
              {/* Right tapered side wall */}
              <polygon className="facet-right" points="100,0 100,104 87,79 87,7" />
              {/* Tall sculpted south front chin */}
              <polygon className="facet-front" points="0,104 13,79 87,79 100,104" />
              {/* Crisp chamfer ridge lines */}
              <line className="facet-ridge" x1="0" y1="0" x2="13" y2="7" />
              <line className="facet-ridge" x1="100" y1="0" x2="87" y2="7" />
              <line className="facet-ridge" x1="0" y1="104" x2="13" y2="79" />
              <line className="facet-ridge" x1="100" y1="104" x2="87" y2="79" />
            </svg>

            {/* Concave dished top keycap face with authentic Cherry corner legend */}
            <span className="cap">
              <span className="cap-letter">{item.letter}</span>
              {item.id === 'F' && <span className="cap-homing" aria-hidden="true" />}
              <span className="cap-touch-label" dir={lang === 'ar' ? 'rtl' : 'ltr'} aria-hidden="true">
                {item.label[lang]}
              </span>
            </span>
          </button>
        </div>
        <span
          className="key-sticker"
          style={{ '--c': keyBg } as CSSProperties}
          aria-hidden="true"
        >
          {item.label[lang]}
        </span>
      </div>
    );
  };

  return (
    <nav
      className="word-dock"
      data-testid="word-dock"
      aria-label={lang === 'ar' ? 'أزرار معرض الأعمال' : 'Portfolio keyboard navigation'}
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
    >
      <div className="kb-chassis" data-testid="keyboard-chassis">
        <div className="kb-top-bezel">
          <div className="kb-plate">
            <div className={`word${introDone ? ' is-keys-ready' : ''}`}>
              <div className="word-row word-row-top" data-testid="word-row-top">
                <div className="kb-status-bay" aria-hidden="true">
                  <div className="kb-leds">
                    <span className="kb-led kb-led-on" />
                    <span className="kb-led" />
                    <span className="kb-led" />
                  </div>
                  <span className="kb-model-code">HQ·09</span>
                </div>
                {topRow.map((item, idx) => renderKey(item, idx))}
                <div className="kb-end-spacer" aria-hidden="true">
                  <span className="kb-grip-lines" />
                </div>
              </div>
              <div className="word-row word-row-bottom" data-testid="word-row-bottom">
                {bottomRow.map((item, idx) => renderKey(item, idx + 4))}
              </div>
            </div>
          </div>
        </div>
        <div className="kb-front-lip" aria-hidden="true" />
      </div>
    </nav>
  );
}
