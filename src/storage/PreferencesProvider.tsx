import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type {
  Bookmark,
  DailyPrayerLog,
  JournalEntry,
  PrayerName,
  ReadingProgress,
  TasbihCounter,
  UserPreferences,
  WirdLocalData,
} from '../domain/types';
import {
  clearLocalData,
  createDefaultLocalData,
  exportLocalDataJson,
  loadLocalData,
  saveLocalData,
} from './db';

type TrackablePrayer = Exclude<PrayerName, 'sunrise'>;

interface PreferencesContextValue {
  data: WirdLocalData;
  preferences: UserPreferences;
  tasbihCounters: TasbihCounter[];
  bookmarks: Bookmark[];
  readingProgress: ReadingProgress | null;
  prayerLog: DailyPrayerLog;
  journalEntries: JournalEntry[];
  updatePreferences: (updater: (prev: UserPreferences) => UserPreferences) => void;
  updateTasbihCounters: (updater: (prev: TasbihCounter[]) => TasbihCounter[]) => void;
  toggleBookmark: (item: Omit<Bookmark, 'savedAt'>) => void;
  removeBookmark: (id: string) => void;
  isBookmarked: (id: string) => boolean;
  setReadingProgress: (progress: ReadingProgress) => void;
  togglePrayerLogged: (dateKey: string, prayer: TrackablePrayer) => void;
  saveJournalEntry: (entry: Omit<JournalEntry, 'updatedAt'>) => void;
  deleteJournalEntry: (id: string) => void;
  exportData: () => string;
  resetAllData: () => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<WirdLocalData>(() => loadLocalData());

  useEffect(() => {
    saveLocalData(data);
  }, [data]);

  useEffect(() => {
    document.documentElement.dataset.theme = 'dark';
    document.documentElement.style.setProperty(
      '--arabic-scale',
      String(data.preferences.arabicFontScale)
    );
  }, [data.preferences.arabicFontScale]);

  const value = useMemo<PreferencesContextValue>(
    () => ({
      data,
      preferences: data.preferences,
      tasbihCounters: data.tasbihCounters,
      bookmarks: data.bookmarks,
      readingProgress: data.readingProgress,
      prayerLog: data.prayerLog,
      journalEntries: data.journalEntries,
      updatePreferences: (updater) =>
        setData((prev) => ({
          ...prev,
          preferences: updater(prev.preferences),
        })),
      updateTasbihCounters: (updater) =>
        setData((prev) => ({
          ...prev,
          tasbihCounters: updater(prev.tasbihCounters),
        })),
      toggleBookmark: (item) =>
        setData((prev) => {
          const exists = prev.bookmarks.some((b) => b.id === item.id);
          return {
            ...prev,
            bookmarks: exists
              ? prev.bookmarks.filter((b) => b.id !== item.id)
              : [{ ...item, savedAt: new Date().toISOString() }, ...prev.bookmarks],
          };
        }),
      removeBookmark: (id) =>
        setData((prev) => ({
          ...prev,
          bookmarks: prev.bookmarks.filter((b) => b.id !== id),
        })),
      isBookmarked: (id) => data.bookmarks.some((b) => b.id === id),
      setReadingProgress: (progress) =>
        setData((prev) => ({
          ...prev,
          readingProgress: progress,
        })),
      togglePrayerLogged: (dateKey, prayer) =>
        setData((prev) => {
          const dayLog = prev.prayerLog[dateKey] ?? {};
          return {
            ...prev,
            prayerLog: {
              ...prev.prayerLog,
              [dateKey]: {
                ...dayLog,
                [prayer]: !dayLog[prayer],
              },
            },
          };
        }),
      saveJournalEntry: (entry) =>
        setData((prev) => {
          const nextEntry: JournalEntry = { ...entry, updatedAt: new Date().toISOString() };
          const exists = prev.journalEntries.some((e) => e.id === entry.id);
          return {
            ...prev,
            journalEntries: exists
              ? prev.journalEntries.map((e) => (e.id === entry.id ? nextEntry : e))
              : [nextEntry, ...prev.journalEntries],
          };
        }),
      deleteJournalEntry: (id) =>
        setData((prev) => ({
          ...prev,
          journalEntries: prev.journalEntries.filter((e) => e.id !== id),
        })),
      exportData: () => exportLocalDataJson(data),
      resetAllData: () => {
        clearLocalData();
        setData(createDefaultLocalData());
      },
    }),
    [data]
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used within PreferencesProvider');
  }
  return ctx;
}
