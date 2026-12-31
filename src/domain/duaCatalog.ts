import type { DuaReferenceItem } from './types';

/**
 * Curated index of verified Quranic dua references only.
 * Arabic text, English translation, and Bangla translation are NEVER hardcoded here;
 * they are fetched verbatim from api.alquran.cloud/v1 and cached locally.
 */
export const DUA_CATEGORIES: {
  id: DuaReferenceItem['category'] | 'all';
  labelEn: string;
  labelBn: string;
  labelAr: string;
}[] = [
  { id: 'all', labelEn: 'All', labelBn: 'সব', labelAr: 'الكل' },
  { id: 'guidance', labelEn: 'Guidance', labelBn: 'হিদায়াত', labelAr: 'الهداية' },
  { id: 'forgiveness', labelEn: 'Forgiveness', labelBn: 'ক্ষমা', labelAr: 'المغفرة' },
  { id: 'family', labelEn: 'Family & Parents', labelBn: 'পরিবার ও পিতা-মাতা', labelAr: 'الأسرة والوالدين' },
  { id: 'patience', labelEn: 'Patience & Ease', labelBn: 'ধৈর্য ও সহজতা', labelAr: 'الصبر والتيسير' },
  { id: 'knowledge', labelEn: 'Knowledge', labelBn: 'জ্ঞান', labelAr: 'العلم' },
  { id: 'protection', labelEn: 'Protection', labelBn: 'সুরক্ষা', labelAr: 'الحفظ' },
];

export const QURANIC_DUA_REFS: DuaReferenceItem[] = [
  {
    id: 'quran-2-201',
    category: 'guidance',
    titleEn: 'Good in this world and the Hereafter',
    titleBn: 'দুনিয়া ও আখিরাতের কল্যাণ',
    titleAr: 'ربنا آتنا في الدنيا حسنة',
    surah: 2,
    ayah: 201,
    referenceLabel: 'Surah Al-Baqarah 2:201',
  },
  {
    id: 'quran-3-8',
    category: 'guidance',
    titleEn: 'Steadfastness of the heart',
    titleBn: 'অন্তরের দৃঢ়তা',
    titleAr: 'ربنا لا تزغ قلوبنا',
    surah: 3,
    ayah: 8,
    referenceLabel: 'Surah Ali ‘Imran 3:8',
  },
  {
    id: 'quran-7-23',
    category: 'forgiveness',
    titleEn: 'Seeking forgiveness and mercy',
    titleBn: 'ক্ষমা ও রহমত প্রার্থনা',
    titleAr: 'ربنا ظلمنا أنفسنا',
    surah: 7,
    ayah: 23,
    referenceLabel: 'Surah Al-A‘raf 7:23',
  },
  {
    id: 'quran-2-286',
    category: 'forgiveness',
    titleEn: 'Relief from burdens and forgiveness',
    titleBn: 'ক্ষমা, দয়া ও সহজতা',
    titleAr: 'لا يكلف الله نفسا إلا وسعها',
    surah: 2,
    ayah: 286,
    referenceLabel: 'Surah Al-Baqarah 2:286',
  },
  {
    id: 'quran-23-109',
    category: 'forgiveness',
    titleEn: 'Plea for mercy and pardon',
    titleBn: 'ক্ষমা ও রহমতের দোয়া',
    titleAr: 'ربنا آمنا فاغفر لنا',
    surah: 23,
    ayah: 109,
    referenceLabel: 'Surah Al-Mu’minun 23:109',
  },
  {
    id: 'quran-17-24',
    category: 'family',
    titleEn: 'Mercy for parents',
    titleBn: 'পিতা-মাতার জন্য দোয়া',
    titleAr: 'رب ارحمهما كما ربياني صغيرا',
    surah: 17,
    ayah: 24,
    referenceLabel: 'Surah Al-Isra 17:24',
  },
  {
    id: 'quran-25-74',
    category: 'family',
    titleEn: 'Righteous spouse and offspring',
    titleBn: 'নেক পরিবার ও সন্তানের দোয়া',
    titleAr: 'ربنا هب لنا من أزواجنا',
    surah: 25,
    ayah: 74,
    referenceLabel: 'Surah Al-Furqan 25:74',
  },
  {
    id: 'quran-14-40',
    category: 'family',
    titleEn: 'Establishing prayer for oneself and descendants',
    titleBn: 'নিজে ও সন্তানদের জন্য সালাত কায়েম',
    titleAr: 'رب اجعلني مقيم الصلاة',
    surah: 14,
    ayah: 40,
    referenceLabel: 'Surah Ibrahim 14:40',
  },
  {
    id: 'quran-2-250',
    category: 'patience',
    titleEn: 'Pouring out patience and firmness',
    titleBn: 'ধৈর্য ও দৃঢ়তা প্রার্থনা',
    titleAr: 'ربنا أفرغ علينا صبرا',
    surah: 2,
    ayah: 250,
    referenceLabel: 'Surah Al-Baqarah 2:250',
  },
  {
    id: 'quran-20-25',
    category: 'patience',
    titleEn: 'Expanding the chest and easing the task',
    titleBn: 'বক্ষ প্রশস্ত ও কাজ সহজ করা',
    titleAr: 'رب اشرح لي صدري',
    surah: 20,
    ayah: 25,
    referenceLabel: 'Surah Ta-Ha 20:25',
  },
  {
    id: 'quran-20-114',
    category: 'knowledge',
    titleEn: 'Increase in beneficial knowledge',
    titleBn: 'জ্ঞান বৃদ্ধির দোয়া',
    titleAr: 'رب زدني علما',
    surah: 20,
    ayah: 114,
    referenceLabel: 'Surah Ta-Ha 20:114',
  },
  {
    id: 'quran-21-87',
    category: 'protection',
    titleEn: 'Calling upon Allah in distress',
    titleBn: 'কঠিন সময়ে আল্লাহর আশ্রয়',
    titleAr: 'لا إله إلا أنت سبحانك',
    surah: 21,
    ayah: 87,
    referenceLabel: 'Surah Al-Anbiya 21:87',
  },
];
