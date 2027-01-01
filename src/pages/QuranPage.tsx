import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Languages,
  LayoutGrid,
  List,
  Play,
  RefreshCw,
  Search,
  Settings,
} from 'lucide-react';
import { IslamicNumberStar } from '../components/IslamicNumberStar';
import { QuranLoader } from '../components/QuranLoader';
import { ErrorNotice } from '../components/StateViews';
import { Aurora } from '../components/reactbits/Aurora';
import { BlurText } from '../components/reactbits/BlurText';
import { Magnet } from '../components/reactbits/Magnet';
import { ReflectiveCard } from '../components/reactbits/ReflectiveCard';
import { SpotlightCard } from '../components/reactbits/SpotlightCard';
import { JUZ_STARTS } from '../domain/quranMeta';
import type { SurahSummary } from '../domain/types';
import { useI18n } from '../i18n/I18nProvider';
import { fetchSurahList } from '../services/quranApi';
import { usePreferences } from '../storage/PreferencesProvider';

const INITIAL_VISIBLE = 30;

export function QuranPage() {
  const { t, language } = useI18n();
  const { readingProgress } = usePreferences();
  const [surahs, setSurahs] = useState<SurahSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fromCache, setFromCache] = useState(false);
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [expanded, setExpanded] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchSurahList();
      setSurahs(res.data);
      setFromCache(res.fromCache);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load the Surah list. Check your connection and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return surahs;
    return surahs.filter(
      (s) =>
        String(s.number).includes(q) ||
        s.englishName.toLowerCase().includes(q) ||
        s.englishNameTranslation.toLowerCase().includes(q) ||
        s.name.includes(q)
    );
  }, [surahs, query]);

  const showAll = expanded || query.trim().length > 0;
  const visibleSurahs = showAll ? filtered : filtered.slice(0, INITIAL_VISIBLE);
  const remainingCount = Math.max(0, filtered.length - visibleSurahs.length);

  const activeSurahNum = readingProgress?.surahNumber ?? 1;
  const activeSurahMeta = surahs.find((s) => s.number === activeSurahNum);
  const activeTitle = activeSurahMeta
    ? `${activeSurahMeta.number}. ${activeSurahMeta.englishName}`
    : readingProgress
      ? `${readingProgress.surahNumber}. ${readingProgress.surahName}`
      : '1. Al-Fatihah';
  const totalAyahs = activeSurahMeta?.numberOfAyahs ?? 7;
  const currentAyah = readingProgress?.ayahNumber ?? 1;
  const progressPct = Math.min(100, Math.max(5, (currentAyah / Math.max(1, totalAyahs)) * 100));

  const subtitleText =
    language === 'bn'
      ? 'আল্লাহর কিতাব, আমাদের জীবনের পথপ্রদর্শক।'
      : language === 'ar'
        ? 'كتاب الله، هداية لحياتنا اليومية.'
        : 'Verified Uthmani script with Saheeh International (EN) & Muhiuddin Khan (BN) translations.';

  const surahsHeading =
    language === 'bn'
      ? `সূরাসমূহ (${filtered.length}টি)`
      : language === 'ar'
        ? `السور (${filtered.length})`
        : `Surahs (${filtered.length})`;

  const gridLabel = language === 'bn' ? 'গ্রিড ভিউ' : language === 'ar' ? 'شبكة' : 'Grid';
  const listLabel = language === 'bn' ? 'তালিকা ভিউ' : language === 'ar' ? 'قائمة' : 'List';
  const ctaLabel = readingProgress
    ? language === 'bn'
      ? 'পড়া চালিয়ে যান'
      : language === 'ar'
        ? 'متابعة القراءة'
        : 'Resume reading'
    : language === 'bn'
      ? 'পড়া শুরু করুন'
      : language === 'ar'
        ? 'ابدأ القراءة'
        : 'Start reading';

  return (
    <>
      {/* Atmospheric Mosque Header Banner */}
      <header className="home-banner">
        <img
          src="/images/mosque-banner.jpg"
          alt=""
          aria-hidden="true"
          className="home-banner__img"
        />
        <div className="home-banner__scrim" aria-hidden="true" />
        <div
          className="home-banner__content row-between"
          style={{ alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}
        >
          <div className="stack-sm" style={{ gap: '0.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
              <h1
                style={{
                  margin: 0,
                  fontSize: 'clamp(1.55rem, 3.2vw, 2.05rem)',
                  fontWeight: 700,
                  letterSpacing: '-0.02em',
                  color: '#f7f5ef',
                }}
              >
                <BlurText text={t.quran.title} />
              </h1>
              {fromCache && (
                <span
                  className="badge"
                  style={{
                    backgroundColor: 'rgba(214, 232, 213, 0.16)',
                    color: '#d8ebd7',
                    border: '1px solid rgba(214, 232, 213, 0.25)',
                  }}
                >
                  Offline Ready
                </span>
              )}
            </div>
            <p style={{ margin: 0, fontSize: '0.9rem', color: '#d8e6d7', maxWidth: '34rem' }}>
              {subtitleText}
            </p>
          </div>

          <Link
            to="/settings"
            aria-label={t.nav.settings}
            style={{
              width: '2.5rem',
              height: '2.5rem',
              borderRadius: '9999px',
              border: '1px solid rgba(255,255,255,0.2)',
              backgroundColor: 'rgba(10, 30, 22, 0.62)',
              backdropFilter: 'blur(8px)',
              color: '#f7f5ef',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Settings size={17} aria-hidden="true" />
          </Link>
        </div>
      </header>

      {/* Current Surah Hero Card */}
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
          <section aria-label="Current Surah" style={{ padding: '0.2rem 0.25rem' }}>
            <div className="home-hero-grid">
              <img
                src="/images/quran-arch.jpg"
                alt="Open Quran on wooden rehal stand inside an emerald arch"
                className="home-hero-art"
              />

              <div className="stack-sm" style={{ gap: '0.65rem', minWidth: 0 }}>
                <div
                  className="row-between"
                  style={{ alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}
                >
                  <div className="stack-sm" style={{ gap: '0.2rem' }}>
                    <span
                      style={{
                        fontSize: '0.78rem',
                        color: 'var(--text-hero-muted)',
                        fontWeight: 600,
                      }}
                    >
                      {readingProgress ? 'Current Surah' : 'Featured Surah'}
                    </span>
                    <strong
                      style={{
                        fontSize: 'clamp(1.4rem, 2.8vw, 1.9rem)',
                        fontWeight: 700,
                        lineHeight: 1.12,
                      }}
                    >
                      {activeTitle}
                    </strong>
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
                        Ayah {currentAyah} / {totalAyahs}
                      </span>
                    </span>
                  </div>

                  <Magnet strength={0.14}>
                    <Link to={`/quran/${activeSurahNum}`} className="quran-cta-pill">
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
                      <span>{ctaLabel}</span>
                      <ChevronRight size={15} aria-hidden="true" />
                    </Link>
                  </Magnet>
                </div>

                {/* Progress Bar */}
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
                      width: `${progressPct}%`,
                      height: '100%',
                      borderRadius: '9999px',
                      background: 'linear-gradient(90deg, #43b87a 0%, #c9a962 100%)',
                      transition: 'width 500ms ease',
                    }}
                  />
                </div>
              </div>
            </div>
          </section>
        </Aurora>
      </ReflectiveCard>

      {/* Learn Quran Fast — Most Used Words Banner */}
      <SpotlightCard className="card" style={{ padding: 0 }}>
        <Link
          to="/quran-words"
          className="row-between"
          style={{
            padding: '1rem 1.2rem',
            textDecoration: 'none',
            color: 'var(--text-primary)',
            gap: '0.85rem',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', minWidth: 0, flex: '1 1 220px' }}>
            <div
              style={{
                width: '2.55rem',
                height: '2.55rem',
                borderRadius: '0.78rem',
                background: 'linear-gradient(135deg, rgba(230, 198, 117, 0.28), rgba(44, 163, 110, 0.3))',
                border: '1px solid rgba(230, 198, 117, 0.38)',
                color: '#f0d797',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Languages size={19} aria-hidden="true" />
            </div>
            <div className="stack-sm" style={{ gap: '0.12rem', minWidth: 0 }}>
              <strong style={{ fontSize: '0.98rem', color: 'var(--text-primary)' }}>
                {language === 'bn'
                  ? 'কুরআনের সর্বাধিক ব্যবহৃত শব্দ'
                  : language === 'ar'
                    ? 'أكثر الكلمات استخدامًا في القرآن'
                    : 'Most Used Words in Quran'}
              </strong>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                {language === 'bn'
                  ? 'দ্রুত কুরআন বোঝার জন্য শব্দ, অর্থ ও ফ্ল্যাশকার্ড অনুশীলন করুন।'
                  : 'Learn high-frequency words, meanings & flashcards to understand Quran faster.'}
              </span>
            </div>
          </div>

          <span
            className="badge badge-gold"
            style={{ padding: '0.32rem 0.78rem', fontSize: '0.78rem', gap: '0.25rem', flexShrink: 0 }}
          >
            <span>{language === 'bn' ? 'শিখুন' : 'Learn Fast'}</span>
            <ChevronRight size={14} aria-hidden="true" />
          </span>
        </Link>
      </SpotlightCard>

      {/* Search + View Toggle Toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ position: 'relative', flex: '1 1 260px' }}>
          <Search
            size={17}
            aria-hidden="true"
            style={{
              position: 'absolute',
              insetInlineStart: '0.9rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-secondary)',
              pointerEvents: 'none',
            }}
          />
          <input
            type="search"
            className="input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              language === 'bn'
                ? 'সূরা বা নম্বর দিয়ে খুঁজুন…'
                : language === 'ar'
                  ? 'ابحث باسم السورة أو رقمها…'
                  : 'Search by Surah name or number…'
            }
            style={{ paddingInlineStart: '2.55rem', borderRadius: '0.85rem' }}
            aria-label="Search Surahs"
          />
        </div>

        <div className="view-toggle" role="group" aria-label="View mode">
          <button
            type="button"
            className={`view-toggle-btn${viewMode === 'grid' ? ' active' : ''}`}
            onClick={() => setViewMode('grid')}
          >
            <LayoutGrid size={15} aria-hidden="true" />
            <span>{gridLabel}</span>
          </button>
          <button
            type="button"
            className={`view-toggle-btn${viewMode === 'list' ? ' active' : ''}`}
            onClick={() => setViewMode('list')}
          >
            <List size={15} aria-hidden="true" />
            <span>{listLabel}</span>
          </button>
        </div>
      </div>

      {/* Quick Juz / Para 1–30 Jump Strip */}
      <div className="stack-sm" style={{ gap: '0.4rem' }}>
        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
          {language === 'bn' ? 'পারা / জুজ (১–৩০) দ্রুত নির্বাচন' : 'Quick jump by Juz / Para (1–30)'}
        </span>
        <div
          style={{
            display: 'flex',
            gap: '0.4rem',
            overflowX: 'auto',
            paddingBottom: '0.35rem',
          }}
        >
          {JUZ_STARTS.map((j) => (
            <Link
              key={j.juz}
              to={`/quran/${j.surah}`}
              title={`Juz ${j.juz} — ${j.name}`}
              className="surah-meta-chip"
              style={{
                padding: '0.32rem 0.68rem',
                fontSize: '0.74rem',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                flexShrink: 0,
              }}
            >
              Juz {j.juz}
            </Link>
          ))}
        </div>
      </div>

      {/* Section Title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <BookOpen size={18} color="var(--accent-gold)" aria-hidden="true" />
        <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>{surahsHeading}</h2>
      </div>

      {loading && <QuranLoader />}

      {error && (
        <div className="stack-sm">
          <ErrorNotice message={error} />
          <button
            type="button"
            className="btn btn-secondary"
            onClick={load}
            style={{ alignSelf: 'flex-start' }}
          >
            <RefreshCw size={15} aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {!loading && !error && (
        <div className={viewMode === 'grid' ? 'quran-grid-3' : 'quran-list-view'}>
          {visibleSurahs.map((surah) => {
            const isActive = surah.number === activeSurahNum;
            const revLabel = surah.revelationType === 'Meccan' ? 'Makki' : 'Madani';
            return (
              <SpotlightCard
                key={surah.number}
                className={`surah-card${isActive ? ' surah-card--active' : ''}`}
                spotlightColor="rgba(230, 198, 117, 0.14)"
              >
                <Link
                  to={`/quran/${surah.number}`}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.8rem',
                    color: 'var(--text-primary)',
                    textDecoration: 'none',
                    padding: '1.05rem 1.15rem',
                    position: 'relative',
                    zIndex: 1,
                  }}
                >
                  <div className="row-between" style={{ alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', minWidth: 0 }}>
                      <IslamicNumberStar value={surah.number} size={44} />
                      <div style={{ minWidth: 0 }}>
                        <strong
                          style={{
                            display: 'block',
                            fontSize: '1.02rem',
                            letterSpacing: '-0.01em',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {surah.englishName}
                        </strong>
                        <span
                          style={{
                            display: 'block',
                            fontSize: '0.76rem',
                            color: 'var(--text-secondary)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {surah.englishNameTranslation}
                        </span>
                      </div>
                    </div>

                    <span className="surah-arabic-name" style={{ flexShrink: 0 }}>
                      {surah.name}
                    </span>
                  </div>

                  <div
                    className="row-between"
                    style={{
                      paddingTop: '0.55rem',
                      borderTop: '1px solid rgba(230, 198, 117, 0.12)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span className="surah-meta-chip">{revLabel}</span>
                      <span className="surah-meta-chip">{surah.numberOfAyahs} Ayahs</span>
                    </div>
                    <ChevronRight
                      size={15}
                      color={isActive ? '#63cf91' : '#e6c675'}
                      style={{ opacity: isActive ? 1 : 0.7 }}
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              </SpotlightCard>
            );
          })}
        </div>
      )}

      {/* Expand all 114 Surahs */}
      {!loading && !error && remainingCount > 0 && (
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ borderRadius: '9999px', paddingInline: '1.4rem' }}
            onClick={() => setExpanded(true)}
          >
            <ChevronDown size={16} aria-hidden="true" />
            <span>
              {language === 'bn'
                ? `আরও দেখুন (${remainingCount}টি)`
                : language === 'ar'
                  ? `عرض المزيد (${remainingCount})`
                  : `Show more (${remainingCount})`}
            </span>
          </button>
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="card" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
          <BookOpen size={20} style={{ marginBottom: '0.35rem' }} aria-hidden="true" />
          <p style={{ margin: 0 }}>No Surahs match “{query}”.</p>
        </div>
      )}

      {/* Bottom Continue Reading Bar */}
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
                {language === 'bn' ? 'কুরআন অধ্যয়ন চালিয়ে যান' : 'Continue reading Quran'}
              </span>
              <strong style={{ fontSize: '1.02rem', color: '#f7f5ef' }}>
                {activeTitle} · Ayah {currentAyah}
              </strong>
            </div>
          </div>

          <Magnet strength={0.16}>
            <Link to={`/quran/${activeSurahNum}`} className="resume-pill">
              <span>{readingProgress ? 'Resume' : 'Open'}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </Magnet>
        </section>
      </ReflectiveCard>
    </>
  );
}
