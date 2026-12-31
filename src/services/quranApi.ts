import type { AyahDetail, DuaDetail, DuaReferenceItem, SurahDetail, SurahSummary } from '../domain/types';
import { readCache, writeCache } from '../storage/contentCache';

const API_BASE = 'https://api.alquran.cloud/v1';
const AUDIO_BASE = 'https://cdn.islamic.network/quran/audio/128/ar.alafasy';

const SURAH_LIST_KEY = 'quran_surah_list';
const SURAH_DETAIL_PREFIX = 'quran_surah_';
const DUA_DETAIL_PREFIX = 'dua_ayah_';

interface ApiEnvelope<T> {
  code: number;
  status: string;
  data: T;
}

interface ApiAyah {
  number: number;
  numberInSurah: number;
  juz: number;
  page: number;
  text: string;
  surah?: SurahSummary;
}

interface ApiSurahEdition extends SurahSummary {
  ayahs: ApiAyah[];
}

export async function fetchSurahList(): Promise<{ data: SurahSummary[]; fromCache: boolean }> {
  const cached = readCache<SurahSummary[]>(SURAH_LIST_KEY);
  if (cached && cached.length === 114) {
    return { data: cached, fromCache: true };
  }

  const res = await fetch(`${API_BASE}/surah`);
  if (!res.ok) {
    if (cached) return { data: cached, fromCache: true };
    throw new Error(`Unable to load Surah list (HTTP ${res.status})`);
  }

  const json = (await res.json()) as ApiEnvelope<SurahSummary[]>;
  if (!Array.isArray(json.data) || json.data.length === 0) {
    throw new Error('Unexpected response while loading Surah list.');
  }

  writeCache(SURAH_LIST_KEY, json.data);
  return { data: json.data, fromCache: false };
}

export async function fetchSurahDetail(
  surahNumber: number
): Promise<{ data: SurahDetail; fromCache: boolean }> {
  const cacheKey = `${SURAH_DETAIL_PREFIX}${surahNumber}`;
  const cached = readCache<SurahDetail>(cacheKey);
  if (cached) {
    return { data: cached, fromCache: true };
  }

  const editions = 'quran-uthmani,en.sahih,bn.bengali,en.transliteration';
  const res = await fetch(`${API_BASE}/surah/${surahNumber}/editions/${editions}`);
  if (!res.ok) {
    throw new Error(`Unable to load Surah ${surahNumber} (HTTP ${res.status})`);
  }

  const json = (await res.json()) as ApiEnvelope<ApiSurahEdition[]>;
  if (!Array.isArray(json.data) || json.data.length < 3) {
    throw new Error('Unexpected response format from Quran API.');
  }

  const [arabicEd, englishEd, banglaEd, translitEd] = json.data;

  const ayahs: AyahDetail[] = arabicEd.ayahs.map((ayah, idx) => ({
    number: ayah.number,
    numberInSurah: ayah.numberInSurah,
    juz: ayah.juz,
    page: ayah.page,
    textArabic: ayah.text,
    textEnglish: englishEd.ayahs[idx]?.text ?? '',
    textBangla: banglaEd.ayahs[idx]?.text ?? '',
    transliteration: translitEd?.ayahs[idx]?.text,
    audioUrl: `${AUDIO_BASE}/${ayah.number}.mp3`,
  }));

  const detail: SurahDetail = {
    surah: {
      number: arabicEd.number,
      name: arabicEd.name,
      englishName: arabicEd.englishName,
      englishNameTranslation: arabicEd.englishNameTranslation,
      numberOfAyahs: arabicEd.numberOfAyahs,
      revelationType: arabicEd.revelationType,
    },
    ayahs,
    sourceId: 'alquran-cloud',
    englishEdition: 'Saheeh International (en.sahih)',
    banglaEdition: 'Muhiuddin Khan (bn.bengali)',
    fetchedAt: new Date().toISOString(),
  };

  writeCache(cacheKey, detail);
  return { data: detail, fromCache: false };
}

export async function fetchDuaDetail(
  ref: DuaReferenceItem
): Promise<{ data: DuaDetail; fromCache: boolean }> {
  const cacheKey = `${DUA_DETAIL_PREFIX}${ref.surah}_${ref.ayah}`;
  const cached = readCache<DuaDetail>(cacheKey);
  if (cached) {
    return { data: cached, fromCache: true };
  }

  const res = await fetch(
    `${API_BASE}/ayah/${ref.surah}:${ref.ayah}/editions/quran-uthmani,en.sahih,bn.bengali`
  );
  if (!res.ok) {
    throw new Error(`Unable to load dua ${ref.referenceLabel} (HTTP ${res.status})`);
  }

  const json = (await res.json()) as ApiEnvelope<ApiAyah[]>;
  if (!Array.isArray(json.data) || json.data.length < 3) {
    throw new Error('Unexpected response format while loading dua.');
  }

  const [arabicAyah, englishAyah, banglaAyah] = json.data;
  const detail: DuaDetail = {
    ...ref,
    textArabic: arabicAyah.text,
    textEnglish: englishAyah.text,
    textBangla: banglaAyah.text,
    sourceId: 'quranic-duas-alquran-cloud',
    audioUrl: `${AUDIO_BASE}/${arabicAyah.number}.mp3`,
    fetchedAt: new Date().toISOString(),
  };

  writeCache(cacheKey, detail);
  return { data: detail, fromCache: false };
}
