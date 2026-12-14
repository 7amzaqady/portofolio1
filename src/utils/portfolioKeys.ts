import type { Lang, LocalizedText, ProjectWindowId, SectionPageId, WindowId } from '../content';

export type PortfolioKeyId =
  | 'P'
  | 'O1'
  | 'R'
  | 'T'
  | 'F'
  | 'O2'
  | 'L'
  | 'I'
  | 'O3';

export interface PortfolioKeyDef {
  id: PortfolioKeyId;
  letter: 'P' | 'O' | 'R' | 'T' | 'F' | 'L' | 'I';
  color: string;
  label: LocalizedText;
  action: { type: 'window'; windowId: WindowId } | { type: 'toggle-lang' };
}

export const PORTFOLIO_KEYS: readonly PortfolioKeyDef[] = [
  {
    id: 'P',
    letter: 'P',
    color: '#FFB38A',
    label: { en: 'Profile', ar: 'من أنا' },
    action: { type: 'window', windowId: 'profile' },
  },
  {
    id: 'O1',
    letter: 'O',
    color: '#FF9EB5',
    label: { en: 'Blooms', ar: 'Blooms' },
    action: { type: 'window', windowId: 'blooms' },
  },
  {
    id: 'R',
    letter: 'R',
    color: '#FFE066',
    label: { en: 'Resume', ar: 'سيرتي' },
    action: { type: 'window', windowId: 'resume' },
  },
  {
    id: 'T',
    letter: 'T',
    color: '#9BE38C',
    label: { en: 'Talk', ar: 'تواصل' },
    action: { type: 'window', windowId: 'talk' },
  },
  {
    id: 'F',
    letter: 'F',
    color: '#B5A1FF',
    label: { en: 'For hire', ar: 'وظّفني' },
    action: { type: 'window', windowId: 'hire' },
  },
  {
    id: 'O2',
    letter: 'O',
    color: '#6FA8FF',
    label: { en: 'Qantra', ar: 'قنطرة' },
    action: { type: 'window', windowId: 'qantra' },
  },
  {
    id: 'L',
    letter: 'L',
    color: '#B5E2FA',
    label: { en: 'Language', ar: 'اللغة' },
    action: { type: 'toggle-lang' },
  },
  {
    id: 'I',
    letter: 'I',
    color: '#FF8A75',
    label: { en: 'What I do', ar: 'شو بشتغل' },
    action: { type: 'window', windowId: 'services' },
  },
  {
    id: 'O3',
    letter: 'O',
    color: '#7EE0C3',
    label: { en: 'ChromaSnap', ar: 'ChromaSnap' },
    action: { type: 'window', windowId: 'chromasnap' },
  },
] as const;

export const PROJECT_CYCLE: readonly { windowId: ProjectWindowId; keyId: PortfolioKeyId }[] = [
  { windowId: 'blooms', keyId: 'O1' },
  { windowId: 'qantra', keyId: 'O2' },
  { windowId: 'chromasnap', keyId: 'O3' },
];

export interface WindowHeaderMeta {
  letter: string;
  color: string;
  label: LocalizedText;
}

export const KEY_BY_WINDOW: Readonly<Record<WindowId, WindowHeaderMeta>> = {
  profile: PORTFOLIO_KEYS[0],
  blooms: PORTFOLIO_KEYS[1],
  resume: PORTFOLIO_KEYS[2],
  talk: PORTFOLIO_KEYS[3],
  hire: PORTFOLIO_KEYS[4],
  qantra: PORTFOLIO_KEYS[5],
  services: PORTFOLIO_KEYS[7],
  chromasnap: PORTFOLIO_KEYS[8],
  work: {
    letter: 'W',
    color: '#FFE066',
    label: { en: 'Work', ar: 'الأعمال' },
  },
};

export function resolveInitialLanguage(
  search: string,
  browserLanguages: readonly string[] = [],
): Lang {
  const params = new URLSearchParams(search);
  const q = params.get('lang')?.toLowerCase();
  if (q === 'ar' || q === 'en') return q;
  for (const locale of browserLanguages) {
    if (locale && locale.toLowerCase().startsWith('ar')) return 'ar';
  }
  return 'en';
}

export function parseInitialProject(search: string): ProjectWindowId | null {
  const params = new URLSearchParams(search);
  const project = params.get('project')?.toLowerCase();
  if (project === 'blooms' || project === 'qantra' || project === 'chromasnap') {
    return project;
  }
  return null;
}

const SECTION_PAGE_IDS: readonly SectionPageId[] = [
  'profile',
  'resume',
  'talk',
  'hire',
  'services',
  'work',
];

export function isSectionPage(windowId: WindowId | null): windowId is SectionPageId {
  return windowId !== null && (SECTION_PAGE_IDS as readonly string[]).includes(windowId);
}

