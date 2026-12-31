import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type {
  Bookmark,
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

interface PreferencesContextValue {
  data: WirdLocalData;
  preferences: UserPreferences;
  tasbihCounters: TasbihCounter[];
  bookmarks: Bookmark[];
  readingProgress: ReadingProgress | null;
  updatePreferences: (updater: (prev: UserPreferences) => UserPreferences) => void;
  updateTasbihCounters: (updater: (prev: TasbihCounter[]) => TasbihCounter[]) => void;
  toggleBookmark: (item: Omit<Bookmark, 'savedAt'>) => void;
  removeBookmark: (id: string) => void;
  isBookmarked: (id: string) => boolean;
  setReadingProgress: (progress: ReadingProgress) => void;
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
