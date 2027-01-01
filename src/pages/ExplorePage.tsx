import { Link } from 'react-router-dom';
import { BookMarked, Clock, Compass, HeartHandshake, Languages, Library } from 'lucide-react';
import { AnimatedContent } from '../components/reactbits/AnimatedContent';
import { BlurText } from '../components/reactbits/BlurText';
import { SpotlightCard } from '../components/reactbits/SpotlightCard';
import { useI18n } from '../i18n/I18nProvider';

export function ExplorePage() {
  const { t, language } = useI18n();

  const tools = [
    {
      to: '/prayer-times',
      title: t.explore.prayerTitle,
      body: t.explore.prayerBody,
      icon: Clock,
      badge: t.sources.statusActive,
    },
    {
      to: '/qibla',
      title: t.explore.qiblaTitle,
      body: t.explore.qiblaBody,
      icon: Compass,
      badge: t.sources.statusActive,
    },
    {
      to: '/quran-words',
      title:
        language === 'bn'
          ? 'কুরআনের সর্বাধিক ব্যবহৃত শব্দ'
          : language === 'ar'
            ? 'أكثر الكلمات استخدامًا في القرآن'
            : 'Most Used Words in Quran',
      body:
        language === 'bn'
          ? 'দ্রুত কুরআন বোঝার জন্য সর্বাধিক ব্যবহৃত শব্দ, অর্থ, রুট ও ফ্ল্যাশকার্ড।'
          : 'Learn high-frequency Quranic words with Arabic, English & Bangla meanings, roots, and flashcards.',
      icon: Languages,
      badge: language === 'bn' ? 'দ্রুত শিখুন' : 'Learn Fast',
    },
    {
      to: '/duas',
      title: t.explore.duaTitle,
      body: 'Authentic Quranic duas with Arabic, English & Bangla translations and exact Surah:Ayah references.',
      icon: HeartHandshake,
      badge: t.sources.statusActive,
    },
    {
      to: '/hadith',
      title: t.explore.hadithTitle,
      body: 'Browse 6 major collections in Arabic, English & Bangla with source-supplied grading only.',
      icon: Library,
      badge: t.sources.statusActive,
    },
    {
      to: '/stories',
      title:
        language === 'bn'
          ? 'ইসলামী গল্প ও ইতিহাস'
          : language === 'ar'
            ? 'قصص وتاريخ إسلامي'
            : 'Stories & History',
      body:
        language === 'bn'
          ? 'গল্পের মাধ্যমে ইসলামী আদব ও ইতিহাস জানুন। (স্পষ্টভাবে উল্লেখিত: এগুলো গল্প, কুরআন বা হাদিস নয়।)'
          : 'Learn Islamic manners, values, and history through reflective stories (clearly labeled: not Quran or Hadith).',
      icon: BookMarked,
      badge: language === 'bn' ? 'গল্প (হাদিস/কুরআন নয়)' : 'Not Quran / Hadith',
    },
  ];

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">
          <BlurText text={t.explore.title} />
        </h1>
        <p className="page-subtitle">{t.explore.subtitle}</p>
      </div>

      <div className="grid-2">
        {tools.map(({ to, title, body, icon: Icon, badge }, index) => (
          <AnimatedContent key={to} delayMs={index * 55}>
            <SpotlightCard className="card" style={{ padding: 0, height: '100%' }}>
              <Link
                to={to}
                className="stack-sm"
                style={{
                  color: 'var(--text-primary)',
                  textDecoration: 'none',
                  padding: 'var(--space-5)',
                  height: '100%',
                }}
              >
                <div className="row-between">
                  <div
                    style={{
                      width: '2.5rem',
                      height: '2.5rem',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--bg-accent-soft)',
                      color: 'var(--text-link)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon size={20} aria-hidden="true" />
                  </div>
                  <span className={`badge${to === '/stories' ? ' badge-gold' : ''}`}>{badge}</span>
                </div>
                <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>{title}</h2>
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{body}</p>
              </Link>
            </SpotlightCard>
          </AnimatedContent>
        ))}
      </div>
    </>
  );
}
