import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { guideChapters, type GuideChapter } from '../data/guide';
import { useSpeech, type SpeechStatus } from '../hooks/useSpeech';
import { scrollToSection } from '../lib/scroll';
import type { NodePose } from '../scenes/guide/NodeModel';

type GuideState = {
  chapters: GuideChapter[];
  chapter: GuideChapter;
  index: number;
  pose: NodePose;
  dockOpen: boolean;
  status: SpeechStatus;
  supported: boolean;
  message: string | null;
  speaking: boolean;
  select: (index: number) => void;
  next: () => void;
  prev: () => void;
  play: () => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  follow: () => void;
  start: () => void;
  setDockOpen: (open: boolean) => void;
};

const GuideContext = createContext<GuideState | null>(null);

export function useGuide() {
  const context = useContext(GuideContext);
  if (!context) throw new Error('useGuide must be used inside GuideProvider');
  return context;
}

export function GuideProvider({ children }: { children: ReactNode }) {
  const [index, setIndex] = useState(0);
  const [dockOpen, setDockOpen] = useState(false);
  const { status, supported, message, speak, pause, resume, cancel } = useSpeech();
  const autoRef = useRef(false);
  const chapter = guideChapters[index];

  const speakChapter = useCallback(
    (target: GuideChapter, auto: boolean) => {
      autoRef.current = auto;
      speak(target.text);
    },
    [speak],
  );

  const select = useCallback(
    (nextIndex: number) => {
      const bounded = Math.max(0, Math.min(guideChapters.length - 1, nextIndex));
      setIndex(bounded);
      cancel();
      autoRef.current = false;
    },
    [cancel],
  );

  const next = useCallback(() => {
    const wasSpeaking = autoRef.current;
    const bounded = Math.min(guideChapters.length - 1, index + 1);
    setIndex(bounded);
    cancel();
    // Speak synchronously so the browser still sees a user gesture.
    if (wasSpeaking) speakChapter(guideChapters[bounded], true);
  }, [cancel, index, speakChapter]);

  const prev = useCallback(() => {
    const wasSpeaking = autoRef.current;
    const bounded = Math.max(0, index - 1);
    setIndex(bounded);
    cancel();
    // Speak synchronously so the browser still sees a user gesture.
    if (wasSpeaking) speakChapter(guideChapters[bounded], true);
  }, [cancel, index, speakChapter]);

  const play = useCallback(() => {
    speakChapter(chapter, true);
    setDockOpen(true);
  }, [chapter, speakChapter]);

  const stop = useCallback(() => {
    autoRef.current = false;
    cancel();
  }, [cancel]);

  const follow = useCallback(() => {
    setDockOpen(true);
    scrollToSection(chapter.target);
  }, [chapter.target]);

  const start = useCallback(() => {
    setDockOpen(true);
    setIndex(0);
    // Start narration inside the click gesture, then move the page.
    speakChapter(guideChapters[0], true);
    window.setTimeout(() => scrollToSection('building'), 120);
  }, [speakChapter]);

  useEffect(() => {
    return () => cancel();
  }, [cancel]);

  const speaking = status === 'speaking';
  const pose: NodePose = speaking ? (chapter.pose === 'greet' ? 'greet' : 'talk') : chapter.pose;

  const value = useMemo<GuideState>(
    () => ({
      chapters: guideChapters,
      chapter,
      index,
      pose,
      dockOpen,
      status,
      supported,
      message,
      speaking,
      select,
      next,
      prev,
      play,
      pause,
      resume,
      stop,
      follow,
      start,
      setDockOpen,
    }),
    [
      chapter,
      index,
      pose,
      dockOpen,
      status,
      supported,
      message,
      speaking,
      select,
      next,
      prev,
      play,
      pause,
      resume,
      stop,
      follow,
      start,
    ],
  );

  return <GuideContext.Provider value={value}>{children}</GuideContext.Provider>;
}
