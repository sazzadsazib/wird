import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  Copy,
  Pause,
  Play,
  Settings,
  Trash2,
} from 'lucide-react';
import { BottomSheet } from '../components/BottomSheet';
import { EmptyState } from '../components/StateViews';
import { AnimatedList } from '../components/reactbits/AnimatedList';
import { BlurText } from '../components/reactbits/BlurText';
import { SpotlightCard } from '../components/reactbits/SpotlightCard';
import type {
  Bookmark as BookmarkItem,
  BookmarkSnapshot,
  DuaDetail,
  HadithItem,
  SurahDetail,
} from '../domain/types';
import { useI18n } from '../i18n/I18nProvider';
import { readCache } from '../storage/contentCache';
import { usePreferences } from '../storage/PreferencesProvider';

type FilterType = 'all' | BookmarkItem['type'];

function resolveBookmarkContent(item: BookmarkItem): BookmarkSnapshot | null {
  if (item.content && (item.content.textArabic || item.content.textEnglish || item.content.textBangla)) {
    return item.content;
  }

  // Legacy bookmark fallback: look up locally cached API payloads.
  if (item.type === 'hadith') {
    const parts = item.id.split(':');
    const col = parts[1];
    const num = parts[2];
    if (col && num) {
      const cached = readCache<HadithItem>(`hadith_${col}_${num}`);
      if (cached) {
        return {
          textArabic: cached.textArabic,
          textEnglish: cached.textEnglish,
          textBangla: cached.textBangla,
          collectionId: cached.collectionId,
          collectionName: cached.collectionName,
          hadithNumber: cached.hadithNumber,
          sectionNumber: cached.sectionNumber,
          grades: cached.grades,
          sourceNote: 'Loaded from local offline cache (fawazahmed0/hadith-api).',
        };
      }
    }
  }

  if (item.type === 'quran') {
    const parts = item.id.split(':');
    const surahNum = Number.parseInt(parts[1] ?? '', 10);
    const ayahNum = Number.parseInt(parts[2] ?? '', 10);
    if (!Number.isNaN(surahNum) && !Number.isNaN(ayahNum)) {
      const cached = readCache<SurahDetail>(`quran_surah_${surahNum}`);
      const ayah = cached?.ayahs.find((a) => a.numberInSurah === ayahNum);
      if (cached && ayah) {
        return {
          textArabic: ayah.textArabic,
          textEnglish: ayah.textEnglish,
          textBangla: ayah.textBangla,
          transliteration: ayah.transliteration,
          surahNumber: cached.surah.number,
          surahName: cached.surah.englishName,
          ayahNumber: ayah.numberInSurah,
          audioUrl: ayah.audioUrl,
          sourceNote: `Loaded from local offline cache (${cached.englishEdition} · ${cached.banglaEdition}).`,
        };
      }
    }
  }

  if (item.type === 'dua') {
    // Bookmark id is "dua:quran-<surah>-<ayah>"
    const match = /^dua:quran-(\d+)-(\d+)$/.exec(item.id);
    if (match) {
      const cached = readCache<DuaDetail>(`dua_ayah_${match[1]}_${match[2]}`);
      if (cached) {
        return {
          textArabic: cached.textArabic,
          textEnglish: cached.textEnglish,
          textBangla: cached.textBangla,
          surahNumber: cached.surah,
          ayahNumber: cached.ayah,
          audioUrl: cached.audioUrl,
          sourceNote: `Loaded from local offline cache (${cached.referenceLabel}).`,
        };
      }
    }
  }

  return null;
}

function resolveBookmarkRoute(item: BookmarkItem, content: BookmarkSnapshot | null): string {
  if (item.type === 'hadith') {
    if (item.route.includes('collection=') && item.route.includes('number=')) return item.route;
    const parts = item.id.split(':');
    const col = content?.collectionId ?? parts[1];
    const num = content?.hadithNumber ?? parts[2];
    if (col && num) return `/hadith?collection=${encodeURIComponent(col)}&number=${num}`;
  }
  if (item.type === 'quran') {
    if (item.route.includes('#ayah-')) return item.route;
    const parts = item.id.split(':');
    const surah = content?.surahNumber ?? parts[1];
    const ayah = content?.ayahNumber ?? parts[2];
    if (surah && ayah) return `/quran/${surah}#ayah-${ayah}`;
  }
  if (item.type === 'dua' && !item.route.includes('#')) {
    const id = item.id.replace(/^dua:/, '');
    if (id) return `/duas#${id}`;
  }
  return item.route;
}

