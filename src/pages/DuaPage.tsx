import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Check,
  Copy,
  Pause,
  Play,
  RefreshCw,
} from 'lucide-react';
import { QuranLoader } from '../components/QuranLoader';
import { ErrorNotice } from '../components/StateViews';
import { AnimatedContent } from '../components/reactbits/AnimatedContent';
import { BlurText } from '../components/reactbits/BlurText';
import { SpotlightCard } from '../components/reactbits/SpotlightCard';
import { DUA_CATEGORIES, QURANIC_DUA_REFS } from '../domain/duaCatalog';
import type { DuaDetail, DuaReferenceItem } from '../domain/types';
import { useI18n } from '../i18n/I18nProvider';
import { fetchDuaDetail } from '../services/quranApi';
import { usePreferences } from '../storage/PreferencesProvider';

export function DuaPage() {
  const { language, t } = useI18n();
  const location = useLocation();
  const { isBookmarked, toggleBookmark } = usePreferences();
  const [category, setCategory] = useState<DuaReferenceItem['category'] | 'all'>('all');
  const [details, setDetails] = useState<Record<string, DuaDetail>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const visibleRefs =
    category === 'all'
      ? QURANIC_DUA_REFS
      : QURANIC_DUA_REFS.filter((d) => d.category === category);

  const loadVisible = async () => {
    setLoading(true);
    setError(null);
    try {
      const results = await Promise.allSettled(visibleRefs.map((ref) => fetchDuaDetail(ref)));
      const nextMap: Record<string, DuaDetail> = {};
      let failedCount = 0;
      for (const r of results) {
        if (r.status === 'fulfilled') {
          nextMap[r.value.data.id] = r.value.data;
        } else {
          failedCount++;
        }
      }
      setDetails((prev) => ({ ...prev, ...nextMap }));
      if (failedCount === visibleRefs.length && visibleRefs.length > 0) {
        setError('Unable to load duas right now. Please check your connection and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadVisible();
    return () => {
      audioRef.current?.pause();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  useEffect(() => {
    if (loading || !location.hash) return;
    const id = location.hash.slice(1);
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [loading, location.hash]);

  const getTitle = (item: DuaReferenceItem) => {
    if (language === 'bn') return item.titleBn;
    if (language === 'ar') return item.titleAr;
    return item.titleEn;
  };

  const getCategoryLabel = (cat: (typeof DUA_CATEGORIES)[number]) => {
    if (language === 'bn') return cat.labelBn;
    if (language === 'ar') return cat.labelAr;
    return cat.labelEn;
  };

  const toggleAudio = (dua: DuaDetail) => {
    if (playingId === dua.id) {
      audioRef.current?.pause();
      setPlayingId(null);
      return;
    }
    if (!audioRef.current) {
      audioRef.current = new Audio();
    }
    const audio = audioRef.current;
    audio.src = dua.audioUrl;
    audio.onended = () => setPlayingId(null);
    audio.onerror = () => setPlayingId(null);
    void audio.play().catch(() => setPlayingId(null));
    setPlayingId(dua.id);
  };

  const copyDua = async (dua: DuaDetail) => {
    const text = [
      dua.textArabic,
      dua.textEnglish,
      dua.textBangla,
      `— ${dua.referenceLabel} (via AlQuran Cloud)`,
    ].join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(dua.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <>
      <div className="stack-sm">
        <Link to="/explore" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem' }}>
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{t.nav.explore}</span>
        </Link>
        <div className="page-header">
          <h1 className="page-title">
            <BlurText text={t.explore.duaTitle} />
          </h1>
          <p className="page-subtitle">
            Authentic Quranic duas loaded verbatim from the verified Quran source with Arabic, English &amp; Bangla translations.
          </p>
        </div>
      </div>

      {/* Category Filter */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
        {DUA_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`btn ${category === cat.id ? 'btn-primary' : 'btn-secondary'}`}
            style={{ minHeight: '2.25rem', padding: '0 0.85rem' }}
            onClick={() => setCategory(cat.id)}
          >
            {getCategoryLabel(cat)}
          </button>
        ))}
      </div>

      {loading && Object.keys(details).length === 0 && <QuranLoader />}

      {error && (
        <div className="stack-sm">
          <ErrorNotice message={error} />
          <button type="button" className="btn btn-secondary" onClick={loadVisible} style={{ alignSelf: 'flex-start' }}>
            <RefreshCw size={15} aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      )}

      <div className="stack-md">
        {visibleRefs.map((ref, idx) => {
          const dua = details[ref.id];
          const bookmarkId = `dua:${ref.id}`;
          const saved = isBookmarked(bookmarkId);
          const isPlaying = Boolean(dua && playingId === dua.id);
          return (
            <AnimatedContent key={ref.id} delayMs={Math.min(idx * 45, 220)}>
              <div id={ref.id} style={{ scrollMarginTop: '1.25rem' }}>
              <SpotlightCard
                className={`ayah-card${isPlaying ? ' ayah-card--playing' : ''}`}
                spotlightColor={isPlaying ? 'rgba(242, 221, 162, 0.24)' : 'rgba(202, 232, 212, 0.2)'}
                style={{ padding: 0 }}
              >
                <article className="stack-sm" style={{ padding: '1.35rem 1.45rem' }}>
                  <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div>
                      <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>{getTitle(ref)}</h2>
                      <span className="badge" style={{ marginTop: '0.3rem' }}>
                        {ref.referenceLabel}
                      </span>
                    </div>
                    {dua && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <button
                          type="button"
                          className={`ayah-play-btn${isPlaying ? ' ayah-play-btn--playing' : ''}`}
                          onClick={() => toggleAudio(dua)}
                          aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
                        >
                          {isPlaying ? <Pause size={14} /> : <Play size={14} fill="currentColor" />}
                          <span>{isPlaying ? 'Playing' : 'Play'}</span>
                        </button>
                        <button
                          type="button"
                          className="rc-icon-btn"
                          onClick={() =>
                            toggleBookmark({
                              id: bookmarkId,
                              type: 'dua',
                              sourceId: dua.sourceId,
                              reference: dua.referenceLabel,
                              label: getTitle(ref),
                              preview: dua.textEnglish.slice(0, 140),
                              route: `/duas#${ref.id}`,
                              content: {
                                textArabic: dua.textArabic,
                                textEnglish: dua.textEnglish,
                                textBangla: dua.textBangla,
                                surahNumber: dua.surah,
                                ayahNumber: dua.ayah,
                                audioUrl: dua.audioUrl,
                                sourceNote: `Source: ${dua.referenceLabel} · Saheeh International & Muhiuddin Khan (via AlQuran Cloud)`,
                              },
                            })
                          }
                          aria-label={saved ? 'Remove bookmark' : 'Save dua'}
                          style={{ color: saved ? '#e6c675' : undefined }}
                        >
                          {saved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
                        </button>
                        <button
                          type="button"
                          className="rc-icon-btn"
                          onClick={() => void copyDua(dua)}
                          aria-label="Copy dua"
                          style={{ color: copiedId === dua.id ? '#63cf91' : undefined }}
                        >
                          {copiedId === dua.id ? <Check size={15} /> : <Copy size={15} />}
                        </button>
                      </div>
                    )}
                  </div>

                  {dua ? (
                    <>
                      <p className="arabic-text" style={{ margin: '0.35rem 0' }}>
                        {dua.textArabic}
                      </p>
                      <p style={{ margin: 0, fontSize: '0.96rem', color: 'var(--text-primary)' }}>
                        {dua.textEnglish}
                      </p>
                      <p
                        style={{
                          margin: 0,
                          fontSize: '0.96rem',
                          fontFamily: 'var(--font-bengali)',
                          color: 'var(--text-primary)',
                          lineHeight: 1.75,
                        }}
                      >
                        {dua.textBangla}
                      </p>
                      <p className="field-hint" style={{ margin: 0 }}>
                        Source: {dua.referenceLabel} · Saheeh International &amp; Muhiuddin Khan (via AlQuran Cloud)
                      </p>
                    </>
                  ) : (
                    <p className="field-hint">{t.common.loading}</p>
                  )}
                </article>
              </SpotlightCard>
              </div>
            </AnimatedContent>
          );
        })}
      </div>
    </>
  );
}
