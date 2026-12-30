# Research & repo review

## Goal

Build a premium, interactive **3D clothing-store** website (luxury art direction, real 3D, responsive, polished). The implementation had to use genuinely installed, high-quality libraries (not unlicensed clone repos) and be verified end-to-end.

## Sources / signals reviewed

- GitHub repo metadata (stars/forks/issues/license/push recency) via `gh` API (captured in `research/github-repos.json`).
- npm registry metadata (versions, peer deps, weekly download signals gathered during selection).
- Ecosystem/community signals (reviewed via web/public sources): State of JS 2026 (Graphics & Animations) ranked Three.js highly; common production stacks across award-style sites frequently use GSAP + Lenis + Three.js; React Three Fiber ecosystem (pmndrs) is the dominant React/Three integration.

## Selected stack (installed & used)

| Repo / package | Why selected | Health / review signals (at review time) | License / notes |
|---|---|---|---|
| `mrdoob/three.js` (`three@0.187.0`) | Core WebGL 3D engine for hero ribbons + atelier gown. | ~123k★, active pushes, MIT. npm ~52.1M weekly downloads (ecosystem scale). | MIT. Pinned to 0.187.0 for `postprocessing` peer (`<0.188`). |
| `pmndrs/react-three-fiber` (`@react-three/fiber`) | Declarative React renderer for Three.js; clean integration with app state. | ~34.8k★, MIT, very active. npm ~9.5M weekly. | MIT. Used for both 3D scenes. |
| `pmndrs/drei` (`@react-three/drei`) | Practical helpers (Environment/Lightformer, etc.). | ~10.4k★, MIT, active. npm ~6.2M weekly. | MIT. Used procedural `Lightformer` studio (no remote HDR/preset fetch). |
| `pmndrs/postprocessing` + `@react-three/postprocessing` | Subtle bloom for luxury highlights. | postprocessing/R3F postprocessing widely used; MIT. | MIT. |
| `pmndrs/zustand` | Tiny global store for cart + overlay state with persistence. | ~59.2k★, MIT, very active (issues low). npm ~99.9M weekly. | MIT. Persisted cart (`etheree-bag-v1`). |
| `greensock/GSAP` (+ ScrollTrigger) | High-control scroll reveals/parallax and timelines. | ~33.3k★, actively maintained releases. npm ~8.8M weekly. | Repo shows no license file; GSAP standard “no charge” license (all plugins free after Webflow acquisition, 2025) — reviewed before use. |
| `darkroomengineering/lenis` | Smooth scrolling for premium feel. | ~18.1k★, MIT, very active. npm ~3.1M weekly. | MIT. Synced to GSAP ticker/ScrollTrigger. |
| `motiondivision/motion` | Declarative enter/exit transitions for overlays/menus/lightbox. | ~37.7k★, MIT, very active. npm ~36.4M weekly. | MIT. |
| `lucide-icons/lucide` (`lucide-react`) | Clean icon set. | ~26.8k★, ISC, very active. npm ~153.6M weekly. | ISC. |
| `vitejs/vite` + React + TypeScript | Modern build/dev tooling. | Industry-standard, active. | MIT/Apache-2.0 (TS). |

## Considered but rejected (not installed)

| Repo | Why rejected |
|---|---|
| `Ali-Sanati/awwwards-adidas` (63★, no license) | Visually interesting but **no license**, Adidas-branded clone (IP/trademark risk), not a reusable library. Used only as directional inspiration reference, not code. |
| `afilahkle/3D-Clothing-Configurator` (89★, no license, last push 2024) | Relevant concept, but **no license**, stale, and a narrow demo (T-shirt) rather than a production-quality foundation. We implemented our own procedural atelier configurator instead. |
| `amanjaiman1/Product_3D` (92★, MIT, 32 open issues) | MIT but heavier MERN/customizer template with open issues and a different scope than a polished luxury storefront; would add backend complexity not needed. |
| `holtsetio/breeze` (38★, MIT) | Interesting WebGPU cloth simulation, but experimental/heavy for this scope and browser support constraints; overkill vs. a reliable tailored-gown presentation. |
| `bandinopla/three-simplecloth` (71★, MIT) | WebGPU-oriented cloth sim; integration/compat risk for a deliverable that must run broadly. |
| `ig-shadow-walker/openClothSim` (49★, Apache-2.0) | Complex multi-engine cloth simulation project; not a fit for a small, dependable product site. |

## Design/implementation decisions informed by research

- **Use libraries, not clone templates**: avoids license/IP issues and keeps the result original.
- **Procedural 3D (no remote HDR/model dependencies)**: hero silk ribbons and atelier gown are generated in code; `Environment` uses local `Lightformer`s only. This keeps the demo self-contained and reliable.
- **Performance/UX guardrails**: lazy-mount/pause offscreen for atelier, hero visibility pause, DPR cap, reduced-motion fallback, WebGL fallback, local WebP images.
- **Commerce realism**: persisted cart, size/qty validation, free-shipping threshold, mock checkout confirmation.
- **A11y**: focus-trapped dialogs (cart/search/quick-view/lightbox/mobile menu), Escape handling, semantic labels, keyboard-friendly controls.

## Reference / inspiration (visual only)

- Luxury fashion e-commerce/editorial patterns (large typography, restrained palette, atelier storytelling, campaign lookbook). No source code or proprietary assets copied.
- The user also asked to “create a website as the reference of above images”; no image attachments were available to the agent in this turn, so the build follows the luxury-couture direction established in the project brief and the implemented ÉTHÉRÉE concept. If specific reference images are provided, the layout/art direction can be tuned to match them.
