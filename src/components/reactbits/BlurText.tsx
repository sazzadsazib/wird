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
export function BlurText({ text, className = '', delayMs = 40 }: BlurTextProps) {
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
        opacity: visible ? 1 : 0,
        filter: visible ? 'blur(0px)' : 'blur(6px)',
        transform: visible ? 'translateY(0)' : 'translateY(6px)',
        transition: 'opacity 420ms ease, filter 420ms ease, transform 420ms ease',
      }}
    >
      {text}
    </span>
  );
}
