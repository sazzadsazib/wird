import type { CSSProperties, ReactNode } from 'react';

interface AuroraProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/**
 * Inspired by React Bits Aurora.
 * Very restrained, slow-breathing forest/sage/gold wash behind hero content.
 */
export function Aurora({ children, className = '', style }: AuroraProps) {
  return (
    <div className={`rb-aurora ${className}`.trim()} style={style}>
      <div className="rb-aurora__layer rb-aurora__layer--1" aria-hidden="true" />
      <div className="rb-aurora__layer rb-aurora__layer--2" aria-hidden="true" />
      <div className="rb-aurora__content">{children}</div>
    </div>
  );
}
