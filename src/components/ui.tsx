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

export function Arrow({ className = 'arrow' }: { className?: string }) {
  return (
    <span className={className} aria-hidden="true">
      →
    </span>
  );
}

/** One project image, clickable to open the shared lightbox. */
export function Photo({
  shot,
  shots,
  index,
  className,
  variant = 'wide',
}: {
  shot: Shot;
  shots: Shot[];
  index: number;
  className?: string;
  variant?: 'wide' | 'thumb';
}) {
  const { open } = useLightbox();
  return (
    <button
      type="button"
      className={['photo', `photo--${variant}`, className].filter(Boolean).join(' ')}
      onClick={() => open(shots, index)}
      aria-label={`Open image: ${shot.caption}`}
    >
      <img src={shot.src} alt={shot.alt} loading="lazy" decoding="async" width={1600} height={1000} />
      <span className="photo__caption">
        {shot.caption}
        <span aria-hidden="true">↗</span>
      </span>
    </button>
  );
}

export function SceneLoader({ label = 'Loading', className = 'scene__fallback' }: { label?: string; className?: string }) {
  return (
    <div className={className} aria-hidden="true">
      <span className="scene__loader">
        <span className="scene__loader-bar" />
        {label}
      </span>
    </div>
  );
}

/** Keeps a failing 3D scene from taking down the page. */
export class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn('[scene] falling back to static content:', error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
