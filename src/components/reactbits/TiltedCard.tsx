import { useRef, useState, type MouseEvent, type ReactNode } from 'react';

interface TiltedCardProps {
  children: ReactNode;
  maxTiltDeg?: number;
  className?: string;
}

/**
 * Inspired by React Bits TiltedCard.
 * Restrained 3D perspective tilt on hover for hero surfaces.
 */
export function TiltedCard({ children, maxTiltDeg = 3.5, className = '' }: TiltedCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [hovering, setHovering] = useState(false);

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width - 0.5;
    const yPct = (e.clientY - rect.top) / rect.height - 0.5;
    setHovering(true);
    setTilt({
      rx: -yPct * maxTiltDeg * 2,
      ry: xPct * maxTiltDeg * 2,
    });
  };

  const handleLeave = () => {
    setHovering(false);
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <div
      ref={ref}
      className={className}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ perspective: '1000px' }}
    >
      <div
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transformStyle: 'preserve-3d',
          transition: hovering
            ? 'transform 120ms ease-out'
            : 'transform 500ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {children}
      </div>
    </div>
  );
}
