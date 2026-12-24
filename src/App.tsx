import { useEffect } from 'react';
import Lenis from 'lenis';
import { MotionProvider, useMotion } from './lib/motion';
import { registerLenis } from './lib/scroll';
import { LightboxProvider } from './components/Lightbox';
import Header from './components/Header';
import Hero from './components/Hero';
import Projects from './components/Projects';
import Recognition from './components/Recognition';
import LightSection from './components/LightSection';
import About from './components/About';
import Contact from './components/Contact';
import Footer from './components/Footer';
import Node from './components/Node';

function SmoothScroll() {
  const { reduced } = useMotion();

  useEffect(() => {
    if (reduced) return;
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      touchMultiplier: 1.3,
      wheelMultiplier: 0.95,
    });
    registerLenis(lenis);

    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, [reduced]);

  return null;
}

export default function App() {
  return (
    <MotionProvider>
      <LightboxProvider>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <SmoothScroll />
        <Header />
        <main id="main">
          <Hero />
          <Projects />
          <Recognition />
          <LightSection />
          <About />
          <Contact />
        </main>
        <Footer />
        <Node />
      </LightboxProvider>
    </MotionProvider>
  );
}
