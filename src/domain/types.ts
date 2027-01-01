export type SupportedLanguage = 'en' | 'bn' | 'ar';
export type ThemePreference = 'system' | 'light' | 'dark';

export type PrayerName = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export type CalculationMethodId =
  | 'MuslimWorldLeague'
  | 'Egyptian'
  | 'Karachi'
  | 'UmmAlQura'
  | 'Dubai'
  | 'MoonsightingCommittee'
  | 'NorthAmerica'
  | 'Kuwait'
  | 'Qatar'
  | 'Singapore'
  | 'Tehran'
  | 'Turkey';

export type AsrMethodId = 'shafi' | 'hanafi';

export interface LocationPreference {
  mode: 'manual' | 'geolocation';
  label: string;
  latitude: number;
  longitude: number;
  updatedAt: string;
}

export interface PrayerAdjustments {
  fajr: number;
  sunrise: number;
  dhuhr: number;
  asr: number;
  maghrib: number;
  isha: number;
}

export interface PrayerCalculationSettings {
  method: CalculationMethodId;
  asrMethod: AsrMethodId;
  adjustments: PrayerAdjustments;
}

export interface PrayerNotificationPreference {
  enabled: boolean;
  perPrayer: Record<PrayerName, boolean>;
}

export interface UserPreferences {
  schemaVersion: number;
  onboardingCompleted: boolean;
  language: SupportedLanguage;
  theme: ThemePreference;
  arabicFontScale: number;
  showTransliteration: boolean;
  hapticsEnabled: boolean;
  soundEnabled: boolean;
  reciterId: ReciterId;
  location: LocationPreference;
  prayerSettings: PrayerCalculationSettings;
  notifications: PrayerNotificationPreference;
}

export type ReciterId = 'ar.alafasy' | 'ar.abdulbasitmurattal' | 'ar.husary' | 'ar.abdurrahmaansudais';

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  content: string;
  reference?: string;
  updatedAt: string;
}

export type DailyPrayerLog = Record<string, Partial<Record<Exclude<PrayerName, 'sunrise'>, boolean>>>;

export interface PrayerScheduleItem {
  name: PrayerName;
  time: Date;
  isNext: boolean;
  isObligatory: boolean;
}

export interface PrayerSchedule {
  date: Date;
  timezone: string;
  method: CalculationMethodId;
  asrMethod: AsrMethodId;
  locationLabel: string;
  items: PrayerScheduleItem[];
  nextPrayer: PrayerScheduleItem | null;
}

export interface TasbihCounter {
  id: string;
  label: string;
  arabic?: string;
  transliteration?: string;
  meaningEn?: string;
  meaningBn?: string;
  count: number;
  target: number | null;
  pinned?: boolean;
  updatedAt: string;
}

export interface BookmarkSnapshot {
  textArabic?: string;
  textEnglish?: string;
  textBangla?: string;
  transliteration?: string;
  collectionId?: string;
  collectionName?: string;
  hadithNumber?: number;
  sectionNumber?: number;
  grades?: HadithGrade[];
  surahNumber?: number;
  surahName?: string;
  ayahNumber?: number;
  audioUrl?: string;
  sourceNote?: string;
}

export interface Bookmark {
  id: string;
  type: 'quran' | 'dua' | 'hadith';
  sourceId: string;
  reference: string;
  label: string;
  preview?: string;
  route: string;
  savedAt: string;
  content?: BookmarkSnapshot;
}

export interface ReadingProgress {
  surahNumber: number;
  surahName: string;
  surahArabicName: string;
  ayahNumber: number;
  updatedAt: string;
}

export interface ContentSource {
  id: string;
  category: 'prayer' | 'calendar' | 'quran' | 'dua' | 'hadith';
  providerName: string;
  datasetName: string;
  url: string;
  license: string;
  status: 'active' | 'evaluating';
  attributionNote: string;
  versionOrDate: string;
}

export interface SurahSummary {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: 'Meccan' | 'Medinan' | string;
}

export interface AyahDetail {
  number: number; // global 1..6236 (used for audio CDN)
  numberInSurah: number;
  juz: number;
  page: number;
  textArabic: string;
  textEnglish: string;
  textBangla: string;
  transliteration?: string;
  audioUrl: string;
}

export interface SurahDetail {
  surah: SurahSummary;
  ayahs: AyahDetail[];
  sourceId: string;
  englishEdition: string;
  banglaEdition: string;
  fetchedAt: string;
}

export interface HadithGrade {
  name: string;
  grade: string;
}

export interface HadithItem {
  collectionId: string;
  collectionName: string;
  hadithNumber: number;
  sectionNumber?: number;
  textArabic: string;
  textEnglish: string;
  textBangla: string;
  grades: HadithGrade[];
  sourceId: string;
}

export interface DuaReferenceItem {
  id: string;
  category: 'forgiveness' | 'guidance' | 'family' | 'patience' | 'protection' | 'knowledge';
  titleEn: string;
  titleBn: string;
  titleAr: string;
  surah: number;
  ayah: number;
  referenceLabel: string;
}

export interface DuaDetail extends DuaReferenceItem {
  textArabic: string;
  textEnglish: string;
  textBangla: string;
  sourceId: string;
  audioUrl: string;
  fetchedAt: string;
}

export interface WirdLocalData {
  preferences: UserPreferences;
  tasbihCounters: TasbihCounter[];
  bookmarks: Bookmark[];
  readingProgress: ReadingProgress | null;
  prayerLog: DailyPrayerLog;
  journalEntries: JournalEntry[];
}
