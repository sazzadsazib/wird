import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, BookmarkCheck, Check, Copy, RefreshCw, Sparkles } from 'lucide-react';
import { QuranLoader } from './QuranLoader';
import { ReflectiveCard } from './reactbits/ReflectiveCard';
import type { HadithItem } from '../domain/types';
import { useI18n } from '../i18n/I18nProvider';
import { fetchHadith } from '../services/hadithApi';
import { usePreferences } from '../storage/PreferencesProvider';

// Deterministic daily rotation of verified Sahih al-Bukhari hadith numbers (no fabricated text).
const DAILY_POOL = [1, 2, 6, 8, 10, 11, 13, 16, 20, 26, 28, 36, 40, 46, 52, 56, 62, 68, 71, 79];

function getTodayHadithNumber(): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now.getTime() - start.getTime()) / 86400000);
  return DAILY_POOL[dayOfYear % DAILY_POOL.length];
}

export function HadithOfDayCard() {
  const { language } = useI18n();
  const { isBookmarked, toggleBookmark } = usePreferences();
  const [hadith, setHadith] = useState<HadithItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const todayNumber = getTodayHadithNumber();

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const timeoutPromise = new Promise<never>((_, reject) =>
        window.setTimeout(() => reject(new Error('Request timed out. Tap Retry to try again.')), 10000)
      );
      const res = await Promise.race([fetchHadith('bukhari', todayNumber), timeoutPromise]);
      setHadith(res.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load Hadith of the Day while offline.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [todayNumber]);

  const title =
    language === 'bn'
      ? 'আজকের হাদিস'
      : language === 'ar'
        ? 'حديث اليوم'
        : 'Hadith of the Day';

  const readMore =
    language === 'bn'
      ? 'আরও হাদিস পড়ুন'
      : language === 'ar'
        ? 'تصفح الحديث'
        : 'Browse Hadith';

  const bookmarkId = hadith ? `hadith:${hadith.collectionId}:${hadith.hadithNumber}` : '';
  const saved = bookmarkId ? isBookmarked(bookmarkId) : false;

  const copyText = async () => {
    if (!hadith) return;
    const body = language === 'bn' && hadith.textBangla ? hadith.textBangla : hadith.textEnglish;
    const text = [hadith.textArabic, body, `— ${hadith.collectionName} #${hadith.hadithNumber}`]
      .filter(Boolean)
      .join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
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

  return (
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
          </div>

          {hadith && (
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
            <button
              type="button"
              className="btn btn-secondary"
              onClick={load}
              style={{ minHeight: '2.1rem', padding: '0 0.85rem', alignSelf: 'flex-start' }}
            >
              <RefreshCw size={14} aria-hidden="true" />
              <span>Retry</span>
            </button>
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
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <button
                  type="button"
                  onClick={() =>
                    toggleBookmark({
                      id: bookmarkId,
                      type: 'hadith',
                      sourceId: hadith.sourceId,
                      reference: `${hadith.collectionName} #${hadith.hadithNumber}`,
                      label: `${hadith.collectionName} #${hadith.hadithNumber}`,
                      preview: displayTranslation.slice(0, 140),
                      route: '/hadith',
                    })
                  }
                  aria-label={saved ? 'Remove bookmark' : 'Save hadith'}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '2.05rem',
                    height: '2.05rem',
                    borderRadius: '0.6rem',
                    border: '1px solid var(--rc-rim)',
                    background: 'transparent',
                    color: saved ? '#e6c675' : 'var(--rc-muted)',
                  }}
                >
                  {saved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
                </button>
                <button
                  type="button"
                  onClick={() => void copyText()}
                  aria-label="Copy hadith"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '2.05rem',
                    height: '2.05rem',
                    borderRadius: '0.6rem',
                    border: '1px solid var(--rc-rim)',
                    background: 'transparent',
                    color: copied ? '#63cf91' : 'var(--rc-muted)',
                  }}
                >
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                </button>
              </div>

              <Link
                to="/hadith"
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
                <span>{readMore}</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </>
        )}
      </div>
    </ReflectiveCard>
  );
}
