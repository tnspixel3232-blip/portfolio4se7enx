import { useCallback, useEffect, useRef, useState } from 'react';
import { navigation, site } from '../data/site';
import { useGuide } from './GuideProvider';
import { useMotion } from '../lib/motion';
import { scrollToSection, setScrollLock } from '../lib/scroll';

const primary = ['building', 'works', 'about', 'contact', 'recognition', 'trajectory'];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState('enter');
  const { paused, togglePaused } = useMotion();
  const { setPanelOpen, panelOpen } = useGuide();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const ids = navigation.map((item) => item.id);
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 },
    );
    ids.forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    setScrollLock(true);
    document.body.classList.add('is-locked');
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      setScrollLock(false);
      document.body.classList.remove('is-locked');
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const go = useCallback((id: string) => {
    setMenuOpen(false);
    window.setTimeout(() => scrollToSection(id), 80);
  }, []);

  return (
    <>
      <header className={`nav${scrolled ? ' is-scrolled' : ''}`}>
        <div className="nav__inner">
          <a
            className="brand"
            href="#enter"
            onClick={(event) => {
              event.preventDefault();
              go('enter');
            }}
            aria-label="AB40D — back to the beginning of the exhibition"
          >
            <span className="brand__dot" aria-hidden="true" />
            <span className="brand__mark">AB40D</span>
            <span className="brand__sub">Engineering World</span>
          </a>

          <nav className="nav__links" aria-label="Sections">
            {navigation
              .filter((item) => primary.includes(item.id))
              .map((item) => (
                <a
                  key={item.id}
                  className="nav__link"
                  href={`#${item.id}`}
                  aria-current={active === item.id ? 'true' : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    go(item.id);
                  }}
                >
                  <span aria-hidden="true">{item.index}</span>
                  {item.label}
                </a>
              ))}
          </nav>

          <div className="nav__tools">
            <button
              type="button"
              className="tool-btn tool-btn--desktop"
              aria-pressed={paused}
              onClick={togglePaused}
              title="Pause or resume ambient motion across the exhibition"
            >
              <span className="tool-btn__led" aria-hidden="true" />
              Motion {paused ? 'Off' : 'On'}
            </button>
            <button
              type="button"
              className="tool-btn"
              aria-expanded={panelOpen}
              onClick={() => setPanelOpen(!panelOpen)}
            >
              <span className="tool-btn__led tool-btn__led--gold" aria-hidden="true" />
              NODE
            </button>
            <button
              type="button"
              className="nav__burger"
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOpen((value) => !value)}
            >
              <span aria-hidden="true" />
              <span aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <div
        className={`menu${menuOpen ? ' is-open' : ''}`}
        id="site-menu"
        ref={panelRef}
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <nav aria-label="All sections">
          <ul className="menu__list">
            {navigation.map((item) => (
              <li className="menu__item" key={item.id}>
                <a
                  className="menu__link"
                  href={`#${item.id}`}
                  onClick={(event) => {
                    event.preventDefault();
                    go(item.id);
                  }}
                >
                  <span aria-hidden="true">{item.index}</span>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="menu__foot">
          <button
            type="button"
            className="btn btn--sm"
            aria-pressed={paused}
            onClick={togglePaused}
          >
            Motion: {paused ? 'Paused' : 'On'}
          </button>
          <a className="btn btn--sm" href={site.cv} download>
            CV <span aria-hidden="true">↓</span>
          </a>
          <a className="btn btn--sm btn--quiet" href={site.links.github} target="_blank" rel="noreferrer noopener">
            GitHub <span className="btn__arrow" aria-hidden="true">↗</span>
          </a>
          <a
            className="btn btn--sm btn--quiet"
            href={site.links.linkedin}
            target="_blank"
            rel="noreferrer noopener"
          >
            LinkedIn <span className="btn__arrow" aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </>
  );
}
