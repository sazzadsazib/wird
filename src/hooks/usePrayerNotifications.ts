import { useEffect } from 'react';
import { calculatePrayerSchedule } from '../domain/prayerSchedule';
import { useI18n } from '../i18n/I18nProvider';
import { usePreferences } from '../storage/PreferencesProvider';

const NOTIFIED_KEY = 'wird_notified_prayers_v1';

function readNotifiedSet(): Set<string> {
  try {
    const raw = window.localStorage.getItem(NOTIFIED_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw) as string[];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function saveNotifiedSet(set: Set<string>): void {
  try {
    // Keep only last 40 keys to avoid unbounded growth
    const arr = Array.from(set).slice(-40);
    window.localStorage.setItem(NOTIFIED_KEY, JSON.stringify(arr));
  } catch {
    // Ignore storage errors
  }
}

export async function sendBrowserNotification(title: string, body: string): Promise<boolean> {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') {
    return false;
  }
  if (Notification.permission !== 'granted') {
    return false;
  }

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        await reg.showNotification(title, {
          body,
          icon: '/icons/icon-192x192.png',
          badge: '/icons/icon-192x192.png',
          tag: `wird-${title}`,
        });
        return true;
      }
    }
  } catch {
    // Fallback to classic Notification API
  }

  try {
    new Notification(title, {
      body,
      icon: '/icons/icon-192x192.png',
    });
    return true;
  } catch {
    return false;
  }
}

export function usePrayerNotifications(): void {
  const { preferences } = usePreferences();
  const { t, formatTime } = useI18n();

  useEffect(() => {
    if (!preferences.notifications.enabled) return;
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;

    const checkAndNotify = () => {
      const now = new Date();
      const dateKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
        now.getDate()
      ).padStart(2, '0')}`;
      const schedule = calculatePrayerSchedule(
        preferences.location,
        preferences.prayerSettings,
        now
      );
      const notified = readNotifiedSet();
      let changed = false;

      for (const item of schedule.items) {
        if (!preferences.notifications.perPrayer[item.name]) continue;
        const diffMs = now.getTime() - item.time.getTime();
        // Trigger within a 2-minute window after prayer time starts
        if (diffMs >= 0 && diffMs < 2 * 60 * 1000) {
          const id = `${dateKey}:${item.name}`;
          if (!notified.has(id)) {
            notified.add(id);
            changed = true;
            void sendBrowserNotification(
              `${t.prayers[item.name]} — ${formatTime(item.time)}`,
              `It is time for ${t.prayers[item.name]} in ${preferences.location.label}.`
            );
          }
        }
      }

      if (changed) {
        saveNotifiedSet(notified);
      }
    };

    checkAndNotify();
    const timer = window.setInterval(checkAndNotify, 20000);
    return () => window.clearInterval(timer);
  }, [preferences.location, preferences.prayerSettings, preferences.notifications, t, formatTime]);
}
