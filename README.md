# AB40D — Abdelkhalek Mammeri

Personal site of Abdelkhalek Mammeri, an electronics and embedded-systems student in Algeria.
Black and white throughout, with one exception: the warm light the simulated building emits
when you switch it on.

Live: <https://se7en-bay.vercel.app/>

## What is on the site

| Section | Content |
| --- | --- |
| Hero | Name, statement, short introduction, portrait, small five-level model |
| Work | SE7ENX, AUREL HOUSE, NEUROHAND, NEXORA — one lead image each, extra shots where they exist |
| Recognition | First Place — Thirduni Spotlight 2026, for SE7ENX |
| Try the Light | One interactive 3D room: one lamp, one switch, light on / light off |
| About | Three short paragraphs, portrait, CV download |
| Contact | GitHub, LinkedIn, SE7ENX Discord community |
| Footer | Navigation, links, `AB40D — ALGERIA` |

NODE is an optional, scripted guide in the bottom corner. It never opens by itself, never plays
audio, and can be closed or hidden for the visit. It is not a chatbot.

## The light

`src/scenes/light/LightScene.tsx` builds a small room section — floor, two walls, a window, a rug
and a pendant lamp — from primitives, so there are no external models. The toggle changes
`LightScene`'s `on` prop, which drives a damped animation of the lamp's point light, the emissive
bulb and shade interior, a halo sprite and a pool of light on the floor. The wall switch and the
lamp shade are clickable too. When WebGL is unavailable, `LightFallback` renders a static SVG room
that still switches on and off.

Reduced motion keeps the toggle working but removes the easing and ambient movement. The HTML
buttons (`Light on` / `Light off`, `aria-pressed`, live status text) are the accessible control.

## Design rules

- `#080808` black and `#FFFFFF` white; greys only for surfaces, borders and muted copy.
- Warm light (`--lamp: #ffd79a`, `--lamp-deep: #ffbf63`) is reserved for the building's own light —
  never for buttons, navigation, headings or decoration.
- Changa One for display type, DM Sans for body and interface text. Both are bundled through
  Fontsource (`@fontsource/changa-one`, `@fontsource-variable/dm-sans`); the Google Fonts link in
  `index.html` stays as the documented source of the family, and the bundled copy guarantees the
  display face renders even when third-party requests are blocked.

## Stack

React 19 + TypeScript, Vite, three.js with `@react-three/fiber`, Lenis for smooth scrolling.
No CSS framework, no state library, no backend, no external APIs.

```
src/
  App.tsx                 composition of the single page
  components/             Header, Hero, Projects, Recognition, LightSection, About, Contact, Footer, Node, Lightbox, ui
  data/                   site.ts (identity, copy, links), projects.ts (four projects), companion.ts (NODE lines)
  scenes/
    hero/HeroBuilding.tsx five-level model used in the hero
    light/LightScene.tsx  the interactive room
    building/geometry.ts  procedural levels, core, grid
    building/framing.ts   numeric camera fitting used by both scenes
  styles/                 base tokens, components, sections, scene fallbacks
scripts/
  smoke.tsx               jsdom render + interaction audit (WebGL disabled)
  framing.ts              camera framing / tap-target audit at every breakpoint
public/
  images/                 project screenshots and the real portrait
  cv/                     the supplied CV PDF
```

## Commands

```bash
npm install
npm run dev            # local dev server
npm run build          # tsc -b && vite build
npm run typecheck      # tsc -b --noEmit
npm run smoke          # render, content, light toggle, links, a11y basics
npm run check:framing  # camera framing and switch tap size at 1440 → 360
```

## Accuracy notes

- SE7ENX is presented as a simulated prototype. Device states and several protocol integrations are
  simulated; that is stated on the card.
- NEUROHAND explores gesture input and is described as an experiment, not a translation system.
- Thirduni Spotlight 2026 First Place is the only award shown.
- No email address is invented, no metrics are invented, and no private information is published.
  The CV PDF is the only place where the full education and tooling list appears.
