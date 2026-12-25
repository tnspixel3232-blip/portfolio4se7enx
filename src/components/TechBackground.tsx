import { useEffect, useRef } from 'react';

/* ============================================================
   Cinematic architectural background — a slow drone shot through
   a real black-and-white city.

   Each photograph has its own continuous camera animation (pan,
   zoom, vertical drift and a slight rotation). The fixed layer
   adds pointer/scroll parallax and perspective, while the scene
   crossfades use an opaque incoming plate over the outgoing one so
   there is never a dark gap. A lightweight canvas adds restrained
   light reflections, haze and floating dust. Reduced motion shows
   one still photographic frame.
   ============================================================ */

// Grayscale source luminance is measured from the shipped photographs.
// The pale facade uses dark type; the darker scenes use light type.
const PHOTOS = [
  { src: './bg-city-skyline.jpg', depth: 14, luminance: 0.542 },
  { src: './bg-glass-tower.jpg', depth: 26, luminance: 0.474 },
  { src: './bg-facade.jpg', depth: 40, luminance: 0.683 },
  { src: './bg-night-skyline.jpg', depth: 20, luminance: 0.255 },
] as const;

const isLightScene = (index: number) => PHOTOS[index].luminance >= 0.6;

const HOLD_MS = 10000;
const FADE_MS = 4500;
const SEGMENT_MS = HOLD_MS + FADE_MS;
const STATIC_SCALE = 1.24;

