import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Original generative ambient soundtrack — Web Audio API, no audio files.
 * A slow, evolving pad + soft plucks with a feedback delay.
 *
 * Autoplay policy: we attempt playback on page load as required. Browsers may
 * block it before any user gesture — in that case we listen once for the first
 * user interaction (anywhere, except the music control itself) and start
 * playback there, without a separate start screen. The choice of play/pause
 * and mute/volume is remembered.
 */

const STORAGE_KEY = 'se7enx-ambient-v1';

interface Stored {
  muted: boolean;
  volume: number;
}

function readStored(): Stored {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<Stored>;
      return {
        muted: Boolean(p.muted),
        volume:
          typeof p.volume === 'number' && isFinite(p.volume)
            ? Math.min(100, Math.max(0, p.volume))
            : 40,
      };
    }
  } catch {
    /* ignore */
  }
  return { muted: false, volume: 40 };
}

interface Engine {
  ctx: AudioContext;
  master: GainNode;
  pluckTimer: number | null;
  stopped: boolean;
  nodes: AudioNode[];
}

const SCALE = [220, 261.63, 293.66, 329.63, 392, 440]; // A3 C4 D4 E4 G4 A4

function buildEngine(ctx: AudioContext): Engine {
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

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.05 + i * 0.017;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 1.4;
    lfo.connect(lfoGain).connect(osc.detune);

    const g = ctx.createGain();
    g.gain.value = 0.045;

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

  // shimmer partial — very quiet high tone that drifts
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
    const dry = ctx.createGain();
    dry.gain.value = 0.35;
    g.connect(dry).connect(master);
    nodes.push(osc, g, dry);

    engine.pluckTimer = window.setTimeout(schedulePluck, 2400 + Math.random() * 3400);
  };
  schedulePluck();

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
  /** True when the browser blocked autoplay and sound is waiting on first interaction. */
  autoplayBlocked: boolean;
  toggle: () => void;
  setMuted: (v: boolean) => void;
  setVolume: (v: number) => void;
}

export function useAmbientMusic(): AmbientMusic {
  const stored = useRef(readStored()).current;
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(stored.muted);
  const [volume, setVolume] = useState(stored.volume);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  const engineRef = useRef<Engine | null>(null);
  const playingRef = useRef(false); // mirrors playing for the first-gesture listener
  const autoplayDoneRef = useRef(false);

  const gainFor = useCallback(
    (vol: number, isMuted: boolean) => {
      const v = Math.max(0, Math.min(1, vol / 100));
      return isMuted ? 0 : v * 0.85;
    },
    []
  );

  const stop = useCallback(() => {
    const engine = engineRef.current;
    engineRef.current = null;
    playingRef.current = false;
    if (engine) stopEngine(engine);
    setPlaying(false);
    setAutoplayBlocked(false);
  }, []);

  const start = useCallback(() => {
    // If the context is already running, nothing to do — keep it uninterrupted.
    if (engineRef.current && engineRef.current.ctx.state === 'running') {
      playingRef.current = true;
      setPlaying(true);
      setAutoplayBlocked(false);
      return;
    }

    let engine: Engine;
    if (!engineRef.current) {
      const AC =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) {
        setPlaying(false);
        setAutoplayBlocked(false);
        return;
      }
      const ctx = new AC();
      engine = buildEngine(ctx);
      engineRef.current = engine;
    } else {
      engine = engineRef.current;
    }

    const engineRefCurrent = engine;
    engineRefCurrent.master.gain.cancelScheduledValues(engineRefCurrent.ctx.currentTime);
    engineRefCurrent.master.gain.setValueAtTime(0.0001, engineRefCurrent.ctx.currentTime);
    const target = gainFor(volume, muted);
    engineRefCurrent.master.gain.linearRampToValueAtTime(Math.max(target, 0.0001), engineRefCurrent.ctx.currentTime + 1.4);

    engineRefCurrent.ctx.resume()
      .then(() => {
        if (engineRefCurrent.ctx.state === 'running') {
          playingRef.current = true;
          setPlaying(true);
          setAutoplayBlocked(false);
        } else {
          // Browser didn't permit autoplay — mark waiting for first gesture.
          setAutoplayBlocked(true);
          setPlaying(false);
        }
      })
      .catch(() => {
        setAutoplayBlocked(true);
        setPlaying(false);
      });
  }, [volume, muted, gainFor]);

  const toggle = useCallback(() => {
    if (playingRef.current) {
      stop();
    } else {
      start();
    }
  }, [start, stop]);

  const setMutedLive = useCallback(
    (v: boolean) => {
      setMuted(v);
      const engine = engineRef.current;
      if (engine && engine.ctx.state === 'running') {
        const target = gainFor(volume, v);
        engine.master.gain.cancelScheduledValues(engine.ctx.currentTime);
        engine.master.gain.setValueAtTime(engine.master.gain.value, engine.ctx.currentTime);
        engine.master.gain.linearRampToValueAtTime(Math.max(target, 0.0001), engine.ctx.currentTime + 0.25);
      }
    },
    [volume, gainFor]
  );

  const setVolumeLive = useCallback(
    (v: number) => {
      setVolume(v);
      const engine = engineRef.current;
      if (engine && engine.ctx.state === 'running') {
        const target = gainFor(v, muted);
        engine.master.gain.cancelScheduledValues(engine.ctx.currentTime);
        engine.master.gain.setValueAtTime(engine.master.gain.value, engine.ctx.currentTime);
        engine.master.gain.linearRampToValueAtTime(Math.max(target, 0.0001), engine.ctx.currentTime + 0.25);
      }
    },
    [muted, gainFor]
  );

  // Remember mute/volume choice
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ muted, volume }));
    } catch {
      /* ignore */
    }
  }, [muted, volume]);

  // Attempt autoplay on page load
  useEffect(() => {
    if (autoplayDoneRef.current) return;
    autoplayDoneRef.current = true;
    start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // If autoplay was blocked, start playback at the first permitted interaction
  useEffect(() => {
    const onGesture = (e: Event) => {
      if (playingRef.current) return;
      // Don't hijack the music control itself — its own toggle manages the state.
      const t = e.target as Element | null;
      if (t && typeof t.closest === 'function' && t.closest('.music-control')) return;
      start();
    };

    window.addEventListener('pointerdown', onGesture);
    window.addEventListener('keydown', onGesture);
    return () => {
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);
    };
  }, [start]);

  // Stop cleanly on unmount
  useEffect(() => {
    return () => {
      const engine = engineRef.current;
      engineRef.current = null;
      playingRef.current = false;
      if (engine) stopEngine(engine);
    };
  }, []);

  return {
    playing,
    muted,
    volume,
    autoplayBlocked,
    toggle,
    setMuted: setMutedLive,
    setVolume: setVolumeLive,
  };
}
