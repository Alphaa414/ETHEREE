# ÉTHÉRÉE — Maison de Couture (Paris)

A luxury, interactive, responsive 3D clothing-store website for a fictional Parisian couture house: **ÉTHÉRÉE** (est. 1987), Collection **N° 07 — Automne/Hiver 2026, “Nocturne”**.

Built as a polished single-page experience with real 3D scenes (React Three Fiber / Three.js), smooth-scroll motion, a configurable couture atelier, product quick-view, persisted cart, and a mock checkout flow.

## Features

- **Cinematic preloader** (skips on repeat visit via `sessionStorage`) and luxury editorial art direction.
- **3D hero**: animated silk-ribbon composition (procedural geometry/materials, no remote HDR assets) with bloom, pointer parallax/drag, and WebGL/reduced-motion fallbacks.
- **Collection**: 6 couture pieces with category filters, quick-add, and a product quick-view modal (size selection, quantity, details).
- **Atelier (signature 3D configurator)**: procedural couture gown on a dress form. Configure silhouette (Colonne/Bal), fabric (Soie duchesse/Velours/Lamé), colour, size, and optional train; live price updates; add bespoke piece to cart.
- **Lookbook**: editorial grid with lightbox (keyboard navigation, next/prev, Escape).
- **Maison / testimonials / newsletter**: brand story, stats, press quotes, and “Cercle Privé” signup with validation.
- **Cart drawer**: persisted cart (`zustand` + localStorage), quantity/remove, free-shipping progress (€2,500 threshold), mock checkout form, and order confirmation.
- **Search overlay**: live product search with suggestions.
- **Motion & polish**: Lenis smooth scrolling synced with GSAP ScrollTrigger reveals/parallax, custom cursor (fine pointer only), grain overlay, glass nav, mobile menu.
- **Accessibility & resilience**: semantic landmarks, keyboard/focus-trapped dialogs, Escape handling, reduced-motion support, WebGL fallback, responsive layouts (desktop/mobile verified).

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| UI | React 19 + TypeScript | Component model, fast iteration |
| Build | Vite 8 | Fast dev/build, modern ESM |
| 3D | three `0.187.0` + @react-three/fiber + @react-three/drei | Mature WebGL ecosystem; declarative scene graph; useful helpers |
| Post FX | @react-three/postprocessing + postprocessing | Bloom for the hero/atelier jewellery highlights |
| Animation | GSAP + @gsap/react + ScrollTrigger | Reliable scroll choreography/timelines |
| Smooth scroll | Lenis | Premium smooth scrolling, integrated with GSAP ticker |
| UI motion | motion (Framer Motion) | Overlay/menu/lightbox transitions |
| State | zustand | Tiny, persisted cart + UI state |
| Icons | lucide-react | Crisp, consistent SVG icons |
| Fonts | @fontsource-variable/cormorant-garamond, @fontsource-variable/manrope, @fontsource/italiana (self-hosted) | Luxury editorial typography, no runtime font CDN |

> Note: `three` is pinned to `0.187.0` because `postprocessing` requires `three < 0.188.0`.

## Project structure

```text
public/images/          # local WebP imagery (products, lookbook, atelier)
src/
  components/           # UI sections + overlays (Nav, Hero, Collection, Atelier, CartDrawer, ...)
  data/                 # product catalog, atelier config, editorial content, navigation
  hooks/                # reduced-motion/visibility/dialog/reveal hooks
  lib/smooth.ts         # Lenis + GSAP ScrollTrigger sync, scroll lock/helpers
  store/useStore.ts     # Zustand store (persisted cart + overlay state)
  styles/               # base / sections / overlays CSS
  three/                # HeroScene, AtelierScene, gown geometry, shared 3D helpers
  App.tsx               # app composition
  main.tsx              # entry
research/               # repo review notes/metadata, QA scripts & screenshots
```

## Run locally

```bash
npm install
npm run dev
```

## Build / preview / typecheck

```bash
npm run typecheck
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
```

## QA notes (verified)

- `npm run typecheck` passes.
- `npm run build` passes (Vite production build).
- Playwright (headless Chromium) desktop checks: hero/canvas rendering, section layout, collection filters, quick-view validation/add, search, cart qty/remove/free-shipping/checkout confirmation, atelier configuration/price/3D canvas/drag/add-to-cart, lookbook lightbox keyboard controls, newsletter validation.
- Playwright mobile (390×844) checks: no horizontal overflow, mobile menu navigation/scroll lock, quick-add/cart, quick-view, atelier canvas/config/add, lightbox, search, cart persistence across reload, hero remount.
- 3D uses procedural environment lighting (no remote HDR fetch). External runtime image fetches are limited to the local `/images/*` assets bundled with the app.

## Notes

- This is a demo storefront: checkout is a local mock confirmation (no real payments/orders).
- Product/brand content is fictional (“ÉTHÉRÉE”) and imagery is licensed stock (see `CREDITS.md`).
- Reference/inspiration was used for art direction only; no third-party site code or proprietary assets were copied.
