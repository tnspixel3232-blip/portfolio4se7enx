import { ArrowRight, ArrowDown } from './icons';

export default function Hero() {
  return (
    <section id="home" className="hero" aria-label="Introduction">
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="hero-pill hero-rise" style={{ animationDelay: '100ms' }}>
            <span className="dot" aria-hidden="true" />
            Creator of SE7ENX
          </p>

          <p className="hero-kicker hero-rise" style={{ animationDelay: '220ms' }}>
            Electronics Graduate — Algeria
          </p>

          <h1 className="display hero-display hero-rise" style={{ animationDelay: '340ms' }}>
            Abdelkhalek
            <br />
            <span className="outline">Mammeri</span>
          </h1>

          <p className="hero-title hero-rise" style={{ animationDelay: '470ms' }}>
            IoT &amp; Smart Building Engineer
          </p>

          <p className="hero-intro hero-rise" style={{ animationDelay: '580ms' }}>
            Building at the intersection of electronics, automation, and intelligent spaces.
            Exploring new ways for people to interact with buildings through technology.
          </p>

          <div className="hero-actions hero-rise" style={{ animationDelay: '700ms' }}>
            <a className="btn btn-primary" href="#se7enx">
              Explore my work
              <ArrowRight aria-hidden="true" />
            </a>
            <a className="btn btn-ghost" href="#contact">
              Get in touch
            </a>
          </div>

          <div className="hero-meta hero-rise" style={{ animationDelay: '820ms' }}>
            <span className="hero-meta-item">IoT</span>
            <span className="hero-meta-sep" aria-hidden="true">·</span>
            <span className="hero-meta-item">Embedded Systems</span>
            <span className="hero-meta-sep" aria-hidden="true">·</span>
            <span className="hero-meta-item">Smart Buildings</span>
            <span className="hero-meta-sep" aria-hidden="true">·</span>
            <span className="hero-meta-item">Automation</span>
          </div>
        </div>

        <div className="hero-portrait-wrap hero-rise" style={{ animationDelay: '430ms' }}>
          <div className="portrait-frame">
            <span className="corner tl" aria-hidden="true" />
            <span className="corner tr" aria-hidden="true" />
            <span className="corner bl" aria-hidden="true" />
            <span className="corner br" aria-hidden="true" />
            <img
              src="./portrait.png"
              alt="Portrait of Abdelkhalek Mammeri, an IoT and smart building engineer"
              width={800}
              height={800}
              loading="eager"
              fetchPriority="high"
            />
            <div className="portrait-scrim" aria-hidden="true" />
            <div className="portrait-caption">
              <span>IoT · Smart Building</span>
              <span className="pulse-dot" aria-hidden="true" />
              <span>Local First</span>
            </div>
          </div>
          <div className="portrait-badge" aria-hidden="true">
            <span className="dot" />
            SE7ENX
          </div>
        </div>
      </div>

      <a className="hero-scroll" href="#about" aria-label="Scroll to about section">
        <span>Scroll</span>
        <ArrowDown aria-hidden="true" />
      </a>
    </section>
  );
}
