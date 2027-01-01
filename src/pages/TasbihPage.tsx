import { useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Pin,
  PinOff,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BlurText } from '../components/reactbits/BlurText';
import { ClickSpark } from '../components/reactbits/ClickSpark';
import { Magnet } from '../components/reactbits/Magnet';
import { ReflectiveCard } from '../components/reactbits/ReflectiveCard';
import { SpotlightCard } from '../components/reactbits/SpotlightCard';
import type { TasbihCounter } from '../domain/types';
import {
  ZIKR_CATEGORIES,
  ZIKR_SUGGESTIONS,
  type ZikrCategory,
  type ZikrSuggestion,
} from '../domain/zikrCatalog';
import { useI18n } from '../i18n/I18nProvider';
import { usePreferences } from '../storage/PreferencesProvider';
import { playTasbihPop } from '../utils/popSound';

const RING_RADIUS = 112;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const TARGET_PRESETS: (number | null)[] = [null, 33, 34, 99, 100];

export function TasbihPage() {
  const { t, language } = useI18n();
  const { preferences, updatePreferences, tasbihCounters, updateTasbihCounters } = usePreferences();

  const [selectedId, setSelectedId] = useState(tasbihCounters[0]?.id ?? 'subhanallah');
  const [pressed, setPressed] = useState(false);
  const [activeTab, setActiveTab] = useState<'suggestions' | 'mine'>('suggestions');
  const [category, setCategory] = useState<ZikrCategory | 'all'>('all');

  // Custom zikr form state
  const [newLabel, setNewLabel] = useState('');
  const [newArabic, setNewArabic] = useState('');
  const [newTarget, setNewTarget] = useState<number | null>(33);
  const [newPinned, setNewPinned] = useState(true);

  const counterCardRef = useRef<HTMLDivElement>(null);

  const active = tasbihCounters.find((c) => c.id === selectedId) ?? tasbihCounters[0];
  const pinnedCounters = useMemo(
    () => tasbihCounters.filter((c) => c.pinned !== false),
    [tasbihCounters]
  );

  const progress =
    active && active.target && active.target > 0
      ? Math.min(1, active.count / active.target)
      : 0;
  const strokeOffset = RING_CIRCUMFERENCE * (1 - progress);
  const reachedTarget = Boolean(active?.target && active.count >= active.target);

  const filteredSuggestions = useMemo(
    () =>
      category === 'all'
        ? ZIKR_SUGGESTIONS
        : ZIKR_SUGGESTIONS.filter((z) => z.category === category),
    [category]
  );

  const scrollToCounter = () => {
    counterCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const increment = () => {
    if (!active) return;
    const nextCount = active.count + 1;
    const hitTarget = Boolean(active.target && nextCount === active.target);

    if (preferences.soundEnabled) {
      playTasbihPop(hitTarget);
    }
    if (preferences.hapticsEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(hitTarget ? [20, 40, 20] : 15);
    }

    updateTasbihCounters((prev) =>
      prev.map((c) =>
        c.id === active.id ? { ...c, count: nextCount, updatedAt: new Date().toISOString() } : c
      )
    );
  };

  const toggleSound = () => {
    const next = !preferences.soundEnabled;
    updatePreferences((prev) => ({ ...prev, soundEnabled: next }));
    if (next) {
      playTasbihPop(false);
    }
  };

  const resetCounter = () => {
    if (!active) return;
    if (!window.confirm(t.tasbih.resetConfirm)) return;
    updateTasbihCounters((prev) =>
      prev.map((c) =>
        c.id === active.id ? { ...c, count: 0, updatedAt: new Date().toISOString() } : c
      )
    );
  };

  const togglePin = (id: string) => {
    updateTasbihCounters((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, pinned: !(c.pinned !== false), updatedAt: new Date().toISOString() }
          : c
      )
    );
  };

  const removeCounter = (id: string) => {
    if (tasbihCounters.length <= 1) return;
    updateTasbihCounters((prev) => {
      const next = prev.filter((c) => c.id !== id);
      if (selectedId === id && next[0]) {
        setSelectedId(next[0].id);
      }
      return next;
    });
  };

  const addOrSelectSuggestion = (s: ZikrSuggestion) => {
    const existing = tasbihCounters.find((c) => c.id === s.id);
    if (existing) {
      setSelectedId(existing.id);
      scrollToCounter();
      return;
    }
    const newItem: TasbihCounter = {
      id: s.id,
      label: s.label,
      arabic: s.arabic,
      transliteration: s.transliteration,
      meaningEn: s.meaningEn,
      meaningBn: s.meaningBn,
      count: 0,
      target: s.defaultTarget,
      pinned: true,
      updatedAt: new Date().toISOString(),
    };
    updateTasbihCounters((prev) => [...prev, newItem]);
    setSelectedId(newItem.id);
    scrollToCounter();
  };

  const addCustomCounter = () => {
    const trimmed = newLabel.trim();
    if (!trimmed) return;
    const id = `custom-${Date.now()}`;
    const item: TasbihCounter = {
      id,
      label: trimmed,
      arabic: newArabic.trim() || undefined,
      count: 0,
      target: newTarget,
      pinned: newPinned,
      updatedAt: new Date().toISOString(),
    };
    updateTasbihCounters((prev) => [...prev, item]);
    setSelectedId(id);
    setNewLabel('');
    setNewArabic('');
    scrollToCounter();
  };

  const getMeaning = (item: { meaningEn?: string; meaningBn?: string }) =>
    language === 'bn' && item.meaningBn ? item.meaningBn : item.meaningEn;

  const getCategoryLabel = (cat: (typeof ZIKR_CATEGORIES)[number]) =>
    language === 'bn' ? cat.labelBn : language === 'ar' ? cat.labelAr : cat.labelEn;

  const pinnedLabel =
    language === 'bn'
      ? 'পিন করা জিকির'
      : language === 'ar'
        ? 'الأذكار المثبتة'
        : 'Pinned Zikr';

  const suggestionsLabel =
    language === 'bn'
      ? 'জিকিরের পরামর্শ'
      : language === 'ar'
        ? 'اقتراحات الأذكار'
        : 'Zikr Suggestions';

  const myZikrsLabel =
    language === 'bn'
      ? 'আমার জিকির'
      : language === 'ar'
        ? 'أذكاري'
        : 'My Zikrs';

  const soundOnLabel =
    language === 'bn' ? 'সাউন্ড চালু' : language === 'ar' ? 'الصوت مفعّل' : 'Sound on';
  const soundOffLabel =
    language === 'bn' ? 'সাউন্ড বন্ধ' : language === 'ar' ? 'الصوت مغلق' : 'Sound off';

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">
          <BlurText text={t.tasbih.title} />
        </h1>
        <p className="page-subtitle">{t.tasbih.subtitle}</p>
      </div>

      {/* Pinned Zikr Quick Toggle Bar */}
      <section className="stack-sm" aria-label={pinnedLabel}>
        <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.4rem' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              fontSize: '0.78rem',
              fontWeight: 700,
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
            }}
          >
            <Pin size={13} color="#e6c675" aria-hidden="true" />
            <span>{pinnedLabel}</span>
          </span>
          {pinnedCounters.length === 0 && (
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Pin any zikr below for quick switching.
            </span>
          )}
        </div>

        {pinnedCounters.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {pinnedCounters.map((counter) => {
              const isSelected = active?.id === counter.id;
              return (
                <button
                  key={counter.id}
                  type="button"
                  onClick={() => setSelectedId(counter.id)}
                  className={`btn ${isSelected ? 'btn-primary' : 'btn-secondary'}`}
                  aria-pressed={isSelected}
                  style={{ minHeight: '2.4rem', padding: '0 0.9rem', borderRadius: '9999px' }}
                >
                  <span>{counter.label}</span>
                  <span style={{ opacity: 0.78, fontVariantNumeric: 'tabular-nums' }}>
                    {counter.count}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Main Shiny Reflective Counter Card */}
      {active && (
        <div ref={counterCardRef}>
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
            <div className="stack-md" style={{ alignItems: 'center', textAlign: 'center', padding: '0.5rem 0.25rem 0.9rem' }}>
              {/* Card Top Controls: Pin + Pop Sound Toggle */}
              <div
                className="row-between"
                style={{ width: '100%', flexWrap: 'wrap', gap: '0.5rem' }}
              >
                <button
                  type="button"
                  className="rc-icon-btn"
                  onClick={() => togglePin(active.id)}
                  aria-pressed={active.pinned !== false}
                  aria-label={active.pinned !== false ? 'Unpin zikr from quick toggle' : 'Pin zikr to quick toggle'}
                  style={{
                    padding: '0 0.75rem',
                    borderColor: active.pinned !== false ? 'rgba(230, 198, 117, 0.45)' : undefined,
                    color: active.pinned !== false ? '#f0d797' : undefined,
                  }}
                >
                  {active.pinned !== false ? <Pin size={14} aria-hidden="true" /> : <PinOff size={14} aria-hidden="true" />}
                  <span>{active.pinned !== false ? 'Pinned' : 'Pin'}</span>
                </button>

                <button
                  type="button"
                  className="rc-icon-btn"
                  onClick={toggleSound}
                  aria-pressed={preferences.soundEnabled}
                  aria-label={preferences.soundEnabled ? 'Turn off tap sound' : 'Turn on tap sound'}
                  style={{
                    padding: '0 0.78rem',
                    borderColor: preferences.soundEnabled ? 'rgba(99, 207, 145, 0.5)' : undefined,
                    color: preferences.soundEnabled ? '#8ce0ad' : undefined,
                    background: preferences.soundEnabled ? 'rgba(99, 207, 145, 0.14)' : undefined,
                  }}
                >
                  {preferences.soundEnabled ? (
                    <Volume2 size={15} aria-hidden="true" />
                  ) : (
                    <VolumeX size={15} aria-hidden="true" />
                  )}
                  <span>{preferences.soundEnabled ? soundOnLabel : soundOffLabel}</span>
                </button>
              </div>

              {/* Active Zikr Display */}
              <div className="stack-sm" style={{ gap: '0.25rem', maxWidth: '34rem' }}>
                {active.arabic && (
                  <p
                    className="arabic-text"
                    style={{
                      margin: 0,
                      textAlign: 'center',
                      fontSize: 'calc(1.65rem * var(--arabic-scale))',
                      lineHeight: 1.75,
                      color: '#f2dda2',
                    }}
                  >
                    {active.arabic}
                  </p>
                )}
                <h2 style={{ margin: 0, fontSize: '1.22rem', fontWeight: 700, color: 'var(--rc-ink)' }}>
                  {active.label}
                </h2>
                {getMeaning(active) && (
                  <p
                    style={{
                      margin: 0,
                      fontSize: '0.88rem',
                      color: 'var(--rc-muted)',
                      fontFamily: language === 'bn' ? 'var(--font-bengali)' : 'var(--font-sans)',
                    }}
                  >
                    {getMeaning(active)}
                  </p>
                )}
                <span style={{ fontSize: '0.8rem', color: 'var(--rc-muted)', fontWeight: 600 }}>
                  {active.target ? `${t.tasbih.target}: ${active.target}` : t.tasbih.noTarget}
                </span>
              </div>

              {/* Circular Tap Button */}
              <Magnet strength={0.08}>
                <ClickSpark sparkColor="#B99A5B" sparkCount={12} sparkRadius={38} durationMs={440}>
                  <div
                    style={{
                      position: 'relative',
                      width: '15.5rem',
                      height: '15.5rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {active.target && (
                      <svg
                        width="248"
                        height="248"
                        viewBox="0 0 248 248"
                        aria-hidden="true"
                        style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)', pointerEvents: 'none' }}
                      >
                        <circle
                          cx="124"
                          cy="124"
                          r={RING_RADIUS}
                          fill="none"
                          stroke="var(--border-subtle)"
                          strokeWidth="6"
                        />
                        <circle
                          cx="124"
                          cy="124"
                          r={RING_RADIUS}
                          fill="none"
                          stroke={reachedTarget ? '#63cf91' : 'var(--accent-gold)'}
                          strokeWidth="6"
                          strokeLinecap="round"
                          strokeDasharray={RING_CIRCUMFERENCE}
                          strokeDashoffset={strokeOffset}
                          style={{ transition: 'stroke-dashoffset 280ms cubic-bezier(0.22, 1, 0.36, 1)' }}
                        />
                      </svg>
                    )}

                    <button
                      type="button"
                      onClick={increment}
                      onPointerDown={() => setPressed(true)}
                      onPointerUp={() => setPressed(false)}
                      onPointerCancel={() => setPressed(false)}
                      onPointerLeave={() => setPressed(false)}
                      aria-label={`${active.label}: ${active.count}. ${t.tasbih.tapToCount}`}
                      style={{
                        width: '12.75rem',
                        height: '12.75rem',
                        borderRadius: '9999px',
                        border: active.target
                          ? '2px solid rgba(240, 217, 155, 0.35)'
                          : '3px solid var(--accent-gold)',
                        background:
                          'radial-gradient(110% 80% at 50% 0%, rgba(184, 217, 196, 0.16), transparent 60%), linear-gradient(160deg, #153e2c 0%, #0b2218 65%, #071610 100%)',
                        color: 'var(--text-hero)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.35rem',
                        boxShadow: 'var(--shadow-md), inset 0 1px 0 rgba(242, 221, 162, 0.28)',
                        userSelect: 'none',
                        transform: pressed ? 'scale(0.94)' : 'scale(1)',
                        transition: 'transform 120ms cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '3.25rem',
                          fontWeight: 700,
                          lineHeight: 1,
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {active.count}
                      </span>
                      <span style={{ fontSize: '0.76rem', color: 'var(--text-hero-muted)', padding: '0 1rem' }}>
                        {t.tasbih.tapToCount}
                      </span>
                    </button>
                  </div>
                </ClickSpark>
              </Magnet>

              {reachedTarget && (
                <div className="notice notice-info" style={{ justifyContent: 'center' }}>
                  <CheckCircle2 size={16} aria-hidden="true" />
                  <span>
                    Optional target reached ({active.target}). Continue at your own pace or switch zikr.
                  </span>
                </div>
              )}

              <button
                type="button"
                className="btn btn-secondary"
                onClick={resetCounter}
                disabled={active.count === 0}
                style={{ minHeight: '2.4rem' }}
              >
                <RotateCcw size={15} aria-hidden="true" />
                <span>{t.common.reset}</span>
              </button>
            </div>
          </ReflectiveCard>
        </div>
      )}

      {/* Zikr Suggestions & Saved List */}
      <section className="stack-md">
        <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Sparkles size={18} color="#e6c675" aria-hidden="true" />
            <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>
              {activeTab === 'suggestions' ? suggestionsLabel : myZikrsLabel}
            </h2>
          </div>

          <div className="view-toggle" role="tablist" aria-label="Zikr list view">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'suggestions'}
              className={`view-toggle-btn${activeTab === 'suggestions' ? ' active' : ''}`}
              onClick={() => setActiveTab('suggestions')}
            >
              <span>{suggestionsLabel}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'mine'}
              className={`view-toggle-btn${activeTab === 'mine' ? ' active' : ''}`}
              onClick={() => setActiveTab('mine')}
            >
              <span>
                {myZikrsLabel} ({tasbihCounters.length})
              </span>
            </button>
          </div>
        </div>

        {activeTab === 'suggestions' ? (
          <>
            {/* Category filter chips */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {ZIKR_CATEGORIES.map((cat) => (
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

            {/* Suggestions Grid */}
            <div className="grid-2">
              {filteredSuggestions.map((s) => {
                const existing = tasbihCounters.find((c) => c.id === s.id);
                const isSelected = Boolean(existing && active?.id === existing.id);
                const isPinned = Boolean(existing && existing.pinned !== false);

                return (
                  <SpotlightCard
                    key={s.id}
                    className={`card${isSelected ? ' surah-card--active' : ''}`}
                    style={{ padding: 0, height: '100%' }}
                  >
                    <div
                      className="stack-sm"
                      style={{ padding: '1.1rem 1.15rem', height: '100%', gap: '0.55rem' }}
                    >
                      <div className="row-between" style={{ alignItems: 'flex-start', gap: '0.5rem' }}>
                        <span className="surah-meta-chip">
                          {s.defaultTarget ? `${t.tasbih.target}: ${s.defaultTarget}` : t.tasbih.noTarget}
                        </span>
                        {existing && (
                          <button
                            type="button"
                            className="rc-icon-btn"
                            onClick={() => togglePin(existing.id)}
                            aria-label={isPinned ? `Unpin ${s.label}` : `Pin ${s.label}`}
                            style={{
                              height: '1.9rem',
                              minWidth: '1.9rem',
                              padding: '0 0.45rem',
                              color: isPinned ? '#f0d797' : undefined,
                              borderColor: isPinned ? 'rgba(230, 198, 117, 0.42)' : undefined,
                            }}
                          >
                            {isPinned ? <Pin size={13} aria-hidden="true" /> : <PinOff size={13} aria-hidden="true" />}
                          </button>
                        )}
                      </div>

                      <p
                        className="arabic-text"
                        style={{
                          margin: 0,
                          fontSize: 'calc(1.3rem * var(--arabic-scale))',
                          lineHeight: 1.75,
                          color: '#f2dda2',
                        }}
                      >
                        {s.arabic}
                      </p>

                      <strong style={{ fontSize: '0.96rem', color: 'var(--text-primary)' }}>
                        {s.label}
                      </strong>

                      <p
                        style={{
                          margin: 0,
                          fontSize: '0.82rem',
                          color: 'var(--text-secondary)',
                          fontFamily: language === 'bn' ? 'var(--font-bengali)' : 'var(--font-sans)',
                        }}
                      >
                        {language === 'bn' ? s.meaningBn : s.meaningEn}
                      </p>

                      <div
                        className="row-between"
                        style={{
                          marginTop: 'auto',
                          paddingTop: '0.55rem',
                          borderTop: '1px solid rgba(214, 232, 213, 0.12)',
                        }}
                      >
                        {existing ? (
                          <span style={{ fontSize: '0.78rem', color: '#8ce0ad', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                            <Check size={13} aria-hidden="true" />
                            <span>Added · {existing.count}</span>
                          </span>
                        ) : (
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                            Built-in
                          </span>
                        )}

                        <button
                          type="button"
                          className={`btn ${isSelected ? 'btn-secondary' : 'btn-primary'}`}
                          style={{ minHeight: '2.05rem', padding: '0 0.8rem', borderRadius: '9999px', fontSize: '0.78rem' }}
                          onClick={() => addOrSelectSuggestion(s)}
                        >
                          {!existing && <Plus size={14} aria-hidden="true" />}
                          <span>{isSelected ? 'Active' : existing ? 'Start' : 'Add & Start'}</span>
                        </button>
                      </div>
                    </div>
                  </SpotlightCard>
                );
              })}
            </div>
          </>
        ) : (
          <div className="stack-sm">
            {tasbihCounters.map((counter) => {
              const isSelected = active?.id === counter.id;
              const isPinned = counter.pinned !== false;
              return (
                <SpotlightCard
                  key={counter.id}
                  className={`card${isSelected ? ' surah-card--active' : ''}`}
                  style={{ padding: 0 }}
                >
                  <div
                    className="row-between"
                    style={{ padding: '0.95rem 1.15rem', flexWrap: 'wrap', gap: '0.75rem' }}
                  >
                    <div className="stack-sm" style={{ gap: '0.15rem', flex: '1 1 180px', minWidth: 0 }}>
                      {counter.arabic && (
                        <span
                          className="arabic-inline"
                          style={{
                            color: '#f2dda2',
                            fontSize: '1.22rem',
                            alignSelf: 'flex-start',
                            textAlign: 'start',
                          }}
                        >
                          {counter.arabic}
                        </span>
                      )}
                      <strong style={{ fontSize: '0.96rem', color: 'var(--text-primary)' }}>
                        {counter.label}
                      </strong>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' }}>
                        Count: {counter.count}
                        {counter.target ? ` / ${counter.target}` : ''}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="rc-icon-btn"
                        onClick={() => togglePin(counter.id)}
                        aria-label={isPinned ? `Unpin ${counter.label}` : `Pin ${counter.label}`}
                        style={{
                          padding: '0 0.65rem',
                          color: isPinned ? '#f0d797' : undefined,
                          borderColor: isPinned ? 'rgba(230, 198, 117, 0.42)' : undefined,
                        }}
                      >
                        {isPinned ? <Pin size={13} aria-hidden="true" /> : <PinOff size={13} aria-hidden="true" />}
                        <span>{isPinned ? 'Pinned' : 'Pin'}</span>
                      </button>

                      <button
                        type="button"
                        className={`btn ${isSelected ? 'btn-secondary' : 'btn-primary'}`}
                        style={{ minHeight: '2.15rem', padding: '0 0.85rem', borderRadius: '9999px', fontSize: '0.8rem' }}
                        onClick={() => {
                          setSelectedId(counter.id);
                          scrollToCounter();
                        }}
                      >
                        {isSelected ? 'Active' : 'Start'}
                      </button>

                      {tasbihCounters.length > 1 && (
                        <button
                          type="button"
                          className="rc-icon-btn"
                          onClick={() => removeCounter(counter.id)}
                          aria-label={`Delete ${counter.label}`}
                          style={{ color: '#f0b5ae' }}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        )}
      </section>

      {/* Add custom counter */}
      <div className="card stack-md">
        <div className="stack-sm" style={{ gap: '0.2rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 700 }}>{t.tasbih.customCounter}</h2>
          <p className="field-hint" style={{ margin: 0 }}>
            Create your own zikr with optional Arabic text, target count, and quick-toggle pin.
          </p>
        </div>

        <div className="grid-2">
          <div>
            <label className="field-label" htmlFor="new-tasbih-label">
              Zikr name
            </label>
            <input
              id="new-tasbih-label"
              className="input"
              type="text"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="e.g. Astaghfirullah"
            />
          </div>

          <div>
            <label className="field-label" htmlFor="new-tasbih-arabic">
              Arabic (optional)
            </label>
            <input
              id="new-tasbih-arabic"
              className="input"
              dir="rtl"
              type="text"
              value={newArabic}
              onChange={(e) => setNewArabic(e.target.value)}
              placeholder="أَسْتَغْفِرُ ٱللَّهَ"
            />
          </div>
        </div>

        <div className="row-between" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginInlineEnd: '0.25rem' }}>
              {t.tasbih.target}:
            </span>
            {TARGET_PRESETS.map((preset) => (
              <button
                key={String(preset)}
                type="button"
                className={`btn ${newTarget === preset ? 'btn-primary' : 'btn-secondary'}`}
                style={{ minHeight: '2rem', padding: '0 0.7rem', borderRadius: '9999px', fontSize: '0.78rem' }}
                onClick={() => setNewTarget(preset)}
              >
                {preset ?? 'None'}
              </button>
            ))}
          </div>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', cursor: 'pointer', fontSize: '0.86rem' }}>
            <input
              type="checkbox"
              checked={newPinned}
              onChange={(e) => setNewPinned(e.target.checked)}
              style={{ width: '1.05rem', height: '1.05rem' }}
            />
            <span>Pin to quick toggle</span>
          </label>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <p className="field-hint" style={{ margin: 0, maxWidth: '34rem' }}>
            {t.tasbih.note}
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={addCustomCounter}
            disabled={!newLabel.trim()}
          >
            <Plus size={16} aria-hidden="true" />
            <span>{t.tasbih.addCounter}</span>
          </button>
        </div>
      </div>
    </>
  );
}
