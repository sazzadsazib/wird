import type { ReactNode } from 'react';
import { AnimatedContent } from './AnimatedContent';

interface AnimatedListProps<T> {
  items: T[];
  getKey: (item: T, index: number) => string | number;
  renderItem: (item: T, index: number) => ReactNode;
  staggerMs?: number;
  className?: string;
}

/**
 * Inspired by React Bits AnimatedList.
 * Staggered entrance with calm hover slide micro-interaction.
 */
export function AnimatedList<T>({
  items,
  getKey,
  renderItem,
  staggerMs = 45,
  className = 'stack-sm',
}: AnimatedListProps<T>) {
  return (
    <div className={className}>
      {items.map((item, idx) => (
        <AnimatedContent
          key={getKey(item, idx)}
          delayMs={Math.min(idx * staggerMs, 320)}
          distancePx={10}
          className="rb-list-item"
        >
          {renderItem(item, idx)}
        </AnimatedContent>
      ))}
    </div>
  );
}
