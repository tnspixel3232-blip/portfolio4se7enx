import { useState } from 'react';
import type { Shot } from '../../data/projects';
import { useLightbox } from '../Lightbox';

const VIEWS = [
  { id: 'cutaway', label: '3D CUTAWAY', shot: 0 },
  { id: 'exterior', label: 'EXTERIOR', shot: 1 },
  { id: 'exploded', label: 'EXPLODED', shot: 2 },
  { id: 'twin2d', label: '2D TWIN', shot: 3 },
] as const;

const FLOORS = [
  { code: 'RF', name: 'Rooftop — mechanical', detail: 'Mechanical services and building plant above the occupied levels.', focus: 6 },
  { code: 'L03', name: 'Level 03 — executive suites', detail: 'Executive suites S301 to S304 with room status monitoring.', focus: 0 },
  { code: 'L02', name: 'Level 02 — guest rooms', detail: 'Guest rooms R201 to R206, with occupancy and comfort services.', focus: 1 },
  { code: 'L01', name: 'Level 01 — restaurant', detail: 'Restaurant and commercial kitchen, with occupancy-aware services.', focus: 7 },
  { code: 'L00', name: 'Ground — technical plant', detail: 'Technical plant and infrastructure: pumps, tanks, distribution, UPS.', focus: 5 },
] as const;

export default function TwinViewer({ shots }: { shots: Shot[] }) {
  const [view, setView] = useState<(typeof VIEWS)[number]['id']>('cutaway');
  const [floor, setFloor] = useState(2);
  const { open } = useLightbox();
  const current = VIEWS.find((item) => item.id === view) ?? VIEWS[0];
  const shot = shots[current.shot];
  const activeFloor = FLOORS[floor];

  return (
    <div className="twin">
      <div className="twin__stage">
        <div className="twin__image">
          <img src={shot.src} alt={shot.alt} loading="lazy" decoding="async" />
          <span className="figure__index" aria-hidden="true">
            VIEW / {current.label}
          </span>
        </div>
        <div className="twin__caption">
          <span>{shot.caption}</span>
          <button
            type="button"
            className="linkline"
            style={{ minHeight: 28, paddingBlock: 2 }}
            onClick={() => open(shots, current.shot)}
          >
            Enlarge ↗
          </button>
        </div>
      </div>

      <div className="twin__side">
        <div className="twin__tabs" role="tablist" aria-label="Architectural views">
          {VIEWS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={view === item.id}
              className="twin__tab"
              onClick={() => setView(item.id)}
            >
              {item.label}
              <span aria-hidden="true">{view === item.id ? '●' : '○'}</span>
            </button>
          ))}
        </div>

        <div className="twin__floors" role="group" aria-label="Building levels">
          {FLOORS.map((item, index) => (
            <button
              key={item.code}
              type="button"
              className="twin__floor"
              data-active={floor === index}
              aria-pressed={floor === index}
              onClick={() => setFloor(index)}
            >
              <span>{item.code}</span>
              <span>{item.name}</span>
            </button>
          ))}
        </div>

        <div className="twin__floor-detail">
          <span className="micro" style={{ display: 'block', marginBottom: 6 }}>
            {activeFloor.code} — ARCHITECTURAL LEVEL
          </span>
          {activeFloor.detail}
        </div>

        <div className="twin__actions">
          <button type="button" className="btn btn--sm btn--quiet" onClick={() => open(shots, 0)} style={{ width: '100%' }}>
            All eight documented views <span className="btn__arrow" aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </div>
  );
}
