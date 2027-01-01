import { useState } from 'react';
import { RotateCcw, Plus, CheckCircle2 } from 'lucide-react';
import { BlurText } from '../components/reactbits/BlurText';
import { ClickSpark } from '../components/reactbits/ClickSpark';
import { Magnet } from '../components/reactbits/Magnet';
import { ReflectiveCard } from '../components/reactbits/ReflectiveCard';
import { useI18n } from '../i18n/I18nProvider';
import { usePreferences } from '../storage/PreferencesProvider';

const RING_RADIUS = 112;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function TasbihPage() {
  const { t } = useI18n();
  const { preferences, tasbihCounters, updateTasbihCounters } = usePreferences();
  const [selectedId, setSelectedId] = useState(tasbihCounters[0]?.id ?? 'subhanallah');
  const [newLabel, setNewLabel] = useState('');
  const [pressed, setPressed] = useState(false);

  const active = tasbihCounters.find((c) => c.id === selectedId) ?? tasbihCounters[0];
  const progress =
    active && active.target && active.target > 0
      ? Math.min(1, active.count / active.target)
      : 0;
  const strokeOffset = RING_CIRCUMFERENCE * (1 - progress);
  const reachedTarget = Boolean(active?.target && active.count >= active.target);

  const increment = () => {
    if (!active) return;
    if (preferences.hapticsEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(15);
    }
    updateTasbihCounters((prev) =>
      prev.map((c) =>
        c.id === active.id ? { ...c, count: c.count + 1, updatedAt: new Date().toISOString() } : c
      )
    );
  };

  const resetCounter = () => {
    if (!active) return;
    if (!window.confirm(t.tasbih.resetConfirm)) return;
    updateTasbihCounters((prev) =>
      prev.map((c) => (c.id === active.id ? { ...c, count: 0, updatedAt: new Date().toISOString() } : c))
    );
  };

  const addCounter = () => {
    const trimmed = newLabel.trim();
    if (!trimmed) return;
    const id = `custom-${Date.now()}`;
    updateTasbihCounters((prev) => [
      ...prev,
      { id, label: trimmed, count: 0, target: null, updatedAt: new Date().toISOString() },
    ]);
    setSelectedId(id);
    setNewLabel('');
  };

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">
          <BlurText text={t.tasbih.title} />
        </h1>
        <p className="page-subtitle">{t.tasbih.subtitle}</p>
      </div>

      {/* Counter Selector */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        {tasbihCounters.map((counter) => {
          const isSelected = active?.id === counter.id;
          return (
            <button
              key={counter.id}
              type="button"
              onClick={() => setSelectedId(counter.id)}
              className={`btn ${isSelected ? 'btn-primary' : 'btn-secondary'}`}
              style={{ minHeight: '2.4rem', padding: '0 0.9rem' }}
            >
              <span>{counter.label}</span>
              <span style={{ opacity: 0.75, fontVariantNumeric: 'tabular-nums' }}>{counter.count}</span>
            </button>
          );
        })}
      </div>

      {/* Accessible large tap area with circular progress ring */}
      {active && (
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
          <div className="stack-md" style={{ alignItems: 'center', textAlign: 'center', padding: '1rem 0.5rem' }}>
            <div className="stack-sm" style={{ gap: '0.15rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: 'var(--rc-ink)' }}>{active.label}</h2>
              <span style={{ fontSize: '0.82rem', color: 'var(--rc-muted)' }}>
                {active.target ? `${t.tasbih.target}: ${active.target}` : t.tasbih.noTarget}
              </span>
            </div>

            <Magnet strength={0.08}>
              <ClickSpark sparkColor="#B99A5B" sparkCount={12} sparkRadius={38} durationMs={440}>
                <div style={{ position: 'relative', width: '15.5rem', height: '15.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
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
                        stroke="var(--accent-gold)"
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
                    onPointerLeave={() => setPressed(false)}
                    aria-label={`${active.label}: ${active.count}. ${t.tasbih.tapToCount}`}
                    style={{
                      width: '12.75rem',
                      height: '12.75rem',
                      borderRadius: '9999px',
                      border: active.target ? '2px solid rgba(240, 217, 155, 0.35)' : '3px solid var(--accent-gold)',
                      background: 'var(--bg-hero)',
                      color: 'var(--text-hero)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.35rem',
                      boxShadow: 'var(--shadow-md)',
                      userSelect: 'none',
                      transform: pressed ? 'scale(0.94)' : 'scale(1)',
                      transition: 'transform 140ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  >
                    <span style={{ fontSize: '3.25rem', fontWeight: 700, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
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
                <span>Optional target reached ({active.target}). Continue at your own pace or switch counter.</span>
              </div>
            )}

            <button type="button" className="btn btn-secondary" onClick={resetCounter} disabled={active.count === 0}>
              <RotateCcw size={16} aria-hidden="true" />
              <span>{t.common.reset}</span>
            </button>
          </div>
        </ReflectiveCard>
      )}

      {/* Add custom counter */}
      <div className="card stack-sm">
        <label className="field-label" htmlFor="new-tasbih-label">
          {t.tasbih.customCounter}
        </label>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input
            id="new-tasbih-label"
            className="input"
            type="text"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="e.g. Astaghfirullah"
          />
          <button type="button" className="btn btn-primary" onClick={addCounter} disabled={!newLabel.trim()}>
            <Plus size={16} aria-hidden="true" />
            <span>{t.tasbih.addCounter}</span>
          </button>
        </div>
        <p className="field-hint">{t.tasbih.note}</p>
      </div>
    </>
  );
}
