import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Copy,
  Pause,
  Play,
  RefreshCw,
  Check,
  Repeat,
  Search,
} from 'lucide-react';
import { IslamicNumberStar } from '../components/IslamicNumberStar';
import { QuranLoader } from '../components/QuranLoader';
import { ShareCardButton } from '../components/ShareCardButton';
import { ErrorNotice } from '../components/StateViews';
import { buildAyahAudioUrl, RECITERS } from '../domain/quranMeta';
import type { AyahDetail, ReciterId, SurahDetail } from '../domain/types';
import { useI18n } from '../i18n/I18nProvider';
import { fetchSurahDetail } from '../services/quranApi';
import { usePreferences } from '../storage/PreferencesProvider';
import { useQuranPlayer } from '../storage/QuranPlayerProvider';

type RepeatMode = '1x' | '3x' | 'inf';

export function SurahReaderPage() {
  const { surahNumber } = useParams<{ surahNumber: string }>();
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
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('1x');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [scrollPct, setScrollPct] = useState(0);
  const repeatCountRef = useRef(0);
  const player = useQuranPlayer();

  const reciterId: ReciterId = preferences.reciterId ?? 'ar.alafasy';
  const activeReciter = RECITERS.find((r) => r.id === reciterId) ?? RECITERS[0];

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [num]);

  const playAyah = (ayah: AyahDetail, isRepeat = false) => {
    const url = buildAyahAudioUrl(reciterId, ayah.number);
    if (!isRepeat && player.playing && player.activeUrl === url) {
      player.pause();
      return;
    }

    if (!isRepeat) {
      repeatCountRef.current = 0;
    }

    player.playCustomUrl(
      url,
      {
        title: detail
          ? `${detail.surah.englishName} (${detail.surah.number}:${ayah.numberInSurah})`
          : `Ayah ${ayah.numberInSurah}`,
        subtitle: activeReciter.name,
        surahNumber: detail?.surah.number,
        ayahNumber: ayah.numberInSurah,
      },
      () => {
        if (repeatMode === 'inf') {
          playAyah(ayah, true);
          return;
        }
        if (repeatMode === '3x' && repeatCountRef.current < 2) {
          repeatCountRef.current += 1;
          playAyah(ayah, true);
          return;
        }
        if (!detail) {
          return;
        }
        const next = detail.ayahs.find((a) => a.numberInSurah === ayah.numberInSurah + 1);
        if (next) {
          playAyah(next, false);
        }
      }
    );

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

  const visibleAyahs = useMemo(() => {
    if (!detail) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return detail.ayahs;
    return detail.ayahs.filter(
      (a) =>
        String(a.numberInSurah) === q ||
        a.textArabic.includes(q) ||
        a.textEnglish.toLowerCase().includes(q) ||
        a.textBangla.includes(q)
    );
  }, [detail, searchQuery]);

  const cycleRepeat = () => {
    setRepeatMode((m) => (m === '1x' ? '3x' : m === '3x' ? 'inf' : '1x'));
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
          <section className="card-hero" style={{ textAlign: 'center' }}>
            <span className="arabic-inline" style={{ fontSize: '2.2rem', color: 'var(--accent-gold)', display: 'block' }}>
              {detail.surah.name}
            </span>
            <h1 style={{ margin: '0.25rem 0 0', fontSize: '1.5rem' }}>
              {detail.surah.number}. {detail.surah.englishName}
            </h1>
            <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-hero-muted)' }}>
              {detail.surah.englishNameTranslation} · {detail.surah.numberOfAyahs} ayahs ·{' '}
              {detail.surah.revelationType}
            </p>
            <p style={{ margin: '0.65rem 0 0', fontSize: '0.75rem', color: 'var(--text-hero-muted)' }}>
              Sources: {detail.englishEdition} · {detail.banglaEdition} · Reciter: {activeReciter.name}
            </p>
          </section>

          {/* Display, Reciter & Search Controls */}
          <div className="card stack-sm">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center', justifyContent: 'space-between' }}>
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
                <button
                  type="button"
                  className={`btn ${repeatMode !== '1x' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ minHeight: '2.2rem', padding: '0 0.75rem' }}
                  onClick={cycleRepeat}
                  title="Repeat mode for Hifz"
                >
                  <Repeat size={14} aria-hidden="true" />
                  <span>{repeatMode === 'inf' ? '∞' : repeatMode}</span>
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

            <div className="grid-2">
              <select
                className="select"
                aria-label="Select Quran reciter"
                value={reciterId}
                onChange={(e) =>
                  updatePreferences((prev) => ({
                    ...prev,
                    reciterId: e.target.value as ReciterId,
                  }))
                }
              >
                {RECITERS.map((r) => (
                  <option key={r.id} value={r.id}>
                    Reciter: {r.name} ({r.style})
                  </option>
                ))}
              </select>

              <div style={{ position: 'relative' }}>
                <Search
                  size={16}
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    insetInlineStart: '0.8rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-secondary)',
                    pointerEvents: 'none',
                  }}
                />
                <input
                  type="search"
                  className="input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search ayah number or text in Surah…"
                  style={{ paddingInlineStart: '2.35rem' }}
                  aria-label="Search within Surah"
                />
              </div>
            </div>
          </div>

          {/* Bismillah Banner (omitted for Surah 9 At-Tawbah and Surah 1) */}
          {detail.surah.number !== 9 && detail.surah.number !== 1 && !searchQuery && (
            <div className="bismillah-banner">
              <p
                className="arabic-text"
                style={{
                  margin: 0,
                  textAlign: 'center',
                  fontSize: 'clamp(1.6rem, 3.6vw, 2.2rem)',
                  color: '#f2dda2',
                  lineHeight: 1.7,
                }}
              >
                بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ
              </p>
            </div>
          )}

          {/* Ayahs */}
          <div className="stack-md">
            {visibleAyahs.map((ayah) => {
              const ref = `Quran ${detail.surah.number}:${ayah.numberInSurah}`;
              const bookmarkId = `quran:${detail.surah.number}:${ayah.numberInSurah}`;
              const saved = isBookmarked(bookmarkId);
              const ayahAudioUrl = buildAyahAudioUrl(reciterId, ayah.number);
              const isPlaying = player.playing && player.activeUrl === ayahAudioUrl;

              return (
                <article
                  key={ayah.number}
                  className="ayah-card stack-sm"
                  style={{
                    borderColor: isPlaying ? 'var(--accent-gold)' : undefined,
                  }}
                >
                  <div className="row-between">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      <IslamicNumberStar value={ayah.numberInSurah} size={36} />
                      <span className="surah-meta-chip">
                        {detail.surah.number}:{ayah.numberInSurah} · Juz {ayah.juz}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: '0.25rem' }}>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        style={{ minHeight: '2.1rem', padding: '0 0.5rem' }}
                        onClick={() => playAyah(ayah)}
                        aria-label={isPlaying ? `Pause ${ref}` : `Play ${ref}`}
                      >
                        {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        style={{ minHeight: '2.1rem', padding: '0 0.5rem' }}
                        onClick={() =>
                          toggleBookmark({
                            id: bookmarkId,
                            type: 'quran',
                            sourceId: detail.sourceId,
                            reference: ref,
                            label: `${detail.surah.englishName} (${detail.surah.number}:${ayah.numberInSurah})`,
                            preview: ayah.textEnglish.slice(0, 140),
                            route: `/quran/${detail.surah.number}`,
                          })
                        }
                        aria-label={saved ? `Remove bookmark ${ref}` : `Bookmark ${ref}`}
                      >
                        {saved ? <BookmarkCheck size={16} color="var(--accent-gold)" /> : <Bookmark size={16} />}
                      </button>
                      <ShareCardButton
                        arabic={ayah.textArabic}
                        translation={showEn ? ayah.textEnglish : ayah.textBangla}
                        reference={ref}
                      />
                      <button
                        type="button"
                        className="btn btn-ghost"
                        style={{ minHeight: '2.1rem', padding: '0 0.5rem' }}
                        onClick={() => void copyAyah(ayah)}
                        aria-label={`Copy ${ref}`}
                      >
                        {copiedKey === ref ? <Check size={16} color="var(--accent-primary)" /> : <Copy size={16} />}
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
              );
            })}
          </div>
        </>
      )}
    </>
  );
}
