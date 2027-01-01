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

interface ActiveTrackMeta {
  title: string;
  subtitle?: string;
  surahNumber?: number;
  ayahNumber?: number;
}

interface QuranPlayerContextValue {
  surahs: SurahSummary[];
  currentSurah: number;
  currentSurahMeta: SurahSummary | null;
  activeTrackTitle: string | null;
  activeTrackSubtitle: string | null;
  activeUrl: string | null;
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
  playCustomUrl: (url: string, meta: ActiveTrackMeta, onEnded?: () => void) => void;
  pause: () => void;
  togglePlay: () => void;
  prevSurah: () => void;
  nextSurah: () => void;
  seek: (seconds: number) => void;
  skipBy: (seconds: number) => void;
  toggleLoop: () => void;
  setReciter: (id: ReciterId) => void;
}

const QuranPlayerContext = createContext<QuranPlayerContextValue | null>(null);

// Verified full-surah reciters returning HTTP 200 on cdn.islamic.network/quran/audio-surah/128/
const FULL_SURAH_SUPPORTED: Set<ReciterId> = new Set(['ar.alafasy', 'ar.abdulbasitmurattal']);

function resolveFullSurahReciter(reciterId: ReciterId): ReciterId {
  return FULL_SURAH_SUPPORTED.has(reciterId) ? reciterId : 'ar.alafasy';
}

function buildSurahAudioUrl(reciterId: ReciterId, surahNumber: number): string {
  const safeReciter = resolveFullSurahReciter(reciterId);
  return `https://cdn.islamic.network/quran/audio-surah/128/${safeReciter}/${surahNumber}.mp3`;
}

