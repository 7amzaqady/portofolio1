export type Lang = 'en' | 'ar';
export type ProjectWindowId = 'blooms' | 'qantra' | 'chromasnap';
export type SectionPageId = 'profile' | 'resume' | 'talk' | 'hire' | 'services' | 'work';
export type WindowId = SectionPageId | ProjectWindowId;

export const ASSET = 'projects/';
export const CV_URL = 'cv.pdf';
export const CONTACT_EMAIL = '7amzaqady@gmail.com';
export const WHATSAPP_DISPLAY = '+963 993 720 719';
export const WHATSAPP_URL = 'https://wa.me/963993720719';
export const PHOTO_URL = '';

export interface LocalizedText {
  en: string;
  ar: string;
}

export const COPY = {
  name: {
    en: 'Hamza Qady',
    ar: 'حمزة القاضي',
  },
  posterName: {
    en: 'HAMZA QADY',
    ar: 'حمزة القاضي',
  },
  line: {
    en: 'I design brand identities, then build them for the web.',
    ar: 'أصمّم الهويات البصرية، وأبنيها على الويب.',
  },
  availabilitySticker: {
    en: 'Open to jobs and freelance',
    ar: 'متاح للوظائف والعمل الحر',
  },
  hint: {
    en: 'Press a letter',
    ar: 'اضغط على حرف',
  },
  pressMe: {
    en: 'Press me',
    ar: 'اضغط عليّ',
  },
  whatsappKey: {
    en: 'WhatsApp',
    ar: 'واتساب',
  },
  workButton: {
    en: 'Work',
    ar: 'الأعمال',
  },
  soundOn: {
    en: 'Sound on',
    ar: 'الصوت يعمل',
  },
  soundOff: {
    en: 'Sound off',
    ar: 'الصوت مغلق',
  },
  themeToDark: {
    en: 'Dark',
    ar: 'داكن',
  },
  themeToLight: {
    en: 'Light',
    ar: 'فاتح',
  },
  themeToDarkAria: {
    en: 'Switch to dark mode',
    ar: 'التبديل إلى الوضع الداكن',
  },
  themeToLightAria: {
    en: 'Switch to light mode',
    ar: 'التبديل إلى الوضع الفاتح',
  },
  openCursor: {
    en: 'Open',
    ar: 'افتح',
  },
  close: {
    en: 'Close',
    ar: 'إغلاق',
  },
  openProject: {
    en: 'Open project',
    ar: 'افتح المشروع',
  },
  back: {
    en: 'Back',
    ar: 'رجوع',
  },
  backToKeyboard: {
    en: 'Back to keyboard',
    ar: 'رجوع للكيبورد',
  },
  backToWork: {
    en: 'Back to work',
    ar: 'رجوع للأعمال',
  },
  keyboardLabel: {
    en: 'Keyboard',
    ar: 'الكيبورد',
  },
  nextProject: {
    en: 'Next project',
    ar: 'المشروع التالي',
  },
  chromaTool: {
    dropTitle: {
      en: 'Drop a photo here',
      ar: 'أفلت صورة هنا',
    },
    dropHint: {
      en: 'JPG, PNG, WEBP, or GIF — stays on your device',
      ar: 'JPG أو PNG أو WEBP أو GIF — الصورة لا تغادر جهازك',
    },
    chooseButton: {
      en: 'Choose from device',
      ar: 'اختر صورة من جهازك',
    },
    changeButton: {
      en: 'Change photo',
      ar: 'تغيير الصورة',
    },
    shuffle: {
      en: 'Shuffle',
      ar: 'تبديل الألوان',
    },
    downloadPng: {
      en: 'Download PNG',
      ar: 'تحميل PNG',
    },
    resetColors: {
      en: 'Reset colors',
      ar: 'استعادة الألوان',
    },
    homeDragPrompt: {
      en: "Drop it, I'll wear your colors.",
      ar: 'أفلتها، وسألبس ألوانها.',
    },
    invalidFile: {
      en: 'Please choose a JPG, PNG, WEBP, or GIF image.',
      ar: 'يرجى اختيار صورة بصيغة JPG أو PNG أو WEBP أو GIF.',
    },
    readError: {
      en: 'Could not read this image. Please try another photo.',
      ar: 'تعذّر قراءة هذه الصورة. جرّب صورة أخرى.',
    },
  },
  profile: {
    bio: {
      en: "I'm Hamza Qady, a visual designer who codes. I make identities and websites that help independent businesses look credible.",
      ar: 'أنا حمزة القاضي، مصمم بصري يكتب الكود. أصمّم هويات ومواقع تساعد المشاريع المستقلة على الظهور بثقة.',
    },
    photoAlt: {
      en: 'Portrait of Hamza Qady',
      ar: 'صورة حمزة القاضي',
    },
    subtitle: {
      en: 'Visual Identity Designer & Front-End Builder',
      ar: 'مصمّم هويات بصرية ومطوّر واجهات ويب',
    },
    pillars: [
      {
        title: { en: 'Design with structure', ar: 'تصميم مبني على نظام' },
        body: {
          en: 'Every mark, color system, and poster starts from one clear idea that stays recognizable across print and screens.',
          ar: 'كل شعار ونظام ألوان وملصق يبدأ من فكرة واحدة واضحة تحافظ على حضورها في الطباعة وعلى الشاشات.',
        },
        color: '#FFE066',
      },
      {
        title: { en: 'Built directly in code', ar: 'تنفيذ مباشر بالكود' },
        body: {
          en: 'Because I write the front-end myself, typography, motion, and spacing survive the jump from design file to live browser.',
          ar: 'لأنني أكتب كود الواجهة بنفسي، تبقى الخطوط والحركة والتفاصيل كما صُمّمت تماماً عند الإطلاق على المتصفح.',
        },
        color: '#9BE38C',
      },
    ],
    teaching: {
      title: {
        en: 'Teaching experience',
        ar: 'خبرة التدريب',
      },
      items: [
        {
          en: 'Trainer & Co-Founder, Tmakin Foundation (2025 – present): computer skills, practical AI and robotics.',
          ar: 'مدرّب وشريك مؤسس في مؤسسة تمكين (2025 – حتى الآن): مهارات الحاسوب، واستخدام الذكاء الاصطناعي، والروبوتيك.',
        },
        {
          en: 'IT & Robotics Instructor, Badr Al-Din Al-Husayni School (2024 – 2025).',
          ar: 'مدرّس معلوماتية وروبوتيك في مدرسة بدر الدين الحسيني (2024 – 2025).',
        },
      ],
      color: '#B5E2FA',
    },
  },
  resume: {
    headline: {
      en: 'Experience & skills in one file.',
      ar: 'الخبرة والمهارات في ملف واحد.',
    },
    description: {
      en: 'Download or read the latest PDF resume.',
      ar: 'اقرأ أو حمّل أحدث نسخة PDF من السيرة الذاتية.',
    },
    button: {
      en: 'Open CV (PDF)',
      ar: 'فتح السيرة الذاتية (PDF)',
    },
    tracks: [
      {
        num: '01',
        title: { en: 'Brand & Visual Systems', ar: 'الهويات والأنظمة البصرية' },
        body: {
          en: 'Logo marks, typography hierarchy, packaging layouts, color systems, and art direction for cultural and independent brands.',
          ar: 'تصميم الشعارات، أنظمة الخطوط والألوان، التغليف، والإدارة الفنية للمشاريع المستقلة والثقافية.',
        },
        color: '#FFB38A',
      },
      {
        num: '02',
        title: { en: 'Interactive Front-End', ar: 'تطوير الواجهات التفاعلية' },
        body: {
          en: 'Responsive React, TypeScript, and modern CSS interfaces with crisp motion, Arabic/English RTL support, and fast load times.',
          ar: 'بناء واجهات سريعة ومتجاوبة بـ React و TypeScript و CSS حديث، مع دعم كامل للعربية والإنكليزية.',
        },
        color: '#7EE0C3',
      },
      {
        num: '03',
        title: { en: 'Creative Web Tools', ar: 'أدوات الويب الإبداعية' },
        body: {
          en: 'Building small, focused browser utilities like ChromaSnap that bridge visual design workflows and engineering.',
          ar: 'ابتكار أدوات ويب عملية وسريعة مثل ChromaSnap تجمع بين حس المصمم وقوة البرمجة.',
        },
        color: '#B5A1FF',
      },
    ],
  },
  talk: {
    headline: {
      en: "Let's build something clear and memorable.",
      ar: 'خلّينا نشتغل سوا على مشروع واضح ومميّز.',
    },
    subline: {
      en: 'Reach out directly on WhatsApp for a quick reply, or send project details by email.',
      ar: 'تواصل معي مباشرة على واتساب لرد سريع، أو أرسل تفاصيل مشروعك عبر البريد الإلكتروني.',
    },
    emailLabel: {
      en: 'Direct Email',
      ar: 'البريد الإلكتروني',
    },
    whatsappLabel: {
      en: 'Instant Chat',
      ar: 'محادثة سريعة',
    },
    copy: {
      en: 'Copy',
      ar: 'نسخ',
    },
    copied: {
      en: 'Copied',
      ar: 'تم النسخ',
    },
    whatsapp: {
      en: 'WhatsApp',
      ar: 'واتساب',
    },
  },
  hire: {
    availability: {
      en: 'Open to full-time and freelance work',
      ar: 'متاح للوظائف والعمل الحر',
    },
    subline: {
      en: 'Available to join product and design teams, or partner directly with founders on brand identity and websites.',
      ar: 'جاهز للانضمام إلى فرق التصميم والمنتج، أو العمل المباشر مع أصحاب المشاريع على الهوية البصرية والموقع.',
    },
    button: {
      en: 'Hire me',
      ar: 'وظّفني',
    },
    modes: [
      {
        title: { en: 'Full-Time Roles', ar: 'دوام كامل' },
        body: {
          en: 'Brand designer, UI/visual designer, or design-minded front-end developer working closely with product teams.',
          ar: 'مصمم هويات وواجهات أو مطوّر واجهات أمامية بحس تصميمي ضمن فريق منتج أو وكالة إبداعية.',
        },
        color: '#FFE066',
      },
      {
        title: { en: 'Freelance Projects', ar: 'مشاريع حرة' },
        body: {
          en: 'Complete visual identity systems, art direction, and custom portfolio or launch websites built from scratch.',
          ar: 'بناء هوية بصرية متكاملة، إدارة فنية، أو تصميم وتطوير موقع تعريفي مخصص من الصفر.',
        },
        color: '#9BE38C',
      },
    ],
  },
  workPage: {
    headline: {
      en: 'Selected Work',
      ar: 'مختارات من الأعمال',
    },
    subline: {
      en: 'Brand identities, art direction, and interactive web tools — click any project to dive inside.',
      ar: 'هويات بصرية، إدارة فنية، وأدوات ويب تفاعلية — اضغط على أي مشروع للدخول إلى تفاصيله الكاملة.',
    },
  },
  servicesPage: {
    headline: {
      en: 'Brand systems, art direction, and code.',
      ar: 'هويات بصرية، إدارة فنية، وواجهات ويب.',
    },
  },
  services: [
    {
      id: 'identity',
      color: '#FFB38A',
      title: { en: 'Visual identity', ar: 'الهوية البصرية' },
      desc: {
        en: 'Logos, typography, color palettes, packaging, and brand guidelines designed as one cohesive system.',
        ar: 'شعارات، خطوط، أنظمة ألوان، تغليف، وأدلة استخدام متناسقة تعكس شخصية المشروع.',
      },
    },
    {
      id: 'direction',
      color: '#FFE066',
      title: { en: 'Art direction', ar: 'الإدارة الفنية' },
      desc: {
        en: 'Posters, campaign visuals, editorial grids, and visual storytelling that give a brand unmistakable presence.',
        ar: 'ملصقات، حملات بصرية، وتكوينات فنية تمنح المشروع حضوراً واضحاً لا يُنسى.',
      },
    },
    {
      id: 'frontend',
      color: '#9BE38C',
      title: { en: 'Front-end development', ar: 'تطوير الواجهات' },
      desc: {
        en: 'Fast, responsive, bilingual websites built in clean React, TypeScript, and CSS without bloated templates.',
        ar: 'مواقع سريعة ومتجاوبة بالعربية والإنكليزية مبنية بكود نظيف بدون قوالب جاهزة ثقيلة.',
      },
    },
  ] as const,
  projects: {
    blooms: {
      id: 'blooms' as const,
      title: { en: 'Blooms', ar: 'Blooms' },
      role: { en: 'Visual identity', ar: 'الهوية البصرية' },
      status: { en: 'Self-initiated concept', ar: 'مشروع شخصي تصوري' },
      image: `${ASSET}blooms/cover.webp`,
      workCover: 'assets/aistudio/Codex_Image_Sep_12__2026__09_43_19_PM_9ff0b265.png',
      heroImage: `${ASSET}blooms/packaging-cream.webp`,
      gallery: [
        `${ASSET}blooms/logo-main.webp`,
        `${ASSET}blooms/packaging-green.webp`,
        `${ASSET}blooms/bookmarks.webp`,
        `${ASSET}blooms/bookmarks-rose.webp`,
      ] as const,
      colors: ['#103A2C', '#B77F7F', '#F8F5EE', '#3E342F'] as const,
      line: {
        en: 'A bookstore identity grown from one mark.',
        ar: 'هوية لمكتبة تنمو من رمز واحد.',
      },
      paragraph: {
        en: 'The existing logo combined books and flowers. I kept that character and drew a more focused mark with a consistent system.',
        ar: 'جمع الشعار الحالي بين الكتب والأزهار. حافظت على هذه الروح، ورسمت رمزًا أكثر تركيزًا ونظامًا متناسقًا.',
      },
      note: {
        en: 'Self-initiated concept, not commissioned.',
        ar: 'مشروع شخصي تصوري، ليس بتكليف.',
      },
      pageNote: {
        en: 'Mockup scenes are AI-generated.',
        ar: 'مشاهد العرض مولّدة بالذكاء الاصطناعي.',
      },
    },
    qantra: {
      id: 'qantra' as const,
      title: { en: 'Qantra', ar: 'قنطرة' },
      role: { en: 'Visual identity & art direction', ar: 'الهوية البصرية والإدارة الفنية' },
      status: { en: 'Concept project', ar: 'مشروع تصوري' },
      workCover: 'assets/aistudio/4cade598-d94b-4ce0-b892-68ad5d41a442_7ce8f095.png',
      images: [
        `${ASSET}qantra/poster-reading.webp`,
        `${ASSET}qantra/poster-cultural.webp`,
        `${ASSET}qantra/poster-launch.webp`,
      ] as const,
      gallery: [
        `${ASSET}qantra/arch-system.webp`,
        `${ASSET}qantra/bookmarks.webp`,
        `${ASSET}qantra/tote-system.webp`,
        `${ASSET}qantra/gift-packaging.webp`,
      ] as const,
      colors: ['#0E2A47', '#F8F5EE', '#D7C9B2', '#B89B5E', '#A5523A'] as const,
      line: {
        en: 'An identity for a Damascus reading space, built on one arch.',
        ar: 'هوية لمساحة قراءة في دمشق، مبنية على قوس واحد.',
      },
      paragraph: {
        en: 'A concept bookshop, reading space and youth cultural club in Damascus. One wide rounded arch works as frame, passage and rhythm.',
        ar: 'مشروع تصوري لمكتبة ومساحة قراءة ونادٍ ثقافي للشباب في دمشق. قوس واحد واسع ومستدير يعمل إطارًا ومعبرًا وإيقاعًا.',
      },
      note: {
        en: 'Concept project; the logo existed already.',
        ar: 'مشروع تصوري؛ الشعار موجود مسبقًا.',
      },
      pageNote: {
        en: 'The logo existed before this project. Mockups are AI-assisted.',
        ar: 'الشعار موجود قبل المشروع، ومشاهد العرض بمساعدة الذكاء الاصطناعي.',
      },
    },
    chromasnap: {
      id: 'chromasnap' as const,
      title: { en: 'ChromaSnap', ar: 'ChromaSnap' },
      role: { en: 'Design & front-end development', ar: 'تصميم وتطوير واجهات' },
      status: { en: 'Personal web tool', ar: 'أداة ويب شخصية' },
      palette: ['#1B2821', '#C5A477', '#E8DED1', '#70594D', '#A69A87'] as const,
      line: {
        en: 'Drop in a photo, get five colors.',
        ar: 'أفلت صورة وخذ خمسة ألوان.',
      },
      paragraph: {
        en: 'A photo goes in, five colors come out. The image never leaves your device.',
        ar: 'تدخل صورة وتخرج خمسة ألوان. والصورة لا تغادر جهازك.',
      },
      note: {
        en: 'My own web tool.',
        ar: 'أداة ويب شخصية.',
      },
      pageNote: {
        en: 'My own web tool.',
        ar: 'أداة ويب شخصية.',
      },
    },
  },
} as const;
