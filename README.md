# THE ENGINEERING WORLD

An interactive, monochrome engineering exhibition for **Abdelkhalek Mammeri (@Ab40D)** — smart buildings, embedded systems, IoT, digital twins and human–computer interaction.

**Live target:** https://se7en-bay.vercel.app/ · **Branch:** `arena/04dfc3af-portfolio4se7enx`

---

## 1. What this is

A single-page immersive portfolio built around a five-level procedural smart building:

- **Hero** — a real-time Three.js building that assembles, separates into five floating levels and reassembles as you scroll. Pointer parallax, drag-to-rotate, hoverable levels, sensor nodes, data particles and clickable levels.
- **NODE** — a procedural mechanical guide character with idle, greeting, pointing, thinking, talking and looking poses. Scripted narration through the browser SpeechSynthesis API, with captions that never disappear.
- **Selected works** — eight editorial project features, each with its own interactive environment (architecture loop, simulated 3D room, five-level twin viewer, gesture model, pipeline, control chain, MQTT routing diagram) plus real screenshots from the project repositories.
- **Signal path** — a seven-stage interactive explanation of how a human intention becomes a physical action.
- **Recognition, trajectory, about, contact** — the factual record, a metallic award emblem, the timeline, and a closing scene where the building returns and its nodes illuminate.

The design system is strictly monochrome: `#080808`, `#111111`, `#F5F5F2`, `#898989`, `#292929`. Instrument Sans for editorial type, JetBrains Mono for technical labels. No rounded-card glassmorphism, no colour gradients, no neon.

---

## 2. Stack

| Layer | Choice |
| --- | --- |
| Framework | React 19 + TypeScript, Vite 7 |
| 3D | Three.js + React Three Fiber (no external GLB/HDR assets) |
| Motion | CSS transitions + IntersectionObserver reveals, Lenis smooth scroll, hand-written procedural animation in `useFrame` |
| Styling | Plain CSS with design tokens (`src/styles/`) |
| Type | `@fontsource-variable/instrument-sans`, `@fontsource-variable/jetbrains-mono` (self-hosted, no Google Fonts request) |
| Icons | Inline SVG / typographic arrows only |

`gsap` and `@react-three/drei` were evaluated and **removed**: the choreography is scroll-progress driven and the only drei feature needed (environment lighting) is generated in-memory (`src/scenes/shared.tsx`) to avoid shipping a dependency and an external HDR file.

### Code structure

```
src/
  components/        navigation, hero, sections, guide dock, lightbox, project media
  data/              projects.ts · site.ts · achievements.ts · signal.ts · guide.ts
  hooks/             useInView · useScrollProgress · useSpeech · useMediaQuery
  lib/               motion context · scroll helpers · damping maths
  scenes/
    building/        geometry.ts · framing.ts · BuildingScene.tsx
    guide/           NodeModel.tsx · NodeScene.tsx
    hand/            HandScene.tsx
    award/           AwardScene.tsx
    shared.tsx       in-memory studio environment
  styles/            base · components · sections · scenes
public/
  images/            36 optimised WebP captures from the project repositories
  noise.png          film grain tile (generated)
  og.jpg             social card (generated)
  favicon.svg · icon-192.png · icon-512.png · apple-touch-icon.png
scripts/
  smoke.tsx          full-app render + interaction test in jsdom (no browser needed)
  framing.ts         numeric camera-framing check for the building
```

---

## 3. Run it

```bash
npm install
npm run dev        # http://localhost:5173  (binds 0.0.0.0, accepts proxied hosts)
npm run build      # type-check + production build to dist/
npm run preview    # serve the production build on :4173
npm run typecheck  # tsc --noEmit
npm run smoke      # render the whole app in jsdom and assert content/interactions
```

Requirements: Node 20+ (developed on Node 22).

### Deployment

`vercel.json` is included (Vite framework preset, `dist` output, long-cache headers for `/assets`, week-long caching for `/images`, basic security headers). Any static host works: build and serve `dist/`. `public/robots.txt` and `public/sitemap.xml` point at `https://se7en-bay.vercel.app/` — update them, `index.html` canonical/OG URLs, and `src/data/site.ts` if the domain changes.

No server, no database, no tracking, no third-party requests at runtime (fonts, images, models and the environment map are all local).

---

## 4. Honesty rules applied to the content

The brief asked to distinguish simulation, implementation, experiments and hardware-verified work. This was taken literally:

- **SE7ENX** carries a *verification ledger* built from `docs/FEATURE_MATRIX.md` and `docs/HARDWARE_TEST_MATRIX.md`, with five levels: `VERIFIED`, `FAKE / PROTOCOL MOCK`, `SIMULATED`, `HARDWARE PENDING`, `NOT IMPLEMENTED`.
- The page states that **no 3D whole-building twin exists** in SE7ENX yet, that KNX/MQTT/Home Assistant/Shelly are verified against protocol fakes rather than commissioned actuators, and that the published audit lists open security risks.
- **SE7ENX × Thirduni** is labelled a *simulated prototype* on every surface; its own repository says no physical building device is controlled.
- **AUREL HOUSE** says an integration interface does not certify physical commissioning.
- **NEUROHAND**, **hand-sign recognition** and **gesture lighting** are described exactly as their repositories do. The two-class recogniser is explicitly *not* a sign-language translator.
- **Awards**: only the two documented first places (Thirduni Spotlight 2026, CDE 2025). Certifications are listed separately as training, not as awards.
- **No email address is invented.** Contact goes through LinkedIn, Discord and GitHub; `site.contactEmail` is an empty string and the UI changes behaviour if you fill it with a verified address.
- **No CV file** is generated or linked. The CV is maintained separately.

