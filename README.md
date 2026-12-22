# Hamza Qady — Interactive Keyboard Portfolio

Personal portfolio for **Hamza Qady (حمزة القاضي)** — Visual Identity Designer & Front-End Builder.

**Live Site:** https://7amzaqady.github.io/portofolio1/?lang=ar

## Highlights
- **Interactive Neo-Brutalist Keyboard (`PORTFOLIO`):** Every letter key opens a section or project, with physical keyboard shortcuts (`P`, `O`, `R`, `T`, `F`, `L`, `I`, `Esc`, `L`) and optional mechanical key click audio.
- **Full Bilingual AR / EN Support:** Instant switching between Arabic (`RTL`) and English (`LTR`) synced with the URL (`?lang=ar` / `?lang=en`).
- **ChromaSnap Live Tool:** Drag and drop any image on the home screen or inside the ChromaSnap page to extract a 5-color palette locally on-device (`<canvas>`) and theme the entire portfolio live.
- **Featured Work:** Blooms Book Store, Qantra (قنطرة), and ChromaSnap.

## Tech Stack
- React 19 + TypeScript
- Vite + Tailwind CSS v4
- Deployed automatically to GitHub Pages via `.github/workflows/deploy.yml`

## Local Development
```bash
bun install
bun run dev
```

Build for production:
```bash
bun run build
```
