import { beforeEach, describe, expect, it } from 'vitest';
import { clearContentCache, listCachedKeys, readCache, writeCache } from './contentCache';

describe('contentCache', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('writes and reads cached entries', () => {
    writeCache('quran_surah_1', { name: 'Al-Fatihah' });
    expect(readCache<{ name: string }>('quran_surah_1')?.name).toBe('Al-Fatihah');
  });

  it('lists keys by prefix and clears cache cleanly', () => {
    writeCache('quran_surah_1', { id: 1 });
    writeCache('hadith_bukhari_1', { id: 1 });
    expect(listCachedKeys('quran_')).toEqual(['quran_surah_1']);

    clearContentCache();
    expect(readCache('quran_surah_1')).toBeNull();
    expect(readCache('hadith_bukhari_1')).toBeNull();
  });
});
