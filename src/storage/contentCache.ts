const CACHE_PREFIX = 'wird_cache_v1_';

interface CacheEnvelope<T> {
  storedAt: number;
  value: T;
}

export function readCache<T>(key: string, maxAgeMs?: number): T | null {
  try {
    const raw = window.localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const envelope = JSON.parse(raw) as CacheEnvelope<T>;
    if (maxAgeMs && Date.now() - envelope.storedAt > maxAgeMs) {
      return null;
    }
    return envelope.value;
  } catch {
    return null;
  }
}

export function writeCache<T>(key: string, value: T): void {
  try {
    const envelope: CacheEnvelope<T> = {
      storedAt: Date.now(),
      value,
    };
    window.localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(envelope));
  } catch {
    // Gracefully ignore quota errors when caching large datasets.
  }
}

export function listCachedKeys(prefix: string): string[] {
  const fullPrefix = CACHE_PREFIX + prefix;
  const keys: string[] = [];
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(fullPrefix)) {
        keys.push(k.slice(CACHE_PREFIX.length));
      }
    }
  } catch {
    return [];
  }
  return keys;
}

export function clearContentCache(): void {
  try {
    const toRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(CACHE_PREFIX)) {
        toRemove.push(k);
      }
    }
    toRemove.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // Ignore storage errors.
  }
}
