import { useGuide } from './GuideProvider';

function NodeGlyph({ active = false }: { active?: boolean }) {
  return (
    <svg className="node-glyph" viewBox="0 0 28 24" aria-hidden="true" data-active={active}>
      <rect x="2.5" y="2.5" width="23" height="16" rx="2" fill="none" stroke="currentColor" strokeOpacity="0.5" />
      <rect x="6" y="7" width="16" height="7" rx="1" fill="#0b0b0b" stroke="currentColor" strokeOpacity="0.35" />
      <rect className="node-glyph__eye" x="8.4" y="9.4" width="4.2" height="2.4" fill="currentColor" />
      <rect className="node-glyph__eye" x="15.4" y="9.4" width="4.2" height="2.4" fill="currentColor" />
      <path d="M14 2.5v-2" stroke="currentColor" strokeOpacity="0.5" />
      <circle cx="14" cy="0.9" r="1.1" fill="currentColor" />
      <path d="M9.5 16.6h9" stroke="currentColor" strokeOpacity="0.5" />
    </svg>
  );
}

export default function Dock() {
  const { dockOpen, setDockOpen, chapter, index, chapters, status, speaking, play, pause, resume, stop, next, prev, follow } =
    useGuide();

  if (!dockOpen) {
    return (
      <div className="dock" data-open="false">
        <button type="button" className="dock__trigger" onClick={() => setDockOpen(true)} aria-expanded={false}>
          <NodeGlyph />
          <span className="status__dot" aria-hidden="true" />
          Ask NODE for the tour
        </button>
      </div>
    );
  }

  return (
    <aside className="dock" data-open="true" aria-label="NODE guide">
      <div className="dock__panel">
        <div className="dock__head">
          <span className="dock__title">
            <NodeGlyph active={status === 'speaking'} />
            <span className="status__dot" aria-hidden="true" />
            NODE
            <span className="micro" style={{ letterSpacing: '0.12em' }}>
              {status === 'speaking' ? '/ SPEAKING' : status === 'paused' ? '/ PAUSED' : '/ READY'}
            </span>
          </span>
          <button
            type="button"
            className="icon-btn"
            style={{ width: 32, height: 32, border: 'none' }}
            onClick={() => {
              stop();
              setDockOpen(false);
            }}
            aria-label="Close the NODE guide"
          >
            ✕
          </button>
        </div>
        <div className="dock__body">
          <div className="dock__chapter">
            {chapter.label} — {String(index + 1).padStart(2, '0')}/{String(chapters.length).padStart(2, '0')}
          </div>
          <p className="dock__text" aria-live="polite">
            {chapter.text}
          </p>
          <div className="dock__controls">
            {status === 'speaking' ? (
              <button type="button" className="btn btn--sm" onClick={pause}>
                Pause
              </button>
            ) : (
              <button type="button" className="btn btn--sm btn--solid" onClick={() => (status === 'paused' ? resume() : play())}>
                {status === 'paused' ? 'Resume' : 'Listen'}
              </button>
            )}
            <button type="button" className="btn btn--sm" onClick={follow}>
              Show me
            </button>
            <button type="button" className="btn btn--sm" onClick={stop} disabled={status === 'idle'}>
              Stop
            </button>
          </div>
          <div className="dock__nav">
            <button type="button" className="linkline" onClick={prev} disabled={index === 0} style={{ minHeight: 32 }}>
              ← Prev
            </button>
            <span className="dock__count">
              {String(index + 1).padStart(2, '0')} / {String(chapters.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              className="linkline"
              onClick={next}
              disabled={index === chapters.length - 1}
              style={{ minHeight: 32 }}
            >
              Next →
            </button>
          </div>
          {speaking ? <p className="visually-hidden">NODE is narrating this chapter.</p> : null}
        </div>
      </div>
      <button
        type="button"
        className="dock__trigger"
        onClick={() => {
          stop();
          setDockOpen(false);
        }}
        aria-expanded
      >
        <span className="status__dot status__dot--idle" aria-hidden="true" />
        Hide NODE
      </button>
    </aside>
  );
}
