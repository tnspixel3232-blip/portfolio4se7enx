import Reveal from './Reveal';
import { TECH_LIST } from '../data/content';

export default function TechnologiesSection() {
  return (
    <section id="technologies" className="section" aria-label="Technologies">
      <div className="container">
        <Reveal>
          <div className="section-label">
            Technologies <span className="sep">/</span> 03
          </div>
          <h2 className="display section-title">
            Built with
            <br />
            <span className="display-outline">the right tools.</span>
          </h2>
        </Reveal>

        <div className="tech-cloud" role="list" aria-label="Technologies and tools">
          {TECH_LIST.map((tech, i) => (
            <Reveal as="li" key={tech} delay={Math.min(i * 55, 550)} className="tech-item">
              <span className="tech-index" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="tech-name">{tech}</span>
            </Reveal>
          ))}
        </div>

        <Reveal delay={300}>
          <p className="tech-note">
            No skill ratings — just the tools I reach for. Each one is a building block in a
            different layer of SE7ENX: hardware, software, glue and visualization.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
