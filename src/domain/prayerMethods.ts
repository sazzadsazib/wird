import type { AsrMethodId, CalculationMethodId, LocationPreference } from './types';

export interface PrayerMethodMeta {
  id: CalculationMethodId;
  name: string;
  region: string;
  description: string;
}

export const PRAYER_METHODS: PrayerMethodMeta[] = [
  {
    id: 'Karachi',
    name: 'University of Islamic Sciences, Karachi',
    region: 'South Asia (Bangladesh, Pakistan, India)',
    description: 'Commonly used in South Asia with 18° Fajr and 18° Isha angles.',
  },
  {
    id: 'MuslimWorldLeague',
    name: 'Muslim World League (MWL)',
    region: 'Global / Europe',
    description: 'Widely adopted internationally using 18° Fajr and 17° Isha angles.',
  },
  {
    id: 'UmmAlQura',
    name: 'Umm al-Qura University, Makkah',
    region: 'Saudi Arabia / Arabian Peninsula',
    description: 'Uses 18.5° Fajr and 90 minutes after Maghrib for Isha.',
  },
  {
    id: 'NorthAmerica',
    name: 'ISNA (North America)',
    region: 'United States & Canada',
    description: 'Uses 15° Fajr and 15° Isha angles for North American latitudes.',
  },
  {
    id: 'Egyptian',
    name: 'Egyptian General Authority of Survey',
    region: 'Egypt & parts of Africa',
    description: 'Uses 19.5° Fajr and 17.5° Isha angles.',
  },
  {
    id: 'Singapore',
    name: 'MUIS (Singapore)',
    region: 'Singapore & Southeast Asia',
    description: 'Uses 20° Fajr and 18° Isha angles.',
  },
  {
    id: 'MoonsightingCommittee',
    name: 'Moonsighting Committee Worldwide',
    region: 'Global (high-latitude friendly)',
    description: 'Applies seasonal twilight adjustments suitable for higher latitudes.',
  },
  {
    id: 'Turkey',
    name: 'Diyanet İşleri Başkanlığı',
    region: 'Turkey',
    description: 'Follows the official calculation parameters used in Turkey.',
  },
  {
    id: 'Dubai',
    name: 'Dubai',
    region: 'United Arab Emirates',
    description: 'Uses 18.2° Fajr and 18.2° Isha angles.',
  },
  {
    id: 'Kuwait',
    name: 'Kuwait',
    region: 'Kuwait',
    description: 'Uses 18° Fajr and 17.5° Isha angles.',
  },
  {
    id: 'Qatar',
    name: 'Qatar',
    region: 'Qatar',
    description: 'Uses 18° Fajr and 90 minutes after Maghrib for Isha.',
  },
  {
    id: 'Tehran',
    name: 'Institute of Geophysics, Tehran',
    region: 'Iran',
    description: 'Uses 17.7° Fajr and 14° Isha angles.',
  },
];

export const ASR_METHODS: { id: AsrMethodId; label: string; description: string }[] = [
  {
    id: 'shafi',
    label: 'Standard (Shafi‘i, Maliki, Hanbali)',
    description: 'Asr begins when an object’s shadow equals its length plus its noon shadow.',
  },
  {
    id: 'hanafi',
    label: 'Hanafi',
    description: 'Asr begins when an object’s shadow equals twice its length plus its noon shadow.',
  },
];

export const PRESET_CITIES: LocationPreference[] = [
  {
    mode: 'manual',
    label: 'Dhaka, Bangladesh',
    latitude: 23.8103,
    longitude: 90.4125,
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    mode: 'manual',
    label: 'Chattogram, Bangladesh',
    latitude: 22.3569,
    longitude: 91.7832,
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    mode: 'manual',
    label: 'Makkah, Saudi Arabia',
    latitude: 21.4225,
    longitude: 39.8262,
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    mode: 'manual',
    label: 'Madinah, Saudi Arabia',
    latitude: 24.4539,
    longitude: 39.6142,
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    mode: 'manual',
    label: 'London, United Kingdom',
    latitude: 51.5072,
    longitude: -0.1276,
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    mode: 'manual',
    label: 'New York, United States',
    latitude: 40.7128,
    longitude: -74.006,
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    mode: 'manual',
    label: 'Kuala Lumpur, Malaysia',
    latitude: 3.139,
    longitude: 101.6869,
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
];

export function getPrayerMethodMeta(id: CalculationMethodId): PrayerMethodMeta {
  return PRAYER_METHODS.find((m) => m.id === id) ?? PRAYER_METHODS[0];
}