---

## 5. Accessibility & performance decisions

- Full semantic structure (`main`, `nav`, `section` + `h1…h4`), skip link, visible focus rings, 44 px minimum targets, `aria-live` for narration and panels, focus trap + `Esc` + arrow keys in the lightbox, `inert` mobile menu.
- **All 3D content has a text equivalent.** The building can be explored from a keyboard-driven list of five levels; every project is complete without WebGL; no information exists only inside a canvas.
- `prefers-reduced-motion` is respected at three levels: hooks read it synchronously, Lenis is never created, and a global CSS guard removes animation/transition durations. A manual **Motion On/Off** control pauses ambient 3D and CSS loops without hiding content.
- Audio never autoplays. Play/pause/resume/stop controls, captions always visible, and an explicit fallback message when the browser has no speech synthesis. NODE is described as a scripted character, not an AI assistant; mouth movement is approximate, not phoneme-synchronised.
- WebGL detection with a static SVG fallback scene for every canvas (`scene__fallback`), plus a `<noscript>` block.
- Three.js (~196 kB gzip) is split into its own chunk and every 3D scene is **lazy-loaded**; canvases are only created when they approach the viewport and `frameloop` drops to `demand` when paused or off-screen. Hero text renders before any 3D loads.
- Images are pre-optimised WebP (2.4 MB total for 36 captures), lazy-loaded with captions and alt text.
- Fonts are self-hosted with `unicode-range` subsets; only latin is downloaded for English visitors.

**Measured in this environment:** `tsc --noEmit` clean, `vite build` clean, jsdom smoke test passes (2 000+ nodes, 8 projects, 20 figures), numeric camera-framing check confirms the building stays in frame from 360×780 to 1440×900. Lighthouse scores were **not** measured — no browser binary is available in this sandbox — so the 90/95/95 targets remain targets, not claims.

---

## 6. Asset provenance

**Original (created for this project)**

- The hero building geometry, its five floors, cores, nodes, conduits, particles and lighting: procedural, `src/scenes/building/geometry.ts`.
- NODE: procedural mechanical character, modelled and animated in code (`NodeModel.tsx`). No Blender file — Blender is not available in this environment, so the character is built from primitives with a hand-written animation rig in Three.js. Idle, greet, point, think, talk and look poses plus blink and mouth movement.
- The mechanical hand (`HandScene.tsx`), award emblem (`AwardScene.tsx`), in-memory studio environment map (`shared.tsx`).
- The SVG technical drawings: axonometric building section, prototype room schematic, signal path, MQTT routing, gesture chain, award/finale drawings.
- Type, layout, CSS, all copy, the OG card, favicon and icons.

**External (from the author's own public repositories, used for evidence)**

| Source | Used for |
| --- | --- |
| `Ab40D/se7enx-development` → `docs/screenshots` | 8 SE7ENX captures |
| `Ab40D/aurel-house-smart-hotel-bms` (repo root) | 8 AUREL HOUSE captures |
| `Ab40D/NEXORA` | 3 captures |
| `Ab40D/NEUROHAND` | `neo01.jpg` |
| `Ab40D/Real-Time-Hand-Gesture-Control-for-Smart-Lighting` | 2 captures |
| `Ab40D/iot-mqtt-command-system` | 4 captures |
| `Ab40D/knx-shelly-lamp-control`, `voice-controlled-arduino`, `Smart-Light-Control-Using-Tasker-and-Home-Assistant`, `ESP32S3N16R8SimpleLight`, `arduino-lcd-animation` | experiment thumbnails |
| `Ab40D/sign-language-recognition` → `legacy_voice` | pipeline diagrams |

All were converted to WebP (max 1600 px, quality 82) and are served locally. No third-party stock imagery, no Poly Haven assets, no Mixamo rigs, no Spline/Rive files were used. Project documentation was read directly (`FEATURE_MATRIX.md`, `HARDWARE_TEST_MATRIX.md`, `SECURITY_AUDIT.md`, READMEs) so the claims on the site match the repositories.

The portrait in the About section is the author's own supplied photograph, presented in monochrome.

---

## 7. Known limitations

1. **No browser automation in this environment.** Chromium/Playwright/Firefox binaries cannot be downloaded here, so layout was validated by build, type-check, jsdom render tests and numeric projection checks — not by screenshots. First visual pass on a real device is recommended; the CSS uses conservative, non-experimental layout primitives to reduce risk.
2. **No Blender pass.** NODE and the hand are procedural primitives. They are genuinely animated, but they are not the sculpted GLB character described in the brief. Swapping in a rigged GLB later only requires replacing the model inside `NodeScene`/`HandScene` — the scene, camera, lighting and pose API stay.
3. **Narration depends on the browser's speech voices.** Quality varies by platform; captions are the guaranteed channel. No pre-recorded audio is shipped.
4. The hero building is a portfolio illustration, **not** a screenshot of a product feature. It is labelled as such in the building section and the final scene.
5. Mobile 3D is simplified (lower DPR, fewer particles, reduced anti-aliasing) rather than being a separate composed scene.

---

## 8. Editing content

- Text, links and verification tables: `src/data/projects.ts`.
- Levels, coordinates, intro, principles and the optional `contactEmail`: `src/data/site.ts`.
- Awards, certifications, timeline, technical areas: `src/data/achievements.ts`.
- Signal stages: `src/data/signal.ts`.
- NODE's script: `src/data/guide.ts` (every line spoken is here).
- SEO metadata and structured data: `index.html`.

If a project's verification level changes, edit the `verification` array — the chips and legend are generated from `verificationLabels`.
