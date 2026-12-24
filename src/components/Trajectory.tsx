import { labEnvironment, technicalAreas, timeline } from '../data/achievements';
import { Reveal, SectionHead } from './ui';

export default function Trajectory() {
  return (
    <section id="trajectory" className="section trajectory" aria-labelledby="trajectory-title">
      <div className="shell">
        <SectionHead
          id="trajectory-title"
          index="06 / TRAJECTORY"
          title={
            <>
              Experience{' '}
              <br />
              <em>and education.</em>
            </>
          }
          aside={
            <>
              <p className="lead">
                Short and factual: where the engineering was learned, and where it has been applied.
              </p>
              <p className="body">
                Industrial environments shaped the approach — control rooms, PLC training benches, KNX installations and
                network classrooms. Nothing on this page is inferred beyond the documented record.
              </p>
            </>
          }
        />

        <Reveal>
          <div className="timeline">
            {timeline.map((item) => (
              <div className="timeline__item" data-current={Boolean(item.current)} key={`${item.period}-${item.title}`}>
                <span className="timeline__period">{item.period}</span>
                <span className="timeline__marker" aria-hidden="true">
                  <i />
                </span>
                <div className="timeline__content">
                  <span className="timeline__kind">{item.kind}</span>
                  <h3 className="timeline__title">{item.title}</h3>
                  <span className="timeline__org">{item.organisation}</span>
                  <p className="timeline__detail">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>

        <div className="trajectory__aside">
          <Reveal className="trajectory__block">
            <h3>Technical areas</h3>
            <div className="area-list">
              {technicalAreas.map((area) => (
                <span key={area}>{area}</span>
              ))}
            </div>
          </Reveal>
          <Reveal className="trajectory__block" delay={80}>
            <h3>Lab environment</h3>
            <ul className="lab-list">
              {labEnvironment.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
