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
            A Little
            <br />
            <span className="display-outline">About Me.</span>
          </h2>
        </Reveal>

        <Reveal delay={120}>
          <div className="about-copy about-copy-single">
            <p>
              I&rsquo;m interested in building intelligent solutions that connect people,
              technology, and physical environments.
            </p>
            <p>
              From electronics and connected devices to intelligent building concepts, I enjoy
              experimenting with new technologies and turning ideas into practical projects.
            </p>
            <p>
              SE7ENX is my ongoing project and my vision for the future of human interaction with
              buildings.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
