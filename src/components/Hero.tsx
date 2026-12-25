import { ArrowRight, Building, Globe, Network, Voice, Shield, Sparkle } from './icons';

export default function Hero() {
  return (
    <section id="home" className="hero" aria-label="Introduction">
      <div className="container hero-grid">
        <div>
          <div className="hero-pill">
            <span className="dot" aria-hidden="true" />
            Creator of SE7ENX
          </div>

          <p className="hero-name">
            <strong>Abdelkhalek Mammeri</strong> — IoT &amp; Smart Building Engineer
          </p>

          <h1 className="display">
            I build
            <br />
            <span className="word-outline">Intelligent</span>
            <br />
            Spaces.
          </h1>

          <p className="hero-title-line">
            Connecting technology, people, and buildings through intelligent interaction.
          </p>

          <p className="hero-intro">
            <strong>Abdelkhalek Mammeri</strong> — an IoT &amp; Smart Building Engineer. Electronics
            graduate from Algeria passionate about connecting the physical and digital worlds: IoT,
            embedded systems, industrial automation and intelligent spaces.
          </p>

          <p className="hero-intro">
            I’m the creator of <strong>SE7ENX</strong>, an experimental local-first smart-building
            platform exploring a more natural way for people to interact with buildings through
            touch, voice, gestures and 3D digital twins. My goal is to help make buildings more
            intelligent, connected, intuitive and responsive to the people who use them.
          </p>

          <div className="hero-actions">
            <a className="btn btn-primary" href="#hotel">
              Explore the Hotel
              <ArrowRight aria-hidden="true" />
            </a>
            <a className="btn btn-ghost" href="#se7enx">
              Meet SE7ENX
            </a>
          </div>

          <div className="hero-meta">
            <div className="meta-item">
              <b>4</b>
              <span>Interactive Spaces</span>
            </div>
            <div className="meta-item">
              <b>Local</b>
              <span>First Architecture</span>
            </div>
            <div className="meta-item">
              <b>3D</b>
              <span>Digital Twin</span>
            </div>
            <div className="meta-item">
              <b>IoT</b>
              <span>Hardware → Software</span>
            </div>
          </div>
        </div>

        <aside className="hero-card" aria-label="Identity snapshot">
          <div className="tag">Identity</div>
          <h2>Abdelkhalek Mammeri</h2>
          <p>
            IoT &amp; Smart Building Engineer. Electronics graduate from Algeria — building the
            bridge between physical systems and intelligent spaces.
          </p>
          <div className="spec-row">
            <Building aria-hidden="true" />
            Focus
            <b>IoT / BMS</b>
          </div>
          <div className="spec-row">
            <Voice aria-hidden="true" />
            Interaction
            <b>Touch · Voice</b>
          </div>
          <div className="spec-row">
            <Network aria-hidden="true" />
            Systems
            <b>MQTT · KNX</b>
          </div>
          <div className="spec-row">
            <Shield aria-hidden="true" />
            Architecture
            <b>Local First</b>
          </div>
          <div className="spec-row">
            <Globe aria-hidden="true" />
            Platform
            <b>SE7ENX</b>
          </div>
          <div className="spec-row">
            <Sparkle aria-hidden="true" />
            Goal
            <b>Intelligent</b>
          </div>
        </aside>
      </div>
    </section>
  );
}
