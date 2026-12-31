import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Settings, Trash2 } from 'lucide-react';
import { EmptyState } from '../components/StateViews';
import { AnimatedList } from '../components/reactbits/AnimatedList';
import { BlurText } from '../components/reactbits/BlurText';
import { SpotlightCard } from '../components/reactbits/SpotlightCard';
import type { Bookmark as BookmarkItem } from '../domain/types';
import { useI18n } from '../i18n/I18nProvider';
import { usePreferences } from '../storage/PreferencesProvider';

type FilterType = 'all' | BookmarkItem['type'];

export function LibraryPage() {
  const { t } = useI18n();
  const { bookmarks, removeBookmark, readingProgress } = usePreferences();
  const [filter, setFilter] = useState<FilterType>('all');

  const visible =
    filter === 'all' ? bookmarks : bookmarks.filter((b) => b.type === filter);

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">
          <BlurText text={t.library.title} />
        </h1>
        <p className="page-subtitle">{t.library.subtitle}</p>
      </div>

      {readingProgress && (
        <Link
          to={`/quran/${readingProgress.surahNumber}`}
          className="card row-between"
          style={{ textDecoration: 'none', color: 'var(--text-primary)' }}
        >
          <div className="stack-sm" style={{ gap: '0.15rem' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
              Last read Quran position
            </span>
            <strong>
              {readingProgress.surahNumber}. {readingProgress.surahName} — Ayah{' '}
              {readingProgress.ayahNumber}
            </strong>
          </div>
          <span className="arabic-inline" style={{ fontSize: '1.35rem', color: 'var(--accent-gold)' }}>
            {readingProgress.surahArabicName}
          </span>
        </Link>
      )}

      {bookmarks.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
          {(['all', 'quran', 'dua', 'hadith'] as FilterType[]).map((type) => (
            <button
              key={type}
              type="button"
              className={`btn ${filter === type ? 'btn-primary' : 'btn-secondary'}`}
              style={{ minHeight: '2.2rem', padding: '0 0.8rem', textTransform: 'capitalize' }}
              onClick={() => setFilter(type)}
            >
              {type}
            </button>
          ))}
        </div>
      )}

      {visible.length === 0 ? (
        <EmptyState
          icon={<Bookmark size={24} />}
          title={t.library.emptyTitle}
          description="Bookmark any Quran ayah, dua, or hadith to find it here offline."
          action={
            <Link to="/settings" className="btn btn-secondary">
              <Settings size={16} aria-hidden="true" />
              <span>{t.library.manageData}</span>
            </Link>
          }
        />
      ) : (
        <AnimatedList
          items={visible}
          getKey={(item) => item.id}
          renderItem={(item) => (
            <SpotlightCard className="card" style={{ padding: 0 }}>
              <article className="row-between" style={{ alignItems: 'flex-start', padding: 'var(--space-5)' }}>
                <Link
                  to={item.route}
                  className="stack-sm"
                  style={{ gap: '0.2rem', flex: 1, minWidth: 0, textDecoration: 'none', color: 'inherit' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                    <span className="badge" style={{ textTransform: 'capitalize' }}>
                      {item.type}
                    </span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {item.reference}
                    </span>
                  </div>
                  <strong style={{ fontSize: '0.98rem' }}>{item.label}</strong>
                  {item.preview && (
                    <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                      {item.preview}
                    </p>
                  )}
                </Link>
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ minHeight: '2.1rem', padding: '0 0.5rem' }}
                  onClick={() => removeBookmark(item.id)}
                  aria-label={`Remove ${item.reference}`}
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </article>
            </SpotlightCard>
          )}
        />
      )}
    </>
  );
}
