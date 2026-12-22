import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type PointerEvent,
} from 'react';
import { flushSync } from 'react-dom';
import {
  COPY,
  WHATSAPP_URL,
  type Lang,
  type WindowId,
} from './content';
import { BackgroundEffects } from './components/BackgroundEffects';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PortfolioWord } from './components/PortfolioWord';
import { ProjectPage } from './components/ProjectPage';
import { SectionPage } from './components/SectionPage';
import {
  KEY_BY_WINDOW,
  PORTFOLIO_KEYS,
  buildQueryString,
  isProjectWindow,
  isSectionPage,
  parseInitialRoute,
  resolveInitialLanguage,
  resolvePhysicalKey,
  type PortfolioKeyDef,
  type PortfolioKeyId,
} from './utils/portfolioKeys';
import {
  isSupportedImageFile,
  loadStoredPalette,
  mapPaletteToKeys,
  sampleImageFile,
  saveStoredPalette,
} from './utils/chromaSnap';
import {
  NeoBrutalScribbleTransition,
  type NeoBrutalScribbleTransitionHandle,
} from './components/NeoBrutalScribbleTransition';
import { playKeyClick } from './utils/keySound';
import { createLatestTransitionQueue } from './utils/reelNavigation';

interface ReelNavRequest {
  target: WindowId | null;
  color: string;
  pushHistory: boolean;
}

const KEY_ID_BY_WINDOW: Partial<Record<WindowId, PortfolioKeyId>> = PORTFOLIO_KEYS.reduce(
  (acc, key) => {
    if (key.action.type === 'window') {
      acc[key.action.windowId] = key.id;
    }
    return acc;
  },
  {} as Partial<Record<WindowId, PortfolioKeyId>>,
);

function SoundIcon({ on }: { on: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" />
      {on ? (
        <>
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M19 5a9.5 9.5 0 0 1 0 14" />
        </>
      ) : (
        <>
          <line x1="22" y1="9" x2="16" y2="15" />
          <line x1="16" y1="9" x2="22" y2="15" />
        </>
      )}
    </svg>
  );
}