export function parseInitialPage(search: string): SectionPageId | null {
  const params = new URLSearchParams(search);
  const page = params.get('page')?.toLowerCase();
  if (page && (SECTION_PAGE_IDS as readonly string[]).includes(page)) {
    return page as SectionPageId;
  }
  return null;
}

export function parseInitialRoute(search: string): WindowId | null {
  return parseInitialProject(search) ?? parseInitialPage(search);
}

export function isProjectWindow(windowId: WindowId | null): windowId is ProjectWindowId {
  return windowId === 'blooms' || windowId === 'qantra' || windowId === 'chromasnap';
}

export function getNextProjectId(projectId: ProjectWindowId): ProjectWindowId {
  const idx = PROJECT_CYCLE.findIndex((item) => item.windowId === projectId);
  if (idx === -1) return PROJECT_CYCLE[0].windowId;
  return PROJECT_CYCLE[(idx + 1) % PROJECT_CYCLE.length].windowId;
}

export function getPrevProjectId(projectId: ProjectWindowId): ProjectWindowId {
  const idx = PROJECT_CYCLE.findIndex((item) => item.windowId === projectId);
  if (idx === -1) return PROJECT_CYCLE[0].windowId;
  return PROJECT_CYCLE[(idx - 1 + PROJECT_CYCLE.length) % PROJECT_CYCLE.length].windowId;
}

export function getContrastInk(hex: string): '#141414' | '#FFFFFF' {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#141414';
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const lum = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return lum > 0.34 ? '#141414' : '#FFFFFF';
}

export function buildQueryString(
  currentSearch: string,
  state: { projectPage?: ProjectWindowId | null; sectionPage?: SectionPageId | null; lang: Lang },
): string {
  const params = new URLSearchParams(currentSearch);
  if (state.projectPage) {
    params.set('project', state.projectPage);
    params.delete('page');
  } else if (state.sectionPage) {
    params.set('page', state.sectionPage);
    params.delete('project');
  } else {
    params.delete('project');
    params.delete('page');
  }
  params.set('lang', state.lang);
  const out = params.toString();
  return out ? `?${out}` : '';
}

export function nextProjectForO(currentWindow: WindowId | null): {
  windowId: ProjectWindowId;
  keyId: PortfolioKeyId;
} {
  const idx = PROJECT_CYCLE.findIndex((item) => item.windowId === currentWindow);
  if (idx === -1) return PROJECT_CYCLE[0];
  return PROJECT_CYCLE[(idx + 1) % PROJECT_CYCLE.length];
}

export type PhysicalKeyAction =
  | { type: 'window'; windowId: WindowId; keyId: PortfolioKeyId }
  | { type: 'open-project'; projectId: ProjectWindowId; keyId?: PortfolioKeyId }
  | { type: 'toggle-lang'; keyId: 'L' }
  | { type: 'close' };

export function resolvePhysicalKey(
  code: string,
  currentWindow: WindowId | null,
): PhysicalKeyAction | null {
  switch (code) {
    case 'Escape':
      return { type: 'close' };
    case 'Enter':
    case 'NumpadEnter':
      return isProjectWindow(currentWindow)
        ? { type: 'open-project', projectId: currentWindow }
        : null;
    case 'KeyP':
      return { type: 'window', windowId: 'profile', keyId: 'P' };
    case 'KeyR':
      return { type: 'window', windowId: 'resume', keyId: 'R' };
    case 'KeyT':
      return { type: 'window', windowId: 'talk', keyId: 'T' };
    case 'KeyF':
      return { type: 'window', windowId: 'hire', keyId: 'F' };
    case 'KeyL':
      return { type: 'toggle-lang', keyId: 'L' };
    case 'KeyI':
      return { type: 'window', windowId: 'services', keyId: 'I' };
    case 'KeyO': {
      const next = nextProjectForO(currentWindow);
      return { type: 'window', windowId: next.windowId, keyId: next.keyId };
    }
    case 'Digit1':
      return currentWindow === 'blooms'
        ? { type: 'open-project', projectId: 'blooms', keyId: 'O1' }
        : { type: 'window', windowId: 'blooms', keyId: 'O1' };
    case 'Digit2':
      return currentWindow === 'qantra'
        ? { type: 'open-project', projectId: 'qantra', keyId: 'O2' }
        : { type: 'window', windowId: 'qantra', keyId: 'O2' };
    case 'Digit3':
      return currentWindow === 'chromasnap'
        ? { type: 'open-project', projectId: 'chromasnap', keyId: 'O3' }
        : { type: 'window', windowId: 'chromasnap', keyId: 'O3' };
    default:
      return null;
  }
}
