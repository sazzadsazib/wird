import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Circle, Moon, Sunrise, Sunset, CalendarCheck } from 'lucide-react';
import { BlurText } from '../components/reactbits/BlurText';
import { calculatePrayerSchedule, formatRemainingTime } from '../domain/prayerSchedule';
import type { PrayerName } from '../domain/types';
import { useI18n } from '../i18n/I18nProvider';
import { usePreferences } from '../storage/PreferencesProvider';

const OBLIGATORY: Exclude<PrayerName, 'sunrise'>[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

export function TrackerPage() {
  const { t, locale, formatTime, language } = useI18n();
  const { preferences, prayerLog, togglePrayerLogged } = usePreferences();

  const now = useMemo(() => new Date(), []);
  const todayKey = toDateKey(now);
  const todayLog = prayerLog[todayKey] ?? {};
  const prayedCount = OBLIGATORY.filter((p) => todayLog[p]).length;

  const schedule = useMemo(
    () => calculatePrayerSchedule(preferences.location, preferences.prayerSettings, now),
    [preferences.location, preferences.prayerSettings, now]
  );

  const fajrTime = schedule.items.find((i) => i.name === 'fajr')?.time ?? null;
  const maghribTime = schedule.items.find((i) => i.name === 'maghrib')?.time ?? null;

  const dayOfWeek = now.getDay(); // 1 = Mon, 4 = Thu
  const isSunnahFastDay = dayOfWeek === 1 || dayOfWeek === 4;

  const last7Days = useMemo(() => {
    const arr: { key: string; label: string; log: Partial<Record<Exclude<PrayerName, 'sunrise'>, boolean>> }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = toDateKey(d);
      arr.push({
        key,
        label: new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric' }).format(d),
        log: prayerLog[key] ?? {},
      });
    }
    return arr;
  }, [now, locale, prayerLog]);

  return (
    <>
      <div className="stack-sm">
        <Link to="/explore" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem' }}>
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{t.nav.explore}</span>
        </Link>
        <div className="page-header">
          <h1 className="page-title">
            <BlurText text={language === 'bn' ? 'সালাত ট্র্যাকার ও রোজা' : 'Salat Tracker & Fasting'} />
          </h1>
          <p className="page-subtitle">
            {language === 'bn'
              ? 'কোনো চাপ বা স্ট্রিক ছাড়াই নিজের নামাজ ও রোজার হিসাব রাখুন।'
              : 'Calm, private reflection log for your daily prayers and fasting — no streaks or pressure.'}
          </p>
        </div>
      </div>

      {/* Ramadan & Fasting Companion */}
      <section className="card-hero stack-md">
        <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Moon size={19} color="#E6C675" aria-hidden="true" />
            <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>
              {language === 'bn' ? 'সাহরি ও ইফতারের সময়' : 'Sehri & Iftar Times'}
            </h2>
          </div>
          {isSunnahFastDay && (
            <span className="badge badge-gold">
              {language === 'bn' ? 'আজ সুন্নাহ রোজার দিন' : 'Sunnah fast day (Mon/Thu)'}
            </span>
          )}
        </div>

        <div className="grid-2">
          <div
            style={{
              padding: '1rem 1.15rem',
              borderRadius: '1rem',
              backgroundColor: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(230,198,117,0.22)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: 'var(--text-hero-muted)', fontSize: '0.82rem' }}>
              <Sunrise size={15} color="#E6B85C" aria-hidden="true" />
              <span>{language === 'bn' ? 'সাহরির শেষ সময় (ফজর)' : 'Sehri ends (Fajr)'}</span>
            </div>
            <strong style={{ display: 'block', fontSize: '1.45rem', marginTop: '0.3rem', fontVariantNumeric: 'tabular-nums' }}>
              {fajrTime ? formatTime(fajrTime) : '—'}
            </strong>
            {fajrTime && fajrTime.getTime() > now.getTime() && (
              <span style={{ fontSize: '0.8rem', color: '#E6C675' }}>
                {formatRemainingTime(fajrTime, now)} {t.home.remaining}
              </span>
            )}
          </div>

          <div
            style={{
              padding: '1rem 1.15rem',
              borderRadius: '1rem',
              backgroundColor: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(230,198,117,0.22)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: 'var(--text-hero-muted)', fontSize: '0.82rem' }}>
              <Sunset size={15} color="#E06D4A" aria-hidden="true" />
              <span>{language === 'bn' ? 'ইফতারের সময় (মাগরিব)' : 'Iftar (Maghrib)'}</span>
            </div>
            <strong style={{ display: 'block', fontSize: '1.45rem', marginTop: '0.3rem', fontVariantNumeric: 'tabular-nums' }}>
              {maghribTime ? formatTime(maghribTime) : '—'}
            </strong>
            {maghribTime && maghribTime.getTime() > now.getTime() && (
              <span style={{ fontSize: '0.8rem', color: '#63cf91' }}>
                {formatRemainingTime(maghribTime, now)} {t.home.remaining}
              </span>
            )}
          </div>
        </div>

        <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-hero-muted)' }}>
          {language === 'bn'
            ? 'সাহরি ও ইফতারের সময় আপনার নির্বাচিত লোকেশন ও হিসাবের পদ্ধতি অনুযায়ী ফজর ও মাগরিব থেকে হিসাবকৃত। সুন্নাহ রোজা: সোম, বৃহস্পতি ও আইয়ামে বীজ (হিজরি ১৩, ১৪, ১৫)।'
            : 'Sehri and Iftar are derived from your selected Fajr and Maghrib method. Sunnah fasts include Mondays, Thursdays, and Ayyam al-Beed (13th–15th of the Hijri month).'}
        </p>
      </section>

      {/* Today's Salat Checklist */}
      <section className="card stack-md">
        <div className="row-between" style={{ flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CalendarCheck size={19} color="#E6B85C" aria-hidden="true" />
            <h2 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 700 }}>
              {language === 'bn' ? 'আজকের নামাজের হিসাব' : 'Today’s Prayer Reflection'}
            </h2>
          </div>
          <span className="badge">{prayedCount} / 5 logged</span>
        </div>

        <div className="stack-sm">
          {OBLIGATORY.map((prayer) => {
            const done = Boolean(todayLog[prayer]);
            const time = schedule.items.find((i) => i.name === prayer)?.time;
            return (
              <button
                key={prayer}
                type="button"
                onClick={() => togglePrayerLogged(todayKey, prayer)}
                className="row-between"
                style={{
                  width: '100%',
                  padding: '0.85rem 1rem',
                  borderRadius: '0.85rem',
                  border: done
                    ? '1px solid rgba(99, 207, 145, 0.5)'
                    : '1px solid var(--border-subtle)',
                  backgroundColor: done ? 'rgba(34, 96, 68, 0.35)' : 'var(--bg-muted)',
                  color: 'var(--text-primary)',
                  textAlign: 'start',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                  {done ? (
                    <CheckCircle2 size={20} color="#63cf91" aria-hidden="true" />
                  ) : (
                    <Circle size={20} color="var(--text-secondary)" aria-hidden="true" />
                  )}
                  <span style={{ fontWeight: done ? 700 : 500, fontSize: '0.98rem' }}>
                    {t.prayers[prayer]}
                  </span>
                </div>
                <span className="time-pill">{time ? formatTime(time) : '—'}</span>
              </button>
            );
          })}
        </div>
        <p className="field-hint" style={{ margin: 0 }}>
          {language === 'bn'
            ? 'এই তথ্য শুধুমাত্র আপনার ডিভাইসে সংরক্ষিত থাকে — ব্যক্তিগত আত্মসমালোচনা ও উন্নতির জন্য।'
            : 'Stored strictly privately on your device for personal reflection — never shared or gamified.'}
        </p>
      </section>

      {/* 7-Day Reflection Grid */}
      <section className="card stack-sm" style={{ overflowX: 'auto' }}>
        <h2 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 700 }}>
          {language === 'bn' ? 'গত ৭ দিনের প্রতিফলন' : 'Past 7 Days Overview'}
        </h2>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-strong)' }}>
              <th style={{ padding: '0.55rem 0.4rem', textAlign: 'start' }}>Day</th>
              {OBLIGATORY.map((p) => (
                <th key={p} style={{ padding: '0.55rem 0.4rem', textAlign: 'center' }}>
                  {t.prayers[p]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {last7Days.map((day) => (
              <tr key={day.key} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                <td style={{ padding: '0.6rem 0.4rem', whiteSpace: 'nowrap', fontWeight: day.key === todayKey ? 700 : 500 }}>
                  {day.label}
                </td>
                {OBLIGATORY.map((p) => {
                  const done = Boolean(day.log[p]);
                  return (
                    <td key={p} style={{ padding: '0.6rem 0.4rem', textAlign: 'center' }}>
                      <button
                        type="button"
                        onClick={() => togglePrayerLogged(day.key, p)}
                        aria-label={`Toggle ${p} on ${day.label}`}
                        style={{
                          border: 'none',
                          background: 'transparent',
                          padding: '0.2rem',
                          display: 'inline-flex',
                        }}
                      >
                        {done ? (
                          <CheckCircle2 size={18} color="#63cf91" aria-hidden="true" />
                        ) : (
                          <Circle size={18} color="rgba(158,181,166,0.4)" aria-hidden="true" />
                        )}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
