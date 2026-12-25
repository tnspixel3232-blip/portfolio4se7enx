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

          <h1 className="display hero-display hero-rise" style={{ animationDelay: '240ms' }}>
            Abdelkhalek
            <br />
            <span className="outline">Mammeri</span>
          </h1>

          <p className="hero-title hero-rise" style={{ animationDelay: '400ms' }}>
            IoT &amp; Smart Building Developer
            <span className="sep" aria-hidden="true">|</span>
            <span className="dim"> Electronics Graduate</span>
          </p>

          <p className="hero-intro hero-rise" style={{ animationDelay: '520ms' }}>
            I&rsquo;m Abdelkhalek Mammeri, an electronics graduate from Algeria passionate about
            technology, IoT, automation, and intelligent buildings.
            <br />
            <br />
            I explore how technology can connect the physical and digital worlds and make
            everyday environments smarter and more intuitive.
          </p>

          <div className="hero-actions hero-rise" style={{ animationDelay: '640ms' }}>
            <a className="btn btn-primary" href="#se7enx">
              Explore SE7ENX
              <ArrowRight aria-hidden="true" />
            </a>
            <a className="btn btn-ghost" href="#contact">
              Contact me
            </a>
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
              alt="Portrait of Abdelkhalek Mammeri, IoT and Smart Building Developer"
              width={800}
              height={800}
              loading="eager"
            />
            <div className="portrait-scrim" aria-hidden="true" />
            <div className="portrait-caption" aria-hidden="true">
              <span>IoT &amp; Smart Building</span>
              <span className="pulse-dot" />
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
