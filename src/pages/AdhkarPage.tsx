import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Moon, RefreshCw, RotateCcw, Sun } from 'lucide-react';
import { QuranLoader } from '../components/QuranLoader';
import { BlurText } from '../components/reactbits/BlurText';
import { ErrorNotice } from '../components/StateViews';
import type { DuaDetail, DuaReferenceItem } from '../domain/types';
import { useI18n } from '../i18n/I18nProvider';
import { fetchDuaDetail } from '../services/quranApi';

interface AdhkarItem extends DuaReferenceItem {
  period: 'morning' | 'evening' | 'both';
  suggestedCount: number;
}

/**
 * Guided Morning & Evening Adhkar built from verified Quranic verses fetched verbatim
 * from AlQuran Cloud API (zero hardcoded/fabricated Arabic text).
 */
const ADHKAR_REFS: AdhkarItem[] = [
  {
    id: 'adhkar-2-255',
    category: 'protection',
    period: 'both',
    suggestedCount: 1,
    titleEn: 'Ayat al-Kursi',
    titleBn: 'আয়াতুল কুরসি',
    titleAr: 'آية الكرسي',
    surah: 2,
    ayah: 255,
    referenceLabel: 'Surah Al-Baqarah 2:255',
  },
  {
    id: 'adhkar-112-1',
    category: 'protection',
    period: 'both',
    suggestedCount: 3,
    titleEn: 'Surah Al-Ikhlas (Opening verse reference)',
    titleBn: 'সূরা আল-ইখলাস (১ম আয়াত)',
    titleAr: 'سورة الإخلاص',
    surah: 112,
    ayah: 1,
    referenceLabel: 'Surah Al-Ikhlas 112:1 (recite full Surah in Quran reader)',
  },
  {
    id: 'adhkar-113-1',
    category: 'protection',
    period: 'both',
    suggestedCount: 3,
    titleEn: 'Surah Al-Falaq (Opening verse reference)',
    titleBn: 'সূরা আল-ফালাক (১ম আয়াত)',
    titleAr: 'سورة الفلق',
    surah: 113,
    ayah: 1,
    referenceLabel: 'Surah Al-Falaq 113:1 (recite full Surah in Quran reader)',
  },
  {
    id: 'adhkar-114-1',
    category: 'protection',
    period: 'both',
    suggestedCount: 3,
    titleEn: 'Surah An-Nas (Opening verse reference)',
    titleBn: 'সূরা আন-নাস (১ম আয়াত)',
    titleAr: 'سورة الناس',
    surah: 114,
    ayah: 1,
    referenceLabel: 'Surah An-Nas 114:1 (recite full Surah in Quran reader)',
  },
  {
    id: 'adhkar-2-286',
    category: 'forgiveness',
    period: 'evening',
    suggestedCount: 1,
    titleEn: 'Closing verse of Surah Al-Baqarah',
    titleBn: 'সূরা আল-বাকারার শেষ আয়াত',
    titleAr: 'خاتمة سورة البقرة',
    surah: 2,
    ayah: 286,
    referenceLabel: 'Surah Al-Baqarah 2:286',
  },
  {
    id: 'adhkar-9-129',
    category: 'guidance',
    period: 'morning',
    suggestedCount: 7,
    titleEn: 'Sufficient for me is Allah',
    titleBn: 'আমার জন্য আল্লাহই যথেষ্ট',
    titleAr: 'حسبي الله لا إله إلا هو',
    surah: 9,
    ayah: 129,
    referenceLabel: 'Surah At-Tawbah 9:129',
  },
];

export function AdhkarPage() {
  const { language, t } = useI18n();
  const [period, setPeriod] = useState<'morning' | 'evening'>('morning');
  const [details, setDetails] = useState<Record<string, DuaDetail>>({});
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const visible = ADHKAR_REFS.filter((item) => item.period === 'both' || item.period === period);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const results = await Promise.allSettled(visible.map((item) => fetchDuaDetail(item)));
      const map: Record<string, DuaDetail> = {};
      let failed = 0;
      for (const r of results) {
        if (r.status === 'fulfilled') map[r.value.data.id] = r.value.data;
        else failed++;
      }
      setDetails((prev) => ({ ...prev, ...map }));
      if (failed === visible.length) {
        setError('Unable to load Adhkar while offline. Please connect and retry.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period]);

  const title =
    language === 'bn'
      ? 'সকাল ও সন্ধ্যার যিকির'
      : language === 'ar'
        ? 'أذكار الصباح والمساء'
        : 'Morning & Evening Adhkar';

  return (
    <>
      <div className="stack-sm">
        <Link to="/explore" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem' }}>
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{t.nav.explore}</span>
        </Link>
        <div className="page-header">
          <h1 className="page-title">
            <BlurText text={title} />
          </h1>
          <p className="page-subtitle">
            Guided Quranic remembrance cards with built-in tap-to-count progress (fetched verbatim from AlQuran Cloud).
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <button
          type="button"
          className={`btn ${period === 'morning' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setPeriod('morning')}
        >
          <Sun size={15} aria-hidden="true" />
          <span>{language === 'bn' ? 'সকাল (সাবাহ)' : 'Morning'}</span>
        </button>
        <button
          type="button"
          className={`btn ${period === 'evening' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setPeriod('evening')}
        >
          <Moon size={15} aria-hidden="true" />
          <span>{language === 'bn' ? 'সন্ধ্যা (মাসা)' : 'Evening'}</span>
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => setCounts({})}
          style={{ marginInlineStart: 'auto' }}
        >
          <RotateCcw size={14} aria-hidden="true" />
          <span>Reset counts</span>
        </button>
      </div>

      {loading && Object.keys(details).length === 0 && <QuranLoader />}

      {error && (
        <div className="stack-sm">
          <ErrorNotice message={error} />
          <button type="button" className="btn btn-secondary" onClick={load} style={{ alignSelf: 'flex-start' }}>
            <RefreshCw size={15} aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      )}

      <div className="stack-md">
        {visible.map((item) => {
          const detail = details[item.id];
          const current = counts[item.id] ?? 0;
          const done = current >= item.suggestedCount;

          return (
            <article
              key={item.id}
              className="ayah-card stack-sm"
              style={{
                borderColor: done ? 'rgba(99, 207, 145, 0.55)' : undefined,
              }}
            >
              <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>
                    {language === 'bn' ? item.titleBn : language === 'ar' ? item.titleAr : item.titleEn}
                  </h2>
                  <Link to={`/quran/${item.surah}`} className="surah-meta-chip" style={{ marginTop: '0.3rem', textDecoration: 'none' }}>
                    {item.referenceLabel}
                  </Link>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setCounts((prev) => ({ ...prev, [item.id]: (prev[item.id] ?? 0) + 1 }))
                  }
                  className={`btn ${done ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ minHeight: '2.35rem', borderRadius: '9999px' }}
                >
                  {done && <CheckCircle2 size={15} aria-hidden="true" />}
                  <span style={{ fontVariantNumeric: 'tabular-nums' }}>
                    {current} / {item.suggestedCount}
                  </span>
                </button>
              </div>

              {detail ? (
                <>
                  <p className="arabic-text" style={{ margin: '0.35rem 0', color: '#f7f5ef' }}>
                    {detail.textArabic}
                  </p>
                  <p style={{ margin: 0, fontSize: '0.94rem', color: 'var(--text-primary)' }}>
                    {language === 'bn' ? detail.textBangla : detail.textEnglish}
                  </p>
                </>
              ) : (
                <p className="field-hint">{t.common.loading}</p>
              )}
            </article>
          );
        })}
      </div>
    </>
  );
}
