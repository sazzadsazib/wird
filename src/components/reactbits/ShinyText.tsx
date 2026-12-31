import type { CSSProperties } from 'react';

interface ShinyTextProps {
  text: string;
  className?: string;
  style?: CSSProperties;
}

/**
 * Inspired by React Bits ShinyText.
 * Subtle slow warm-gold sheen across short highlight text.
 */
export function ShinyText({ text, className = '', style }: ShinyTextProps) {
  return (
    <span className={`rb-shiny-text ${className}`.trim()} style={style}>
      {text}
    </span>
  );
}