export function QuranPlayerProvider({ children }: { children: ReactNode }) {
  const { preferences, updatePreferences, readingProgress } = usePreferences();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const customOnEndedRef = useRef<(() => void) | null>(null);
  const modeRef = useRef<'surah' | 'custom'>('surah');

  const [surahs, setSurahs] = useState<SurahSummary[]>([]);
  const [currentSurah, setCurrentSurah] = useState<number>(readingProgress?.surahNumber ?? 1);
  const [activeTrackTitle, setActiveTrackTitle] = useState<string | null>(null);
  const [activeTrackSubtitle, setActiveTrackSubtitle] = useState<string | null>(null);
  const [activeUrl, setActiveUrl] = useState<string | null>(null);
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
        // Fallback labels remain usable offline
      });
  }, []);

  // Single persistent audio element for the whole app
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'none';
    audioRef.current = audio;

    const onTime = () => setCurrentTime(audio.currentTime || 0);
    const onMeta = () => {
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
      setLoading(false);
    };
    const onPlay = () => {
      setPlaying(true);
      setError(null);
    };
    const onPlaying = () => {
      setPlaying(true);
      setLoading(false);
      setError(null);
    };
    const onPause = () => {
      setPlaying(false);
      setLoading(false);
    };
    const onWaiting = () => {
      if (!audio.paused) setLoading(true);
    };
    const onCanPlay = () => setLoading(false);
    const onError = () => {
      setLoading(false);
      setPlaying(false);
      if (audio.getAttribute('src')) {
        setError('Audio unavailable right now. Check connection or try another Surah/reciter.');
      }
    };

    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onMeta);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('canplay', onCanPlay);
    audio.addEventListener('error', onError);

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('loadedmetadata', onMeta);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('canplay', onCanPlay);
      audio.removeEventListener('error', onError);
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.loop = loop;
    audio.onended = () => {
      if (loop) return;
      if (modeRef.current === 'custom' && customOnEndedRef.current) {
        const cb = customOnEndedRef.current;
        customOnEndedRef.current = null;
        cb();
        return;
      }
      if (modeRef.current === 'surah' && currentSurah < 114) {
        const next = currentSurah + 1;
        const url = buildSurahAudioUrl(reciterId, next);
        setCurrentSurah(next);
        setActiveTrackTitle(null);
        setActiveTrackSubtitle(null);
        setActiveUrl(url);
        audio.src = url;
        void audio.play().catch(() => setPlaying(false));
      } else {
        setPlaying(false);
      }
    };
  }, [loop, currentSurah, reciterId]);

  const loadAndPlaySurah = useCallback((surahNum: number, rec: ReciterId) => {
    const audio = audioRef.current;
    if (!audio) return;
    const safe = Math.min(114, Math.max(1, surahNum));
    const url = buildSurahAudioUrl(rec, safe);
    modeRef.current = 'surah';
    customOnEndedRef.current = null;
    setCurrentSurah(safe);
    setActiveTrackTitle(null);
    setActiveTrackSubtitle(
      FULL_SURAH_SUPPORTED.has(rec)
        ? null
        : 'Using Mishary Alafasy for full Surah audio'
    );
    setActiveUrl(url);
    setVisible(true);
    setError(null);
    setLoading(true);
    setCurrentTime(0);
    setDuration(0);

    audio.src = url;
    audio.load();
    void audio.play().catch(() => {
      setLoading(false);
      setPlaying(false);
      setError('Playback blocked or unavailable. Tap Play to try again.');
    });
  }, []);

  const playSurah = useCallback(
    (surahNum: number) => loadAndPlaySurah(surahNum, reciterId),
    [loadAndPlaySurah, reciterId]
  );

  const playCustomUrl = useCallback(
    (url: string, meta: ActiveTrackMeta, onEnded?: () => void) => {
      const audio = audioRef.current;
      if (!audio) return;
      modeRef.current = 'custom';
      customOnEndedRef.current = onEnded ?? null;
      if (meta.surahNumber) setCurrentSurah(meta.surahNumber);
      setActiveTrackTitle(meta.title);
      setActiveTrackSubtitle(meta.subtitle ?? null);
      setActiveUrl(url);
      setVisible(true);
      setError(null);
      setLoading(true);
      setCurrentTime(0);
      setDuration(0);

      audio.src = url;
      audio.load();
      void audio.play().catch(() => {
        setLoading(false);
        setPlaying(false);
        setError('Playback blocked or unavailable. Tap Play to try again.');
      });
    },
    []
  );

  const pause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    setPlaying(false);
    setLoading(false);
  }, []);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    // Always inspect real DOM audio.paused state so rapid taps never desync
    if (!audio.paused) {
      audio.pause();
      setPlaying(false);
      setLoading(false);
      return;
    }
    const currentSrc = audio.getAttribute('src');
    if (!currentSrc) {
      loadAndPlaySurah(currentSurah, reciterId);
      return;
    }
    setError(null);
    setLoading(true);
    void audio
      .play()
      .then(() => {
        setPlaying(true);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
        setPlaying(false);
        setError('Tap play again to start audio.');
      });
  }, [currentSurah, reciterId, loadAndPlaySurah]);

  const prevSurah = useCallback(() => {
    playSurah(currentSurah > 1 ? currentSurah - 1 : 114);
  }, [currentSurah, playSurah]);

  const nextSurah = useCallback(() => {
    playSurah(currentSurah < 114 ? currentSurah + 1 : 1);
  }, [currentSurah, playSurah]);

  const seek = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const max = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : seconds;
    const clamped = Math.max(0, Math.min(seconds, max));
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
      if (modeRef.current === 'surah' && audioRef.current?.getAttribute('src')) {
        loadAndPlaySurah(currentSurah, id);
      }
    },
    [updatePreferences, currentSurah, loadAndPlaySurah]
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
      activeTrackTitle,
      activeTrackSubtitle,
      activeUrl,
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
      playCustomUrl,
      pause,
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
      activeTrackTitle,
      activeTrackSubtitle,
      activeUrl,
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
      playCustomUrl,
      pause,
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
