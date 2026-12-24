import { useEffect, useState } from 'react';
import { site } from '../data/site';
import { scrollToSection, setScrollLock } from '../lib/scroll';

const sectionIds = site.nav.map((item) => item.id);

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState<string>('home');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-46% 0px -46% 0px', threshold: 0 },
    );
    sectionIds.forEach((id) => {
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
      window.removeEventListener('keydown', onKey);
      setScrollLock(false);
      document.body.classList.remove('is-locked');
    };
  }, [menuOpen]);

  const go = (id: string) => {
    setMenuOpen(false);
    window.setTimeout(() => scrollToSection(id), 10);
  };

  return (
    <>
      <header className={['header', scrolled ? 'is-scrolled' : ''].filter(Boolean).join(' ')}>
        <div className="header__inner">
          <a
            className="wordmark"
            href="#home"
            onClick={(event) => {
              event.preventDefault();
              setActive('home');
              go('home');
            }}
          >
            {site.handle}<span className="wordmark__dot">.</span>
          </a>

          <nav className="nav" aria-label="Primary">
            <ul className="nav__list">
              {site.nav.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className={active === item.id ? 'is-active' : undefined}
                    aria-current={active === item.id ? 'page' : undefined}
                    onClick={(event) => {
                      event.preventDefault();
                      go(item.id);
                    }}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="header__actions">
            <a className="btn btn--line btn--sm header__cv" href={site.links.cv} download>
              Download CV
            </a>
            <button
              type="button"
              className="menu-btn"
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOpen((value) => !value)}
            >
              <span className={menuOpen ? 'is-open' : undefined} aria-hidden="true">
                <i />
                <i />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div id="site-menu" className={['menu', menuOpen ? 'is-open' : ''].filter(Boolean).join(' ')} hidden={!menuOpen}>
        <div className="menu__inner">
          <nav aria-label="Mobile">
            <ul className="menu__list">
              {site.nav.map((item, index) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(event) => {
                      event.preventDefault();
                      go(item.id);
                    }}
                  >
                    <span className="menu__index">{String(index + 1).padStart(2, '0')}</span>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="menu__foot">
            <a className="btn btn--solid" href={site.links.cv} download>
              Download CV
            </a>
            <div className="menu__links">
              <a href={site.links.github} target="_blank" rel="noreferrer noopener">
                GitHub
              </a>
              <a href={site.links.linkedin} target="_blank" rel="noreferrer noopener">
                LinkedIn
              </a>
              <a href={site.links.discord} target="_blank" rel="noreferrer noopener">
                SE7ENX community
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
