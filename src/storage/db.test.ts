import { beforeEach, describe, expect, it } from 'vitest';
import {
  clearLocalData,
  createDefaultLocalData,
  exportLocalDataJson,
  loadLocalData,
  saveLocalData,
} from './db';

describe('local storage db', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('returns defaults when empty', () => {
    const data = loadLocalData();
    expect(data.preferences.language).toBe('en');
    expect(data.preferences.onboardingCompleted).toBe(false);
    expect(data.tasbihCounters.length).toBeGreaterThan(0);
  });

  it('persists and loads updated preferences', () => {
    const data = createDefaultLocalData();
    data.preferences.language = 'bn';
    data.preferences.onboardingCompleted = true;
    saveLocalData(data);

    const loaded = loadLocalData();
    expect(loaded.preferences.language).toBe('bn');
    expect(loaded.preferences.onboardingCompleted).toBe(true);
  });

  it('exports valid JSON backup and clears data', () => {
    const data = createDefaultLocalData();
    saveLocalData(data);
    const json = exportLocalDataJson(data);
    const parsed = JSON.parse(json) as { app: string; data: { preferences: { language: string } } };
    expect(parsed.app).toBe('Wird');
    expect(parsed.data.preferences.language).toBe('en');

    clearLocalData();
    expect(loadLocalData().preferences.onboardingCompleted).toBe(false);
  });
});
