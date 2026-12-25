import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Original generative ambient soundtrack — Web Audio API, no audio files.
 * A slow, evolving pad + soft plucks with a feedback delay.
 * Never starts on page load: the visitor activates it themselves.
 * Choice is remembered in localStorage and re-armed on the first user gesture.
 */

const STORAGE_KEY = 'se7enx-ambient-v1';

interface Stored {
  playing: boolean;
  muted: boolean;
  volume: number; // 0-100
}

function readStored(): Stored {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<Stored>;
      return {
        playing: Boolean(p.playing),
        muted: Boolean(p.muted),
        volume:
          typeof p.volume === 'number' && isFinite(p.volume)
            ? Math.min(100, Math.max(0, p.volume))
            : 55,
      };
    }
  } catch {
    /* ignore */
  }
  return { playing: false, muted: false, volume: 55 };
}

interface Engine {
  ctx: AudioContext;
  master: GainNode;
  pluckTimer: number | null;
  stopped: boolean;
  nodes: AudioNode[];
}

const SCALE = [220, 261.63, 293.66, 329.63, 392, 440]; // A3 C4 D4 E4 G4 A4

function buildEngine(ctx: AudioContext, volume: number): Engine {
  const master = ctx.createGain();
  master.gain.value = 0;

  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -22;
  compressor.knee.value = 18;
  compressor.ratio.value = 6;
  compressor.connect(ctx.destination);
  master.connect(compressor);

  const notes = [110, 146.83, 164.81, 220, 261.63]; // A2 D3 E3 A3 C4 — warm Am-ish
  const padFilter = ctx.createBiquadFilter();
  padFilter.type = 'lowpass';
  padFilter.frequency.value = 460;
  padFilter.Q.value = 0.7;
  padFilter.connect(master);

  const nodes: AudioNode[] = [padFilter, master];

  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    osc.type = i % 2 === 0 ? 'triangle' : 'sine';
    osc.frequency.value = freq;
    osc.detune.value = (i - 2) * 4;

    // slow detune drift
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.05 + i * 0.017;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 1.4;
    lfo.connect(lfoGain).connect(osc.detune);

    const g = ctx.createGain();
    g.gain.value = 0.045;

    // breathing amplitude
    const breath = ctx.createOscillator();
    breath.frequency.value = 0.04 + i * 0.013;
    const breathGain = ctx.createGain();
    breathGain.gain.value = 0.02;
    breath.connect(breathGain).connect(g.gain);

    osc.connect(g).connect(padFilter);
    osc.start();
    lfo.start();
    breath.start();
    nodes.push(osc, lfo, breath, g);
  });

  // gentle shimmer partial (very quiet high tone that drifts)
  const shimmer = ctx.createOscillator();
  shimmer.type = 'sine';
  shimmer.frequency.value = 659.25; // E5
  const shimmerGain = ctx.createGain();
  shimmerGain.gain.value = 0.012;
  const shimmerLfo = ctx.createOscillator();
  shimmerLfo.frequency.value = 0.071;
  const shimmerLfoGain = ctx.createGain();
  shimmerLfoGain.gain.value = 0.009;
  shimmerLfo.connect(shimmerLfoGain).connect(shimmerGain.gain);
  shimmer.connect(shimmerGain).connect(master);
  shimmer.start();
  shimmerLfo.start();
  nodes.push(shimmer, shimmerLfo, shimmerGain);

  // feedback-delay space for plucks
  const delay = ctx.createDelay(1.2);
  delay.delayTime.value = 0.44;
  const fb = ctx.createGain();
  fb.gain.value = 0.36;
  const delayFilter = ctx.createBiquadFilter();
  delayFilter.type = 'lowpass';
  delayFilter.frequency.value = 1100;
  delay.connect(delayFilter).connect(fb).connect(delay);
  delay.connect(master);
  nodes.push(delay, fb, delayFilter);

  const engine: Engine = { ctx, master, pluckTimer: null, stopped: false, nodes };

  const schedulePluck = () => {
    if (engine.stopped) return;
    const t = ctx.currentTime + 0.03;
    const base = SCALE[Math.floor(Math.random() * SCALE.length)];
    const octave = Math.random() > 0.65 ? 2 : 1;
    const freq = base * octave;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.05, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
    osc.connect(g).connect(delay);
    osc.start(t);
    osc.stop(t + 2.8);
    // also a quiet dry path
    const dry = ctx.createGain();
    dry.gain.value = 0.35;
    g.connect(dry).connect(master);
    nodes.push(osc, g, dry);

    engine.pluckTimer = window.setTimeout(schedulePluck, 2400 + Math.random() * 3400);
  };
  schedulePluck();

  // fade in
  master.gain.linearRampToValueAtTime(volume, ctx.currentTime + 2.4);

  return engine;
}

