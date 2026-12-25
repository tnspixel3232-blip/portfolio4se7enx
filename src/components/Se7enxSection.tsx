import Reveal from './Reveal';
import Se7enxScene from './Se7enxScene';
import SceneBoundary from './SceneBoundary';
import { SE7ENX_URL, GITHUB_URL } from '../data/content';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { ArrowRight, Github } from './icons';

export default function Se7enxSection() {
  const reducedMotion = useReducedMotion();

  return (
    <section id="se7enx" className="section" aria-label="SE7ENX project">
      <div className="container">
        <Reveal>
          <div className="section-label">
            Project <span className="sep">/</span> 02
          </div>
        </Reveal>

        <div className="se7enx-grid">
          <div className="se7enx-copy">
            <Reveal delay={60}>
              <h2 className="display section-title">
                The Project
                <br />
                <span className="display-outline">SE7ENX</span>
              </h2>
            </Reveal>

            <Reveal delay={160}>
              <p className="se7enx-sub">Smart Spaces. Smarter Lives.</p>
            </Reveal>

            <Reveal delay={240}>
              <p className="se7enx-desc">
                SE7ENX is my ongoing project exploring a new way of interacting with intelligent
                buildings.
                <br />
                <br />
                My vision is to bring smart devices, automation, natural interaction, and connected
                environments into one intuitive experience.
              </p>
            </Reveal>

            <Reveal delay={330}>
              <div className="se7enx-actions">
                <a className="btn btn-primary" href={SE7ENX_URL} target="_blank" rel="noopener noreferrer">
                  Explore SE7ENX
                  <ArrowRight aria-hidden="true" />
                </a>
                <a className="btn btn-ghost" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                  <Github aria-hidden="true" />
                  View my GitHub
                </a>
              </div>
            </Reveal>

            <Reveal delay={400}>
              <p className="se7enx-note">
                SE7ENX is experimental and local-first — a work in progress, not a finished product.
              </p>
            </Reveal>
          </div>

          <Reveal delay={180} className="se7enx-visual">
            <div className="se7enx-scene-frame">
              <span className="corner tl" aria-hidden="true" />
              <span className="corner tr" aria-hidden="true" />
              <span className="corner bl" aria-hidden="true" />
              <span className="corner br" aria-hidden="true" />
              <div className="se7enx-scene-head">
                <span className="dot" aria-hidden="true" />
                <span>Smart Building — Concept</span>
              </div>
              <SceneBoundary>
                <Se7enxScene reducedMotion={reducedMotion} />
              </SceneBoundary>
              <div className="se7enx-scene-foot" aria-hidden="true">
                <span>Local First</span>
                <span>Real-time</span>
                <span>3D</span>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
