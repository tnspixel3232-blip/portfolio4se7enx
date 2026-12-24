import { lazy, Suspense, useState } from 'react';
import { SceneLoader } from './ui';

const LightScene = lazy(() => import('../scenes/light/LightScene'));

export default function LightSection() {
  const [on, setOn] = useState(false);

  return (
    <section id="light" className="section light" data-node="light">
      <div className="shell">
        <header className="section__head">
          <p className="section__index">02 — Try the light</p>
          <h2 className="section__title">Try the light</h2>
          <p className="section__lead">
            Explore a simple example of human-to-building interaction, inspired by SE7ENX.
          </p>
        </header>

        <div className="light__grid">
          <div className="light__stage" data-state={on ? 'on' : 'off'}>
            <div className="light__canvas">
              <Suspense fallback={<SceneLoader label="Loading the room" />}>
                <LightScene on={on} onToggle={() => setOn((value) => !value)} className="light__scene" />
              </Suspense>
            </div>

            <div className="light__status" aria-hidden="true">
              <span className="light__dot" />
              {on ? 'Light on' : 'Light off'}
            </div>

            <p className="light__hint">Click the switch on the wall or the lamp itself.</p>
          </div>

          <div className="light__panel">
            <p className="light__label">Interactive simulation — try it yourself</p>
            <h3 className="light__title">One room, one lamp, one switch.</h3>
            <p className="light__body">
              A small architectural section with a single ceiling light. Press the switch and the room responds — the
              fixture glows, the walls and floor catch the light, and the scene settles.
            </p>

            <div className="light__controls" role="group" aria-label="Room light control">
              <button
                type="button"
                className="light__btn"
                aria-pressed={on}
                onClick={() => setOn(true)}
              >
                <span className="light__btn-icon" aria-hidden="true">◍</span>
                Light on
              </button>
              <button
                type="button"
                className="light__btn"
                aria-pressed={!on}
                onClick={() => setOn(false)}
              >
                <span className="light__btn-icon" aria-hidden="true">◌</span>
                Light off
              </button>
            </div>

            <p className="light__live" aria-live="polite">
              {on
                ? 'Light on — the lamp is illuminating the room.'
                : 'Light off — the room is lit by ambient light only.'}
            </p>

            <p className="light__note">
              Simulated for demonstration. No real device is connected, and the room is a simplified model rather than
              a rendered building.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
