import { useRef, useState, type PointerEvent, type ReactNode, type CSSProperties } from 'react';

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  spotlightColor?: string;
  shiny?: boolean;
}

/**
 * Inspired by React Bits SpotlightCard.
 * Uses a glossy reflective metallic base with a calm specular radial glare
 * that tracks pointer movement across both mouse and touch devices.
 */
export function SpotlightCard({
  children,
  className = '',
  style,
  spotlightColor = 'rgba(202, 232, 212, 0.2)',
  shiny = true,
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div
      ref={ref}
      className={`spotlight-card${shiny ? ' shiny-surface' : ''} ${className}`.trim()}
      style={style}
      onPointerMove={handleMove}
      onPointerEnter={(e) => {
        handleMove(e);
        setOpacity(1);
      }}
      onPointerDown={(e) => {
        handleMove(e);
        setOpacity(0.95);
      }}
      onPointerUp={() => setOpacity(0)}
      onPointerCancel={() => setOpacity(0)}
      onPointerLeave={() => setOpacity(0)}
    >
      <div
        aria-hidden="true"
        className="spotlight-card__glow"
        style={{
          opacity,
          background: `radial-gradient(290px circle at ${pos.x}px ${pos.y}px, ${spotlightColor}, transparent 68%)`,
        }}
      />
      <div className="spotlight-card__content">{children}</div>
      {shiny && <span className="shiny-surface__rim" aria-hidden="true" />}
    </div>
  );
}
