import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Check,
  Copy,
  RefreshCw,
  RotateCcw,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { BottomSheet } from './BottomSheet';
import { QuranLoader } from './QuranLoader';
import { ReflectiveCard } from './reactbits/ReflectiveCard';
import type { HadithItem } from '../domain/types';
import { useI18n } from '../i18n/I18nProvider';
import { fetchHadith } from '../services/hadithApi';
import { usePreferences } from '../storage/PreferencesProvider';

// Deterministic daily rotation of verified Sahih al-Bukhari hadith numbers (no fabricated text).
const DAILY_POOL = [1, 2, 6, 8, 10, 11, 13, 16, 20, 26, 28, 36, 40, 46, 52, 56, 62, 68, 71, 79];

// Expanded verified Sahih al-Bukhari pool for shuffling so users can explore many hadiths.
const SHUFFLE_POOL = [
  ...DAILY_POOL,
  3, 4, 5, 7, 9, 12, 14, 15, 17, 18, 19, 21, 22, 23, 24, 25, 27, 29, 30, 31, 32, 33, 34, 35,
  37, 38, 39, 41, 42, 43, 44, 45, 47, 48, 49, 50, 51, 53, 54, 55, 57, 58, 59, 60, 61, 63, 64,
  65, 66, 67, 69, 70, 72, 73, 74, 75, 76, 77, 78, 80,
];

function getTodayHadithNumber(): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now.getTime() - start.getTime()) / 86400000);
  return DAILY_POOL[dayOfYear % DAILY_POOL.length];
}

