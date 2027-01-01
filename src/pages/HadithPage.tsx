import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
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
import { ShareCardButton } from '../components/ShareCardButton';
import { ErrorNotice } from '../components/StateViews';
import { AnimatedContent } from '../components/reactbits/AnimatedContent';
import { BlurText } from '../components/reactbits/BlurText';
import { ReflectiveCard } from '../components/reactbits/ReflectiveCard';
import type { HadithItem } from '../domain/types';
import { useI18n } from '../i18n/I18nProvider';
import { fetchHadith, HADITH_COLLECTIONS } from '../services/hadithApi';
import { usePreferences } from '../storage/PreferencesProvider';

export function HadithPage() {
  const { t } = useI18n();
  const { isBookmarked, toggleBookmark } = usePreferences();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialColParam = searchParams.get('collection');
  const initialCol = HADITH_COLLECTIONS.some((c) => c.id === initialColParam)
    ? (initialColParam as string)
    : HADITH_COLLECTIONS[0].id;
  const parsedNum = Number.parseInt(searchParams.get('number') ?? '', 10);
  const initialNum = !Number.isNaN(parsedNum) && parsedNum > 0 ? parsedNum : 1;

  const [collectionId, setCollectionId] = useState(initialCol);
  const [hadithNumber, setHadithNumber] = useState(initialNum);
  const [inputNum, setInputNum] = useState(String(initialNum));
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

  const jumpTo = (num: number, nextCol?: string) => {
    const safe = Math.max(1, num);
    const col = nextCol ?? collectionId;
    setHadithNumber(safe);
    setInputNum(String(safe));
    setSearchParams({ collection: col, number: String(safe) }, { replace: true });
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
                jumpTo(1, e.target.value);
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
            <article className="stack-md">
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
                    <span className="badge" style={{ backgroundColor: 'rgba(19, 52, 38, 0.72)', color: 'var(--rc-muted)' }}>
                      Grade not provided by edition
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '0.35rem' }}>
                  <button
                    type="button"
                    className="rc-icon-btn"
                    onClick={() =>
                      toggleBookmark({
                        id: bookmarkId,
                        type: 'hadith',
                        sourceId: item.sourceId,
                        reference: `${item.collectionName} #${item.hadithNumber}`,
                        label: `${item.collectionName} #${item.hadithNumber}`,
                        preview: (item.textEnglish || item.textBangla).slice(0, 140),
                        route: `/hadith?collection=${encodeURIComponent(item.collectionId)}&number=${item.hadithNumber}`,
                        content: {
                          textArabic: item.textArabic,
                          textEnglish: item.textEnglish,
                          textBangla: item.textBangla,
                          collectionId: item.collectionId,
                          collectionName: item.collectionName,
                          hadithNumber: item.hadithNumber,
                          sectionNumber: item.sectionNumber,
                          grades: item.grades,
                          sourceNote: 'Source: fawazahmed0/hadith-api (via jsDelivr CDN). Grading can differ between scholars and editions; Wird displays only what the edition supplies.',
                        },
                      })
                    }
                    aria-label={saved ? 'Remove bookmark' : 'Save hadith'}
                    style={{ color: saved ? '#e6c675' : undefined }}
                  >
                    {saved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
                  </button>
                  <ShareCardButton
                    arabic={item.textArabic}
                    translation={item.textEnglish || item.textBangla}
                    reference={`${item.collectionName} #${item.hadithNumber}`}
                  />
                  <button
                    type="button"
                    className="rc-icon-btn"
                    onClick={() => void copyHadith()}
                    aria-label="Copy hadith"
                    style={{ color: copied ? '#63cf91' : undefined }}
                  >
                    {copied ? <Check size={15} /> : <Copy size={15} />}
                  </button>
                </div>
              </div>

              {item.textArabic && (
                <p className="arabic-text" style={{ margin: 0, color: 'var(--rc-ink)' }}>
                  {item.textArabic}
                </p>
              )}

              {item.textEnglish && (
                <p style={{ margin: 0, fontSize: '0.97rem', color: 'var(--rc-ink)' }}>
                  {item.textEnglish}
                </p>
              )}

              {item.textBangla && (
                <p
                  style={{
                    margin: 0,
                    fontSize: '0.97rem',
                    fontFamily: 'var(--font-bengali)',
                    color: 'var(--rc-ink)',
                    lineHeight: 1.75,
                  }}
                >
                  {item.textBangla}
                </p>
              )}

              <p className="field-hint" style={{ margin: 0, color: 'var(--rc-muted)' }}>
                Source: fawazahmed0/hadith-api (via jsDelivr CDN). Grading can differ between scholars and editions; Wird displays only what the edition supplies.
              </p>
            </article>
          </ReflectiveCard>
        </AnimatedContent>
      )}
    </>
  );
}
