import { useEffect, useRef, useState, type ReactNode } from 'react';

interface AnimatedContentProps {
  children: ReactNode;
  delayMs?: number;
  distancePx?: number;
  className?: string;
}

/**
 * Inspired by React Bits AnimatedContent.
 * Gentle entrance reveal using IntersectionObserver; respects prefers-reduced-motion.
 */
export function AnimatedContent({
  children,
  delayMs = 0,
  distancePx = 14,
  className = '',
}: AnimatedContentProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(() => {
    if (typeof window === 'undefined') return true;
    return (
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false) ||
      typeof IntersectionObserver === 'undefined'
    );
  });

  useEffect(() => {
    if (shown || !ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [shown]);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? 'translateY(0)' : `translateY(${distancePx}px)`,
        transition: `opacity 460ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms, transform 460ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms`,
      }}
    >
      {children}
    </div>
  );
}
