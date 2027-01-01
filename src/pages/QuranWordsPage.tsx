import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  Languages,
  Layers,
  RotateCcw,
  Search,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { BottomSheet } from '../components/BottomSheet';
import { BlurText } from '../components/reactbits/BlurText';
import { ReflectiveCard } from '../components/reactbits/ReflectiveCard';
import { SpotlightCard } from '../components/reactbits/SpotlightCard';
import {
  MOST_USED_QURAN_WORDS,
  QURAN_WORD_CATEGORIES,
  type QuranWord,
  type QuranWordCategory,
} from '../domain/quranWords';
import { useI18n } from '../i18n/I18nProvider';

const LEARNED_STORAGE_KEY = 'wird_quran_words_learned_v1';

function loadLearnedIds(): Set<string> {
  try {
    const raw = window.localStorage.getItem(LEARNED_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((v) => typeof v === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

function saveLearnedIds(ids: Set<string>): void {
  try {
    window.localStorage.setItem(LEARNED_STORAGE_KEY, JSON.stringify(Array.from(ids)));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function formatApproxCount(n: number): string {
  return `~${n.toLocaleString()}×`;
}

function shuffleArray<T>(items: T[]): T[] {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

export function QuranWordsPage() {
  const { language, t } = useI18n();
  const [learnedIds, setLearnedIds] = useState<Set<string>>(() => loadLearnedIds());
  const [category, setCategory] = useState<QuranWordCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unlearned' | 'learned'>('all');
  const [query, setQuery] = useState('');
  const [selectedWord, setSelectedWord] = useState<QuranWord | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Flashcard session state
  const [practiceOpen, setPracticeOpen] = useState(false);
  const [deck, setDeck] = useState<QuranWord[]>([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [showTranslitHint, setShowTranslitHint] = useState(true);
  const [sessionDone, setSessionDone] = useState(false);

  useEffect(() => {
    saveLearnedIds(learnedIds);
  }, [learnedIds]);

  const toggleLearned = (id: string) => {
    setLearnedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const resetProgress = () => {
    if (learnedIds.size === 0) return;
    if (!window.confirm('Reset your learned words progress?')) return;
    setLearnedIds(new Set());
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MOST_USED_QURAN_WORDS.filter((w) => {
      if (category !== 'all' && w.category !== category) return false;
      const isLearned = learnedIds.has(w.id);
      if (statusFilter === 'learned' && !isLearned) return false;
      if (statusFilter === 'unlearned' && isLearned) return false;
      if (!q) return true;
      return (
        w.arabic.includes(q) ||
        w.transliteration.toLowerCase().includes(q) ||
        w.meaningEn.toLowerCase().includes(q) ||
        w.meaningBn.toLowerCase().includes(q) ||
        w.root.toLowerCase().includes(q)
      );
    }).sort((a, b) => b.approxCount - a.approxCount);
  }, [category, statusFilter, query, learnedIds]);

  const totalCount = MOST_USED_QURAN_WORDS.length;
  const learnedCount = learnedIds.size;
  const progressPct = Math.round((learnedCount / Math.max(1, totalCount)) * 100);

  const startPractice = (shuffle: boolean) => {
    const basePool =
      filtered.length > 0
        ? filtered
        : MOST_USED_QURAN_WORDS.filter((w) => !learnedIds.has(w.id));
    const pool = basePool.length > 0 ? basePool : MOST_USED_QURAN_WORDS;
    const prepared = shuffle ? shuffleArray(pool) : pool;
    setDeck(prepared);
    setCardIndex(0);
    setRevealed(false);
    setSessionDone(false);
    setPracticeOpen(true);
  };

  const currentCard = deck[cardIndex] ?? null;

  const advanceCard = () => {
    if (cardIndex + 1 >= deck.length) {
      setSessionDone(true);
      return;
    }
    setCardIndex((i) => i + 1);
    setRevealed(false);
  };

  const markCardLearnedAndNext = () => {
    if (!currentCard) return;
    setLearnedIds((prev) => {
      const next = new Set(prev);
      next.add(currentCard.id);
      return next;
    });
    advanceCard();
  };

  const copyWord = async (w: QuranWord) => {
    const text = [
      `${w.arabic} (${w.transliteration})`,
      `English: ${w.meaningEn}`,
      `Bangla: ${w.meaningBn}`,
      `Root/Type: ${w.root} · Approx: ${formatApproxCount(w.approxCount)}`,
      `Example: Quran ${w.exampleSurah}:${w.exampleAyah}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(w.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const pageTitle =
    language === 'bn'
      ? 'কুরআনের সর্বাধিক ব্যবহৃত শব্দ'
      : language === 'ar'
        ? 'أكثر الكلمات استخدامًا في القرآن'
        : 'Most Used Words in Quran';

  const pageSubtitle =
    language === 'bn'
      ? 'দ্রুত কুরআন বোঝার জন্য সর্বাধিক ব্যবহৃত শব্দ ও অর্থ শিখুন।'
      : language === 'ar'
        ? 'تعلّم الكلمات الأكثر تكرارًا في القرآن لفهم أسرع.'
        : 'Learn the highest-frequency Quranic words and meanings to understand the Quran faster.';

  const getCategoryLabel = (cat: (typeof QURAN_WORD_CATEGORIES)[number]) =>
    language === 'bn' ? cat.labelBn : language === 'ar' ? cat.labelAr : cat.labelEn;

  return (
    <>
      <div className="stack-sm">
        <Link
          to="/explore"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem' }}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{t.nav.explore}</span>
        </Link>
        <div className="page-header">
          <h1 className="page-title">
            <BlurText text={pageTitle} />
          </h1>
          <p className="page-subtitle">{pageSubtitle}</p>
        </div>
      </div>

      {/* Shiny Reflective Progress & Flashcards Hero Card */}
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
        tiltStrength={3}
        enableTilt={true}
        intro={true}
      >
        <div className="stack-md" style={{ gap: '0.95rem' }}>
          <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
            <div className="stack-sm" style={{ gap: '0.2rem' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  color: '#e6c675',
                }}
              >
                <Languages size={15} aria-hidden="true" />
                <span>{language === 'bn' ? 'শেখার অগ্রগতি' : 'Your Learning Progress'}</span>
              </span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.55rem', flexWrap: 'wrap' }}>
                <strong style={{ fontSize: '1.65rem', color: 'var(--rc-ink)', fontVariantNumeric: 'tabular-nums' }}>
                  {learnedCount} / {totalCount}
                </strong>
                <span style={{ fontSize: '0.86rem', color: 'var(--rc-muted)' }}>
                  {language === 'bn' ? `টি শব্দ শেখা হয়েছে (${progressPct}%)` : `words learned (${progressPct}%)`}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => startPractice(false)}
                style={{ borderRadius: '9999px', minHeight: '2.45rem', padding: '0 1.05rem' }}
              >
                <Layers size={15} aria-hidden="true" />
                <span>{language === 'bn' ? 'ফ্ল্যাশকার্ড শুরু করুন' : 'Practice Flashcards'}</span>
              </button>
              <button
                type="button"
                className="rc-icon-btn"
                onClick={() => startPractice(true)}
                aria-label="Shuffle flashcards"
                style={{ height: '2.45rem', padding: '0 0.85rem', borderRadius: '9999px' }}
              >
                <Shuffle size={14} aria-hidden="true" />
                <span>{language === 'bn' ? 'শাফল' : 'Shuffle'}</span>
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          <div
            aria-hidden="true"
            style={{
              height: '7px',
              borderRadius: '9999px',
              backgroundColor: 'rgba(255,255,255,0.12)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${Math.max(learnedCount > 0 ? 4 : 0, progressPct)}%`,
                height: '100%',
                borderRadius: '9999px',
                background: 'linear-gradient(90deg, #32d583 0%, #e6c675 100%)',
                transition: 'width 420ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />
          </div>

          <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
            <p style={{ margin: 0, fontSize: '0.76rem', color: 'var(--rc-muted)', lineHeight: 1.45 }}>
              Counts (e.g. ~1,700×) are approximate classic root/lemma occurrences and vary by counting method. Tap any word card for details &amp; a Quran verse example.
            </p>
            {learnedCount > 0 && (
              <button
                type="button"
                className="rc-icon-btn"
                onClick={resetProgress}
                style={{ height: '1.9rem', padding: '0 0.65rem', fontSize: '0.74rem' }}
              >
                <RotateCcw size={12} aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </ReflectiveCard>

      {/* Search + Category & Status Filters */}
      <div className="stack-sm" style={{ gap: '0.7rem' }}>
        <div style={{ position: 'relative' }}>
          <Search
            size={17}
            aria-hidden="true"
            style={{
              position: 'absolute',
              insetInlineStart: '0.9rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-secondary)',
              pointerEvents: 'none',
            }}
          />
          <input
            type="search"
            className="input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              language === 'bn'
                ? 'আরবি, উচ্চারণ, ইংরেজি বা বাংলা অর্থ দিয়ে খুঁজুন…'
                : 'Search Arabic, transliteration, English, Bangla, or root…'
            }
            style={{ paddingInlineStart: '2.55rem', borderRadius: '0.85rem' }}
            aria-label="Search Quran words"
          />
        </div>

        <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {QURAN_WORD_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`btn ${category === cat.id ? 'btn-primary' : 'btn-secondary'}`}
                style={{ minHeight: '2.1rem', padding: '0 0.8rem', borderRadius: '9999px', fontSize: '0.8rem' }}
                onClick={() => setCategory(cat.id)}
              >
                {getCategoryLabel(cat)}
              </button>
            ))}
          </div>

          <div className="view-toggle" role="group" aria-label="Learning status filter">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'unlearned', label: 'To learn' },
                { id: 'learned', label: 'Learned' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`view-toggle-btn${statusFilter === opt.id ? ' active' : ''}`}
                style={{ minHeight: '2rem', padding: '0 0.7rem', fontSize: '0.78rem' }}
                onClick={() => setStatusFilter(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Words Grid */}
      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
          <BookOpen size={20} style={{ marginBottom: '0.35rem' }} aria-hidden="true" />
          <p style={{ margin: 0 }}>No words match your current filter.</p>
        </div>
      ) : (
        <div className="quran-grid-3">
          {filtered.map((word) => {
            const isLearned = learnedIds.has(word.id);
            return (
              <SpotlightCard
                key={word.id}
                className={`surah-card${isLearned ? ' surah-card--active' : ''}`}
                spotlightColor={isLearned ? 'rgba(99, 207, 145, 0.2)' : 'rgba(230, 198, 117, 0.16)'}
              >
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.65rem',
                    padding: '1.1rem 1.15rem',
                    height: '100%',
                    position: 'relative',
                    zIndex: 1,
                  }}
                >
                  <div className="row-between" style={{ alignItems: 'center', gap: '0.5rem' }}>
                    <span className="badge badge-gold" style={{ fontVariantNumeric: 'tabular-nums' }}>
                      {formatApproxCount(word.approxCount)}
                    </span>
                    <button
                      type="button"
                      className="rc-icon-btn"
                      onClick={() => toggleLearned(word.id)}
                      aria-pressed={isLearned}
                      aria-label={isLearned ? `Mark ${word.transliteration} as unlearned` : `Mark ${word.transliteration} as learned`}
                      style={{
                        height: '1.95rem',
                        padding: '0 0.6rem',
                        borderRadius: '9999px',
                        fontSize: '0.74rem',
                        borderColor: isLearned ? 'rgba(99, 207, 145, 0.52)' : undefined,
                        color: isLearned ? '#8ce0ad' : undefined,
                        background: isLearned ? 'rgba(99, 207, 145, 0.14)' : undefined,
                      }}
                    >
                      <Check size={13} aria-hidden="true" />
                      <span>{isLearned ? 'Learned' : 'Learn'}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    className="bookmark-open-btn"
                    onClick={() => setSelectedWord(word)}
                    style={{ alignItems: 'center', textAlign: 'center', gap: '0.2rem', padding: '0.2rem 0' }}
                    aria-label={`View details for ${word.transliteration}`}
                  >
                    <span
                      className="surah-arabic-name"
                      style={{ fontSize: 'calc(2.05rem * var(--arabic-scale))', lineHeight: 1.45 }}
                    >
                      {word.arabic}
                    </span>
                    <strong style={{ fontSize: '0.96rem', color: 'var(--text-primary)' }}>
                      {word.transliteration}
                    </strong>
                    <span style={{ fontSize: '0.86rem', color: '#eef4ef' }}>
                      {word.meaningEn}
                    </span>
                    <span
                      style={{
                        fontSize: '0.84rem',
                        color: 'var(--text-secondary)',
                        fontFamily: 'var(--font-bengali)',
                      }}
                    >
                      {word.meaningBn}
                    </span>
                  </button>

                  <div
                    className="row-between"
                    style={{
                      marginTop: 'auto',
                      paddingTop: '0.5rem',
                      borderTop: '1px solid rgba(230, 198, 117, 0.12)',
                      fontSize: '0.74rem',
                    }}
                  >
                    <span
                      className="surah-meta-chip"
                      dir={/[\u0600-\u06FF]/.test(word.root) ? 'rtl' : 'ltr'}
                      style={
                        /[\u0600-\u06FF]/.test(word.root)
                          ? { fontFamily: 'var(--font-arabic)', fontSize: '0.8rem', letterSpacing: '0.02em' }
                          : undefined
                      }
                    >
                      {word.root}
                    </span>
                    <Link
                      to={`/quran/${word.exampleSurah}#ayah-${word.exampleAyah}`}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        color: '#8ce0ad',
                        fontWeight: 600,
                        textDecoration: 'none',
                      }}
                    >
                      <span>{word.exampleSurah}:{word.exampleAyah}</span>
                      <ArrowRight size={12} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      )}

      {/* Word Detail Modal / Bottom Sheet */}
      <BottomSheet
        open={Boolean(selectedWord)}
        onClose={() => setSelectedWord(null)}
        ariaLabel={selectedWord?.transliteration ?? 'Word details'}
        title={selectedWord?.transliteration}
        headerMeta={
          selectedWord && (
            <>
              <span className="badge badge-gold">{formatApproxCount(selectedWord.approxCount)} in Quran</span>
              <span
                className="surah-meta-chip"
                dir={/[\u0600-\u06FF]/.test(selectedWord.root) ? 'rtl' : 'ltr'}
                style={
                  /[\u0600-\u06FF]/.test(selectedWord.root)
                    ? { fontFamily: 'var(--font-arabic)', fontSize: '0.82rem' }
                    : undefined
                }
              >
                {selectedWord.root}
              </span>
              <span className="surah-meta-chip" style={{ textTransform: 'capitalize' }}>
                {selectedWord.category}
              </span>
            </>
          )
        }
        footer={
          selectedWord && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`btn ${learnedIds.has(selectedWord.id) ? 'btn-secondary' : 'btn-primary'}`}
                  style={{ minHeight: '2.2rem', padding: '0 0.9rem', borderRadius: '9999px', fontSize: '0.82rem' }}
                  onClick={() => toggleLearned(selectedWord.id)}
                >
                  <CheckCircle2 size={15} aria-hidden="true" />
                  <span>{learnedIds.has(selectedWord.id) ? 'Learned' : 'Mark as learned'}</span>
                </button>
                <button
                  type="button"
                  className="rc-icon-btn"
                  onClick={() => void copyWord(selectedWord)}
                  aria-label="Copy word"
                  style={{ color: copiedId === selectedWord.id ? '#63cf91' : undefined }}
                >
                  {copiedId === selectedWord.id ? <Check size={15} /> : <Copy size={15} />}
                </button>
              </div>
              <Link
                to={`/quran/${selectedWord.exampleSurah}#ayah-${selectedWord.exampleAyah}`}
                onClick={() => setSelectedWord(null)}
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
                <span>See in Quran ({selectedWord.exampleSurah}:{selectedWord.exampleAyah})</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </>
          )
        }
      >
        {selectedWord && (
          <div className="stack-md" style={{ alignItems: 'center', textAlign: 'center', padding: '0.5rem 0' }}>
            <span
              className="arabic-text"
              style={{
                fontSize: 'calc(3.4rem * var(--arabic-scale))',
                lineHeight: 1.45,
                color: '#f2dda2',
                textAlign: 'center',
              }}
            >
              {selectedWord.arabic}
            </span>
            <strong style={{ fontSize: '1.25rem', color: '#f4f7f2' }}>
              {selectedWord.transliteration}
            </strong>

            <div className="islamic-divider" style={{ width: '100%' }} aria-hidden="true">
              <span style={{ fontSize: '0.7rem' }}>✦</span>
            </div>

            <div className="stack-sm" style={{ gap: '0.3rem' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#e6c675', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                English Meaning
              </span>
              <p style={{ margin: 0, fontSize: '1.15rem', fontWeight: 600, color: '#eef4ef' }}>
                {selectedWord.meaningEn}
              </p>
            </div>

            <div className="stack-sm" style={{ gap: '0.3rem' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#8ce0ad', letterSpacing: '0.04em' }}>
                বাংলা অর্থ
              </span>
              <p
                style={{
                  margin: 0,
                  fontSize: '1.15rem',
                  fontWeight: 600,
                  color: '#eef4ef',
                  fontFamily: 'var(--font-bengali)',
                }}
              >
                {selectedWord.meaningBn}
              </p>
            </div>

            <p style={{ margin: 0, fontSize: '0.78rem', color: 'rgba(222, 238, 226, 0.62)', maxWidth: '28rem' }}>
              Appears approximately {selectedWord.approxCount.toLocaleString()} times in the Quran (root/lemma estimate). Open the example verse to see it in context with Arabic, English, and Bangla translations.
            </p>
          </div>
        )}
      </BottomSheet>

      {/* Interactive Flashcards Modal / Bottom Sheet */}
      <BottomSheet
        open={practiceOpen}
        onClose={() => setPracticeOpen(false)}
        ariaLabel="Flashcard practice"
        title={
          <>
            <Sparkles size={16} color="#e6c675" aria-hidden="true" />
            <span>Flashcard Practice</span>
          </>
        }
        headerMeta={
          !sessionDone && deck.length > 0 ? (
            <span className="badge badge-gold">
              Card {cardIndex + 1} of {deck.length}
            </span>
          ) : null
        }
        footer={
          sessionDone ? (
            <div style={{ display: 'flex', gap: '0.5rem', width: '100%', justifyContent: 'space-between' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => startPractice(true)}
                style={{ minHeight: '2.3rem', borderRadius: '9999px' }}
              >
                <Shuffle size={14} aria-hidden="true" />
                <span>Shuffle again</span>
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setPracticeOpen(false)}
                style={{ minHeight: '2.3rem', borderRadius: '9999px' }}
              >
                Done
              </button>
            </div>
          ) : currentCard ? (
            <div style={{ display: 'flex', gap: '0.5rem', width: '100%', justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="rc-icon-btn"
                onClick={() => setShowTranslitHint((v) => !v)}
                style={{ height: '2.3rem', padding: '0 0.75rem', borderRadius: '9999px' }}
              >
                {showTranslitHint ? <Eye size={14} /> : <EyeOff size={14} />}
                <span>{showTranslitHint ? 'Hint on' : 'Hint off'}</span>
              </button>

              {!revealed ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setRevealed(true)}
                  style={{ minHeight: '2.3rem', borderRadius: '9999px', padding: '0 1.2rem' }}
                >
                  Reveal meaning
                </button>
              ) : (
                <div style={{ display: 'flex', gap: '0.45rem' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={advanceCard}
                    style={{ minHeight: '2.3rem', borderRadius: '9999px', padding: '0 0.95rem' }}
                  >
                    Still learning
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={markCardLearnedAndNext}
                    style={{ minHeight: '2.3rem', borderRadius: '9999px', padding: '0 1rem' }}
                  >
                    <Check size={15} aria-hidden="true" />
                    <span>Got it</span>
                  </button>
                </div>
              )}
            </div>
          ) : null
        }
      >
        {sessionDone ? (
          <div className="stack-md" style={{ alignItems: 'center', textAlign: 'center', padding: '2rem 0.5rem' }}>
            <CheckCircle2 size={44} color="#63cf91" aria-hidden="true" />
            <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#f4f7f2' }}>
              Session complete!
            </h3>
            <p style={{ margin: 0, fontSize: '0.92rem', color: 'rgba(222, 238, 226, 0.72)' }}>
              You have learned {learnedCount} of {totalCount} most used Quranic words ({progressPct}%).
            </p>
          </div>
        ) : currentCard ? (
          <div
            className="stack-md"
            style={{ alignItems: 'center', textAlign: 'center', padding: '1.2rem 0.5rem', cursor: 'pointer' }}
            onClick={() => {
              if (!revealed) setRevealed(true);
            }}
          >
            <span className="surah-meta-chip">
              {currentCard.category} · {formatApproxCount(currentCard.approxCount)}
            </span>

            <span
              className="arabic-text"
              style={{
                fontSize: 'calc(3.6rem * var(--arabic-scale))',
                lineHeight: 1.4,
                color: '#f2dda2',
                textAlign: 'center',
              }}
            >
              {currentCard.arabic}
            </span>

            {showTranslitHint && (
              <strong style={{ fontSize: '1.15rem', color: 'rgba(222, 238, 226, 0.82)' }}>
                {currentCard.transliteration}
              </strong>
            )}

            {!revealed ? (
              <p style={{ margin: '0.75rem 0 0', fontSize: '0.86rem', color: 'rgba(222, 238, 226, 0.55)' }}>
                Try recalling the meaning, then tap “Reveal meaning”.
              </p>
            ) : (
              <>
                <div className="islamic-divider" style={{ width: '100%' }} aria-hidden="true">
                  <span style={{ fontSize: '0.7rem' }}>✦</span>
                </div>
                <div className="stack-sm" style={{ gap: '0.3rem' }}>
                  <p style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: '#f4f7f2' }}>
                    {currentCard.meaningEn}
                  </p>
                  <p
                    style={{
                      margin: 0,
                      fontSize: '1.12rem',
                      color: '#8ce0ad',
                      fontFamily: 'var(--font-bengali)',
                    }}
                  >
                    {currentCard.meaningBn}
                  </p>
                  <span style={{ fontSize: '0.78rem', color: 'rgba(222, 238, 226, 0.62)' }}>
                    Root / Type: {currentCard.root}
                  </span>
                </div>
              </>
            )}
          </div>
        ) : null}
      </BottomSheet>
    </>
  );
}
