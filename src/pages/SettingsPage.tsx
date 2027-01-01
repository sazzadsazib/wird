import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Download, Trash2, MapPin, ChevronRight, Info, Bell } from 'lucide-react';
import { sendBrowserNotification } from '../hooks/usePrayerNotifications';
import { CustomSelect } from '../components/CustomSelect';
import { ErrorNotice } from '../components/StateViews';
import { BlurText } from '../components/reactbits/BlurText';
import { ASR_METHODS, PRAYER_METHODS, PRESET_CITIES } from '../domain/prayerMethods';
import type {
  AsrMethodId,
  CalculationMethodId,
  SupportedLanguage,
} from '../domain/types';
import { useI18n } from '../i18n/I18nProvider';
import { usePreferences } from '../storage/PreferencesProvider';

export function SettingsPage() {
  const { t } = useI18n();
  const { preferences, updatePreferences, exportData, resetAllData } = usePreferences();
  const navigate = useNavigate();
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [notifFeedback, setNotifFeedback] = useState<string | null>(null);

  const handleExport = () => {
    const json = exportData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wird-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    if (!window.confirm(t.settings.clearConfirm)) return;
    resetAllData();
  };

  const requestLocation = () => {
    setGpsError(null);
    if (!navigator.geolocation) {
      setGpsError(t.onboarding.gpsDenied);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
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
      () => setGpsError(t.onboarding.gpsDenied),
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">
          <BlurText text={t.settings.title} />
        </h1>
        <p className="page-subtitle">{t.settings.subtitle}</p>
      </div>

      {/* Language & Appearance */}
      <section className="card stack-md">
        <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>{t.settings.appearance}</h2>

        <div>
          <label className="field-label" htmlFor="settings-language">
            {t.settings.language}
          </label>
          <CustomSelect
            id="settings-language"
            value={preferences.language}
            options={[
              { value: 'en', label: 'English' },
              { value: 'bn', label: 'বাংলা (Bangla)' },
              { value: 'ar', label: 'العربية (Arabic)' },
            ]}
            onChange={(next) =>
              updatePreferences((prev) => ({
                ...prev,
                language: next as SupportedLanguage,
              }))
            }
          />
        </div>

        <div>
          <label className="field-label" htmlFor="settings-arabic-size">
            {t.settings.arabicSize}: {Math.round(preferences.arabicFontScale * 100)}%
          </label>
          <input
            id="settings-arabic-size"
            type="range"
            min="0.85"
            max="1.5"
            step="0.05"
            value={preferences.arabicFontScale}
            onChange={(e) =>
              updatePreferences((prev) => ({
                ...prev,
                arabicFontScale: Number(e.target.value),
              }))
            }
            style={{ width: '100%' }}
          />
        </div>

        <label className="row-between" style={{ cursor: 'pointer' }}>
          <span>{t.settings.transliteration}</span>
          <input
            type="checkbox"
            checked={preferences.showTransliteration}
            onChange={(e) =>
              updatePreferences((prev) => ({
                ...prev,
                showTransliteration: e.target.checked,
              }))
            }
            style={{ width: '1.15rem', height: '1.15rem' }}
          />
        </label>

        <label className="row-between" style={{ cursor: 'pointer' }}>
          <span>{t.tasbih.haptics}</span>
          <input
            type="checkbox"
            checked={preferences.hapticsEnabled}
            onChange={(e) =>
              updatePreferences((prev) => ({
                ...prev,
                hapticsEnabled: e.target.checked,
              }))
            }
            style={{ width: '1.15rem', height: '1.15rem' }}
          />
        </label>
      </section>

      {/* Location */}
      <section className="card stack-md">
        <div className="row-between" style={{ flexWrap: 'wrap' }}>
          <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>{t.settings.locationSection}</h2>
          <button type="button" className="btn btn-secondary" onClick={requestLocation}>
            <MapPin size={15} aria-hidden="true" />
            <span>{t.onboarding.useGps}</span>
          </button>
        </div>

        {gpsError && <ErrorNotice message={gpsError} />}

        <CustomSelect
          ariaLabel={t.settings.locationSection}
          value={preferences.location.label}
          options={[
            ...PRESET_CITIES.map((city) => ({ value: city.label, label: city.label })),
            ...(!PRESET_CITIES.some((c) => c.label === preferences.location.label)
              ? [{ value: preferences.location.label, label: preferences.location.label }]
              : []),
          ]}
          onChange={(label) => {
            const city = PRESET_CITIES.find((c) => c.label === label);
            if (!city) return;
            updatePreferences((prev) => ({
              ...prev,
              location: { ...city, updatedAt: new Date().toISOString() },
            }));
          }}
        />
      </section>

      {/* Prayer Calculation */}
      <section className="card stack-md">
        <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>{t.settings.prayerSection}</h2>
        <div className="grid-2">
          <div>
            <label className="field-label" htmlFor="settings-method">
              {t.prayerPage.methodLabel}
            </label>
            <select
              id="settings-method"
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
              {PRAYER_METHODS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="field-label" htmlFor="settings-asr">
              {t.prayerPage.asrLabel}
            </label>
            <select
              id="settings-asr"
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
              {ASR_METHODS.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Notifications */}
      <section className="card stack-sm">
        <label className="row-between" style={{ cursor: 'pointer' }}>
          <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>
            {t.settings.notificationsSection}
          </h2>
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
        <p className="field-hint">{t.settings.notificationLimit}</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ minHeight: '2.2rem', borderRadius: '9999px' }}
            onClick={async () => {
              setNotifFeedback(null);
              if (typeof Notification === 'undefined') {
                setNotifFeedback('This browser does not support web notifications.');
                return;
              }
              const perm =
                Notification.permission === 'granted'
                  ? 'granted'
                  : await Notification.requestPermission();
              if (perm === 'granted') {
                updatePreferences((prev) => ({
                  ...prev,
                  notifications: { ...prev.notifications, enabled: true },
                }));
                const res = await sendBrowserNotification(
                  'Wird — Salat Notification Test',
                  `Notifications are active for ${preferences.location.label}.`
                );
                setNotifFeedback(
                  res.ok
                    ? 'Test notification sent!'
                    : (res.reason ?? 'Could not display notification.')
                );
              } else {
                setNotifFeedback(
                  'Notifications are blocked in your browser settings. Allow them from the address bar lock icon.'
                );
              }
            }}
          >
            <Bell size={14} aria-hidden="true" />
            <span>Test browser notification</span>
          </button>
        </div>
        {notifFeedback && (
          <p className="field-hint" style={{ margin: 0, color: '#8ee8a9' }}>
            {notifFeedback}
          </p>
        )}
      </section>

      {/* Privacy & Data */}
      <section className="card stack-md">
        <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>{t.settings.dataSection}</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
          <button type="button" className="btn btn-secondary" onClick={handleExport}>
            <Download size={16} aria-hidden="true" />
            <span>{t.settings.exportBtn}</span>
          </button>
          <button type="button" className="btn btn-danger" onClick={handleClear}>
            <Trash2 size={16} aria-hidden="true" />
            <span>{t.settings.clearBtn}</span>
          </button>
        </div>
        <button
          type="button"
          className="btn btn-ghost"
          style={{ alignSelf: 'flex-start', paddingLeft: 0 }}
          onClick={() => navigate('/onboarding')}
        >
          {t.settings.rerunOnboarding}
        </button>
      </section>

      {/* Sources & About */}
      <Link
        to="/sources"
        className="card row-between"
        style={{ color: 'var(--text-primary)', textDecoration: 'none' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <Info size={18} color="var(--accent-gold)" aria-hidden="true" />
          <span style={{ fontWeight: 600 }}>{t.settings.aboutLink}</span>
        </div>
        <ChevronRight size={18} aria-hidden="true" />
      </Link>
    </>
  );
}
