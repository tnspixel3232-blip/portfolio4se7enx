import { useCallback, useEffect, useRef, useState } from 'react';

export type SpeechStatus = 'unsupported' | 'idle' | 'speaking' | 'paused';

type SpeakOptions = { onEnd?: () => void };

/**
 * Thin wrapper around the browser SpeechSynthesis API.
 * - Never speaks on its own: `speak` must be called from a user action.
 * - Returns `unsupported` when the browser has no speech synthesis, so the
 *   interface can fall back to captions only.
 */
export function useSpeech() {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [status, setStatus] = useState<SpeechStatus>(supported ? 'idle' : 'unsupported');
  const [message, setMessage] = useState<string | null>(null);
  const onEndRef = useRef<(() => void) | undefined>(undefined);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  const cancel = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    utteranceRef.current = null;
    onEndRef.current = undefined;
    setStatus('idle');
  }, [supported]);

  const speak = useCallback(
    (text: string, options: SpeakOptions = {}) => {
      if (!supported) {
        setMessage('This browser has no speech synthesis. The full script stays visible below.');
        setStatus('unsupported');
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.94;
      utterance.pitch = 0.88;
      utterance.volume = 1;
      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((voice) => /Google US English/i.test(voice.name)) ??
        voices.find((voice) => /Daniel|Arthur|Alex|Google UK English Male/i.test(voice.name)) ??
        voices.find((voice) => voice.lang.startsWith('en'));
      if (preferred) utterance.voice = preferred;

      utterance.onend = () => {
        utteranceRef.current = null;
        setStatus('idle');
        onEndRef.current?.();
      };
      utterance.onerror = (event) => {
        utteranceRef.current = null;
        if (event.error === 'interrupted' || event.error === 'canceled') return;
        setStatus('idle');
        setMessage('Narration could not start in this browser. The full script stays visible below.');
      };

      utteranceRef.current = utterance;
      onEndRef.current = options.onEnd;
      setMessage(null);
      window.speechSynthesis.speak(utterance);
      setStatus('speaking');
    },
    [supported],
  );

  // Mobile Safari occasionally reports "speaking" while nothing plays; the
  // pause/resume pair is guarded so the UI can never get stuck.
  const pause = useCallback(() => {
    if (!supported || !window.speechSynthesis.speaking) return;
    window.speechSynthesis.pause();
    setStatus('paused');
  }, [supported]);

  const resume = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.resume();
    setStatus('speaking');
  }, [supported]);

  return { status, supported, message, speak, pause, resume, cancel };
}
