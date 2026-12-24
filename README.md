# THE ENGINEERING WORLD

A premium, interactive engineering portfolio for **Abdelkhalek Mammeri (@Ab40D)** — smart buildings, embedded systems, IoT, digital twins and human–computer interaction.

**Live target:** https://se7en-bay.vercel.app/ · **Branch:** `arena/04dfc3af-portfolio4se7enx`

---

## 1. What this is

A single-page personal site built around a five-level procedural smart building, refined into a colour-accented, fully responsive experience:

- **Hero** — a real-time Three.js building that assembles, separates into five floating levels and reassembles as you scroll. Pointer parallax, drag-to-rotate, hoverable levels, gold sensor nodes, blue signal conduits, moving data particles and clickable levels. The camera is *numerically fitted* to the model on every aspect ratio, so the building is framed on a 1440 px desktop and a 360 px phone.
- **The building** — a keyboard-driven, HTML version of the same five levels, including its own technical section drawing. Nothing is trapped inside the canvas.
- **Selected works** — eight editorial project features with category filters, expandable technical sheets, real repository screenshots and an explicit verification ledger per project.
- **Signal path** — a seven-stage interactive explanation of how a human intention becomes a physical action.
- **Recognition, trajectory, about, contact** — the factual record, a metallic award emblem, the timeline, the portrait and a closing scene where the building returns and its nodes illuminate.
- **NODE** — a floating digital companion, *not* a section. See §5.

### Visual system

Black-and-white editorial foundation with colour used only where it carries meaning.

| Token | Value | Use |
| --- | --- | --- |
| `--ink` | `#08090B` | page background |
| `--ink-2` | `#111318` | raised surfaces, panels |
| `--paper` | `#F5F5F5` | primary text |
| `--grey` | `#A1A1AA` | secondary text |
| `--line` | `#292C33` | hairlines and borders |
| `--gold` | `#E8B65A` | primary actions, selection, active navigation, awards |
| `--blue` | `#6B8CFF` | secondary actions, demos, signal paths, hardware state |
| `--green` | `#5ECF9D` | availability, verified state |

