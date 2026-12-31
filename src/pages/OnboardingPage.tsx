import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Check, Bell, Globe, SlidersHorizontal } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { ErrorNotice } from '../components/StateViews';
import { AnimatedContent } from '../components/reactbits/AnimatedContent';
import { BlurText } from '../components/reactbits/BlurText';
import { StarBorder } from '../components/reactbits/StarBorder';
import { ASR_METHODS, PRAYER_METHODS, PRESET_CITIES } from '../domain/prayerMethods';
import type { AsrMethodId, CalculationMethodId, SupportedLanguage } from '../domain/types';
import { useI18n } from '../i18n/I18nProvider';
import { usePreferences } from '../storage/PreferencesProvider';

const TOTAL_STEPS = 5;

export function OnboardingPage() {
  const { t } = useI18n();
  const { preferences, updatePreferences } = usePreferences();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);

  const finish = () => {
    updatePreferences((prev) => ({ ...prev, onboardingCompleted: true }));
    navigate('/', { replace: true });
  };

  const requestLocation = () => {
    setGpsError(null);
    if (!navigator.geolocation) {
      setGpsError(t.onboarding.gpsDenied);
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        updatePreferences((prev) => ({
          ...prev,
          location: {
            mode: 'geolocation',
            label: `${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)}`,
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            updatedAt: new Date().toISOString(),
          },
        }));
      },
      () => {
        setLocating(false);
        setGpsError(t.onboarding.gpsDenied);
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  const languageOptions: { id: SupportedLanguage; native: string; sub: string }[] = [
    { id: 'en', native: 'English', sub: 'LTR UI + RTL Arabic' },
    { id: 'bn', native: 'বাংলা', sub: 'Bangla UI + RTL Arabic' },
    { id: 'ar', native: 'العربية', sub: 'RTL Arabic UI' },
  ];

  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '1.5rem 1rem',
        backgroundColor: 'var(--bg-app)',
      }}
    >
      <div style={{ maxWidth: '34rem', width: '100%', margin: '0 auto' }} className="stack-md">
        <div className="row-between">
          <BrandMark size={32} />
          <button type="button" className="btn btn-ghost" onClick={finish}>
            {t.common.skip}
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            gap: '0.35rem',
          }}
          aria-label={`Step ${step + 1} of ${TOTAL_STEPS}`}
        >
          {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
            <span
              key={i}
              style={{
                flex: 1,
                height: '4px',
                borderRadius: '9999px',
                backgroundColor: i <= step ? 'var(--accent-primary)' : 'var(--border-subtle)',
              }}
            />
          ))}
        </div>

        <AnimatedContent key={step} distancePx={10}>
        <div className="card stack-md" style={{ padding: '1.75rem' }}>
          {step === 0 && (
            <div className="stack-md" style={{ alignItems: 'center', textAlign: 'center', padding: '0.5rem 0' }}>
              <BrandMark size={84} variant="hero" />
              <h1 className="page-title">
                <BlurText text={t.onboarding.welcomeTitle} />
              </h1>
              <p style={{ margin: 0, color: 'var(--text-secondary)', maxWidth: '28rem' }}>
                {t.onboarding.welcomeBody}
              </p>
              <div className="notice notice-info" style={{ justifyContent: 'center' }}>
                <span>{t.tagline}</span>
              </div>
            </div>
          )}

          {step === 1 && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Globe size={20} color="var(--accent-gold)" aria-hidden="true" />
                <h1 className="page-title" style={{ fontSize: '1.4rem' }}>
                  {t.onboarding.languageTitle}
                </h1>
              </div>
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{t.onboarding.languageBody}</p>
              <div className="stack-sm">
                {languageOptions.map((opt) => {
                  const selected = preferences.language === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updatePreferences((prev) => ({ ...prev, language: opt.id }))}
                      className="btn btn-secondary"
                      style={{
                        justifyContent: 'space-between',
                        minHeight: '3.5rem',
                        borderColor: selected ? 'var(--accent-primary)' : undefined,
                        backgroundColor: selected ? 'var(--bg-accent-soft)' : undefined,
                      }}
                    >
                      <span style={{ textAlign: 'start' }}>
                        <strong style={{ display: 'block' }}>{opt.native}</strong>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 400 }}>
                          {opt.sub}
                        </span>
                      </span>
                      {selected && <Check size={18} aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <MapPin size={20} color="var(--accent-gold)" aria-hidden="true" />
                <h1 className="page-title" style={{ fontSize: '1.4rem' }}>
                  {t.onboarding.locationTitle}
                </h1>
              </div>
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{t.onboarding.locationBody}</p>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={requestLocation}
                disabled={locating}
              >
                <MapPin size={16} aria-hidden="true" />
                <span>{locating ? t.common.loading : t.onboarding.useGps}</span>
              </button>

              {gpsError && <ErrorNotice message={gpsError} />}

              <div>
                <label className="field-label" htmlFor="onboarding-city">
                  {t.common.manual}
                </label>
                <select
                  id="onboarding-city"
                  className="select"
                  value={preferences.location.label}
                  onChange={(e) => {
                    const city = PRESET_CITIES.find((c) => c.label === e.target.value);
                    if (!city) return;
                    updatePreferences((prev) => ({
                      ...prev,
                      location: { ...city, updatedAt: new Date().toISOString() },
                    }));
                  }}
                >
                  {PRESET_CITIES.map((city) => (
                    <option key={city.label} value={city.label}>
                      {city.label}
                    </option>
                  ))}
                  {!PRESET_CITIES.some((c) => c.label === preferences.location.label) && (
                    <option value={preferences.location.label}>{preferences.location.label}</option>
                  )}
                </select>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <SlidersHorizontal size={20} color="var(--accent-gold)" aria-hidden="true" />
                <h1 className="page-title" style={{ fontSize: '1.4rem' }}>
                  {t.onboarding.methodTitle}
                </h1>
              </div>
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{t.onboarding.methodBody}</p>

              <div>
                <label className="field-label" htmlFor="onboarding-method">
                  {t.prayerPage.methodLabel}
                </label>
                <select
                  id="onboarding-method"
                  className="select"
                  value={preferences.prayerSettings.method}
                  onChange={(e) =>
                    updatePreferences((prev) => ({
                      ...prev,
                      prayerSettings: {
                        ...prev.prayerSettings,
                        method: e.target.value as CalculationMethodId,
                      },
                    }))
                  }
                >
                  {PRAYER_METHODS.map((method) => (
                    <option key={method.id} value={method.id}>
                      {method.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="field-label" htmlFor="onboarding-asr">
                  {t.prayerPage.asrLabel}
                </label>
                <select
                  id="onboarding-asr"
                  className="select"
                  value={preferences.prayerSettings.asrMethod}
                  onChange={(e) =>
                    updatePreferences((prev) => ({
                      ...prev,
                      prayerSettings: {
                        ...prev.prayerSettings,
                        asrMethod: e.target.value as AsrMethodId,
                      },
                    }))
                  }
                >
                  {ASR_METHODS.map((asr) => (
                    <option key={asr.id} value={asr.id}>
                      {asr.label}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Bell size={20} color="var(--accent-gold)" aria-hidden="true" />
                <h1 className="page-title" style={{ fontSize: '1.4rem' }}>
                  {t.onboarding.notifTitle}
                </h1>
              </div>
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{t.onboarding.notifBody}</p>

              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.9rem 1rem',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer',
                }}
              >
                <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>{t.onboarding.enableNotifs}</span>
                <input
                  type="checkbox"
                  checked={preferences.notifications.enabled}
                  onChange={(e) =>
                    updatePreferences((prev) => ({
                      ...prev,
                      notifications: {
                        ...prev.notifications,
                        enabled: e.target.checked,
                      },
                    }))
                  }
                  style={{ width: '1.15rem', height: '1.15rem' }}
                />
              </label>

              <div className="notice notice-info">
                <span>{t.onboarding.finishBody}</span>
              </div>
            </>
          )}

          <div className="row-between" style={{ paddingTop: '0.5rem' }}>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
            >
              {t.common.back}
            </button>

            {step < TOTAL_STEPS - 1 ? (
              <StarBorder speedSec={6}>
                <button type="button" className="btn btn-primary" onClick={() => setStep((s) => s + 1)}>
                  {t.common.continue}
                </button>
              </StarBorder>
            ) : (
              <StarBorder speedSec={5}>
                <button type="button" className="btn btn-primary" onClick={finish}>
                  {t.onboarding.startApp}
                </button>
              </StarBorder>
            )}
          </div>
        </div>
        </AnimatedContent>
      </div>
    </div>
  );
}
