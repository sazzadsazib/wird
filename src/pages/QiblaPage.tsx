import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Compass,
  LocateFixed,
  MapPin,
  Navigation,
} from 'lucide-react';
import { BlurText } from '../components/reactbits/BlurText';
import { CountUp } from '../components/reactbits/CountUp';
import { ReflectiveCard } from '../components/reactbits/ReflectiveCard';
import { calculateQiblaBearing } from '../domain/prayerSchedule';
import { useI18n } from '../i18n/I18nProvider';
import { usePreferences } from '../storage/PreferencesProvider';

type CompassState = 'idle' | 'active' | 'unsupported' | 'denied';

interface DeviceOrientationEventWithWebkit extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
  webkitCompassAccuracy?: number;
}

function getScreenOrientationAngle(): number {
  if (typeof screen !== 'undefined' && screen.orientation && typeof screen.orientation.angle === 'number') {
    return screen.orientation.angle;
  }
  const legacy = (window as unknown as { orientation?: number }).orientation;
  return typeof legacy === 'number' ? legacy : 0;
}

/**
 * Computes clockwise compass heading from North [0, 360) from W3C DeviceOrientation Euler angles
 * (intrinsic Z-X'-Y''). Uses the top-edge vector when the phone is roughly flat and switches
 * to the back-camera vector when held upright so tilt doesn't corrupt the heading.
 */
function computeAbsoluteHeading(alphaDeg: number, betaDeg: number, gammaDeg: number): number {
  const deg = Math.PI / 180;
  const a = alphaDeg * deg;
  const b = betaDeg * deg;
  const g = gammaDeg * deg;

  const cA = Math.cos(a);
  const sA = Math.sin(a);
  const cB = Math.cos(b);
  const sB = Math.sin(b);
  const cG = Math.cos(g);
  const sG = Math.sin(g);

  let east: number;
  let north: number;

  if (Math.abs(cB) >= 0.4) {
    // Device held roughly flat / angled: project phone top edge (0, 1, 0) onto horizontal ENU plane.
    east = -sA * cB;
    north = cA * cB;
  } else {
    // Device held upright (portrait camera stance): project back-of-device (0, 0, -1) onto ENU plane.
    east = -cA * sG - sA * sB * cG;
    north = -sA * sG + cA * sB * cG;
  }

  let heading = Math.atan2(east, north) * (180 / Math.PI);
  heading += getScreenOrientationAngle();
  return ((heading % 360) + 360) % 360;
}

/** Shortest signed angle delta in (-180, 180]. */
function shortestAngleDelta(fromDeg: number, toDeg: number): number {
  return ((((toDeg - fromDeg) % 360) + 540) % 360) - 180;
}

