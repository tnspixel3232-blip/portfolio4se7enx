# Abdelkhalek Mammeri — Portfolio

A premium monochrome personal portfolio — a living architectural background, a real
portrait, a clear introduction to the SE7ENX project, simple contact links, and a
calm generative ambient soundtrack.

## Stack

- **React 18 + TypeScript** (Vite)
- **Three.js / @react-three/fiber** — abstract SE7ENX smart-building scene
- **Canvas 2D** — animated architectural background (zero image assets)
- **Web Audio API** — original generative ambient soundtrack (no audio files)

## Highlights

- Custom animated background: abstract wireframe towers, lit windows, travelling light
  across outlines, faint connectors between buildings, slow drifting particles — with
  subtle pointer parallax and a reduced-motion static frame
- "Hello, I'm Abdelkhalek Mammeri" hero with the real portrait (grayscale → color on hover)
- SE7ENX showcase — exclusive 3D scene behind an elegant frame
- Contact links (email · LinkedIn · GitHub · YouTube · Facebook)
- Calm ambient music — autoplay attempt with graceful first-gesture fallback, gentle
  volume, pause / resume / mute / volume in the navigation, remembered choice
- Beautiful loading transition, staggered reveals, fully responsive, reduced-motion aware

## Develop

```bash
npm install
npm run dev      # http://localhost:5173
```

## Build & preview

```bash
npm run build    # tsc + vite build → dist/
npm run preview
```

> SE7ENX is an ongoing, local-first project — this portfolio is a visual presentation,
> not a production deploy.
