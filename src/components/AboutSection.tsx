import Reveal from './Reveal';

export default function AboutSection() {
  return (
    <section id="about" className="section" aria-label="About me">
      <div className="container">
        <Reveal className="section-head">
          <div className="section-label">
            <span className="num">01</span>
            <span>About</span>
          </div>
          <h2 className="display section-title">
            A Little
            <br />
            <span className="display-outline">About Me.</span>
          </h2>
        </Reveal>

        <Reveal delay={120}>
          <div className="about-copy">
            <p className="lead">
              I&rsquo;m interested in the intersection of electronics, software, and intelligent
              environments.
            </p>
            <p>
              I enjoy experimenting with technology, exploring new ideas, and developing practical
              solutions that connect devices and people.
            </p>
            <p>
              SE7ENX is my ongoing project and my vision for a more natural way of interacting
              with buildings.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
