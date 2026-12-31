import type { TasbihCounter, UserPreferences, WirdLocalData } from '../domain/types';

export const STORAGE_KEY = 'wird_local_data_v1';
export const SCHEMA_VERSION = 1;

export function createDefaultPreferences(): UserPreferences {
  return {
    schemaVersion: SCHEMA_VERSION,
    onboardingCompleted: false,
    language: 'en',
    theme: 'dark',
    arabicFontScale: 1,
    showTransliteration: true,
    hapticsEnabled: true,
    soundEnabled: false,
    location: {
      mode: 'manual',
      label: 'Dhaka, Bangladesh',
      latitude: 23.8103,
      longitude: 90.4125,
      updatedAt: new Date().toISOString(),
    },
    prayerSettings: {
      method: 'Karachi',
      asrMethod: 'hanafi',
      adjustments: {
        fajr: 0,
        sunrise: 0,
        dhuhr: 0,
        asr: 0,
        maghrib: 0,
        isha: 0,
      },
    },
    notifications: {
      enabled: false,
      perPrayer: {
        fajr: true,
        sunrise: false,
        dhuhr: true,
        asr: true,
        maghrib: true,
        isha: true,
      },
    },
  };
}

export function createDefaultTasbihCounters(): TasbihCounter[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'subhanallah',
      label: 'SubhanAllah',
      count: 0,
      target: 33,
      updatedAt: now,
    },
    {
      id: 'alhamdulillah',
      label: 'Alhamdulillah',
      count: 0,
      target: 33,
      updatedAt: now,
    },
    {
      id: 'allahuakbar',
      label: 'Allahu Akbar',
      count: 0,
      target: 34,
      updatedAt: now,
    },
  ];
}

export function createDefaultLocalData(): WirdLocalData {
  return {
    preferences: createDefaultPreferences(),
    tasbihCounters: createDefaultTasbihCounters(),
    bookmarks: [],
    readingProgress: null,
  };
}

export function loadLocalData(): WirdLocalData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createDefaultLocalData();
    }
    const parsed = JSON.parse(raw) as Partial<WirdLocalData>;
    const defaults = createDefaultLocalData();
    return {
      preferences: {
        ...defaults.preferences,
        ...(parsed.preferences ?? {}),
        location: {
          ...defaults.preferences.location,
          ...(parsed.preferences?.location ?? {}),
        },
        prayerSettings: {
          ...defaults.preferences.prayerSettings,
          ...(parsed.preferences?.prayerSettings ?? {}),
          adjustments: {
            ...defaults.preferences.prayerSettings.adjustments,
            ...(parsed.preferences?.prayerSettings?.adjustments ?? {}),
          },
        },
        notifications: {
          ...defaults.preferences.notifications,
          ...(parsed.preferences?.notifications ?? {}),
          perPrayer: {
            ...defaults.preferences.notifications.perPrayer,
            ...(parsed.preferences?.notifications?.perPrayer ?? {}),
          },
        },
      },
      tasbihCounters:
        Array.isArray(parsed.tasbihCounters) && parsed.tasbihCounters.length > 0
          ? parsed.tasbihCounters
          : defaults.tasbihCounters,
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      readingProgress: parsed.readingProgress ?? null,
    };
  } catch {
    return createDefaultLocalData();
  }
}

export function saveLocalData(data: WirdLocalData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Storage quota exceeded or unavailable (e.g. private browsing restrictions).
  }
}

export function clearLocalData(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage removal errors.
  }
}

export function exportLocalDataJson(data: WirdLocalData): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      app: 'Wird',
      schemaVersion: SCHEMA_VERSION,
      data,
    },
    null,
    2
  );
}
