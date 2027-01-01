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
import { fetchSurahList } from '../services/quranApi';
import type { ReciterId, SurahSummary } from '../domain/types';
import { usePreferences } from './PreferencesProvider';

interface QuranPlayerContextValue {
  surahs: SurahSummary[];
  currentSurah: number;
  currentSurahMeta: SurahSummary | null;
  reciterId: ReciterId;
  playing: boolean;
  loading: boolean;
  error: string | null;
  loop: boolean;
  currentTime: number;
  duration: number;
  expanded: boolean;
  visible: boolean;
  setExpanded: (v: boolean) => void;
  setVisible: (v: boolean) => void;
  playSurah: (surahNumber: number) => void;
  togglePlay: () => void;
  prevSurah: () => void;
  nextSurah: () => void;
  seek: (seconds: number) => void;
  skipBy: (seconds: number) => void;
  toggleLoop: () => void;
  setReciter: (id: ReciterId) => void;
}

const QuranPlayerContext = createContext<QuranPlayerContextValue | null>(null);

function buildSurahAudioUrl(reciterId: ReciterId, surahNumber: number): string {
  return `https://cdn.islamic.network/quran/audio-surah/128/${reciterId}/${surahNumber}.mp3`;
}

export function QuranPlayerProvider({ children }: { children: ReactNode }) {
  const { preferences, updatePreferences, readingProgress } = usePreferences();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [surahs, setSurahs] = useState<SurahSummary[]>([]);
  const [currentSurah, setCurrentSurah] = useState<number>(readingProgress?.surahNumber ?? 1);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loop, setLoop] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [visible, setVisible] = useState(true);

  const reciterId: ReciterId = preferences.reciterId ?? 'ar.alafasy';

  useEffect(() => {
    void fetchSurahList()
      .then((res) => setSurahs(res.data))
      .catch(() => {
        // Keep empty list; fallback labels still work
      });
  }, []);

  // Create persistent audio element once
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audioRef.current = audio;

    const onTime = () => setCurrentTime(audio.currentTime || 0);
    const onMeta = () => {
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
      setLoading(false);
    };
    const onPlaying = () => {
      setPlaying(true);
      setLoading(false);
      setError(null);
    };
    const onPause = () => setPlaying(false);
    const onWaiting = () => setLoading(true);
    const onError = () => {
      setLoading(false);
      setPlaying(false);
      setError('Audio unavailable for this reciter/surah right now.');
    };

    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onMeta);
    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('error', onError);

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('loadedmetadata', onMeta);
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('error', onError);
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.loop = loop;
    audio.onended = () => {
      if (loop) return;
      if (currentSurah < 114) {
        const next = currentSurah + 1;
        setCurrentSurah(next);
        audio.src = buildSurahAudioUrl(reciterId, next);
        void audio.play().catch(() => setPlaying(false));
      } else {
        setPlaying(false);
      }
    };
  }, [loop, currentSurah, reciterId]);

  const loadAndPlay = useCallback((surahNum: number, rec: ReciterId) => {
    const audio = audioRef.current;
    if (!audio) return;
    const safe = Math.min(114, Math.max(1, surahNum));
    setCurrentSurah(safe);
    setVisible(true);
    setError(null);
    setLoading(true);
    setCurrentTime(0);
    setDuration(0);
    audio.src = buildSurahAudioUrl(rec, safe);
    void audio.play().catch(() => {
      setLoading(false);
      setPlaying(false);
    });
  }, []);

  const playSurah = useCallback(
    (surahNum: number) => loadAndPlay(surahNum, reciterId),
    [loadAndPlay, reciterId]
  );

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      return;
    }
    if (!audio.src || audio.src === window.location.href) {
      loadAndPlay(currentSurah, reciterId);
      return;
    }
    setError(null);
    void audio.play().catch(() => {
      setError('Tap play again to start audio.');
      setPlaying(false);
    });
  }, [playing, currentSurah, reciterId, loadAndPlay]);

  const prevSurah = useCallback(() => {
    playSurah(currentSurah > 1 ? currentSurah - 1 : 114);
  }, [currentSurah, playSurah]);

  const nextSurah = useCallback(() => {
    playSurah(currentSurah < 114 ? currentSurah + 1 : 1);
  }, [currentSurah, playSurah]);

  const seek = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const clamped = Math.max(0, Math.min(seconds, audio.duration || seconds));
    audio.currentTime = clamped;
    setCurrentTime(clamped);
  }, []);

  const skipBy = useCallback(
    (seconds: number) => {
      seek((audioRef.current?.currentTime ?? 0) + seconds);
    },
    [seek]
  );

  const setReciter = useCallback(
    (id: ReciterId) => {
      updatePreferences((prev) => ({ ...prev, reciterId: id }));
      if (playing || audioRef.current?.src) {
        loadAndPlay(currentSurah, id);
      }
    },
    [updatePreferences, playing, currentSurah, loadAndPlay]
  );

  const currentSurahMeta = useMemo(
    () => surahs.find((s) => s.number === currentSurah) ?? null,
    [surahs, currentSurah]
  );

  const value = useMemo<QuranPlayerContextValue>(
    () => ({
      surahs,
      currentSurah,
      currentSurahMeta,
      reciterId,
      playing,
      loading,
      error,
      loop,
      currentTime,
      duration,
      expanded,
      visible,
      setExpanded,
      setVisible,
      playSurah,
      togglePlay,
      prevSurah,
      nextSurah,
      seek,
      skipBy,
      toggleLoop: () => setLoop((v) => !v),
      setReciter,
    }),
    [
      surahs,
      currentSurah,
      currentSurahMeta,
      reciterId,
      playing,
      loading,
      error,
      loop,
      currentTime,
      duration,
      expanded,
      visible,
      playSurah,
      togglePlay,
      prevSurah,
      nextSurah,
      seek,
      skipBy,
      setReciter,
    ]
  );

  return (
    <QuranPlayerContext.Provider value={value}>{children}</QuranPlayerContext.Provider>
  );
}

export function useQuranPlayer(): QuranPlayerContextValue {
  const ctx = useContext(QuranPlayerContext);
  if (!ctx) {
    throw new Error('useQuranPlayer must be used within QuranPlayerProvider');
  }
  return ctx;
}
