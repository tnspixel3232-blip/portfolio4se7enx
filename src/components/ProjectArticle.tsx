import { Suspense, lazy, useEffect, useRef, type ReactNode } from 'react';
import type { Project } from '../data/projects';
import { verificationLabels } from '../data/projects';
import { Reveal, TagList } from './ui';

const HandMedia = lazy(() => import('./media/HandMedia'));
import Gallery from './media/Gallery';
import ArchitectureLoop from './media/ArchitectureLoop';
import ThirduniRoom from './media/ThirduniRoom';
import TwinViewer from './media/TwinViewer';
import SignPipeline from './media/SignPipeline';
import GestureChain from './media/GestureChain';
import MqttDiagram from './media/MqttDiagram';
import { SceneLoader } from './ui';
import { useGuide } from './GuideProvider';

/** Native <details> kept uncontrolled so visitors can open and close it freely. */
function Detail({
  defaultOpen,
  children,
}: {
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.open = Boolean(defaultOpen);
  }, [defaultOpen]);

  return <details ref={ref}>{children}</details>;
}

function Media({ project }: { project: Project }) {
  switch (project.variant) {
    case 'flagship':
      return (
        <>
          <Reveal className="project__media">
            <ArchitectureLoop />
          </Reveal>
          <Reveal className="project__media">
            <Gallery shots={project.shots} layout="mixed" />
          </Reveal>
        </>
      );
    case 'award':
      return (
        <Reveal className="project__media">
          <ThirduniRoom />
        </Reveal>
      );
    case 'twin':
      return (
        <Reveal className="project__media">
          <TwinViewer shots={project.shots} />
        </Reveal>
      );
    case 'split':
      return (
        <Reveal className="project__media">
          <Gallery shots={project.shots} layout="feature" />
        </Reveal>
      );
    case 'hand':
      return (
        <>
          <Reveal className="project__media">
            <Suspense fallback={<SceneLoader label="Loading hand model" className="handmedia scene__fallback" />}>
              <HandMedia />
            </Suspense>
          </Reveal>
          <Reveal className="project__media">
            <Gallery shots={project.shots} layout="full" />
          </Reveal>
        </>
      );
    case 'pipeline':
      return (
        <>
          <Reveal className="project__media">
            <SignPipeline />
          </Reveal>
          <Reveal className="project__media">
            <Gallery shots={project.shots} layout="half" />
          </Reveal>
        </>
      );
    case 'device':
      return (
        <>
          <Reveal className="project__media">
            <GestureChain />
          </Reveal>
          <Reveal className="project__media">
            <Gallery shots={project.shots} layout="half" />
          </Reveal>
        </>
      );
    case 'network':
      return (
        <>
          <Reveal className="project__media">
            <MqttDiagram />
          </Reveal>
          <Reveal className="project__media">
            <Gallery shots={project.shots} layout="mixed" />
          </Reveal>
        </>
      );
    default:
      return null;
  }
}

export default function ProjectArticle({ project }: { project: Project }) {
  const { select, setPanelOpen } = useGuide();
  const hasQuestions = Boolean(project.what && project.how && project.why);

  return (
    <article
      id={project.id}
      className={`project project--${project.variant}`}
      aria-labelledby={`${project.id}-title`}
    >
      <Reveal>
        <header className="project__head">
          <div className="project__id">
            <span className="project__number">
              <i aria-hidden="true" />
              Project {project.index}
            </span>
            <h3 className="project__title" id={`${project.id}-title`}>
              {project.title}
            </h3>
            <span className="project__subtitle">{project.subtitle}</span>
          </div>
          <div className="project__meta">
            <span className="status">
              <span className="status__dot" aria-hidden="true" />
              {project.status}
            </span>
            <span className="mono">{project.year}</span>
            <span className="mono">{project.kind}</span>
          </div>
        </header>

        <p className="project__positioning">{project.positioning}</p>
      </Reveal>

      {hasQuestions ? (
        <Reveal className="project__questions">
          <div>
            <span className="question__label">01 / What I built</span>
            <p className="question__text">{project.what}</p>
          </div>
          <div>
            <span className="question__label">02 / How it works</span>
            <p className="question__text">{project.how}</p>
          </div>
          <div>
            <span className="question__label">03 / Why it matters</span>
            <p className="question__text">{project.why}</p>
          </div>
        </Reveal>
      ) : null}

      <Media project={project} />

      {project.dimensions && project.variant !== 'twin' ? (
        <Reveal className="project__dimensions">
          {project.dimensions.map((dimension, index) => (
            <div className="dimension" key={dimension.label}>
              <span className="dimension__num">{String(index + 1).padStart(2, '0')}</span>
              <span className="dimension__label">{dimension.label}</span>
              <span className="dimension__text">{dimension.body}</span>
            </div>
          ))}
        </Reveal>
      ) : null}

      {project.verification ? (
        <Reveal className="verification">
          <div className="verification__head">
            <span className="mono mono--bright">Verification ledger</span>
            <div className="tags">
              {(Object.keys(verificationLabels) as (keyof typeof verificationLabels)[]).map((level) => (
                <span className="v-chip" data-level={level} key={level}>
                  {verificationLabels[level]}
                </span>
              ))}
            </div>
          </div>
          <div className="verification__table">
            {project.verification.map((row) => (
              <div className="verification__row" key={row.label}>
                <span className="v-chip" data-level={row.level}>
                  {verificationLabels[row.level]}
                </span>
                <span className="verification__label">{row.label}</span>
                <span className="verification__note">{row.note}</span>
              </div>
            ))}
          </div>
        </Reveal>
      ) : null}

      <div className="project__footer">
        <div>
          <span className="micro" style={{ display: 'block', marginBottom: 10 }}>
            STACK
          </span>
          <TagList items={project.tech} />
        </div>
        <div className="project__links">
          {project.links.map((link) => (
            <a
              key={link.href}
              className={`btn btn--sm ${link.kind === 'repo' ? 'btn--quiet' : 'btn--blue'}`}
              href={link.href}
              target="_blank"
              rel="noreferrer noopener"
            >
              {link.label}
              <span className="btn__arrow" aria-hidden="true">
                ↗
              </span>
            </a>
          ))}
          {project.id === 'se7enx' ? (
            <button
              type="button"
              className="btn btn--sm"
              onClick={() => {
                select(2);
                setPanelOpen(true);
              }}
            >
              NODE explains
            </button>
          ) : null}
        </div>
      </div>

      {project.details.length > 0 ? (
        <div className="project__details">
          {project.details.map((detail, index) => (
            <Detail key={detail.label} defaultOpen={index === 0}>
              <summary>
                {detail.label}
                <span className="plus" aria-hidden="true" />
              </summary>
              <div className="details__inner">
                <div className="details__block">
                  <ul>
                    {detail.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </Detail>
          ))}
        </div>
      ) : null}

      {project.note ? (
        <p className="note" style={{ marginTop: 20 }}>
          <span className="note__label">Note</span>
          <span>{project.note}</span>
        </p>
      ) : null}
    </article>
  );
}
