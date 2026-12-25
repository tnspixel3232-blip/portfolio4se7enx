import { useEffect, useRef } from 'react';

interface CircuitTrace {
  points: { x: number; y: number }[];
  pulse: number;
  speed: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

interface Node {
  x: number;
  y: number;
  r: number;
  twinkle: number;
}

interface Link {
  a: number;
  b: number;
  pulseT: number; // 0..1 progress of the pulse traveling along the link
  speed: number;
}

interface GlyphColumn {
  x: number;
  chars: string[];
  y: number;
  speed: number;
  alpha: number;
}

interface Tower {
  x: number;
  w: number;
  h: number;
  windows: number;
  alpha: number;
  speed: number;
  offset: number;
}

const GLYPHS = '01<>[]{}#*+=/=:;·—~';

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/**
 * Animated, monochrome smart-home environment.
 * Circuit traces, interconnected network nodes with traveling pulses,
 * drifting particles, code glyphs, a faint grid and architectural outlines.
 * Calm, low-contrast, elegant — static frame when reduced motion is preferred.
 */
export default function TechBackground({ reducedMotion }: { reducedMotion: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let raf = 0;
    let running = true;

    let traces: CircuitTrace[] = [];
    let particles: Particle[] = [];
    let nodes: Node[] = [];
    let links: Link[] = [];
    let glyphs: GlyphColumn[] = [];
    let towers: Tower[] = [];

    const buildScene = () => {
      const rr = seededRandom(7);

      // Circuit traces — orthogonal paths with bright pulses
      traces = [];
      const traceCount = Math.max(6, Math.floor(width / 240));
      for (let i = 0; i < traceCount; i++) {
        const pts: { x: number; y: number }[] = [];
        let x = rr() * width;
        let y = rr() * height * 0.9;
        pts.push({ x, y });
        let horizontal = rr() > 0.5;
        const segments = 3 + Math.floor(rr() * 4);
        for (let sIdx = 0; sIdx < segments; sIdx++) {
          const len = 70 + rr() * 190;
          if (horizontal) {
            x += (rr() > 0.5 ? 1 : -1) * len;
          } else {
            y += (rr() > 0.5 ? 1 : -1) * len;
          }
          pts.push({ x, y });
          horizontal = !horizontal;
        }
        traces.push({ points: pts, pulse: rr(), speed: 0.00011 + rr() * 0.0002 });
      }

      // Particles
      particles = [];
      const particleCount = Math.min(64, Math.max(26, Math.floor((width * height) / 27000)));
      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: rr() * width,
          y: rr() * height,
          vx: (rr() - 0.5) * 0.15,
          vy: -0.045 - rr() * 0.2,
          size: 0.6 + rr() * 1.6,
          alpha: 0.1 + rr() * 0.38,
        });
      }

