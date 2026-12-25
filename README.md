# Abdelkhalek Mammeri — IoT & Smart Building Engineer

A single-page, monochrome, interactive portfolio featuring a 3D smart-hotel digital twin that
visualizes the possibilities of **SE7ENX** — an experimental, local-first smart-building
platform (IoT · embedded systems · industrial automation · intelligent spaces).

## Stack

- **React 18 + TypeScript** (Vite)
- **Three.js / @react-three/fiber / @react-three/drei** — interactive 3D hotel
- **Custom canvas background** — animated circuit traces, network nodes, particles, code glyphs

## Features

- Hero with identity + CTA · minimal glass navbar (smooth scroll)
- Interactive 3D smart hotel: orbit / zoom / click rooms · camera transitions · highlighted
  rooms · dynamic info panel with simulated SE7ENX previews
- SE7ENX introduction · About · Contact (email / LinkedIn / GitHub / YouTube / Facebook)
- Responsive, keyboard-friendly (room chips, ESC, focus states), reduced-motion aware,
  WebGL fallback, loading state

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

> The hotel is a visual representation of the possibilities of SE7ENX — not a production
> deploy. All 3D previews are labelled simulations.
