import type { Room } from '../data/content';
import { ArrowLeft, Mouse, Sparkle, Zoom, Info } from './icons';

/* ---------------- mini previews (monochrome SVG) ---------------- */

function PreviewLiving() {
  return (
    <svg className="preview-svg" viewBox="0 0 200 110" aria-hidden="true">
      <rect x="12" y="14" width="176" height="82" rx="5" className="dim" />
      <line x1="12" y1="76" x2="188" y2="76" className="dim" />
      <line x1="100" y1="14" x2="100" y2="38" className="dim" />
      <circle cx="100" cy="46" r="9" className="line" />
      <circle cx="100" cy="46" r="3.2" className="fill-bright anim-pulse" />
      <line x1="100" y1="30" x2="100" y2="26" className="dim" />
      <line x1="112" y1="35" x2="117" y2="31" className="line anim-pulse" />
      <line x1="88" y1="35" x2="83" y2="31" className="line anim-pulse" />
      <rect x="52" y="76" width="96" height="14" rx="3" className="fill-dim" />
      <rect x="58" y="90" width="84" height="6" rx="3" className="dim" />
      <circle cx="174" cy="88" r="3" className="fill-bright anim-pulse" />
      <circle cx="26" cy="30" r="3.5" className="line" />
      <circle cx="26" cy="30" r="1.4" className="fill-bright anim-pulse-slow" />
    </svg>
  );
}

function PreviewControl() {
  return (
    <svg className="preview-svg" viewBox="0 0 200 110" aria-hidden="true">
      <rect x="12" y="10" width="176" height="90" rx="5" className="dim" />
      <line x1="12" y1="28" x2="188" y2="28" className="dim" />
      <circle cx="26" cy="19" r="2.6" className="fill-bright anim-pulse" />
      <line x1="36" y1="19" x2="74" y2="19" className="line" />
      <line x1="36" y1="19" x2="70" y2="19" stroke="#fff" strokeWidth="0.9" opacity="0.4" />
      <rect x="26" y="44" width="18" height="38" rx="2" className="fill-dim" />
      <rect x="52" y="58" width="18" height="24" rx="2" className="fill-dim" />
      <rect x="78" y="38" width="18" height="44" rx="2" className="fill-dim" />
      <rect x="104" y="52" width="18" height="30" rx="2" className="fill-bright" />
      <path d="M132 66a16 16 0 0 1 32 0" className="line" />
      <line x1="148" y1="66" x2="148" y2="54" className="fill-bright anim-scan" />
      <circle cx="148" cy="66" r="3" className="fill-dim" />
      <circle cx="26" cy="94" r="2" className="fill-bright anim-pulse" />
      <circle cx="36" cy="94" r="2" className="fill-bright anim-pulse-slow" />
      <circle cx="46" cy="94" r="2" className="fill-dim" />
    </svg>
  );
}

function PreviewNatural() {
  return (
    <svg className="preview-svg" viewBox="0 0 200 110" aria-hidden="true">
      <rect x="12" y="12" width="176" height="86" rx="5" className="dim" />
      <circle cx="100" cy="50" r="7" className="line" />
      <circle cx="100" cy="50" r="3" className="fill-bright anim-pulse" />
      <path d="M100 22a28 28 0 0 1 24 16" className="line anim-pulse" />
      <path d="M100 22a28 28 0 0 0-24 16" className="line anim-pulse" />
      <path d="M100 12a38 38 0 0 1 34 22" className="dim anim-pulse-slow" />
      <path d="M100 12a38 38 0 0 0-34 22" className="dim anim-pulse-slow" />
      <line x1="46" y1="88" x2="154" y2="88" className="dim" />
      <path d="M52 88l6-9 5 9 6-12 6 12 7-8 5 8 6-13 6 13 6-9 5 9" className="line anim-wave" />
    </svg>
  );
}

function PreviewLab() {
  return (
    <svg className="preview-svg" viewBox="0 0 200 110" aria-hidden="true">
      <rect x="12" y="12" width="176" height="86" rx="5" className="dim" />
      <circle cx="48" cy="36" r="4" className="fill-dim" />
      <circle cx="92" cy="30" r="4" className="fill-dim" />
      <circle cx="148" cy="34" r="4" className="fill-bright anim-pulse" />
      <circle cx="68" cy="72" r="4" className="fill-dim" />
      <circle cx="126" cy="74" r="4" className="fill-dim" />
      <line x1="48" y1="36" x2="92" y2="30" className="dim" />
      <line x1="92" y1="30" x2="148" y2="34" className="dim" />
      <line x1="48" y1="36" x2="68" y2="72" className="dim" />
      <line x1="148" y1="34" x2="126" y2="74" className="dim" />
      <line x1="68" y1="72" x2="126" y2="74" className="dim" />
      <line x1="92" y1="30" x2="68" y2="72" className="line" />
      <line x1="92" y1="30" x2="126" y2="74" className="dim" />
      <rect x="28" y="90" width="30" height="8" rx="2" className="line" />
      <rect x="28" y="90" width="22" height="8" rx="2" fill="#ffffff" opacity="0.85" />
      <circle cx="172" cy="90" r="2.4" className="fill-bright anim-pulse" />
    </svg>
  );
}

function Preview({ id }: { id: string }) {
  switch (id) {
    case 'smart-living':
      return <PreviewLiving />;
    case 'building-control':
      return <PreviewControl />;
    case 'natural-interaction':
      return <PreviewNatural />;
    case 'operations-lab':
      return <PreviewLab />;
    default:
      return <PreviewLiving />;
  }
}

/* ---------------- panel ---------------- */

interface InfoPanelProps {
  selected: Room | null;
  onBack: () => void;
}

export default function InfoPanel({ selected, onBack }: InfoPanelProps) {
  if (!selected) {
    return (
      <aside className="hotel-panel panel-overview" aria-label="Hotel overview">
        <div className="panel-tag">
          <Sparkle aria-hidden="true" />
          Interactive 3D
        </div>
        <h3 className="display overview-title">Explore the Smart Hotel</h3>
        <p>
          This is a visual representation of the possibilities of SE7ENX — four connected rooms
          exploring intelligent everyday spaces, building control, natural interaction and the
          platform’s operations.
        </p>
        <div className="tips">
          <div className="tip">
            <Mouse aria-hidden="true" />
            Drag to orbit the building
          </div>
          <div className="tip">
            <Zoom aria-hidden="true" />
            Scroll or pinch to zoom
          </div>
          <div className="tip">
            <Info aria-hidden="true" />
            Click a room, or use the list below
          </div>
        </div>
      </aside>
    );
  }

  return (
    <aside className="hotel-panel" aria-label={`${selected.title} details`} aria-live="polite">
      <div className="panel-tag">
        Room {selected.num} <span className="sep">·</span> <span className="sim">{selected.status}</span>
      </div>
      <h3 className="display">{selected.title}</h3>
      <p className="panel-desc">{selected.description}</p>
      <ul className="concepts">
        {selected.concepts.map((c) => (
          <li key={c.term}>
            <span>
              <b>{c.term}.</b> {c.detail}
            </span>
          </li>
        ))}
      </ul>
      <div className="preview-box">
        <div className="preview-title">SE7ENX preview — simulated</div>
        <Preview id={selected.id} />
      </div>
      <button className="hotel-back" type="button" onClick={onBack}>
        <ArrowLeft aria-hidden="true" />
        Back to overview
      </button>
    </aside>
  );
}
