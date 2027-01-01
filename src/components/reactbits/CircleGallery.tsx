import { useEffect, useRef, useState, type ReactNode } from 'react';

export interface CircleGalleryItem {
  id: string;
  content: ReactNode;
}

interface CircleGalleryProps {
  items: CircleGalleryItem[];
  radius?: number;
  cardWidth?: number;
  cardHeight?: number;
  onItemClick?: (index: number) => void;
}

/**
 * Self-contained interactive Circle Gallery with pointer drag & inertial spin.
 * Inspired by React Bits Pro Circle Gallery, styled with Wird emerald/gold tokens.
 */
export function CircleGallery({
  items,
  radius = 126,
  cardWidth = 108,
  cardHeight = 132,
  onItemClick,
}: CircleGalleryProps) {
  const [angle, setAngle] = useState(0);
  const draggingRef = useRef(false);
  const lastXRef = useRef(0);
  const movedRef = useRef(0);
  const velocityRef = useRef(0.08);
  const angleRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduceMotion) return;

    const tick = () => {
      if (!draggingRef.current) {
        // Apply smooth inertia damping toward a very gentle idle drift
        if (Math.abs(velocityRef.current) > 0.04) {
          angleRef.current += velocityRef.current;
          velocityRef.current *= 0.96;
        } else {
          angleRef.current += 0.03;
        }
        setAngle(angleRef.current);
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    lastXRef.current = e.clientX;
    movedRef.current = 0;
    velocityRef.current = 0;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    movedRef.current += Math.abs(dx);
    const delta = dx * 0.42;
    angleRef.current += delta;
    velocityRef.current = delta;
    setAngle(angleRef.current);
  };

  const endDrag = () => {
    draggingRef.current = false;
  };

  const count = items.length || 1;
  const stageSize = Math.max(280, radius * 2 + cardHeight + 16);

  return (
    <div
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerLeave={endDrag}
      onPointerCancel={endDrag}
      style={{
        position: 'relative',
        width: '100%',
        height: `${Math.min(300, stageSize * 0.8)}px`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        cursor: 'grab',
        touchAction: 'pan-y',
        userSelect: 'none',
      }}
      aria-label="Draggable circular gallery of Quran verses"
    >
      {/* Subtle center ring */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          width: `${radius * 2}px`,
          height: `${radius * 2}px`,
          borderRadius: '9999px',
          border: '1px dashed rgba(230, 198, 117, 0.25)',
          pointerEvents: 'none',
        }}
      />

      {items.map((item, idx) => {
        const thetaDeg = angle + (idx * 360) / count;
        const thetaRad = (thetaDeg * Math.PI) / 180;
        const x = Math.sin(thetaRad) * radius;
        const y = -Math.cos(thetaRad) * (radius * 0.44);
        const depth = (Math.cos(thetaRad) + 1) / 2; // 0 (back) .. 1 (front)
        const scale = 0.72 + depth * 0.34;
        const zIndex = Math.round(depth * 20) + 1;
        const opacity = 0.48 + depth * 0.52;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              if (movedRef.current < 8) {
                onItemClick?.(idx);
              }
            }}
            style={{
              position: 'absolute',
              width: `${cardWidth}px`,
              height: `${cardHeight}px`,
              transform: `translate3d(${x}px, ${y}px, 0) scale(${scale})`,
              zIndex,
              opacity,
              borderRadius: '1rem',
              border: '1px solid rgba(230, 198, 117, 0.36)',
              background:
                'linear-gradient(155deg, rgba(16, 52, 37, 0.96) 0%, rgba(9, 28, 20, 0.98) 100%)',
              boxShadow: '0 10px 24px rgba(0, 0, 0, 0.38)',
              padding: '0.65rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              textAlign: 'center',
              color: '#f7f5ef',
              cursor: 'pointer',
              transition: 'border-color 180ms ease',
            }}
          >
            {item.content}
          </button>
        );
      })}
    </div>
  );
}
