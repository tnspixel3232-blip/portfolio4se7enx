import { useEffect, useRef } from 'react';

interface CircuitTrace {
  points: { x: number; y: number }[];
  pulse: number; // 0..1 progress of the bright pulse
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

interface GlyphColumn {
  x: number;
  chars: string[];
  y: number;
  speed: number;
  alpha: number;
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
 * Animated, monochrome, technology-inspired background.
 * Circuit traces, code glyphs, network nodes and particles.
 * Elegant and low-contrast; renders a single static frame when reduced motion is preferred.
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

    const rand = seededRandom(42);

    // ---- build scene ----
    let traces: CircuitTrace[] = [];
    let particles: Particle[] = [];
    let nodes: Node[] = [];
    let links: [number, number][] = [];
    let glyphs: GlyphColumn[] = [];

    const buildScene = () => {
      const rr = seededRandom(42); // deterministic layout per resize

      // Circuit traces — orthogonal paths
      traces = [];
      const traceCount = Math.max(7, Math.floor(width / 220));
      for (let i = 0; i < traceCount; i++) {
        const pts: { x: number; y: number }[] = [];
        let x = rr() * width;
        let y = rr() * height;
        pts.push({ x, y });
        let horizontal = rr() > 0.5;
        const segments = 3 + Math.floor(rr() * 4);
        for (let s = 0; s < segments; s++) {
          const len = 60 + rr() * 180;
          if (horizontal) {
            x += (rr() > 0.5 ? 1 : -1) * len;
          } else {
            y += (rr() > 0.5 ? 1 : -1) * len;
          }
          pts.push({ x, y });
          horizontal = !horizontal;
        }
        traces.push({
          points: pts,
          pulse: rr(),
          speed: 0.00012 + rr() * 0.00022,
        });
      }

      // Particles
      particles = [];
      const particleCount = Math.min(70, Math.max(28, Math.floor((width * height) / 26000)));
      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: rr() * width,
          y: rr() * height,
          vx: (rr() - 0.5) * 0.16,
          vy: -0.05 - rr() * 0.22,
          size: 0.6 + rr() * 1.7,
          alpha: 0.12 + rr() * 0.4,
        });
      }

      // Network nodes + links
      nodes = [];
      const nodeCount = Math.max(8, Math.floor(width / 190));
      for (let i = 0; i < nodeCount; i++) {
        nodes.push({ x: rr() * width, y: rr() * height, r: 1.1 + rr() * 1.7, twinkle: rr() * Math.PI * 2 });
      }
      links = [];
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const d = Math.hypot(dx, dy);
          if (d < 220) links.push([i, j]);
        }
      }

      // Glyph columns
      glyphs = [];
      const colCount = Math.max(4, Math.floor(width / 320));
      for (let i = 0; i < colCount; i++) {
        const chars: string[] = [];
        for (let c = 0; c < 14; c++) chars.push(GLYPHS[Math.floor(rr() * GLYPHS.length)]);
        glyphs.push({
          x: 40 + rr() * (width - 80),
          chars,
          y: rr() * -200,
          speed: 0.12 + rr() * 0.28,
          alpha: 0.045 + rr() * 0.05,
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
      ctx.strokeStyle = 'rgba(255,255,255,0.035)';
      ctx.lineWidth = 1;
      const cell = 84;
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
        // dim path
        ctx.strokeStyle = 'rgba(255,255,255,0.07)';
        ctx.beginPath();
        t.points.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();

        // joint dots
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        for (const p of t.points) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }

        // traversing pulse along the path
        let total = 0;
        const segLen: number[] = [];
        for (let i = 1; i < t.points.length; i++) {
          const d = Math.hypot(t.points[i].x - t.points[i - 1].x, t.points[i].y - t.points[i - 1].y);
          segLen.push(d);
          total += d;
        }
        if (total === 0) continue;
        const head = (time * t.speed + t.pulse * total) % total;
        const trail = Math.min(120, total * 0.5);
        let travelled = 0;

        for (let i = 1; i < t.points.length; i++) {
          const seg = segLen[i - 1];
          const segStart = travelled;
          travelled += seg;
          if (head < segStart || head > travelled) continue;

          const frac = (head - segStart) / seg;
          const hx = t.points[i - 1].x + (t.points[i].x - t.points[i - 1].x) * frac;
          const hy = t.points[i - 1].y + (t.points[i].y - t.points[i - 1].y) * frac;

          // bright head
          ctx.fillStyle = 'rgba(255,255,255,0.85)';
          ctx.beginPath();
          ctx.arc(hx, hy, 1.9, 0, Math.PI * 2);
          ctx.fill();

          // gradient trail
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
          grad.addColorStop(1, 'rgba(255,255,255,0.5)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.6;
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
      ctx.lineWidth = 1;
      for (const [a, b] of links) {
        const n1 = nodes[a];
        const n2 = nodes[b];
        const shimmer = 0.05 + 0.035 * Math.sin(time * 0.0009 + n1.twinkle);
        ctx.strokeStyle = `rgba(255,255,255,${shimmer.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(n1.x, n1.y);
        ctx.lineTo(n2.x, n2.y);
        ctx.stroke();
      }
      for (const n of nodes) {
        const tw = 0.25 + 0.2 * Math.sin(time * 0.0011 + n.twinkle);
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
        // drift down slowly over time
        const offset = (time * col.speed * 0.014) % (col.chars.length * 22);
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

    const drawScanline = (time: number) => {
      const span = height + 260;
      const y = ((time * 0.045) % span) - 130;
      const grad = ctx.createLinearGradient(0, y - 46, 0, y + 46);
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(0.5, 'rgba(255,255,255,0.055)');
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
      drawScanline(1200);
    };

    const frame = (time: number) => {
      // movement
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10 || p.x < -10 || p.x > width + 10) {
          p.x = rand() * width;
          p.y = height + 10;
        }
      }

      ctx.clearRect(0, 0, width, height);
      drawGrid();
      drawGlyphs(time);
      drawTraces(time);
      drawNetwork(time);
      drawParticles(time);
      drawScanline(time);

      // faint vignette handled by .bg-veil overlay

      if (running && !reducedMotion) {
        raf = requestAnimationFrame(frame);
      }
    };

    resize();
    window.addEventListener('resize', resize);

    if (reducedMotion) {
      // single static frame
      drawStaticFrame();
    } else {
      raf = requestAnimationFrame(frame);
    }

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  return <canvas ref={canvasRef} className="bg-canvas" aria-hidden="true" />;
}