Gold marks *decisions* (the main CTA, the selected filter, the active level, an award). Blue marks *systems in motion* (case-study demos, signal conduits, NODE's rim light). Green marks *state you can trust* (available, verified). Everything else stays monochrome, and every accent is checked for contrast on `#08090B` (minimum 4.9:1, most above 7:1).

Type: **Space Grotesk** (display), **DM Sans** (body, UI), **IBM Plex Mono** (technical labels, coordinates, identifiers) — the exact Google Fonts families, **self-hosted** through `@fontsource`, so there is no third-party request, no FOUT from a CDN and no privacy trade-off. Fluid sizing with `clamp()`, one consistent weight scale, and system fallbacks for all three.

Buttons are a single pill system (`src/components/Button.tsx` + `.btn` tokens): gold primary, blue secondary, quiet outline, 38/46/54 px sizes, focus ring, hover lift, disabled state, 44 px minimum touch targets. No button on the site is decorative — each one navigates, downloads, filters, opens a panel or plays narration.

---

## 2. Stack

| Layer | Choice |
| --- | --- |
| Framework | React 19 + TypeScript, Vite 7 |
| 3D | Three.js + React Three Fiber (no external GLB/HDR assets) |
| Motion | CSS transitions, IntersectionObserver reveals, Lenis smooth scroll, hand-written animation in `useFrame` |
| Styling | Plain CSS with design tokens (`src/styles/`) |
| Type | `@fontsource-variable/space-grotesk`, `@fontsource-variable/dm-sans`, `@fontsource/ibm-plex-mono` (self-hosted) |
| Icons | Inline SVG / typographic arrows only |

`gsap` and `@react-three/drei` were evaluated and **not shipped**: the choreography is scroll-progress driven, and the one drei feature that was needed (studio environment lighting) is generated in memory in `src/scenes/shared.tsx`. Adding GSAP would duplicate what the existing motion layer already does; rules said avoid unnecessary dependencies.

### Code structure

```
src/
  components/        Header · Hero · sections · NodeCompanion · Button · Lightbox · project media
  data/              projects.ts · site.ts · achievements.ts · signal.ts · guide.ts · companion.ts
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
  images/            36 optimised WebP captures from the project repositories + the portrait
  cv/                Abdelkhalek-Mammeri-CV.pdf (the supplied CV, served as a static file)
  noise.png          film grain tile (generated)
  og.jpg             social card (generated)
  favicon.svg · icon-192.png · icon-512.png · apple-touch-icon.png
scripts/
  smoke.tsx          full-app render + interaction + integrity test in jsdom (no browser needed)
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
npm run check:framing
```

Requirements: Node 20+ (developed on Node 22).

### Deployment

`vercel.json` is included (Vite preset, `dist` output, immutable `/assets`, week-long `/images`, nosniff/referrer/frame headers). Any static host works: build and serve `dist/`. Update `public/robots.txt`, `public/sitemap.xml`, the `index.html` canonical/OG URLs and `src/data/site.ts` if the domain changes.

No server, no database, no tracking, no third-party requests at runtime — fonts, images and the environment map are all local.

---

## 4. Content honesty

The brief asked to distinguish simulation, implementation, experiments and hardware-verified work. This is applied literally:

- **SE7ENX** carries a verification ledger built from `docs/FEATURE_MATRIX.md` and `docs/HARDWARE_TEST_MATRIX.md` with five levels: `VERIFIED`, `FAKE / PROTOCOL MOCK`, `SIMULATED`, `HARDWARE PENDING`, `NOT IMPLEMENTED`. The chips are colour-coded (green / gold / grey / blue / grey) — colour *carries* the status, it does not decorate it.
- The page states that **no 3D whole-building twin exists** in SE7ENX yet, and that KNX/MQTT/Home Assistant/Shelly are verified against protocol fakes rather than commissioned actuators.
- **SE7ENX × Thirduni** is labelled a *simulated prototype* everywhere; its repository says no physical building device is controlled.
- **AUREL HOUSE** states that an integration interface does not certify physical commissioning.
- **NEUROHAND**, **hand-sign recognition** and **gesture lighting** are described exactly as their repositories do. The two-class recogniser is explicitly *not* a sign-language translator.
- **Awards:** only the two documented first places (Thirduni Spotlight 2026, CDE 2025). Certifications are listed separately as training.
- **No email address is invented.** Contact goes through LinkedIn, Discord and GitHub; `site.contactEmail` is empty and the UI changes behaviour if a verified address is added.
- **CV:** the supplied PDF is served at `/cv/Abdelkhalek-Mammeri-CV.pdf` and linked from the hero, About, contact section and mobile menu. It contains no email address or phone number — only the location and the public profile links.

---

## 5. NODE — floating companion

NODE has **no dedicated section**. The character lives in a fixed, dismissible panel anchored bottom-right, clear of the navigation, and follows the journey:

- A small launcher (44 px) sits in the corner. It can be ignored entirely; the whole site works without ever opening it.
- Opening it shows a 3D NODE (head and shoulders, second small canvas, lazy-mounted only when opened), the current **contextual line**, and the controls.
- Context is real: an IntersectionObserver watches sixteen section ids (`src/data/companion.ts`) and swaps the line and pose when you reach SE7ENX, AUREL, NEUROHAND, contact, and so on.
- **Play / Pause / Resume / Stop / Mute**, plus previous/next chapter for the eight-step guided tour and *Show me*, which scrolls to the place being described.
- Captions are always visible and identical to the spoken text. If the browser has no speech synthesis, the panel says "captions only" and still works.
- Audio never autoplays. The single unsolicited element is a silent welcome bubble, shown once per session, which can be dismissed.
- `prefers-reduced-motion` stops the panel animations; the character's idle motion is also tied to the global **Motion** switch.
- On mobile the launcher shrinks to 42 px, the panel is capped at `100vw − 20px`, and it hides while the mobile menu or lightbox owns the screen.

---

## 6. Responsive behaviour

Layouts are composed per breakpoint rather than squeezed:

| Width | Behaviour |
| --- | --- |
| 1440 / 1280 | full hero scene, six-link navigation, three-column project questions, sticky signal panel |
| 1024 | navigation drops the lowest-priority links (the full list stays in the menu), project grid reflows |
| 768 | single-column building layout, two-column galleries, companion panel capped |
| 430 / 390 / 375 / 360 | stacked hero actions (full-width pills), one-column projects, horizontally scrollable diagrams (MQTT, gesture chain, architecture loop), stacked filters, smaller NODE, no horizontal page overflow |

The 3D building is *not* hidden on mobile: the same scene runs with lower DPR and fewer particles, and `fitModel` recalculates the camera distance for the narrower aspect (assembled distance 24.3 at 390×844 versus 15.3 at 1440×900). If WebGL is unavailable, a hand-drawn SVG elevation replaces it.

**Checked numerically** (`npm run check:framing`): projected building bounds stay inside ±0.84 NDC at 1440×900, 1280×800, 1024×768, 768×1024, 430×932, 390×844, 375×812 and 360×780.

---

## 7. Accessibility & performance

- Semantic structure (`main`, `nav`, `section` + `h1…h4`), skip link, visible gold focus rings, 44 px targets, `aria-live` for narration and panels, focus trap + `Esc` + arrow keys in the lightbox, `inert` mobile menu, tab semantics on the NODE chapters.
- **All 3D content has a text equivalent.** The building can be explored from a keyboard list of five levels; every project is complete without WebGL.
- `prefers-reduced-motion` is respected at three levels: hooks read it synchronously, Lenis is never created, and a CSS guard removes animation durations. A manual **Motion** control pauses ambient 3D and CSS loops without hiding content.
- WebGL detection with a static SVG fallback for every canvas, plus a React **error boundary** around each scene so a driver failure cannot take down the page.
- Three.js (~196 kB gzip) is a separate cached chunk and every scene is lazy-loaded; canvases mount near the viewport and `frameloop` drops to `demand` when paused or off-screen.
- Images are pre-optimised WebP, lazy-loaded, with alt text and captions; the portrait is authored in colour and never filtered to greyscale.
- Fonts are self-hosted with `unicode-range` subsets; only latin subsets ship for English content.

**Measured in this environment:** `tsc --noEmit` clean · `vite build` clean · jsdom smoke suite passes (1 980 nodes, 8 projects, 20 figures, 27 images; link, image, id, external-host, accessible-name and CV-file audits all green) · camera framing verified across eight viewports. Lighthouse was **not** measured — no browser binary is available in this sandbox — so the 90/95 targets remain targets, not claims.

---

## 8. Asset provenance

**Original (created for this project)**

- Hero building geometry, floors, cores, nodes, conduits, particles and lighting: procedural, `src/scenes/building/geometry.ts`.
- NODE: procedural mechanical character with a hand-written animation rig (`NodeModel.tsx`) — idle, greet, point, think, talk, look, blink and mouth movement. No Blender file; Blender is unavailable here.
- Mechanical hand (`HandScene.tsx`), award emblem (`AwardScene.tsx`), in-memory studio environment map (`shared.tsx`).
- SVG technical drawings (axonometric section, prototype room, signal path, MQTT routing, gesture chain, finale), the button system, all copy, the OG card, favicon and icons.

**External (the author's own public repositories, used as evidence)**

| Source | Used for |
| --- | --- |
| `Ab40D/se7enx-development` → `docs/screenshots` | 8 SE7ENX captures |
| `Ab40D/aurel-house-smart-hotel-bms` | 8 AUREL HOUSE captures |
| `Ab40D/NEXORA` | 3 captures |
| `Ab40D/NEUROHAND` | 1 capture |
| `Ab40D/Real-Time-Hand-Gesture-Control-for-Smart-Lighting` | 2 captures |
| `Ab40D/iot-mqtt-command-system` | 4 captures |
| `Ab40D/knx-shelly-lamp-control`, `voice-controlled-arduino`, `Smart-Light-Control-Using-Tasker-and-Home-Assistant`, `ESP32S3N16R8SimpleLight`, `arduino-lcd-animation` | experiment thumbnails |
| `Ab40D/sign-language-recognition` | pipeline diagrams |

Converted to WebP (max 1600 px, quality 82) and served locally. No third-party stock imagery, no Poly Haven assets, no Mixamo rigs, no Spline/Rive files.

The portrait in the About section is the author's own supplied photograph: original colour, natural crop, no AI replacement and no cinematic grade.

---

## 9. Known limitations

1. **No browser automation in this environment.** Chromium/Playwright binaries cannot run here (missing system libraries, no root), so layout was validated by build, type-check, jsdom render tests and numeric projection checks — not by screenshots. A visual pass on a real device is still recommended.
2. **No Blender pass.** NODE and the hand are procedural primitives — animated, but not sculpted GLB characters. Swapping in a rigged GLB only requires replacing the model inside `NodeScene`/`HandScene`.
3. **Narration depends on browser voices.** Quality varies by platform; captions are the guaranteed channel. No pre-recorded audio is shipped.
4. The hero building is a portfolio illustration, not a screenshot of a product feature; it is labelled as such.
5. Mobile 3D is a simplified version of the same scene (lower DPR, fewer particles), not a separate composed scene.
6. GSAP was intentionally not added; motion uses CSS, Lenis and the existing R3F frame loop.

---

## 10. Editing content

- Projects, links, verification tables and **filter categories**: `src/data/projects.ts` (`projectFilters`, `projectFilterMap`).
- Levels, coordinates, intro, principles, CV path and optional `contactEmail`: `src/data/site.ts`.
- Awards, certifications, timeline, technical areas: `src/data/achievements.ts`.
- Signal stages: `src/data/signal.ts`.
- NODE's tour: `src/data/guide.ts`; NODE's contextual lines: `src/data/companion.ts`.
- Colour, type and spacing tokens: `src/styles/base.css`.
- SEO metadata and structured data: `index.html`.

If a project's verification level changes, edit the `verification` array — chips and legend are generated from `verificationLabels`.
