import { useState } from 'react';
import { signalStages } from '../data/signal';
import { scrollToSection } from '../lib/scroll';
import { Reveal, SectionHead, Arrow } from './ui';

export default function SignalPath() {
  const [active, setActive] = useState(0);
  const stage = signalStages[active];

  return (
    <section id="signal" className="section signal" aria-labelledby="signal-title">
      <div className="shell">
        <SectionHead
          id="signal-title"
          index="04 / THE SIGNAL PATH"
          title={
            <>
              One chain,{' '}
              <br />
              <em>seven stages.</em>
            </>
          }
          aside={
            <>
              <p className="lead">
                Every project on this page is a variation of the same chain. Select a stage to see what it does and
                which build proves it.
              </p>
              <p className="body">
                This is the shortest honest explanation of the work: intent becomes a signal, a signal becomes a
                command, and a command only counts when something physical answers back.
              </p>
            </>
          }
        />

        <div className="signal__grid">
          <Reveal className="signal__chain">
            <span className="signal__rail" aria-hidden="true" />
            <div className="signal__stages" role="group" aria-label="Signal path stages">
              {signalStages.map((item, index) => (
                <button
                  key={item.code}
                  type="button"
                  className="signal__stage"
                  aria-pressed={index === active}
                  onClick={() => setActive(index)}
                >
                  <span className="signal__code">{item.code}</span>
                  <span className="signal__label">
                    <strong>{item.label}</strong>
                    <span className="signal__short">{item.short}</span>
                  </span>
                  <span className="signal__dot" aria-hidden="true" />
                </button>
              ))}
            </div>
          </Reveal>

          <div className="signal__panel" aria-live="polite">
            <div className="signal__panel-label">
              <span className="status">
                <span className="status__dot" aria-hidden="true" />
                Stage {stage.code}
              </span>
              <span>
                {String(active + 1).padStart(2, '0')} / {String(signalStages.length).padStart(2, '0')}
              </span>
            </div>
            <h3>{stage.label}</h3>
            <p>{stage.body}</p>
            <div className="signal__evidence">
              {stage.evidence.split(' · ').map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
            <div className="signal__link">
              <span className="micro">Proven by</span>
              <button type="button" className="linkline" onClick={() => scrollToSection(stage.projectId)}>
                {stage.projectLabel} <Arrow className="linkline__arrow" />
              </button>
            </div>
            <p className="signal__note">
              Real systems fail between stages — a command accepted is not a device confirmed. This portfolio reports
              the difference.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
