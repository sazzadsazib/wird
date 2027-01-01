import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Bell,
  BellOff,
  Calendar,
  Info,
  List,
  MapPin,
  Moon,
  Settings,
  SlidersHorizontal,
  Sun,
  Sunrise,
  Sunset,
} from 'lucide-react';
import { CustomSelect } from '../components/CustomSelect';
import { BlurText } from '../components/reactbits/BlurText';
import { ASR_METHODS, PRAYER_METHODS } from '../domain/prayerMethods';
import {
  calculatePrayerSchedule,
  calculateWeeklyPrayerSchedule,
} from '../domain/prayerSchedule';
import type { AsrMethodId, CalculationMethodId, PrayerName } from '../domain/types';
import { sendBrowserNotification } from '../hooks/usePrayerNotifications';
import { useI18n } from '../i18n/I18nProvider';
import { usePreferences } from '../storage/PreferencesProvider';

const ADJUSTABLE_PRAYERS: PrayerName[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

function PrayerRowIcon({ name }: { name: PrayerName }) {
  const icon = (() => {
    switch (name) {
      case 'fajr':
        return <Sunrise size={16} color="#E6B85C" aria-hidden="true" />;
      case 'sunrise':
        return <Sunrise size={16} color="#F2C96B" aria-hidden="true" />;
      case 'dhuhr':
        return <Sun size={16} color="#F0B429" aria-hidden="true" />;
      case 'asr':
        return <Sun size={16} color="#E5A24C" aria-hidden="true" />;
      case 'maghrib':
        return <Sunset size={16} color="#E06D4A" aria-hidden="true" />;
      case 'isha':
        return <Moon size={16} color="#7DAEF5" aria-hidden="true" />;
    }
  })();

  const bgMap: Record<PrayerName, string> = {
    fajr: 'rgba(230, 184, 92, 0.14)',
    sunrise: 'rgba(242, 201, 107, 0.14)',
    dhuhr: 'rgba(240, 180, 41, 0.14)',
    asr: 'rgba(229, 162, 76, 0.14)',
    maghrib: 'rgba(224, 109, 74, 0.15)',
    isha: 'rgba(125, 174, 245, 0.15)',
  };

  return (
    <span className="prayer-icon-circle" style={{ backgroundColor: bgMap[name] }}>
      {icon}
    </span>
  );
}

export function PrayerSchedulePage() {
  const { t, locale, language, formatTime, formatDate } = useI18n();
  const { preferences, updatePreferences } = usePreferences();
  const [view, setView] = useState<'today' | 'week'>('today');
  const [notifStatus, setNotifStatus] = useState<string>(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );
  const [notifFeedback, setNotifFeedback] = useState<string | null>(null);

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
    setNotifFeedback(null);
    if (typeof Notification === 'undefined') {
      setNotifStatus('unsupported');
      setNotifFeedback('This browser does not support notifications.');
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
        const res = await sendBrowserNotification(
          'Wird — Notifications Enabled',
          `Prayer alerts are now active for ${preferences.location.label}.`
        );
        setNotifFeedback(
          res.ok ? 'Enabled and test notification sent.' : (res.reason ?? 'Could not send test notification.')
        );
      } else if (permission === 'denied') {
        setNotifFeedback(
          'Notifications are blocked by the browser. Click the address bar lock icon to allow notifications.'
        );
      }
    } catch {
      setNotifStatus('denied');
      setNotifFeedback('Permission request failed. Check your browser site settings.');
    }
  };

  const formatShortDay = (date: Date) =>
    new Intl.DateTimeFormat(locale, { weekday: 'short', month: 'short', day: 'numeric' }).format(
      date
    );

  const quoteText =
    language === 'bn'
      ? '“নামাজই শান্তির পথ”'
      : language === 'ar'
        ? '«الصلاة طريق السكينة»'
        : '“Prayer is the path to peace”';

  return (
    <>
      {/* Seamless Atmospheric Mosque Cover Header */}
      <header className="home-cover-wrap" style={{ paddingBottom: '1.35rem' }}>
        <img
          src="/images/mosque-banner.jpg"
          alt=""
          aria-hidden="true"
          className="home-cover-bg"
        />
        <div className="home-cover-fade" aria-hidden="true" />

        <div className="home-cover-inner">
          <div className="row-between" style={{ alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div className="stack-sm" style={{ gap: '0.3rem' }}>
              <Link
                to="/"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  fontSize: '0.84rem',
                  color: '#d8e6d7',
                }}
              >
                <ArrowLeft size={15} aria-hidden="true" />
                <span>{t.nav.home}</span>
              </Link>
              <h1
                style={{
                  margin: 0,
                  fontSize: 'clamp(1.6rem, 3.2vw, 2.15rem)',
                  fontWeight: 700,
                  color: '#f7f5ef',
                }}
              >
                <BlurText text={t.prayerPage.title} />
              </h1>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'rgba(220,232,218,0.85)' }}>
                {t.prayerPage.subtitle}
              </p>
            </div>

            <Link
              to="/settings"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.48rem 0.95rem',
                borderRadius: '9999px',
                border: '1px solid rgba(185,224,198,0.28)',
                backgroundColor: 'rgba(8, 28, 20, 0.72)',
                backdropFilter: 'blur(8px)',
                color: '#f2f7f2',
                fontSize: '0.82rem',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              <MapPin size={14} color="#63cf91" aria-hidden="true" />
              <span>{preferences.location.label}</span>
            </Link>
          </div>

          <div className="prayer-hero-toggle">
            <button
              type="button"
              className={`prayer-tab-pill${view === 'today' ? ' active' : ''}`}
              onClick={() => setView('today')}
            >
              <Calendar size={15} aria-hidden="true" />
              <span>{t.home.todaySchedule}</span>
            </button>
            <button
              type="button"
              className={`prayer-tab-pill${view === 'week' ? ' active' : ''}`}
              onClick={() => setView('week')}
            >
              <span>7-Day View</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Prayer Schedule Card (matching HomePage cards) */}
      {view === 'today' ? (
        <section className="card stack-md" style={{ padding: '1.35rem 1.45rem' }}>
          <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.6rem', paddingBottom: '0.85rem', borderBottom: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
              <MapPin size={17} color="#e6f5ea" aria-hidden="true" />
              <strong style={{ fontSize: '1.05rem' }}>{preferences.location.label}</strong>
              <span className="badge" style={{ fontSize: '0.72rem' }}>
                {language === 'bn' ? 'সক্রিয় অবস্থান' : 'Active location'}
              </span>
            </div>

            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: '0.84rem',
                color: 'var(--text-secondary)',
              }}
            >
              <Calendar size={14} color="#63cf91" aria-hidden="true" />
              <span>{formatDate(today)}</span>
            </span>
          </div>

          <div className="prayer-main-grid">
            {/* Circular Glowing Mosque Portal */}
            <div className="prayer-mosque-portal">
              <img
                src="/images/prayer-mosque-circle.jpg"
                alt="Glowing emerald mosque silhouette emblem"
              />
              <p
                style={{
                  margin: 0,
                  fontSize: '0.92rem',
                  fontWeight: 600,
                  color: '#d8e6d7',
                  fontFamily: language === 'bn' ? 'var(--font-bengali)' : 'var(--font-sans)',
                }}
              >
                {quoteText}
              </p>
              <span style={{ fontSize: '0.75rem', color: 'rgba(140, 224, 173, 0.65)' }}>✦</span>
            </div>

            {/* Prayer Rows matching HomePage */}
            <div className="stack-sm">
              {schedule.items.map((item) => {
                const notifOn =
                  preferences.notifications.enabled && preferences.notifications.perPrayer[item.name];
                return (
                  <div
                    key={item.name}
                    className={`row-between${item.isNext ? ' prayer-row-next' : ''}`}
                    style={{
                      padding: '0.62rem 0.85rem',
                      borderRadius: '0.75rem',
                      backgroundColor: item.isNext ? 'var(--bg-accent-soft)' : 'transparent',
                      borderBottom: item.isNext
                        ? '1px solid var(--border-strong)'
                        : '1px solid var(--border-subtle)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <PrayerRowIcon name={item.name} />
                      <span style={{ fontWeight: item.isNext ? 700 : 500, fontSize: '0.96rem' }}>
                        {t.prayers[item.name]}
                      </span>
                      {item.isNext && <span className="badge badge-gold">{t.home.nextPrayer}</span>}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <span className="time-pill">{formatTime(item.time)}</span>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        style={{ minHeight: '2rem', padding: '0 0.4rem' }}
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
                          <Bell size={16} color="#63cf91" aria-hidden="true" />
                        ) : (
                          <BellOff size={16} color="rgba(158,181,166,0.55)" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Footer Timezone + Notification Action */}
          <div
            className="row-between"
            style={{
              flexWrap: 'wrap',
              gap: '0.75rem',
              paddingTop: '0.9rem',
              borderTop: '1px solid rgba(110,198,146,0.16)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', maxWidth: '30rem' }}>
              <Info size={18} color="#63cf91" style={{ flexShrink: 0, marginTop: '0.1rem' }} aria-hidden="true" />
              <div>
                <div style={{ fontSize: '0.86rem', fontWeight: 600 }}>
                  {t.prayerPage.timezoneLabel}: <span style={{ color: '#8ee8a9' }}>{schedule.timezone}</span>
                </div>
                <p className="field-hint" style={{ margin: '0.15rem 0 0' }}>
                  {t.settings.notificationLimit} (Status: {notifStatus})
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {notifStatus !== 'granted' && notifStatus !== 'unsupported' && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ minHeight: '2.35rem', borderRadius: '9999px' }}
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
                  style={{ minHeight: '2.35rem', borderRadius: '9999px' }}
                  onClick={async () => {
                    const res = await sendBrowserNotification(
                      'Wird — Salat Notification Test',
                      `Notifications are active for ${preferences.location.label}.`
                    );
                    setNotifFeedback(
                      res.ok
                        ? 'Test notification sent!'
                        : (res.reason ?? 'Could not display notification.')
                    );
                  }}
                >
                  <Bell size={14} aria-hidden="true" />
                  <span>Send test notification</span>
                </button>
              )}
            </div>
          </div>
          {notifFeedback && (
            <p className="field-hint" style={{ margin: 0, color: '#8ee8a9' }}>
              {notifFeedback}
            </p>
          )}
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

      {/* Calculation Method & Asr Rule Card */}
      <section className="card stack-md" style={{ padding: '1.35rem 1.45rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Settings size={17} color="#e6f5ea" aria-hidden="true" />
          <h2 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 700 }}>
            {t.prayerPage.methodLabel}
          </h2>
        </div>

        <div>
          <CustomSelect
            id="prayer-method-select"
            ariaLabel={t.prayerPage.methodLabel}
            value={preferences.prayerSettings.method}
            options={PRAYER_METHODS.map((method) => ({
              value: method.id,
              label: `${method.name} (${method.region})`,
              description: method.description,
            }))}
            onChange={(next) =>
              updatePreferences((prev) => ({
                ...prev,
                prayerSettings: {
                  ...prev.prayerSettings,
                  method: next as CalculationMethodId,
                },
              }))
            }
          />
          {selectedMethod && <p className="field-hint">{selectedMethod.description}</p>}
        </div>

        <div>
          <label
            className="field-label"
            htmlFor="prayer-asr-select"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
          >
            <List size={15} aria-hidden="true" />
            <span>{t.prayerPage.asrLabel}</span>
          </label>
          <CustomSelect
            id="prayer-asr-select"
            value={preferences.prayerSettings.asrMethod}
            options={ASR_METHODS.map((asr) => ({
              value: asr.id,
              label: asr.label,
              description: asr.description,
            }))}
            onChange={(next) =>
              updatePreferences((prev) => ({
                ...prev,
                prayerSettings: {
                  ...prev.prayerSettings,
                  asrMethod: next as AsrMethodId,
                },
              }))
            }
          />
          {selectedAsr && <p className="field-hint">{selectedAsr.description}</p>}
        </div>
      </section>

      {/* Manual Minute Adjustments Card */}
      <section className="card stack-md" style={{ padding: '1.35rem 1.45rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <SlidersHorizontal size={17} color="#63cf91" aria-hidden="true" />
            <h2 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 700 }}>
              {t.prayerPage.adjustmentsTitle}
            </h2>
          </div>
          <p className="field-hint">{t.prayerPage.adjustmentsHint}</p>
        </div>

        <div className="grid-2">
          {ADJUSTABLE_PRAYERS.map((name) => {
            const val = preferences.prayerSettings.adjustments[name];
            return (
              <div key={name} className="prayer-adj-row">
                <span style={{ fontWeight: 600 }}>{t.prayers[name]}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                  <button
                    type="button"
                    className="prayer-adj-btn"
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
                  <span style={{ minWidth: '2.75rem', textAlign: 'center', fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>
                    {val > 0 ? `+${val}` : val}m
                  </span>
                  <button
                    type="button"
                    className="prayer-adj-btn"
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
