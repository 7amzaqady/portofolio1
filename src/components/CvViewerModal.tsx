import { useEffect, useState, type CSSProperties } from 'react';
import { Download, X } from 'lucide-react';
import { CV_URL, type Lang } from '../content';

interface CvViewerModalProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
}

export async function downloadCvPdf(): Promise<boolean> {
  try {
    const res = await fetch(CV_URL, { credentials: 'same-origin' });
    if (!res.ok) return false;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Hamza_Ibrahim_Al-Qady_CV.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    return true;
  } catch {
    return false;
  }
}

export function CvViewerModal({ open, lang, onClose }: CvViewerModalProps) {
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose, open]);

  if (!open) return null;

  const handleDownload = async () => {
    setDownloading(true);
    await downloadCvPdf();
    setDownloading(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'ar' ? 'السيرة الذاتية' : 'Curriculum Vitae'}
      data-testid="cv-viewer-modal"
      className="fixed inset-0 z-[120] flex items-center justify-center bg-[var(--cv-overlay-scrim)] p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92dvh] w-full max-w-[820px] flex-col overflow-hidden rounded-xl border-4 border-[var(--border)] bg-[var(--bg)] shadow-[8px_8px_0px_var(--shadow)]"
      >
        {/* Modal Toolbar */}
        <div
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          className="flex flex-wrap items-center justify-between gap-2 border-b-4 border-[var(--border)] bg-[#FFE066] px-4 py-3"
        >
          <span className="font-bold text-sm sm:text-base text-[#141414]">
            {lang === 'ar' ? 'السيرة الذاتية — حمزة إبراهيم القاضي' : 'CV — Hamza Ibrahim Al-Qady'}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleDownload()}
              disabled={downloading}
              className="brutal-btn brutal-btn-sm inline-flex items-center gap-1.5"
              style={{ '--btn-bg': '#FFFFFF' } as CSSProperties}
            >
              <Download size={14} strokeWidth={2.4} />
              <span>
                {downloading
                  ? lang === 'ar'
                    ? 'جاري التحميل...'
                    : 'Downloading...'
                  : lang === 'ar'
                    ? 'تحميل PDF'
                    : 'Download PDF'}
              </span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="brutal-btn brutal-btn-sm inline-flex items-center gap-1"
              style={{ '--btn-bg': '#FF9EB5' } as CSSProperties}
              aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
            >
              <X size={15} strokeWidth={2.5} />
              <span>{lang === 'ar' ? 'إغلاق' : 'Close'}</span>
            </button>
          </div>
        </div>

        {/* Crisp A4 CV Document Sheet (always LTR to match exact PDF layout) */}
        <div className="overflow-y-auto bg-[var(--cv-backdrop)] p-3 sm:p-6">
          <article
            dir="ltr"
            className="mx-auto w-full max-w-[740px] border-2 border-[var(--border)] bg-[var(--cv-sheet-bg)] px-5 py-7 text-[var(--cv-sheet-ink)] shadow-[5px_5px_0px_var(--shadow)] sm:px-10 sm:py-9"
            style={{ fontFamily: "'DM Sans', Arial, Helvetica, sans-serif" }}
          >
            {/* Header */}
            <header className="mb-5 text-center">
              <h2 className="text-2xl font-extrabold tracking-tight text-[var(--cv-heading)] sm:text-[28px]">
                HAMZA IBRAHIM AL-QADY
              </h2>
              <p className="mt-1 text-xs font-bold tracking-wide text-[var(--cv-heading)] sm:text-sm">
                VISUAL IDENTITY DESIGNER | FRONTEND DEVELOPER
              </p>
              <p className="mt-1 text-[11.5px] text-[var(--cv-contact)] sm:text-xs">
                <a href="mailto:7amzaqady@gmail.com" className="hover:underline">
                  7amzaqady@gmail.com
                </a>
                <span className="mx-2">|</span>
                <a href="https://wa.me/963993720719" target="_blank" rel="noopener noreferrer" className="hover:underline">
                  +963 993 720 719
                </a>
              </p>
            </header>

            {/* PROFILE */}
            <section className="mb-4">
              <h3 className="mb-1.5 border-b border-[var(--border)] pb-0.5 text-xs font-bold uppercase tracking-wider text-[var(--cv-heading)]">
                PROFILE
              </h3>
              <p className="text-[11.5px] leading-relaxed text-[var(--cv-body)] sm:text-xs">
                Visual Identity Designer and Frontend Developer with a technical background in Communications and Electronics Engineering. Experienced in logo and brand identity design, responsive web development, AI-assisted creative workflows, and technical education. Combines visual thinking with programming to create clear, practical, and polished digital experiences.
              </p>
            </section>

            {/* CORE SKILLS */}
            <section className="mb-4">
              <h3 className="mb-1.5 border-b border-[var(--border)] pb-0.5 text-xs font-bold uppercase tracking-wider text-[var(--cv-heading)]">
                CORE SKILLS
              </h3>
              <div className="space-y-1.5 text-[11.5px] leading-snug text-[var(--cv-body)] sm:text-xs">
                <div>
                  <p className="font-bold text-[var(--cv-heading)]">Brand &amp; Visual Identity</p>
                  <p>Logo Design, Visual Identity Systems, Adobe Illustrator, Typography, Color Systems</p>
                </div>
                <div>
                  <p className="font-bold text-[var(--cv-heading)]">Frontend Development</p>
                  <p>HTML5, CSS3, JavaScript (ES6+), React, Responsive Web Design, REST API Integration, Git/GitHub</p>
                </div>
                <div>
                  <p className="font-bold text-[var(--cv-heading)]">Creative Technology</p>
                  <p>AI-assisted Design &amp; Development, Rapid Prototyping, Problem Solving</p>
                </div>
                <div>
                  <p className="font-bold text-[var(--cv-heading)]">Professional Strengths</p>
                  <p>Team Collaboration, Adaptability, Composure Under Pressure, Clear Communication, Reliability, Fast Learning</p>
                </div>
              </div>
            </section>

            {/* EXPERIENCE */}
            <section className="mb-4">
              <h3 className="mb-1.5 border-b border-[var(--border)] pb-0.5 text-xs font-bold uppercase tracking-wider text-[var(--cv-heading)]">
                EXPERIENCE
              </h3>
              <div className="space-y-2.5 text-[11.5px] leading-snug text-[var(--cv-body)] sm:text-xs">
                <div>
                  <p className="text-[var(--cv-heading)]">
                    <span className="font-bold">TMAKIN FOUNDATION - SYRIA</span> | Trainer &amp; Co-Founder | 2025 - Present
                  </p>
                  <ul className="mt-0.5 list-disc space-y-0.5 pl-4">
                    <li>Train mosque students in computer skills and practical use of artificial intelligence.</li>
                    <li>Train students in robotics design and programming.</li>
                  </ul>
                </div>
                <div>
                  <p className="text-[var(--cv-heading)]">
                    <span className="font-bold">BADR AL-DIN AL-HUSAYNI SCHOOL - SYRIA</span> | IT &amp; Robotics Instructor | 2024 - 2025
                  </p>
                  <ul className="mt-0.5 list-disc space-y-0.5 pl-4">
                    <li>Taught information technology concepts and introductory programming.</li>
                    <li>Trained students in robotics design and programming using practical learning methods.</li>
                    <li>Designed practical activities that encourage creative thinking and problem solving.</li>
                  </ul>
                </div>
                <div>
                  <p className="text-[var(--cv-heading)]">
                    <span className="font-bold">TAKAFUL AL-SHAM ORGANIZATION - SYRIA</span> | Field Volunteer | 2025
                  </p>
                  <ul className="mt-0.5 list-disc space-y-0.5 pl-4">
                    <li>Supported field activities for communities affected by crises and worked within a multi-task team to support program goals.</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* SELECTED PROJECTS */}
            <section className="mb-4">
              <h3 className="mb-1.5 border-b border-[var(--border)] pb-0.5 text-xs font-bold uppercase tracking-wider text-[var(--cv-heading)]">
                SELECTED PROJECTS
              </h3>
              <div className="space-y-1 text-[11.5px] leading-snug text-[var(--cv-body)] sm:text-xs">
                <p className="font-bold text-[var(--cv-heading)]">
                  Visit my Portfolio:{' '}
                  <a
                    href="https://7amzaqady.github.io/portofolio1/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[var(--cv-link)] underline"
                  >
                    https://7amzaqady.github.io/portofolio1/
                  </a>
                </p>
                <ul className="list-disc space-y-0.5 pl-4">
                  <li>Qantra: visual identity and art direction for a Damascus reading space (concept project; existing logo).</li>
                  <li>Blooms: bookstore identity built from one redrawn mark (self-initiated concept).</li>
                  <li>ChromaSnap: browser tool that extracts five colors from a photo; images stay on the device.</li>
                </ul>
              </div>
            </section>

            {/* EDUCATION */}
            <section className="mb-4">
              <h3 className="mb-1.5 border-b border-[var(--border)] pb-0.5 text-xs font-bold uppercase tracking-wider text-[var(--cv-heading)]">
                EDUCATION
              </h3>
              <div className="text-[11.5px] leading-snug text-[var(--cv-body)] sm:text-xs">
                <p className="text-[var(--cv-heading)]">
                  <span className="font-bold">DAMASCUS UNIVERSITY - MECHANICAL &amp; ELECTRICAL ENGINEERING FACULTY</span> | Third-year Communications &amp; Electronics Engineering | Sep 2023 - Present
                </p>
                <ul className="mt-0.5 list-disc space-y-0.5 pl-4">
                  <li>Advanced study in communication networks, transmission systems, and signal processing.</li>
                  <li>Academic projects applying programming and data analysis concepts.</li>
                </ul>
              </div>
            </section>

            {/* CERTIFICATIONS & LANGUAGES */}
            <section className="mb-5">
              <h3 className="mb-1.5 border-b border-[var(--border)] pb-0.5 text-xs font-bold uppercase tracking-wider text-[var(--cv-heading)]">
                CERTIFICATIONS &amp; LANGUAGES
              </h3>
              <ul className="list-disc space-y-0.5 pl-4 text-[11.5px] leading-snug text-[var(--cv-body)] sm:text-xs">
                <li>International Computer Driving Licence (ICDL).</li>
                <li>Training in AI-assisted website and application creation.</li>
                <li>Training in visual identity design and creation.</li>
              </ul>
              <p className="mt-1.5 text-[11.5px] text-[var(--cv-body)] sm:text-xs">
                <span className="font-bold text-[var(--cv-heading)]">Languages:</span> Arabic - Native | English - B2 (Upper-Intermediate)
              </p>
            </section>

            <footer className="border-t border-[var(--cv-divider)] pt-3 text-center text-[10px] text-[var(--cv-footer)]">
              Hamza Ibrahim Al-Qady | Visual Identity Designer &amp; Frontend Developer
            </footer>
          </article>
        </div>
      </div>
    </div>
  );
}
