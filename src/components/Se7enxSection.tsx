import { SE7ENX_URL } from '../data/content';
import { ArrowRight, Info, Globe, Network, Voice } from './icons';

const PRINCIPLES = [
  {
    num: '01',
    icon: Globe,
    title: 'Local First',
    text: 'Prioritize local control and privacy-conscious architecture — the building keeps working even without the cloud.',
  },
  {
    num: '02',
    icon: Voice,
    title: 'Natural Interaction',
    text: 'Explore voice, gestures, touch and visual interfaces so buildings respond to the way people actually live with them.',
  },
  {
    num: '03',
    icon: Network,
    title: 'Connected Spaces',
    text: 'Bring building systems and connected devices together — lighting, HVAC, sensors and interfaces on one local bus.',
  },
];

export default function Se7enxSection() {
  return (
    <section id="se7enx" className="section" aria-label="SE7ENX introduction">
      <div className="container">
        <div className="section-label">
          The Project <span className="sep">/</span> 002
        </div>

        <div className="se7enx-card">
          <div className="se7enx-intro">
            <h2 className="display" style={{ fontSize: 'clamp(38px, 5vw, 60px)', marginBottom: 26 }}>
              Meet
              <br />
              <span className="display-outline">SE7ENX.</span>
            </h2>
            <p>
              <strong>SE7ENX is my ongoing project</strong> exploring a new way of interacting with
              buildings. Connected devices, building automation, intelligent interfaces and 3D
              digital twins come together through a local-first platform.
            </p>
            <p>
              The vision is simple: make technology inside buildings feel more natural, accessible
              and intelligent — for everyone who uses them.
            </p>

            <div style={{ marginTop: 30 }}>
              <a
                className="btn btn-primary"
                href={SE7ENX_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Explore SE7ENX
                <ArrowRight aria-hidden="true" />
              </a>
            </div>

            <div className="se7enx-note">
              <Info aria-hidden="true" />
              <p>
                SE7ENX is experimental and local-first. Nothing here is a production deployment —
                features shown in this portfolio are prototypes, simulations and planned capabilities,
                clearly labelled as such.
              </p>
            </div>
          </div>

          <div className="principles" role="list" aria-label="SE7ENX principles">
            {PRINCIPLES.map((p) => {
              const Icon = p.icon;
              return (
                <article className="principle" key={p.num} role="listitem">
                  <span className="num" aria-hidden="true">
                    {p.num}
                  </span>
                  <div>
                    <h3>{p.title}</h3>
                    <p>{p.text}</p>
                  </div>
                  <Icon aria-hidden="true" style={{ width: 22, height: 22, alignSelf: 'center', marginLeft: 'auto', color: 'rgba(255,255,255,0.55)', flex: '0 0 auto' }} />
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