function stopEngine(engine: Engine) {
  engine.stopped = true;
  if (engine.pluckTimer !== null) window.clearTimeout(engine.pluckTimer);
  engine.pluckTimer = null;
  try {
    engine.master.gain.cancelScheduledValues(engine.ctx.currentTime);
    engine.master.gain.setValueAtTime(engine.master.gain.value, engine.ctx.currentTime);
    engine.master.gain.linearRampToValueAtTime(0, engine.ctx.currentTime + 0.5);
  } catch {
    /* ignore */
  }
  const ctx = engine.ctx;
  window.setTimeout(() => {
    ctx.close().catch(() => undefined);
  }, 650);
  engine.nodes = [];
}

export interface AmbientMusic {
  playing: boolean;
  muted: boolean;
  volume: number;
  /** Toggle the soundtrack. Always allowed — first click creates the AudioContext. */
  toggle: () => void;
  setMuted: (v: boolean) => void;
  setVolume: (v: number) => void;
}

export function useAmbientMusic(): AmbientMusic {
  const stored = useRef(readStored()).current;
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(stored.muted);
  const [volume, setVolume] = useState(stored.volume);
  const engineRef = useRef<Engine | null>(null);
  const desiredRef = useRef(stored.playing); // user's stored intent
  const [armed, setArmed] = useState(false);

  const gainFor = useCallback(
    (vol: number, isMuted: boolean) => {
      const v = Math.max(0, Math.min(1, vol / 100));
      return isMuted ? 0 : v * 0.85;
    },
    []
  );

  const start = useCallback(() => {
    if (engineRef.current) return;
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const engine = buildEngine(ctx, 0);
    engineRef.current = engine;
    ctx.resume().catch(() => undefined);
    const target = gainFor(volume, muted);
    engine.master.gain.cancelScheduledValues(ctx.currentTime);
    engine.master.gain.setValueAtTime(0.0001, ctx.currentTime);
    engine.master.gain.linearRampToValueAtTime(Math.max(target, 0.0001), ctx.currentTime + 1.6);
    setPlaying(true);
    setArmed(true);
  }, [volume, muted, gainFor]);

  const stop = useCallback(() => {
    const engine = engineRef.current;
    engineRef.current = null;
    if (engine) stopEngine(engine);
    setPlaying(false);
    setArmed(false);
  }, []);

  // Apply volume/mute changes live
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    const target = gainFor(volume, muted);
    try {
      engine.master.gain.cancelScheduledValues(engine.ctx.currentTime);
      engine.master.gain.setValueAtTime(engine.master.gain.value, engine.ctx.currentTime);
      engine.master.gain.linearRampToValueAtTime(Math.max(target, 0.0001), engine.ctx.currentTime + 0.25);
    } catch {
      /* ignore */
    }
  }, [volume, muted, gainFor]);

  // Remember the choice
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ playing, muted, volume }));
    } catch {
      /* ignore */
    }
  }, [playing, muted, volume]);

  // If the user previously enabled music, re-arm it on their first gesture
  // (browsers will not allow audio without a user gesture).
  useEffect(() => {
    if (!desiredRef.current) return;
    if (armed) return;
    const startOnce = () => {
      desiredRef.current = true;
      start();
      cleanup();
    };
    const cleanup = () => {
      window.removeEventListener('pointerdown', startOnce);
      window.removeEventListener('keydown', startOnce);
    };
    window.addEventListener('pointerdown', startOnce);
    window.addEventListener('keydown', startOnce);
    return cleanup;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [armed, start]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      const engine = engineRef.current;
      engineRef.current = null;
      if (engine) stopEngine(engine);
    };
  }, []);

  const toggle = useCallback(() => {
    desiredRef.current = !desiredRef.current;
    if (desiredRef.current) {
      start();
    } else {
      stop();
    }
  }, [start, stop]);

  return {
    playing,
    muted,
    volume,
    toggle,
    setMuted: useCallback((v: boolean) => setMuted(v), []),
    setVolume: useCallback((v: number) => setVolume(v), []),
  };
}
