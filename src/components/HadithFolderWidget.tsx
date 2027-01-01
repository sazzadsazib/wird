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
import { QuranLoader } from './QuranLoader';
import { ShareCardButton } from './ShareCardButton';
import { Folder } from './reactbits/Folder';
import type { HadithItem } from '../domain/types';
import { useI18n } from '../i18n/I18nProvider';
import { fetchHadith } from '../services/hadithApi';
import { usePreferences } from '../storage/PreferencesProvider';

// Verified Sahih al-Bukhari hadith numbers (never fabricated text).
const HADITH_POOL = [
  1, 2, 6, 8, 9, 10, 11, 13, 16, 20, 26, 28, 36, 40, 46, 52, 56, 62, 68, 71, 79,
  84, 90, 96, 104, 111, 125, 134, 146, 152,
];

function pickRandomThree(): number[] {
  const copy = [...HADITH_POOL];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, 3);
}

export function HadithFolderWidget() {
  const { language } = useI18n();
  const { isBookmarked, toggleBookmark } = usePreferences();

  const [numbers, setNumbers] = useState<number[]>(() => pickRandomThree());
  const [hadiths, setHadiths] = useState<HadithItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [folderOpen, setFolderOpen] = useState(false);
  const [selected, setSelected] = useState<HadithItem | null>(null);
  const [copied, setCopied] = useState(false);

  const loadThree = async (nums: number[]) => {
    setLoading(true);
    try {
      const results = await Promise.allSettled(nums.map((n) => fetchHadith('bukhari', n)));
      const loaded: HadithItem[] = [];
      for (const r of results) {
        if (r.status === 'fulfilled') loaded.push(r.value.data);
      }
      setHadiths(loaded);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadThree(numbers);
  }, [numbers]);

  const shuffle = () => {
    setSelected(null);
    setFolderOpen(false);
    setNumbers(pickRandomThree());
  };

  const title =
    language === 'bn'
      ? '৩টি নির্বাচিত হাদিস ফোল্ডার'
      : language === 'ar'
        ? 'مجلد الأحاديث العشوائية'
        : 'Random Hadith Folder';

  const subtitle =
    language === 'bn'
      ? 'ফোল্ডারে ক্লিক করে খুলুন এবং যেকোনো কার্ডে ট্যাপ করে পূর্ণ হাদিস পড়ুন।'
      : language === 'ar'
        ? 'انقر لفتح المجلد ثم اختر أي بطاقة لقراءة الحديث كاملًا.'
        : 'Tap the folder to open, then pick any card to read the full verified hadith.';

  const folderItems = hadiths.map((h) => {
    const preview =
      language === 'bn' && h.textBangla ? h.textBangla : h.textEnglish || h.textArabic;
    return {
      title: `Bukhari #${h.hadithNumber}`,
      description: preview.slice(0, 95),
    };
  });

  const selectedText = selected
    ? language === 'bn' && selected.textBangla
      ? selected.textBangla
      : selected.textEnglish
    : '';
  const bookmarkId = selected ? `hadith:${selected.collectionId}:${selected.hadithNumber}` : '';
  const saved = bookmarkId ? isBookmarked(bookmarkId) : false;

  const copySelected = async () => {
    if (!selected) return;
    const text = [
      selected.textArabic,
      selectedText,
      `— ${selected.collectionName} #${selected.hadithNumber}`,
    ]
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
          <span>{language === 'bn' ? 'নতুন ৩টি নিন' : 'Shuffle 3'}</span>
        </button>
      </div>

      <div
        style={{
          minHeight: '270px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: folderOpen ? '4.5rem' : '1rem',
          paddingBottom: '1rem',
          transition: 'padding-top 300ms ease',
        }}
      >
        {loading ? (
          <QuranLoader
            compact
            label={language === 'bn' ? '৩টি হাদিস লোড হচ্ছে…' : 'Loading 3 random hadiths…'}
          />
        ) : hadiths.length === 0 ? (
          <div className="stack-sm" style={{ alignItems: 'center' }}>
            <span className="field-hint">Unable to load hadiths right now. Check connection and shuffle.</span>
            <button type="button" className="btn btn-secondary" onClick={shuffle}>
              <Shuffle size={14} aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        ) : (
          <Folder
            mode="flap"
            variant="glass"
            layout="spread"
            color="#1e6f4c"
            paperColor="#f7f5ef"
            label={language === 'bn' ? 'হাদিস' : 'Hadiths'}
            items={folderItems}
            open={folderOpen}
            onOpenChange={setFolderOpen}
            zoomOnClick={false}
            draggable={true}
            size={1.08}
            theme="dark"
            onItemClick={(_item, idx) => {
              const target = hadiths[idx];
              if (target) setSelected(target);
            }}
          />
        )}
      </div>

      {/* Selected Hadith Reader Modal */}
      {selected && (
        <div
          className="nav-sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`${selected.collectionName} #${selected.hadithNumber}`}
          onClick={() => setSelected(null)}
          style={{ alignItems: 'center' }}
        >
          <div
            className="nav-sheet stack-md"
            style={{ maxWidth: '40rem', maxHeight: '85dvh', overflowY: 'auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
                <span className="badge badge-gold">
                  {selected.collectionName} #{selected.hadithNumber}
                </span>
                {selected.grades.length > 0 && (
                  <span className="badge">{selected.grades[0].grade}</span>
                )}
              </div>

              <button
                type="button"
                className="btn btn-ghost"
                style={{ minHeight: '2.1rem', padding: '0 0.5rem' }}
                onClick={() => setSelected(null)}
                aria-label="Close hadith"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            {selected.textArabic && (
              <p className="arabic-text" style={{ margin: 0, color: '#f7f5ef' }}>
                {selected.textArabic}
              </p>
            )}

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
                      type: 'hadith',
                      sourceId: selected.sourceId,
                      reference: `${selected.collectionName} #${selected.hadithNumber}`,
                      label: `${selected.collectionName} #${selected.hadithNumber}`,
                      preview: selectedText.slice(0, 140),
                      route: `/hadith?collection=${encodeURIComponent(selected.collectionId)}&number=${selected.hadithNumber}`,
                    })
                  }
                  aria-label={saved ? 'Remove bookmark' : 'Save hadith'}
                >
                  {saved ? <BookmarkCheck size={16} color="var(--accent-gold)" /> : <Bookmark size={16} />}
                </button>
                <ShareCardButton
                  arabic={selected.textArabic}
                  translation={selectedText}
                  reference={`${selected.collectionName} #${selected.hadithNumber}`}
                />
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ minHeight: '2.1rem', padding: '0 0.5rem' }}
                  onClick={() => void copySelected()}
                  aria-label="Copy hadith"
                >
                  {copied ? <Check size={16} color="var(--accent-primary)" /> : <Copy size={16} />}
                </button>
              </div>

              <Link
                to={`/hadith?collection=${encodeURIComponent(selected.collectionId)}&number=${selected.hadithNumber}`}
                className="btn btn-primary"
                style={{ minHeight: '2.2rem', borderRadius: '9999px' }}
                onClick={() => setSelected(null)}
              >
                <span>Open in Hadith reader</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
