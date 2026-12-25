import { useEffect, useState } from 'react';
import TechBackground from './components/TechBackground';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import AboutSection from './components/AboutSection';
import Se7enxSection from './components/Se7enxSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import Loader from './components/Loader';
import { useReducedMotion } from './hooks/useReducedMotion';

const LOADER_MS = 1500;

export default function App() {
  const reducedMotion = useReducedMotion();
  const [loaded, setLoaded] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) return;
    const t = window.setTimeout(() => setLoaded(true), LOADER_MS);
    return () => window.clearTimeout(t);
  }, [reducedMotion]);

  return (
    <>
      <TechBackground reducedMotion={reducedMotion} />
      <div className="bg-veil" aria-hidden="true" />
      <Loader done={loaded} />
      <Navbar />
      <main className={loaded ? 'is-loaded' : ''}>
        <Hero />
        <AboutSection />
        <Se7enxSection />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}
