import { useEffect, useRef, type RefObject } from 'react';
import { clamp } from '../lib/scroll';

/**
 * Progress of a tall section as it scrolls past a sticky viewport.
 * Written into a ref (not state) so 3D scenes can read it every frame without
 * triggering React re-renders.
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>) {
  const progress = useRef(0);

  useEffect(() => {
    let frame = 0;
    let queued = false;

    const measure = () => {
      queued = false;
      const element = ref.current;
      if (!element) return;
      const rect = element.getBoundingClientRect();
      const distance = Math.max(1, rect.height - window.innerHeight);
      progress.current = clamp(-rect.top / distance);
    };

    const onScroll = () => {
      if (queued) return;
      queued = true;
      frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [ref]);

  return progress;
}
