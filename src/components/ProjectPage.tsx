import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  COPY,
  WHATSAPP_URL,
  type Lang,
  type ProjectWindowId,
  type WindowId,
} from '../content';
import {
  KEY_BY_WINDOW,
  getContrastInk,
  getNextProjectId,
} from '../utils/portfolioKeys';
import { ChromaSnapTool } from './ChromaSnapTool';

interface ProjectPageProps {
  projectId: ProjectWindowId;
  lang: Lang;
  backLabel?: string;
  onRequestClose: () => void;
  onSelectProject: (nextId: WindowId) => void;
  onToggleLanguage: () => void;
  customPalette: readonly string[] | null;
  uploadedPreview: string | null;
  rgbaCache: Uint8ClampedArray | null;
  onPaletteExtracted: (palette: string[], previewUrl: string, rgba: Uint8ClampedArray) => void;
  onResetColors: () => void;
}

export function ProjectPage({
  projectId,
  lang,
  backLabel,
  onRequestClose,
  onSelectProject,
  onToggleLanguage,
  customPalette,
  uploadedPreview,
  rgbaCache,
  onPaletteExtracted,
  onResetColors,
}: ProjectPageProps) {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const keyMeta = KEY_BY_WINDOW[projectId];
  const nextProjectId = getNextProjectId(projectId);
  const nextKeyMeta = KEY_BY_WINDOW[nextProjectId];

  useEffect(() => {
    overlayRef.current?.scrollTo({ top: 0 });
    setCopiedHex(null);
  }, [projectId]);

  const markFailed = (src: string) => {
    setFailedImages((prev) => ({ ...prev, [src]: true }));
  };

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
    } catch {
      // Clipboard fallback
    }
    setCopiedHex(hex);
    window.setTimeout(() => setCopiedHex(null), 1500);
  };

  const renderProjectContent = () => {
    if (projectId === 'blooms') {
      const proj = COPY.projects.blooms;
      return (
        <>
          <header className="pp-header">
            <h1 className="pp-title">{proj.title[lang]}</h1>
            <p className="pp-line">{proj.line[lang]}</p>
            <div className="pp-meta">
              <span
                className="pp-meta-dot"
                style={{ backgroundColor: keyMeta.color }}
                aria-hidden="true"
              />
              <span>{proj.role[lang]}</span>
              <span aria-hidden="true">·</span>
              <span>{proj.status[lang]}</span>
            </div>
          </header>

          <figure className="pp-hero-frame">
            {!failedImages[proj.heroImage] ? (
              <img
                src={proj.heroImage}
                alt={proj.title[lang]}
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => markFailed(proj.heroImage)}
              />
            ) : (
              <div className="pp-img-fallback" style={{ backgroundColor: '#103A2C', color: '#F8F5EE' }}>
                {proj.title[lang]}
              </div>
            )}
          </figure>

          <p className="pp-paragraph">{proj.paragraph[lang]}</p>

          <div className="pp-gallery">
            {proj.gallery.map((src, idx) => (
              <figure key={src} className="pp-gallery-frame">
                {!failedImages[src] ? (
                  <img
                    src={src}
                    alt={`${proj.title[lang]} ${idx + 1}`}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => markFailed(src)}
                  />
                ) : (
                  <div className="pp-img-fallback" style={{ backgroundColor: '#F8F5EE', color: '#103A2C' }}>
                    {proj.title[lang]}
                  </div>
                )}
              </figure>
            ))}
          </div>

          <div className="pp-palette-strip" dir="ltr" aria-label="Blooms color palette">
            {proj.colors.map((hex) => (
              <button
                key={hex}
                type="button"
                className="pp-swatch"
                style={{
                  backgroundColor: hex,
                  color: getContrastInk(hex),
                }}
                onClick={() => handleCopyHex(hex)}
              >
                <span dir="ltr">{copiedHex === hex ? COPY.talk.copied[lang] : hex}</span>
              </button>
            ))}
          </div>

          <footer className="pp-footer">
            <p className="pp-note">{proj.pageNote[lang]}</p>
            <div className="pp-actions">
              <button
                type="button"
                className="brutal-btn"
                style={{ '--btn-bg': nextKeyMeta.color } as CSSProperties}
                onClick={() => onSelectProject(nextProjectId)}
              >
                {COPY.nextProject[lang]}: {nextKeyMeta.label[lang]}
              </button>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="brutal-btn"
                style={{ '--btn-bg': '#9BE38C' } as CSSProperties}
              >
                {COPY.hire.button[lang]}
              </a>
            </div>
          </footer>
        </>
      );
    }

    if (projectId === 'qantra') {
      const proj = COPY.projects.qantra;
      return (
        <>
          <header className="pp-header">
            <h1 className="pp-title">{proj.title[lang]}</h1>
            <p className="pp-line">{proj.line[lang]}</p>
            <div className="pp-meta">
              <span
                className="pp-meta-dot"
                style={{ backgroundColor: keyMeta.color }}
                aria-hidden="true"
              />
              <span>{proj.role[lang]}</span>
              <span aria-hidden="true">·</span>
              <span>{proj.status[lang]}</span>
            </div>
          </header>

          <div className="pp-qantra-hero">
            {proj.images.map((src, idx) => (
              <figure key={src} className="pp-qantra-poster">
                {!failedImages[src] ? (
                  <img
                    src={src}
                    alt={`${proj.title[lang]} ${idx + 1}`}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => markFailed(src)}
                  />
                ) : (
                  <div className="pp-img-fallback" style={{ backgroundColor: '#0E2A47', color: '#B89B5E' }}>
                    {proj.title[lang]}
                  </div>
                )}
              </figure>
            ))}
          </div>

          <p className="pp-paragraph">{proj.paragraph[lang]}</p>

          <div className="pp-gallery">
            {proj.gallery.map((src, idx) => (
              <figure key={src} className="pp-gallery-frame">
                {!failedImages[src] ? (
                  <img
                    src={src}
                    alt={`${proj.title[lang]} ${idx + 4}`}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => markFailed(src)}
                  />
                ) : (
                  <div className="pp-img-fallback" style={{ backgroundColor: '#0E2A47', color: '#F8F5EE' }}>
                    {proj.title[lang]}
                  </div>
                )}
              </figure>
            ))}
          </div>

          <div className="pp-palette-strip" dir="ltr" aria-label="Qantra color palette">
            {proj.colors.map((hex) => (
              <button
                key={hex}
                type="button"
                className="pp-swatch"
                style={{
                  backgroundColor: hex,
                  color: getContrastInk(hex),
                }}
                onClick={() => handleCopyHex(hex)}
              >
                <span dir="ltr">{copiedHex === hex ? COPY.talk.copied[lang] : hex}</span>
              </button>
            ))}
          </div>

          <footer className="pp-footer">
            <p className="pp-note">{proj.pageNote[lang]}</p>
            <div className="pp-actions">
              <button
                type="button"
                className="brutal-btn"
                style={{ '--btn-bg': nextKeyMeta.color } as CSSProperties}
                onClick={() => onSelectProject(nextProjectId)}
              >
                {COPY.nextProject[lang]}: {nextKeyMeta.label[lang]}
              </button>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="brutal-btn"
                style={{ '--btn-bg': '#9BE38C' } as CSSProperties}
              >
                {COPY.hire.button[lang]}
              </a>
            </div>
          </footer>
        </>
      );
    }

    // ChromaSnap live interactive page
    const proj = COPY.projects.chromasnap;
    return (
      <>
        <header className="pp-header">
          <h1 className="pp-title">{proj.title[lang]}</h1>
          <p className="pp-line">{proj.line[lang]}</p>
          <div className="pp-meta">
            <span
              className="pp-meta-dot"
              style={{ backgroundColor: keyMeta.color }}
              aria-hidden="true"
            />
            <span>{proj.role[lang]}</span>
            <span aria-hidden="true">·</span>
            <span>{proj.status[lang]}</span>
          </div>
        </header>

        <ChromaSnapTool
          lang={lang}
          customPalette={customPalette}
          uploadedPreview={uploadedPreview}
          rgbaCache={rgbaCache}
          onPaletteExtracted={onPaletteExtracted}
          onResetColors={onResetColors}
        />

        <p className="pp-paragraph">{proj.paragraph[lang]}</p>

        <footer className="pp-footer">
          <p className="pp-note">{proj.pageNote[lang]}</p>
          <div className="pp-actions">
            <button
              type="button"
              className="brutal-btn"
              style={{ '--btn-bg': nextKeyMeta.color } as CSSProperties}
              onClick={() => onSelectProject(nextProjectId)}
            >
              {COPY.nextProject[lang]}: {nextKeyMeta.label[lang]}
            </button>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="brutal-btn"
              style={{ '--btn-bg': '#9BE38C' } as CSSProperties}
            >
              {COPY.hire.button[lang]}
            </a>
          </div>
        </footer>
      </>
    );
  };

  return (
    <div
      ref={overlayRef}
      tabIndex={-1}
      className="project-page-overlay"
      role="region"
      aria-label={keyMeta.label[lang]}
      data-testid="project-page"
      data-project-id={projectId}
      data-reel-scroll="true"
    >
      <article className="project-page-inner">
        <div className="page-top-nav">
          <button
            type="button"
            className="brutal-btn brutal-btn-sm pp-back-btn"
            style={{ '--btn-bg': keyMeta.color } as CSSProperties}
            onClick={onRequestClose}
            data-testid="project-back-btn"
          >
            <span aria-hidden="true">↑</span>
            <span>{backLabel ?? COPY.backToKeyboard[lang]}</span>
          </button>

          <div className="page-top-utils">
            <button
              type="button"
              className="brutal-btn brutal-btn-sm"
              style={{ '--btn-bg': '#B5E2FA' } as CSSProperties}
              onClick={onToggleLanguage}
              data-testid="page-lang-btn"
            >
              {lang === 'ar' ? 'EN' : 'عربي'}
            </button>
          </div>
        </div>

        {renderProjectContent()}
      </article>
    </div>
  );
}
