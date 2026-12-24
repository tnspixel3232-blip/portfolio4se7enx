import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { guideChapters, type GuideChapter } from '../data/guide';
import { companionLineFor, type CompanionLine } from '../data/companion';
import { useSpeech, type SpeechStatus } from '../hooks/useSpeech';
import { scrollToSection } from '../lib/scroll';
import type { NodePose } from '../scenes/guide/NodeModel';

type GuideState = {
  chapters: GuideChapter[];
  chapter: GuideChapter;
  index: number;
  pose: NodePose;
  /** Floating panel open (false = minimised launcher). */
  panelOpen: boolean;
  setPanelOpen: (open: boolean) => void;
  status: SpeechStatus;
  supported: boolean;
  speaking: boolean;
  muted: boolean;
  toggleMute: () => void;
  /** Section currently in view, used for NODE's contextual line. */
  section: string;
  setSection: (id: string) => void;
  line: CompanionLine;
  /** Visible caption: the contextual line, or the tour chapter while narrating. */
  caption: string;
  captionLabel: string;
  narrating: boolean;
  chapterMode: boolean;
  select: (index: number) => void;
  next: () => void;
  prev: () => void;
  play: () => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  follow: () => void;
  start: () => void;
  /** Open the panel at the current context without speaking. */
  greet: () => void;
};

const GuideContext = createContext<GuideState | null>(null);

export function useGuide() {
  const context = useContext(GuideContext);
  if (!context) throw new Error('useGuide must be used inside GuideProvider');
  return context;
}

const MUTE_KEY = 'ab40d-node-muted';

function readMuted() {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function GuideProvider({ children }: { children: ReactNode }) {
  const [index, setIndex] = useState(0);
  const [panelOpen, setPanelOpen] = useState(false);
  const [section, setSection] = useState('enter');
  const [narrating, setNarrating] = useState(false);
  const [chapterMode, setChapterMode] = useState(false);
  const [muted, setMuted] = useState(readMuted);
  const { status, supported, speak, pause, resume, cancel } = useSpeech();
  const autoRef = useRef(false);

  const chapter = guideChapters[index];
  const line = companionLineFor(section);

  const speakChapter = useCallback(
    (target: GuideChapter) => {
      autoRef.current = true;
      setNarrating(true);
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
      setNarrating(false);
      setChapterMode(true);
    },
    [cancel],
  );

  const next = useCallback(() => {
    const wasNarrating = autoRef.current;
    const bounded = Math.min(guideChapters.length - 1, index + 1);
    setIndex(bounded);
    setChapterMode(true);
    cancel();
    if (wasNarrating) speakChapter(guideChapters[bounded]);
  }, [cancel, index, speakChapter]);

  const prev = useCallback(() => {
    const wasNarrating = autoRef.current;
    const bounded = Math.max(0, index - 1);
    setIndex(bounded);
    setChapterMode(true);
    cancel();
    if (wasNarrating) speakChapter(guideChapters[bounded]);
  }, [cancel, index, speakChapter]);

  const play = useCallback(() => {
    if (status === 'paused') {
      resume();
      return;
    }
    setNarrating(true);
    if (muted) {
      // Speech is muted: the caption still carries the narration.
      return;
    }
    if (chapterMode) {
      speakChapter(chapter);
      return;
    }
    // Outside the tour, "Listen" reads the line for the section you are on.
    autoRef.current = true;
    speak(line.text);
  }, [chapter, chapterMode, line.text, muted, resume, speak, speakChapter, status]);

  const pauseSpeech = useCallback(() => {
    pause();
  }, [pause]);

  const resumeSpeech = useCallback(() => {
    resume();
  }, [resume]);

  const stop = useCallback(() => {
    autoRef.current = false;
    setNarrating(false);
    cancel();
  }, [cancel]);

  const follow = useCallback(() => {
    const target = chapterMode ? chapter.target : section;
    // A category filter can hide the requested project; fall back to the index.
    const exists = typeof document !== 'undefined' && document.getElementById(target);
    scrollToSection(exists ? target : 'works');
  }, [chapter.target, chapterMode, section]);

  const start = useCallback(() => {
    setPanelOpen(true);
    setIndex(0);
    setSection('building');
    // Speech starts inside the click gesture, then the page moves.
    setChapterMode(true);
    if (!muted) speakChapter(guideChapters[0]);
    else setNarrating(true);
    window.setTimeout(() => scrollToSection('building'), 120);
  }, [muted, speakChapter]);

  const greet = useCallback(() => {
    setPanelOpen(true);
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((current) => {
      const nextValue = !current;
      try {
        window.localStorage.setItem(MUTE_KEY, nextValue ? '1' : '0');
      } catch {
        /* storage unavailable — the preference stays in memory */
      }
      if (nextValue) cancel();
      return nextValue;
    });
  }, [cancel]);

  useEffect(() => () => cancel(), [cancel]);

  // Keep the pose honest: NODE talks while narrating, points at structures,
  // and otherwise stays in the pose written for the current line.
  const speaking = status === 'speaking';
  const pose: NodePose = speaking ? 'talk' : narrating && muted ? 'talk' : line.pose;

  const caption = chapterMode ? chapter.text : line.text;
  const captionLabel = chapterMode
    ? `${chapter.label} · ${String(index + 1).padStart(2, '0')}/${String(guideChapters.length).padStart(2, '0')}`
    : 'NODE · CURRENT SECTION';

  const value = useMemo<GuideState>(
    () => ({
      chapters: guideChapters,
      chapter,
      index,
      pose,
      panelOpen,
      setPanelOpen,
      status,
      supported,
      speaking,
      muted,
      toggleMute,
      section,
      setSection,
      line,
      caption,
      captionLabel,
      narrating,
      chapterMode,
      select,
      next,
      prev,
      play,
      pause: pauseSpeech,
      resume: resumeSpeech,
      stop,
      follow,
      start,
      greet,
    }),
    [
      chapter,
      index,
      pose,
      panelOpen,
      status,
      supported,
      speaking,
      muted,
      toggleMute,
      section,
      line,
      caption,
      captionLabel,
      narrating,
      chapterMode,
      select,
      next,
      prev,
      play,
      pauseSpeech,
      resumeSpeech,
      stop,
      follow,
      start,
      greet,
    ],
  );

  return <GuideContext.Provider value={value}>{children}</GuideContext.Provider>;
}
