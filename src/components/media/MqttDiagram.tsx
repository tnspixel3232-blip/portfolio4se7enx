import { useMotion } from '../../lib/motion';

const BLOCKS = [
  { id: 'nodered', title: 'NODE-RED', sub: 'ZimaBoard 832', x: 14 },
  { id: 'broker', title: 'MOSQUITTO', sub: 'Proxmox LXC', x: 172 },
  { id: 'tasker', title: 'TASKER', sub: 'Android device', x: 330 },
  { id: 'termux', title: 'TERMUX', sub: 'shell execution', x: 488 },
];

export default function MqttDiagram() {
  const { ambient } = useMotion();

  return (
    <div className="mqtt">
      <svg viewBox="0 0 650 200" role="img" aria-label="Command routing: Node-RED publishes over MQTT to a Mosquitto broker, an Android device subscribes with Tasker, Termux executes the command">
        <defs>
          <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M0 0 L8 4 L0 8" fill="none" stroke="#8a8a84" strokeWidth="1" />
          </marker>
        </defs>

        {BLOCKS.map((block, index) => (
          <g key={block.id}>
            <rect x={block.x} y={70} width={130} height={62} fill="rgba(245,245,242,0.025)" stroke="rgba(245,245,242,0.28)" />
            <text x={block.x + 14} y={94} style={{ fill: '#f5f5f2', fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.16em' }}>
              {block.title}
            </text>
            <text x={block.x + 14} y={112} style={{ fill: '#6a6a68', fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.1em' }}>
              {block.sub}
            </text>
            {index < BLOCKS.length - 1 ? (
              <g>
                <line
                  x1={block.x + 130}
                  y1={101}
                  x2={BLOCKS[index + 1].x - 10}
                  y2={101}
                  stroke="#8a8a84"
                  strokeWidth="1"
                  markerEnd="url(#arrow)"
                  strokeDasharray="4 4"
                />
                <text
                  x={block.x + 140}
                  y={90}
                  style={{ fill: '#4a4a46', fontFamily: 'var(--font-mono)', fontSize: 7, letterSpacing: '0.12em' }}
                >
                  {index === 0 ? 'PUBLISH' : index === 1 ? 'SUBSCRIBE' : 'EXECUTE'}
                </text>
                {ambient ? (
                  <circle r="2" fill="#f5f5f2">
                    <animateMotion
                      dur="2.6s"
                      begin={`${index * 0.7}s`}
                      repeatCount="indefinite"
                      path={`M${block.x + 130} 101 L${BLOCKS[index + 1].x - 10} 101`}
                    />
                  </circle>
                ) : null}
              </g>
            ) : null}
          </g>
        ))}

        <text x="14" y="40" style={{ fill: '#6a6a68', fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.2em' }}>
          LOCAL NETWORK · NO CLOUD IN THE PATH
        </text>
        <text x="14" y="162" style={{ fill: '#4a4a46', fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.14em' }}>
          TOPIC ew/command
        </text>
        <line x1="14" y1="170" x2="636" y2="170" stroke="rgba(245,245,242,0.1)" />
        <text x="636" y="188" textAnchor="end" style={{ fill: '#4a4a46', fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.14em' }}>
          ACTION EXECUTED
        </text>
      </svg>
    </div>
  );
}
