import type { CSSProperties, ReactNode } from 'react';

interface StarBorderProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  color?: string;
  speedSec?: number;
}

/**
 * Inspired by React Bits StarBorder.
 * Delicate rotating gold highlight tracing a pill/button border.
 */
export function StarBorder({
  children,
  className = '',
  style,
  color = '#B99A5B',
  speedSec = 6,
}: StarBorderProps) {
  return (
    <div
      className={`rb-star-border ${className}`.trim()}
      style={{
        ['--rb-star-color' as string]: color,
        ['--rb-star-speed' as string]: `${speedSec}s`,
        ...style,
      }}
    >
      <div className="rb-star-border__glow" aria-hidden="true" />
      <div className="rb-star-border__inner">{children}</div>
    </div>
  );
}
