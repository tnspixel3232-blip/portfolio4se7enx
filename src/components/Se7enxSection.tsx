import Reveal from './Reveal';
import { SE7ENX_URL, GITHUB_URL } from '../data/content';
import { ArrowRight } from './icons';

export default function Se7enxSection() {
  return (
    <section id="se7enx" className="section" aria-label="SE7ENX project">
      <div className="container">
        <div className="se7enx-grid">
          <div className="se7enx-copy">
            <Reveal>
              <div className="section-label">
                <span className="num">02</span>
                <span>The Project</span>
              </div>
              <h2 className="display section-title">
                <span className="display-outline">SE7ENX</span>
              </h2>
            </Reveal>

            <Reveal delay={90}>
              <p className="se7enx-sub">Smart Spaces. Smarter Lives.</p>
            </Reveal>

            <Reveal delay={150}>
              <p className="se7enx-desc">
                An ongoing project exploring the future of intelligent buildings, natural human
                interaction, connected devices, and local-first technology.
              </p>
            </Reveal>

            <Reveal delay={220}>
              <p className="se7enx-statement">
                Reimagining how people interact with the spaces around them.
              </p>
            </Reveal>

            <Reveal delay={280}>
              <div className="se7enx-actions">
                <a className="text-link" href={SE7ENX_URL} target="_blank" rel="noopener noreferrer">
                  Explore SE7ENX
                  <span className="arrow" aria-hidden="true"><ArrowRight /></span>
                </a>
                <a className="text-link is-ghost" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                  View My GitHub
                  <span className="arrow" aria-hidden="true"><ArrowRight /></span>
                </a>
              </div>
            </Reveal>

            <Reveal delay={340}>
              <p className="se7enx-note">Ongoing — local-first, and still a work in progress.</p>
            </Reveal>
          </div>

          <Reveal delay={200} className="se7enx-visual">
            <figure className="se7enx-figure">
              <a
                className="se7enx-frame"
                href={SE7ENX_URL}
                target="_blank"
                rel="noopener noreferrer"
                title="SE7ENX"
                aria-label="SE7ENX — open the live community preview in a new tab"
              >
                <span className="corner tl" aria-hidden="true" />
                <span className="corner tr" aria-hidden="true" />
                <span className="corner bl" aria-hidden="true" />
                <span className="corner br" aria-hidden="true" />
                <img
                  src="./se7enx-building.jpg"
                  alt="Black and white photograph of a modern glass skyscraper — the SE7ENX smart building concept"
                  width={1600}
                  height={2133}
                  loading="eager"
                  decoding="async"
                />
              </a>
              <figcaption className="se7enx-caption">
                <a
                  className="text-link is-ghost se7enx-caption-link"
                  href={SE7ENX_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="SE7ENX"
                >
                  SE7ENX
                </a>
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
