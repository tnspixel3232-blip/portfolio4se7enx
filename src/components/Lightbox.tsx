import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Shot } from '../data/projects';
import { setScrollLock } from '../lib/scroll';

type LightboxState = { shots: Shot[]; index: number } | null;

const LightboxContext = createContext<{ open: (shots: Shot[], index: number) => void }>({ open: () => {} });

export function useLightbox() {
  return useContext(LightboxContext);
}

export function LightboxProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LightboxState>(null);
  const [visible, setVisible] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  const open = useCallback((shots: Shot[], index: number) => {
    previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setState({ shots, index });
    setVisible(true);
  }, []);

  const close = useCallback(() => {
    setVisible(false);
    setScrollLock(false);
    document.body.classList.remove('is-locked');
    previousFocus.current?.focus();
    window.setTimeout(() => setState(null), 220);
  }, []);

  const step = useCallback((direction: number) => {
    setState((current) => {
      if (!current) return current;
      const next = (current.index + direction + current.shots.length) % current.shots.length;
      return { ...current, index: next };
    });
  }, []);

  useEffect(() => {
    if (!visible) return;
    setScrollLock(true);
    document.body.classList.add('is-locked');
    const timer = window.setTimeout(() => closeRef.current?.focus(), 60);
    return () => {
      window.clearTimeout(timer);
      setScrollLock(false);
      document.body.classList.remove('is-locked');
    };
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
      }
      if (event.key === 'ArrowRight') step(1);
      if (event.key === 'ArrowLeft') step(-1);
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>('button, [href], [tabindex]:not([tabindex="-1"])');
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visible, close, step]);

  const shot = state ? state.shots[state.index] : null;

  return (
    <LightboxContext.Provider value={{ open }}>
      {children}
      {state && shot && visible ? (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Image viewer — ${shot.caption}`}
          ref={dialogRef}
        >
          <div className="lightbox__bar">
            <span className="mono mono--bright">
              FIG. {String(state.index + 1).padStart(2, '0')} / {String(state.shots.length).padStart(2, '0')}
            </span>
            <button type="button" className="icon-btn" onClick={close} ref={closeRef} aria-label="Close image viewer">
              ✕
            </button>
          </div>
          <div className="lightbox__stage">
            <img src={shot.src} alt={shot.alt} />
          </div>
          <div className="lightbox__foot">
            <p className="lightbox__caption">{shot.caption}</p>
            <div className="lightbox__controls">
              <button type="button" className="icon-btn" onClick={() => step(-1)} aria-label="Previous image">
                ←
              </button>
              <button type="button" className="icon-btn" onClick={() => step(1)} aria-label="Next image">
                →
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </LightboxContext.Provider>
  );
}
