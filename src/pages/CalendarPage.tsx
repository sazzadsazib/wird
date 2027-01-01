import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Calendar, ChevronLeft, ChevronRight, Info } from 'lucide-react';
import { BlurText } from '../components/reactbits/BlurText';
import { formatHijriDate } from '../domain/prayerSchedule';
import { useI18n } from '../i18n/I18nProvider';

const KEY_HIJRI_DATES = [
  { hijri: '1 Muharram', nameEn: 'Islamic New Year', nameBn: 'হিজরি নববর্ষ' },
  { hijri: '10 Muharram', nameEn: 'Day of Ashura', nameBn: 'আশুরা' },
  { hijri: '1 Ramadan', nameEn: 'Start of Ramadan', nameBn: 'রমজান শুরু' },
  { hijri: '27 Ramadan', nameEn: 'Odd-night vigil (last 10 nights)', nameBn: 'লাইলাতুল কদর (শেষ দশক)' },
  { hijri: '1 Shawwal', nameEn: 'Eid al-Fitr', nameBn: 'ঈদুল ফিতর' },
  { hijri: '9 Dhul Hijjah', nameEn: 'Day of Arafah', nameBn: 'আরাফার দিন' },
  { hijri: '10 Dhul Hijjah', nameEn: 'Eid al-Adha', nameBn: 'ঈদুল আজহা' },
];

export function CalendarPage() {
  const { locale, language, t } = useI18n();
  const [monthOffset, setMonthOffset] = useState(0);

  const today = useMemo(() => new Date(), []);
  const viewDate = useMemo(() => {
    const d = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
    return d;
  }, [today, monthOffset]);

  const monthTitle = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(viewDate);
  const hijriMonthTitle = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(locale, {
        calendar: 'islamic-umalqura',
        month: 'long',
        year: 'numeric',
      }).format(new Date(viewDate.getFullYear(), viewDate.getMonth(), 15));
    } catch {
      return null;
    }
  }, [viewDate, locale]);

  const days = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    const cells: (null | { date: Date; day: number; hijriDay: string; isToday: boolean })[] = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);

    for (let d = 1; d <= totalDays; d++) {
      const date = new Date(year, month, d);
      let hijriDay = '';
      try {
        hijriDay = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric' }).format(date);
      } catch {
        hijriDay = '';
      }
      const isToday =
        date.getDate() === today.getDate() &&
        date.getMonth() === today.getMonth() &&
        date.getFullYear() === today.getFullYear();
      cells.push({ date, day: d, hijriDay, isToday });
    }
    return cells;
  }, [viewDate, today]);

  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const todayHijri = useMemo(() => formatHijriDate(today, locale), [today, locale]);

  return (
    <>
      <div className="stack-sm">
        <Link to="/explore" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem' }}>
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{t.nav.explore}</span>
        </Link>
        <div className="page-header">
          <h1 className="page-title">
            <BlurText text={language === 'bn' ? 'ইসলামী ক্যালেন্ডার' : 'Islamic Calendar'} />
          </h1>
          {todayHijri && <p className="page-subtitle">Today: {todayHijri}</p>}
        </div>
      </div>

      <section className="card stack-md">
        <div className="row-between">
          <button
            type="button"
            className="btn btn-secondary"
            style={{ minHeight: '2.25rem', padding: '0 0.65rem' }}
            onClick={() => setMonthOffset((o) => o - 1)}
            aria-label="Previous month"
          >
            <ChevronLeft size={17} aria-hidden="true" />
          </button>

          <div style={{ textAlign: 'center' }}>
            <strong style={{ display: 'block', fontSize: '1.1rem' }}>{monthTitle}</strong>
            {hijriMonthTitle && (
              <span style={{ fontSize: '0.82rem', color: 'var(--accent-gold)' }}>{hijriMonthTitle}</span>
            )}
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            style={{ minHeight: '2.25rem', padding: '0 0.65rem' }}
            onClick={() => setMonthOffset((o) => o + 1)}
            aria-label="Next month"
          >
            <ChevronRight size={17} aria-hidden="true" />
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: '0.35rem',
            textAlign: 'center',
          }}
        >
          {weekdays.map((wd) => (
            <div key={wd} style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', padding: '0.25rem 0' }}>
              {wd}
            </div>
          ))}

          {days.map((cell, idx) =>
            cell ? (
              <div
                key={cell.day}
                style={{
                  padding: '0.45rem 0.25rem',
                  borderRadius: '0.65rem',
                  border: cell.isToday ? '1px solid var(--accent-gold)' : '1px solid var(--border-subtle)',
                  backgroundColor: cell.isToday ? 'rgba(185, 154, 91, 0.16)' : 'rgba(255,255,255,0.02)',
                }}
              >
                <strong style={{ display: 'block', fontSize: '0.92rem', lineHeight: 1.2 }}>
                  {cell.day}
                </strong>
                <span style={{ fontSize: '0.68rem', color: 'var(--text-secondary)' }}>
                  {cell.hijriDay}
                </span>
              </div>
            ) : (
              <div key={`empty-${idx}`} />
            )
          )}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.6rem 0.85rem',
            borderRadius: '0.75rem',
            backgroundColor: 'var(--bg-muted)',
            fontSize: '0.78rem',
            color: 'var(--text-secondary)',
          }}
        >
          <Info size={14} color="#e6c675" style={{ flexShrink: 0 }} aria-hidden="true" />
          <span>{t.home.hijriNotice}</span>
        </div>
      </section>

      <section className="card stack-sm">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Calendar size={18} color="#e6c675" aria-hidden="true" />
          <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>
            {language === 'bn' ? 'গুরুত্বপূর্ণ ইসলামী দিনসমূহ' : 'Notable Islamic Dates'}
          </h2>
        </div>

        <div className="stack-sm">
          {KEY_HIJRI_DATES.map((item) => (
            <div key={item.hijri} className="row-between" style={{ padding: '0.6rem 0.8rem', borderRadius: '0.65rem', backgroundColor: 'var(--bg-muted)' }}>
              <span style={{ fontWeight: 600 }}>{language === 'bn' ? item.nameBn : item.nameEn}</span>
              <span className="badge badge-gold">{item.hijri}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
