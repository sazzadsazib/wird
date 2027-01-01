import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BookMarked, Clock, Info, Sparkles } from 'lucide-react';
import { AnimatedContent } from '../components/reactbits/AnimatedContent';
import { BlurText } from '../components/reactbits/BlurText';
import { ReflectiveCard } from '../components/reactbits/ReflectiveCard';
import { SpotlightCard } from '../components/reactbits/SpotlightCard';
import { ISLAMIC_STORIES, STORY_CATEGORIES, type IslamicStory, type StoryCategory } from '../domain/stories';
import { useI18n } from '../i18n/I18nProvider';

export function StoriesPage() {
  const { language, t } = useI18n();
  const [category, setCategory] = useState<StoryCategory | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const visible =
    category === 'all'
      ? ISLAMIC_STORIES
      : ISLAMIC_STORIES.filter((s) => s.category === category);

  const selected: IslamicStory | null = selectedId
    ? ISLAMIC_STORIES.find((s) => s.id === selectedId) ?? null
    : null;

  const pageTitle =
    language === 'bn'
      ? 'ইসলামী গল্প ও ইতিহাস'
      : language === 'ar'
        ? 'قصص وتاريخ إسلامي'
        : 'Islamic Stories & History';

  const pageSubtitle =
    language === 'bn'
      ? 'গল্পের মাধ্যমে ইসলামী আদব, ইতিহাস ও জীবনদর্শন জানুন।'
      : language === 'ar'
        ? 'تعلم الآداب الإسلامية والقيم من خلال قصص تاريخية وتربوية.'
        : 'Learn Islamic manners, values, and heritage through reflective stories.';

  const disclaimerTitle =
    language === 'bn'
      ? 'গুরুত্বপূর্ণ নোট: এগুলো শিক্ষণীয় গল্প — কুরআন বা হাদিস নয়'
      : language === 'ar'
        ? 'ملاحظة مهمة: هذه قصص تربوية وتاريخية وليست قرآنًا أو حديثًا'
        : 'Important note: These are stories — not Quran or Hadith';

  const disclaimerBody =
    language === 'bn'
      ? 'এই বিভাগের লেখাগুলো ইসলামী ইতিহাস ও নৈতিক আদর্শ শেখার জন্য উপস্থাপিত শিক্ষণীয় গল্প ও ভাবনা। এগুলো কুরআনের আয়াত বা সহীহ হাদিসের বিকল্প নয়। মূল আয়াত বা হাদিস পড়তে কুরআন বা হাদিস বিভাগ ব্যবহার করুন।'
      : language === 'ar'
        ? 'النصوص في هذا القسم قصص تاريخية وتأملات تربوية لتعلم القيم والآداب، وليست آيات قرآنية أو أحاديث نبوية.'
        : 'Entries in this section are educational and historical reflections written to help learn Islamic ways and manners. They are NOT canonical Quran verses or Hadith. For verified primary texts, visit the Quran or Hadith sections.';

  const getTitle = (s: IslamicStory) =>
    language === 'bn' ? s.titleBn : language === 'ar' ? s.titleAr : s.titleEn;

  const getSummary = (s: IslamicStory) =>
    language === 'bn' ? s.summaryBn : s.summaryEn;

  const getBody = (s: IslamicStory) =>
    language === 'bn' ? s.bodyBn : s.bodyEn;

  const getLesson = (s: IslamicStory) =>
    language === 'bn' ? s.lessonBn : s.lessonEn;

  const getCatLabel = (cat: (typeof STORY_CATEGORIES)[number]) =>
    language === 'bn' ? cat.labelBn : language === 'ar' ? cat.labelAr : cat.labelEn;

  return (
    <>
      <div className="stack-sm">
        {selected ? (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setSelectedId(null)}
            style={{ alignSelf: 'flex-start', paddingInlineStart: 0 }}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>{language === 'bn' ? 'সব গল্পে ফিরে যান' : 'Back to all stories'}</span>
          </button>
        ) : (
          <Link
            to="/explore"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem' }}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>{t.nav.explore}</span>
          </Link>
        )}

        <div className="page-header">
          <h1 className="page-title">
            <BlurText text={selected ? getTitle(selected) : pageTitle} />
          </h1>
          {!selected && <p className="page-subtitle">{pageSubtitle}</p>}
        </div>
      </div>

      {/* Prominent Provenance Disclaimer */}
      <div
        className="notice notice-warn"
        role="note"
        style={{
          border: '1px solid rgba(230, 198, 117, 0.42)',
          borderRadius: '1rem',
          padding: '0.95rem 1.15rem',
        }}
      >
        <Info size={18} style={{ flexShrink: 0, marginTop: '0.15rem' }} aria-hidden="true" />
        <div className="stack-sm" style={{ gap: '0.2rem' }}>
          <strong style={{ fontSize: '0.92rem' }}>{disclaimerTitle}</strong>
          <span style={{ fontSize: '0.84rem', opacity: 0.92 }}>{disclaimerBody}</span>
        </div>
      </div>

      {selected ? (
        <AnimatedContent key={selected.id}>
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
            <article className="stack-md" style={{ padding: '0.25rem 0.2rem' }}>
              <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
                  <span className="badge badge-gold">
                    {language === 'bn' ? 'শিক্ষণীয় গল্প (কুরআন/হাদিস নয়)' : 'Story — Not Quran or Hadith'}
                  </span>
                  <span className="surah-meta-chip">{selected.eraLabel}</span>
                </div>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    fontSize: '0.8rem',
                    color: 'var(--rc-muted)',
                  }}
                >
                  <Clock size={14} aria-hidden="true" />
                  <span>{selected.readMinutes} min read</span>
                </span>
              </div>

              <div className="stack-md" style={{ gap: '0.95rem' }}>
                {getBody(selected).map((paragraph, idx) => (
                  <p
                    key={idx}
                    style={{
                      margin: 0,
                      fontSize: '1.02rem',
                      lineHeight: 1.8,
                      color: 'var(--rc-ink)',
                      fontFamily: language === 'bn' ? 'var(--font-bengali)' : 'var(--font-sans)',
                    }}
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              <div className="islamic-divider" aria-hidden="true">
                <span style={{ fontSize: '0.7rem' }}>✦</span>
              </div>

              <div
                style={{
                  padding: '1rem 1.15rem',
                  borderRadius: '0.95rem',
                  backgroundColor: 'rgba(34, 96, 68, 0.28)',
                  border: '1px solid rgba(99, 207, 145, 0.28)',
                }}
              >
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    color: '#8ce0ad',
                    marginBottom: '0.3rem',
                  }}
                >
                  <Sparkles size={14} aria-hidden="true" />
                  <span>{language === 'bn' ? 'মূল শিক্ষা' : 'Key Reflection'}</span>
                </div>
                <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--rc-ink)' }}>
                  {getLesson(selected)}
                </p>
              </div>
            </article>
          </ReflectiveCard>
        </AnimatedContent>
      ) : (
        <>
          {/* Category Filters */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            {STORY_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`btn ${category === cat.id ? 'btn-primary' : 'btn-secondary'}`}
                style={{ minHeight: '2.25rem', padding: '0 0.85rem', borderRadius: '9999px' }}
                onClick={() => setCategory(cat.id)}
              >
                {getCatLabel(cat)}
              </button>
            ))}
          </div>

          {/* Story Cards Grid */}
          <div className="grid-2">
            {visible.map((story, idx) => (
              <AnimatedContent key={story.id} delayMs={Math.min(idx * 50, 220)}>
                <SpotlightCard
                  className="surah-card"
                  spotlightColor="rgba(230, 198, 117, 0.14)"
                  style={{ height: '100%' }}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(story.id)}
                    style={{
                      width: '100%',
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-start',
                      textAlign: 'start',
                      gap: '0.7rem',
                      padding: '1.25rem',
                      background: 'transparent',
                      border: 'none',
                      position: 'relative',
                      zIndex: 1,
                    }}
                  >
                    <div className="row-between" style={{ width: '100%', flexWrap: 'wrap', gap: '0.4rem' }}>
                      <span className="badge badge-gold">
                        <BookMarked size={12} aria-hidden="true" />
                        <span>{language === 'bn' ? 'গল্প (হাদিস/কুরআন নয়)' : 'Story'}</span>
                      </span>
                      <span className="surah-meta-chip">{story.eraLabel}</span>
                    </div>

                    <h2 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {getTitle(story)}
                    </h2>

                    <p
                      style={{
                        margin: 0,
                        fontSize: '0.88rem',
                        lineHeight: 1.6,
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {getSummary(story)}
                    </p>

                    <div
                      className="row-between"
                      style={{
                        width: '100%',
                        marginTop: 'auto',
                        paddingTop: '0.6rem',
                        borderTop: '1px solid rgba(230, 198, 117, 0.12)',
                        fontSize: '0.8rem',
                        color: '#e6c675',
                        fontWeight: 600,
                      }}
                    >
                      <span>{story.readMinutes} min read</span>
                      <span>{language === 'bn' ? 'পড়ুন →' : 'Read story →'}</span>
                    </div>
                  </button>
                </SpotlightCard>
              </AnimatedContent>
            ))}
          </div>
        </>
      )}
    </>
  );
}
