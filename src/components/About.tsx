import { site } from '../data/site';
import { Arrow, Reveal } from './ui';

export default function About() {
  return (
    <section id="about" className="section about" data-node="about">
      <div className="shell about__inner">
        <Reveal className="about__portrait">
          <img
            src="/images/portrait.webp"
            alt="Abdelkhalek Mammeri"
            width={800}
            height={800}
            loading="lazy"
            decoding="async"
          />
        </Reveal>

        <Reveal className="about__body" delay={60}>
          <p className="section__index">03 — About</p>
          <h2 className="about__title display">About</h2>
          {site.about.map((paragraph) => (
            <p key={paragraph} className="about__paragraph">
              {paragraph}
            </p>
          ))}
          <a className="btn btn--line about__cv" href={site.links.cv} download>
            Download CV
            <Arrow className="arrow arrow--down" />
          </a>
        </Reveal>
      </div>
    </section>
  );
}
