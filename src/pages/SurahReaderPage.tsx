import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Copy,
  Pause,
  Play,
  RefreshCw,
  Check,
} from 'lucide-react';
import { IslamicNumberStar } from '../components/IslamicNumberStar';
import { QuranLoader } from '../components/QuranLoader';
import { ErrorNotice } from '../components/StateViews';
import { ReflectiveCard } from '../components/reactbits/ReflectiveCard';
import { SpotlightCard } from '../components/reactbits/SpotlightCard';
import type { AyahDetail, SurahDetail } from '../domain/types';
import { useI18n } from '../i18n/I18nProvider';
import { fetchSurahDetail } from '../services/quranApi';
import { usePreferences } from '../storage/PreferencesProvider';

export function SurahReaderPage() {
  const { surahNumber } = useParams<{ surahNumber: string }>();
  const location = useLocation();
  const num = Number(surahNumber);
  const { t } = useI18n();
  const {
    preferences,
    updatePreferences,
    isBookmarked,
    toggleBookmark,
    setReadingProgress,
  } = usePreferences();

  const [detail, setDetail] = useState<SurahDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fromCache, setFromCache] = useState(false);
  const [showEn, setShowEn] = useState(true);
  const [showBn, setShowBn] = useState(true);
  const [playingAyah, setPlayingAyah] = useState<number | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [scrollPct, setScrollPct] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - window.innerHeight;
      if (total <= 0) {
        setScrollPct(0);
        return;
      }
      setScrollPct(Math.min(100, Math.max(0, (window.scrollY / total) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const load = async () => {
    if (!Number.isInteger(num) || num < 1 || num > 114) {
      setError('Invalid Surah number.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetchSurahDetail(num);
      setDetail(res.data);
      setFromCache(res.fromCache);
      setReadingProgress({
        surahNumber: res.data.surah.number,
        surahName: res.data.surah.englishName,
        surahArabicName: res.data.surah.name,
        ayahNumber: 1,
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load this Surah. Please check your connection and retry.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    return () => {
      audioRef.current?.pause();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [num]);

  useEffect(() => {
    if (!detail || !location.hash) return;
    const id = location.hash.slice(1);
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [detail, location.hash]);

  const playAyah = (ayah: AyahDetail) => {
    if (playingAyah === ayah.numberInSurah) {
      audioRef.current?.pause();
      setPlayingAyah(null);
      return;
    }

    if (!audioRef.current) {
      audioRef.current = new Audio();
    }
    const audio = audioRef.current;
    audio.src = ayah.audioUrl;
    audio.onended = () => {
      if (!detail) {
        setPlayingAyah(null);
        return;
      }
      const next = detail.ayahs.find((a) => a.numberInSurah === ayah.numberInSurah + 1);
      if (next) {
        playAyah(next);
      } else {
        setPlayingAyah(null);
      }
    };
    audio.onerror = () => setPlayingAyah(null);
    void audio.play().catch(() => setPlayingAyah(null));
    setPlayingAyah(ayah.numberInSurah);

    if (detail) {
      setReadingProgress({
        surahNumber: detail.surah.number,
        surahName: detail.surah.englishName,
        surahArabicName: detail.surah.name,
        ayahNumber: ayah.numberInSurah,
        updatedAt: new Date().toISOString(),
      });
    }
  };

  const copyAyah = async (ayah: AyahDetail) => {
    if (!detail) return;
    const ref = `Quran ${detail.surah.number}:${ayah.numberInSurah}`;
    const lines = [ayah.textArabic];
    if (showEn && ayah.textEnglish) lines.push(`"${ayah.textEnglish}" (${detail.englishEdition})`);
    if (showBn && ayah.textBangla) lines.push(`"${ayah.textBangla}" (${detail.banglaEdition})`);
    lines.push(`— ${ref}`);
    try {
      await navigator.clipboard.writeText(lines.join('\n\n'));
      setCopiedKey(ref);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <>
      {/* Top reading progress bar */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          insetInline: 0,
          height: '3px',
          backgroundColor: 'transparent',
          zIndex: 60,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            width: `${scrollPct}%`,
            height: '100%',
            backgroundColor: 'var(--accent-gold)',
            transition: 'width 120ms ease-out',
          }}
        />
      </div>

      <div className="row-between" style={{ flexWrap: 'wrap' }}>
        <Link to="/quran" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem' }}>
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{t.nav.quran}</span>
        </Link>
        {fromCache && <span className="badge">Available offline</span>}
      </div>

      {loading && <QuranLoader />}

      {error && (
        <div className="stack-sm">
          <ErrorNotice message={error} />
          <button type="button" className="btn btn-secondary" onClick={load} style={{ alignSelf: 'flex-start' }}>
            <RefreshCw size={15} aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {detail && (
        <>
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
            <section style={{ textAlign: 'center', padding: '0.35rem 0.25rem' }}>
              <span className="arabic-inline" style={{ fontSize: '2.2rem', color: 'var(--accent-gold)', display: 'block' }}>
                {detail.surah.name}
              </span>
              <h1 style={{ margin: '0.25rem 0 0', fontSize: '1.5rem', color: 'var(--rc-ink)' }}>
                {detail.surah.number}. {detail.surah.englishName}
              </h1>
              <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--rc-muted)' }}>
                {detail.surah.englishNameTranslation} · {detail.surah.numberOfAyahs} ayahs ·{' '}
                {detail.surah.revelationType}
              </p>
              <p style={{ margin: '0.65rem 0 0', fontSize: '0.75rem', color: 'var(--rc-muted)' }}>
                Sources: {detail.englishEdition} · {detail.banglaEdition} · Audio: Mishary Alafasy
              </p>
            </section>
          </ReflectiveCard>

          {/* Display controls */}
          <div className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              <button
                type="button"
                className={`btn ${showEn ? 'btn-primary' : 'btn-secondary'}`}
                style={{ minHeight: '2.2rem', padding: '0 0.75rem' }}
                onClick={() => setShowEn((v) => !v)}
              >
                English
              </button>
              <button
                type="button"
                className={`btn ${showBn ? 'btn-primary' : 'btn-secondary'}`}
                style={{ minHeight: '2.2rem', padding: '0 0.75rem' }}
                onClick={() => setShowBn((v) => !v)}
              >
                বাংলা
              </button>
              <button
                type="button"
                className={`btn ${preferences.showTransliteration ? 'btn-primary' : 'btn-secondary'}`}
                style={{ minHeight: '2.2rem', padding: '0 0.75rem' }}
                onClick={() =>
                  updatePreferences((prev) => ({
                    ...prev,
                    showTransliteration: !prev.showTransliteration,
                  }))
                }
              >
                Translit
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ minHeight: '2.2rem', padding: '0 0.65rem' }}
                aria-label="Decrease Arabic font size"
                onClick={() =>
                  updatePreferences((prev) => ({
                    ...prev,
                    arabicFontScale: Math.max(0.85, Math.round((prev.arabicFontScale - 0.1) * 100) / 100),
                  }))
                }
              >
                A−
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ minHeight: '2.2rem', padding: '0 0.65rem' }}
                aria-label="Increase Arabic font size"
                onClick={() =>
                  updatePreferences((prev) => ({
                    ...prev,
                    arabicFontScale: Math.min(1.5, Math.round((prev.arabicFontScale + 0.1) * 100) / 100),
                  }))
                }
              >
                A+
              </button>
            </div>
          </div>

          {/* Bismillah Banner (omitted for Surah 9 At-Tawbah per canonical Quran text) */}
          {detail.surah.number !== 9 && detail.surah.number !== 1 && (
            <div className="bismillah-banner shiny-surface">
              <p
                className="arabic-text"
                style={{
                  margin: 0,
                  textAlign: 'center',
                  fontSize: 'clamp(1.6rem, 3.6vw, 2.2rem)',
                  color: '#f2dda2',
                  lineHeight: 1.7,
                  position: 'relative',
                  zIndex: 1,
                }}
              >
                بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ
              </p>
              <span className="shiny-surface__rim" aria-hidden="true" />
            </div>
          )}

          {/* Ayahs */}
          <div className="stack-md">
            {detail.ayahs.map((ayah) => {
              const ref = `Quran ${detail.surah.number}:${ayah.numberInSurah}`;
              const bookmarkId = `quran:${detail.surah.number}:${ayah.numberInSurah}`;
              const saved = isBookmarked(bookmarkId);
              const isPlaying = playingAyah === ayah.numberInSurah;

              return (
                <div
                  key={ayah.number}
                  id={`ayah-${ayah.numberInSurah}`}
                  style={{ scrollMarginTop: '1.25rem' }}
                >
                <SpotlightCard
                  className={`ayah-card${isPlaying ? ' ayah-card--playing' : ''}`}
                  spotlightColor={isPlaying ? 'rgba(242, 221, 162, 0.24)' : 'rgba(202, 232, 212, 0.2)'}
                  style={{ padding: 0 }}
                >
                  <article className="stack-sm" style={{ padding: '1.35rem 1.45rem' }}>
                    <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        <IslamicNumberStar value={ayah.numberInSurah} size={36} />
                        <span className="surah-meta-chip">
                          {detail.surah.number}:{ayah.numberInSurah} · Juz {ayah.juz}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <button
                          type="button"
                          className={`ayah-play-btn${isPlaying ? ' ayah-play-btn--playing' : ''}`}
                          onClick={() => playAyah(ayah)}
                          aria-label={isPlaying ? `Pause ${ref}` : `Play ${ref}`}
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
                              type: 'quran',
                              sourceId: detail.sourceId,
                              reference: ref,
                              label: `${detail.surah.englishName} (${detail.surah.number}:${ayah.numberInSurah})`,
                              preview: ayah.textEnglish.slice(0, 140),
                              route: `/quran/${detail.surah.number}#ayah-${ayah.numberInSurah}`,
                              content: {
                                textArabic: ayah.textArabic,
                                textEnglish: ayah.textEnglish,
                                textBangla: ayah.textBangla,
                                transliteration: ayah.transliteration,
                                surahNumber: detail.surah.number,
                                surahName: detail.surah.englishName,
                                ayahNumber: ayah.numberInSurah,
                                audioUrl: ayah.audioUrl,
                                sourceNote: `Sources: ${detail.englishEdition} · ${detail.banglaEdition} · Audio: Mishary Alafasy`,
                              },
                            })
                          }
                          aria-label={saved ? `Remove bookmark ${ref}` : `Bookmark ${ref}`}
                          style={{ color: saved ? '#e6c675' : undefined }}
                        >
                          {saved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
                        </button>
                        <button
                          type="button"
                          className="rc-icon-btn"
                          onClick={() => void copyAyah(ayah)}
                          aria-label={`Copy ${ref}`}
                          style={{ color: copiedKey === ref ? '#63cf91' : undefined }}
                        >
                          {copiedKey === ref ? <Check size={15} /> : <Copy size={15} />}
                        </button>
                      </div>
                    </div>

                    <p className="arabic-text" style={{ margin: '0.5rem 0 0.25rem', color: '#f7f5ef' }}>
                      {ayah.textArabic}
                    </p>

                    <div className="islamic-divider" aria-hidden="true">
                      <span style={{ fontSize: '0.7rem' }}>✦</span>
                    </div>

                    {preferences.showTransliteration && ayah.transliteration && (
                      <p style={{ margin: 0, fontSize: '0.88rem', fontStyle: 'italic', color: 'var(--text-secondary)' }}>
                        {ayah.transliteration}
                      </p>
                    )}

                    {showEn && ayah.textEnglish && (
                      <p style={{ margin: 0, fontSize: '0.96rem', color: 'var(--text-primary)' }}>
                        {ayah.textEnglish}
                      </p>
                    )}

                    {showBn && ayah.textBangla && (
                      <p
                        style={{
                          margin: 0,
                          fontSize: '0.96rem',
                          fontFamily: 'var(--font-bengali)',
                          color: 'var(--text-primary)',
                          lineHeight: 1.75,
                        }}
                      >
                        {ayah.textBangla}
                      </p>
                    )}
                  </article>
                </SpotlightCard>
                </div>
              );
            })}
          </div>
        </>
      )}
    </>
  );
}
