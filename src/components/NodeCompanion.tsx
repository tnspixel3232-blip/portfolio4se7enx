import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { useGuide } from './GuideProvider';
import { companionLineFor, companionSections } from '../data/companion';
import NodeGlyph from './NodeGlyph';
import { SceneBoundary } from './ui';

const NodeScene = lazy(() => import('../scenes/guide/NodeScene'));

const SECTION_LABELS: Record<string, string> = {
  enter: 'HOME',
  building: 'THE BUILDING',
  works: 'SELECTED WORKS',
  se7enx: 'SE7ENX',
  thirduni: 'SE7ENX × THIRDUNI',
  aurel: 'AUREL HOUSE',
  nexora: 'NEXORA',
  neurohand: 'NEUROHAND',
  'sign-language': 'HAND-SIGN RECOGNITION',
  'gesture-lighting': 'GESTURE → LIGHTING',
  mqtt: 'MQTT COMMAND SYSTEM',
  signal: 'THE SIGNAL PATH',
  recognition: 'RECOGNITION',
  trajectory: 'TRAJECTORY',
  about: 'ABOUT',
  contact: 'CONTACT',
};

/** Watches the journey and tells NODE which part of the site is on screen. */
function useSectionWatch(onChange: (id: string) => void) {
  const seen = useRef(onChange);
  seen.current = onChange;

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const ratios = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          ratios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }
        let bestId = '';
        let bestRatio = 0;
        for (const [id, ratio] of ratios) {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }
        if (bestId && bestRatio > 0.35) seen.current(bestId);
      },
      { threshold: [0, 0.2, 0.35, 0.5, 0.75, 1], rootMargin: '-10% 0px -10% 0px' },
    );

    for (const id of companionSections) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, []);
}

export default function NodeCompanion() {
  const {
    panelOpen,
    setPanelOpen,
    pose,
    status,
    supported,
    muted,
    toggleMute,
    section,
    setSection,
    caption,
    captionLabel,
    narrating,
    index,
    chapters,
    play,
    pause,
    prev,
    next,
    stop,
    follow,
  } = useGuide();

  useSectionWatch(setSection);

  const [bubble, setBubble] = useState(false);
  const [bubbleDismissed, setBubbleDismissed] = useState(false);

  // A single, silent hello — no audio is ever started without an explicit action.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.sessionStorage?.getItem('ab40d-node-hello') === '1') return;
    const timer = window.setTimeout(() => {
      setBubble(true);
      window.sessionStorage?.setItem('ab40d-node-hello', '1');
    }, 2600);
    return () => window.clearTimeout(timer);
  }, []);

  const line = companionLineFor(section);
  const statusLabel =
    status === 'speaking' ? 'SPEAKING' : status === 'paused' ? 'PAUSED' : muted ? 'MUTED' : 'READY';

  return (
    <aside className="companion" data-open={panelOpen} aria-label="NODE — engineering guide">
      {!panelOpen && bubble && !bubbleDismissed ? (
        <div className="companion__bubble">
          <button type="button" className="companion__bubble-body" onClick={() => setPanelOpen(true)}>
            <span className="companion__bubble-label">
              <NodeGlyph />
              NODE
            </span>
            <span>{line.text}</span>
          </button>
          <button
            type="button"
            className="companion__bubble-close"
            onClick={() => setBubbleDismissed(true)}
            aria-label="Dismiss NODE's message"
          >
            ✕
          </button>
        </div>
      ) : null}

      {panelOpen ? (
        <div className="companion__panel">
          <header className="companion__head">
            <span className="companion__id">
              <NodeGlyph active={status === 'speaking'} />
              <span className="companion__name">NODE</span>
              <span className="companion__state" data-state={status}>
                {statusLabel}
              </span>
            </span>
            <span className="companion__head-actions">
              <button
                type="button"
                className="companion__icon"
                onClick={toggleMute}
                aria-pressed={muted}
                aria-label={muted ? 'Unmute narration' : 'Mute narration'}
                title={muted ? 'Unmute narration' : 'Mute narration'}
              >
                {muted ? '🔇' : '🔊'}
              </button>
              <button
                type="button"
                className="companion__icon"
                onClick={() => {
                  stop();
                  setPanelOpen(false);
                }}
                aria-label="Minimise NODE"
                title="Minimise NODE"
              >
                —
              </button>
            </span>
          </header>

          <div className="companion__stage">
            <SceneBoundary fallback={<div className="companion__static"><NodeGlyph active /></div>}>
              <Suspense fallback={<div className="companion__static"><NodeGlyph active /></div>}>
                <NodeScene pose={pose} className="companion__canvas" mini />
              </Suspense>
            </SceneBoundary>
            <span className="companion__where" key={section}>
              <i aria-hidden="true" />
              {SECTION_LABELS[section] ?? 'THE ENGINEERING WORLD'}
            </span>
          </div>

          <p className="companion__caption" aria-live="polite">
            <span className="companion__caption-label">{captionLabel}</span>
            {caption}
          </p>

          <div className="companion__controls">
            {muted ? (
              <button type="button" className="btn btn--solid btn--sm" onClick={toggleMute}>
                Unmute
              </button>
            ) : (
              <button
                type="button"
                className="btn btn--solid btn--sm"
                onClick={() => (status === 'speaking' ? pause() : play())}
                disabled={!supported}
              >
                {status === 'speaking' ? 'Pause' : status === 'paused' ? 'Resume' : supported ? 'Listen' : 'Captions only'}
              </button>
            )}
            <button type="button" className="btn btn--sm" onClick={stop} disabled={status === 'idle' && !narrating}>
              Stop
            </button>
            <span className="companion__spacer" />
            <button type="button" className="companion__icon" onClick={prev} disabled={index === 0} aria-label="Previous chapter">
              ←
            </button>
            <button
              type="button"
              className="companion__icon"
              onClick={next}
              disabled={index === chapters.length - 1}
              aria-label="Next chapter"
            >
              →
            </button>
          </div>

          <div className="companion__foot">
            <button type="button" className="companion__show" onClick={follow}>
              Show me
              <span aria-hidden="true">→</span>
            </button>
            <span className="companion__count">
              {String(index + 1).padStart(2, '0')} / {String(chapters.length).padStart(2, '0')}
              {!supported ? ' · captions only' : ''}
            </span>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className="companion__launcher"
          onClick={() => setPanelOpen(true)}
          aria-expanded={false}
          aria-label="Open NODE, the engineering guide"
        >
          <NodeGlyph active={status === 'speaking'} />
          <span>NODE</span>
          {status === 'speaking' ? <i className="companion__pulse" aria-hidden="true" /> : null}
        </button>
      )}
    </aside>
  );
}
