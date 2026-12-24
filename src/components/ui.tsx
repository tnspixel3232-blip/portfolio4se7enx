import { Component, type CSSProperties, type ReactNode } from 'react';
import { useInView } from '../hooks/useInView';
import { useLightbox } from './Lightbox';
import type { Shot } from '../data/projects';

export function Reveal({
  children,
  delay = 0,
  as: Tag = 'div',
  className,
}: {
  children: ReactNode;
  delay?: number;
  as?: 'div' | 'li' | 'section' | 'article' | 'figure';
  className?: string;
}) {
  const [ref, inView] = useInView<HTMLDivElement>({ rootMargin: '-40px', once: true, threshold: 0.08 });
  return (
    <Tag
      // @ts-expect-error – polymorphic ref is valid for every tag used here
      ref={ref}
      className={[className, inView ? 'is-in' : ''].filter(Boolean).join(' ')}
      data-reveal
      style={{ '--reveal-delay': `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  );
}

export function SectionHead({
  index,
  title,
  aside,
  id,
}: {
  index: string;
  title: ReactNode;
  aside?: ReactNode;
  id?: string;
}) {
  return (
    <div className="section-head">
      <div>
        <div className="section-head__index">
          <span className="mono">{index}</span>
          <i className="rule" aria-hidden="true" />
        </div>
        <h2 className="section-head__title" id={id}>
          {title}
        </h2>
      </div>
      {aside ? <div className="section-head__aside">{aside}</div> : null}
    </div>
  );
}

export function Arrow({ className = 'btn__arrow' }: { className?: string }) {
  return (
    <span className={className} aria-hidden="true">
      →
    </span>
  );
}

export function Corners() {
  return (
    <>
      <span className="corner corner--tl" aria-hidden="true" />
      <span className="corner corner--tr" aria-hidden="true" />
      <span className="corner corner--bl" aria-hidden="true" />
      <span className="corner corner--br" aria-hidden="true" />
    </>
  );
}

export function Figure({
  shot,
  shots,
  index,
  className,
  showZoom = true,
}: {
  shot: Shot;
  shots: Shot[];
  index: number;
  className?: string;
  showZoom?: boolean;
}) {
  const { open } = useLightbox();
  return (
    <button
      type="button"
      className={['figure', shot.portrait ? 'figure--portrait' : '', className].filter(Boolean).join(' ')}
      onClick={() => open(shots, index)}
      aria-label={`Open image: ${shot.caption}`}
    >
      <Corners />
      <span className="figure__media" data-fit={shot.fit ?? 'cover'}>
        <span className="figure__index" aria-hidden="true">
          FIG. {String(index + 1).padStart(2, '0')}
        </span>
        {showZoom ? (
          <span className="figure__zoom" aria-hidden="true">
            ENLARGE
          </span>
        ) : null}
        <img src={shot.src} alt={shot.alt} loading="lazy" decoding="async" width={1600} height={1000} />
      </span>
      <span className="figure__footer">
        <span className="figure__caption">{shot.caption}</span>
        <span className="figure__tag" aria-hidden="true">
          ↗
        </span>
      </span>
    </button>
  );
}

export function TagList({ items }: { items: readonly string[] }) {
  return (
    <div className="tags">
      {items.map((item) => (
        <span className="tag" key={item}>
          {item}
        </span>
      ))}
    </div>
  );
}

export function SceneLoader({ label = 'Loading scene', className = 'scene__fallback' }: { label?: string; className?: string }) {
  return (
    <div className={className} aria-hidden="true">
      <span className="loader">
        <span className="loader__bar" />
        {label}
      </span>
    </div>
  );
}


/** Keeps a failed or unsupported 3D scene from taking down the page. */
export class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    // The surrounding section keeps its HTML content; only the scene is replaced.
    console.warn('[scene] falling back to static content:', error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function SceneFallback({ label, className = 'scene__fallback' }: { label: string; className?: string }) {
  return (
    <div className={className} role="img" aria-label={label}>
      <span className="mono" style={{ letterSpacing: '0.2em', textTransform: 'uppercase' }}>
        {label}
      </span>
    </div>
  );
}
