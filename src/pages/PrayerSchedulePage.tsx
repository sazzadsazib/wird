import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Bell, BellOff, MapPin } from 'lucide-react';
import { AnimatedList } from '../components/reactbits/AnimatedList';
import { BlurText } from '../components/reactbits/BlurText';
import { ASR_METHODS, PRAYER_METHODS } from '../domain/prayerMethods';
import { sendBrowserNotification } from '../hooks/usePrayerNotifications';
import {
  calculatePrayerSchedule,
  calculateWeeklyPrayerSchedule,
} from '../domain/prayerSchedule';
import type { AsrMethodId, CalculationMethodId, PrayerName } from '../domain/types';
import { useI18n } from '../i18n/I18nProvider';
import { usePreferences } from '../storage/PreferencesProvider';

const ADJUSTABLE_PRAYERS: PrayerName[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

export function PrayerSchedulePage() {
  const { t, locale, formatTime, formatDate } = useI18n();
  const { preferences, updatePreferences } = usePreferences();
  const [view, setView] = useState<'today' | 'week'>('today');
  const [notifStatus, setNotifStatus] = useState<string>(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );

  const today = useMemo(() => new Date(), []);
  const schedule = useMemo(
    () => calculatePrayerSchedule(preferences.location, preferences.prayerSettings, today),
    [preferences.location, preferences.prayerSettings, today]
  );
  const weekly = useMemo(
    () => calculateWeeklyPrayerSchedule(preferences.location, preferences.prayerSettings, today, 7),
    [preferences.location, preferences.prayerSettings, today]
  );

  const selectedMethod = PRAYER_METHODS.find((m) => m.id === preferences.prayerSettings.method);
  const selectedAsr = ASR_METHODS.find((a) => a.id === preferences.prayerSettings.asrMethod);

  const requestNotificationPermission = async () => {
    if (typeof Notification === 'undefined') {
      setNotifStatus('unsupported');
      return;
    }
    try {
      const permission = await Notification.requestPermission();
      setNotifStatus(permission);
      if (permission === 'granted') {
        updatePreferences((prev) => ({
          ...prev,
          notifications: { ...prev.notifications, enabled: true },
        }));
      }
    } catch {
      setNotifStatus('denied');
    }
  };

  const formatShortDay = (date: Date) =>
    new Intl.DateTimeFormat(locale, { weekday: 'short', month: 'short', day: 'numeric' }).format(
      date
    );

  return (
    <>
      <div className="stack-sm">
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem' }}>
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{t.nav.home}</span>
        </Link>
        <div className="page-header">
          <h1 className="page-title">
            <BlurText text={t.prayerPage.title} />
          </h1>
          <p className="page-subtitle">{t.prayerPage.subtitle}</p>
        </div>
      </div>

      {/* View Switch */}
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button
          type="button"
          className={`btn ${view === 'today' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setView('today')}
        >
          {t.home.todaySchedule}
        </button>
        <button
          type="button"
          className={`btn ${view === 'week' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setView('week')}
        >
          7-Day View
        </button>
      </div>

      {view === 'today' ? (
        <section className="card stack-md">
          <div className="row-between" style={{ flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}>
              <MapPin size={16} color="var(--accent-gold)" aria-hidden="true" />
              <span>{preferences.location.label}</span>
            </div>
            <span className="badge">{formatDate(today)}</span>
          </div>

          <AnimatedList
            items={schedule.items}
            getKey={(item) => item.name}
            staggerMs={40}
            renderItem={(item) => {
              const notifOn =
                preferences.notifications.enabled && preferences.notifications.perPrayer[item.name];
              return (
                <div
                  className="row-between"
                  style={{
                    padding: '0.85rem 1rem',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: item.isNext ? 'var(--bg-accent-soft)' : 'var(--bg-muted)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <span style={{ fontWeight: item.isNext ? 700 : 500 }}>
                      {t.prayers[item.name]}
                    </span>
                    {item.isNext && <span className="badge">{t.home.nextPrayer}</span>}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <strong style={{ fontSize: '1.05rem', fontVariantNumeric: 'tabular-nums' }}>
                      {formatTime(item.time)}
                    </strong>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      style={{ minHeight: '2rem', padding: '0 0.45rem' }}
                      aria-label={`Toggle ${t.prayers[item.name]} notification preference`}
                      onClick={() =>
                        updatePreferences((prev) => ({
                          ...prev,
                          notifications: {
                            ...prev.notifications,
                            perPrayer: {
                              ...prev.notifications.perPrayer,
                              [item.name]: !prev.notifications.perPrayer[item.name],
                            },
                          },
                        }))
                      }
                    >
                      {notifOn ? (
                        <Bell size={16} color="var(--accent-primary)" aria-hidden="true" />
                      ) : (
                        <BellOff size={16} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              );
            }}
          />

          <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
            <p className="field-hint" style={{ margin: 0 }}>
              {t.prayerPage.timezoneLabel}: <strong>{schedule.timezone}</strong>
            </p>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {notifStatus !== 'granted' && notifStatus !== 'unsupported' && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ minHeight: '2.25rem' }}
                  onClick={requestNotificationPermission}
                >
                  <Bell size={14} aria-hidden="true" />
                  <span>Allow browser notifications</span>
                </button>
              )}
              {notifStatus === 'granted' && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ minHeight: '2.25rem' }}
                  onClick={() =>
                    void sendBrowserNotification(
                      'Wird — Salat Notification Test',
                      `Notifications are active for ${preferences.location.label}.`
                    )
                  }
                >
                  <Bell size={14} aria-hidden="true" />
                  <span>Send test notification</span>
                </button>
              )}
            </div>
          </div>
          <p className="field-hint" style={{ margin: 0 }}>
            {t.settings.notificationLimit} (Status: {notifStatus})
          </p>
        </section>
      ) : (
        <section className="card stack-sm" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-strong)', textAlign: 'start' }}>
                <th style={{ padding: '0.6rem 0.5rem', textAlign: 'start' }}>Date</th>
                {ADJUSTABLE_PRAYERS.map((name) => (
                  <th key={name} style={{ padding: '0.6rem 0.5rem', textAlign: 'end' }}>
                    {t.prayers[name]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weekly.map((day, idx) => (
                <tr
                  key={day.date.toISOString()}
                  style={{
                    borderBottom: '1px solid var(--border-subtle)',
                    backgroundColor: idx === 0 ? 'var(--bg-accent-soft)' : 'transparent',
                  }}
                >
                  <td style={{ padding: '0.65rem 0.5rem', fontWeight: idx === 0 ? 700 : 500, whiteSpace: 'nowrap' }}>
                    {formatShortDay(day.date)}
                  </td>
                  {day.items.map((item) => (
                    <td
                      key={item.name}
                      style={{
                        padding: '0.65rem 0.5rem',
                        textAlign: 'end',
                        fontVariantNumeric: 'tabular-nums',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {formatTime(item.time)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <section className="card stack-md">
        <div>
          <label className="field-label" htmlFor="prayer-method-select">
            {t.prayerPage.methodLabel}
          </label>
          <select
            id="prayer-method-select"
            className="select"
            value={preferences.prayerSettings.method}
            onChange={(e) =>
              updatePreferences((prev) => ({
                ...prev,
                prayerSettings: {
                  ...prev.prayerSettings,
                  method: e.target.value as CalculationMethodId,
                },
              }))
            }
          >
            {PRAYER_METHODS.map((method) => (
              <option key={method.id} value={method.id}>
                {method.name} ({method.region})
              </option>
            ))}
          </select>
          {selectedMethod && <p className="field-hint">{selectedMethod.description}</p>}
        </div>

        <div>
          <label className="field-label" htmlFor="prayer-asr-select">
            {t.prayerPage.asrLabel}
          </label>
          <select
            id="prayer-asr-select"
            className="select"
            value={preferences.prayerSettings.asrMethod}
            onChange={(e) =>
              updatePreferences((prev) => ({
                ...prev,
                prayerSettings: {
                  ...prev.prayerSettings,
                  asrMethod: e.target.value as AsrMethodId,
                },
              }))
            }
          >
            {ASR_METHODS.map((asr) => (
              <option key={asr.id} value={asr.id}>
                {asr.label}
              </option>
            ))}
          </select>
          {selectedAsr && <p className="field-hint">{selectedAsr.description}</p>}
        </div>
      </section>

      <section className="card stack-md">
        <div>
          <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>{t.prayerPage.adjustmentsTitle}</h2>
          <p className="field-hint">{t.prayerPage.adjustmentsHint}</p>
        </div>

        <div className="grid-2">
          {ADJUSTABLE_PRAYERS.map((name) => {
            const val = preferences.prayerSettings.adjustments[name];
            return (
              <div
                key={name}
                className="row-between"
                style={{
                  padding: '0.65rem 0.85rem',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-sm)',
                }}
              >
                <span style={{ fontWeight: 500 }}>{t.prayers[name]}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ minHeight: '2rem', padding: '0 0.65rem' }}
                    aria-label={`Decrease ${t.prayers[name]} adjustment`}
                    onClick={() =>
                      updatePreferences((prev) => ({
                        ...prev,
                        prayerSettings: {
                          ...prev.prayerSettings,
                          adjustments: {
                            ...prev.prayerSettings.adjustments,
                            [name]: Math.max(-30, val - 1),
                          },
                        },
                      }))
                    }
                  >
                    −
                  </button>
                  <span style={{ minWidth: '2.75rem', textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}>
                    {val > 0 ? `+${val}` : val}m
                  </span>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ minHeight: '2rem', padding: '0 0.65rem' }}
                    aria-label={`Increase ${t.prayers[name]} adjustment`}
                    onClick={() =>
                      updatePreferences((prev) => ({
                        ...prev,
                        prayerSettings: {
                          ...prev.prayerSettings,
                          adjustments: {
                            ...prev.prayerSettings.adjustments,
                            [name]: Math.min(30, val + 1),
                          },
                        },
                      }))
                    }
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