function seeded(seed: number) {
  let s = seed % 233280;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

interface Particle {
  x: number;
  y: number;
  r: number;
  alpha: number;
  vx: number;
  vy: number;
  phase: number;
  depth: number;
}

export default function TechBackground({ reducedMotion }: { reducedMotion: boolean }) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const darkVeilRef = useRef<HTMLDivElement | null>(null);
  const lightVeilRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const darkVeil = darkVeilRef.current;
    const lightVeil = lightVeilRef.current;
    if (!root || !canvas || !darkVeil || !lightVeil) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const layers = Array.from(root.querySelectorAll<HTMLElement>('.bg-photo-layer'));
    const images = layers.map((layer) => layer.querySelector<HTMLImageElement>('img'));
    const count = layers.length;
    if (!count) return;

    let width = 0;
    let height = 0;
    let maxScroll = 1;
    let particles: Particle[] = [];
    let raf = 0;
    let running = true;
    let elapsed = 0;
    let lastTimestamp: number | null = null;
    let lastCanvasDraw = -Infinity;

    let targetPX = 0.5;
    let targetPY = 0.5;
    let curPX = 0.5;
    let curPY = 0.5;
    let targetScroll = 0;
    let curScroll = 0;
    let scrollInitialized = false;
    const pointerActive = !reducedMotion && window.matchMedia('(pointer: fine)').matches;
    const previousTone = document.documentElement.dataset.bgTone;

    const setTone = (tone: 'dark' | 'light') => {
      if (document.documentElement.dataset.bgTone !== tone) {
        document.documentElement.dataset.bgTone = tone;
      }
    };

    // Each photograph has a known tonal base. During a dark-to-light
    // transition, wait until the incoming light veil is established before
    // switching to dark type; during light-to-dark, keep dark type until
    // the frame is roughly halfway to the incoming night scene.
    const updateContrast = (current: number, next: number, fade: number) => {
      const currentLight = isLightScene(current);
      const nextLight = isLightScene(next);
      const easedFade = fade * fade * (3 - 2 * fade);
      let lightMix: number;
      let tone: 'dark' | 'light';

      if (currentLight === nextLight) {
        lightMix = currentLight ? 1 : 0;
        tone = currentLight ? 'light' : 'dark';
      } else if (!currentLight && nextLight) {
        lightMix = easedFade;
        tone = fade < 0.35 ? 'dark' : 'light';
      } else {
        lightMix = 1 - easedFade;
        tone = fade < 0.5 ? 'light' : 'dark';
      }

      darkVeil.style.opacity = (1 - lightMix).toFixed(3);
      lightVeil.style.opacity = lightMix.toFixed(3);
      setTone(tone);
    };

    const updateScrollTarget = () => {
      targetScroll = window.scrollY / maxScroll - 0.5;
    };

    const updateScrollRange = () => {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - height);
      updateScrollTarget();
    };

    const onPointerMove = (e: PointerEvent) => {
      targetPX = e.clientX / Math.max(1, width);
      targetPY = e.clientY / Math.max(1, height);
    };

    const onScroll = () => updateScrollTarget();

    const buildParticles = () => {
      const isSmall = width < 720;
      const rr = seeded(isSmall ? 19 : 11);
      const n = isSmall ? 28 : 64;
      particles = Array.from({ length: n }, () => ({
        x: rr() * width,
        y: height * 0.06 + rr() * height * 0.9,
        r: 0.7 + rr() * 1.7,
        alpha: 0.08 + rr() * 0.17,
        vx: (rr() - 0.5) * 0.1,
        vy: -(0.035 + rr() * 0.1),
        phase: rr() * Math.PI * 2,
        depth: 8 + rr() * 18,
      }));
    };

    const drawAtmosphere = () => {
      ctx.save();
      const top = ctx.createLinearGradient(0, 0, 0, height);
      top.addColorStop(0, 'rgba(4,4,4,0.22)');
      top.addColorStop(0.38, 'rgba(4,4,4,0.04)');
      top.addColorStop(1, 'rgba(4,4,4,0)');
      ctx.fillStyle = top;
      ctx.fillRect(0, 0, width, height);

      const moonX = width * 0.76;
      const moonY = height * 0.15;
      const moon = ctx.createRadialGradient(moonX, moonY, 0, moonX, moonY, Math.min(width, height) * 0.36);
      moon.addColorStop(0, 'rgba(255,255,255,0.065)');
      moon.addColorStop(0.45, 'rgba(255,255,255,0.022)');
      moon.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = moon;
      ctx.fillRect(0, 0, width, height);

      const haze = ctx.createLinearGradient(0, height * 0.34, 0, height * 0.68);
      haze.addColorStop(0, 'rgba(255,255,255,0)');
      haze.addColorStop(0.55, 'rgba(255,255,255,0.022)');
      haze.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, width, height);

      const glow = ctx.createRadialGradient(width * 0.5, height * 0.96, 0, width * 0.5, height * 0.96, height * 0.66);
      glow.addColorStop(0, 'rgba(255,255,255,0.06)');
      glow.addColorStop(0.5, 'rgba(255,255,255,0.018)');
      glow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    };

    const drawLightSweep = (time: number) => {
      const travel = width * 1.7;
      const x = ((time * 0.017) % travel) - width * 0.35;
      const band = Math.max(150, width * 0.24);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const grad = ctx.createLinearGradient(x - band, 0, x + band, height * 0.72);
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(0.5, 'rgba(255,255,255,0.07)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(x - band, 0, band * 2, height);

      // Restrained glints travel with the reflection, like light
      // catching a glass facade rather than decorative sparks.
      for (let i = 0; i < 6; i++) {
        const gx = x + Math.sin(time * 0.00031 + i * 1.7) * width * 0.18 + (i % 3) * 26;
        const gy = height * (0.18 + ((i * 0.137) % 0.62)) + Math.sin(time * 0.00043 + i) * 18;
        const pulse = 0.5 + 0.5 * Math.sin(time * 0.0011 + i * 2.1);
        ctx.fillStyle = `rgba(255,255,255,${(0.04 + pulse * 0.08).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(gx, gy, 18 + pulse * 16, 1.4, -0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const drawParticles = (time: number, animate: boolean) => {
      ctx.save();
      for (const p of particles) {
        const twinkle = 0.62 + 0.38 * Math.sin(time * 0.0014 + p.phase);
        const ox = (curPX - 0.5) * p.depth + curScroll * p.depth * 0.25;
        const oy = (curPY - 0.5) * p.depth * 0.45;
        ctx.fillStyle = `rgba(255,255,255,${(p.alpha * twinkle * (animate ? 1 : 0.55)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x + ox, p.y + oy, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const drawCanvas = (time: number, animate: boolean) => {
      ctx.clearRect(0, 0, width, height);
      drawAtmosphere();
      if (animate) drawLightSweep(time);
      drawParticles(time, animate);
    };

    const setStaticFrame = () => {
      layers.forEach((layer, i) => {
        layer.style.opacity = i === 0 ? '1' : '0';
        layer.style.transform = 'none';
        layer.style.zIndex = i === 0 ? '20' : '0';
        const img = images[i];
        if (img) {
          img.style.animation = 'none';
          img.style.animationPlayState = 'paused';
          img.style.transform = `scale(${STATIC_SCALE})`;
        }
      });
      updateContrast(0, 0, 0);
      drawCanvas(1400, false);
    };

    const frame = (now: number) => {
      if (lastTimestamp === null) lastTimestamp = now;
      // Cap a resumed/stalled frame so the camera never jumps.
      const delta = Math.min(Math.max(now - lastTimestamp, 0), 50);
      lastTimestamp = now;
      elapsed += delta;
      const ease = 1 - Math.exp(-delta * 0.006);
      curPX += (targetPX - curPX) * ease;
      curPY += (targetPY - curPY) * ease;
      curScroll += (targetScroll - curScroll) * ease;

      const tiltX = (curPY - 0.5) * -1.6 + Math.sin(elapsed * 0.000071) * 0.45;
      const tiltY = (curPX - 0.5) * 1.9 + Math.cos(elapsed * 0.000059) * 0.55;

      // The incoming plate stays opaque below the outgoing plate while
      // the outgoing plate fades away: a true, gap-free crossfade.
      const segIndex = Math.floor(elapsed / SEGMENT_MS) % count;
      const segPos = elapsed % SEGMENT_MS;
      const nextIndex = (segIndex + 1) % count;
      const fading = segPos >= HOLD_MS;
      const fade = fading ? Math.min(1, (segPos - HOLD_MS) / FADE_MS) : 0;

      layers.forEach((layer, i) => {
        const depth = Number(layer.dataset.depth || 20);
        const px = (curPX - 0.5) * depth * 0.7 + curScroll * depth * 0.6;
        const py = (curPY - 0.5) * depth * 0.4 - curScroll * depth * 0.4;
        layer.style.transform = `perspective(1600px) rotateX(${tiltX.toFixed(3)}deg) rotateY(${tiltY.toFixed(3)}deg) translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0px)`;

        let opacity = 0;
        let z = 0;
        if (i === segIndex) {
          opacity = fading ? 1 - fade : 1;
          z = fading ? 30 : 20;
        } else if (i === nextIndex && fading) {
          opacity = 1;
          z = 20;
        }
        layer.style.opacity = opacity.toFixed(3);
        layer.style.zIndex = String(z);
      });

      updateContrast(segIndex, nextIndex, fade);

      const step = delta / 16.6667;
      for (const p of particles) {
        p.y += p.vy * step;
        p.x += (p.vx + Math.sin(elapsed * 0.0005 + p.phase) * 0.06) * step;
        if (p.y < -14 || p.x < -14 || p.x > width + 14) {
          p.x = Math.random() * width;
          p.y = height + 12;
        }
      }

      // Photographs use compositor-friendly CSS camera animation. The
      // canvas is capped to 30fps on narrow screens to save battery.
      if (width >= 720 || elapsed - lastCanvasDraw >= 32) {
        drawCanvas(elapsed, true);
        lastCanvasDraw = elapsed;
      }
      if (running && !reducedMotion) raf = requestAnimationFrame(frame);
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, width < 720 ? 1.5 : 1.75);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildParticles();
      updateScrollRange();
      if (!scrollInitialized) {
        curScroll = targetScroll;
        scrollInitialized = true;
      }
      if (reducedMotion) setStaticFrame();
    };

    const setPlayback = (paused: boolean) => {
      images.forEach((img) => {
        if (img) img.style.animationPlayState = paused ? 'paused' : 'running';
      });
    };

    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
        lastTimestamp = null;
        setPlayback(true);
      } else {
        running = true;
        lastTimestamp = null;
        setPlayback(reducedMotion);
        cancelAnimationFrame(raf);
        if (!reducedMotion) {
          raf = requestAnimationFrame(frame);
        } else {
          setStaticFrame();
        }
      }
    };

    images.forEach((img) => {
      if (!img) return;
      img.style.animation = reducedMotion ? 'none' : '';
      img.style.transform = reducedMotion ? `scale(${STATIC_SCALE})` : '';
      img.style.animationPlayState = reducedMotion ? 'paused' : 'running';
    });

    const resizeObserver = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(updateScrollRange)
      : null;

    resize();
    resizeObserver?.observe(document.body);
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    if (pointerActive) window.addEventListener('pointermove', onPointerMove, { passive: true });

    if (reducedMotion) {
      setStaticFrame();
    } else {
      raf = requestAnimationFrame(frame);
    }

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      if (pointerActive) window.removeEventListener('pointermove', onPointerMove);
      if (previousTone === undefined) {
        document.documentElement.removeAttribute('data-bg-tone');
      } else {
        document.documentElement.dataset.bgTone = previousTone;
      }
    };
  }, [reducedMotion]);

  return (
    <>
      <div ref={rootRef} className="bg-photo-scene" aria-hidden="true">
        {PHOTOS.map((photo, i) => (
          <div
            key={photo.src}
            className="bg-photo-layer"
            data-depth={photo.depth}
            style={{ opacity: i === 0 ? 1 : 0, zIndex: i === 0 ? 20 : 0 }}
          >
            <img src={photo.src} alt="" loading="eager" decoding="async" />
          </div>
        ))}
        <canvas ref={canvasRef} className="bg-canvas" aria-hidden="true" />
      </div>
      <div ref={darkVeilRef} className="bg-veil bg-veil-dark" aria-hidden="true" />
      <div ref={lightVeilRef} className="bg-veil bg-veil-light" aria-hidden="true" />
    </>
  );
}
