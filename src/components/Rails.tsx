import { useEffect, useState } from 'react';
import { navigation, site } from '../data/site';
import { scrollToTop } from '../lib/scroll';

export default function Rails() {
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState('enter');
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(scrollable > 0 ? Math.min(1, window.scrollY / scrollable) : 0);
      setShowTop(window.scrollY > window.innerHeight * 1.4);
    };
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 },
    );
    navigation.forEach((item) => {
      const element = document.getElementById(item.id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div className="rail rail--left" aria-hidden="true">
        <span>{site.coordinates}</span>
        <span style={{ opacity: 0.5 }}>EL BAYADH · DZ</span>
        <span style={{ opacity: 0.4 }}>AB40D / {site.year}</span>
      </div>
      <div className="rail rail--right" aria-hidden="true">
        <span className="rail__progress">
          <i style={{ ['--p' as string]: progress }} />
        </span>
        {navigation.map((item) => (
          <span className="rail__dot" data-active={active === item.id} key={item.id} />
        ))}
        <span style={{ fontSize: '0.58rem' }}>{String(Math.round(progress * 100)).padStart(3, '0')}</span>
      </div>
      <button
        type="button"
        className={`scroll-top${showTop ? ' is-visible' : ''}`}
        onClick={scrollToTop}
        aria-label="Back to the top of the exhibition"
      >
        ↑
      </button>
    </>
  );
}