export function QiblaPage() {
  const { t } = useI18n();
  const { preferences, updatePreferences } = usePreferences();
  const [compassState, setCompassState] = useState<CompassState>('idle');
  const [deviceHeading, setDeviceHeading] = useState<number | null>(null);
  const [isRelativeOnly, setIsRelativeOnly] = useState(false);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [locating, setLocating] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  const hasAbsoluteRef = useRef(false);
  const smoothedHeadingRef = useRef<number | null>(null);
  const continuousDialRef = useRef<number>(0);
  const continuousPointerRef = useRef<number>(0);
  const [dialAngle, setDialAngle] = useState(0);
  const [pointerAngle, setPointerAngle] = useState(0);

  const bearing = useMemo(
    () => calculateQiblaBearing(preferences.location.latitude, preferences.location.longitude),
    [preferences.location.latitude, preferences.location.longitude]
  );

  // Sync static pointer when compass is idle or bearing changes while idle.
  useEffect(() => {
    if (compassState !== 'active' || deviceHeading === null) {
      continuousDialRef.current = 0;
      continuousPointerRef.current = bearing;
      setDialAngle(0);
      setPointerAngle(bearing);
    }
  }, [bearing, compassState, deviceHeading]);

  useEffect(() => {
    if (compassState !== 'active') {
      hasAbsoluteRef.current = false;
      smoothedHeadingRef.current = null;
      setDeviceHeading(null);
      setIsRelativeOnly(false);
      setAccuracy(null);
      return;
    }

    let relativeTimer: number | null = null;

    const applyHeading = (rawHeading: number, acc: number | null) => {
      const normalized = ((rawHeading % 360) + 360) % 360;
      if (smoothedHeadingRef.current === null) {
        smoothedHeadingRef.current = normalized;
      } else {
        const delta = shortestAngleDelta(smoothedHeadingRef.current, normalized);
        smoothedHeadingRef.current = ((smoothedHeadingRef.current + delta * 0.25) % 360 + 360) % 360;
      }

      const h = smoothedHeadingRef.current;
      const targetDial = -h;
      const targetPointer = bearing - h;

      continuousDialRef.current += shortestAngleDelta(continuousDialRef.current, targetDial);
      continuousPointerRef.current += shortestAngleDelta(continuousPointerRef.current, targetPointer);

      setDeviceHeading(h);
      setDialAngle(continuousDialRef.current);
      setPointerAngle(continuousPointerRef.current);
      setAccuracy(acc);
      setIsRelativeOnly(false);
    };

    const handleAbsolute = (event: Event) => {
      const e = event as DeviceOrientationEventWithWebkit;
      if (typeof e.alpha !== 'number' || typeof e.beta !== 'number' || typeof e.gamma !== 'number') {
        return;
      }
      hasAbsoluteRef.current = true;
      if (relativeTimer) {
        window.clearTimeout(relativeTimer);
        relativeTimer = null;
      }
      const heading = computeAbsoluteHeading(e.alpha, e.beta, e.gamma);
      applyHeading(heading, null);
    };

    const handleOrientation = (event: DeviceOrientationEvent) => {
      const webkit = event as DeviceOrientationEventWithWebkit;

      // iOS Safari provides true magnetic heading directly.
      if (typeof webkit.webkitCompassHeading === 'number' && !Number.isNaN(webkit.webkitCompassHeading)) {
        hasAbsoluteRef.current = true;
        if (relativeTimer) {
          window.clearTimeout(relativeTimer);
          relativeTimer = null;
        }
        const acc =
          typeof webkit.webkitCompassAccuracy === 'number' ? webkit.webkitCompassAccuracy : null;
        // Negative accuracy means the magnetometer is uncalibrated/unreliable.
        if (acc !== null && acc < 0) {
          setAccuracy(acc);
          return;
        }
        applyHeading(webkit.webkitCompassHeading, acc);
        return;
      }

      // Skip relative fallback events once an absolute compass stream is active.
      if (hasAbsoluteRef.current) return;

      if (
        event.absolute === true &&
        typeof event.alpha === 'number' &&
        typeof event.beta === 'number' &&
        typeof event.gamma === 'number'
      ) {
        hasAbsoluteRef.current = true;
        if (relativeTimer) {
          window.clearTimeout(relativeTimer);
          relativeTimer = null;
        }
        applyHeading(computeAbsoluteHeading(event.alpha, event.beta, event.gamma), null);
        return;
      }

      // Only relative gyro readings are arriving: warn instead of displaying a wrong heading.
      if (!relativeTimer && !hasAbsoluteRef.current) {
        relativeTimer = window.setTimeout(() => {
          if (!hasAbsoluteRef.current) {
            setIsRelativeOnly(true);
          }
        }, 1200);
      }
    };

    const hasAbsEvent = 'ondeviceorientationabsolute' in window;
    if (hasAbsEvent) {
      window.addEventListener('deviceorientationabsolute', handleAbsolute, true);
    }
    window.addEventListener('deviceorientation', handleOrientation, true);

    return () => {
      if (relativeTimer) window.clearTimeout(relativeTimer);
      if (hasAbsEvent) {
        window.removeEventListener('deviceorientationabsolute', handleAbsolute, true);
      }
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, [compassState, bearing]);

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

  const refreshGps = () => {
    setGpsError(null);
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not available in this browser.');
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
        setGpsError('Unable to access GPS location. You can set your city in Settings.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const turnDiff =
    compassState === 'active' && deviceHeading !== null
      ? shortestAngleDelta(deviceHeading, bearing)
      : null;
  const isAligned = turnDiff !== null && Math.abs(turnDiff) <= 5;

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
              flexWrap: 'wrap',
              justifyContent: 'center',
            }}
          >
            <MapPin size={15} color="var(--accent-gold)" aria-hidden="true" />
            <span>
              {preferences.location.label} ({preferences.location.latitude.toFixed(3)}°,{' '}
              {preferences.location.longitude.toFixed(3)}°)
            </span>
          </div>

          {turnDiff !== null && (
            <div
              className={`badge${isAligned ? '' : ' badge-gold'}`}
              style={{
                padding: '0.35rem 0.85rem',
                fontSize: '0.84rem',
                gap: '0.4rem',
                backgroundColor: isAligned ? 'rgba(99, 207, 145, 0.22)' : undefined,
                color: isAligned ? '#8ce0ad' : undefined,
                border: isAligned
                  ? '1px solid rgba(99, 207, 145, 0.55)'
                  : '1px solid rgba(230, 198, 117, 0.42)',
              }}
            >
              {isAligned ? (
                <>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  <span>Aligned with Qibla</span>
                </>
              ) : (
                <span>
                  Turn {turnDiff > 0 ? 'right' : 'left'} {Math.round(Math.abs(turnDiff))}°
                </span>
              )}
            </div>
          )}

          <svg
            width="240"
            height="240"
            viewBox="0 0 220 220"
            role="img"
            aria-label={`${t.qibla.bearingLabel}: ${bearing} degrees clockwise from true north`}
            style={{
              filter: isAligned ? 'drop-shadow(0 0 18px rgba(99, 207, 145, 0.42))' : undefined,
              transition: 'filter 250ms ease',
            }}
          >
            {/* Static top-of-device reference tick */}
            <polygon points="110,12 104,2 116,2" fill={isAligned ? '#63cf91' : '#f0d797'} />
            <circle
              cx="110"
              cy="110"
              r="94"
              fill="rgba(12, 34, 24, 0.72)"
              stroke={isAligned ? 'rgba(99, 207, 145, 0.78)' : 'rgba(185, 224, 198, 0.28)'}
              strokeWidth={isAligned ? '3' : '2'}
            />
            <circle
              cx="110"
              cy="110"
              r="74"
              fill="none"
              stroke="rgba(185, 224, 198, 0.16)"
              strokeWidth="1"
              strokeDasharray="4 6"
            />
            <g
              transform={`rotate(${dialAngle} 110 110)`}
              style={{ transition: 'transform 120ms linear' }}
            >
              <text x="110" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="#e6c675">
                N
              </text>
              <text x="191" y="114" textAnchor="middle" fontSize="12" fill="var(--rc-muted)">
                E
              </text>
              <text x="110" y="196" textAnchor="middle" fontSize="12" fill="var(--rc-muted)">
                S
              </text>
              <text x="29" y="114" textAnchor="middle" fontSize="12" fill="var(--rc-muted)">
                W
              </text>
              {/* Small north tick mark on ring */}
              <line x1="110" y1="16" x2="110" y2="22" stroke="#e6c675" strokeWidth="2.5" strokeLinecap="round" />
            </g>
            <g
              transform={`rotate(${pointerAngle} 110 110)`}
              style={{ transition: 'transform 120ms linear' }}
            >
              <line
                x1="110"
                y1="110"
                x2="110"
                y2="42"
                stroke={isAligned ? '#63cf91' : 'var(--accent-primary)'}
                strokeWidth="4"
                strokeLinecap="round"
              />
              <polygon points="110,26 100,48 120,48" fill={isAligned ? '#8ce0ad' : 'var(--accent-gold)'} />
            </g>
            <circle cx="110" cy="110" r="7" fill={isAligned ? '#63cf91' : 'var(--accent-primary)'} />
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
            {compassState === 'active' && isRelativeOnly && (
              <p className="field-hint" style={{ marginTop: '0.45rem', color: '#f2c96b' }}>
                Your browser only provided relative motion data (not magnetic north). Hold the phone flat, calibrate in a figure-8 motion, or align using the {bearing}° bearing above with a physical/map compass.
              </p>
            )}
            {compassState === 'active' && !isRelativeOnly && deviceHeading === null && (
              <p className="field-hint" style={{ marginTop: '0.45rem' }}>
                {accuracy !== null && accuracy < 0
                  ? 'Compass needs calibration. Move your phone in a figure-8 motion away from metal/magnets.'
                  : 'Waiting for absolute compass sensor… (desktop browsers and some devices lack a magnetometer.)'}
              </p>
            )}
            {compassState === 'active' && deviceHeading !== null && (
              <p className="field-hint" style={{ marginTop: '0.45rem' }}>
                Live heading: {Math.round(deviceHeading)}° from North
                {accuracy !== null && accuracy > 0 ? ` (±${Math.round(accuracy)}°)` : ''}
              </p>
            )}
            {compassState === 'unsupported' && (
              <p className="field-hint" style={{ marginTop: '0.45rem' }}>
                Compass sensors are not supported in this browser. Use the bearing above with a map.
              </p>
            )}
            {compassState === 'denied' && (
              <p className="field-hint" style={{ marginTop: '0.45rem' }}>
                Motion/compass permission was denied. You can still use the calculated bearing above.
              </p>
            )}
            {gpsError && (
              <p className="field-hint" style={{ marginTop: '0.45rem', color: '#f0b5ae' }}>
                {gpsError}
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
            <button
              type="button"
              className="btn btn-secondary"
              onClick={refreshGps}
              disabled={locating}
            >
              <LocateFixed size={15} aria-hidden="true" />
              <span>{locating ? 'Locating…' : 'Use my GPS'}</span>
            </button>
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
