import { useState } from 'react';
import { scrollToSection } from '../../lib/scroll';
import { useMotion } from '../../lib/motion';

type LoopNode = {
  id: string;
  label: string;
  x: number;
  y: number;
  title: string;
  body: string;
  evidence: string;
  target: string;
};

const NODES: LoopNode[] = [
  {
    id: 'human',
    label: 'HUMAN',
    x: 92,
    y: 96,
    title: 'Human intent',
    body: 'A spoken sentence, a held handshape, or a tap on a room in the twin. The interface never assumes the visitor knows a group address.',
    evidence: 'Web Speech · MediaPipe · 3D room interaction',
    target: 'se7enx',
  },
  {
    id: 'interface',
    label: 'INTERFACE',
    x: 300,
    y: 96,
    title: 'Interaction layer',
    body: 'Four languages including Arabic and Algerian Darija, gesture tracking with confidence thresholds, and controls that state whether they act on a simulation or real hardware.',
    evidence: 'EN / FR / AR / DZ · RTL · gesture confidence',
    target: 'thirduni',
  },
  {
    id: 'automation',
    label: 'AUTOMATION',
    x: 418,
    y: 200,
    title: 'Rules and routing',
    body: 'Automations compile on save, can be dry-run, and emit traces. Commands leave through a bridge that holds an allowlist of addresses it may write.',
    evidence: 'KNX group-address allowlist · MQTT topics · dry-run traces',
    target: 'mqtt',
  },
  {
    id: 'device',
    label: 'DEVICE',
    x: 250,
    y: 296,
    title: 'Physical output',
    body: 'A relay closes, a dimmer moves, a blind travels. In the documented experiments this ends at a real lamp through Home Assistant and a Shelly switch.',
    evidence: 'Shelly relay · KNX actuator · 9600 baud serial',
    target: 'gesture-lighting',
  },
  {
    id: 'feedback',
    label: 'FEEDBACK',
    x: 74,
    y: 200,
    title: 'Reported state',
    body: '“Confirmed” is reserved for a device that read back the new value. Otherwise the interface reports accepted, or refuses. A stale cache is a failure, not a detail.',
    evidence: 'state read-back · confirmed vs accepted',
    target: 'se7enx',
  },
];

const PATH = 'M110 100 H282 Q300 100 316 116 L402 182 Q418 198 400 214 L282 282 Q262 296 244 284 L96 216 Q78 200 88 182 Z';

export default function ArchitectureLoop() {
  const [active, setActive] = useState(0);
  const node = NODES[active];
  const { ambient } = useMotion();

  return (
    <div className="loop">
      <div>
        <svg className="loop__svg" viewBox="0 0 500 380" role="group" aria-label="SE7ENX architecture loop: human, interface, automation, device, feedback">
          <path
            d={PATH}
            fill="none"
            stroke="rgba(245,245,242,0.18)"
            strokeWidth="1"
            strokeDasharray="3 5"
            style={{ animation: ambient ? 'dash 26s linear infinite' : undefined }}
          />
          {ambient ? (
            <>
              <circle r="2.4" fill="#f5f5f2" opacity="0.85">
                <animateMotion dur="14s" repeatCount="indefinite" path={PATH} />
              </circle>
              <circle r="2.4" fill="#f5f5f2" opacity="0.5">
                <animateMotion dur="14s" begin="7s" repeatCount="indefinite" path={PATH} />
              </circle>
            </>
          ) : null}

          {NODES.map((item, index) => {
            const width = 128;
            const height = 40;
            return (
              <g
                key={item.id}
                className="loop__node"
                data-active={index === active}
                transform={`translate(${item.x - width / 2} ${item.y - height / 2})`}
                role="button"
                tabIndex={0}
                aria-pressed={index === active}
                aria-label={`${item.label} — ${item.title}`}
                onClick={() => setActive(index)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    setActive(index);
                  }
                }}
              >
                <rect width={width} height={height} />
                <text x={width / 2} y={height / 2 + 3} textAnchor="middle">
                  {item.label}
                </text>
              </g>
            );
          })}
          <text x="250" y="352" textAnchor="middle" fill="#3a3a38" style={{ fontSize: 8, letterSpacing: '0.2em' }}>
            SIGNAL LOOP · SELECT A STAGE
          </text>
        </svg>
      </div>

      <div className="loop__panel">
        <span className="micro">
          {String(active + 1).padStart(2, '0')} / {String(NODES.length).padStart(2, '0')} — {node.label}
        </span>
        <h4 className="h3" style={{ marginTop: 2 }}>
          {node.title}
        </h4>
        <p className="small" style={{ color: 'var(--grey)', lineHeight: 1.65 }}>
          {node.body}
        </p>
        <span className="micro" style={{ lineHeight: 1.7 }}>
          {node.evidence}
        </span>
        <button
          type="button"
          className="linkline"
          style={{ marginTop: 'auto', alignSelf: 'flex-start', minHeight: 32 }}
          onClick={() => scrollToSection(node.target)}
        >
          Evidence →
        </button>
      </div>
    </div>
  );
}
