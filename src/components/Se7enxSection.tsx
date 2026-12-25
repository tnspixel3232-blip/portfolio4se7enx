import Reveal from './Reveal';
import Se7enxScene from './Se7enxScene';
import SceneBoundary from './SceneBoundary';
import { SE7ENX_URL, GITHUB_URL } from '../data/content';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { ArrowRight } from './icons';

export default function Se7enxSection() {
  const reducedMotion = useReducedMotion();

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
            <div className="se7enx-scene-frame">
              <span className="corner tl" aria-hidden="true" />
              <span className="corner tr" aria-hidden="true" />
              <span className="corner bl" aria-hidden="true" />
              <span className="corner br" aria-hidden="true" />
              <SceneBoundary>
                <Se7enxScene reducedMotion={reducedMotion} />
              </SceneBoundary>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
