import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, PenLine, Plus, Trash2 } from 'lucide-react';
import { BlurText } from '../components/reactbits/BlurText';
import { useI18n } from '../i18n/I18nProvider';
import { usePreferences } from '../storage/PreferencesProvider';

export function JournalPage() {
  const { language, t } = useI18n();
  const { journalEntries, saveJournalEntry, deleteJournalEntry } = usePreferences();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [reference, setReference] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanContent = content.trim();
    if (!cleanContent) return;

    const now = new Date();
    const dateKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`;

    saveJournalEntry({
      id: `note-${Date.now()}`,
      date: dateKey,
      title: title.trim() || (language === 'bn' ? 'দৈনিক ভাবনা' : 'Daily Reflection'),
      content: cleanContent,
      reference: reference.trim() || undefined,
    });

    setTitle('');
    setContent('');
    setReference('');
  };

  return (
    <>
      <div className="stack-sm">
        <Link to="/explore" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem' }}>
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{t.nav.explore}</span>
        </Link>
        <div className="page-header">
          <h1 className="page-title">
            <BlurText text={language === 'bn' ? 'ব্যক্তিগত ইবাদত জার্নাল' : 'Private Reflection Journal'} />
          </h1>
          <p className="page-subtitle">
            {language === 'bn'
              ? 'আপনার ব্যক্তিগত নোট ও আত্মসমালোচনা শুধুমাত্র আপনার ডিভাইসেই সংরক্ষিত থাকে।'
              : 'Write personal reflections alongside verses or daily worship. Stored strictly locally — included in JSON export.'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="card stack-md">
        <div className="grid-2">
          <div>
            <label className="field-label" htmlFor="journal-title">
              Title (optional)
            </label>
            <input
              id="journal-title"
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Gratitude after Fajr"
            />
          </div>
          <div>
            <label className="field-label" htmlFor="journal-ref">
              Reference tag (optional)
            </label>
            <input
              id="journal-ref"
              className="input"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="e.g. Quran 2:286"
            />
          </div>
        </div>

        <div>
          <label className="field-label" htmlFor="journal-content">
            Reflection
          </label>
          <textarea
            id="journal-content"
            className="input"
            rows={4}
            style={{ padding: '0.75rem', resize: 'vertical' }}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write a quiet reflection or reminder for yourself…"
            required
          />
        </div>

        <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
          <Plus size={16} aria-hidden="true" />
          <span>Save reflection</span>
        </button>
      </form>

      {journalEntries.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem 1.5rem' }}>
          <PenLine size={22} style={{ marginBottom: '0.45rem' }} aria-hidden="true" />
          <p style={{ margin: 0 }}>No reflections saved yet. Your notes stay private on this device.</p>
        </div>
      ) : (
        <div className="stack-sm">
          {journalEntries.map((entry) => (
            <article key={entry.id} className="ayah-card stack-sm">
              <div className="row-between" style={{ alignItems: 'flex-start' }}>
                <div className="stack-sm" style={{ gap: '0.2rem' }}>
                  <strong style={{ fontSize: '1.02rem' }}>{entry.title}</strong>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    <span className="surah-meta-chip">{entry.date}</span>
                    {entry.reference && <span className="badge badge-gold">{entry.reference}</span>}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ minHeight: '2rem', padding: '0 0.45rem' }}
                  onClick={() => deleteJournalEntry(entry.id)}
                  aria-label={`Delete ${entry.title}`}
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </div>
              <p style={{ margin: 0, whiteSpace: 'pre-wrap', lineHeight: 1.7, color: 'var(--text-primary)' }}>
                {entry.content}
              </p>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