function PortfolioApp() {
  const initialLang = resolveInitialLanguage(
    window.location.search,
    navigator.languages ?? [navigator.language],
  );
  const initialRoute = parseInitialRoute(window.location.search);

  const [lang, setLang] = useState<Lang>(initialLang);
  const [activePage, setActivePage] = useState<WindowId | null>(initialRoute);
  const [projectOrigin, setProjectOrigin] = useState<'work' | null>(null);

  const [soundEnabled, setSoundEnabled] = useState(false);
  const [downKeys, setDownKeys] = useState<ReadonlySet<PortfolioKeyId>>(() => new Set());

  // ChromaSnap live palette state (persisted in sessionStorage)
  const [customPalette, setCustomPalette] = useState<string[] | null>(() => loadStoredPalette());
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [rgbaCache, setRgbaCache] = useState<Uint8ClampedArray | null>(null);
  const [isHomeDragging, setIsHomeDragging] = useState(false);
  const [homeDropError, setHomeDropError] = useState<string | null>(null);
  const dragDepthRef = useRef(0);

  const keyThemes = useMemo(
    () => (customPalette ? mapPaletteToKeys(customPalette) : null),
    [customPalette],
  );

  const keyThemesRef = useRef(keyThemes);
  keyThemesRef.current = keyThemes;

  const activePageRef = useRef<WindowId | null>(activePage);
  activePageRef.current = activePage;

  const langRef = useRef<Lang>(lang);
  langRef.current = lang;

  const soundEnabledRef = useRef<boolean>(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  const shellRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const scribbleRef = useRef<NeoBrutalScribbleTransitionHandle | null>(null);
  const pointerRafRef = useRef<number | null>(null);
  const mountedRef = useRef(true);
  const transitionQueueRef = useRef(createLatestTransitionQueue<ReelNavRequest>());
  const heldCodeMapRef = useRef<Map<string, PortfolioKeyId>>(new Map());

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      transitionQueueRef.current.reset();
      if (pointerRafRef.current !== null) {
        window.cancelAnimationFrame(pointerRafRef.current);
      }
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    if (activePage) {
      const pageTitle = KEY_BY_WINDOW[activePage].label[lang];
      document.title = `${pageTitle} — ${COPY.name[lang]}`;
    } else {
      document.title = `${COPY.name[lang]} — ${lang === 'ar' ? 'معرض الأعمال' : 'Portfolio'}`;
    }
  }, [lang, activePage]);

  // Keep ?lang=... synced without pushing extra history entries
  useEffect(() => {
    const current = activePageRef.current;
    const nextSearch = buildQueryString(window.location.search, {
      projectPage: isProjectWindow(current) ? current : null,
      sectionPage: isSectionPage(current) ? current : null,
      lang,
    });
    if (nextSearch !== window.location.search) {
      const nextUrl = `${window.location.pathname}${nextSearch}${window.location.hash}`;
      window.history.replaceState(window.history.state, '', nextUrl);
    }
  }, [lang]);

  const resolveAccentColor = useCallback((target: WindowId | null, override?: string): string => {
    if (override) return override;
    const refId = target ?? activePageRef.current ?? 'profile';
    const keyId = KEY_ID_BY_WINDOW[refId];
    if (keyId && keyThemesRef.current?.[keyId]) {
      return keyThemesRef.current[keyId].bg;
    }
    return KEY_BY_WINDOW[refId].color;
  }, []);

  const syncHistory = useCallback((target: WindowId | null, pushHistory: boolean) => {
    const nextSearch = buildQueryString(window.location.search, {
      projectPage: isProjectWindow(target) ? target : null,
      sectionPage: isSectionPage(target) ? target : null,
      lang: langRef.current,
    });
    if (nextSearch !== window.location.search) {
      const nextUrl = `${window.location.pathname}${nextSearch}${window.location.hash}`;
      if (pushHistory) {
        window.history.pushState({ page: target }, '', nextUrl);
      } else {
        window.history.replaceState({ page: target }, '', nextUrl);
      }
    }
  }, []);

  const runReelTransition = useCallback(
    (target: WindowId | null, options: { pushHistory: boolean; accentOverride?: string }) => {
      const color = resolveAccentColor(target, options.accentOverride);

      if (!transitionQueueRef.current.isBusy() && target === activePageRef.current) {
        return;
      }

      const request: ReelNavRequest = {
        target,
        color,
        pushHistory: options.pushHistory,
      };

      const { startNow } = transitionQueueRef.current.enqueue(request);
      if (!startNow) return;

      const executeLoop = async (firstReq: ReelNavRequest) => {
        let req: ReelNavRequest | null = firstReq;
        while (req && mountedRef.current) {
          if (req.target !== activePageRef.current) {
            const target = req.target;
            const pushHistory = req.pushHistory;
            const activeLang = langRef.current;
            const stampLabel = target
              ? KEY_BY_WINDOW[target].label[activeLang]
              : activeLang === 'ar'
                ? 'الرئيسية'
                : 'HOME';

            const performSwap = () => {
              syncHistory(target, pushHistory);
              flushSync(() => {
                setActivePage(target);
              });
              // Reset both window scroll and the active section/project scroll container
              window.scrollTo(0, 0);
              stageRef.current?.querySelector('.section-page-overlay')?.scrollTo({ top: 0 });
            };

            const scribble = scribbleRef.current;
            if (!scribble) {
              performSwap();
            } else {
              await scribble.runTransition({
                label: stampLabel,
                onSwap: performSwap,
              });
            }
          }
          req = transitionQueueRef.current.finishCurrent();
        }
      };

      void executeLoop(request);
    },
    [resolveAccentColor, syncHistory],
  );

  // Support browser Back / Forward via popstate with matching reel transitions
  useEffect(() => {
    const handlePopState = () => {
      const urlRoute = parseInitialRoute(window.location.search);
      const urlLang = resolveInitialLanguage(
        window.location.search,
        navigator.languages ?? [navigator.language],
      );
      setLang(urlLang);

      if (urlRoute !== activePageRef.current) {
        runReelTransition(urlRoute, { pushHistory: false });
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [runReelTransition]);

  const navigateToPage = useCallback(
    (targetId: WindowId, accentOverride?: string) => {
      if (isProjectWindow(targetId)) {
        if (activePageRef.current === 'work') {
          setProjectOrigin('work');
        } else if (!isProjectWindow(activePageRef.current)) {
          setProjectOrigin(null);
        }
      } else {
        setProjectOrigin(null);
      }
      playKeyClick(soundEnabledRef.current);
      runReelTransition(targetId, { pushHistory: true, accentOverride });
    },
    [runReelTransition],
  );

  const returnToKeyboard = useCallback(() => {
    if (!activePageRef.current && !transitionQueueRef.current.isBusy()) return;
    setProjectOrigin(null);
    playKeyClick(soundEnabledRef.current);
    runReelTransition(null, { pushHistory: true });
  }, [runReelTransition]);

  const handlePaletteExtracted = useCallback(
    (palette: string[], previewUrl: string, rgba: Uint8ClampedArray) => {
      setCustomPalette(palette);
      saveStoredPalette(palette);
      if (previewUrl) setUploadedPreview(previewUrl);
      if (rgba.length > 0) setRgbaCache(rgba);
      setHomeDropError(null);
    },
    [],
  );

  const handleResetColors = useCallback(() => {
    playKeyClick(soundEnabledRef.current);
    setCustomPalette(null);
    saveStoredPalette(null);
    setHomeDropError(null);
  }, []);

  const handleUploadPhotoFile = useCallback(
    async (file: File) => {
      if (!isSupportedImageFile(file)) {
        setHomeDropError(COPY.chromaTool.invalidFile[langRef.current]);
        window.setTimeout(() => setHomeDropError(null), 3500);
        return;
      }
      try {
        const { palette, dataUrl, rgba } = await sampleImageFile(file, 1);
        handlePaletteExtracted(palette, dataUrl, rgba);
        playKeyClick(soundEnabledRef.current);
      } catch {
        setHomeDropError(COPY.chromaTool.readError[langRef.current]);
        window.setTimeout(() => setHomeDropError(null), 3500);
      }
    },
    [handlePaletteExtracted],
  );

  const handleShellDragEnter = (event: DragEvent<HTMLDivElement>) => {
    if (activePage) return;
    if (!event.dataTransfer.types.includes('Files')) return;
    event.preventDefault();
    dragDepthRef.current += 1;
    setIsHomeDragging(true);
  };

  const handleShellDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (activePage) return;
    if (!event.dataTransfer.types.includes('Files')) return;
    event.preventDefault();
  };

  const handleShellDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (activePage) return;
    event.preventDefault();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setIsHomeDragging(false);
    }
  };

  const handleShellDrop = (event: DragEvent<HTMLDivElement>) => {
    if (activePage) return;
    event.preventDefault();
    dragDepthRef.current = 0;
    setIsHomeDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      void handleUploadPhotoFile(file);
    }
  };

  const handleShellPointerMove = useCallback((event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return;
    const shell = shellRef.current;
    if (!shell) return;
    const nx = Math.max(-1, Math.min(1, (event.clientX / window.innerWidth) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, (event.clientY / window.innerHeight) * 2 - 1));
    if (pointerRafRef.current !== null) return;
    pointerRafRef.current = window.requestAnimationFrame(() => {
      pointerRafRef.current = null;
      shell.style.setProperty('--mx', nx.toFixed(3));
      shell.style.setProperty('--my', ny.toFixed(3));
    });
  }, []);

  const handleShellPointerLeave = useCallback(() => {
    const shell = shellRef.current;
    if (!shell) return;
    shell.style.setProperty('--mx', '0');
    shell.style.setProperty('--my', '0');
  }, []);

  const toggleSound = useCallback(() => {
    const next = !soundEnabledRef.current;
    soundEnabledRef.current = next;
    setSoundEnabled(next);
    if (next) {
      playKeyClick(true);
    }
  }, []);

  const toggleLanguage = useCallback(() => {
    playKeyClick(soundEnabledRef.current);
    setLang((prev) => (prev === 'en' ? 'ar' : 'en'));
  }, []);

  const handleActivateKey = useCallback(
    (key: PortfolioKeyDef) => {
      if (key.action.type === 'toggle-lang') {
        toggleLanguage();
        return;
      }
      const themedBg = keyThemes?.[key.id]?.bg;
      navigateToPage(key.action.windowId, themedBg ?? key.color);
    },
    [toggleLanguage, navigateToPage, keyThemes],
  );

  // Physical keyboard support (letter keys on Hero, Esc & L on open pages)
  useEffect(() => {
    const isEditable = (target: EventTarget | null): boolean => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (isEditable(event.target)) return;
      if (event.code === 'Tab') return;

      // When a section or project page is open: Esc returns home, L toggles language
      if (activePageRef.current) {
        if (event.code === 'Escape') {
          event.preventDefault();
          returnToKeyboard();
          return;
        }
        if (event.code === 'KeyL' && !event.repeat) {
          event.preventDefault();
          toggleLanguage();
        }
        return;
      }

      // Let focused buttons/links handle their own Enter click normally
      if (
        (event.code === 'Enter' || event.code === 'NumpadEnter') &&
        event.target instanceof HTMLElement &&
        (event.target.tagName === 'BUTTON' || event.target.tagName === 'A')
      ) {
        return;
      }

      const resolved = resolvePhysicalKey(event.code, activePageRef.current);
      if (!resolved) return;

      if (resolved.type === 'close') {
        return;
      }

      if (event.repeat) return;

      event.preventDefault();

      if (resolved.keyId) {
        const keyId = resolved.keyId;
        heldCodeMapRef.current.set(event.code, keyId);
        setDownKeys((prev) => {
          if (prev.has(keyId)) return prev;
          const next = new Set(prev);
          next.add(keyId);
          return next;
        });
      }

      if (resolved.type === 'toggle-lang') {
        toggleLanguage();
      } else if (resolved.type === 'open-project') {
        navigateToPage(resolved.projectId);
      } else {
        navigateToPage(resolved.windowId);
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      const pressedKeyId = heldCodeMapRef.current.get(event.code);
      if (!pressedKeyId) return;
      heldCodeMapRef.current.delete(event.code);
      setDownKeys((prev) => {
        if (!prev.has(pressedKeyId)) return prev;
        const next = new Set(prev);
        next.delete(pressedKeyId);
        return next;
      });
    };

    const handleBlur = () => {
      if (heldCodeMapRef.current.size === 0) return;
      heldCodeMapRef.current.clear();
      setDownKeys(new Set());
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [toggleLanguage, navigateToPage, returnToKeyboard]);

  const idleAttract = activePage === null && !isHomeDragging;

  const renderStageContent = () => {
    if (activePage === null) {
      return (
        <div
          ref={shellRef}
          className="page-shell"
          onPointerMove={handleShellPointerMove}
          onPointerLeave={handleShellPointerLeave}
          onDragEnter={handleShellDragEnter}
          onDragOver={handleShellDragOver}
          onDragLeave={handleShellDragLeave}
          onDrop={handleShellDrop}
        >
          <BackgroundEffects customPalette={customPalette} />

          <header className="top-strip">
            <div className="top-brand-stack">
              <button
                type="button"
                className="name-sticker"
                onClick={() => navigateToPage('profile')}
                aria-label={COPY.name[lang]}
              >
                <span className="wa-key-roll">
                  <span className="wa-key-label">{COPY.name[lang]}</span>
                  <span className="wa-key-label" aria-hidden="true">
                    {COPY.name[lang]}
                  </span>
                </span>
              </button>

              {customPalette && (
                <button
                  type="button"
                  className="top-action-btn top-reset-btn"
                  onClick={handleResetColors}
                  data-testid="top-reset-colors-btn"
                >
                  {COPY.chromaTool.resetColors[lang]}
                </button>
              )}
            </div>

            <div className="top-actions">

              <button
                type="button"
                className="top-action-btn"
                onClick={() => navigateToPage('work')}
                data-testid="work-toggle-btn"
                aria-label={COPY.workButton[lang]}
              >
                <span className="wa-key-roll">
                  <span className="wa-key-label">{COPY.workButton[lang]}</span>
                  <span className="wa-key-label" aria-hidden="true">
                    {COPY.workButton[lang]}
                  </span>
                </span>
              </button>

              <button
                type="button"
                className={`top-action-btn top-sound-btn${soundEnabled ? ' is-on' : ''}`}
                onClick={toggleSound}
                aria-pressed={soundEnabled}
                aria-label={soundEnabled ? COPY.soundOn[lang] : COPY.soundOff[lang]}
                title={soundEnabled ? COPY.soundOn[lang] : COPY.soundOff[lang]}
                data-testid="sound-toggle-btn"
              >
                <SoundIcon on={soundEnabled} />
                <span className="sound-label">
                  {soundEnabled ? COPY.soundOn[lang] : COPY.soundOff[lang]}
                </span>
              </button>

              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="wa-key"
                aria-label={COPY.whatsappKey[lang]}
              >
                <span className="wa-key-cap">
                  <span className="wa-key-roll">
                    <span className="wa-key-label">{COPY.whatsappKey[lang]}</span>
                    <span className="wa-key-label" aria-hidden="true">
                      {COPY.whatsappKey[lang]}
                    </span>
                  </span>
                </span>
              </a>
            </div>
          </header>

          <main className="stage-middle" aria-live="polite">
            {isHomeDragging ? (
              <div className="home-drop-banner" data-testid="home-drop-banner">
                <p className="home-drop-text">{COPY.chromaTool.homeDragPrompt[lang]}</p>
              </div>
            ) : (
              <section className="poster" data-testid="poster-hero">
                <h1 className="poster-name">{COPY.posterName[lang]}</h1>
                <p className="poster-line">{COPY.line[lang]}</p>
                <div className="poster-meta">
                  <span className="status-sticker">{COPY.availabilitySticker[lang]}</span>
                </div>
                {homeDropError && (
                  <p className="chroma-error" role="alert">
                    {homeDropError}
                  </p>
                )}
              </section>
            )}
          </main>

          <PortfolioWord
            lang={lang}
            activeWindow={activePage}
            downKeys={downKeys}
            keyThemes={keyThemes}
            idleAttract={idleAttract}
            onActivateKey={handleActivateKey}
          />
        </div>
      );
    }

    if (isProjectWindow(activePage)) {
      const handleProjectBack = () => {
        if (projectOrigin === 'work') {
          navigateToPage('work');
        } else {
          returnToKeyboard();
        }
      };
      return (
        <ProjectPage
          projectId={activePage}
          lang={lang}
          backLabel={projectOrigin === 'work' ? COPY.backToWork[lang] : COPY.backToKeyboard[lang]}
          onRequestClose={handleProjectBack}
          onSelectProject={(nextId) => navigateToPage(nextId)}
          onToggleLanguage={toggleLanguage}
          customPalette={customPalette}
          uploadedPreview={uploadedPreview}
          rgbaCache={rgbaCache}
          onPaletteExtracted={handlePaletteExtracted}
          onResetColors={handleResetColors}
        />
      );
    }

    return (
      <SectionPage
        pageId={activePage}
        lang={lang}
        customPalette={customPalette}
        onRequestClose={returnToKeyboard}
        onNavigateTo={(targetId) => navigateToPage(targetId)}
        onToggleLanguage={toggleLanguage}
      />
    );
  };

  return (
    <div className="reel-viewport">
      <div
        ref={stageRef}
        className="reel-stage"
        data-testid="reel-stage"
        data-active-reel={activePage ?? 'home'}
      >
        {renderStageContent()}
      </div>
      <NeoBrutalScribbleTransition ref={scribbleRef} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PortfolioApp />
    </ErrorBoundary>
  );
}
