import { useEffect } from 'react';
import Lenis from 'lenis';
import { MotionProvider, useMotion } from './lib/motion';
import { registerLenis } from './lib/scroll';
import { LightboxProvider } from './components/Lightbox';
import { GuideProvider } from './components/GuideProvider';
import Header from './components/Header';
import Rails from './components/Rails';
import Hero from './components/Hero';
import BuildingSection from './components/BuildingSection';
import GuideSection from './components/GuideSection';
import Works from './components/Works';
import SignalPath from './components/SignalPath';
import Recognition from './components/Recognition';
import Trajectory from './components/Trajectory';
import About from './components/About';
import Contact from './components/Contact';
import Dock from './components/Dock';

function SmoothScroll() {
  const { reduced } = useMotion();

  useEffect(() => {
    if (reduced) return;
    if (typeof window === 'undefined') return;
    // Respect the system preference before creating anything.
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
      touchMultiplier: 1.4,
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
        <GuideProvider>
          <a className="skip-link" href="#main">
            Skip to engineering content
          </a>
          <div className="grain" aria-hidden="true" />
          <SmoothScroll />
          <Header />
          <Rails />
          <main id="main">
            <Hero />
            <BuildingSection />
            <GuideSection />
            <Works />
            <SignalPath />
            <Recognition />
            <Trajectory />
            <About />
            <Contact />
          </main>
          <Dock />
        </GuideProvider>
      </LightboxProvider>
    </MotionProvider>
  );
}
