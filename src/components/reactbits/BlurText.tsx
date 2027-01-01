import { useEffect, useState } from 'react';

interface BlurTextProps {
  text: string;
  className?: string;
  delayMs?: number;
}

/**
 * Inspired by React Bits BlurText.
 * Subtle, calm blur-to-clear entrance that respects prefers-reduced-motion.
 */
export function BlurText({ text, className = '', delayMs = 20 }: BlurTextProps) {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  });

  useEffect(() => {
    if (visible) return;
    const id = window.setTimeout(() => setVisible(true), delayMs);
    return () => window.clearTimeout(id);
  }, [delayMs, visible]);

  return (
    <span
      className={className}
      style={{
        display: 'inline-block',
        opacity: visible ? 1 : 0.15,
        filter: visible ? 'blur(0px)' : 'blur(2.5px)',
        transform: visible ? 'translateY(0)' : 'translateY(4px)',
        transition: 'opacity 260ms ease, filter 260ms ease, transform 260ms ease',
      }}
    >
      {text}
    </span>
  );
}
