import { describe, expect, it } from 'vitest';
import {
  calculatePrayerSchedule,
  calculateProhibitedPrayerTimes,
  calculateQiblaBearing,
  calculateWeeklyPrayerSchedule,
  formatRemainingTime,
} from './prayerSchedule';
import type { LocationPreference, PrayerCalculationSettings } from './types';

const DHAKA: LocationPreference = {
  mode: 'manual',
  label: 'Dhaka, Bangladesh',
  latitude: 23.8103,
  longitude: 90.4125,
  updatedAt: '2026-06-01T00:00:00.000Z',
};

const BASE_SETTINGS: PrayerCalculationSettings = {
  method: 'Karachi',
  asrMethod: 'shafi',
  adjustments: {
    fajr: 0,
    sunrise: 0,
    dhuhr: 0,
    asr: 0,
    maghrib: 0,
    isha: 0,
  },
};

describe('calculatePrayerSchedule', () => {
  it('returns 6 ordered daily prayer times', () => {
    const ref = new Date('2026-06-15T06:00:00.000Z');
    const schedule = calculatePrayerSchedule(DHAKA, BASE_SETTINGS, ref);

    expect(schedule.items).toHaveLength(6);
    expect(schedule.items.map((i) => i.name)).toEqual([
      'fajr',
      'sunrise',
      'dhuhr',
      'asr',
      'maghrib',
      'isha',
    ]);

    for (let i = 1; i < schedule.items.length; i++) {
      expect(schedule.items[i].time.getTime()).toBeGreaterThan(
        schedule.items[i - 1].time.getTime()
      );
    }
  });

  it('computes later Asr time for Hanafi than Standard', () => {
    const ref = new Date('2026-06-15T06:00:00.000Z');
    const shafi = calculatePrayerSchedule(DHAKA, BASE_SETTINGS, ref);
    const hanafi = calculatePrayerSchedule(
      DHAKA,
      { ...BASE_SETTINGS, asrMethod: 'hanafi' },
      ref
    );

    const shafiAsr = shafi.items.find((i) => i.name === 'asr')!.time.getTime();
    const hanafiAsr = hanafi.items.find((i) => i.name === 'asr')!.time.getTime();
    expect(hanafiAsr).toBeGreaterThan(shafiAsr);
  });

  it('applies manual minute adjustments', () => {
    const ref = new Date('2026-06-15T06:00:00.000Z');
    const base = calculatePrayerSchedule(DHAKA, BASE_SETTINGS, ref);
    const adjusted = calculatePrayerSchedule(
      DHAKA,
      {
        ...BASE_SETTINGS,
        adjustments: { ...BASE_SETTINGS.adjustments, fajr: 5 },
      },
      ref
    );

    const diffMinutes =
      (adjusted.items[0].time.getTime() - base.items[0].time.getTime()) / 60000;
    expect(diffMinutes).toBe(5);
  });

  it('rolls nextPrayer to tomorrow Fajr after Isha', () => {
    const lateNight = new Date('2026-06-15T17:30:00.000Z'); // 23:30 in Dhaka
    const schedule = calculatePrayerSchedule(DHAKA, BASE_SETTINGS, lateNight);
    expect(schedule.nextPrayer?.name).toBe('fajr');
    expect(schedule.nextPrayer!.time.getTime()).toBeGreaterThan(lateNight.getTime());
  });

  it('computes 7 consecutive daily schedules', () => {
    const start = new Date('2026-06-15T06:00:00.000Z');
    const week = calculateWeeklyPrayerSchedule(DHAKA, BASE_SETTINGS, start, 7);
    expect(week).toHaveLength(7);
    expect(week[6].date.getDate()).toBe(21);
  });
});

describe('calculateProhibitedPrayerTimes', () => {
  it('returns the 3 prohibited windows (sunrise, zawal, sunset) and marks active window', () => {
    const ref = new Date('2026-06-15T06:00:00.000Z');
    const schedule = calculatePrayerSchedule(DHAKA, BASE_SETTINGS, ref);
    const sunrise = schedule.items.find((i) => i.name === 'sunrise')!.time;
    const duringSunrise = new Date(sunrise.getTime() + 5 * 60 * 1000);

    const windows = calculateProhibitedPrayerTimes(schedule, duringSunrise);
    expect(windows).toHaveLength(3);
    expect(windows.map((w) => w.id)).toEqual(['sunrise', 'zawal', 'sunset']);
    expect(windows[0].isActive).toBe(true);
    expect(windows[1].isActive).toBe(false);
    expect(windows[2].isActive).toBe(false);
  });
});

describe('calculateQiblaBearing', () => {
  it('returns approximately 277 degrees from Dhaka toward Makkah', () => {
    const bearing = calculateQiblaBearing(DHAKA.latitude, DHAKA.longitude);
    expect(bearing).toBeGreaterThan(274);
    expect(bearing).toBeLessThan(280);
  });

  it('returns approximately 119 degrees from London toward Makkah', () => {
    const bearing = calculateQiblaBearing(51.5072, -0.1276);
    expect(bearing).toBeGreaterThan(116);
    expect(bearing).toBeLessThan(122);
  });
});

describe('formatRemainingTime', () => {
  it('formats hours and minutes cleanly', () => {
    const now = new Date('2026-06-15T10:00:00.000Z');
    const target = new Date('2026-06-15T12:25:00.000Z');
    expect(formatRemainingTime(target, now)).toBe('2h 25m');
  });

  it('formats minutes only under an hour', () => {
    const now = new Date('2026-06-15T10:00:00.000Z');
    const target = new Date('2026-06-15T10:18:00.000Z');
    expect(formatRemainingTime(target, now)).toBe('18m');
  });
});
