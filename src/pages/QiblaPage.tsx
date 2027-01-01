import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ChevronDown,
  HelpCircle,
  LocateFixed,
  MapPin,
  Navigation,
} from 'lucide-react';
import { BlurText } from '../components/reactbits/BlurText';
import { CountUp } from '../components/reactbits/CountUp';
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
    east = -sA * cB;
    north = cA * cB;
  } else {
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
  const { t, language } = useI18n();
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

  const isBn = language === 'bn';

  const bearing = useMemo(
    () => calculateQiblaBearing(preferences.location.latitude, preferences.location.longitude),
    [preferences.location.latitude, preferences.location.longitude]
  );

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

      if (typeof webkit.webkitCompassHeading === 'number' && !Number.isNaN(webkit.webkitCompassHeading)) {
        hasAbsoluteRef.current = true;
        if (relativeTimer) {
          window.clearTimeout(relativeTimer);
          relativeTimer = null;
        }
        const acc =
          typeof webkit.webkitCompassAccuracy === 'number' ? webkit.webkitCompassAccuracy : null;
        if (acc !== null && acc < 0) {
          setAccuracy(acc);
          return;
        }
        applyHeading(webkit.webkitCompassHeading, acc);
        return;
      }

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

  const statusText =
    turnDiff !== null
      ? isAligned
        ? isBn
          ? 'আপনি সঠিক দিকেই আছেন'
          : 'Aligned with Qibla'
        : isBn
          ? `${turnDiff > 0 ? 'ডানে' : 'বামে'} ${Math.round(Math.abs(turnDiff))}° ঘুরুন`
          : `Turn ${turnDiff > 0 ? 'right' : 'left'} ${Math.round(Math.abs(turnDiff))}°`
      : isBn
        ? 'সঠিক দিক দেখতে লাইভ কম্পাস চালু করুন'
        : 'Enable live compass to align';

  return (
    <div className="stack-lg">
      {/* Header Row with Back Link, Title, and Location Chip */}
      <div className="row-between" style={{ alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.85rem' }}>
        <div className="stack-sm">
          <Link
            to="/explore"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              fontSize: '0.86rem',
              color: '#8ce0ad',
            }}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>{isBn ? 'আগের' : t.nav.explore}</span>
          </Link>
          <div className="page-header">
            <h1 className="page-title" style={{ color: '#f3fbf5' }}>
              <BlurText text={t.qibla.title} />
            </h1>
            <p className="page-subtitle" style={{ color: 'rgba(216, 238, 224, 0.8)' }}>
              {t.qibla.subtitle}
            </p>
          </div>
        </div>

        <Link to="/settings" className="qibla-location-chip">
          <MapPin size={15} color="#7fe89e" aria-hidden="true" />
          <span>{preferences.location.label}</span>
          <ChevronDown size={14} style={{ opacity: 0.75 }} aria-hidden="true" />
        </Link>
      </div>

      {/* Main Qibla Hero Card with Misty Kaaba Artwork */}
      <section className="qibla-hero-card">
        <img
          src="/images/qibla-kaaba-bg.jpg"
          alt=""
          className="qibla-hero-card__img"
          aria-hidden="true"
        />
        <div className="qibla-hero-card__scrim" aria-hidden="true" />

        <div className="qibla-hero-card__inner">
          {/* Top coordinate indicator */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.84rem',
              color: '#e5f4ea',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            <MapPin size={15} color="#e6c675" aria-hidden="true" />
            <span>
              {preferences.location.label} ({preferences.location.latitude.toFixed(3)}°,{' '}
              {preferences.location.longitude.toFixed(3)}°)
            </span>
          </div>

          {/* 2-Column Compass + Bearing */}
          <div className="qibla-hero-card__grid">
            {/* Glowing SVG Compass */}
            <svg
              width="250"
              height="250"
              viewBox="0 0 220 220"
              role="img"
              aria-label={`${t.qibla.bearingLabel}: ${bearing} degrees clockwise from true north`}
              style={{
                maxWidth: '100%',
                height: 'auto',
                filter: isAligned
                  ? 'drop-shadow(0 0 22px rgba(100, 224, 145, 0.55))'
                  : 'drop-shadow(0 0 18px rgba(82, 208, 134, 0.25))',
                transition: 'filter 250ms ease',
              }}
            >
              {/* Static top-of-device reference marker */}
              <polygon points="110,14 104,2 116,2" fill={isAligned ? '#86ee9f' : '#e6c675'} />
              <circle
                cx="110"
                cy="110"
                r="94"
                fill="rgba(8, 28, 20, 0.8)"
                stroke={isAligned ? '#86ee9f' : '#64d887'}
                strokeWidth={isAligned ? '3' : '2.2'}
              />
              <circle
                cx="110"
                cy="110"
                r="74"
                fill="none"
                stroke="rgba(185, 224, 198, 0.22)"
                strokeWidth="1"
                strokeDasharray="4 6"
              />
              <g
                transform={`rotate(${dialAngle} 110 110)`}
                style={{ transition: 'transform 120ms linear' }}
              >
                <text x="110" y="34" textAnchor="middle" fontSize="14" fontWeight="700" fill="#e6c675">
                  N
                </text>
                <text x="190" y="114" textAnchor="middle" fontSize="13" fill="rgba(220, 240, 227, 0.78)">
                  E
                </text>
                <text x="110" y="195" textAnchor="middle" fontSize="13" fill="rgba(220, 240, 227, 0.78)">
                  S
                </text>
                <text x="30" y="114" textAnchor="middle" fontSize="13" fill="rgba(220, 240, 227, 0.78)">
                  W
                </text>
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
                  stroke="#79e89b"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
                <polygon points="110,25 99,48 121,48" fill="#e6c675" />
              </g>
              <circle cx="110" cy="110" r="8" fill="#79e89b" />
            </svg>

            {/* Right-side Bearing Readout */}
            <div className="qibla-hero-card__bearing">
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.3rem 0.75rem',
                  borderRadius: '9999px',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  color: '#d8f3e2',
                  background: 'rgba(130, 214, 164, 0.16)',
                  border: '1px solid rgba(130, 214, 164, 0.25)',
                }}
              >
                <Navigation size={13} aria-hidden="true" />
                <span>{t.qibla.bearingLabel}</span>
              </span>

              <div
                style={{
                  fontSize: 'clamp(2.8rem, 6vw, 4rem)',
                  fontWeight: 800,
                  lineHeight: 1.05,
                  color: '#ffffff',
                  fontVariantNumeric: 'tabular-nums',
                  letterSpacing: '-0.02em',
                }}
              >
                <CountUp to={bearing} decimals={1} suffix="°" />
              </div>

              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.42rem 1rem',
                  borderRadius: '9999px',
                  fontSize: '0.88rem',
                  fontWeight: 700,
                  background:
                    turnDiff === null || isAligned
                      ? 'linear-gradient(180deg, #98f0b1 0%, #74dc92 100%)'
                      : 'rgba(230, 198, 117, 0.22)',
                  color: turnDiff === null || isAligned ? '#072216' : '#f2df9e',
                  border:
                    turnDiff === null || isAligned
                      ? 'none'
                      : '1px solid rgba(230, 198, 117, 0.45)',
                }}
              >
                {(turnDiff === null || isAligned) && <Check size={15} aria-hidden="true" />}
                <span>{statusText}</span>
              </span>

              <p style={{ margin: 0, fontSize: '0.86rem', color: 'rgba(220, 240, 227, 0.85)' }}>
                {t.qibla.fromNorth}
              </p>

              {compassState === 'active' && isRelativeOnly && (
                <p style={{ margin: 0, fontSize: '0.78rem', color: '#f2c96b' }}>
                  Your browser only provided relative motion data (not magnetic north). Hold the phone flat, calibrate in a figure-8 motion, or align using {bearing}°.
                </p>
              )}
              {compassState === 'active' && !isRelativeOnly && deviceHeading === null && (
                <p style={{ margin: 0, fontSize: '0.78rem', color: 'rgba(220, 240, 227, 0.72)' }}>
                  {accuracy !== null && accuracy < 0
                    ? 'Compass needs calibration. Move your phone in a figure-8 motion away from metal/magnets.'
                    : 'Waiting for absolute compass sensor… (desktop browsers lack a magnetometer.)'}
                </p>
              )}
              {compassState === 'active' && deviceHeading !== null && (
                <p style={{ margin: 0, fontSize: '0.78rem', color: '#9ee8b8' }}>
                  Live heading: {Math.round(deviceHeading)}° from North
                  {accuracy !== null && accuracy > 0 ? ` (±${Math.round(accuracy)}°)` : ''}
                </p>
              )}
              {compassState === 'unsupported' && (
                <p style={{ margin: 0, fontSize: '0.78rem', color: 'rgba(220, 240, 227, 0.78)' }}>
                  Compass sensors are not supported in this browser. Use the bearing above with a map.
                </p>
              )}
              {compassState === 'denied' && (
                <p style={{ margin: 0, fontSize: '0.78rem', color: 'rgba(220, 240, 227, 0.78)' }}>
                  Motion/compass permission was denied. You can still use the calculated bearing above.
                </p>
              )}
              {gpsError && (
                <p style={{ margin: 0, fontSize: '0.78rem', color: '#f0b5ae' }}>
                  {gpsError}
                </p>
              )}
            </div>
          </div>

          {/* Action Buttons Row */}
          <div className="qibla-actions-row">
            {compassState !== 'active' ? (
              <button type="button" className="qibla-btn-primary" onClick={enableCompass}>
                <Navigation size={15} aria-hidden="true" />
                <span>{isBn ? 'লাইভ কম্পাস চালু করুন' : 'Enable live compass'}</span>
              </button>
            ) : (
              <button
                type="button"
                className="qibla-btn-ghost"
                onClick={() => setCompassState('idle')}
              >
                <Navigation size={15} aria-hidden="true" />
                <span>{isBn ? 'লাইভ কম্পাস বন্ধ করুন' : 'Stop live compass'}</span>
              </button>
            )}

            <button
              type="button"
              className="qibla-btn-ghost"
              onClick={refreshGps}
              disabled={locating}
            >
              <LocateFixed size={15} aria-hidden="true" />
              <span>
                {locating ? (isBn ? 'খোঁজা হচ্ছে…' : 'Locating…') : isBn ? 'আমার GPS ব্যবহার করুন' : 'Use my GPS'}
              </span>
            </button>

            <Link to="/settings" className="qibla-btn-ghost">
              <HelpCircle size={15} aria-hidden="true" />
              <span>{t.settings.locationSection}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Warm Amber Important Info Notice Card */}
      <aside className="qibla-notice-card">
        <AlertTriangle
          size={20}
          color="#f0c85c"
          style={{ flexShrink: 0, marginTop: '0.1rem', position: 'relative', zIndex: 1 }}
          aria-hidden="true"
        />
        <div className="qibla-notice-card__content">
          <strong style={{ fontSize: '0.95rem', color: '#f9dfa0' }}>
            {t.qibla.calibrationTitle}
          </strong>
          <span>
            {t.qibla.sensorNotice} {t.qibla.calibrationBody}
          </span>
        </div>

        {/* Subtle Mosque Silhouette */}
        <svg
          className="qibla-notice-card__silhouette"
          viewBox="0 0 260 90"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M0 90V72h22V56c0-5 4-9 9-9s9 4 9 9v16h16V44l4-22 4 22v28h18V60c0-18 14-32 32-32s32 14 32 32v12h16V38l5-26 5 26v34h18V58c0-6 5-11 11-11s11 5 11 11v14h18V46l4-20 4 20v26h18v18H0z" />
        </svg>
      </aside>
    </div>
  );
}
