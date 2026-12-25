import Reveal from './Reveal';
import Se7enxScene from './Se7enxScene';
import SceneBoundary from './SceneBoundary';
import { SE7ENX_URL } from '../data/content';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { ArrowRight, Shield, Voice, Network, Building, Globe, Boxes } from './icons';

const FEATURES = [
  { icon: Building, label: 'Smart Building Automation' },
  { icon: Network, label: 'IoT & Connected Devices' },
  { icon: Boxes, label: 'KNX & MQTT' },
  { icon: Voice, label: 'Voice and Gesture Interaction' },
  { icon: Globe, label: 'Digital Twins' },
  { icon: Shield, label: 'Local-First Architecture' },
];

export default function Se7enxSection() {
  const reducedMotion = useReducedMotion();

  return (
    <section id="se7enx" className="section" aria-label="SE7ENX project">
      <div className="container">
        <Reveal>
          <div className="section-label">
            Feature Project <span className="sep">/</span> 02
          </div>
        </Reveal>

        <div className="se7enx-grid">
          <div className="se7enx-copy">
            <Reveal delay={60}>
              <h2 className="display section-title">
                Introducing
                <br />
                <span className="display-outline">SE7ENX</span>
              </h2>
            </Reveal>

            <Reveal delay={160}>
              <p className="se7enx-sub">Smart Spaces. Smarter Lives.</p>
            </Reveal>

            <Reveal delay={240}>
              <p className="se7enx-desc">
                SE7ENX is an ongoing project exploring the future of intelligent buildings and human
                interaction with technology.
              </p>
              <p className="se7enx-desc">
                The vision is to connect devices, automation systems, and intelligent interfaces
                into a local-first ecosystem where people can interact with their spaces through
                voice, gestures, touch, and visual interfaces.
              </p>
            </Reveal>

            <Reveal delay={330}>
              <a className="btn btn-primary" href={SE7ENX_URL} target="_blank" rel="noopener noreferrer">
                Explore SE7ENX
                <ArrowRight aria-hidden="true" />
              </a>
            </Reveal>

            <Reveal delay={400}>
              <p className="se7enx-note">
                SE7ENX is experimental and local-first — an ambitious concept, not a finished or
                production-ready product. Features shown here are prototypes, simulations and
                planned capabilities.
              </p>
            </Reveal>
          </div>

          <Reveal delay={180} className="se7enx-visual">
            <div className="se7enx-scene-frame">
              <span className="corner tl" aria-hidden="true" />
              <span className="corner tr" aria-hidden="true" />
              <span className="corner bl" aria-hidden="true" />
              <span className="corner br" aria-hidden="true" />
              <div className="se7enx-scene-head">
                <span className="dot" aria-hidden="true" />
                <span>Concept — Smart Building</span>
              </div>
              <SceneBoundary>
                <Se7enxScene reducedMotion={reducedMotion} />
              </SceneBoundary>
              <div className="se7enx-scene-foot">
                <span>Live</span>
                <span>Local First</span>
                <span>3D Twin</span>
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal delay={80}>
          <ul className="se7enx-features" role="list" aria-label="SE7ENX capabilities">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <li key={f.label} className="se7enx-feature" role="listitem">
                  <Icon aria-hidden="true" />
                  <span>{f.label}</span>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
