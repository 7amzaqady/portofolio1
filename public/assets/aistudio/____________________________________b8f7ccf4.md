# برومبت وخطة بورتفوليو الحمزة: الكيبورد

للحمزة القاضي · 14 كانون الأول 2026

## الفكرة

البورتفوليو كلمة واحدة: **PORTFOLIO**. تسعة أزرار كبيرة ملونة بستايل النيوبروتاليزم، وهي بطل الصفحة. كل حرف بيفتح إشي، والتلات حروف O هنّ مشاريعك التلاتة.

## قبل ما تبلش

1. فك `hamza-portfolio-assets.zip` وارفع البوسترات التلاتة على الريبو بنفس المسار، بدل الملفات التالفة.
2. ارفع سيرتك على الريبو باسم `public/cv.pdf`.
3. افتح Google AI Studio (وضع Build) واختار **Gemini 4 Neon**، وإذا في خيار لمستوى التفكير حطه على الأعلى.
4. انسخ نص المراحل وابعته وحدة وحدة، وجرّب كل مرحلة قبل اللي بعدها. مع المرحلة 3 بس أرفق `chromasnap-app.js`.
5. ما تعطي Gemini ملف الـzip ولا كود البورتفوليو القديم. ووقت النشر خلي مجلد `public` متل ما هو، لأنه فيه الصور والـCV.

## المرحلة 1: الأساس والكيبورد

```text
You are a senior design engineer. Build the portfolio of Hamza Qady (الحمزة القاضي),
a visual identity designer who also codes.

THE IDEA
The keyboard IS the portfolio and the hero of the page. It has exactly nine big keys
that spell PORTFOLIO. No other keys or letters. Each letter has its own color and
opens something. Build only this step, then stop.

STACK
React + TypeScript + Vite, plain CSS. No UI or animation libraries, no Three.js, no AI
features, no Firebase, no auth, no 'Sign in', no backend. GitHub Pages, base './'.

STYLE: LIGHT NEO-BRUTALISM
Background #FAF6EE with a faint dot grid, ink #141414. Every box and button: 3-4px
solid ink border, hard offset shadow with zero blur, rounded corners, flat bright
colors. No soft shadows, gradients, glass or glow. Google Fonts: display 'Lexend Mega'
800, body 'DM Sans' 400/700, with 'Alexandria' 400/900 for Arabic in both stacks.

THE NINE KEYS (letter, color, opens)
P #FFB38A  Profile | من أنا
O #FF9EB5  Blooms
R #FFE066  Resume | سيرتي
T #9BE38C  Talk | تواصل
F #B5A1FF  For hire | وظّفني
O #6FA8FF  Qantra | قنطرة
L #B5E2FA  Language | اللغة (switches AR/EN at once, no window)
I #FF8A75  What I do | شو بشتغل
O #7EE0C3  ChromaSnap
Keycaps show ONLY the letter. The key's name appears as a small bordered sticker above
it on hover and focus; on touch screens it is always visible under the key.

KEY CSS (use as written; set --c per key)
.word{--k:min(9.6vw,22svh,148px);direction:ltr;display:grid;justify-content:center;
  grid-template-columns:repeat(9,var(--k));gap:calc(var(--k)*.1)}
.key{position:relative;width:var(--k);height:calc(var(--k)*1.12);padding:0;
  border:4px solid #141414;border-radius:22%;box-shadow:8px 10px 0 #141414;
  background:color-mix(in srgb,var(--c) 62%,#141414);cursor:pointer}
.cap{position:absolute;top:0;left:6px;right:6px;height:calc(var(--k)*.86);
  display:grid;place-items:center;border:4px solid #141414;border-radius:20%;
  background:var(--c);color:#141414;transform:translateY(4px);transition:transform .09s;
  font:800 calc(var(--k)*.5)/1 'Lexend Mega',sans-serif}
.key:hover .cap{transform:translateY(0)}
.key:active .cap,.key.down .cap{transform:translateY(calc(var(--k)*.18))}
@media (max-width:760px){.word{--k:min(26vw,15svh);
  grid-template-columns:repeat(3,var(--k));row-gap:28px}}

LAYOUT (one screen, 100svh, no page scroll)
Top: name sticker on one side, a WhatsApp button shaped like a physical key on the
other. Middle: the name HAMZA QADY huge like a poster, one line, a sticker 'Open to
jobs and freelance', and the hint 'Press a letter'. Bottom: the word, very large.
Pressing a key opens a window in the middle area (title bar in the key's color, close
button, scale .9 to 1 in 220ms, scrolls inside if needed). The keys never move.
Esc closes. Physical keys P R T F L I work (match event.code); O cycles the three
projects; 1 2 3 also open them. On load the keys drop in one by one, 50ms apart.
Respect prefers-reduced-motion.

WINDOW CONTENT (both languages; Arabic sets dir=rtl, the word stays ltr)
Name: Hamza Qady | الحمزة القاضي
Line: I design brand identities, then build them for the web. |
  أصمّم الهويات البصرية، وأبنيها على الويب.
P: I'm Hamza Qady, a visual designer who codes. I make identities and websites that
  help independent businesses look credible. | أنا الحمزة القاضي، مصمم بصري يكتب
  الكود. أصمّم هويات ومواقع تساعد المشاريع المستقلة على الظهور بثقة.
  Photo card with PHOTO_URL = '' (hide while empty).
R: button to https://7amzaqady.github.io/Hamzaprotfolio/cv.pdf
T: 7amzaqady@gmail.com with Copy; WhatsApp https://wa.me/963993720719
F: Open to full-time and freelance work | متاح للوظائف والعمل الحر, plus a Hire me
  button to WhatsApp.
I: three colored cards: Visual identity, Art direction, Front-end development.
Projects (image base https://7amzaqady.github.io/Hamzaprotfolio/projects/):
- Blooms: image blooms/cover.webp. 'A bookstore identity grown from one mark.'
  Self-initiated concept, not commissioned.
- Qantra: images qantra/poster-reading.webp, poster-cultural.webp, poster-launch.webp.
  'An identity for a Damascus reading space, built on one arch.' Concept project; the
  logo existed already.
- ChromaSnap: five color bands. 'Drop in a photo, get five colors.' My own web tool.
```

