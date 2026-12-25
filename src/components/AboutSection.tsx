import Reveal from './Reveal';

export default function AboutSection() {
  return (
    <section id="about" className="section" aria-label="About me">
      <div className="container">
        <Reveal>
          <div className="section-label">
            About <span className="sep">/</span> 01
          </div>
          <h2 className="display section-title">
            Beyond Technology.
            <br />
            <span className="display-outline">Building What&rsquo;s Next.</span>
          </h2>
        </Reveal>

        <div className="about-grid">
          <Reveal delay={120}>
            <div className="about-copy">
              <p>
                I&rsquo;m <strong>Abdelkhalek Mammeri</strong>, an electronics graduate from Algeria
                passionate about IoT, embedded systems, industrial automation, and smart buildings.
              </p>
              <p>
                I enjoy connecting hardware and software to create practical intelligent solutions.
                My journey is driven by curiosity, experimentation, and the ambition to make the
                spaces around us more responsive and intuitive.
              </p>
              <p>
                I&rsquo;m currently developing <strong>SE7ENX</strong>, my vision for a more natural way
                of interacting with intelligent buildings.
              </p>
            </div>
          </Reveal>

          <Reveal delay={220}>
            <div className="about-facts" role="list" aria-label="Focus areas">
              {[
                ['01', 'IoT & connected devices', 'Building the bridge between sensors, actuators and real-world control.'],
                ['02', 'Embedded systems', 'Firmware, sensors and low-level logic that turn ideas into function.'],
                ['03', 'Industrial automation', 'Machines that respond to their environment — smarter, calmer, more reliable.'],
                ['04', 'Smart buildings', 'Spaces that listen: lighting, comfort and context adapted to people.'],
              ].map(([n, t, d]) => (
                <div className="fact" role="listitem" key={n}>
                  <span className="fact-num" aria-hidden="true">{n}</span>
                  <div>
                    <h3>{t}</h3>
                    <p>{d}</p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
