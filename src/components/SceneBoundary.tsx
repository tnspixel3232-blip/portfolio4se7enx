import { Component, useState, type ReactNode } from 'react';

/* ---------- WebGL sanity check ---------- */
function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

/* ---------- static fallback (also used when WebGL fails or is unavailable) ---------- */
export function SceneFallback({ compact = false }: { compact?: boolean }) {
  return (
    <div className="scene-fallback" role="img" aria-label="SE7ENX smart-building concept — static illustration">
      <svg viewBox="0 0 320 300" aria-hidden="true">
        <g stroke="rgba(255,255,255,0.45)" fill="none" strokeWidth="1.4">
          <rect x="110" y="96" width="100" height="62" rx="4" />
          <rect x="122" y="52" width="76" height="44" rx="3" />
          <rect x="134" y="16" width="52" height="36" rx="3" />
          <line x1="128" y1="92" x2="192" y2="92" />
          <line x1="122" y1="52" x2="198" y2="52" />
          <line x1="134" y1="16" x2="186" y2="16" />
          <line x1="160" y1="16" x2="160" y2="4" />
          <circle cx="160" cy="2" r="2.4" fill="rgba(255,255,255,0.8)" stroke="none" />
        </g>
        <g fill="#ffffff" opacity="0.9">
          <rect x="124" y="112" width="20" height="10" rx="1.5" />
          <rect x="152" y="112" width="20" height="10" rx="1.5" />
          <rect x="180" y="112" width="20" height="10" rx="1.5" />
          <rect x="136" y="68" width="20" height="9" rx="1.5" />
          <rect x="164" y="68" width="20" height="9" rx="1.5" />
          <rect x="150" y="26" width="20" height="9" rx="1.5" />
        </g>
      </svg>
      <p className={compact ? 'scene-fallback-caption' : 'scene-fallback-title'}>
        {compact ? 'SE7ENX · smart-building concept' : 'SE7ENX concept — interactive 3D unavailable in this browser'}
      </p>
    </div>
  );
}

/* ---------- Canvas error boundary ---------- */
interface BoundaryProps {
  children: ReactNode;
}
interface BoundaryState {
  failed: boolean;
}

class CanvasErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    // Swallow — the static fallback renders instead of a blank page.
    console.warn('3D scene unavailable:', error.message);
  }

  render() {
    if (this.state.failed) return <SceneFallback compact />;
    return this.props.children;
  }
}

/* ---------- wrapper ---------- */
export default function SceneBoundary({ children }: { children: ReactNode }) {
  const [supported] = useState(() => (typeof window !== 'undefined' ? detectWebGL() : false));
  return (
    <CanvasErrorBoundary>
      {supported ? children : <SceneFallback />}
    </CanvasErrorBoundary>
  );
}
