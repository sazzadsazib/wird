import type { HadithGrade, HadithItem } from '../domain/types';
import { readCache, writeCache } from '../storage/contentCache';

const HADITH_CDN = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions';

export interface HadithCollectionMeta {
  id: string;
  name: string;
  arabicName: string;
  totalApprox: number;
  hasBangla: boolean;
}

export const HADITH_COLLECTIONS: HadithCollectionMeta[] = [
  { id: 'bukhari', name: 'Sahih al-Bukhari', arabicName: 'صحيح البخاري', totalApprox: 7563, hasBangla: true },
  { id: 'muslim', name: 'Sahih Muslim', arabicName: 'صحيح مسلم', totalApprox: 7563, hasBangla: true },
  { id: 'abudawud', name: 'Sunan Abi Dawud', arabicName: 'سنن أبي داود', totalApprox: 5274, hasBangla: true },
  { id: 'tirmidhi', name: 'Jami‘ at-Tirmidhi', arabicName: 'جامع الترمذي', totalApprox: 3956, hasBangla: true },
  { id: 'nasai', name: 'Sunan an-Nasa’i', arabicName: 'سنن النسائي', totalApprox: 5758, hasBangla: true },
  { id: 'ibnmajah', name: 'Sunan Ibn Majah', arabicName: 'سنن ابن ماجه', totalApprox: 4341, hasBangla: true },
];

interface HadithApiResponse {
  hadiths?: {
    hadithnumber: number;
    text: string;
    grades?: HadithGrade[];
    reference?: {
      book?: number;
      hadith?: number;
    };
  }[];
}

async function fetchEditionHadith(
  edition: string,
  number: number
): Promise<HadithApiResponse['hadiths'] extends (infer U)[] | undefined ? U | null : null> {
  const res = await fetch(`${HADITH_CDN}/${edition}/${number}.min.json`);
  if (!res.ok) return null;
  const json = (await res.json()) as HadithApiResponse;
  return json.hadiths?.[0] ?? null;
}

export async function fetchHadith(
  collectionId: string,
  hadithNumber: number
): Promise<{ data: HadithItem; fromCache: boolean }> {
  const cacheKey = `hadith_${collectionId}_${hadithNumber}`;
  const cached = readCache<HadithItem>(cacheKey);
  if (cached) {
    return { data: cached, fromCache: true };
  }

  const meta = HADITH_COLLECTIONS.find((c) => c.id === collectionId) ?? HADITH_COLLECTIONS[0];

  const [ara, eng, ben] = await Promise.all([
    fetchEditionHadith(`ara-${collectionId}`, hadithNumber),
    fetchEditionHadith(`eng-${collectionId}`, hadithNumber),
    meta.hasBangla ? fetchEditionHadith(`ben-${collectionId}`, hadithNumber) : Promise.resolve(null),
  ]);

  if (!ara && !eng && !ben) {
    throw new Error(`Hadith #${hadithNumber} was not found in ${meta.name}.`);
  }

  // Strictly preserve only grades supplied by the edition; never invent or infer grades.
  const rawGrades = eng?.grades ?? ben?.grades ?? ara?.grades ?? [];
  const grades: HadithGrade[] = Array.isArray(rawGrades)
    ? rawGrades.filter((g) => Boolean(g?.grade))
    : [];

  const item: HadithItem = {
    collectionId: meta.id,
    collectionName: meta.name,
    hadithNumber,
    sectionNumber: eng?.reference?.book ?? ara?.reference?.book,
    textArabic: ara?.text ?? '',
    textEnglish: eng?.text ?? '',
    textBangla: ben?.text ?? '',
    grades,
    sourceId: 'fawazahmed0-hadith-api',
  };

  writeCache(cacheKey, item);
  return { data: item, fromCache: false };
}
