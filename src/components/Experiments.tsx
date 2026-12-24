import { experiments } from '../data/projects';
import { TagList } from './ui';

export default function Experiments() {
  return (
    <section className="experiments" aria-labelledby="experiments-title">
      <div className="section-head" style={{ marginBottom: 'clamp(18px, 3vw, 30px)' }}>
        <div>
          <div className="section-head__index">
            <span className="mono">03B / ENGINEERING EXPERIMENTS</span>
            <i className="rule" aria-hidden="true" />
          </div>
          <h3 className="h2" id="experiments-title" style={{ textTransform: 'uppercase', letterSpacing: '-0.04em' }}>
            Smaller builds,{' '}
            <br />
            same discipline.
          </h3>
        </div>
        <div className="section-head__aside">
          <p className="body">
            Short, focused experiments that each isolate one idea — a relay, a serial command, a screen event, a
            character LCD. They are the groundwork the larger platforms are built on.
          </p>
        </div>
      </div>

      {experiments.map((experiment, index) => (
        <details className="experiment" key={experiment.title}>
          <summary>
            <span className="experiment__index">E{String(index + 1).padStart(2, '0')}</span>
            <span className="experiment__title">{experiment.title}</span>
            <span className="experiment__tech">{experiment.tech.join(' · ')}</span>
          </summary>
          <div className="experiment__body">
            <div>
              <p className="experiment__text">{experiment.blurb}</p>
              <div className="experiment__actions">
                <TagList items={experiment.tech} />
                <a
                  className="btn btn--sm btn--quiet"
                  href={experiment.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  style={{ marginLeft: 'auto' }}
                >
                  Repository <span className="btn__arrow" aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
            <div className="experiment__media">
              <img src={experiment.image} alt={experiment.alt} loading="lazy" decoding="async" />
            </div>
          </div>
        </details>
      ))}
    </section>
  );
}