export function HadithOfDayCard() {
  const { language } = useI18n();
  const { isBookmarked, toggleBookmark } = usePreferences();
  const todayNumber = getTodayHadithNumber();

  const [activeNumber, setActiveNumber] = useState<number>(todayNumber);
  const [hadith, setHadith] = useState<HadithItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [isShuffling, setIsShuffling] = useState(false);

  const seenRef = useRef<Set<number>>(new Set([todayNumber]));
  const requestIdRef = useRef(0);

  const load = useCallback(async (num: number, fromShuffle = false) => {
    const reqId = ++requestIdRef.current;
    setLoading(true);
    setError(null);
    if (fromShuffle) setIsShuffling(true);

    try {
      const timeoutPromise = new Promise<never>((_, reject) =>
        window.setTimeout(() => reject(new Error('Request timed out. Tap Retry to try again.')), 10000)
      );
      const res = await Promise.race([fetchHadith('bukhari', num), timeoutPromise]);
      if (reqId !== requestIdRef.current) return;
      setHadith(res.data);
    } catch (err) {
      if (reqId !== requestIdRef.current) return;
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load Hadith of the Day while offline.'
      );
    } finally {
      if (reqId === requestIdRef.current) {
        setLoading(false);
        setIsShuffling(false);
      }
    }
  }, []);

  useEffect(() => {
    void load(activeNumber, activeNumber !== todayNumber && isShuffling);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeNumber, load]);

  const handleShuffle = useCallback(() => {
    let candidates = SHUFFLE_POOL.filter((n) => !seenRef.current.has(n) && n !== activeNumber);
    if (candidates.length === 0) {
      seenRef.current = new Set([activeNumber]);
      candidates = SHUFFLE_POOL.filter((n) => n !== activeNumber);
    }
    const next = candidates[Math.floor(Math.random() * candidates.length)] ?? todayNumber;
    seenRef.current.add(next);
    setIsShuffling(true);
    setActiveNumber(next);
  }, [activeNumber, todayNumber]);

  const handleResetToday = useCallback(() => {
    seenRef.current.add(todayNumber);
    setIsShuffling(false);
    setActiveNumber(todayNumber);
  }, [todayNumber]);

  const isShuffled = activeNumber !== todayNumber;

  const title =
    language === 'bn'
      ? 'আজকের হাদিস'
      : language === 'ar'
        ? 'حديث اليوم'
        : 'Hadith of the Day';

  const readFullLabel =
    language === 'bn'
      ? 'সম্পূর্ণ পড়ুন'
      : language === 'ar'
        ? 'اقرأ كاملًا'
        : 'Read full';

  const shuffleLabel =
    language === 'bn'
      ? 'শাফল'
      : language === 'ar'
        ? 'تبديل'
        : 'Shuffle';

  const browseAllLabel =
    language === 'bn'
      ? 'আরও হাদিস'
      : language === 'ar'
        ? 'تصفح الحديث'
        : 'Browse Hadith';

  const todayLabel =
    language === 'bn' ? 'আজকের' : language === 'ar' ? 'اليوم' : 'Today';

  const bookmarkId = hadith ? `hadith:${hadith.collectionId}:${hadith.hadithNumber}` : '';
  const saved = bookmarkId ? isBookmarked(bookmarkId) : false;

  const copyText = async (full = false) => {
    if (!hadith) return;
    const lines = [`${hadith.collectionName} #${hadith.hadithNumber}`];
    if (hadith.textArabic) lines.push(hadith.textArabic);
    if (full) {
      if (hadith.textEnglish) lines.push(hadith.textEnglish);
      if (hadith.textBangla) lines.push(hadith.textBangla);
      if (hadith.grades.length > 0) {
        lines.push(`Grades (per source): ${hadith.grades.map((g) => `${g.name}: ${g.grade}`).join(', ')}`);
      }
    } else {
      const body = language === 'bn' && hadith.textBangla ? hadith.textBangla : hadith.textEnglish;
      if (body) lines.push(body);
    }
    try {
      await navigator.clipboard.writeText(lines.join('\n\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const displayTranslation = hadith
    ? language === 'bn' && hadith.textBangla
      ? hadith.textBangla
      : hadith.textEnglish
    : '';

  const sheetMeta = hadith ? (
    <>
      <span
        style={{
          fontSize: '0.74rem',
          fontWeight: 600,
          padding: '0.2rem 0.6rem',
          borderRadius: '9999px',
          backgroundColor: 'rgba(230,198,117,0.16)',
          color: '#f0d797',
          border: '1px solid rgba(185,154,91,0.38)',
        }}
      >
        {hadith.collectionName} #{hadith.hadithNumber}
      </span>
      {hadith.sectionNumber && (
        <span className="surah-meta-chip">Book {hadith.sectionNumber}</span>
      )}
      {hadith.grades.length > 0 ? (
        hadith.grades.map((g, idx) => (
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
        ))
      ) : (
        <span className="surah-meta-chip">Grade not provided by edition</span>
      )}
    </>
  ) : null;

  return (
    <>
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
        <div className="stack-sm" style={{ gap: '0.85rem', height: '100%' }}>
          <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.9rem', fontWeight: 700 }}>
              <Sparkles size={16} color="#e6c675" aria-hidden="true" />
              <span>{title}</span>
              {isShuffled && (
                <button
                  type="button"
                  onClick={handleResetToday}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    fontSize: '0.68rem',
                    fontWeight: 600,
                    padding: '0.14rem 0.48rem',
                    borderRadius: '9999px',
                    border: '1px solid rgba(185, 224, 198, 0.25)',
                    background: 'rgba(185, 224, 198, 0.08)',
                    color: 'var(--rc-muted)',
                  }}
                  title="Return to today's hadith"
                >
                  <RotateCcw size={10} aria-hidden="true" />
                  <span>{todayLabel}</span>
                </button>
              )}
            </div>

            {hadith && !loading && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                <span
                  style={{
                    fontSize: '0.74rem',
                    fontWeight: 600,
                    padding: '0.2rem 0.6rem',
                    borderRadius: '9999px',
                    backgroundColor: 'rgba(230,198,117,0.16)',
                    color: '#f0d797',
                    border: '1px solid rgba(185,154,91,0.38)',
                  }}
                >
                  {hadith.collectionName} #{hadith.hadithNumber}
                </span>
                {hadith.grades.length > 0 && (
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      padding: '0.2rem 0.55rem',
                      borderRadius: '9999px',
                      backgroundColor: 'rgba(99,207,145,0.16)',
                      color: '#8ce0ad',
                    }}
                  >
                    {hadith.grades[0].grade}
                  </span>
                )}
              </div>
            )}
          </div>

          {loading && (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <QuranLoader compact label={language === 'bn' ? 'হাদিস লোড হচ্ছে…' : 'Loading Hadith…'} />
            </div>
          )}

          {error && !loading && (
            <div className="stack-sm" style={{ flex: 1, justifyContent: 'center' }}>
              <span style={{ fontSize: '0.86rem', color: 'var(--rc-muted)' }}>{error}</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => void load(activeNumber)}
                  style={{ minHeight: '2.1rem', padding: '0 0.85rem' }}
                >
                  <RefreshCw size={14} aria-hidden="true" />
                  <span>Retry</span>
                </button>
                <button
                  type="button"
                  className="rc-icon-btn"
                  onClick={handleShuffle}
                  style={{ height: '2.1rem', padding: '0 0.75rem' }}
                >
                  <Shuffle size={14} aria-hidden="true" />
                  <span>{shuffleLabel}</span>
                </button>
              </div>
            </div>
          )}

          {hadith && !loading && (
            <>
              {hadith.textArabic && (
                <p
                  className="arabic-text"
                  style={{
                    margin: 0,
                    fontSize: 'calc(1.18rem * var(--arabic-scale))',
                    lineHeight: 1.85,
                    color: 'var(--rc-ink)',
                  }}
                >
                  {hadith.textArabic.length > 220
                    ? `${hadith.textArabic.slice(0, 220)}…`
                    : hadith.textArabic}
                </p>
              )}

              {displayTranslation && (
                <p
                  style={{
                    margin: 0,
                    fontSize: '0.92rem',
                    lineHeight: 1.65,
                    color: 'var(--rc-ink)',
                    fontFamily: language === 'bn' ? 'var(--font-bengali)' : 'var(--font-sans)',
                  }}
                >
                  {displayTranslation.length > 260
                    ? `${displayTranslation.slice(0, 260)}…`
                    : displayTranslation}
                </p>
              )}

              <div
                className="row-between"
                style={{
                  marginTop: 'auto',
                  paddingTop: '0.7rem',
                  borderTop: '1px solid rgba(214,232,213,0.14)',
                  flexWrap: 'wrap',
                  gap: '0.5rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="rc-icon-btn"
                    onClick={() =>
                      toggleBookmark({
                        id: bookmarkId,
                        type: 'hadith',
                        sourceId: hadith.sourceId,
                        reference: `${hadith.collectionName} #${hadith.hadithNumber}`,
                        label: `${hadith.collectionName} #${hadith.hadithNumber}`,
                        preview: displayTranslation.slice(0, 140),
                        route: `/hadith?collection=${encodeURIComponent(hadith.collectionId)}&number=${hadith.hadithNumber}`,
                        content: {
                          textArabic: hadith.textArabic,
                          textEnglish: hadith.textEnglish,
                          textBangla: hadith.textBangla,
                          collectionId: hadith.collectionId,
                          collectionName: hadith.collectionName,
                          hadithNumber: hadith.hadithNumber,
                          sectionNumber: hadith.sectionNumber,
                          grades: hadith.grades,
                          sourceNote: 'Source: fawazahmed0/hadith-api (via jsDelivr CDN). Grading can differ between scholars and editions; Wird displays only what the edition supplies.',
                        },
                      })
                    }
                    aria-label={saved ? 'Remove bookmark' : 'Save hadith'}
                    style={{ color: saved ? '#e6c675' : undefined }}
                  >
                    {saved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
                  </button>
                  <button
                    type="button"
                    className="rc-icon-btn"
                    onClick={() => void copyText(false)}
                    aria-label="Copy hadith"
                    style={{ color: copied ? '#63cf91' : undefined }}
                  >
                    {copied ? <Check size={15} /> : <Copy size={15} />}
                  </button>
                  <button
                    type="button"
                    className={`rc-icon-btn${isShuffling ? ' rc-icon-btn--spin' : ''}`}
                    onClick={handleShuffle}
                    disabled={loading}
                    aria-label="Shuffle to another hadith"
                    style={{ padding: '0 0.7rem' }}
                  >
                    <Shuffle size={14} aria-hidden="true" />
                    <span>{shuffleLabel}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setSheetOpen(true)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    fontSize: '0.84rem',
                    fontWeight: 700,
                    color: '#f0d797',
                    background: 'rgba(230, 198, 117, 0.14)',
                    border: '1px solid rgba(230, 198, 117, 0.36)',
                    borderRadius: '9999px',
                    padding: '0.38rem 0.85rem',
                  }}
                >
                  <BookOpen size={14} aria-hidden="true" />
                  <span>{readFullLabel}</span>
                </button>
              </div>
            </>
          )}
        </div>
      </ReflectiveCard>

      <BottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        ariaLabel={title}
        title={
          <>
            <Sparkles size={16} color="#e6c675" aria-hidden="true" />
            <span>{title}</span>
          </>
        }
        headerMeta={sheetMeta}
        footer={
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
              {hadith && (
                <>
                  <button
                    type="button"
                    className="rc-icon-btn"
                    onClick={() =>
                      toggleBookmark({
                        id: bookmarkId,
                        type: 'hadith',
                        sourceId: hadith.sourceId,
                        reference: `${hadith.collectionName} #${hadith.hadithNumber}`,
                        label: `${hadith.collectionName} #${hadith.hadithNumber}`,
                        preview: displayTranslation.slice(0, 140),
                        route: `/hadith?collection=${encodeURIComponent(hadith.collectionId)}&number=${hadith.hadithNumber}`,
                        content: {
                          textArabic: hadith.textArabic,
                          textEnglish: hadith.textEnglish,
                          textBangla: hadith.textBangla,
                          collectionId: hadith.collectionId,
                          collectionName: hadith.collectionName,
                          hadithNumber: hadith.hadithNumber,
                          sectionNumber: hadith.sectionNumber,
                          grades: hadith.grades,
                          sourceNote: 'Source: fawazahmed0/hadith-api (via jsDelivr CDN). Grading can differ between scholars and editions; Wird displays only what the edition supplies.',
                        },
                      })
                    }
                    aria-label={saved ? 'Remove bookmark' : 'Save hadith'}
                    style={{ color: saved ? '#e6c675' : undefined }}
                  >
                    {saved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
                  </button>
                  <button
                    type="button"
                    className="rc-icon-btn"
                    onClick={() => void copyText(true)}
                    aria-label="Copy full hadith"
                    style={{ color: copied ? '#63cf91' : undefined }}
                  >
                    {copied ? <Check size={15} /> : <Copy size={15} />}
                  </button>
                </>
              )}
              <button
                type="button"
                className={`rc-icon-btn${isShuffling ? ' rc-icon-btn--spin' : ''}`}
                onClick={handleShuffle}
                disabled={loading}
                aria-label="Shuffle to another hadith"
                style={{ padding: '0 0.78rem' }}
              >
                <Shuffle size={14} aria-hidden="true" />
                <span>{shuffleLabel}</span>
              </button>
            </div>

            <Link
              to="/hadith"
              onClick={() => setSheetOpen(false)}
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
              <span>{browseAllLabel}</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </>
        }
      >
        {loading && (
          <div style={{ padding: '2rem 0', display: 'flex', justifyContent: 'center' }}>
            <QuranLoader compact label={language === 'bn' ? 'হাদিস লোড হচ্ছে…' : 'Loading Hadith…'} />
          </div>
        )}

        {error && !loading && (
          <div className="stack-sm">
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'rgba(222, 238, 226, 0.8)' }}>{error}</p>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => void load(activeNumber)}
                style={{ minHeight: '2.2rem', padding: '0 0.9rem' }}
              >
                <RefreshCw size={14} aria-hidden="true" />
                <span>Retry</span>
              </button>
              <button
                type="button"
                className="rc-icon-btn"
                onClick={handleShuffle}
                style={{ height: '2.2rem', padding: '0 0.85rem' }}
              >
                <Shuffle size={14} aria-hidden="true" />
                <span>{shuffleLabel}</span>
              </button>
            </div>
          </div>
        )}

        {hadith && !loading && (
          <>
            {hadith.textArabic && (
              <p
                className="arabic-text"
                style={{
                  margin: 0,
                  fontSize: 'calc(1.38rem * var(--arabic-scale))',
                  lineHeight: 2.05,
                  color: '#f4f7f2',
                }}
              >
                {hadith.textArabic}
              </p>
            )}

            <div className="islamic-divider" aria-hidden="true">
              <span style={{ fontSize: '0.7rem' }}>✦</span>
            </div>

            {hadith.textEnglish && (
              <div className="stack-sm" style={{ gap: '0.35rem' }}>
                <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#e6c675', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                  English
                </span>
                <p style={{ margin: 0, fontSize: '0.98rem', lineHeight: 1.72, color: '#eef4ef' }}>
                  {hadith.textEnglish}
                </p>
              </div>
            )}

            {hadith.textBangla && (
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
                  {hadith.textBangla}
                </p>
              </div>
            )}

            <p style={{ margin: 0, fontSize: '0.78rem', lineHeight: 1.55, color: 'rgba(222, 238, 226, 0.6)' }}>
              Source: fawazahmed0/hadith-api (via jsDelivr CDN). Grading can differ between scholars and editions; Wird displays only what the edition supplies.
            </p>
          </>
        )}
      </BottomSheet>
    </>
  );
}
