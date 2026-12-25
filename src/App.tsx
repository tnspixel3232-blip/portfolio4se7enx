import TechBackground from './components/TechBackground';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import AboutSection from './components/AboutSection';
import Se7enxSection from './components/Se7enxSection';
import TechnologiesSection from './components/TechnologiesSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import { useReducedMotion } from './hooks/useReducedMotion';

export default function App() {
  const reducedMotion = useReducedMotion();

  return (
    <>
      <TechBackground reducedMotion={reducedMotion} />
      <div className="bg-veil" aria-hidden="true" />
      <Navbar />
      <main>
        <Hero />
        <AboutSection />
        <Se7enxSection />
        <TechnologiesSection />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}
