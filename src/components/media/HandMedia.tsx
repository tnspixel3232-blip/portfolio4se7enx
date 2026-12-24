import { useEffect, useState } from 'react';
import HandScene, { type HandGesture } from '../../scenes/hand/HandScene';
import { useMotion } from '../../lib/motion';
import { SceneBoundary, SceneFallback } from '../ui';

const GESTURES: { id: HandGesture; label: string; note: string }[] = [
  { id: 'open', label: 'OPEN', note: 'Neutral hand — tracks your pointer.' },
  { id: 'point', label: 'POINT', note: 'Single extended index — a directional command.' },
  { id: 'pinch', label: 'PINCH', note: 'Thumb and index closure — a continuous control.' },
  { id: 'fist', label: 'FIST', note: 'Full closure — the discrete “stop” state.' },
];

export default function HandMedia() {
  const [gesture, setGesture] = useState<HandGesture>('open');
  const [playing, setPlaying] = useState(false);
  const { ambient } = useMotion();

  useEffect(() => {
    if (!playing || !ambient) return;
    const order: HandGesture[] = ['open', 'point', 'pinch', 'fist'];
    const timer = window.setInterval(() => {
      setGesture((current) => order[(order.indexOf(current) + 1) % order.length]);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [playing, ambient]);

  const active = GESTURES.find((item) => item.id === gesture) ?? GESTURES[0];

  return (
    <div className="handmedia">
      <div className="handmedia__stage">
        <SceneBoundary
          fallback={<SceneFallback className="handmedia__canvas scene__fallback" label="Static view: procedural hand model" />}
        >
          <HandScene gesture={gesture} className="handmedia__canvas" />
        </SceneBoundary>
        <div className="handmedia__chips">
          <span className="v-chip" data-level="simulated">
            PORTFOLIO ILLUSTRATION
          </span>
          <span className="v-chip" data-level="verified">
            21 LANDMARK MODEL
          </span>
        </div>
        <span className="handmedia__readout" aria-hidden="true">
          GESTURE / {active.label}
        </span>
      </div>
      <div className="handmedia__panel">
        <span className="micro">PROCEDURAL HAND · SELECT A POSE</span>
        <div className="handmedia__buttons" role="group" aria-label="Hand gestures">
          {GESTURES.map((item) => (
            <button
              key={item.id}
              type="button"
              className="handmedia__btn"
              aria-pressed={gesture === item.id}
              onClick={() => {
                setGesture(item.id);
                setPlaying(false);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
        <p className="small" style={{ color: 'var(--grey)', minHeight: '3.6em' }}>
          {active.note}
        </p>
        <button
          type="button"
          className="btn btn--sm"
          aria-pressed={playing}
          onClick={() => setPlaying((value) => !value)}
          style={{ width: '100%' }}
        >
          {playing ? 'Pause sequence' : 'Play sequence'}
        </button>
        <p className="micro" style={{ lineHeight: 1.8 }}>
          Pointer position rotates the hand. This is a simplified portfolio model of NEUROHAND’s concept — the project’s
          own hand rig, smoothing and gesture library are documented in the repository.
        </p>
      </div>
    </div>
  );
}
