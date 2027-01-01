import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  Copy,
  Shuffle,
  X,
} from 'lucide-react';
import { QURANIC_DUA_REFS } from '../domain/duaCatalog';
import type { DuaDetail, DuaReferenceItem } from '../domain/types';
import { useI18n } from '../i18n/I18nProvider';
import { fetchDuaDetail } from '../services/quranApi';
import { usePreferences } from '../storage/PreferencesProvider';
import { QuranLoader } from './QuranLoader';
import { ShareCardButton } from './ShareCardButton';
import { CircleGallery } from './reactbits/CircleGallery';

function pickRandomSix(): DuaReferenceItem[] {
  const copy = [...QURANIC_DUA_REFS];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, 6);
}

export function QuranVerseCircleWidget() {
  const { language } = useI18n();
  const { isBookmarked, toggleBookmark } = usePreferences();

  const [refs, setRefs] = useState<DuaReferenceItem[]>(() => pickRandomSix());
  const [verses, setVerses] = useState<DuaDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<DuaDetail | null>(null);
  const [copied, setCopied] = useState(false);

  const loadSix = async (list: DuaReferenceItem[]) => {
    setLoading(true);
    try {
      const results = await Promise.allSettled(list.map((r) => fetchDuaDetail(r)));
      const loaded: DuaDetail[] = [];
      for (const r of results) {
        if (r.status === 'fulfilled') loaded.push(r.value.data);
      }
      setVerses(loaded);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadSix(refs);
  }, [refs]);

  const shuffle = () => {
    setSelected(null);
    setRefs(pickRandomSix());
  };

  const title =
    language === 'bn'
      ? 'কুরআনের আয়াত গ্যালারি'
      : language === 'ar'
        ? 'معرض آيات القرآن'
        : 'Random Quran Verses';

  const subtitle =
    language === 'bn'
      ? 'ঘোরাতে ড্র্যাগ করুন এবং যেকোনো আয়াতে ক্লিক করে সম্পূর্ণ পড়ুন।'
      : language === 'ar'
        ? 'اسحب للتدوير واضغط على أي آية لقراءتها كاملة.'
        : 'Drag to spin the circle and tap any card to read the verse with reference.';

  const galleryItems = verses.map((v) => {
    const cardText =
      language === 'bn'
        ? v.textBangla || v.textEnglish || v.textArabic
        : language === 'ar'
          ? v.textArabic
          : v.textEnglish || v.textArabic;

    return {
      id: v.id,
      content: (
        <>
          <span
            style={{
              fontSize: '0.62rem',
              fontWeight: 700,
              color: '#e6c675',
              letterSpacing: '0.02em',
            }}
          >
            {v.surah}:{v.ayah}
          </span>
          <span
            className={language === 'ar' ? 'arabic-inline' : undefined}
            style={{
              fontSize: language === 'ar' ? '0.9rem' : '0.64rem',
              lineHeight: language === 'ar' ? 1.45 : 1.38,
              color: '#f7f5ef',
              fontFamily:
                language === 'bn'
                  ? 'var(--font-bengali)'
                  : language === 'ar'
                    ? 'var(--font-arabic)'
                    : 'var(--font-sans)',
              display: '-webkit-box',
              WebkitLineClamp: 4,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {cardText}
          </span>
          <span
            style={{
              fontSize: '0.6rem',
              color: 'rgba(214, 232, 213, 0.78)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              width: '100%',
            }}
          >
            {v.referenceLabel.replace(/^Surah\s+/i, '')}
          </span>
        </>
      ),
    };
  });

  const selectedText = selected
    ? language === 'bn' && selected.textBangla
      ? selected.textBangla
      : selected.textEnglish
    : '';
  const bookmarkId = selected ? `quran:${selected.surah}:${selected.ayah}` : '';
  const saved = bookmarkId ? isBookmarked(bookmarkId) : false;

  const copySelected = async () => {
    if (!selected) return;
    const text = [selected.textArabic, selectedText, `— ${selected.referenceLabel}`]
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

  return (
    <section
      className="card stack-md"
      style={{
        padding: '1.5rem 1.4rem',
        background:
          'linear-gradient(155deg, rgba(11, 35, 25, 0.92) 0%, rgba(7, 24, 17, 0.95) 100%)',
        border: '1px solid rgba(185, 154, 91, 0.24)',
        height: '100%',
      }}
    >
      <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
        <div className="stack-sm" style={{ gap: '0.15rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 700 }}>{title}</h2>
          <p className="field-hint" style={{ margin: 0 }}>
            {subtitle}
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          style={{ minHeight: '2.25rem', borderRadius: '9999px' }}
          onClick={shuffle}
          disabled={loading}
        >
          <Shuffle size={14} aria-hidden="true" />
          <span>{language === 'bn' ? 'নতুন আয়াত' : 'Shuffle'}</span>
        </button>
      </div>

      <div
        style={{
          minHeight: '270px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {loading ? (
          <QuranLoader
            compact
            label={language === 'bn' ? 'আয়াত লোড হচ্ছে…' : 'Loading verses…'}
          />
        ) : verses.length === 0 ? (
          <div className="stack-sm" style={{ alignItems: 'center' }}>
            <span className="field-hint">Unable to load verses right now. Check connection and shuffle.</span>
            <button type="button" className="btn btn-secondary" onClick={shuffle}>
              <Shuffle size={14} aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        ) : (
          <CircleGallery
            items={galleryItems}
            radius={118}
            cardWidth={102}
            cardHeight={124}
            onItemClick={(idx) => {
              const target = verses[idx];
              if (target) setSelected(target);
            }}
          />
        )}
      </div>

      {/* Selected Verse Reader Modal */}
      {selected && (
        <div
          className="nav-sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={selected.referenceLabel}
          onClick={() => setSelected(null)}
          style={{ alignItems: 'center' }}
        >
          <div
            className="nav-sheet stack-md"
            style={{ maxWidth: '40rem', maxHeight: '85dvh', overflowY: 'auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
              <span className="badge badge-gold">{selected.referenceLabel}</span>
              <button
                type="button"
                className="btn btn-ghost"
                style={{ minHeight: '2.1rem', padding: '0 0.5rem' }}
                onClick={() => setSelected(null)}
                aria-label="Close verse"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <p className="arabic-text" style={{ margin: 0, color: '#f7f5ef' }}>
              {selected.textArabic}
            </p>

            {selectedText && (
              <p
                style={{
                  margin: 0,
                  fontSize: '0.98rem',
                  lineHeight: 1.75,
                  color: 'var(--text-primary)',
                  fontFamily: language === 'bn' ? 'var(--font-bengali)' : 'var(--font-sans)',
                }}
              >
                {selectedText}
              </p>
            )}

            <div
              className="row-between"
              style={{
                paddingTop: '0.75rem',
                borderTop: '1px solid var(--border-subtle)',
                flexWrap: 'wrap',
                gap: '0.5rem',
              }}
            >
              <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ minHeight: '2.1rem', padding: '0 0.5rem' }}
                  onClick={() =>
                    toggleBookmark({
                      id: bookmarkId,
                      type: 'quran',
                      sourceId: selected.sourceId,
                      reference: selected.referenceLabel,
                      label: selected.titleEn,
                      preview: selectedText.slice(0, 140),
                      route: `/quran/${selected.surah}`,
                    })
                  }
                  aria-label={saved ? 'Remove bookmark' : 'Save verse'}
                >
                  {saved ? <BookmarkCheck size={16} color="var(--accent-gold)" /> : <Bookmark size={16} />}
                </button>
                <ShareCardButton
                  arabic={selected.textArabic}
                  translation={selectedText}
                  reference={selected.referenceLabel}
                />
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ minHeight: '2.1rem', padding: '0 0.5rem' }}
                  onClick={() => void copySelected()}
                  aria-label="Copy verse"
                >
                  {copied ? <Check size={16} color="var(--accent-primary)" /> : <Copy size={16} />}
                </button>
              </div>

              <Link
                to={`/quran/${selected.surah}`}
                className="btn btn-primary"
                style={{ minHeight: '2.2rem', borderRadius: '9999px' }}
                onClick={() => setSelected(null)}
              >
                <span>Open Surah</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
