import { useId } from 'react';
import { useI18n } from '../i18n/I18nProvider';

interface QuranLoaderProps {
  label?: string;
  compact?: boolean;
}

export function QuranLoader({ label, compact = false }: QuranLoaderProps) {
  const { t } = useI18n();
  const uid = useId().replace(/:/g, '');
  const goldId = `wird-loader-gold-${uid}`;
  const size = compact ? 52 : 76;

  return (
    <div
      className={compact ? 'quran-loader quran-loader--compact' : 'card quran-loader'}
      role="status"
      aria-live="polite"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 80 80"
        fill="none"
        aria-hidden="true"
        className="quran-loader__svg"
      >
        <defs>
          <linearGradient id={goldId} x1="12" y1="12" x2="68" y2="68" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F2DDA2" />
            <stop offset="50%" stopColor="#B99A5B" />
            <stop offset="100%" stopColor="#8A6C33" />
          </linearGradient>
        </defs>

        {/* Slowly rotating 8-point Rub el Hizb halo */}
        <g className="quran-loader__ring">
          <rect
            x="16"
            y="16"
            width="48"
            height="48"
            rx="6"
            stroke={`url(#${goldId})`}
            strokeWidth="2"
            strokeOpacity="0.65"
          />
          <rect
            x="16"
            y="16"
            width="48"
            height="48"
            rx="6"
            transform="rotate(45 40 40)"
            stroke={`url(#${goldId})`}
            strokeWidth="2"
            strokeOpacity="0.65"
          />
        </g>

        {/* Center emerald disc */}
        <circle cx="40" cy="40" r="20" fill="#173D2B" stroke={`url(#${goldId})`} strokeWidth="1.8" />

        {/* Pulsing open Quran icon */}
        <g className="quran-loader__book" stroke="#F7F5EF" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M40 34C37.5 32.2 33.5 32 30 33V45C33.5 44 37.5 44.2 40 46" />
          <path d="M40 34C42.5 32.2 46.5 32 50 33V45C46.5 44 42.5 44.2 40 46" />
          <line x1="40" y1="34" x2="40" y2="46" />
        </g>
      </svg>

      <span className="quran-loader__label">{label ?? t.common.loading}</span>
    </div>
  );
}
