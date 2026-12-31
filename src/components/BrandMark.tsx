import { useId } from 'react';

interface BrandMarkProps {
  size?: number;
  showWordmark?: boolean;
  variant?: 'compact' | 'hero';
}

export function BrandMark({
  size = 38,
  showWordmark = true,
  variant = 'compact',
}: BrandMarkProps) {
  const uid = useId().replace(/:/g, '');
  const bgId = `wird-bg-${uid}`;
  const goldId = `wird-gold-${uid}`;
  const glowId = `wird-glow-${uid}`;

  const emblem = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      style={{
        flexShrink: 0,
        filter:
          variant === 'hero'
            ? 'drop-shadow(0 10px 24px rgba(14, 38, 27, 0.28))'
            : 'drop-shadow(0 3px 8px rgba(14, 38, 27, 0.22))',
      }}
    >
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0E261B" />
          <stop offset="55%" stopColor="#173D2B" />
          <stop offset="100%" stopColor="#22573E" />
        </linearGradient>
        <linearGradient id={goldId} x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F2DDA2" />
          <stop offset="50%" stopColor="#B99A5B" />
          <stop offset="100%" stopColor="#8A6C33" />
        </linearGradient>
        <radialGradient id={glowId} cx="50%" cy="50%" r="48%">
          <stop offset="0%" stopColor="#F2DDA2" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#F2DDA2" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#${bgId})`} />
      <circle cx="32" cy="32" r="28" fill={`url(#${glowId})`} />
      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="12"
        stroke={`url(#${goldId})`}
        strokeOpacity="0.32"
        strokeWidth="1"
      />
      <rect x="17" y="17" width="30" height="30" rx="3" stroke={`url(#${goldId})`} strokeWidth="2.4" />
      <rect
        x="17"
        y="17"
        width="30"
        height="30"
        rx="3"
        transform="rotate(45 32 32)"
        stroke={`url(#${goldId})`}
        strokeWidth="2.4"
      />
      <circle
        cx="32"
        cy="32"
        r="10.5"
        fill="#0F291D"
        stroke="#F7F5EF"
        strokeWidth="1.8"
        strokeOpacity="0.92"
      />
      <path
        d="M32 24.5C32 24.5 27.5 29.8 27.5 33.1C27.5 35.6 29.5 37.6 32 37.6C34.5 37.6 36.5 35.6 36.5 33.1C36.5 29.8 32 24.5 32 24.5Z"
        fill={`url(#${goldId})`}
      />
      <circle cx="32" cy="33.4" r="1.6" fill="#0E261B" />
    </svg>
  );

  if (variant === 'hero') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.55rem' }}>
        {emblem}
        {showWordmark && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.15rem' }}>
            <span
              style={{
                fontWeight: 800,
                fontSize: '1.75rem',
                letterSpacing: '-0.03em',
                color: 'var(--text-primary)',
                lineHeight: 1.05,
              }}
            >
              Wird
            </span>
            <span
              style={{
                fontSize: '0.78rem',
                fontWeight: 500,
                color: 'var(--text-secondary)',
                letterSpacing: '0.02em',
              }}
            >
              Dua · Hadith · Guidance
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.72rem' }}>
      {emblem}
      {showWordmark && (
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
          <span
            style={{
              fontWeight: 800,
              fontSize: '1.2rem',
              letterSpacing: '-0.03em',
              color: 'var(--text-primary)',
            }}
          >
            Wird
          </span>
          <span
            style={{
              fontSize: '0.66rem',
              fontWeight: 500,
              color: 'var(--text-secondary)',
              letterSpacing: '0.015em',
              whiteSpace: 'nowrap',
            }}
          >
            Dua · Hadith · Guidance
          </span>
        </div>
      )}
    </div>
  );
}
