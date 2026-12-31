import { ShieldCheck, ExternalLink } from 'lucide-react';
import { AnimatedList } from '../components/reactbits/AnimatedList';
import { BlurText } from '../components/reactbits/BlurText';
import { CONTENT_SOURCES } from '../domain/contentSources';
import { useI18n } from '../i18n/I18nProvider';

export function SourcesPage() {
  const { t } = useI18n();

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">
          <BlurText text={t.sources.title} />
        </h1>
        <p className="page-subtitle">{t.sources.subtitle}</p>
      </div>

      <section className="card stack-sm">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldCheck size={20} color="var(--accent-gold)" aria-hidden="true" />
          <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>{t.sources.aiPolicyTitle}</h2>
        </div>
        <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          {t.sources.aiPolicyBody}
        </p>
      </section>

      <AnimatedList
        className="stack-md"
        items={CONTENT_SOURCES}
        getKey={(source) => source.id}
        renderItem={(source) => (
          <article className="card stack-sm">
            <div className="row-between" style={{ flexWrap: 'wrap' }}>
              <strong style={{ fontSize: '1rem' }}>{source.datasetName}</strong>
              <span className={`badge${source.status === 'evaluating' ? ' badge-gold' : ''}`}>
                {source.status === 'active' ? t.sources.statusActive : t.sources.statusEvaluating}
              </span>
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              {source.providerName} · {source.license} · {source.versionOrDate}
            </div>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-primary)' }}>
              {source.attributionNote}
            </p>
            <a
              href={source.url}
              target="_blank"
              rel="noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                fontSize: '0.82rem',
                fontWeight: 600,
              }}
            >
              <span>{source.url}</span>
              <ExternalLink size={13} aria-hidden="true" />
            </a>
          </article>
        )}
      />
    </>
  );
}
