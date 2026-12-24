import { Suspense, lazy } from 'react';
import { useGuide } from './GuideProvider';
import { Reveal, SectionHead, Arrow, Corners, SceneBoundary, SceneFallback, SceneLoader } from './ui';
import { useMotion } from '../lib/motion';

const NodeScene = lazy(() => import('../scenes/guide/NodeScene'));

export default function GuideSection() {
  const { chapters, chapter, index, pose, status, supported, message, speaking, select, play, pause, resume, stop, follow } =
    useGuide();
  const { reduced } = useMotion();

  return (
    <section id="guide" className="section guide" aria-labelledby="guide-title">
      <div className="shell">
        <SectionHead
          index="02 / THE GUIDE"
          title={
            <>
              NODE{' '}
              <br />
              <em>shows the way.</em>
            </>
          }
          aside={
            <>
              <p className="lead">
                NODE is a scripted mechanical guide, built procedurally for this exhibition. It speaks only when you ask
                it to, and the full script stays on screen as text.
              </p>
              <p className="body">
                It is an animated character, not an AI assistant and not a live chatbot. Every line is written and
                fact-checked against the documented work.
              </p>
            </>
          }
        />

        <div className="guide__grid">
          <Reveal className="guide__stage">
            <div className="guide__frame">
              <Corners />
              <div className="guide__canvas">
                <SceneBoundary fallback={<SceneFallback label="Static view: NODE guide character" />}>
                  <Suspense fallback={<SceneLoader label="Loading NODE" className="scene__fallback" />}>
                    <NodeScene pose={pose} />
                  </Suspense>
                </SceneBoundary>
              </div>
              <div className="guide__hud" aria-hidden="true">
                <span className="mono mono--bright">NODE — GUIDE UNIT 01</span>
                <span className="mono">
                  {status === 'speaking' ? 'TRANSMITTING' : status === 'paused' ? 'PAUSED' : 'STANDBY'}
                </span>
              </div>
              <div className="guide__hud guide__hud--bottom" aria-hidden="true">
                <span className="micro">PROCEDURAL GEOMETRY / NO RIGGED GLB</span>
                <span className="micro">{speaking ? 'MOUTH ACTIVE' : 'IDLE'}</span>
              </div>
            </div>
            <p className="micro" style={{ marginTop: 10 }}>
              FIG. 02 — NODE, MONOCHROME GUIDE UNIT. MOUTH MOVEMENT IS APPROXIMATE, NOT PHONEME-SYNCHRONISED.
            </p>
          </Reveal>

          <div className="guide__script">
            <div className="guide__chapters" role="tablist" aria-label="NODE script chapters">
              {chapters.map((item, chapterIndex) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  id={`guide-tab-${item.id}`}
                  aria-controls="guide-reader"
                  aria-selected={chapterIndex === index}
                  tabIndex={chapterIndex === index ? 0 : -1}
                  className="guide__chapter"
                  onClick={() => select(chapterIndex)}
                  onKeyDown={(event) => {
                    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
                      event.preventDefault();
                      select((chapterIndex + 1) % chapters.length);
                    }
                    if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
                      event.preventDefault();
                      select((chapterIndex - 1 + chapters.length) % chapters.length);
                    }
                  }}
                >
                  <span className="micro">{item.label}</span>
                  <span>{item.heading}</span>
                </button>
              ))}
            </div>

            <div
              className="guide__reader"
              role="tabpanel"
              id="guide-reader"
              aria-labelledby={`guide-tab-${chapter.id}`}
              aria-live="polite"
            >
              <div className="guide__reader-head">
                <span className="mono mono--bright">
                  {String(index + 1).padStart(2, '0')} / {String(chapters.length).padStart(2, '0')}
                </span>
                <span className="status">
                  <span className={`status__dot${speaking ? '' : ' status__dot--idle'}`} aria-hidden="true" />
                  {status === 'unsupported' ? 'CAPTIONS ONLY' : status.toUpperCase()}
                </span>
              </div>
              <h3 className="guide__reader-title">{chapter.heading}</h3>
              <p className="guide__reader-text">{chapter.text}</p>

              <div className="guide__controls">
                {status === 'speaking' ? (
                  <button type="button" className="btn btn--sm" onClick={pause}>
                    Pause narration
                  </button>
                ) : (
                  <button type="button" className="btn btn--sm btn--solid" onClick={() => (status === 'paused' ? resume() : play())}>
                    {status === 'paused' ? 'Resume' : 'Play narration'}
                  </button>
                )}
                <button type="button" className="btn btn--sm" onClick={stop} disabled={status === 'idle'}>
                  Stop
                </button>
                <button type="button" className="btn btn--sm" onClick={follow}>
                  Go to section <Arrow />
                </button>
              </div>

              {!supported || message ? (
                <p className="dock__msg">{message ?? 'Speech synthesis is unavailable. The script above is the full narration.'}</p>
              ) : null}

              <p className="dock__msg">
                Narration uses your browser’s speech synthesis. No audio is downloaded, no recording is made, and nothing
                plays until you choose it. Reduced-motion visitors get a still character.
                {reduced ? ' Reduced motion is active.' : ''}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
