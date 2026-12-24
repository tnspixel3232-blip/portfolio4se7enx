import { site } from '../data/site';
import { useInView } from '../hooks/useInView';
import { Reveal, Corners } from './ui';
import { scrollToTop } from '../lib/scroll';

const LINKS = [
  {
    label: 'GitHub',
    meta: 'CODE & DOCUMENTATION',
    href: site.links.github,
    note: '@Ab40D',
  },
  {
    label: 'LinkedIn',
    meta: 'PROFESSIONAL CONTACT',
    href: site.links.linkedin,
    note: 'Abdelkhalek Mammeri',
  },
  {
    label: 'SE7ENX Community',
    meta: 'DISCORD',
    href: site.links.discord,
    note: 'Discuss the platform',
  },
  {
    label: 'Personal website',
    meta: 'SE7EN-BAY',
    href: site.links.site,
    note: 'se7en-bay.vercel.app',
  },
];

const NODES = [
  [96, 176],
  [140, 150],
  [186, 118],
  [212, 196],
  [168, 232],
  [112, 238],
  [156, 68],
];

export default function Contact() {
  const [ref, inView] = useInView<HTMLDivElement>({ rootMargin: '-80px', once: true, threshold: 0.2 });

  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="shell">
        <div className="contact__head">
          <div>
            <div className="section-head__index">
              <span className="mono">07 / CONTACT</span>
              <i className="rule" aria-hidden="true" />
            </div>
            <h2 className="contact__title" id="contact-title">
              Let’s build{' '}
              <br />
              something{' '}
              <br />
              meaningful.
            </h2>
          </div>
          <Reveal className="contact__aside">
            <p className="lead">
              Open to engineering opportunities, research collaboration, technical discussions and interesting projects.
            </p>
            <p className="body">
              Smart buildings, embedded control, human interfaces, digital twins — if it connects software to something
              physical, it is worth a conversation.
            </p>
            <span className="status">
              <span className="status__dot" aria-hidden="true" />
              Available for collaboration · El Bayadh, DZ
            </span>
            <div className="contact__actions">
              <a className="btn btn--solid" href={site.cv} download>
                Download CV <span aria-hidden="true">↓</span>
              </a>
              <a
                className="btn btn--blue"
                href={site.links.linkedin}
                target="_blank"
                rel="noreferrer noopener"
              >
                Let&rsquo;s connect <span className="btn__arrow" aria-hidden="true">→</span>
              </a>
            </div>
            {site.contactEmail ? (
              <a className="btn btn--solid" href={`mailto:${site.contactEmail}`} style={{ alignSelf: 'flex-start' }}>
                Email <span className="btn__arrow" aria-hidden="true">→</span>
              </a>
            ) : (
              <span className="micro" style={{ lineHeight: 1.8 }}>
                NO EMAIL IS PUBLISHED HERE. USE LINKEDIN OR THE COMMUNITY SERVER — BOTH ARE MONITORED.
              </span>
            )}
          </Reveal>
        </div>

        <div className="contact__links">
          {LINKS.map((link, index) => (
            <a
              className="contact__link"
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noreferrer noopener"
            >
              <span className="contact__link-index">{String(index + 1).padStart(2, '0')}</span>
              <span>
                <span className="contact__link-label">{link.label}</span>
                <span className="micro" style={{ display: 'block', marginTop: 4 }}>
                  {link.note}
                </span>
              </span>
              <span className="contact__link-meta">{link.meta}</span>
              <span className="contact__link-arrow" aria-hidden="true">
                ↗
              </span>
            </a>
          ))}
        </div>

        <div className={`finale${inView ? ' is-live' : ''}`} ref={ref}>
          <div className="finale__scene">
            <Corners />
            <svg className="finale__svg" viewBox="0 0 300 300" role="img" aria-label="The building returns: a wireframe section with its connected nodes illuminating">
              {[0, 1, 2, 3, 4].map((index) => {
                const y = 236 - index * 44;
                return (
                  <g key={index}>
                    <path
                      d={`M74 ${y} H226 V${y + 32} H74 Z`}
                      fill="none"
                      stroke="rgba(245,245,242,0.18)"
                      strokeWidth="1"
                    />
                    <path
                      d={`M74 ${y} L92 ${y - 14} H244 L226 ${y}`}
                      fill="none"
                      stroke="rgba(245,245,242,0.12)"
                      strokeWidth="1"
                    />
                    <path d={`M90 ${y + 32} V${y} M210 ${y + 32} V${y}`} stroke="rgba(245,245,242,0.1)" />
                  </g>
                );
              })}
              <path className="strand" d="M150 236 L150 60" />
              <path className="strand" d="M150 236 L96 196 M150 214 L212 196 M150 150 L168 118 M150 106 L156 68" />
              {NODES.map(([cx, cy], index) => (
                <circle
                  key={`${cx}-${cy}`}
                  className="node-light"
                  cx={cx}
                  cy={cy}
                  r={index === 0 ? 3 : 2.4}
                  style={{ transitionDelay: `${index * 160 + 200}ms` }}
                />
              ))}
              <text
                x="74"
                y="272"
                style={{
                  fill: '#4a4a46',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 8,
                  letterSpacing: '0.2em',
                }}
              >
                ALL NODES CONNECTED
              </text>
              <text
                x="226"
                y="272"
                textAnchor="end"
                style={{
                  fill: '#4a4a46',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 8,
                  letterSpacing: '0.2em',
                }}
              >
                {site.year}
              </text>
            </svg>
          </div>
          <div className="finale__copy">
            <span className="micro">END OF EXHIBITION</span>
            <p className="finale__line">
              Engineering through
              <span>experimentation.</span>
            </p>
            <p className="body">
              The building returns to the centre and every node comes back online — because the point was never a
              finished system, but a way of building one.
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn--sm" onClick={scrollToTop}>
                Return to the top <span className="btn__arrow" aria-hidden="true">↑</span>
              </button>
              <a className="btn btn--sm btn--quiet" href={site.links.github} target="_blank" rel="noreferrer noopener">
                GitHub <span className="btn__arrow" aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </div>

        <footer className="footer">
          <div className="footer__meta">
            <span>AB40D · {site.year}</span>
            <span>THE ENGINEERING WORLD</span>
            <span>{site.coordinates}</span>
          </div>
          <div className="footer__meta">
            <span>MONOCHROME / NO TRACKING / LOCAL-FIRST</span>
            <a className="footer__top" href="#enter" onClick={(event) => { event.preventDefault(); scrollToTop(); }}>
              Back to top ↑
            </a>
          </div>
        </footer>
      </div>
    </section>
  );
}
