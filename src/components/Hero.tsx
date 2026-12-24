import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { useScrollProgress } from '../hooks/useScrollProgress';
import { buildingLevels, site } from '../data/site';
import { clamp, scrollToSection } from '../lib/scroll';
import { useGuide } from './GuideProvider';
import { useMotion } from '../lib/motion';
import { Arrow, Corners, SceneBoundary, SceneLoader } from './ui';

const PHASES = [
  { label: 'ARRIVAL', text: 'Five levels held together. A building that reports what it is doing.' },
  { label: 'INSPECTION', text: 'Hover a level to read the layer of engineering it carries.' },
  { label: 'SEPARATION', text: 'Physical infrastructure · human interface · automation · twin · operations.' },
  { label: 'REASSEMBLY', text: 'Separate systems, one building — and one continuous chain of feedback.' },
];

export const SELECT_LEVEL_EVENT = 'ew:select-level';

const BuildingCanvas = lazy(() => import('../scenes/building/BuildingScene'));

/** Pure-SVG stand-in used only if the WebGL scene cannot start. */
function HeroFallbackBuilding() {
  return (
    <div className="hero__canvas hero__fallback" role="img" aria-label="Diagram of the five-level smart building">
      <svg viewBox="0 0 320 340" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((level) => {
          const y = 250 - level * 38;
          return (
            <g key={level} stroke="rgba(160,170,196,0.4)" fill="rgba(232,182,90,0.04)" strokeWidth="1">
              <polygon points={`100,${y - 32} 160,${y - 16} 100,${y} 40,${y - 16}`} />
              <polygon points={`40,${y - 16} 100,${y} 100,${y + 14} 40,${y - 2}`} />
              <polygon points={`100,${y} 160,${y - 16} 160,${y - 2} 100,${y + 14}`} />
              <circle cx="128" cy={y - 6} r="1.7" fill="#e8b65a" stroke="none" />
            </g>
          );
        })}
        <path d="M100 94 V60" stroke="rgba(107,140,255,0.45)" strokeWidth="1" />
        <circle cx="100" cy="56" r="2.4" fill="#6b8cff" />
      </svg>
    </div>
  );
}

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const progress = useScrollProgress(sectionRef);
  const [phase, setPhase] = useState(0);
  const [activeLevel, setActiveLevel] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const { start } = useGuide();
  const { reduced } = useMotion();

  useEffect(() => {
    let frame = 0;
    let lastPhase = -1;
    const tick = () => {
      frame = requestAnimationFrame(tick);
      const p = progress.current;
      const next = Math.min(3, Math.floor(p * 4.2));
      if (next !== lastPhase) {
        lastPhase = next;
        setPhase(next);
      }
      if (copyRef.current) {
        const fade = clamp(1 - p * 2.6);
        copyRef.current.style.opacity = String(fade);
        copyRef.current.style.transform = `translate3d(0, ${(-p * 60).toFixed(1)}px, 0)`;
        copyRef.current.style.pointerEvents = fade < 0.25 ? 'none' : 'auto';
      }
      if (cueRef.current) cueRef.current.style.opacity = String(clamp(1 - p * 3));
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [progress]);

  const selectLevel = (index: number) => {
    setActiveLevel(index);
    window.dispatchEvent(new CustomEvent(SELECT_LEVEL_EVENT, { detail: index }));
    scrollToSection('building');
  };

  const hudLevel = hovered !== null ? buildingLevels[hovered] : null;

  return (
    <section id="enter" className="hero" ref={sectionRef} aria-label="The engineering world — introduction">
      <div className="hero__sticky">
        <SceneBoundary
          fallback={<HeroFallbackBuilding />}
        >
        <Suspense fallback={<SceneLoader label="Loading the building" className="hero__canvas scene__fallback" />}>
          <BuildingCanvas
            className="hero__canvas"
            progress={progress}
            activeLevel={activeLevel}
            onHoverLevel={(index) => setHovered(index)}
            onSelectLevel={selectLevel}
            label="Monochrome five-level smart building: architectural cutaway with sensor nodes, signal paths and moving data particles"
          />
        </Suspense>
        </SceneBoundary>

        <div className="hero__grid" aria-hidden="true">
          {Array.from({ length: 6 }, (_, index) => (
            <span key={index} />
          ))}
        </div>

        <div className="hero__inner">
          <div className="hero__top">
            <div className="hero__coords">
              <span className="mono mono--bright">{site.coordinates}</span>
              <span className="mono">EL BAYADH · ALGERIA</span>
              <span className="mono" style={{ opacity: 0.6 }}>
                {site.role}
              </span>
            </div>

            <div className="hero__levels" aria-label="Building levels">
              {buildingLevels.map((level, index) => (
                <button
                  type="button"
                  key={level.code}
                  className="hero__level"
                  data-active={activeLevel === index || hovered === index}
                  onMouseEnter={() => setHovered(index)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(index)}
                  onBlur={() => setHovered(null)}
                  onClick={() => selectLevel(index)}
                  aria-label={`Level ${level.index}: ${level.name} — ${level.system}`}
                >
                  <span aria-hidden="true" />
                  {level.code} {level.name}
                  <small>{level.nodes}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="hero__copy" ref={copyRef}>
            <div className="hero__eyebrow">
              <span className="status">
                <span className="status__dot" aria-hidden="true" />
                Engineering exhibition · 2026
              </span>
              <span className="micro hero__author">ABDELKHALEK MAMMERI / AB40D</span>
            </div>
            <h1 className="hero__title">
              <span className="hero__title-line">
                <span>The </span>
              </span>
              <span className="hero__title-line">
                <span>Engineering </span>
              </span>
              <span className="hero__title-line">
                <span>World</span>
              </span>
            </h1>
            <p className="hero__lead">
              I build intelligent systems that connect people, hardware, software and the physical world.
            </p>
            <div className="hero__actions">
              <a
                className="btn btn--solid btn--lg"
                href="#works"
                onClick={(event) => {
                  event.preventDefault();
                  scrollToSection('works');
                }}
              >
                Explore projects <Arrow />
              </a>
              <button type="button" className="btn btn--blue btn--lg" onClick={start}>
                Explore with NODE <Arrow />
              </button>
              <a className="btn btn--quiet btn--lg" href={site.cv} download>
                Download CV <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>

          <div className="hero__foot" ref={cueRef}>
            <div className="hero__phase">
              <span className="hero__phase-label">{PHASES[phase].label}</span>
              <span className="hero__phase-text">{PHASES[phase].text}</span>
            </div>
            <div className="hero__scroll" aria-hidden="true">
              Scroll to enter
              <span className="hero__scroll-track" />
            </div>
          </div>
        </div>

        <div className="hero__hud" data-visible={hudLevel !== null} aria-hidden="true">
          <span className="hero__hud-title">{hudLevel ? hudLevel.name : '—'}</span>
          <span className="hero__hud-sub">{hudLevel?.system ?? ''}</span>
          <span className="hero__hud-sub" style={{ opacity: 0.7 }}>
            {hudLevel ? `SELECT TO INSPECT · ${hudLevel.nodes}` : ''}
          </span>
          <Corners />
        </div>

        {reduced ? (
          <span className="visually-hidden">
            Ambient motion is reduced for this visitor. The building is shown as a static model; all content below is
            available as text.
          </span>
        ) : null}
      </div>
    </section>
  );
}
