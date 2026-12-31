import {
  CalculationMethod,
  Coordinates,
  Madhab,
  PrayerTimes,
  Qibla,
  type CalculationParameters,
} from 'adhan';
import type {
  CalculationMethodId,
  LocationPreference,
  PrayerCalculationSettings,
  PrayerName,
  PrayerSchedule,
  PrayerScheduleItem,
} from './types';

function resolveCalculationParameters(method: CalculationMethodId): CalculationParameters {
  switch (method) {
    case 'MuslimWorldLeague':
      return CalculationMethod.MuslimWorldLeague();
    case 'Egyptian':
      return CalculationMethod.Egyptian();
    case 'Karachi':
      return CalculationMethod.Karachi();
    case 'UmmAlQura':
      return CalculationMethod.UmmAlQura();
    case 'Dubai':
      return CalculationMethod.Dubai();
    case 'MoonsightingCommittee':
      return CalculationMethod.MoonsightingCommittee();
    case 'NorthAmerica':
      return CalculationMethod.NorthAmerica();
    case 'Kuwait':
      return CalculationMethod.Kuwait();
    case 'Qatar':
      return CalculationMethod.Qatar();
    case 'Singapore':
      return CalculationMethod.Singapore();
    case 'Tehran':
      return CalculationMethod.Tehran();
    case 'Turkey':
      return CalculationMethod.Turkey();
  }
}

export function calculatePrayerSchedule(
  location: LocationPreference,
  settings: PrayerCalculationSettings,
  referenceDate: Date = new Date()
): PrayerSchedule {
  const coordinates = new Coordinates(location.latitude, location.longitude);
  const params = resolveCalculationParameters(settings.method);
  params.madhab = settings.asrMethod === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi;
  params.adjustments.fajr = settings.adjustments.fajr;
  params.adjustments.sunrise = settings.adjustments.sunrise;
  params.adjustments.dhuhr = settings.adjustments.dhuhr;
  params.adjustments.asr = settings.adjustments.asr;
  params.adjustments.maghrib = settings.adjustments.maghrib;
  params.adjustments.isha = settings.adjustments.isha;

  const times = new PrayerTimes(coordinates, referenceDate, params);

  const rawItems: { name: PrayerName; time: Date; isObligatory: boolean }[] = [
    { name: 'fajr', time: times.fajr, isObligatory: true },
    { name: 'sunrise', time: times.sunrise, isObligatory: false },
    { name: 'dhuhr', time: times.dhuhr, isObligatory: true },
    { name: 'asr', time: times.asr, isObligatory: true },
    { name: 'maghrib', time: times.maghrib, isObligatory: true },
    { name: 'isha', time: times.isha, isObligatory: true },
  ];

  const nowMs = referenceDate.getTime();
  let nextName: PrayerName | null = null;
  for (const item of rawItems) {
    if (item.isObligatory && item.time.getTime() > nowMs) {
      nextName = item.name;
      break;
    }
  }

  let items: PrayerScheduleItem[] = rawItems.map((item) => ({
    ...item,
    isNext: item.name === nextName,
  }));

  let nextPrayer = items.find((item) => item.isNext) ?? null;

  // If all obligatory prayers for today have passed, point to tomorrow's Fajr.
  if (!nextPrayer) {
    const tomorrow = new Date(referenceDate);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowTimes = new PrayerTimes(coordinates, tomorrow, params);
    nextPrayer = {
      name: 'fajr',
      time: tomorrowTimes.fajr,
      isNext: true,
      isObligatory: true,
    };
  }

  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local';

  return {
    date: referenceDate,
    timezone,
    method: settings.method,
    asrMethod: settings.asrMethod,
    locationLabel: location.label,
    items,
    nextPrayer,
  };
}

export function calculateWeeklyPrayerSchedule(
  location: LocationPreference,
  settings: PrayerCalculationSettings,
  startDate: Date = new Date(),
  days: number = 7
): PrayerSchedule[] {
  const result: PrayerSchedule[] = [];
  for (let i = 0; i < days; i++) {
    const dayDate = new Date(startDate);
    dayDate.setDate(startDate.getDate() + i);
    result.push(calculatePrayerSchedule(location, settings, dayDate));
  }
  return result;
}

export interface ProhibitedTimeWindow {
  id: 'sunrise' | 'zawal' | 'sunset';
  start: Date;
  end: Date;
  isActive: boolean;
}

/**
 * Computes the three well-known prohibited (Nisiddho / Makruh Tahrimi) prayer windows
 * from astronomical Sunrise, Dhuhr, and Maghrib times (Sahih Muslim 831):
 * - Sunrise: from Sunrise until ~15 min after Sunrise
 * - Zawal (Solar Noon): ~10 min before Dhuhr until Dhuhr
 * - Sunset: ~15 min before Maghrib until Maghrib
 */
export function calculateProhibitedPrayerTimes(
  schedule: PrayerSchedule,
  now: Date = new Date()
): ProhibitedTimeWindow[] {
  const sunrise = schedule.items.find((i) => i.name === 'sunrise')?.time;
  const dhuhr = schedule.items.find((i) => i.name === 'dhuhr')?.time;
  const maghrib = schedule.items.find((i) => i.name === 'maghrib')?.time;
  if (!sunrise || !dhuhr || !maghrib) return [];

  const nowMs = now.getTime();
  const min = 60 * 1000;

  const windows: { id: ProhibitedTimeWindow['id']; start: Date; end: Date }[] = [
    { id: 'sunrise', start: sunrise, end: new Date(sunrise.getTime() + 15 * min) },
    { id: 'zawal', start: new Date(dhuhr.getTime() - 10 * min), end: dhuhr },
    { id: 'sunset', start: new Date(maghrib.getTime() - 15 * min), end: maghrib },
  ];

  return windows.map((w) => ({
    ...w,
    isActive: nowMs >= w.start.getTime() && nowMs < w.end.getTime(),
  }));
}

export function calculateQiblaBearing(latitude: number, longitude: number): number {
  const bearing = Qibla(new Coordinates(latitude, longitude));
  return Math.round(bearing * 10) / 10;
}

export function formatRemainingTime(target: Date, now: Date = new Date()): string {
  const diffMs = Math.max(0, target.getTime() - now.getTime());
  const totalMinutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours <= 0) {
    return `${minutes}m`;
  }
  return `${hours}h ${minutes}m`;
}

export function formatHijriDate(date: Date, locale: string): string | null {
  try {
    return new Intl.DateTimeFormat(locale, {
      calendar: 'islamic-umalqura',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return null;
  }
}
