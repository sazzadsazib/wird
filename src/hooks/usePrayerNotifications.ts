import { useEffect } from 'react';
import { calculatePrayerSchedule } from '../domain/prayerSchedule';
import { useI18n } from '../i18n/I18nProvider';
import { usePreferences } from '../storage/PreferencesProvider';

const NOTIFIED_KEY = 'wird_notified_prayers_v1';

export interface NotificationSendResult {
  ok: boolean;
  reason?: string;
}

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
    const arr = Array.from(set).slice(-40);
    window.localStorage.setItem(NOTIFIED_KEY, JSON.stringify(arr));
  } catch {
    // Ignore storage errors
  }
}

export async function sendBrowserNotification(
  title: string,
  body: string
): Promise<NotificationSendResult> {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') {
    return { ok: false, reason: 'This browser does not support desktop/web notifications.' };
  }
  if (Notification.permission === 'denied') {
    return {
      ok: false,
      reason: 'Notifications are blocked in your browser/site settings. Allow them from the address bar lock icon.',
    };
  }
  if (Notification.permission !== 'granted') {
    return { ok: false, reason: 'Notification permission has not been granted yet.' };
  }

  // Prefer classic Notification API first when page is visible (works reliably on localhost + desktop)
  try {
    const n = new Notification(title, {
      body,
      icon: '/icons/icon-192x192.png',
      tag: `wird-${title}`,
    });
    n.onclick = () => {
      window.focus();
      n.close();
    };
    return { ok: true };
  } catch {
    // Fall through to Service Worker showNotification (required on Android Chrome)
  }

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && reg.active) {
        await reg.showNotification(title, {
          body,
          icon: '/icons/icon-192x192.png',
          badge: '/icons/icon-192x192.png',
          tag: `wird-${title}`,
        });
        return { ok: true };
      }
    }
  } catch {
    return {
      ok: false,
      reason: 'Could not display notification. Check OS Focus/Do Not Disturb and browser notification settings.',
    };
  }

  return {
    ok: false,
    reason: 'Notification service worker is not active yet. Reload once and try again.',
  };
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
        // Fire within a 3-minute window after prayer time starts
        if (diffMs >= 0 && diffMs < 3 * 60 * 1000) {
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
    const timer = window.setInterval(checkAndNotify, 15000);
    return () => window.clearInterval(timer);
  }, [preferences.location, preferences.prayerSettings, preferences.notifications, t, formatTime]);
}
