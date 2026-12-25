import type { CSSProperties } from 'react';
import { useAmbientMusic } from '../hooks/useAmbientMusic';
import { Play, Pause, Volume, VolumeMute } from './icons';

/**
 * Ambient music control — play/pause, mute/unmute, volume, animated indicator.
 * Never autostarts. Choice is remembered in localStorage.
 */
export default function MusicControl() {
  const { playing, muted, volume, toggle, setMuted, setVolume } = useAmbientMusic();
  const active = playing && !muted;
  const shown = muted ? 0 : volume;

  return (
    <div className="music-control" role="group" aria-label="Ambient soundtrack">
      <button
        type="button"
        className={`music-toggle ${playing ? 'is-on' : ''}`}
        onClick={toggle}
        aria-label={playing ? 'Pause ambient soundtrack' : 'Play ambient soundtrack'}
        aria-pressed={playing}
        title={playing ? 'Pause ambient soundtrack' : 'Play ambient soundtrack'}
      >
        {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
      </button>

      <span className={`music-indicator ${active ? 'is-active' : ''}`} aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>

      <div className="music-vol">
        <button
          type="button"
          className="music-icon-btn"
          onClick={() => setMuted(!muted)}
          aria-label={muted ? 'Unmute soundtrack' : 'Mute soundtrack'}
          aria-pressed={muted}
          title={muted ? 'Unmute' : 'Mute'}
        >
          {muted ? <VolumeMute aria-hidden="true" /> : <Volume aria-hidden="true" />}
        </button>
        <input
          type="range"
          className="music-range"
          min={0}
          max={80}
          step={5}
          value={shown}
          onChange={(e) => {
            setVolume(Number(e.target.value));
            if (muted) setMuted(false);
          }}
          aria-label="Soundtrack volume"
          aria-valuetext={`${volume}%`}
          style={{ '--fill': `${(shown / 80) * 100}%` } as CSSProperties}
        />
      </div>
    </div>
  );
}
