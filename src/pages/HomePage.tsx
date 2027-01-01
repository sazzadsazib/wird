import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Calendar,
  CircleDot,
  Clock,
  Compass,
  HeartHandshake,
  Info,
  MapPin,
  Moon,
  Play,
  Settings,
  Sun,
  Sunrise,
  Sunset,
  Zap,
  ChevronRight,
} from 'lucide-react';
import { HadithFolderWidget } from '../components/HadithFolderWidget';
import { HadithOfDayCard } from '../components/HadithOfDayCard';
import { QuranVerseCircleWidget } from '../components/QuranVerseCircleWidget';
import { AnimatedContent } from '../components/reactbits/AnimatedContent';
import { AnimatedList } from '../components/reactbits/AnimatedList';
import { Aurora } from '../components/reactbits/Aurora';
import { BlurText } from '../components/reactbits/BlurText';
import { Magnet } from '../components/reactbits/Magnet';
import { ReflectiveCard } from '../components/reactbits/ReflectiveCard';
import { SpotlightCard } from '../components/reactbits/SpotlightCard';
import { getPrayerMethodMeta } from '../domain/prayerMethods';
import {
  calculatePrayerSchedule,
  calculateProhibitedPrayerTimes,
  formatHijriDate,
  formatRemainingTime,
} from '../domain/prayerSchedule';
import type { PrayerName } from '../domain/types';
import { useI18n } from '../i18n/I18nProvider';
import { usePreferences } from '../storage/PreferencesProvider';

