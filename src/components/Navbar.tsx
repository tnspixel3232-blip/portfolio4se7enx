import { useEffect, useState } from 'react';
import MusicControl from './MusicControl';
import { Menu, Close } from './icons';

const LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'SE7ENX', href: '#se7enx' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const close = () => setOpen(false);

  return (
    <>
      <nav className={`nav ${scrolled ? 'scrolled' : ''}`} aria-label="Primary">
        <a href="#home" className="nav-brand" onClick={close} aria-label="Abdelkhalek Mammeri — Home">
          <span className="nav-mark" aria-hidden="true">A</span>
          <span className="nav-brand-text">
            Abdelkhalek
            <small>IoT · Smart Building</small>
          </span>
        </a>

        <div className="nav-links" role="list">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} role="listitem">
              {l.label}
            </a>
          ))}
        </div>

        <div className="nav-right">
          <MusicControl />
          <button
            className="nav-burger"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <Close /> : <Menu />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="nav-mobile" role="navigation" aria-label="Mobile">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={close}>
              {l.label}
            </a>
          ))}
        </div>
      )}
    </>
  );
}
