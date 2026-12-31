import { useId } from 'react';

interface IslamicNumberStarProps {
  value: number | string;
  size?: number;
}

/**
 * Ornate 8-point Rub el Hizb SVG medallion for Surah and Ayah numbering.
 */
export function IslamicNumberStar({ value, size = 44 }: IslamicNumberStarProps) {
  const uid = useId().replace(/:/g, '');
  const goldId = `star-gold-${uid}`;

  return (
    <div
      style={{
        position: 'relative',
        width: size,
        height: size,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <linearGradient id={goldId} x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F2DDA2" />
            <stop offset="50%" stopColor="#C9A962" />
            <stop offset="100%" stopColor="#8F7035" />
          </linearGradient>
        </defs>
        <rect
          x="10.5"
          y="10.5"
          width="27"
          height="27"
          rx="2.5"
          fill="#0D281D"
          stroke={`url(#${goldId})`}
          strokeWidth="1.8"
        />
        <rect
          x="10.5"
          y="10.5"
          width="27"
          height="27"
          rx="2.5"
          transform="rotate(45 24 24)"
          fill="#0D281D"
          stroke={`url(#${goldId})`}
          strokeWidth="1.8"
        />
        <circle cx="24" cy="24" r="11.5" fill="#103224" stroke={`url(#${goldId})`} strokeOpacity="0.45" strokeWidth="1" />
      </svg>
      <span
        style={{
          position: 'relative',
          zIndex: 1,
          fontSize: size < 38 ? '0.72rem' : '0.8rem',
          fontWeight: 700,
          color: '#F2DDA2',
          fontVariantNumeric: 'tabular-nums',
          lineHeight: 1,
        }}
      >
        {value}
      </span>
    </div>
  );
}
