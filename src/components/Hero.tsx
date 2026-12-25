import { useEffect, useRef } from 'react';
import { ArrowRight, ArrowDown } from './icons';
import { useReducedMotion } from '../hooks/useReducedMotion';

export default function Hero() {
  const reducedMotion = useReducedMotion();
  const gridRef = useRef<HTMLDivElement | null>(null);

  // Gentle scroll-based drift — content slides up and fades slightly,
  // portrait drifts subtly. Skipped entirely under reduced motion.
  useEffect(() => {
    if (reducedMotion) return;
    let raf: number | null = null;

    const update = () => {
      raf = null;
      const y = window.scrollY;
      if (y < 900) {
        const grid = gridRef.current;
        if (grid) {
          grid.style.transform = `translate3d(0, ${y * 0.16}px, 0)`;
          grid.style.opacity = String(Math.max(0.18, 1 - y / 640));
        }
      }
    };

    const onScroll = () => {
      if (raf === null) raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf !== null) window.cancelAnimationFrame(raf);
    };
  }, [reducedMotion]);

  return (
    <section id="home" className="hero" aria-label="Introduction">
      <div ref={gridRef} className="container hero-grid">
        <div className="hero-copy">
          <p className="hero-greeting hero-rise" style={{ animationDelay: '80ms' }}>
            Hello, I&rsquo;m
          </p>

          <h1 className="display hero-display hero-rise" style={{ animationDelay: '180ms' }}>
            Abdelkhalek
            <br />
            <span className="outline">Mammeri</span>
          </h1>

          <p className="hero-role hero-rise" style={{ animationDelay: '300ms' }}>
            Electronics Graduate<span className="sep" aria-hidden="true">|</span><span className="dim">IoT &amp; Smart-Building Developer</span>
          </p>

          <p className="hero-pill hero-rise" style={{ animationDelay: '380ms' }}>
            <span className="dot" aria-hidden="true" />
            Creator of SE7ENX
          </p>

          <p className="hero-intro hero-rise" style={{ animationDelay: '470ms' }}>
            I&rsquo;m Abdelkhalek Mammeri, an electronics graduate from Algeria passionate
            about technology, intelligent environments, and connecting the physical and digital
            worlds.
            <br />
            <br />
            I explore IoT, embedded systems, automation, and new ways for people to interact with
            buildings.
          </p>

          <div className="hero-actions hero-rise" style={{ animationDelay: '580ms' }}>
            <a className="text-link" href="#se7enx">
              Explore SE7ENX
              <span className="arrow" aria-hidden="true"><ArrowRight /></span>
            </a>
            <a className="text-link is-ghost" href="#contact">
              Contact Me
              <span className="arrow" aria-hidden="true"><ArrowRight /></span>
            </a>
          </div>
        </div>

        <div className="hero-portrait-wrap hero-rise" style={{ animationDelay: '420ms' }}>
          <div className="portrait-frame">
            <span className="corner tl" aria-hidden="true" />
            <span className="corner tr" aria-hidden="true" />
            <span className="corner bl" aria-hidden="true" />
            <span className="corner br" aria-hidden="true" />
            <img
              src="./portrait.png"
              alt="Portrait of Abdelkhalek Mammeri — electronics graduate and IoT & smart-building developer"
              width={800}
              height={800}
              loading="eager"
            />
          </div>
        </div>
      </div>

      <a className="hero-scroll" href="#about" aria-label="Scroll to about section">
        <span>Scroll</span>
        <ArrowDown aria-hidden="true" />
      </a>
    </section>
  );
}
