import { lazy, Suspense, useEffect, useState } from 'react';
import { site } from '../data/site';
import { scrollToSection } from '../lib/scroll';
import { Arrow } from './ui';

const HeroBuilding = lazy(() => import('../scenes/hero/HeroBuilding'));

export default function Hero() {
  // Keep the first paint light: the WebGL model joins once the page is idle.
  const [showModel, setShowModel] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowModel(true), 1100);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <section id="home" className="hero" data-node="home">
      <div className="hero__inner">
        <div className="hero__text">
          <p className="eyebrow hero__eyebrow">Portfolio — 2026 · Algeria</p>

          <h1 className="hero__name display">
            Abdelkhalek{' '}
            <span className="hero__name-line">Mammeri</span>
          </h1>

          <h2 className="hero__statement">Building ideas into connected systems.</h2>

          <p className="hero__intro">{site.intro}</p>

          <div className="hero__actions">
            <a
              className="btn btn--solid"
              href="#work"
              onClick={(event) => {
                event.preventDefault();
                scrollToSection('work');
              }}
            >
              Explore my work
              <Arrow />
            </a>
            <a
              className="btn btn--line"
              href="#light"
              onClick={(event) => {
                event.preventDefault();
                scrollToSection('light');
              }}
            >
              Try the light
            </a>
          </div>

          <a className="hero__github" href={site.links.github} target="_blank" rel="noreferrer noopener">
            GitHub — @Ab40D <span aria-hidden="true">↗</span>
          </a>
        </div>

        <div className="hero__visual">
          <figure className="hero__portrait">
            <img
              src="/images/portrait.webp"
              alt="Portrait of Abdelkhalek Mammeri"
              width={800}
              height={800}
              fetchPriority="high"
              decoding="async"
            />
            <figcaption>
              <span>Abdelkhalek Mammeri</span>
              <span>Algeria</span>
            </figcaption>
          </figure>

          <div className="hero__foot">
            <div className="hero__model">
              {showModel ? (
                <Suspense fallback={null}>
                  <HeroBuilding className="hero__model-canvas" />
                </Suspense>
              ) : (
                <span className="hero__model-pending" aria-hidden="true" />
              )}
              <span className="hero__model-label">Five-level model</span>
            </div>
            <dl className="hero__facts">
              <div>
                <dt>Based in</dt>
                <dd>Algeria</dd>
              </div>
              <div>
                <dt>Working on</dt>
                <dd>Intelligent buildings, IoT, human interaction</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
