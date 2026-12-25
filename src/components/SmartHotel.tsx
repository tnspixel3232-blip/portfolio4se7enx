import { useCallback, useEffect, useState } from 'react';
import HotelScene from './HotelScene';
import InfoPanel from './InfoPanel';
import { ROOMS, type RoomId } from '../data/content';
import { useReducedMotion, useWebGL } from '../hooks/useReducedMotion';
import { Building, Info } from './icons';

export default function SmartHotel() {
  const [selected, setSelected] = useState<RoomId | null>(null);
  const [hovered, setHovered] = useState<RoomId | null>(null);
  const [ready, setReady] = useState(false);
  const reducedMotion = useReducedMotion();
  const webgl = useWebGL();

  const select = useCallback((id: RoomId | null) => {
    setSelected(id);
  }, []);

  // ESC returns to the overview
  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  const selectedRoom = selected ? ROOMS.find((r) => r.id === selected) ?? null : null;

  return (
    <section id="hotel" className="section" aria-label="Interactive 3D smart hotel">
      <div className="container">
        <div className="section-head">
          <div>
            <div className="section-label">
              The Digital Twin <span className="sep">/</span> 001
            </div>
            <h2 className="display">
              SE7ENX
              <br />
              <span className="display-outline">The Smart Hotel</span>
            </h2>
          </div>
          <p className="section-sub">
            A miniature, monochrome digital twin of a smart building — four connected rooms, one
            intelligent facade. Rotate it, zoom in, and click a room to discover what the future
            of SE7ENX could look like.
          </p>
        </div>

        <div className="hotel-wrap">
          <div className="hotel-top">
            <div className="left">
              <Building aria-hidden="true" />
              <span>
                <b>SE7ENX · Smart Hotel</b>
                <span>Interactive 3D representation — not a production deploy</span>
              </span>
            </div>
            <div className="hotel-status">
              <span className="dot" aria-hidden="true" />
              {selectedRoom ? `Viewing · Room ${selectedRoom.num}` : 'Overview · Live'}
            </div>
          </div>

          <div className="hotel-body">
            <div className="hotel-stage">
              {webgl === 'supported' ? (
                <>
                  <HotelScene
                    selected={selected}
                    hovered={hovered}
                    reducedMotion={reducedMotion}
                    onSelect={select}
                    onHover={setHovered}
                    onReady={() => setReady(true)}
                  />
                  <div className="hotel-hint" aria-hidden="true">
                    <span>Drag — orbit</span>
                    <span>Scroll — zoom</span>
                    <span>Click — inspect</span>
                  </div>
                  <div className={`hotel-loading ${ready ? 'hidden' : ''}`} role="status" aria-label="Loading 3D scene">
                    <div className="loader-inner">
                      <div className="loader-ring" aria-hidden="true" />
                      <span>Initialising digital twin</span>
                    </div>
                  </div>
                </>
              ) : webgl === 'unsupported' ? (
                <div className="hotel-fallback">
                  <div>
                    <h3 className="display">3D unavailable</h3>
                    <p>
                      Your browser or device does not support WebGL — or it was disabled. The hotel
                      is shown as a static concept below.
                    </p>
                    <FallbackCard />
                  </div>
                </div>
              ) : (
                <div className="hotel-loading" role="status" aria-label="Checking WebGL">
                  <div className="loader-inner">
                    <div className="loader-ring" aria-hidden="true" />
                    <span>Checking 3D support</span>
                  </div>
                </div>
              )}
            </div>

            <InfoPanel selected={selectedRoom} onBack={() => select(null)} />
          </div>

          <div className="hotel-chips" role="group" aria-label="Select a room">
            {ROOMS.map((room) => (
              <button
                key={room.id}
                type="button"
                className={`room-chip ${selected === room.id ? 'active' : ''}`}
                aria-pressed={selected === room.id}
                aria-label={`Room ${room.num}: ${room.title}`}
                onClick={() => select(selected === room.id ? null : room.id)}
                onMouseEnter={() => setHovered(room.id)}
                onMouseLeave={() => setHovered(null)}
              >
                <span className="chip-num">{room.num}</span>
                {room.shortTitle}
              </button>
            ))}
          </div>
        </div>

        <p className="footnote">
          <Info aria-hidden="true" />
          The hotel is a visual representation of the possibilities of SE7ENX — not a claim that
          every feature is already deployed in a real building. All previews are labelled
          simulations.
        </p>
      </div>
    </section>
  );
}

/* Static fallback illustration for no-WebGL visitors */
function FallbackCard() {
  return (
    <svg viewBox="0 0 320 220" className="fallback-svg" role="img" aria-label="Static illustration of the SE7ENX smart hotel">
      <rect x="0" y="0" width="320" height="220" fill="none" />
      <g stroke="rgba(255,255,255,0.5)" fill="none" strokeWidth="1.5">
        <rect x="104" y="26" width="112" height="12" rx="2" />
        <rect x="96" y="42" width="128" height="24" rx="2" />
        <rect x="96" y="70" width="128" height="24" rx="2" />
        <rect x="96" y="98" width="128" height="24" rx="2" />
        <rect x="96" y="126" width="128" height="24" rx="2" />
        <rect x="76" y="154" width="168" height="12" rx="2" />
      </g>
      <g fill="#fff" opacity="0.9">
        <rect x="108" y="47" width="22" height="9" rx="1" />
        <rect x="138" y="47" width="22" height="9" rx="1" />
        <rect x="168" y="47" width="22" height="9" rx="1" />
        <rect x="108" y="75" width="22" height="9" rx="1" />
        <rect x="168" y="75" width="22" height="9" rx="1" />
        <rect x="138" y="103" width="22" height="9" rx="1" />
        <rect x="108" y="103" width="22" height="9" rx="1" />
        <rect x="168" y="103" width="22" height="9" rx="1" />
        <rect x="138" y="131" width="22" height="9" rx="1" />
      </g>
      <circle cx="160" cy="10" r="4" fill="#fff" />
      <line x1="160" y1="14" x2="160" y2="24" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" />
    </svg>
  );
}
