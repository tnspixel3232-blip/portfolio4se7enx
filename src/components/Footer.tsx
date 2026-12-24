import { site } from '../data/site';
import { scrollToSection, scrollToTop } from '../lib/scroll';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="shell footer__inner">
        <div className="footer__top">
          <a
            className="footer__mark"
            href="#home"
            onClick={(event) => {
              event.preventDefault();
              scrollToSection('home');
            }}
          >
            AB40D<span className="wordmark__dot">.</span>
          </a>

          <nav className="footer__nav" aria-label="Footer">
            {site.nav.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(event) => {
                  event.preventDefault();
                  scrollToSection(item.id);
                }}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="footer__social">
            <a href={site.links.github} target="_blank" rel="noreferrer noopener">
              GitHub
            </a>
            <a href={site.links.linkedin} target="_blank" rel="noreferrer noopener">
              LinkedIn
            </a>
            <a href={site.links.discord} target="_blank" rel="noreferrer noopener">
              SE7ENX Community
            </a>
          </div>
        </div>

        <div className="footer__bottom">
          <p className="footer__location">AB40D — ALGERIA</p>
          <div className="footer__meta">
            <span>© {new Date().getFullYear()} Abdelkhalek Mammeri</span>
            <button type="button" className="footer__top-link" onClick={scrollToTop}>
              Back to top ↑
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
