import { useEffect, useRef } from 'react';

/* ============================================================
   Architectural background — an abstract city shifting slowly
   behind the whole page. Canvas 2D, seeded, depth-layered.
   Elegant wireframe towers, illuminated windows, travelling light
   on outlines, faint connectors, slow-drifting particles.
   Fully static frame when reduced motion is preferred.
   ============================================================ */

/* ---------- seeded random ---------- */
function seeded(seed: number) {
  let s = seed % 233280;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/* ---------- scene model ---------- */
interface WindowsSpec {
  cols: number;
  rows: number;
  lit: { col: number; row: number; phase: number; speed: number }[];
}

interface TowerSpec {
  x: number; // center x (px, pre-parallax)
  w: number; // px
  h: number; // px
  top: number; // py — bottom - h
  alpha: number;
  parallax: number; // px factor for x/y parallax
  steps: number; // setback steps (stacked boxes)
  antenna: boolean;
  beacon: boolean;
  litRatio: number; // fraction of lit windows
  phase: number;
  windows: WindowsSpec | null;
  near: boolean; // foreground silhouette
}

interface ConnectorSpec {
  a: number; // tower index
  b: number;
  yFrac: number; // height fraction along the taller tower
  alpha: number;
}

interface ParticleSpec {
  x: number;
  y: number;
  size: number;
  alpha: number;
  vy: number;
  vx: number;
  phase: number;
  parallax: number;
}

interface SceneState {
  far: TowerSpec[];
  mid: TowerSpec[];
  near: TowerSpec[];
  connectors: ConnectorSpec[];
  particles: ParticleSpec[];
  featured: number; // index into mid (or -1)
  featuredPath: { x: number; y: number; len: number; }[] | null;
  featuredLen: number;
}

function towerPath(t: TowerSpec): { x: number; y: number }[] {
  // Perimeter: bottom-left -> top-left -> antenna -> top-right -> bottom-right
  const left = t.x - t.w / 2;
  const right = t.x + t.w / 2;
  const topY = t.top;
  const bottomY = t.top + t.h;
  const pts: { x: number; y: number }[] = [
    { x: left, y: bottomY },
    { x: left, y: topY },
  ];
  if (t.antenna) {
    const ax = t.x + (t.w * 0.16);
    pts.push({ x: ax, y: topY }, { x: ax, y: topY - t.h * 0.14 });
  }
  pts.push({ x: right, y: topY }, { x: right, y: bottomY });
  return pts;
}

function buildScene(width: number, height: number, rr: () => number): SceneState {
  const bottom = height + 2;
  const isSmall = width < 720;

  /* ---- far skyline ---- */
  const far: TowerSpec[] = [];
  const farCount = isSmall ? 12 : 22;
  for (let i = 0; i < farCount; i++) {
    const w = 24 + rr() * 46;
    const h = height * (0.08 + rr() * 0.18);
    far.push({
      x: -30 + (width + 60) * (i / Math.max(1, farCount - 1)) + (rr() - 0.5) * 30,
      w,
      h,
      top: bottom - h,
      alpha: 0.05 + rr() * 0.035,
      parallax: 6 + rr() * 4,
      steps: 0,
      antenna: false,
      beacon: false,
      litRatio: 0,
      phase: rr() * Math.PI * 2,
      windows: null,
      near: false,
    });
  }

  /* ---- mid towers: the architectural backbone ---- */
  const mid: TowerSpec[] = [];
  const midCount = isSmall ? 5 : 8;
  for (let i = 0; i < midCount; i++) {
    const w = 46 + rr() * 74;
    const h = height * (0.22 + rr() * 0.27);
    const x = width * (0.06 + (i / Math.max(1, midCount - 1)) * 0.88) + (rr() - 0.5) * (width * 0.09);
    const steps = rr() > 0.45 ? 2 : 1;
    const litRatio = 0.1 + rr() * 0.16;
    const cols = Math.max(2, Math.floor(w / 14));
    const rows = Math.max(4, Math.floor(h / 26));
    // lit windows
    const lit: WindowsSpec['lit'] = [];
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        if (rr() < litRatio) {
          lit.push({ col: c, row: r, phase: rr() * Math.PI * 2, speed: 0.35 + rr() * 0.85 });
        }
      }
    }
    mid.push({
      x,
      w,
      h,
      top: bottom - h,
      alpha: 0.09 + rr() * 0.075,
      parallax: 16 + rr() * 10,
      steps,
      antenna: rr() > 0.55,
      beacon: rr() > 0.62,
      litRatio,
      phase: rr() * Math.PI * 2,
      windows: { cols, rows, lit },
      near: false,
    });
  }

  /* ---- near silhouettes at the corners ---- */
  const near: TowerSpec[] = [];
  const nearCount = isSmall ? 2 : 3;
  const nearXs = isSmall ? [-0.14, 1.02] : [-0.1, 0.5, 1.12];
  for (let i = 0; i < nearCount; i++) {
    const w = 90 + rr() * 110;
    const h = height * (0.5 + rr() * 0.3);
    near.push({
      x: width * nearXs[i % nearXs.length],
      w,
      h,
      top: bottom - h,
      alpha: 0.05 + rr() * 0.028,
      parallax: 34 + rr() * 22,
      steps: 0,
      antenna: false,
      beacon: false,
      litRatio: 0,
      phase: rr() * Math.PI * 2,
      windows: null,
      near: true,
    });
  }

  /* ---- connectors: faint elevated lines between mid towers ---- */
  const connectors: ConnectorSpec[] = [];
  const connectorCandidate = mid.filter((_t, i) => i % 2 === 0);
  for (let i = 0; i < connectorCandidate.length - 1; i++) {
    if (rr() > 0.62) continue;
    const a = connectorCandidate[i];
    const b = connectorCandidate[i + 1];
    if (Math.abs(a.x - b.x) < 130) continue;
    connectors.push({
      a: mid.indexOf(a),
      b: mid.indexOf(b),
      yFrac: 0.28 + rr() * 0.42,
      alpha: 0.05 + rr() * 0.035,
    });
  }

  /* ---- slow dust particles ---- */
  const particles: ParticleSpec[] = [];
  const pCount = isSmall ? 26 : 48;
  for (let i = 0; i < pCount; i++) {
    particles.push({
      x: rr() * width,
      y: height * 0.12 + rr() * height * 0.85,
      size: 0.5 + rr() * 1.3,
      alpha: 0.05 + rr() * 0.14,
      vy: -(0.045 + rr() * 0.1),
      vx: (rr() - 0.5) * 0.09,
      phase: rr() * Math.PI * 2,
      parallax: 10 + rr() * 10,
    });
  }

  /* ---- featured tower: the one that carries travelling light ---- */
  const featured = mid.length ? Math.floor(mid.length * 0.38) : -1;

  return { far, mid, near, connectors, particles, featured, featuredPath: null, featuredLen: 0 };
}