      // Network nodes + links with travelling pulses
      nodes = [];
      const nodeCount = Math.max(9, Math.floor(width / 170));
      for (let i = 0; i < nodeCount; i++) {
        nodes.push({ x: rr() * width, y: rr() * height, r: 1.1 + rr() * 1.9, twinkle: rr() * Math.PI * 2 });
      }
      links = [];
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
          if (d < 230) {
            links.push({ a: i, b: j, pulseT: rr(), speed: 0.00006 + rr() * 0.00012 });
          }
        }
      }

      // Glyph columns
      glyphs = [];
      const colCount = Math.max(4, Math.floor(width / 330));
      for (let i = 0; i < colCount; i++) {
        const chars: string[] = [];
        for (let c = 0; c < 12; c++) chars.push(GLYPHS[Math.floor(rr() * GLYPHS.length)]);
        glyphs.push({
          x: 40 + rr() * (width - 80),
          chars,
          y: rr() * -160,
          speed: 0.1 + rr() * 0.24,
          alpha: 0.04 + rr() * 0.05,
        });
      }

      // Architectural outlines — faint wireframe towers at the bottom
      towers = [];
      const archCount = Math.max(3, Math.floor(width / 480));
      for (let i = 0; i < archCount; i++) {
        towers.push({
          x: 60 + rr() * (width - 120),
          w: 36 + rr() * 46,
          h: 46 + rr() * 96,
          windows: 3 + Math.floor(rr() * 4) * 2,
          alpha: 0.028 + rr() * 0.05,
          speed: 0.00004 + rr() * 0.00008,
          offset: rr() * Math.PI * 2,
        });
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildScene();
      if (reducedMotion) drawStaticFrame();
    };

    // ---- drawing helpers ----
    const drawGrid = () => {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.028)';
      ctx.lineWidth = 1;
      const cell = 88;
      ctx.beginPath();
      for (let x = 0.5; x < width; x += cell) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = 0.5; y < height; y += cell) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();
      ctx.restore();
    };

    const drawTraces = (time: number) => {
      ctx.save();
      ctx.lineWidth = 1.1;
      for (const t of traces) {
        ctx.strokeStyle = 'rgba(255,255,255,0.06)';
        ctx.beginPath();
        t.points.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();

        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        for (const p of t.points) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }

        let total = 0;
        const segLen: number[] = [];
        for (let i = 1; i < t.points.length; i++) {
          const d = Math.hypot(t.points[i].x - t.points[i - 1].x, t.points[i].y - t.points[i - 1].y);
          segLen.push(d);
          total += d;
        }
        if (total === 0) continue;
        const head = (time * t.speed + t.pulse * total) % total;
        const trail = Math.min(110, total * 0.5);
        let travelled = 0;

        for (let i = 1; i < t.points.length; i++) {
          const seg = segLen[i - 1];
          const segStart = travelled;
          travelled += seg;
          if (head < segStart || head > travelled) continue;

          const frac = (head - segStart) / seg;
          const hx = t.points[i - 1].x + (t.points[i].x - t.points[i - 1].x) * frac;
          const hy = t.points[i - 1].y + (t.points[i].y - t.points[i - 1].y) * frac;

          ctx.fillStyle = 'rgba(255,255,255,0.8)';
          ctx.beginPath();
          ctx.arc(hx, hy, 1.7, 0, Math.PI * 2);
          ctx.fill();

          const fromX = t.points[i - 1].x;
          const fromY = t.points[i - 1].y;
          const toX = t.points[i].x;
          const toY = t.points[i].y;
          const trailStart = Math.max(0, head - trail);
          const fracStart = (trailStart - segStart) / seg;
          const sx = fromX + (toX - fromX) * Math.max(0, fracStart);
          const sy = fromY + (toY - fromY) * Math.max(0, fracStart);
          const grad = ctx.createLinearGradient(sx, sy, hx, hy);
          grad.addColorStop(0, 'rgba(255,255,255,0)');
          grad.addColorStop(1, 'rgba(255,255,255,0.45)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(hx, hy);
          ctx.stroke();
          ctx.lineWidth = 1.1;
        }
      }
      ctx.restore();
    };

    const drawNetwork = (time: number) => {
      ctx.save();
      for (const link of links) {
        const n1 = nodes[link.a];
        const n2 = nodes[link.b];
        const shimmer = 0.045 + 0.032 * Math.sin(time * 0.0008 + n1.twinkle);
        ctx.strokeStyle = `rgba(255,255,255,${shimmer.toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(n1.x, n1.y);
        ctx.lineTo(n2.x, n2.y);
        ctx.stroke();

        // soft light pulse travelling along the link
        const t = (time * link.speed + link.pulseT) % 1;
        const px = n1.x + (n2.x - n1.x) * t;
        const py = n1.y + (n2.y - n1.y) * t;
        const fade = Math.sin(t * Math.PI); // fade in/out at ends
        ctx.fillStyle = `rgba(255,255,255,${(0.55 * fade).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, 1.6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(255,255,255,${(0.22 * fade).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, 4.4, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const n of nodes) {
        const tw = 0.3 + 0.22 * Math.sin(time * 0.0011 + n.twinkle);
        ctx.fillStyle = `rgba(255,255,255,${(tw * 0.6).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r * 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(255,255,255,${tw.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const drawGlyphs = (time: number) => {
      ctx.save();
      ctx.font = '12px "JetBrains Mono", ui-monospace, Menlo, monospace';
      ctx.textAlign = 'left';
      for (const col of glyphs) {
        const offset = (time * col.speed * 0.012) % (col.chars.length * 22);
        for (let i = 0; i < col.chars.length; i++) {
          const y = col.y + i * 22 + offset;
          if (y > -40 && y < height + 20) {
            ctx.fillStyle = `rgba(255,255,255,${col.alpha})`;
            ctx.fillText(col.chars[(i + Math.floor(time * 0.00006)) % col.chars.length], col.x, y);
          }
        }
      }
      ctx.restore();
    };

    const drawParticles = (time: number) => {
      ctx.save();
      for (const p of particles) {
        const tw = 0.55 + 0.45 * Math.sin(time * 0.0016 + p.x * 0.05);
        ctx.fillStyle = `rgba(255,255,255,${(p.alpha * tw).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const drawArchitecture = (time: number) => {
      ctx.save();
      for (const t of towers) {
        const drift = Math.sin(time * t.speed * 0.9 + t.offset) * 6;
        const baseY = height + 20;
        const topY = baseY - t.h + drift;
        const left = t.x - t.w / 2;

        ctx.strokeStyle = `rgba(255,255,255,${t.alpha + 0.03})`;
        ctx.lineWidth = 1;
        ctx.strokeRect(left, topY, t.w, t.h);

        // small windows
        ctx.fillStyle = `rgba(255,255,255,${t.alpha + 0.028})`;
        const rows = Math.max(2, Math.floor(t.h / 18));
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < t.windows; c++) {
            const wx = left + 6 + (c * (t.w - 12)) / Math.max(1, t.windows - 1 || 1);
            const wy = topY + 8 + r * 16;
            if (wy < baseY - 6) ctx.fillRect(wx, wy, 2.4, 2.4);
          }
        }

        // antenna
        ctx.strokeStyle = `rgba(255,255,255,${t.alpha})`;
        ctx.beginPath();
        ctx.moveTo(t.x, topY);
        ctx.lineTo(t.x, topY - 12);
        ctx.stroke();
        ctx.fillStyle = `rgba(255,255,255,${(t.alpha + 0.08).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(t.x, topY - 13.5, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const drawScanline = (time: number) => {
      const span = height + 260;
      const y = ((time * 0.04) % span) - 130;
      const grad = ctx.createLinearGradient(0, y - 46, 0, y + 46);
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(0.5, 'rgba(255,255,255,0.045)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, y - 46, width, 92);
    };

    const drawStaticFrame = () => {
      ctx.clearRect(0, 0, width, height);
      drawGrid();
      drawGlyphs(1200);
      drawTraces(1200);
      drawNetwork(1200);
      drawParticles(1200);
      drawArchitecture(1200);
      drawScanline(1200);
    };

    const frame = (time: number) => {
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10 || p.x < -10 || p.x > width + 10) {
          p.x = Math.random() * width;
          p.y = height + 10;
        }
      }

      ctx.clearRect(0, 0, width, height);
      drawGrid();
      drawGlyphs(time);
      drawTraces(time);
      drawNetwork(time);
      drawParticles(time);
      drawArchitecture(time);
      drawScanline(time);

      if (running && !reducedMotion) {
        raf = requestAnimationFrame(frame);
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else {
        running = true;
        if (!reducedMotion) {
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(frame);
        }
      }
    };

    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);

    if (reducedMotion) {
      drawStaticFrame();
    } else {
      raf = requestAnimationFrame(frame);
    }

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [reducedMotion]);

  return <canvas ref={canvasRef} className="bg-canvas" aria-hidden="true" />;
}
