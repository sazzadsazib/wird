import { Link } from 'react-router-dom';
import { Clock, Compass, HeartHandshake, Library } from 'lucide-react';
import { AnimatedContent } from '../components/reactbits/AnimatedContent';
import { BlurText } from '../components/reactbits/BlurText';
import { SpotlightCard } from '../components/reactbits/SpotlightCard';
import { useI18n } from '../i18n/I18nProvider';

export function ExplorePage() {
  const { t } = useI18n();

  const tools = [
    {
      to: '/prayer-times',
      title: t.explore.prayerTitle,
      body: t.explore.prayerBody,
      icon: Clock,
    },
    {
      to: '/qibla',
      title: t.explore.qiblaTitle,
      body: t.explore.qiblaBody,
      icon: Compass,
    },
    {
      to: '/duas',
      title: t.explore.duaTitle,
      body: 'Authentic Quranic duas with Arabic, English & Bangla translations and exact Surah:Ayah references.',
      icon: HeartHandshake,
    },
    {
      to: '/hadith',
      title: t.explore.hadithTitle,
      body: 'Browse 6 major collections in Arabic, English & Bangla with source-supplied grading only.',
      icon: Library,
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
        {tools.map(({ to, title, body, icon: Icon }, index) => (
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
                  <span className="badge">{t.sources.statusActive}</span>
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
