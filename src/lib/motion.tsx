import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

type MotionState = {
  /** System-level reduced-motion preference. */
  reduced: boolean;
  /** Visitor paused ambient/cinematic motion for this session. */
  paused: boolean;
  /** True when ambient animation should run. */
  ambient: boolean;
  togglePaused: () => void;
};

const MotionContext = createContext<MotionState>({
  reduced: false,
  paused: false,
  ambient: true,
  togglePaused: () => {},
});

export function MotionProvider({ children }: { children: ReactNode }) {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches),
  );
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(query.matches);
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.motion = reduced || paused ? 'reduced' : 'full';
  }, [reduced, paused]);

  const togglePaused = useCallback(() => setPaused((value) => !value), []);
  const value = useMemo<MotionState>(
    () => ({ reduced, paused, ambient: !reduced && !paused, togglePaused }),
    [reduced, paused, togglePaused],
  );

  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>;
}

export function useMotion() {
  return useContext(MotionContext);
}