function PrayerIcon({ name }: { name: PrayerName }) {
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

export function HomePage() {
  const { t, locale, formatTime, formatDate, language } = useI18n();
  const { preferences, readingProgress } = usePreferences();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const schedule = useMemo(
    () => calculatePrayerSchedule(preferences.location, preferences.prayerSettings, now),
    [preferences.location, preferences.prayerSettings, now]
  );

  const prohibitedTimes = useMemo(
    () => calculateProhibitedPrayerTimes(schedule, now),
    [schedule, now]
  );
  const inProhibitedWindow = prohibitedTimes.some((w) => w.isActive);

  const methodMeta = getPrayerMethodMeta(preferences.prayerSettings.method);
  const hijriDate = useMemo(() => formatHijriDate(now, locale), [now, locale]);

  const prayerProgress = useMemo(() => {
    if (!schedule.nextPrayer) return 0;
    const nextMs = schedule.nextPrayer.time.getTime();
    const obligatory = schedule.items.filter((i) => i.isObligatory);
    const nextIdx = obligatory.findIndex((i) => i.isNext);
    const prevMs =
      nextIdx > 0 ? obligatory[nextIdx - 1].time.getTime() : nextMs - 8 * 60 * 60 * 1000;
    const span = Math.max(1, nextMs - prevMs);
    return Math.min(100, Math.max(5, ((now.getTime() - prevMs) / span) * 100));
  }, [schedule, now]);

  const quickActions = [
    {
      to: '/quran',
      label: t.nav.quran,
      icon: BookOpen,
      tileClass: 'qa-tile--quran',
      badgeBg: 'linear-gradient(135deg, #2ca36e, #1b7d52)',
      spotlight: 'rgba(62, 196, 134, 0.18)',
    },
    {
      to: '/duas',
      label: t.explore.duaTitle,
      icon: HeartHandshake,
      tileClass: 'qa-tile--dua',
      badgeBg: 'linear-gradient(135deg, #7478cf, #4c50a3)',
      spotlight: 'rgba(130, 136, 224, 0.18)',
    },
    {
      to: '/tasbih',
      label: t.nav.tasbih,
      icon: CircleDot,
      tileClass: 'qa-tile--tasbih',
      badgeBg: 'linear-gradient(135deg, #2fa3a8, #1a6f73)',
      spotlight: 'rgba(56, 184, 190, 0.18)',
    },
    {
      to: '/qibla',
      label: t.explore.qiblaTitle,
      icon: Compass,
      tileClass: 'qa-tile--qibla',
      badgeBg: 'linear-gradient(135deg, #c99e46, #9b742a)',
      spotlight: 'rgba(218, 178, 92, 0.2)',
    },
  ];

  const startLabel =
    language === 'bn'
      ? 'পড়া শুরু করুন'
      : language === 'ar'
        ? 'ابدأ القراءة'
        : 'Start Reading';

  const prohibitedTitle =
    language === 'bn'
      ? 'নামাজের নিষিদ্ধ সময়'
      : language === 'ar'
        ? 'أوقات النهي عن الصلاة'
        : 'Prohibited Prayer Times (Nisiddho)';

  const prohibitedLabel = (id: 'sunrise' | 'zawal' | 'sunset') => {
    if (language === 'bn') {
      return id === 'sunrise'
        ? 'সূর্যোদয়ের সময়'
        : id === 'zawal'
          ? 'দ্বিপ্রহর / জাওয়াল (ঠিক দুপুর)'
          : 'সূর্যাস্তের সময়';
    }
    if (language === 'ar') {
      return id === 'sunrise'
        ? 'عند طلوع الشمس'
        : id === 'zawal'
          ? 'وقت الزوال (منتصف النهار)'
          : 'عند غروب الشمس';
    }
    return id === 'sunrise'
      ? 'Sunrise'
      : id === 'zawal'
        ? 'Solar Noon (Zawal)'
        : 'Sunset';
  };

  const prohibitedNote =
    language === 'bn'
      ? 'সহীহ মুসলিম (৮৩১) অনুযায়ী এই তিনটি সময়ে নামাজ পড়া নিষিদ্ধ। সাধারণত সূর্যোদয়ের পর ১৫ মিনিট, যোহরের পূর্বে ১০ মিনিট এবং সূর্যাস্তের পূর্বে ১৫ মিনিট ধরা হয় (আলেমদের মতে কয়েক মিনিট পার্থক্য হতে পারে)।'
      : language === 'ar'
        ? 'تُنهى الصلاة في هذه الأوقات الثلاثة (صحيح مسلم 831). وتُقدَّر المدة عادةً بـ 10 إلى 15 دقيقة مع اختلاف يسير بين العلماء.'
        : 'Based on Sahih Muslim 831, prayer is prohibited during these 3 windows. Standard estimates use ~15m after Sunrise, ~10m before Dhuhr, and ~15m before Maghrib (slight variation exists between scholars).';

  return (
    <>
      {/* Seamless Edge-to-Edge Atmospheric Cover wrapping Greeting + Hero Card */}
      <div className="home-cover-wrap">
        <img
          src="/images/mosque-banner.jpg"
          alt=""
          aria-hidden="true"
          className="home-cover-bg"
        />
        <div className="home-cover-fade" aria-hidden="true" />

        <div className="home-cover-inner">
          <header
            className="row-between"
            style={{ alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}
          >
            <div className="stack-sm" style={{ gap: '0.28rem' }}>
              <h1
                style={{
                  margin: 0,
                  fontSize: 'clamp(1.55rem, 3.2vw, 2.05rem)',
                  fontWeight: 700,
                  letterSpacing: '-0.02em',
                  color: '#f7f5ef',
                }}
              >
                <BlurText text={t.home.greeting} />
              </h1>
              <p
                style={{
                  margin: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontSize: '0.9rem',
                  color: '#d8e6d7',
                }}
              >
                <MapPin size={14} color="#d5b874" aria-hidden="true" />
                <span>{preferences.location.label}</span>
              </p>
              <p
                style={{
                  margin: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontSize: '0.84rem',
                  color: 'rgba(220, 232, 218, 0.85)',
                }}
              >
                <Calendar size={14} aria-hidden="true" />
                <span>
                  {formatDate(now)}
                  {hijriDate ? ` · ${hijriDate}` : ''}
                </span>
              </p>
            </div>

            <Link
              to="/settings"
              aria-label={t.nav.settings}
              style={{
                width: '2.5rem',
                height: '2.5rem',
                borderRadius: '9999px',
                border: '1px solid rgba(255,255,255,0.22)',
                backgroundColor: 'rgba(10, 30, 22, 0.58)',
                backdropFilter: 'blur(8px)',
                color: '#f7f5ef',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Settings size={17} aria-hidden="true" />
            </Link>
          </header>

          {/* Hero Next Prayer Card (floating over cover fade) */}
          <ReflectiveCard
            width="100%"
            height="auto"
            radius={22}
            theme="dark"
            tint="#b8d9c4"
            metalness={0.85}
            roughness={0.34}
            blurStrength={6}
            shine={0.9}
            glare={0.42}
            tiltStrength={3.5}
            enableTilt={true}
            intro={true}
          >
            <Aurora className="card-hero card-hero--reflective" style={{ padding: 0 }}>
              <section aria-label={t.home.nextPrayer} style={{ padding: '0.2rem 0.25rem' }}>
            <div className="home-hero-grid">
              <img
                src="/images/quran-arch.jpg"
                alt="Open Quran on wooden rehal stand inside an emerald arch"
                className="home-hero-art"
              />

              <div className="stack-sm" style={{ gap: '0.6rem', minWidth: 0 }}>
                <div
                  className="row-between"
                  style={{ alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}
                >
                  <div className="stack-sm" style={{ gap: '0.26rem' }}>
                    <span
                      style={{
                        fontSize: '0.8rem',
                        color: 'var(--text-hero-muted)',
                        fontWeight: 600,
                      }}
                    >
                      {t.home.nextPrayer}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', flexWrap: 'wrap' }}>
                      <strong
                        style={{
                          fontSize: 'clamp(1.55rem, 2.9vw, 2.05rem)',
                          fontWeight: 700,
                          lineHeight: 1.08,
                        }}
                      >
                        {schedule.nextPrayer ? t.prayers[schedule.nextPrayer.name] : '—'}
                      </strong>
                      {schedule.nextPrayer && (
                        <span className="hero-time-pill">
                          <Clock size={14} aria-hidden="true" />
                          <span>{formatTime(schedule.nextPrayer.time)}</span>
                        </span>
                      )}
                    </div>
                    {schedule.nextPrayer && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          fontSize: '0.86rem',
                          color: 'var(--text-hero-muted)',
                        }}
                      >
                        <BookOpen size={14} aria-hidden="true" />
                        <span>
                          {formatRemainingTime(schedule.nextPrayer.time, now)} {t.home.remaining}
                        </span>
                      </span>
                    )}
                  </div>

                  <Magnet strength={0.14}>
                    <Link
                      to={readingProgress ? `/quran/${readingProgress.surahNumber}` : '/quran'}
                      className="quran-cta-pill"
                    >
                      <span
                        style={{
                          width: '1.5rem',
                          height: '1.5rem',
                          borderRadius: '9999px',
                          backgroundColor: 'rgba(110, 198, 146, 0.25)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Play size={11} fill="currentColor" aria-hidden="true" />
                      </span>
                      <span>{startLabel}</span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  </Magnet>
                </div>

                {/* Bright Emerald Progress Bar */}
                <div
                  aria-hidden="true"
                  style={{
                    height: '6px',
                    borderRadius: '9999px',
                    backgroundColor: 'rgba(255,255,255,0.12)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${prayerProgress}%`,
                      height: '100%',
                      borderRadius: '9999px',
                      background: 'linear-gradient(90deg, #32d583 0%, #24b36d 100%)',
                      transition: 'width 600ms ease',
                    }}
                  />
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    fontSize: '0.78rem',
                    color: 'var(--text-hero-muted)',
                  }}
                >
                  <MapPin size={13} color="#4dd48d" aria-hidden="true" />
                  <span>
                    {methodMeta.name} ·{' '}
                    {preferences.prayerSettings.asrMethod === 'hanafi' ? 'Hanafi' : 'Standard'} ·{' '}
                    {schedule.timezone}
                  </span>
                </div>
              </div>
            </div>
          </section>
            </Aurora>
          </ReflectiveCard>
        </div>
      </div>

      {/* Dual Reflective Cards Row: Hadith of the Day + Prohibited Prayer Times (wraps on mobile) */}
      <div className="home-dual-reflective">
        <HadithOfDayCard />

        <ReflectiveCard
          width="100%"
          height="100%"
          radius={22}
          theme="dark"
          tint="#b8d9c4"
          metalness={0.85}
          roughness={0.34}
          blurStrength={6}
          shine={0.9}
          glare={0.42}
          tiltStrength={5}
          enableTilt={true}
          intro={true}
          style={{ minHeight: '240px' }}
        >
          <div className="stack-sm" style={{ gap: '0.75rem', height: '100%' }}>
            <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertTriangle size={17} color="#E07B56" aria-hidden="true" />
                <h2 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 700, color: 'var(--rc-ink)' }}>
                  {prohibitedTitle}
                </h2>
              </div>
              {inProhibitedWindow && (
                <span
                  className="badge"
                  style={{
                    backgroundColor: 'rgba(200, 74, 54, 0.22)',
                    color: '#f29f8f',
                    border: '1px solid rgba(232, 106, 86, 0.45)',
                  }}
                >
                  {language === 'bn' ? 'এখন নিষিদ্ধ সময়' : language === 'ar' ? 'وقت نهي الآن' : 'Active now'}
                </span>
              )}
            </div>

            <div className="stack-sm">
              {prohibitedTimes.map((win) => (
                <div
                  key={win.id}
                  className={`nisiddho-row${win.isActive ? ' nisiddho-row--active' : ''}`}
                >
                  <span
                    style={{
                      fontWeight: win.isActive ? 700 : 500,
                      fontSize: '0.9rem',
                      color: 'var(--rc-ink)',
                    }}
                  >
                    {prohibitedLabel(win.id)}
                  </span>
                  <span
                    style={{
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      fontVariantNumeric: 'tabular-nums',
                      color: win.isActive ? '#f29f8f' : 'var(--rc-ink)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {formatTime(win.start)} – {formatTime(win.end)}
                  </span>
                </div>
              ))}
            </div>

            <p style={{ margin: 'auto 0 0', fontSize: '0.75rem', lineHeight: 1.5, color: 'var(--rc-muted)' }}>
              {prohibitedNote}
            </p>
          </div>
        </ReflectiveCard>
      </div>

      {/* 2-Column Interactive Row: Circle Gallery (Quran Verses) + Hadith Folder */}
      <div className="grid-2" style={{ alignItems: 'stretch' }}>
        <QuranVerseCircleWidget />
        <HadithFolderWidget />
      </div>

      {/* Quick Actions — Horizontal Tinted Pill Cards matching reference */}
      <AnimatedContent delayMs={60}>
        <section className="stack-sm">
          <h2
            style={{
              margin: 0,
              fontSize: '0.98rem',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            <Zap size={16} color="#E6B85C" aria-hidden="true" />
            <span>{t.home.quickActions}</span>
          </h2>
          <div className="grid-4">
            {quickActions.map(({ to, label, icon: Icon, tileClass, badgeBg, spotlight }) => (
              <SpotlightCard
                key={label}
                className={`qa-tile ${tileClass}`}
                spotlightColor={spotlight}
              >
                <Link to={to} className="qa-horizontal-link">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.72rem', minWidth: 0 }}>
                    <div
                      style={{
                        width: '2.35rem',
                        height: '2.35rem',
                        borderRadius: '0.7rem',
                        background: badgeBg,
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.18)',
                      }}
                    >
                      <Icon size={18} aria-hidden="true" />
                    </div>
                    <span
                      style={{
                        fontSize: '0.92rem',
                        fontWeight: 700,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {label}
                    </span>
                  </div>
                  <ArrowRight size={15} style={{ opacity: 0.65, flexShrink: 0 }} aria-hidden="true" />
                </Link>
              </SpotlightCard>
            ))}
          </div>
        </section>
      </AnimatedContent>

      {/* Today's Prayer Schedule */}
      <ReflectiveCard
        width="100%"
        height="auto"
        radius={22}
        theme="dark"
        tint="#b8d9c4"
        metalness={0.85}
        roughness={0.34}
        blurStrength={6}
        shine={0.9}
        glare={0.42}
        tiltStrength={2.2}
        enableTilt={true}
        intro={false}
      >
        <section className="stack-md">
          <div className="row-between" style={{ flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
              <Clock size={19} color="#E6B85C" aria-hidden="true" />
              <h2 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 700, color: 'var(--rc-ink)' }}>
                {t.home.todaySchedule}
              </h2>
            </div>
            <Link
              to="/prayer-times"
              className="badge"
              style={{
                padding: '0.32rem 0.78rem',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
              }}
            >
              <span>{t.prayerPage.title}</span>
              <ChevronRight size={14} aria-hidden="true" />
            </Link>
          </div>

          <AnimatedList
            items={schedule.items}
            getKey={(item) => item.name}
            staggerMs={38}
            className="stack-sm"
            renderItem={(item) => (
              <div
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
                  <PrayerIcon name={item.name} />
                  <span style={{ fontWeight: item.isNext ? 700 : 500, fontSize: '0.96rem' }}>
                    {t.prayers[item.name]}
                  </span>
                  {item.isNext && <span className="badge badge-gold">{t.home.nextPrayer}</span>}
                </div>
                <span className="time-pill">{formatTime(item.time)}</span>
              </div>
            )}
          />

          {hijriDate && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.6rem 0.85rem',
                borderRadius: '0.75rem',
                backgroundColor: 'rgba(19, 52, 38, 0.65)',
                fontSize: '0.8rem',
                color: 'var(--rc-muted)',
              }}
            >
              <Info size={14} color="#4dd48d" style={{ flexShrink: 0 }} aria-hidden="true" />
              <span>{t.home.hijriNotice}</span>
            </div>
          )}
        </section>
      </ReflectiveCard>

      {/* Continue Reading Quran Bar */}
      <ReflectiveCard
        width="100%"
        height="auto"
        radius={22}
        theme="dark"
        tint="#b8d9c4"
        metalness={0.85}
        roughness={0.34}
        blurStrength={6}
        shine={0.9}
        glare={0.42}
        tiltStrength={3.5}
        enableTilt={true}
        intro={false}
      >
        <section className="continue-bar continue-bar--reflective">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', minWidth: 0 }}>
            <div
              style={{
                width: '2.75rem',
                height: '2.75rem',
                borderRadius: '0.8rem',
                background: 'linear-gradient(135deg, #2ca36e, #1a6d48)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <BookOpen size={20} aria-hidden="true" />
            </div>
            <div className="stack-sm" style={{ gap: '0.1rem', minWidth: 0 }}>
              <span style={{ fontSize: '0.78rem', color: '#cfe0d1' }}>
                {readingProgress ? 'Continue reading Quran' : t.quran.title}
              </span>
              <strong style={{ fontSize: '1.02rem', color: '#f7f5ef' }}>
                {readingProgress
                  ? `${readingProgress.surahNumber}. ${readingProgress.surahName} · Ayah ${readingProgress.ayahNumber}`
                  : 'Start reading with Arabic, English & Bangla'}
              </strong>
            </div>
          </div>

          <Magnet strength={0.16}>
            <Link
              to={readingProgress ? `/quran/${readingProgress.surahNumber}` : '/quran'}
              className="resume-pill"
            >
              <span>{readingProgress ? 'Resume' : 'Open'}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </Magnet>
        </section>
      </ReflectiveCard>
    </>
  );
}
