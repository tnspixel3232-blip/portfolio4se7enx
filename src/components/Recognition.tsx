import { achievements, credentials } from '../data/achievements';
import { Suspense, lazy } from 'react';
import { Reveal, SectionHead, Corners, SceneBoundary, SceneFallback, SceneLoader } from './ui';

const AwardScene = lazy(() => import('../scenes/award/AwardScene'));

export default function Recognition() {
  return (
    <section id="recognition" className="section recognition" aria-labelledby="recognition-title">
      <div className="shell">
        <SectionHead
          id="recognition-title"
          index="05 / RECOGNITION"
          title={
            <>
              First place,{' '}
              <br />
              <em>twice.</em>
            </>
          }
          aside={
            <>
              <p className="lead">
                Two competitions, two first-place selections. Nothing beyond what was actually awarded is claimed here.
              </p>
              <p className="body">
                The SE7ENX prototype was selected at Thirduni Spotlight 2026; an earlier engineering project won the
                university entrepreneurship competition in 2025.
              </p>
            </>
          }
        />

        <div className="recognition__grid">
          <Reveal>
            <div className="emblem">
              <Corners />
              <SceneBoundary
                fallback={<SceneFallback className="emblem__canvas scene__fallback" label="Static view: award emblem" />}
              >
                <Suspense fallback={<SceneLoader label="Loading emblem" className="emblem__canvas scene__fallback" />}>
                  <AwardScene className="emblem__canvas" />
                </Suspense>
              </SceneBoundary>
              <div className="emblem__overlay">
                <div className="emblem__top">
                  <span>SE7ENX</span>
                  <span>01 / 02</span>
                </div>
                <div className="emblem__bottom">
                  <span>THIRDUNI SPOTLIGHT</span>
                  <span>2026</span>
                </div>
              </div>
              <div className="emblem__center">
                <div className="emblem__award">
                  <strong>First Place</strong>
                  <span>Thirduni Spotlight 2026</span>
                </div>
              </div>
            </div>
            <p className="micro" style={{ marginTop: 10 }}>
              FIG. 05 — AWARD EMBLEM. METALLIC ARCHITECTURAL MARK, RENDERED IN REAL TIME.
            </p>
          </Reveal>

          <div>
            <div className="awards">
              {achievements.map((award) => (
                <div className="award" key={`${award.year}-${award.event}`}>
                  <span className="award__year">{award.year}</span>
                  <div>
                    <h3 className="award__rank">{award.title}</h3>
                    <p className="award__event">{award.event}</p>
                    <p className="award__detail">{award.detail}</p>
                    <p className="award__place">{award.place}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="credentials">
              <div className="credentials__head">
                <span>Training &amp; certification</span>
                <span>{String(credentials.length).padStart(2, '0')} items</span>
              </div>
              <ul>
                {credentials.map((item) => (
                  <li key={item.label}>
                    <span>{item.label}</span>
                    <span>{item.note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
