import { useState } from 'react';
import { useMotion } from '../../lib/motion';

const DEVICES = [
  { id: 'lamp', label: 'CEILING LIGHT', state: 'ON · 78%', x: 200, y: 120 },
  { id: 'shutter', label: 'SHUTTER', state: 'OPEN · 100%', x: 316, y: 208 },
  { id: 'plug', label: 'SMART PLUG', state: 'OFF', x: 128, y: 246 },
] as const;

export default function ThirduniRoom() {
  const { ambient } = useMotion();
  const [selected, setSelected] = useState(0);
  const active = DEVICES[selected];

  return (
    <div className="room">
      <div className="room__stage">
        <div className="room__chips">
          <span className="v-chip" data-level="simulated">
            SIMULATED DEVICES
          </span>
          <span className="v-chip" data-level="verified">
            BROWSER PROTOTYPE
          </span>
        </div>

        <svg viewBox="0 0 420 320" role="img" aria-label="Isometric schematic of the SE7ENX prototype room with three interactive devices">
          <defs>
            <radialGradient id="lampGlow" cx="50%" cy="30%" r="60%">
              <stop offset="0%" stopColor="#f5f5f2" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#f5f5f2" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f5f5f2" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#f5f5f2" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* room shell */}
          <polygon points="70,86 286,50 366,92 150,132" fill="rgba(245,245,242,0.04)" stroke="rgba(245,245,242,0.28)" />
          <polygon points="70,86 150,132 150,290 70,236" fill="rgba(245,245,242,0.02)" stroke="rgba(245,245,242,0.22)" />
          <polygon points="150,132 366,92 366,246 150,290" fill="rgba(245,245,242,0.012)" stroke="rgba(245,245,242,0.22)" />

          {/* floor grid */}
          {[0.25, 0.5, 0.75].map((ratio) => (
            <g key={ratio} opacity="0.16">
              <line
                x1={150 + (366 - 150) * ratio}
                y1={132 + (92 - 132) * ratio}
                x2={150 + (366 - 150) * ratio}
                y2={290 + (246 - 290) * ratio}
                stroke="#f5f5f2"
              />
              <line
                x1={150 + (70 - 150) * ratio}
                y1={290 + (236 - 290) * ratio}
                x2={150 + (366 - 150) * ratio}
                y2={290 + (246 - 290) * ratio}
                stroke="#f5f5f2"
              />
            </g>
          ))}

          {/* light cone */}
          <g opacity={ambient ? 1 : 0.75}>
            <ellipse cx="206" cy="262" rx="86" ry="30" fill="url(#lampGlow)" opacity="0.5" />
            <polygon points="200,132 246,258 166,258" fill="url(#cone)" />
          </g>

          {/* furniture */}
          <g fill="rgba(245,245,242,0.06)" stroke="rgba(245,245,242,0.2)">
            <polygon points="178,236 250,222 274,232 202,246" />
            <polygon points="178,236 202,246 202,268 178,258" />
            <polygon points="202,246 274,232 274,254 202,268" />
            <polygon points="286,180 322,174 334,180 298,186" />
            <polygon points="298,186 334,180 334,214 298,220" />
          </g>

          {/* devices */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Ceiling light, simulated on at 78 percent"
            onClick={() => setSelected(0)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') setSelected(0);
            }}
            style={{ cursor: 'pointer' }}
          >
            <circle cx="206" cy="120" r="16" fill={selected === 0 ? 'rgba(245,245,242,0.16)' : 'transparent'} />
            <path d="M198 116 h16 l-3 8 h-10 z" fill="#f5f5f2" opacity={selected === 0 ? 1 : 0.6} stroke="#080808" />
            <circle cx={206} cy={120} r={selected === 0 ? 4 : 3} fill="#f5f5f2" />
          </g>
          <g
            role="button"
            tabIndex={0}
            aria-label="Shutter, simulated open"
            onClick={() => setSelected(1)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') setSelected(1);
            }}
            style={{ cursor: 'pointer' }}
          >
            <rect x="330" y="196" width="26" height="34" fill="none" stroke={selected === 1 ? '#f5f5f2' : 'rgba(245,245,242,0.4)'} />
            {[0, 1, 2, 3].map((line) => (
              <line
                key={line}
                x1="332"
                x2="354"
                y1={202 + line * 6}
                y2={202 + line * 6}
                stroke={selected === 1 ? '#f5f5f2' : 'rgba(245,245,242,0.35)'}
              />
            ))}
          </g>
          <g
            role="button"
            tabIndex={0}
            aria-label="Smart plug, simulated off"
            onClick={() => setSelected(2)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') setSelected(2);
            }}
            style={{ cursor: 'pointer' }}
          >
            <rect
              x="112"
              y="240"
              width="28"
              height="20"
              fill="rgba(245,245,242,0.05)"
              stroke={selected === 2 ? '#f5f5f2' : 'rgba(245,245,242,0.4)'}
            />
            <circle cx="126" cy="250" r="4" fill="none" stroke={selected === 2 ? '#f5f5f2' : 'rgba(245,245,242,0.4)'} />
          </g>

          <text x="70" y="308" style={{ fill: '#4a4a46', fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.18em' }}>
            PROTOTYPE SCHEMATIC — NOT A SCREENSHOT
          </text>
        </svg>
      </div>

      <div className="room__panel">
        <span className="micro">SELECTED DEVICE</span>
        <h4 className="h3" style={{ marginTop: 4 }}>
          {active.label}
        </h4>
        <span className="status" style={{ marginTop: 2 }}>
          <span className="status__dot" aria-hidden="true" />
          {active.state}
        </span>
        <div className="room__switcher" role="group" aria-label="Simulated devices">
          {DEVICES.map((device, index) => (
            <button
              key={device.id}
              type="button"
              className="room__device"
              aria-pressed={selected === index}
              onClick={() => setSelected(index)}
            >
              {device.label}
            </button>
          ))}
        </div>
        <p className="micro" style={{ lineHeight: 1.8, marginTop: 12 }}>
          The real prototype renders this room in WebGL with a browser 3D scene. This page shows a schematic so that the
          distinction between the simulated demo and a physical installation stays visible.
        </p>
      </div>
    </div>
  );
}
