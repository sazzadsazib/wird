import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  RefreshCw,
} from 'lucide-react';
import { QuranLoader } from '../components/QuranLoader';
import { ErrorNotice } from '../components/StateViews';
import { AnimatedContent } from '../components/reactbits/AnimatedContent';
import { BlurText } from '../components/reactbits/BlurText';
import type { HadithItem } from '../domain/types';
import { useI18n } from '../i18n/I18nProvider';
import { fetchHadith, HADITH_COLLECTIONS } from '../services/hadithApi';
import { usePreferences } from '../storage/PreferencesProvider';

export function HadithPage() {
  const { t } = useI18n();
  const { isBookmarked, toggleBookmark } = usePreferences();

  const [collectionId, setCollectionId] = useState(HADITH_COLLECTIONS[0].id);
  const [hadithNumber, setHadithNumber] = useState(1);
  const [inputNum, setInputNum] = useState('1');
  const [item, setItem] = useState<HadithItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fromCache, setFromCache] = useState(false);
  const [copied, setCopied] = useState(false);

  const load = async (col: string, num: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchHadith(col, num);
      setItem(res.data);
      setFromCache(res.fromCache);
    } catch (err) {
      setItem(null);
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load hadith. Please check your connection and retry.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load(collectionId, hadithNumber);
  }, [collectionId, hadithNumber]);

  const jumpTo = (num: number) => {
    const safe = Math.max(1, num);
    setHadithNumber(safe);
    setInputNum(String(safe));
  };

  const copyHadith = async () => {
    if (!item) return;
    const gradeText =
      item.grades.length > 0
        ? `Grades (per source): ${item.grades.map((g) => `${g.name}: ${g.grade}`).join(', ')}`
        : 'Grade: Not provided by this edition';
    const lines = [
      `${item.collectionName} #${item.hadithNumber}`,
      item.textArabic,
      item.textEnglish,
      item.textBangla,
      gradeText,
    ].filter(Boolean);
    try {
      await navigator.clipboard.writeText(lines.join('\n\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const bookmarkId = `hadith:${collectionId}:${hadithNumber}`;
  const saved = isBookmarked(bookmarkId);

  return (
    <>
      <div className="stack-sm">
        <Link to="/explore" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem' }}>
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{t.nav.explore}</span>
        </Link>
        <div className="row-between" style={{ flexWrap: 'wrap' }}>
          <div className="page-header">
            <h1 className="page-title">
              <BlurText text={t.explore.hadithTitle} />
            </h1>
            <p className="page-subtitle">
              Arabic, English &amp; Bangla editions with source-supplied grading only.
            </p>
          </div>
          {fromCache && <span className="badge">Cached offline</span>}
        </div>
      </div>

      {/* Controls */}
      <section className="card stack-md">
        <div className="grid-2">
          <div>
            <label className="field-label" htmlFor="hadith-collection">
              Collection
            </label>
            <select
              id="hadith-collection"
              className="select"
              value={collectionId}
              onChange={(e) => {
                setCollectionId(e.target.value);
                jumpTo(1);
              }}
            >
              {HADITH_COLLECTIONS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.arabicName})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="field-label" htmlFor="hadith-number">
              Hadith number
            </label>
            <form
              style={{ display: 'flex', gap: '0.5rem' }}
              onSubmit={(e) => {
                e.preventDefault();
                const parsed = Number.parseInt(inputNum, 10);
                if (!Number.isNaN(parsed) && parsed > 0) {
                  jumpTo(parsed);
                }
              }}
            >
              <input
                id="hadith-number"
                type="number"
                min={1}
                className="input"
                value={inputNum}
                onChange={(e) => setInputNum(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">
                Go
              </button>
            </form>
          </div>
        </div>

        <div className="row-between">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={hadithNumber <= 1}
            onClick={() => jumpTo(hadithNumber - 1)}
          >
            <ChevronLeft size={16} aria-hidden="true" />
            <span>Previous</span>
          </button>
          <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
            #{hadithNumber}
          </span>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => jumpTo(hadithNumber + 1)}
          >
            <span>Next</span>
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      </section>

      {loading && <QuranLoader />}

      {error && (
        <div className="stack-sm">
          <ErrorNotice message={error} />
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => void load(collectionId, hadithNumber)}
            style={{ alignSelf: 'flex-start' }}
          >
            <RefreshCw size={15} aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {!loading && item && (
        <AnimatedContent key={`${item.collectionId}-${item.hadithNumber}`}>
        <article className="card stack-md">
          <div className="row-between" style={{ flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
              <span className="badge">
                {item.collectionName} #{item.hadithNumber}
              </span>
              {item.sectionNumber && <span className="badge">Book {item.sectionNumber}</span>}
              {item.grades.length > 0 ? (
                item.grades.map((g, idx) => (
                  <span key={`${g.name}-${idx}`} className="badge badge-gold">
                    {g.grade} ({g.name})
                  </span>
                ))
              ) : (
                <span className="badge" style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}>
                  Grade not provided by edition
                </span>
              )}
            </div>

            <div style={{ display: 'flex', gap: '0.25rem' }}>
              <button
                type="button"
                className="btn btn-ghost"
                style={{ minHeight: '2.1rem', padding: '0 0.5rem' }}
                onClick={() =>
                  toggleBookmark({
                    id: bookmarkId,
                    type: 'hadith',
                    sourceId: item.sourceId,
                    reference: `${item.collectionName} #${item.hadithNumber}`,
                    label: `${item.collectionName} #${item.hadithNumber}`,
                    preview: (item.textEnglish || item.textBangla).slice(0, 140),
                    route: '/hadith',
                  })
                }
                aria-label={saved ? 'Remove bookmark' : 'Save hadith'}
              >
                {saved ? <BookmarkCheck size={16} color="var(--accent-gold)" /> : <Bookmark size={16} />}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                style={{ minHeight: '2.1rem', padding: '0 0.5rem' }}
                onClick={() => void copyHadith()}
                aria-label="Copy hadith"
              >
                {copied ? <Check size={16} color="var(--accent-primary)" /> : <Copy size={16} />}
              </button>
            </div>
          </div>

          {item.textArabic && (
            <p className="arabic-text" style={{ margin: 0 }}>
              {item.textArabic}
            </p>
          )}

          {item.textEnglish && (
            <p style={{ margin: 0, fontSize: '0.97rem', color: 'var(--text-primary)' }}>
              {item.textEnglish}
            </p>
          )}

          {item.textBangla && (
            <p
              style={{
                margin: 0,
                fontSize: '0.97rem',
                fontFamily: 'var(--font-bengali)',
                color: 'var(--text-primary)',
                lineHeight: 1.75,
              }}
            >
              {item.textBangla}
            </p>
          )}

          <p className="field-hint" style={{ margin: 0 }}>
            Source: fawazahmed0/hadith-api (via jsDelivr CDN). Grading can differ between scholars and editions; Wird displays only what the edition supplies.
          </p>
        </article>
        </AnimatedContent>
      )}
    </>
  );
}
