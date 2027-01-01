import { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  CalendarCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  CloudSun,
  Info,
  Lightbulb,
  Moon,
  Sun,
  Sunrise,
  Sunset,
} from 'lucide-react';
import { BlurText } from '../components/reactbits/BlurText';
import { calculatePrayerSchedule, formatRemainingTime } from '../domain/prayerSchedule';
import type { PrayerName } from '../domain/types';
import { useI18n } from '../i18n/I18nProvider';
import { usePreferences } from '../storage/PreferencesProvider';

const OBLIGATORY: Exclude<PrayerName, 'sunrise'>[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
const FASTING_STORAGE_KEY = 'wird_fasting_log_v1';

function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

function readFastingLog(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(FASTING_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

function getHijriDateLabel(date: Date, locale: string): string {
  try {
    return new Intl.DateTimeFormat(`${locale}-u-ca-islamic-umalqura`, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return '';
  }
}

function PrayerIcon({ name }: { name: Exclude<PrayerName, 'sunrise'> }) {
  switch (name) {
    case 'fajr':
      return <Sunrise size={16} color="#7fd1ae" aria-hidden="true" />;
    case 'dhuhr':
      return <Sun size={16} color="#f5cf6b" aria-hidden="true" />;
    case 'asr':
      return <CloudSun size={16} color="#8ecae6" aria-hidden="true" />;
    case 'maghrib':
      return <Sunset size={16} color="#e58c9b" aria-hidden="true" />;
    case 'isha':
      return <Moon size={16} color="#9bc9b3" aria-hidden="true" />;
  }
}

function prayerIconTint(name: Exclude<PrayerName, 'sunrise'>): string {
  switch (name) {
    case 'fajr':
      return 'rgba(127, 209, 174, 0.14)';
    case 'dhuhr':
      return 'rgba(245, 207, 107, 0.16)';
    case 'asr':
      return 'rgba(142, 202, 230, 0.14)';
    case 'maghrib':
      return 'rgba(229, 140, 155, 0.16)';
    case 'isha':
      return 'rgba(155, 201, 179, 0.14)';
  }
}

export function TrackerPage() {
  const { t, locale, formatTime, language } = useI18n();
  const { preferences, prayerLog, togglePrayerLogged } = usePreferences();

  const now = useMemo(() => new Date(), []);
  const todayKey = toDateKey(now);
  const todayLog = prayerLog[todayKey] ?? {};
  const prayedCount = OBLIGATORY.filter((p) => todayLog[p]).length;

  const [fastingLog, setFastingLog] = useState<Record<string, boolean>>(() => readFastingLog());
  const isFastingToday = Boolean(fastingLog[todayKey]);

  useEffect(() => {
    try {
      localStorage.setItem(FASTING_STORAGE_KEY, JSON.stringify(fastingLog));
    } catch {
      // ignore storage quota errors
    }
  }, [fastingLog]);

  const toggleFastingToday = () => {
    setFastingLog((prev) => ({ ...prev, [todayKey]: !prev[todayKey] }));
  };

  const schedule = useMemo(
    () => calculatePrayerSchedule(preferences.location, preferences.prayerSettings, now),
    [preferences.location, preferences.prayerSettings, now]
  );

  const fajrTime = schedule.items.find((i) => i.name === 'fajr')?.time ?? null;
  const maghribTime = schedule.items.find((i) => i.name === 'maghrib')?.time ?? null;

  const dayOfWeek = now.getDay(); // 1 = Mon, 4 = Thu
  const isSunnahFastDay = dayOfWeek === 1 || dayOfWeek === 4;

  const gregorianDate = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(now),
    [locale, now]
  );

  const hijriDate = useMemo(() => getHijriDateLabel(now, locale), [locale, now]);

  const last7Days = useMemo(() => {
    const arr: { key: string; label: string; log: Partial<Record<Exclude<PrayerName, 'sunrise'>, boolean>> }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = toDateKey(d);
      arr.push({
        key,
        label: new Intl.DateTimeFormat(locale, { day: 'numeric', weekday: 'short' }).format(d),
        log: prayerLog[key] ?? {},
      });
    }
    return arr;
  }, [now, locale, prayerLog]);

  const isBn = language === 'bn';

  const fastingHeadline = isFastingToday
    ? isBn
      ? 'রোজা চলছে'
      : 'Fasting today'
    : isSunnahFastDay
      ? isBn
        ? 'আজ সুন্নাহ রোজার দিন'
        : 'Sunnah fast day'
      : isBn
        ? 'ঐচ্ছিক রোজা'
        : 'Optional fast';

  const fastingButtonLabel = isFastingToday
    ? isBn
      ? 'রোজা চলছে'
      : 'Fasting today'
    : isBn
      ? 'রোজা শুরু করুন'
      : 'Log fast today';

  return (
    <div className="stack-lg">
      {/* Seamless Atmospheric Cover Header */}
      <header className="home-cover-wrap">
        <img
          src="/images/mosque-banner.jpg"
          alt=""
          className="home-cover-bg"
          aria-hidden="true"
        />
        <div className="home-cover-fade" aria-hidden="true" />
        <div className="home-cover-inner stack-sm">
          <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
            <Link
              to="/explore"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontSize: '0.88rem',
                color: '#d8ede0',
              }}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              <span>{isBn ? 'পেছনে' : t.nav.explore}</span>
            </Link>

            <button
              type="button"
              onClick={toggleFastingToday}
              className={`fasting-toggle-pill ${isFastingToday ? 'active' : ''}`}
              aria-pressed={isFastingToday}
            >
              {isFastingToday ? (
                <Check size={14} color="#8ce0ad" aria-hidden="true" />
              ) : (
                <Moon size={14} color="#e6c675" aria-hidden="true" />
              )}
              <span>{fastingButtonLabel}</span>
              <ChevronDown size={14} style={{ opacity: 0.75 }} aria-hidden="true" />
            </button>
          </div>

          <div className="page-header" style={{ marginTop: '0.25rem' }}>
            <h1
              className="page-title"
              style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#f3fbf5' }}
            >
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '2.15rem',
                  height: '2.15rem',
                  borderRadius: '0.6rem',
                  background: 'rgba(56, 176, 108, 0.2)',
                  border: '1px solid rgba(99, 207, 145, 0.35)',
                  flexShrink: 0,
                }}
              >
                <CalendarCheck size={20} color="#63cf91" aria-hidden="true" />
              </span>
              <BlurText text={isBn ? 'সালাত ট্র্যাকার ও রোজা' : 'Salat Tracker & Fasting'} />
            </h1>
            <p className="page-subtitle" style={{ color: 'rgba(220, 240, 227, 0.82)' }}>
              {isBn
                ? 'কোনো চাপ বা স্ট্রিক ছাড়াই নিজের নামাজ ও রোজার হিসাব রাখুন।'
                : 'Calm, private reflection log for your daily prayers and fasting — no streaks or pressure.'}
            </p>
          </div>
        </div>
      </header>

      {/* Top 2-Column Row: Sehri & Iftar + Fasting Status Banner */}
      <div className="grid-2">
        {/* Sehri & Iftar Times Card */}
        <section className="card stack-md" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '1.9rem',
                height: '1.9rem',
                borderRadius: '9999px',
                background: 'rgba(230, 198, 117, 0.14)',
                border: '1px solid rgba(230, 198, 117, 0.28)',
              }}
            >
              <Moon size={15} color="#E6C675" aria-hidden="true" />
            </span>
            <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>
              {isBn ? 'সাহরি ও ইফতারের সময়' : 'Sehri & Iftar Times'}
            </h2>
          </div>

          <div className="sehri-split">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0 }}>
              <span
                className="prayer-icon-circle"
                style={{ background: 'rgba(230, 184, 92, 0.14)', flexShrink: 0 }}
              >
                <Sunrise size={18} color="#E6B85C" aria-hidden="true" />
              </span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  {isBn ? 'সাহরি শেষ সময় (ফজর)' : 'Sehri ends (Fajr)'}
                </div>
                <strong
                  style={{
                    display: 'block',
                    fontSize: '1.35rem',
                    fontVariantNumeric: 'tabular-nums',
                    lineHeight: 1.25,
                    marginTop: '0.1rem',
                  }}
                >
                  {fajrTime ? formatTime(fajrTime) : '—'}
                </strong>
                {fajrTime && fajrTime.getTime() > now.getTime() && (
                  <span style={{ fontSize: '0.74rem', color: '#E6C675' }}>
                    {formatRemainingTime(fajrTime, now)} {t.home.remaining}
                  </span>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0 }}>
              <span
                className="prayer-icon-circle"
                style={{ background: 'rgba(224, 109, 74, 0.14)', flexShrink: 0 }}
              >
                <Sunset size={18} color="#E0945C" aria-hidden="true" />
              </span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  {isBn ? 'ইফতারের সময় (মাগরিব)' : 'Iftar (Maghrib)'}
                </div>
                <strong
                  style={{
                    display: 'block',
                    fontSize: '1.35rem',
                    fontVariantNumeric: 'tabular-nums',
                    lineHeight: 1.25,
                    marginTop: '0.1rem',
                  }}
                >
                  {maghribTime ? formatTime(maghribTime) : '—'}
                </strong>
                {maghribTime && maghribTime.getTime() > now.getTime() && (
                  <span style={{ fontSize: '0.74rem', color: '#63cf91' }}>
                    {formatRemainingTime(maghribTime, now)} {t.home.remaining}
                  </span>
                )}
              </div>
            </div>
          </div>

          <p
            style={{
              margin: 0,
              fontSize: '0.76rem',
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            <Info size={14} color="#63cf91" style={{ flexShrink: 0 }} aria-hidden="true" />
            <span>
              {isBn
                ? 'সাহরি ও ইফতারের সময় আপনার নির্বাচিত লোকেশন ও হিসাবের পদ্ধতি অনুযায়ী পরিবর্তিত হতে পারে।'
                : 'Derived from your chosen Fajr & Maghrib calculation method. Local sighting may differ.'}
            </span>
          </p>
        </section>

        {/* Fasting Status Card with Generated Lantern Artwork */}
        <section className="fasting-status-card">
          <img
            src="/images/fasting-lantern.jpg"
            alt=""
            className="fasting-status-card__img"
            aria-hidden="true"
          />
          <div className="fasting-status-card__scrim" aria-hidden="true" />
          <div className="fasting-status-card__content">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '1.9rem',
                  height: '1.9rem',
                  borderRadius: '9999px',
                  background: 'rgba(230, 198, 117, 0.16)',
                  border: '1px solid rgba(230, 198, 117, 0.3)',
                }}
              >
                <Moon size={15} color="#E6C675" aria-hidden="true" />
              </span>
              <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#f3fbf5' }}>
                {isBn ? 'আজকের রোজার অবস্থা' : "Today's Fasting Status"}
              </span>
            </div>

            <div>
              <div style={{ fontSize: '1.55rem', fontWeight: 800, color: '#ffffff', lineHeight: 1.2 }}>
                {fastingHeadline}
              </div>
              <div style={{ fontSize: '0.84rem', color: 'rgba(220, 240, 227, 0.85)', marginTop: '0.25rem' }}>
                {gregorianDate}
                {hijriDate ? ` • ${hijriDate}` : ''}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '0.6rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={toggleFastingToday}
                className={`fasting-toggle-pill ${isFastingToday ? 'active' : ''}`}
                aria-pressed={isFastingToday}
              >
                {isFastingToday ? (
                  <Check size={14} color="#8ce0ad" aria-hidden="true" />
                ) : (
                  <Circle size={13} color="rgba(220,240,227,0.8)" aria-hidden="true" />
                )}
                <span>{fastingButtonLabel}</span>
              </button>
              {isSunnahFastDay && (
                <span className="badge badge-gold">
                  {isBn ? 'সোম/বৃহস্পতি সুন্নাহ' : 'Mon/Thu Sunnah'}
                </span>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Today's Prayer Reflection Card */}
      <section className="card stack-md">
        <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <CalendarCheck size={19} color="#E6C675" aria-hidden="true" />
            <h2 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 700 }}>
              {isBn ? 'আজকের নামাজের হিসাব' : 'Today’s Prayer Reflection'}
            </h2>
          </div>
          <span
            className="badge"
            style={{
              background: 'rgba(39, 128, 88, 0.3)',
              border: '1px solid rgba(99, 207, 145, 0.45)',
              color: '#a8e8c0',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {prayedCount} / 5 logged
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {OBLIGATORY.map((prayer, index) => {
            const done = Boolean(todayLog[prayer]);
            const time = schedule.items.find((i) => i.name === prayer)?.time;
            return (
              <button
                key={prayer}
                type="button"
                onClick={() => togglePrayerLogged(todayKey, prayer)}
                className="row-between"
                aria-pressed={done}
                style={{
                  width: '100%',
                  padding: '0.82rem 0.75rem',
                  border: 'none',
                  borderTop: index === 0 ? '1px solid var(--border-subtle)' : 'none',
                  borderBottom: '1px solid var(--border-subtle)',
                  borderRadius: '0.5rem',
                  backgroundColor: done ? 'rgba(34, 96, 68, 0.24)' : 'transparent',
                  color: 'var(--text-primary)',
                  textAlign: 'start',
                  cursor: 'pointer',
                  transition: 'background-color 140ms ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                  {done ? (
                    <CheckCircle2 size={20} color="#63cf91" aria-hidden="true" />
                  ) : (
                    <Circle size={20} color="rgba(180, 212, 192, 0.5)" aria-hidden="true" />
                  )}
                  <span
                    className="prayer-icon-circle"
                    style={{
                      width: '2rem',
                      height: '2rem',
                      background: prayerIconTint(prayer),
                    }}
                  >
                    <PrayerIcon name={prayer} />
                  </span>
                  <span style={{ fontWeight: done ? 700 : 600, fontSize: '0.96rem' }}>
                    {t.prayers[prayer]}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span
                    style={{
                      fontVariantNumeric: 'tabular-nums',
                      fontWeight: 700,
                      fontSize: '0.95rem',
                      color: done ? '#8ce0ad' : 'var(--text-primary)',
                    }}
                  >
                    {time ? formatTime(time) : '—'}
                  </span>
                  <ChevronRight size={15} color="var(--text-secondary)" aria-hidden="true" />
                </div>
              </button>
            );
          })}
        </div>

        <p
          className="field-hint"
          style={{
            margin: 0,
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
          }}
        >
          <Lightbulb size={15} color="#E6C675" style={{ flexShrink: 0 }} aria-hidden="true" />
          <span>
            {isBn
              ? 'নিয়মিত নামাজের মাধ্যমে আপনার জীবনকে আরও শান্তিপূর্ণ করুন। এই তথ্য শুধুমাত্র আপনার ডিভাইসে সংরক্ষিত থাকে।'
              : 'Stored strictly privately on your device for personal reflection — never shared or gamified.'}
          </span>
        </p>
      </section>

      {/* Past 7 Days Reflection Overview */}
      <section className="card stack-sm" style={{ overflowX: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <BarChart3 size={18} color="#E6C675" aria-hidden="true" />
          <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>
            {isBn ? 'গত ৭ দিনের প্রতিফলন' : 'Past 7 Days Overview'}
          </h2>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-strong)', color: 'var(--text-secondary)' }}>
              <th style={{ padding: '0.6rem 0.5rem', textAlign: 'start', fontWeight: 600 }}>Day</th>
              {OBLIGATORY.map((p) => (
                <th key={p} style={{ padding: '0.6rem 0.4rem', textAlign: 'center', fontWeight: 600 }}>
                  {t.prayers[p]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {last7Days.map((day) => {
              const isToday = day.key === todayKey;
              return (
                <tr
                  key={day.key}
                  style={{
                    borderBottom: '1px solid var(--border-subtle)',
                    background: isToday ? 'rgba(34, 96, 68, 0.16)' : 'transparent',
                  }}
                >
                  <td
                    style={{
                      padding: '0.65rem 0.5rem',
                      whiteSpace: 'nowrap',
                      fontWeight: isToday ? 700 : 500,
                      color: isToday ? '#8ce0ad' : 'var(--text-primary)',
                    }}
                  >
                    {day.label}
                  </td>
                  {OBLIGATORY.map((p) => {
                    const done = Boolean(day.log[p]);
                    return (
                      <td key={p} style={{ padding: '0.55rem 0.4rem', textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={() => togglePrayerLogged(day.key, p)}
                          aria-label={`Toggle ${p} on ${day.label}`}
                          aria-pressed={done}
                          style={{
                            border: 'none',
                            background: 'transparent',
                            padding: '0.2rem',
                            display: 'inline-flex',
                            cursor: 'pointer',
                          }}
                        >
                          {done ? (
                            <CheckCircle2 size={18} color="#63cf91" aria-hidden="true" />
                          ) : (
                            <Circle size={18} color="rgba(168, 200, 180, 0.42)" aria-hidden="true" />
                          )}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}
