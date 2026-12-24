type LenisLike = {
  scrollTo: (target: string | number | HTMLElement, opts?: Record<string, unknown>) => void;
  start: () => void;
  stop: () => void;
};

let lenis: LenisLike | null = null;

export function registerLenis(instance: LenisLike) {
  lenis = instance;
}

export function setScrollLock(locked: boolean) {
  if (!lenis) return;
  if (locked) lenis.stop();
  else lenis.start();
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

const HEADER_OFFSET = 68;

export function scrollToSection(id: string) {
  const target = id.replace(/^#/, '');
  const element = document.getElementById(target);
  if (!element) return;
  const reduced = prefersReducedMotion();
  if (lenis && !reduced) {
    lenis.scrollTo(element, { offset: -HEADER_OFFSET, duration: 1.5 });
    return;
  }
  const top = element.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
  window.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' });
}

export function scrollToTop() {
  if (lenis && !prefersReducedMotion()) {
    lenis.scrollTo(0, { duration: 1.4 });
    return;
  }
  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

export function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/** Frame-rate independent damping. */
export function damp(current: number, target: number, lambda: number, dt: number) {
  return lerp(current, target, 1 - Math.exp(-lambda * dt));
}

export function hasWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2') || canvas.getContext('webgl');
    return Boolean(context);
  } catch {
    return false;
  }
}
