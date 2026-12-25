import { TECH_LIST } from '../data/content';
import { Building } from './icons';

export default function AboutSection() {
  return (
    <section id="about" className="section" aria-label="About me">
      <div className="container">
        <div className="section-label">
          About <span className="sep">/</span> 003
        </div>

        <div className="about-grid">
          <div>
            <h2 className="display" style={{ fontSize: 'clamp(38px, 5vw, 60px)', marginBottom: 26 }}>
              A little
              <br />
              <span className="display-outline">about me.</span>
            </h2>
            <p style={{ color: 'var(--text-dim)', fontSize: 15.5, lineHeight: 1.7, marginBottom: 16 }}>
              I’m Abdelkhalek Mammeri, an electronics graduate interested in the intersection of
              hardware, software and intelligent environments.
            </p>
            <p style={{ color: 'var(--text-dim)', fontSize: 15.5, lineHeight: 1.7 }}>
              I enjoy experimenting with connected devices, embedded systems, automation, and new
              ways of making technology interact with the physical world. Through SE7ENX, I’m working
              towards a vision where buildings are not just controlled by people, but can respond
              more intelligently to their needs.
            </p>

            <div className="tech-chips" aria-label="Technologies and tools">
              {TECH_LIST.map((t) => (
                <span className="tech-chip" key={t}>
                  {t}
                </span>
              ))}
            </div>
          </div>

          <div className="about-visual" aria-hidden="true">
            <span className="corner tl" />
            <span className="corner tr" />
            <span className="corner bl" />
            <span className="corner br" />
            <span className="frame-line" />
            <svg
              viewBox="0 0 400 420"
              width="100%"
              height="100%"
              aria-hidden="true"
              style={{ position: 'absolute', top: 0, left: 0, opacity: 0.5 }}
            >
              <g stroke="rgba(255,255,255,0.5)" fill="none" strokeWidth="1.5">
                <rect x="130" y="30" width="140" height="10" rx="2" />
                <rect x="118" y="44" width="164" height="34" rx="3" />
                <rect x="118" y="82" width="164" height="34" rx="3" />
                <rect x="118" y="120" width="164" height="34" rx="3" />
                <rect x="118" y="158" width="164" height="34" rx="3" />
                <rect x="96" y="196" width="208" height="12" rx="2" />
              </g>
              <g fill="#ffffff" opacity="0.9">
                <rect x="140" y="53" width="24" height="10" rx="1.5" />
                <rect x="172" y="53" width="24" height="10" rx="1.5" />
                <rect x="204" y="53" width="24" height="10" rx="1.5" />
                <rect x="140" y="91" width="24" height="10" rx="1.5" />
                <rect x="204" y="91" width="24" height="10" rx="1.5" />
                <rect x="172" y="91" width="24" height="10" rx="1.5" />
                <rect x="140" y="129" width="24" height="10" rx="1.5" />
                <rect x="172" y="129" width="24" height="10" rx="1.5" />
                <rect x="204" y="129" width="24" height="10" rx="1.5" />
                <rect x="140" y="167" width="24" height="10" rx="1.5" />
                <rect x="204" y="167" width="24" height="10" rx="1.5" />
              </g>
              <circle cx="200" cy="18" r="5" fill="#ffffff" opacity="0.9" />
              <line x1="200" y1="23" x2="200" y2="29" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" />
            </svg>
            <div className="inner">
              <Building style={{ width: 24, height: 24, color: '#fff', marginBottom: 12 }} aria-hidden="true" />
              <h3>
                From electronics
                <br />
                to intelligent
                <br />
                spaces.
              </h3>
              <p>
                Building the bridge between hardware, embedded systems and the physical world —
                one controlled space at a time.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
