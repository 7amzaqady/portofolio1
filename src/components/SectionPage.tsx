import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  CONTACT_EMAIL,
  COPY,
  CV_URL,
  PHOTO_URL,
  WHATSAPP_DISPLAY,
  WHATSAPP_URL,
  type Lang,
  type SectionPageId,
  type WindowId,
} from '../content';
import { KEY_BY_WINDOW } from '../utils/portfolioKeys';
import { pickAccessibleInk } from '../utils/chromaSnap';
import { CvViewerModal, downloadCvPdf } from './CvViewerModal';

interface SectionPageProps {
  pageId: SectionPageId;
  lang: Lang;
  customPalette: readonly string[] | null;
  onRequestClose: () => void;
  onNavigateTo: (targetId: WindowId) => void;
  onToggleLanguage: () => void;
}

export function SectionPage({
  pageId,
  lang,
  customPalette,
  onRequestClose,
  onNavigateTo,
  onToggleLanguage,
}: SectionPageProps) {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [cvOpen, setCvOpen] = useState(false);

  const keyMeta = KEY_BY_WINDOW[pageId];

  useEffect(() => {
    overlayRef.current?.scrollTo({ top: 0 });
    setCopiedEmail(false);
    setCvOpen(false);
  }, [pageId]);

  const markFailed = (src: string) => {
    setFailedImages((prev) => ({ ...prev, [src]: true }));
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
    } catch {
      // Clipboard fallback
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  const renderSectionContent = () => {
    if (pageId === 'profile') {
      const hasPhoto = Boolean(PHOTO_URL.trim());
      return (
        <>
          <header className="sp-hero-card" style={{ backgroundColor: keyMeta.color }}>
            <div className="sp-hero-kicker">
              <span className="sp-key-badge" dir="ltr">
                {keyMeta.letter}
              </span>
              <span className="sp-kicker-text">{keyMeta.label[lang]}</span>
            </div>
            <h1 className="sp-title">{COPY.name[lang]}</h1>
            <p className="sp-subtitle">{COPY.profile.subtitle[lang]}</p>
          </header>

          <section className={`sp-bio-panel${hasPhoto ? ' has-photo' : ''}`}>
            <p className="sp-lead-copy">{COPY.profile.bio[lang]}</p>
            {hasPhoto && (
              <div className="sp-photo-frame">
                <img
                  src={PHOTO_URL}
                  alt={COPY.profile.photoAlt[lang]}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                />
              </div>
            )}
          </section>

          <section className="sp-grid-2">
            {COPY.profile.pillars.map((pillar, idx) => (
              <div
                key={idx}
                className="sp-card"
                style={{ '--card-tint': pillar.color } as CSSProperties}
              >
                <span className="sp-card-num" dir="ltr">
                  0{idx + 1}
                </span>
                <h2 className="sp-card-title">{pillar.title[lang]}</h2>
                <p className="sp-card-body">{pillar.body[lang]}</p>
              </div>
            ))}
          </section>

          <section
            className="sp-card"
            style={{ '--card-tint': COPY.profile.teaching.color } as CSSProperties}
          >
            <span className="sp-card-num" dir="ltr">
              03
            </span>
            <h2 className="sp-card-title">{COPY.profile.teaching.title[lang]}</h2>
            <ul className="sp-card-body list-disc space-y-1 ps-5">
              {COPY.profile.teaching.items.map((item, idx) => (
                <li key={idx}>{item[lang]}</li>
              ))}
            </ul>
          </section>

          <footer className="sp-footer-actions">
            <button
              type="button"
              className="brutal-btn"
              style={{ '--btn-bg': '#FFE066' } as CSSProperties}
              onClick={() => onNavigateTo('work')}
            >
              {COPY.workButton[lang]}
            </button>
            <button
              type="button"
              className="brutal-btn"
              style={{ '--btn-bg': '#FF8A75' } as CSSProperties}
              onClick={() => onNavigateTo('services')}
            >
              {KEY_BY_WINDOW.services.label[lang]}
            </button>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="brutal-btn"
              style={{ '--btn-bg': '#9BE38C' } as CSSProperties}
            >
              {COPY.whatsappKey[lang]}
            </a>
          </footer>
        </>
      );
    }

    if (pageId === 'resume') {
      return (
        <>
          <header className="sp-hero-card" style={{ backgroundColor: keyMeta.color }}>
            <div className="sp-hero-kicker">
              <span className="sp-key-badge" dir="ltr">
                {keyMeta.letter}
              </span>
              <span className="sp-kicker-text">{keyMeta.label[lang]}</span>
            </div>
            <h1 className="sp-title">{COPY.resume.headline[lang]}</h1>
            <p className="sp-subtitle">{COPY.resume.description[lang]}</p>
            {CV_URL ? (
              <div className="sp-hero-cta flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setCvOpen(true)}
                  className="brutal-btn"
                  style={{ '--btn-bg': '#FFFFFF' } as CSSProperties}
                  data-testid="open-cv-btn"
                >
                  {COPY.resume.button[lang]}
                </button>
                <button
                  type="button"
                  onClick={() => void downloadCvPdf()}
                  className="brutal-btn"
                  style={{ '--btn-bg': '#FFE066' } as CSSProperties}
                  data-testid="download-cv-btn"
                >
                  {lang === 'ar' ? 'تحميل PDF' : 'Download PDF'}
                </button>
              </div>
            ) : null}
          </header>

          <section className="sp-grid-3">
            {COPY.resume.tracks.map((track) => (
              <div
                key={track.num}
                className="sp-card"
                style={{ '--card-tint': track.color } as CSSProperties}
              >
                <span className="sp-card-num" dir="ltr">
                  {track.num}
                </span>
                <h2 className="sp-card-title">{track.title[lang]}</h2>
                <p className="sp-card-body">{track.body[lang]}</p>
              </div>
            ))}
          </section>

          <footer className="sp-footer-actions">
            <button
              type="button"
              className="brutal-btn"
              style={{ '--btn-bg': '#B5A1FF' } as CSSProperties}
              onClick={() => onNavigateTo('hire')}
            >
              {KEY_BY_WINDOW.hire.label[lang]}
            </button>
            <button
              type="button"
              className="brutal-btn"
              style={{ '--btn-bg': '#9BE38C' } as CSSProperties}
              onClick={() => onNavigateTo('talk')}
            >
              {KEY_BY_WINDOW.talk.label[lang]}
            </button>
          </footer>
        </>
      );
    }

    if (pageId === 'talk') {
      return (
        <>
          <header className="sp-hero-card" style={{ backgroundColor: keyMeta.color }}>
            <div className="sp-hero-kicker">
              <span className="sp-key-badge" dir="ltr">
                {keyMeta.letter}
              </span>
              <span className="sp-kicker-text">{keyMeta.label[lang]}</span>
            </div>
            <h1 className="sp-title">{COPY.talk.headline[lang]}</h1>
            <p className="sp-subtitle">{COPY.talk.subline[lang]}</p>
          </header>

          <section className="sp-grid-2">
            <div className="sp-contact-card" style={{ '--card-tint': '#FFE066' } as CSSProperties}>
              <span className="sp-contact-label">{COPY.talk.emailLabel[lang]}</span>
              <a href={`mailto:${CONTACT_EMAIL}`} className="sp-contact-value" dir="ltr">
                {CONTACT_EMAIL}
              </a>
              <div className="sp-contact-actions">
                <button
                  type="button"
                  className="brutal-btn brutal-btn-sm"
                  style={{ '--btn-bg': '#FFE066' } as CSSProperties}
                  onClick={handleCopyEmail}
                >
                  {copiedEmail ? COPY.talk.copied[lang] : COPY.talk.copy[lang]}
                </button>
              </div>
            </div>

            <div className="sp-contact-card" style={{ '--card-tint': '#9BE38C' } as CSSProperties}>
              <span className="sp-contact-label">{COPY.talk.whatsappLabel[lang]}</span>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="sp-contact-value"
                dir="ltr"
              >
                {WHATSAPP_DISPLAY}
              </a>
              <div className="sp-contact-actions">
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="brutal-btn brutal-btn-sm"
                  style={{ '--btn-bg': '#9BE38C' } as CSSProperties}
                >
                  {COPY.talk.whatsapp[lang]}
                </a>
              </div>
            </div>
          </section>
        </>
      );
    }

    if (pageId === 'hire') {
      return (
        <>
          <header className="sp-hero-card" style={{ backgroundColor: keyMeta.color }}>
            <div className="sp-hero-kicker">
              <span className="sp-key-badge" dir="ltr">
                {keyMeta.letter}
              </span>
              <span className="sp-kicker-text">{keyMeta.label[lang]}</span>
            </div>
            <h1 className="sp-title">{COPY.hire.availability[lang]}</h1>
            <p className="sp-subtitle">{COPY.hire.subline[lang]}</p>
            <div className="sp-hero-cta">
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
          </header>

          <section className="sp-grid-2">
            {COPY.hire.modes.map((mode, idx) => (
              <div
                key={idx}
                className="sp-card"
                style={{ '--card-tint': mode.color } as CSSProperties}
              >
                <span className="sp-card-num" dir="ltr">
                  0{idx + 1}
                </span>
                <h2 className="sp-card-title">{mode.title[lang]}</h2>
                <p className="sp-card-body">{mode.body[lang]}</p>
              </div>
            ))}
          </section>

          <footer className="sp-footer-actions">
            <button
              type="button"
              className="brutal-btn"
              style={{ '--btn-bg': '#FFE066' } as CSSProperties}
              onClick={() => onNavigateTo('resume')}
            >
              {KEY_BY_WINDOW.resume.label[lang]}
            </button>
            <button
              type="button"
              className="brutal-btn"
              style={{ '--btn-bg': '#FF9EB5' } as CSSProperties}
              onClick={() => onNavigateTo('work')}
            >
              {COPY.workButton[lang]}
            </button>
          </footer>
        </>
      );
    }

    if (pageId === 'services') {
      return (
        <>
          <header className="sp-hero-card" style={{ backgroundColor: keyMeta.color }}>
            <div className="sp-hero-kicker">
              <span className="sp-key-badge" dir="ltr">
                {keyMeta.letter}
              </span>
              <span className="sp-kicker-text">{keyMeta.label[lang]}</span>
            </div>
            <h1 className="sp-title">{COPY.servicesPage.headline[lang]}</h1>
            <p className="sp-subtitle">{COPY.line[lang]}</p>
          </header>

          <section className="sp-grid-3">
            {COPY.services.map((service, index) => (
              <div
                key={service.id}
                className="sp-card sp-service-card"
                style={{ backgroundColor: service.color }}
              >
                <span className="sp-card-num" dir="ltr">
                  0{index + 1}
                </span>
                <h2 className="sp-card-title">{service.title[lang]}</h2>
                <p className="sp-card-body">{service.desc[lang]}</p>
              </div>
            ))}
          </section>

          <footer className="sp-footer-actions">
            <button
              type="button"
              className="brutal-btn"
              style={{ '--btn-bg': '#FFE066' } as CSSProperties}
              onClick={() => onNavigateTo('work')}
            >
              {COPY.workButton[lang]}
            </button>
            <button
              type="button"
              className="brutal-btn"
              style={{ '--btn-bg': '#B5A1FF' } as CSSProperties}
              onClick={() => onNavigateTo('hire')}
            >
              {KEY_BY_WINDOW.hire.label[lang]}
            </button>
          </footer>
        </>
      );
    }

    // Work Showcase Full Page
    const blooms = COPY.projects.blooms;
    const qantra = COPY.projects.qantra;
    const chroma = COPY.projects.chromasnap;
    const chromaColors = customPalette ?? chroma.palette;

    return (
      <>
        <header className="sp-hero-card" style={{ backgroundColor: keyMeta.color }}>
          <div className="sp-hero-kicker">
            <span className="sp-key-badge" dir="ltr">
              {keyMeta.letter}
            </span>
            <span className="sp-kicker-text">{COPY.workButton[lang]}</span>
          </div>
          <h1 className="sp-title">{COPY.workPage.headline[lang]}</h1>
          <p className="sp-subtitle">{COPY.workPage.subline[lang]}</p>
        </header>

        <section className="sp-work-grid" data-testid="work-list">
          <button
            type="button"
            className="sp-work-card"
            onClick={() => onNavigateTo('blooms')}
            data-work-item="blooms"
          >
            <div className="sp-work-media sp-work-media-logo" style={{ backgroundColor: '#FEFEFE' }}>
              {!failedImages[blooms.workCover] ? (
                <img
                  src={blooms.workCover}
                  alt={blooms.title[lang]}
                  loading="lazy"
                  decoding="async"
                  onError={() => markFailed(blooms.workCover)}
                />
              ) : (
                <span className="sp-work-fallback" style={{ color: '#103A2C' }}>
                  {blooms.title[lang]}
                </span>
              )}
            </div>
            <div className="sp-work-info">
              <div className="sp-work-head">
                <h2 className="sp-work-title">{blooms.title[lang]}</h2>
                <span
                  className="sp-work-arrow"
                  style={{ backgroundColor: KEY_BY_WINDOW.blooms.color }}
                  aria-hidden="true"
                >
                  {lang === 'ar' ? '↖' : '↗'}
                </span>
              </div>
              <p className="sp-work-meta">
                <span>{blooms.role[lang]}</span>
                <span className="sp-work-status">{blooms.status[lang]}</span>
              </p>
              <p className="sp-work-line">{blooms.line[lang]}</p>
            </div>
          </button>

          <button
            type="button"
            className="sp-work-card"
            onClick={() => onNavigateTo('qantra')}
            data-work-item="qantra"
          >
            <div className="sp-work-media sp-work-media-logo sp-work-media-logo-tight" style={{ backgroundColor: '#01335C' }}>
              {!failedImages[qantra.workCover] ? (
                <img
                  src={qantra.workCover}
                  alt={qantra.title[lang]}
                  loading="lazy"
                  decoding="async"
                  onError={() => markFailed(qantra.workCover)}
                />
              ) : (
                <span className="sp-work-fallback" style={{ color: '#B89B5E' }}>
                  {qantra.title[lang]}
                </span>
              )}
            </div>
            <div className="sp-work-info">
              <div className="sp-work-head">
                <h2 className="sp-work-title">{qantra.title[lang]}</h2>
                <span
                  className="sp-work-arrow"
                  style={{ backgroundColor: KEY_BY_WINDOW.qantra.color }}
                  aria-hidden="true"
                >
                  {lang === 'ar' ? '↖' : '↗'}
                </span>
              </div>
              <p className="sp-work-meta">
                <span>{qantra.role[lang]}</span>
                <span className="sp-work-status">{qantra.status[lang]}</span>
              </p>
              <p className="sp-work-line">{qantra.line[lang]}</p>
            </div>
          </button>

          <button
            type="button"
            className="sp-work-card"
            onClick={() => onNavigateTo('chromasnap')}
            data-work-item="chromasnap"
          >
            <div className="sp-work-media sp-work-chroma" dir="ltr" aria-hidden="true">
              {chromaColors.map((hex) => (
                <span
                  key={hex}
                  className="sp-work-chroma-bar"
                  style={{ backgroundColor: hex, color: pickAccessibleInk(hex) }}
                >
                  {hex}
                </span>
              ))}
            </div>
            <div className="sp-work-info">
              <div className="sp-work-head">
                <h2 className="sp-work-title">{chroma.title[lang]}</h2>
                <span
                  className="sp-work-arrow"
                  style={{ backgroundColor: KEY_BY_WINDOW.chromasnap.color }}
                  aria-hidden="true"
                >
                  {lang === 'ar' ? '↖' : '↗'}
                </span>
              </div>
              <p className="sp-work-meta">
                <span>{chroma.role[lang]}</span>
                <span className="sp-work-status">{chroma.status[lang]}</span>
              </p>
              <p className="sp-work-line">{chroma.line[lang]}</p>
            </div>
          </button>
        </section>
      </>
    );
  };

  return (
    <div
      ref={overlayRef}
      tabIndex={-1}
      className="section-page-overlay"
      role="region"
      aria-label={keyMeta.label[lang]}
      data-testid="section-page"
      data-page-id={pageId}
      data-reel-scroll="true"
    >
      <article className="section-page-inner">
        <div className="page-top-nav">
          <button
            type="button"
            className="brutal-btn brutal-btn-sm pp-back-btn"
            style={{ '--btn-bg': keyMeta.color } as CSSProperties}
            onClick={onRequestClose}
            data-testid="section-back-btn"
          >
            <span aria-hidden="true">↑</span>
            <span>{COPY.backToKeyboard[lang]}</span>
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

        {renderSectionContent()}
      </article>

      <CvViewerModal open={cvOpen} lang={lang} onClose={() => setCvOpen(false)} />
    </div>
  );
}