**المراحل 2 و3 و4 تحت لسا على التصميم القديم. لا تبعتها قبل ما نعدّلها.**

## المرحلة 2: صفحات المشاريع

```text
Phase 1 works. Keep it unchanged and build Phase 2: the three project pages.
These pages must be VERY SIMPLE. The keyboard is the show; a project page is a quiet
place to look at the work.

ONE TEMPLATE for all three: one centered column (max-width 960px), white page.
  1. Back button (Esc does the same)
  2. Title, then one line
  3. Role and status in one small row
  4. One large hero image
  5. One short paragraph
  6. 3 to 4 large images, one under the other, no captions
  7. One strip of the project colors (click copies the HEX)
  8. The note line, then 'Next project' and 'Hire me'
Nothing else: no section numbers, eyebrow labels, slogans, background patterns,
parallax, scroll animations or special interactions.

OPEN AND CLOSE
Enter, clicking the screen, or pressing the selected project key opens the page: the
screen grows to fill the viewport (clip-path, 700ms cubic-bezier(.76,0,.18,1)) and
Esc or Back shrinks it again. No other motion. Use history.pushState so browser Back
works, and support loading ?project=... directly.

CONTENT (both languages, verbatim; title, line, role and status are in content.ts)
BLOOMS
- Paragraph: The existing logo combined books and flowers. I kept that character and
  drew a more focused mark with a consistent system. | جمع الشعار الحالي بين الكتب
  والأزهار. حافظت على هذه الروح، ورسمت رمزًا أكثر تركيزًا ونظامًا متناسقًا.
- Hero: packaging-cream.webp. Images: logo-main.webp, packaging-green.webp,
  bookmarks.webp, bookmarks-rose.webp.
- Colors: #103A2C #B77F7F #F8F5EE #3E342F
- Note: Mockup scenes are AI-generated. | مشاهد العرض مولّدة بالذكاء الاصطناعي.

QANTRA
- Paragraph: A concept bookshop, reading space and youth cultural club in Damascus.
  One wide rounded arch works as frame, passage and rhythm. | مشروع تصوري لمكتبة
  ومساحة قراءة ونادٍ ثقافي للشباب في دمشق. قوس واحد واسع ومستدير يعمل إطارًا
  ومعبرًا وإيقاعًا.
- Hero: the three posters side by side (stacked on mobile). Images: arch-system.webp,
  bookmarks.webp, tote-system.webp, gift-packaging.webp.
- Colors: #0E2A47 #F8F5EE #D7C9B2 #B89B5E #A5523A
- Note: The logo existed before this project. Mockups are AI-assisted. | الشعار
  موجود قبل المشروع، ومشاهد العرض بمساعدة الذكاء الاصطناعي.

CHROMASNAP (items 4, 6 and 7 are replaced by the live tool, built in Phase 3)
- Paragraph: A photo goes in, five colors come out. The image never leaves your
  device. | تدخل صورة وتخرج خمسة ألوان. والصورة لا تغادر جهازك.
- For now show an empty upload box.
```

