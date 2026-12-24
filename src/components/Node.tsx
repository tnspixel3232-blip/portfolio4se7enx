import { useEffect, useRef, useState } from 'react';
import { nodeCopy, nodeIntro } from '../data/companion';

/**
 * NODE — an optional, scripted guide. It never opens by itself, never plays
 * audio and never covers the centre of the page.
 */
export default function Node() {
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [topic, setTopic] = useState('home');
  const [greeted, setGreeted] = useState(false);
  const bubbleRef = useRef<HTMLButtonElement>(null);

  // Appear quietly after the page has settled.
  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 1600);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const key = (entry.target as HTMLElement).dataset.node;
          if (key) setTopic(key);
        });
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 },
    );
    document.querySelectorAll<HTMLElement>('[data-node]').forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        bubbleRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (hidden) return null;

  // Step out of the way where the page ends in small links (contact, footer).
  const suppressed = topic === 'contact' && !open;

  return (
    <div
      className={['node', ready ? 'is-ready' : '', open ? 'is-open' : '', suppressed ? 'is-suppressed' : '']
        .filter(Boolean)
        .join(' ')}
    >
      {open ? (
        <div className="node__panel" role="dialog" aria-label="NODE guide">
          <div className="node__head">
            <span className="node__name">NODE</span>
            <button type="button" className="node__close" onClick={() => setOpen(false)} aria-label="Close NODE">
              ✕
            </button>
          </div>
          <p className="node__text">{nodeCopy[topic] ?? nodeIntro}</p>
          <div className="node__foot">
            <span>A small guide, not a live assistant.</span>
            <button
              type="button"
              className="node__hide"
              onClick={() => {
                setOpen(false);
                setHidden(true);
              }}
            >
              Hide
            </button>
          </div>
        </div>
      ) : null}

      <button
        type="button"
        ref={bubbleRef}
        className="node__bubble"
        onClick={() => {
          setGreeted(true);
          setOpen((value) => !value);
        }}
        aria-expanded={open}
        aria-label={open ? 'Close NODE guide' : 'Open NODE guide'}
      >
        <span className="node__eye" aria-hidden="true">
          <i />
        </span>
        {greeted ? null : (
          <span className="node__tag" aria-hidden="true">
            Hi — I&rsquo;m NODE
          </span>
        )}
      </button>
    </div>
  );
}
