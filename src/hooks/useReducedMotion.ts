import { useEffect, useState } from 'react';

/**
 * Tracks the user's reduced-motion preference.
 * Falls back gracefully if matchMedia is unavailable.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

/**
 * Basic WebGL support check.
 */
export function useWebGL(): 'checking' | 'supported' | 'unsupported' {
  const [state, setState] = useState<'checking' | 'supported' | 'unsupported'>('checking');

  useEffect(() => {
    let supported = false;
    try {
      const canvas = document.createElement('canvas');
      supported = !!(
        window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
      );
    } catch {
      supported = false;
    }
    setState(supported ? 'supported' : 'unsupported');
  }, []);

  return state;
}