/* ============================================================
   Component
   ============================================================ */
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
    let scene: SceneState | null = null;

    // pointer parallax state (lerped)
    let targetPX = 0.5;
    let targetPY = 0.5;
    let curPX = 0.5;
    let curPY = 0.5;
    const pointerActive = !reducedMotion && window.matchMedia('(pointer: fine)').matches;

    const offX = (p: number) => (curPX - 0.5) * p;
    const offY = (p: number) => (curPY - 0.5) * p * 0.45;

    const onPointerMove = (e: PointerEvent) => {
      targetPX = e.clientX / Math.max(1, width);
      targetPY = e.clientY / Math.max(1, height);
    };

    /* ---- drawing primitives ---- */

    const drawTower = (t: TowerSpec, time: number, isForeground: boolean) => {
      if (!t) return;
      const ox = offX(t.parallax);
      const oy = offY(t.parallax);
      const left = t.x - t.w / 2 + ox;
      const right = t.x + t.w / 2 + ox;
      const topY = t.top + oy;
      const bottomY = topY + t.h;
      const baseAlpha = t.alpha;

      ctx.save();
      // body outline
      ctx.strokeStyle = `rgba(255,255,255,${baseAlpha.toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.strokeRect(left, topY, t.w, t.h);

      // setback steps — stacked caps
      if (t.steps > 1) {
        const capH = Math.min(t.h * 0.14, 30);
        const capW = t.w * 0.62;
        ctx.strokeRect(t.x - capW / 2 + ox, topY - capH, capW, capH);
        if (t.steps > 2) {
          const cap2W = t.w * 0.42;
          const cap2H = Math.min(t.h * 0.1, 22);
          ctx.strokeRect(t.x - cap2W / 2 + ox, topY - capH - cap2H, cap2W, cap2H);
        }
      }

      // grid lines — faint horizontal bands
      ctx.strokeStyle = `rgba(255,255,255,${(baseAlpha * 0.55).toFixed(3)})`;
      const band = Math.max(26, t.h / 11);
      ctx.beginPath();
      for (let y = topY + band; y < bottomY - 4; y += band) {
        ctx.moveTo(left + 3, y);
        ctx.lineTo(right - 3, y);
      }
      ctx.stroke();

      // illuminated windows — soft breathing
      if (t.windows) {
        const winW = 3.4;
        const winH = 3.4;
        const winGapX = t.w / t.windows.cols;
        const winGapY = t.h / t.windows.rows;
        for (const w of t.windows.lit) {
          const wx = left + (w.col + 0.5) * winGapX - winW / 2;
          const wy = topY + (w.row + 0.5) * winGapY - winH / 2;
          const breathe = 0.5 + 0.5 * Math.sin(time * 0.0016 * w.speed + w.phase);
          const a = 0.16 + 0.62 * breathe * (isForeground ? 0.55 : 1);
          ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
          ctx.fillRect(wx, wy, winW, winH);
        }
      }

      // antenna + beacon
      if (t.antenna) {
        const ax = t.x + t.w * 0.16 + ox;
        ctx.strokeStyle = `rgba(255,255,255,${(baseAlpha * 1.4).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(ax, topY);
        ctx.lineTo(ax, topY - t.h * 0.14);
        ctx.stroke();
      }
      if (t.beacon) {
        const bx = t.x + t.w * 0.16 + ox;
        const by = topY - t.h * 0.14;
        const blink = Math.sin(time * 0.0022 + t.phase);
        const a = blink > 0.25 ? 0.85 : 0.14;
        ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(bx, by - 1.5, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const drawConnectors = (time: number) => {
      if (!scene) return;
      ctx.save();
      for (const c of scene.connectors) {
        const a = scene.mid[c.a];
        const b = scene.mid[c.b];
        if (!a || !b) continue;
        const yBase = Math.min(a.top + a.h * c.yFrac, b.top + b.h * c.yFrac);
        const ax = a.x + offX(a.parallax);
        const bx = b.x + offX(b.parallax);
        const oyA = offY(a.parallax);
        const oyB = offY(b.parallax);
        const left = Math.min(ax, bx);
        const right = Math.max(ax, bx);
        ctx.strokeStyle = `rgba(255,255,255,${c.alpha.toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(left, yBase + oyA);
        ctx.lineTo(right, yBase + oyB);
        ctx.stroke();

        // travelling pulse — soft line of light across the connection
        const len = Math.hypot(right - left, (yBase + oyB) - (yBase + oyA));
        const t = (time * 0.00016 + c.yFrac * 3.1) % 1;
        const px = left + (right - left) * t;
        const py = (yBase + oyA) + ((yBase + oyB) - (yBase + oyA)) * t;
        const fade = Math.sin(t * Math.PI);
        const trailLen = Math.min(len * 0.22, 120);
        const trailT = Math.max(0, t - trailLen / Math.max(1, len));
        const tx = left + (right - left) * trailT;
        const ty = (yBase + oyA) + ((yBase + oyB) - (yBase + oyA)) * trailT;
        const grad = ctx.createLinearGradient(tx, ty, px, py);
        grad.addColorStop(0, 'rgba(255,255,255,0)');
        grad.addColorStop(1, `rgba(255,255,255,${(0.5 * fade).toFixed(3)})`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(px, py);
        ctx.stroke();
        ctx.fillStyle = `rgba(255,255,255,${(0.75 * fade).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const drawParticles = (time: number) => {
      if (!scene) return;
      ctx.save();
      for (const p of scene.particles) {
        const twinkle = 0.6 + 0.4 * Math.sin(time * 0.0013 + p.phase);
        const ox = offX(p.parallax);
        const oy = offY(p.parallax);
        ctx.fillStyle = `rgba(255,255,255,${(p.alpha * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x + ox, p.y + oy, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const drawMist = () => {
      ctx.save();
      const grad = ctx.createLinearGradient(0, height * 0.62, 0, height);
      grad.addColorStop(0, 'rgba(6,6,6,0)');
      grad.addColorStop(0.55, 'rgba(6,6,6,0.18)');
      grad.addColorStop(1, 'rgba(6,6,6,0.55)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    };

    const drawFeaturedLight = (time: number) => {
      if (!scene) return;
      const t = scene.mid[scene.featured];
      if (!t) return;
      const ox = offX(t.parallax);
      const oy = offY(t.parallax);
      // perimeter points (same as towerPath, with offset)
      const pts = towerPath(t);
      for (let i = 0; i < pts.length; i++) {
        pts[i] = { x: pts[i].x + ox, y: pts[i].y + oy };
      }
      // accumulate lengths
      const segLengths: number[] = [];
      let total = 0;
      for (let i = 1; i < pts.length; i++) {
        const seg = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
        segLengths.push(seg);
        total += seg;
      }
      if (total === 0) return;
      const lastX = pts[pts.length - 1].x;
      const lastY = pts[pts.length - 1].y;
      // traveling head along perimeter (~9s loop)
      const cycle = 9000;
      const tPos = (((time % cycle) + cycle) % cycle) / cycle * total;
      // find current position along perimeter
      let acc = 0;
      let headX = lastX;
      let headY = lastY;
      for (let i = 0; i < segLengths.length; i++) {
        const seg = segLengths[i];
        if (tPos >= acc && tPos <= acc + seg) {
          const frac = (tPos - acc) / seg;
          headX = pts[i].x + (pts[i + 1].x - pts[i].x) * frac;
          headY = pts[i].y + (pts[i + 1].y - pts[i].y) * frac;
          break;
        }
        acc += seg;
      }
      // trail of light behind head (30% of perimeter)
      const trailLen = Math.min(total * 0.32, 260);
      const trailStart = Math.max(0, tPos - trailLen);
      const trailPts: { x: number; y: number }[] = [];
      // sample the perimeter from trailStart to tPos
      const step = Math.max(2, Math.floor((tPos - trailStart) / 14));
      for (let d = trailStart; d <= tPos; d += Math.max(3, step)) {
        let acc = 0;
        for (let i = 0; i < segLengths.length; i++) {
          const seg = segLengths[i];
          if (d >= acc && d <= acc + seg) {
            const frac = (d - acc) / seg;
            trailPts.push({
              x: pts[i].x + (pts[i + 1].x - pts[i].x) * frac,
              y: pts[i].y + (pts[i + 1].y - pts[i].y) * frac,
            });
            break;
          }
          acc += seg;
        }
      }
      if (trailPts.length < 2) return;
      ctx.save();
      for (let i = 1; i < trailPts.length; i++) {
        const p0 = trailPts[i - 1];
        const p1 = trailPts[i];
        const frac = i / trailPts.length;
        ctx.strokeStyle = `rgba(255,255,255,${(frac * 0.5).toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
      // bright head
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.beginPath();
      ctx.arc(headX, headY, 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.arc(headX, headY, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      if (!scene) return;

      // far skyline
      for (const t of scene.far) drawTower(t, time, false);
      // mid backbone
      for (const t of scene.mid) drawTower(t, time, false);
      // connectors
      drawConnectors(time);
      // featured travelling light
      drawFeaturedLight(time);
      // near silhouettes
      for (const t of scene.near) drawTower(t, time, true);
      // dust
      drawParticles(time);
      // mist
      drawMist();
    };

    const updateParticles = (time: number) => {
      if (!scene) return;
      for (const p of scene.particles) {
        p.y += p.vy;
        p.x += p.vx + Math.sin(time * 0.0006 + p.phase) * 0.055;
        if (p.y < -12 || p.x < -12 || p.x > width + 12) {
          p.x = Math.random() * width;
          p.y = height + 12;
        }
      }
    };

    const frame = (time: number) => {
      // smooth parallax toward pointer
      curPX = curPX + (targetPX - curPX) * 0.045;
      curPY = curPY + (targetPY - curPY) * 0.045;

      updateParticles(time);
      draw(time);

      if (running && !reducedMotion) {
        raf = requestAnimationFrame(frame);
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
      const isSmall = width < 720;
      const rr = seeded(isSmall ? 21 : 7);
      scene = buildScene(width, height, rr);
      if (reducedMotion) draw(1400);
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
    if (pointerActive) window.addEventListener('pointermove', onPointerMove, { passive: true });

    if (reducedMotion) {
      draw(1400);
    } else {
      raf = requestAnimationFrame(frame);
    }

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      if (pointerActive) window.removeEventListener('pointermove', onPointerMove);
    };
  }, [reducedMotion]);

  return <canvas ref={canvasRef} className="bg-canvas" aria-hidden="true" />;
}