## المرحلة 3: ChromaSnap والكيبورد المتلوّن

```text
Phase 3. I attached chromasnap-app.js, the real code of the tool. Port its pixel
sampling and palette extraction to a typed module without changing the algorithm.

- On the ChromaSnap page: drop or choose JPG/PNG/WEBP/GIF, show five colors, Shuffle,
  click to copy HEX, download the palette as PNG. Clear error for other files.
- THE SIGNATURE MOMENT: the keyboard takes the palette. Sort by luminance: darkest =
  legends, then Space, case, modifier keys, and lightest = letter keys. If a legend
  is under 4.5:1 on its key, use #17181A or #FFFFFF instead.
- Recolor as a wave from left to right, 30ms per column.
- The visitor can also drop a photo straight onto the home keyboard. While dragging,
  the screen says: Drop it, I'll wear your colors. | أفلتها، وسألبس ألوانها.
- A small 'Back to white' button restores the default. Keep the palette in
  sessionStorage. Never upload the image.
```

## المرحلة 4: الموبايل والتلميع والنشر

```text
Phase 4.

MOBILE (< 900px): do not shrink the full keyboard. Build a 3x3 macro pad with the
same 3D keycaps, keys at least 96px (scale down only if the viewport needs it):
  Blooms      Qantra      ChromaSnap
  About       CV          ع/EN
  Email       WhatsApp    Hire me
If CV_URL is empty, replace CV with Work. Screen above at 4:5. Swipe the screen for
previous/next, tap it to open. Below the fold, a plain list of the three projects.

DESKTOP CURSOR: keep the system cursor, except over the screen in preview state,
where it becomes a round disc in the project color reading Open | افتح.

WORK LIST: the top bar 'Work' opens a plain list (thumbnail, title, role) so a busy
recruiter never has to play with the keyboard.

SOUND: synthesized key click with WebAudio (30ms filtered noise), off by default,
with a visible Sound toggle.

ACCESSIBILITY: only functional keys are in the tab order (letter keys tabindex -1),
visible focus ring on the keycap, aria-labels in the current language, screen is
aria-live polite, case studies trap and restore focus. With prefers-reduced-motion:
flat keyboard tilt, no wave, no parallax, instant transitions.

DEPLOY: add a GitHub Actions workflow for Pages, page title and description, Open
Graph image, favicon shaped like a keycap with HQ. Then report bundle size, fix any
console errors, and check 360x740, 768x1024, 1366x768 and 1920x1080.
```

## كيف تفحص النتيجة

- اضغط 1 و2 و3 من كيبوردك الحقيقي، مرة واللغة عربي ومرة إنجليزي.
- على شاشة لابتوب عادية لازم تبين الشاشة والكيبورد كاملين بدون سكرول.
- افتح `?project=qantra` مباشرة، وجرّب زر الرجوع بالمتصفح.
- جرّب على موبايلك الحقيقي، مو بس بالمحاكي.
- اعطي الرابط لشخص ما بيعرف الفكرة: هل فتح مشروع خلال 15 ثانية؟
- إذا في شي غلط، احكي لـ Gemini مشكلة وحدة بكل رسالة مع سكرين شوت.
