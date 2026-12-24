import { site } from '../data/site';
import { Reveal, SectionHead } from './ui';

export default function About() {
  return (
    <section id="about" className="section about" aria-labelledby="about-title">
      <div className="shell">
        <SectionHead
          id="about-title"
          index="06 / ABOUT"
          title={
            <>
              Engineering{' '}
              <br />
              <em>beyond the screen.</em>
            </>
          }
          aside={
            <p className="body">
              I am an electronics and embedded-systems student in El Bayadh, Algeria — currently M1 Embedded Systems,
              after a BSc in industrial equipment electronics.
            </p>
          }
        />

        <div className="about__grid">
          <div className="about__text">
            <Reveal>
              <p className="about__quote">{site.intro}</p>
            </Reveal>
            {site.introSecondary.map((paragraph, index) => (
              <Reveal key={paragraph} delay={index * 70}>
                <p className="body">{paragraph}</p>
              </Reveal>
            ))}
            <Reveal delay={140}>
              <div className="note">
                <span className="note__label">Position</span>
                <span>
                  Open to engineering opportunities, research collaboration, technical discussions and interesting
                  projects. The full CV is available below; this page stands on its own.
                </span>
              </div>
            </Reveal>
            <Reveal delay={180}>
              <a className="btn btn--solid" href={site.cv} download>
                Download CV <span aria-hidden="true">↓</span>
              </a>
            </Reveal>
          </div>

          <Reveal>
            <figure className="about__portrait">
              <img
                src="/images/portrait.webp"
                alt="Portrait of Abdelkhalek Mammeri"
                loading="lazy"
                decoding="async"
                width={800}
                height={1000}
              />
              <figcaption>
                <span>
                  <i className="portrait__dot" aria-hidden="true" />
                  ABDELKHALEK MAMMERI
                </span>
                <span>AB40D · {site.year}</span>
              </figcaption>
            </figure>
          </Reveal>
        </div>

        <div className="principles">
          {site.approach.map((principle, index) => (
            <Reveal className="principle" key={principle.label} delay={index * 60}>
              <span className="principle__label">
                {String(index + 1).padStart(2, '0')} — {principle.label}
              </span>
              <p className="principle__body">{principle.body}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