export function LibraryPage() {
  const { t, language } = useI18n();
  const { bookmarks, removeBookmark, readingProgress } = usePreferences();
  const [filter, setFilter] = useState<FilterType>('all');
  const [selected, setSelected] = useState<BookmarkItem | null>(null);
  const [copied, setCopied] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const visible =
    filter === 'all' ? bookmarks : bookmarks.filter((b) => b.type === filter);

  const selectedContent = useMemo(
    () => (selected ? resolveBookmarkContent(selected) : null),
    [selected]
  );

  const selectedRoute = useMemo(
    () => (selected ? resolveBookmarkRoute(selected, selectedContent) : '/'),
    [selected, selectedContent]
  );

  const closeSheet = () => {
    audioRef.current?.pause();
    setPlaying(false);
    setSelected(null);
    setCopied(false);
  };

  const toggleAudio = () => {
    const url = selectedContent?.audioUrl;
    if (!url) return;
    if (playing) {
      audioRef.current?.pause();
      setPlaying(false);
      return;
    }
    if (!audioRef.current) {
      audioRef.current = new Audio();
    }
    const audio = audioRef.current;
    audio.src = url;
    audio.onended = () => setPlaying(false);
    audio.onerror = () => setPlaying(false);
    void audio.play().catch(() => setPlaying(false));
    setPlaying(true);
  };

  const copySelected = async () => {
    if (!selected) return;
    const lines = [
      selected.label,
      selectedContent?.textArabic,
      selectedContent?.transliteration,
      selectedContent?.textEnglish,
      selectedContent?.textBangla,
      selected.preview && !selectedContent ? selected.preview : undefined,
      `— ${selected.reference}`,
    ].filter(Boolean);
    try {
      await navigator.clipboard.writeText(lines.join('\n\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const openInReaderLabel =
    language === 'bn'
      ? 'রিডারে খুলুন'
      : language === 'ar'
        ? 'افتح في القارئ'
        : 'Open in reader';

  const savedOfflineBadge =
    language === 'bn'
      ? 'অফলাইনে সংরক্ষিত'
      : language === 'ar'
        ? 'محفوظ دون إنترنت'
        : 'Saved offline';

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">
          <BlurText text={t.library.title} />
        </h1>
        <p className="page-subtitle">{t.library.subtitle}</p>
      </div>

      {readingProgress && (
        <Link
          to={`/quran/${readingProgress.surahNumber}`}
          className="card row-between"
          style={{ textDecoration: 'none', color: 'var(--text-primary)' }}
        >
          <div className="stack-sm" style={{ gap: '0.15rem' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
              Last read Quran position
            </span>
            <strong>
              {readingProgress.surahNumber}. {readingProgress.surahName} — Ayah{' '}
              {readingProgress.ayahNumber}
            </strong>
          </div>
          <span className="arabic-inline" style={{ fontSize: '1.35rem', color: 'var(--accent-gold)' }}>
            {readingProgress.surahArabicName}
          </span>
        </Link>
      )}

      {bookmarks.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
          {(['all', 'quran', 'dua', 'hadith'] as FilterType[]).map((type) => (
            <button
              key={type}
              type="button"
              className={`btn ${filter === type ? 'btn-primary' : 'btn-secondary'}`}
              style={{ minHeight: '2.2rem', padding: '0 0.8rem', textTransform: 'capitalize' }}
              onClick={() => setFilter(type)}
            >
              {type}
            </button>
          ))}
        </div>
      )}

      {visible.length === 0 ? (
        <EmptyState
          icon={<Bookmark size={24} />}
          title={t.library.emptyTitle}
          description="Bookmark any Quran ayah, dua, or hadith to read it here offline."
          action={
            <Link to="/settings" className="btn btn-secondary">
              <Settings size={16} aria-hidden="true" />
              <span>{t.library.manageData}</span>
            </Link>
          }
        />
      ) : (
        <AnimatedList
          items={visible}
          getKey={(item) => item.id}
          renderItem={(item) => (
            <SpotlightCard className="card" style={{ padding: 0 }}>
              <article className="row-between" style={{ alignItems: 'flex-start', padding: 'var(--space-5)' }}>
                <button
                  type="button"
                  className="bookmark-open-btn"
                  onClick={() => setSelected(item)}
                  aria-label={`Open saved ${item.type}: ${item.label}`}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                    <span className="badge" style={{ textTransform: 'capitalize' }}>
                      {item.type}
                    </span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {item.reference}
                    </span>
                  </div>
                  <strong style={{ fontSize: '0.98rem', color: 'var(--text-primary)' }}>{item.label}</strong>
                  {item.preview && (
                    <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                      {item.preview}
                    </p>
                  )}
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      marginTop: '0.2rem',
                      fontSize: '0.76rem',
                      fontWeight: 600,
                      color: '#8ce0ad',
                    }}
                  >
                    <BookOpen size={12} aria-hidden="true" />
                    <span>{language === 'bn' ? 'পড়ুন' : language === 'ar' ? 'اقرأ' : 'Tap to read'}</span>
                  </span>
                </button>
                <button
                  type="button"
                  className="rc-icon-btn"
                  onClick={() => {
                    removeBookmark(item.id);
                    if (selected?.id === item.id) closeSheet();
                  }}
                  aria-label={`Remove ${item.reference}`}
                >
                  <Trash2 size={15} aria-hidden="true" />
                </button>
              </article>
            </SpotlightCard>
          )}
        />
      )}

      <BottomSheet
        open={Boolean(selected)}
        onClose={closeSheet}
        ariaLabel={selected?.label ?? 'Saved bookmark'}
        title={selected?.label}
        subtitle={selected?.reference}
        headerMeta={
          selected && (
            <>
              <span className="badge" style={{ textTransform: 'capitalize' }}>
                {selected.type}
              </span>
              <span className="badge badge-gold">{savedOfflineBadge}</span>
              {selectedContent?.sectionNumber && (
                <span className="surah-meta-chip">Book {selectedContent.sectionNumber}</span>
              )}
              {selectedContent?.grades?.map((g, idx) => (
                <span
                  key={`${g.name}-${idx}`}
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    padding: '0.2rem 0.55rem',
                    borderRadius: '9999px',
                    backgroundColor: 'rgba(99,207,145,0.16)',
                    color: '#8ce0ad',
                  }}
                >
                  {g.grade} ({g.name})
                </span>
              ))}
            </>
          )
        }
        footer={
          selected && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                {selectedContent?.audioUrl && (
                  <button
                    type="button"
                    className={`ayah-play-btn${playing ? ' ayah-play-btn--playing' : ''}`}
                    onClick={toggleAudio}
                    aria-label={playing ? 'Pause audio' : 'Play audio'}
                  >
                    {playing ? <Pause size={14} /> : <Play size={14} fill="currentColor" />}
                    <span>{playing ? 'Playing' : 'Play'}</span>
                  </button>
                )}
                <button
                  type="button"
                  className="rc-icon-btn"
                  onClick={() => void copySelected()}
                  aria-label="Copy saved item"
                  style={{ color: copied ? '#63cf91' : undefined }}
                >
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                </button>
                <button
                  type="button"
                  className="rc-icon-btn"
                  onClick={() => {
                    removeBookmark(selected.id);
                    closeSheet();
                  }}
                  aria-label={`Remove ${selected.reference}`}
                  style={{ color: '#f0b5ae' }}
                >
                  <Trash2 size={15} aria-hidden="true" />
                </button>
              </div>

              <Link
                to={selectedRoute}
                onClick={closeSheet}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  color: '#8ce0ad',
                  textDecoration: 'none',
                }}
              >
                <span>{openInReaderLabel}</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </>
          )
        }
      >
        {selected && selectedContent ? (
          <>
            {selectedContent.textArabic && (
              <p
                className="arabic-text"
                style={{
                  margin: 0,
                  fontSize: 'calc(1.38rem * var(--arabic-scale))',
                  lineHeight: 2.05,
                  color: '#f4f7f2',
                }}
              >
                {selectedContent.textArabic}
              </p>
            )}

            <div className="islamic-divider" aria-hidden="true">
              <span style={{ fontSize: '0.7rem' }}>✦</span>
            </div>

            {selectedContent.transliteration && (
              <p style={{ margin: 0, fontSize: '0.9rem', fontStyle: 'italic', color: 'rgba(222, 238, 226, 0.72)' }}>
                {selectedContent.transliteration}
              </p>
            )}

            {selectedContent.textEnglish && (
              <div className="stack-sm" style={{ gap: '0.35rem' }}>
                <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#e6c675', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                  English
                </span>
                <p style={{ margin: 0, fontSize: '0.98rem', lineHeight: 1.72, color: '#eef4ef' }}>
                  {selectedContent.textEnglish}
                </p>
              </div>
            )}

            {selectedContent.textBangla && (
              <div className="stack-sm" style={{ gap: '0.35rem' }}>
                <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#8ce0ad', letterSpacing: '0.04em' }}>
                  বাংলা
                </span>
                <p
                  style={{
                    margin: 0,
                    fontSize: '0.98rem',
                    lineHeight: 1.82,
                    color: '#eef4ef',
                    fontFamily: 'var(--font-bengali)',
                  }}
                >
                  {selectedContent.textBangla}
                </p>
              </div>
            )}

            {selectedContent.sourceNote && (
              <p style={{ margin: 0, fontSize: '0.78rem', lineHeight: 1.55, color: 'rgba(222, 238, 226, 0.6)' }}>
                {selectedContent.sourceNote}
              </p>
            )}
          </>
        ) : (
          selected && (
            <div className="stack-sm">
              {selected.preview && (
                <p style={{ margin: 0, fontSize: '0.98rem', lineHeight: 1.72, color: '#eef4ef' }}>
                  {selected.preview}
                </p>
              )}
              <p style={{ margin: 0, fontSize: '0.82rem', color: 'rgba(222, 238, 226, 0.65)' }}>
                Full text was not cached for this older bookmark. Open it in the reader once to cache the full Arabic, English, and Bangla text offline.
              </p>
            </div>
          )
        )}
      </BottomSheet>
    </>
  );
}
