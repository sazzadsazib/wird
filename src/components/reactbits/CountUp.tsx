import { useEffect, useState } from 'react';

interface CountUpProps {
  to: number;
  decimals?: number;
  durationMs?: number;
  suffix?: string;
}

/**
 * Inspired by React Bits CountUp.
 * Smooth eased numeric reveal that honors prefers-reduced-motion.
 */
export function CountUp({ to, decimals = 0, durationMs = 700, suffix = '' }: CountUpProps) {
  const [value, setValue] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return to;
    }
    return 0;
  });

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setValue(to);
      return;
    }
    const startVal = 0;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(startVal + (to - startVal) * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setValue(to);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [to, durationMs]);

  return (
    <span style={{ fontVariantNumeric: 'tabular-nums' }}>
      {value.toFixed(decimals)}
      {suffix}
    </span>
  );
}
