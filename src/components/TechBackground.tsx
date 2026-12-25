import { useEffect, useRef } from 'react';

/* ============================================================
   Living architectural background.
   Depth-layered abstract cityscape — far skyline, mid towers with
   breathing lit windows, near silhouettes, travelling light on the
   featured outline, faint elevated connectors with pulses, and slow
   ambient dust. Canvas 2D, seeded, parallaxed on fine pointers.
   Static frame when reduced motion is preferred.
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
interface WindowLit { col: number; row: number; phase: number; speed: number }

interface TowerSpec {
  x: number; // center x (px)
  w: number;
  h: number;
  top: number; // px — bottom edge is height (anchored to the bottom)
  alpha: number;
  parallax: number;
  steps: number;
  antenna: boolean;
  beacon: boolean;
  phase: number;
  windows: { cols: number; rows: number; lit: WindowLit[] } | null;
  near: boolean;
}

interface ConnectorSpec { a: number; b: number; yFrac: number; alpha: number }
interface ParticleSpec { x: number; y: number; size: number; alpha: number; vx: number; vy: number; phase: number; parallax: number }

interface SceneState {
  far: TowerSpec[];
  mid: TowerSpec[];
  near: TowerSpec[];
  connectors: ConnectorSpec[];
  particles: ParticleSpec[];
  featured: number;
}

function buildScene(width: number, height: number, rr: () => number): SceneState {
  const bottom = height + 2;
  const isSmall = width < 720;

  /* ---- far skyline ---- */
  const far: TowerSpec[] = [];
  const farCount = isSmall ? 13 : 24;
  for (let i = 0; i < farCount; i++) {
    const w = 22 + rr() * 46;
    const h = height * (0.1 + rr() * 0.16);
    far.push({
      x: -30 + (width + 60) * (i / Math.max(1, farCount - 1)) + (rr() - 0.5) * 34,
      w,
      h,
      top: bottom - h,
      alpha: 0.09 + rr() * 0.045,
      parallax: 7 + rr() * 4,
      steps: 0,
      antenna: false,
      beacon: false,
      phase: rr() * Math.PI * 2,
      windows: null,
      near: false,
    });
  }

  /* ---- mid towers: the backbone with lit windows ---- */
  const mid: TowerSpec[] = [];
  const midCount = isSmall ? 5 : 8;
  for (let i = 0; i < midCount; i++) {
    const w = 44 + rr() * 78;
    const h = height * (0.24 + rr() * 0.26);
    const x = width * (0.07 + (i / Math.max(1, midCount - 1)) * 0.86) + (rr() - 0.5) * (width * 0.1);
    const steps = rr() > 0.45 ? 2 : 1;
    const cols = Math.max(2, Math.floor(w / 17));
    const rows = Math.max(4, Math.floor(h / 24));
    const lit: WindowLit[] = [];
    const litRatio = 0.13 + rr() * 0.13;
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        if (rr() < litRatio) {
          lit.push({ col: c, row: r, phase: rr() * Math.PI * 2, speed: 0.5 + rr() * 1.15 });
        }
      }
    }
    mid.push({
      x, w, h,
      top: bottom - h,
      alpha: 0.15 + rr() * 0.085,
      parallax: 18 + rr() * 9,
      steps,
      antenna: rr() > 0.5,
      beacon: rr() > 0.55,
      phase: rr() * Math.PI * 2,
      windows: { cols, rows, lit },
      near: false,
    });
  }

  /* ---- near silhouettes at the corners ---- */
  const near: TowerSpec[] = [];
  const nearXs = isSmall ? [-0.13, 1.05] : [-0.11, 0.46, 1.13];
  const nearCount = isSmall ? 2 : 3;
  for (let i = 0; i < nearCount; i++) {
    const w = 100 + rr() * 120;
    const h = height * (0.46 + rr() * 0.3);
    near.push({
      x: width * nearXs[i % nearXs.length],
      w, h,
      top: bottom - h,
      alpha: 0.06 + rr() * 0.035,
      parallax: 38 + rr() * 22,
      steps: 0,
      antenna: false,
      beacon: false,
      phase: rr() * Math.PI * 2,
      windows: null,
      near: true,
    });
  }

  /* ---- connectors ---- */
  const connectors: ConnectorSpec[] = [];
  const midEven = mid.filter((_t, i) => i % 2 === 0);
  for (let i = 0; i < midEven.length - 1; i++) {
    if (rr() > 0.68) continue;
    const a = midEven[i];
    const b = midEven[i + 1];
    if (Math.abs(a.x - b.x) < 120) continue;
    connectors.push({
      a: mid.indexOf(a),
      b: mid.indexOf(b),
      yFrac: 0.3 + rr() * 0.38,
      alpha: 0.1 + rr() * 0.05,
    });
  }

  /* ---- ambient particles ---- */
  const particles: ParticleSpec[] = [];
  const pCount = isSmall ? 40 : 86;
  for (let i = 0; i < pCount; i++) {
    particles.push({
      x: rr() * width,
      y: height * 0.08 + rr() * height * 0.88,
      size: 0.9 + rr() * 1.6,
      alpha: 0.14 + rr() * 0.18,
      vx: (rr() - 0.5) * 0.12,
      vy: -(0.05 + rr() * 0.12),
      phase: rr() * Math.PI * 2,
      parallax: 11 + rr() * 11,
    });
  }

  /* ---- featured tower ---- */
  const featured = mid.length ? Math.floor(mid.length * 0.4) : -1;

  return { far, mid, near, connectors, particles, featured };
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

    // pointer parallax state (lerped) — fine pointers only
    let targetPX = 0.5;
    let targetPY = 0.5;
    let curPX = 0.5;
    let curPY = 0.5;
    const pointerActive = !reducedMotion && window.matchMedia('(pointer: fine)').matches;

    const offX = (p: number) => (curPX - 0.5) * p;
    const offY = (p: number) => (curPY - 0.5) * p * 0.45;
    const breatheY = (phase: number, amp: number, time: number) => Math.sin(time * 0.00082 + phase) * amp;

    const onPointerMove = (e: PointerEvent) => {
      targetPX = e.clientX / Math.max(1, width);
      targetPY = e.clientY / Math.max(1, height);
    };

    /* ---- drawing primitives ---- */
    const drawTower = (t: TowerSpec, time: number, animate: boolean) => {
      const ox = offX(t.parallax);
      const amp = t.near ? 6 : 5;
      const oy = offY(t.parallax) + (animate ? breatheY(t.phase, amp, time) : 0);
      const left = t.x - t.w / 2 + ox;
      const right = t.x + t.w / 2 + ox;
      const topY = t.top + oy;
      const bottomY = topY + t.h;

      ctx.save();
      // setback steps — stacked caps on the top
      if (t.steps > 1) {
        const capH = Math.min(t.h * 0.14, 32);
        const capW = t.w * 0.64;
        ctx.strokeStyle = `rgba(255,255,255,${t.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.strokeRect(t.x - capW / 2 + ox, topY - capH, capW, capH);
        if (t.steps > 2) {
          const cap2W = t.w * 0.42;
          const cap2H = Math.min(t.h * 0.1, 22);
          ctx.strokeRect(t.x - cap2W / 2 + ox, topY - capH - cap2H, cap2W, cap2H);
        }
      }

      // body outline
      ctx.strokeStyle = `rgba(255,255,255,${t.alpha.toFixed(3)})`;
      ctx.lineWidth = t.near ? 1.1 : 1.25;
      ctx.strokeRect(left, topY, t.w, t.h);

      // faint horizontal bands
      ctx.strokeStyle = `rgba(255,255,255,${(t.alpha * 0.42).toFixed(3)})`;
      ctx.lineWidth = 1;
      const band = Math.max(28, t.h / 11);
      ctx.beginPath();
      for (let y = topY + band; y < bottomY - 4; y += band) {
        ctx.moveTo(left + 3, y);
        ctx.lineTo(right - 3, y);
      }
      ctx.stroke();

      // illuminated windows — breathing glow
      if (t.windows) {
        const winW = 4.2;
        const winH = 4.2;
        const gapX = t.w / t.windows.cols;
        const gapY = t.h / t.windows.rows;
        for (const w of t.windows.lit) {
          const wx = left + (w.col + 0.5) * gapX - winW / 2;
          const wy = topY + (w.row + 0.5) * gapY - winH / 2;
          const breathe = Math.sin(time * 0.0021 * w.speed + w.phase);
          const a = 0.32 + 0.58 * (0.5 + 0.5 * breathe);
          ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
          ctx.fillRect(wx, wy, winW, winH);
        }
      }

      // antenna + beacon
      if (t.antenna) {
        const ax = t.x + t.w * 0.14 + ox;
        ctx.strokeStyle = `rgba(255,255,255,${(t.alpha * 1.5).toFixed(3)})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(ax, topY);
        ctx.lineTo(ax, topY - t.h * 0.16);
        ctx.stroke();
      }
      if (t.beacon) {
        const bx = t.x + t.w * 0.14 + ox;
        const by = topY - t.h * 0.16;
        const blink = Math.sin(time * 0.0024 + t.phase);
        const a = blink > 0.3 ? 0.95 : 0.16;
        ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(bx, by - 1.6, 1.8, 0, Math.PI * 2);
        ctx.fill();
        if (blink > 0.3) {
          ctx.fillStyle = 'rgba(255,255,255,0.2)';
          ctx.beginPath();
          ctx.arc(bx, by - 1.6, 5, 0, Math.PI * 2);
          ctx.fill();
        }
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
        const oyA = offY(a.parallax) + breatheY(a.phase, 5, time);
        const oyB = offY(b.parallax) + breatheY(b.phase, 5, time);
        const left = Math.min(ax, bx);
        const right = Math.max(ax, bx);
        const fy = (ax === left ? oyA : oyB);
        const ny = (ax === right ? oyA : oyB);
        const topLine = yBase + fy;
        const botLine = yBase + ny;
        ctx.strokeStyle = `rgba(255,255,255,${c.alpha.toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(left, topLine);
        ctx.lineTo(right, botLine);
        ctx.stroke();

        // travelling pulse — a small comet of light
        const len = Math.hypot(right - left, botLine - topLine);
        const t = (time * 0.00022 + c.yFrac * 3.7) % 1;
        const fade = Math.sin(t * Math.PI);
        const px = left + (right - left) * t;
        const py = topLine + (botLine - topLine) * t;
        const trailLen = Math.min(len * 0.26, 190);
        const trailT = Math.max(0, t - trailLen / Math.max(1, len));
        const tx = left + (right - left) * trailT;
        const ty = topLine + (botLine - topLine) * trailT;
        const grad = ctx.createLinearGradient(tx, ty, px, py);
        grad.addColorStop(0, 'rgba(255,255,255,0)');
        grad.addColorStop(1, `rgba(255,255,255,${(0.62 * fade).toFixed(3)})`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(px, py);
        ctx.stroke();
        ctx.fillStyle = `rgba(255,255,255,${(0.9 * fade).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const drawParticles = (time: number) => {
      if (!scene) return;
      ctx.save();
      for (const p of scene.particles) {
        const twinkle = 0.62 + 0.38 * Math.sin(time * 0.0015 + p.phase);
        const ox = offX(p.parallax);
        const oy = offY(p.parallax);
        ctx.fillStyle = `rgba(255,255,255,${(p.alpha * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x + ox, p.y + oy, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const drawFeaturedLight = (time: number) => {
      if (!scene) return;
      const t = scene.mid[scene.featured];
      if (!t) return;
      const ox = offX(t.parallax);
      const oy = offY(t.parallax) + breatheY(t.phase, 5, time);
      // perimeter points: bottom-left -> top-left -> antenna -> top-right -> bottom-right
      const left = t.x - t.w / 2 + ox;
      const right = t.x + t.w / 2 + ox;
      const topY = t.top + oy;
      const bottomY = height + 2 + oy;
      const pts: { x: number; y: number }[] = [
        { x: left, y: bottomY },
        { x: left, y: topY },
      ];
      if (t.antenna) {
        const ax = t.x + t.w * 0.14 + ox;
        pts.push({ x: ax, y: topY }, { x: ax, y: topY - t.h * 0.16 });
      }
      pts.push({ x: right, y: topY }, { x: right, y: bottomY });

      // perimeter walk
      const segLengths: number[] = [];
      let total = 0;
      for (let i = 1; i < pts.length; i++) {
        const seg = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
        segLengths.push(seg);
        total += seg;
      }
      if (total === 0) return;

      const cycle = 8500;
      const tPos = ((((time % cycle) + cycle) % cycle) / cycle) * total;

      // current head position
      let acc = 0;
      let headX = pts[pts.length - 1].x;
      let headY = pts[pts.length - 1].y;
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

      // trail: last ~34% of the perimeter behind the head
      const trailLen = Math.min(total * 0.34, 330);
      const trailStart = Math.max(0, tPos - trailLen);
      const trailPts: { x: number; y: number }[] = [];
      const step = Math.max(3, Math.floor((tPos - trailStart) / 26));
      for (let d = trailStart; d <= tPos; d += step) {
        let a2 = 0;
        for (let i = 0; i < segLengths.length; i++) {
          const seg = segLengths[i];
          if (d >= a2 && d <= a2 + seg) {
            const frac = (d - a2) / seg;
            trailPts.push({
              x: pts[i].x + (pts[i + 1].x - pts[i].x) * frac,
              y: pts[i].y + (pts[i + 1].y - pts[i].y) * frac,
            });
            break;
          }
          a2 += seg;
        }
      }

      if (trailPts.length >= 2) {
        ctx.save();
        for (let i = 1; i < trailPts.length; i++) {
          const p0 = trailPts[i - 1];
          const p1 = trailPts[i];
          const frac = i / trailPts.length;
          ctx.strokeStyle = `rgba(255,255,255,${(0.12 + 0.72 * frac).toFixed(3)})`;
          ctx.lineWidth = 1.6 + 1.4 * frac;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(255,255,255,0.95)';
        ctx.beginPath();
        ctx.arc(headX, headY, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.26)';
        ctx.beginPath();
        ctx.arc(headX, headY, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    const drawAtmosphere = () => {
      ctx.save();
      // faint sky gradient — depth at the top
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, 'rgba(6,6,6,0.85)');
      sky.addColorStop(0.42, 'rgba(6,6,6,0.25)');
      sky.addColorStop(1, 'rgba(6,6,6,0)');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      // soft moon glow — small, off-center, cinematic
      const moonX = width * 0.78;
      const moonY = height * 0.14;
      const moon = ctx.createRadialGradient(moonX, moonY, 0, moonX, moonY, Math.min(width, height) * 0.34);
      moon.addColorStop(0, 'rgba(255,255,255,0.085)');
      moon.addColorStop(0.42, 'rgba(255,255,255,0.028)');
      moon.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = moon;
      ctx.fillRect(0, 0, width, height);

      // air haze — a thin horizontal band just above the horizon
      const haze = ctx.createLinearGradient(0, height * 0.36, 0, height * 0.62);
      haze.addColorStop(0, 'rgba(255,255,255,0)');
      haze.addColorStop(0.55, 'rgba(255,255,255,0.022)');
      haze.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, width, height);

      // city glow — soft light scatter rising from the horizon
      const glow = ctx.createRadialGradient(width * 0.5, height * 0.94, 0, width * 0.5, height * 0.94, height * 0.62);
      glow.addColorStop(0, 'rgba(255,255,255,0.075)');
      glow.addColorStop(0.45, 'rgba(255,255,255,0.022)');
      glow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    };

    const drawMist = () => {
      ctx.save();
      const grad = ctx.createLinearGradient(0, height * 0.62, 0, height);
      grad.addColorStop(0, 'rgba(6,6,6,0)');
      grad.addColorStop(0.55, 'rgba(6,6,6,0.14)');
      grad.addColorStop(1, 'rgba(6,6,6,0.4)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    };

    const draw = (time: number, animate: boolean) => {
      if (!scene) return;
      ctx.clearRect(0, 0, width, height);
      drawAtmosphere();
      for (const t of scene.far) drawTower(t, time, false);
      for (const t of scene.mid) drawTower(t, time, animate);
      drawConnectors(time);
      if (animate) drawFeaturedLight(time);
      for (const t of scene.near) drawTower(t, time, animate);
      drawParticles(time);
      drawMist();
    };

    const frame = (time: number) => {
      curPX += (targetPX - curPX) * 0.045;
      curPY += (targetPY - curPY) * 0.045;

      // ambient particles drift upward and wrap
      if (scene) {
        for (const p of scene.particles) {
          p.y += p.vy;
          p.x += p.vx + Math.sin(time * 0.00055 + p.phase) * 0.07;
          if (p.y < -14 || p.x < -14 || p.x > width + 14) {
            p.x = Math.random() * width;
            p.y = height + 12;
          }
        }
      }

      draw(time, true);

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
      if (reducedMotion) draw(1400, false);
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
      draw(1400, false);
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
