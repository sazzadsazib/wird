import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, MapPin, AlertTriangle, Navigation } from 'lucide-react';
import { BlurText } from '../components/reactbits/BlurText';
import { CountUp } from '../components/reactbits/CountUp';
import { ReflectiveCard } from '../components/reactbits/ReflectiveCard';
import { calculateQiblaBearing } from '../domain/prayerSchedule';
import { useI18n } from '../i18n/I18nProvider';
import { usePreferences } from '../storage/PreferencesProvider';

type CompassState = 'idle' | 'active' | 'unsupported' | 'denied';

interface DeviceOrientationEventWithWebkit extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}

export function QiblaPage() {
  const { t } = useI18n();
  const { preferences } = usePreferences();
  const [compassState, setCompassState] = useState<CompassState>('idle');
  const [deviceHeading, setDeviceHeading] = useState<number | null>(null);

  const bearing = useMemo(
    () => calculateQiblaBearing(preferences.location.latitude, preferences.location.longitude),
    [preferences.location.latitude, preferences.location.longitude]
  );

  useEffect(() => {
    if (compassState !== 'active') return;

    const handleOrientation = (event: DeviceOrientationEvent) => {
      const webkit = event as DeviceOrientationEventWithWebkit;
      if (typeof webkit.webkitCompassHeading === 'number') {
        setDeviceHeading(webkit.webkitCompassHeading);
      } else if (typeof event.alpha === 'number') {
        setDeviceHeading((360 - event.alpha) % 360);
      }
    };

    window.addEventListener('deviceorientation', handleOrientation, true);
    return () => window.removeEventListener('deviceorientation', handleOrientation, true);
  }, [compassState]);

  const enableCompass = async () => {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      setCompassState('unsupported');
      return;
    }

    const maybePermission = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };

    if (typeof maybePermission.requestPermission === 'function') {
      try {
        const res = await maybePermission.requestPermission();
        if (res === 'granted') {
          setCompassState('active');
        } else {
          setCompassState('denied');
        }
      } catch {
        setCompassState('denied');
      }
    } else {
      setCompassState('active');
    }
  };

  const dialRotation =
    compassState === 'active' && deviceHeading !== null ? -deviceHeading : 0;
  const pointerAngle = bearing + dialRotation;

  return (
    <>
      <div className="stack-sm">
        <Link to="/explore" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem' }}>
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{t.nav.explore}</span>
        </Link>
        <div className="page-header">
          <h1 className="page-title">
            <BlurText text={t.qibla.title} />
          </h1>
          <p className="page-subtitle">{t.qibla.subtitle}</p>
        </div>
      </div>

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
        <section
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: '1rem',
            padding: '1rem 0.5rem',
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.85rem',
              color: 'var(--rc-muted)',
            }}
          >
            <MapPin size={15} color="var(--accent-gold)" aria-hidden="true" />
            <span>
              {preferences.location.label} ({preferences.location.latitude.toFixed(3)}°,{' '}
              {preferences.location.longitude.toFixed(3)}°)
            </span>
          </div>

          <svg
            width="230"
            height="230"
            viewBox="0 0 220 220"
            role="img"
            aria-label={`${t.qibla.bearingLabel}: ${bearing} degrees clockwise from true north`}
          >
            <circle
              cx="110"
              cy="110"
              r="96"
              fill="rgba(12, 34, 24, 0.72)"
              stroke="rgba(185, 224, 198, 0.28)"
              strokeWidth="2"
            />
            <circle
              cx="110"
              cy="110"
              r="76"
              fill="none"
              stroke="rgba(185, 224, 198, 0.16)"
              strokeWidth="1"
              strokeDasharray="4 6"
            />
            <g transform={`rotate(${dialRotation} 110 110)`}>
              <text x="110" y="29" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--rc-muted)">
                N
              </text>
              <text x="195" y="114" textAnchor="middle" fontSize="12" fill="var(--rc-muted)">
                E
              </text>
              <text x="110" y="200" textAnchor="middle" fontSize="12" fill="var(--rc-muted)">
                S
              </text>
              <text x="25" y="114" textAnchor="middle" fontSize="12" fill="var(--rc-muted)">
                W
              </text>
            </g>
            <g
              transform={`rotate(${pointerAngle} 110 110)`}
              style={{ transition: 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)' }}
            >
              <line
                x1="110"
                y1="110"
                x2="110"
                y2="38"
                stroke="var(--accent-primary)"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <polygon points="110,26 101,46 119,46" fill="var(--accent-gold)" />
            </g>
            <circle cx="110" cy="110" r="7" fill="var(--accent-primary)" />
          </svg>

          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--rc-muted)', fontWeight: 600 }}>
              {t.qibla.bearingLabel}
            </span>
            <div style={{ fontSize: '2.25rem', fontWeight: 700, color: 'var(--rc-ink)' }}>
              <CountUp to={bearing} decimals={1} suffix="°" />
            </div>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--rc-muted)' }}>
              {t.qibla.fromNorth}
            </p>
            {compassState === 'active' && (
              <p className="field-hint" style={{ marginTop: '0.4rem' }}>
                {deviceHeading === null
                  ? 'Listening for compass sensor… (if this stays blank, your device may not expose a magnetometer.)'
                  : `Estimated device heading: ${Math.round(deviceHeading)}° (sensor accuracy not guaranteed)`}
              </p>
            )}
            {compassState === 'unsupported' && (
              <p className="field-hint" style={{ marginTop: '0.4rem' }}>
                Compass sensors are not supported in this browser. Use the bearing above with a map.
              </p>
            )}
            {compassState === 'denied' && (
              <p className="field-hint" style={{ marginTop: '0.4rem' }}>
                Motion/compass permission was denied. You can still use the calculated bearing above.
              </p>
            )}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center' }}>
            {compassState !== 'active' ? (
              <button type="button" className="btn btn-primary" onClick={enableCompass}>
                <Navigation size={15} aria-hidden="true" />
                <span>Enable live compass</span>
              </button>
            ) : (
              <button type="button" className="btn btn-secondary" onClick={() => setCompassState('idle')}>
                Stop live compass
              </button>
            )}
            <Link to="/settings" className="btn btn-secondary">
              <Compass size={16} aria-hidden="true" />
              <span>{t.settings.locationSection}</span>
            </Link>
          </div>
        </section>
      </ReflectiveCard>

      <div className="notice notice-warn">
        <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '0.1rem' }} aria-hidden="true" />
        <div className="stack-sm" style={{ gap: '0.35rem' }}>
          <strong>{t.qibla.calibrationTitle}</strong>
          <span>{t.qibla.sensorNotice}</span>
          <span>{t.qibla.calibrationBody}</span>
        </div>
      </div>
    </>
  );
}
