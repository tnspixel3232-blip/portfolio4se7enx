import { useEffect, useState } from 'react';
import { buildingLevels, site } from '../data/site';
import { scrollToSection } from '../lib/scroll';
import { Reveal, SectionHead, Arrow } from './ui';
import { SELECT_LEVEL_EVENT } from './Hero';

export default function BuildingSection() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const onSelect = (event: Event) => {
      const detail = (event as CustomEvent<number>).detail;
      if (typeof detail === 'number') {
        setActive(detail);
        window.setTimeout(() => {
          document.querySelector<HTMLButtonElement>(`#level-btn-${detail}`)?.focus({ preventScroll: true });
        }, 700);
      }
    };
    window.addEventListener(SELECT_LEVEL_EVENT, onSelect);
    return () => window.removeEventListener(SELECT_LEVEL_EVENT, onSelect);
  }, []);

  return (
    <section id="building" className="section building" aria-labelledby="building-title">
      <div className="gridlines" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className="shell">
        <SectionHead
          index="01 / THE BUILDING"
          title={
            <>
              Five levels.{' '}
              <br />
              <em>One system.</em>
            </>
          }
          aside={
            <>
              <p className="lead">
                The building is the argument of this portfolio: infrastructure below, people above, and a signal path
                running through all of it.
              </p>
              <p className="body">
                Every level is a layer of the same engineering problem — how a physical installation becomes something a
                person can understand and operate. Select a level to read what it carries.
              </p>
            </>
          }
        />

        <div className="building__grid">
          <Reveal className="building__diagram">
            <div className="building__svg">
              <svg viewBox="0 0 330 340" role="img" aria-label="Axonometric section of the five-level building with the selected level highlighted">
                <defs>
                  <linearGradient id="bandFade" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f5f5f2" stopOpacity="0.12" />
                    <stop offset="100%" stopColor="#f5f5f2" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                {[0, 1, 2, 3, 4].map((index) => {
                  const y = 286 - index * 54;
                  const isActive = active === index;
                  return (
                    <g key={index}>
                      <polygon
                        className="band"
                        data-active={isActive}
                        points={`62,${y} 258,${y} 258,${y + 40} 62,${y + 40}`}
                      />
                      <polygon
                        className="band"
                        data-active={isActive}
                        points={`62,${y} 258,${y} 282,${y - 18} 86,${y - 18}`}
                      />
                      <polygon
                        className="band"
                        data-active={isActive}
                        points={`258,${y} 282,${y - 18} 282,${y + 22} 258,${y + 40}`}
                      />
                      <path className="wire" d={`M62 ${y + 40} L258 ${y + 40}`} />
                      {[0.2, 0.45, 0.7].map((ratio) => (
                        <path
                          key={ratio}
                          className="wire"
                          d={`M${62 + 196 * ratio} ${y + 40} L${62 + 196 * ratio} ${y}`}
                          opacity="0.35"
                        />
                      ))}
                      <circle className="node" data-active={isActive} cx={104 + index * 8} cy={y + 20} r="2.4" />
                      <circle className="node" data-active={isActive} cx={214 - index * 6} cy={y + 26} r="2.4" />
                      <text x="288" y={y + 26} textAnchor="start">
                        {buildingLevels[index].code}
                      </text>
                    </g>
                  );
                })}
                <path className="wire" d="M155 296 L155 40" opacity="0.5" strokeDasharray="2 4" />
                <circle className="node" cx="155" cy="36" r="2.2" />
                <text x="62" y="330">
                  {site.coordinates}
                </text>
                <text x="282" y="330" textAnchor="end">
                  SECTION A–A
                </text>
              </svg>
            </div>
            <p className="micro" style={{ marginTop: 10 }}>
              FIG. 00 — AXONOMETRIC SECTION · NOT TO SCALE
            </p>
          </Reveal>

          <div className="building__list" role="list">
            {buildingLevels.map((level, index) => {
              const isActive = active === index;
              return (
                <div className="level-row" data-active={isActive} key={level.code} role="listitem">
                  <button
                    type="button"
                    id={`level-btn-${index}`}
                    className="level-row__btn"
                    aria-expanded={isActive}
                    aria-controls={`level-body-${index}`}
                    onClick={() => setActive(isActive ? -1 : index)}
                    onMouseEnter={() => setActive(index)}
                    onFocus={() => setActive(index)}
                  >
                    <span className="level-row__code">{level.code}</span>
                    <span>
                      <span className="level-row__name" style={{ display: 'block' }}>
                        {level.name}
                      </span>
                      <span className="level-row__system" style={{ display: 'block' }}>
                        {level.system}
                      </span>
                    </span>
                    <span className="level-row__count">{level.nodes}</span>
                  </button>
                  <div className="level-row__body" id={`level-body-${index}`} aria-hidden={!isActive}>
                    <div>
                      <div className="level-row__desc">
                        {level.description}
                        <br />
                        <a
                          className="level-row__link"
                          href={level.href}
                          onClick={(event) => {
                            event.preventDefault();
                            scrollToSection(level.href);
                          }}
                        >
                          Go to the evidence <Arrow className="linkline__arrow" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
