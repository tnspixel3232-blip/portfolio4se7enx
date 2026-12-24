import { site } from '../data/site';
import { Reveal } from './ui';

export default function Recognition() {
  return (
    <section id="recognition" className="recognition" data-node="recognition">
      <div className="shell recognition__inner">
        <Reveal className="recognition__main">
          <p className="section__index">Recognition</p>
          <h2 className="recognition__rank">First place</h2>
          <p className="recognition__event">{site.recognition.event}</p>
        </Reveal>

        <Reveal className="recognition__aside" delay={80}>
          <p className="recognition__project">{site.recognition.project}</p>
          <p className="recognition__body">{site.recognition.body}</p>
        </Reveal>
      </div>
    </section>
  );
}
