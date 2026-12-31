import type { ContentSource } from './types';

export const CONTENT_SOURCES: ContentSource[] = [
  {
    id: 'adhan-js',
    category: 'prayer',
    providerName: 'Batoul Apps',
    datasetName: 'adhan (JavaScript/TypeScript astronomical library)',
    url: 'https://github.com/batoulapps/adhan-js',
    license: 'MIT License',
    status: 'active',
    attributionNote:
      'Computes local prayer times and Qibla bearing directly on-device without sending location data to a server.',
    versionOrDate: 'v4.4.3',
  },
  {
    id: 'intl-hijri',
    category: 'calendar',
    providerName: 'Unicode CLDR / Browser Intl API',
    datasetName: 'islamic-umalqura calendar',
    url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat',
    license: 'Built-in browser platform API',
    status: 'active',
    attributionNote:
      'Displayed as an astronomical estimate. Local moon sighting and regional announcements may differ by ±1 day.',
    versionOrDate: 'Platform runtime',
  },
  {
    id: 'alquran-cloud',
    category: 'quran',
    providerName: 'AlQuran Cloud (Islamic Network)',
    datasetName: 'quran-uthmani, en.sahih (Saheeh International), bn.bengali (Muhiuddin Khan), en.transliteration, ar.alafasy audio',
    url: 'https://alquran.cloud/api',
    license: 'Free public API with attribution',
    status: 'active',
    attributionNote:
      'Arabic Uthmani text is rendered verbatim without modification. Translations and reciter audio are explicitly attributed and cached locally for offline reading.',
    versionOrDate: 'API v1',
  },
  {
    id: 'quranic-duas-alquran-cloud',
    category: 'dua',
    providerName: 'AlQuran Cloud (Islamic Network)',
    datasetName: 'Curated Quranic Duas fetched directly by Surah:Ayah reference',
    url: 'https://alquran.cloud/api',
    license: 'Free public API with attribution',
    status: 'active',
    attributionNote:
      'Every Quranic dua is fetched verbatim from the verified Quran source with Arabic, English, and Bangla translations and exact Surah:Ayah reference. No virtue or reward claims are invented.',
    versionOrDate: 'API v1',
  },
  {
    id: 'fawazahmed0-hadith-api',
    category: 'hadith',
    providerName: 'fawazahmed0/hadith-api (via jsDelivr CDN)',
    datasetName: 'Sahih al-Bukhari, Sahih Muslim, Sunan Abi Dawud, Jami` at-Tirmidhi, An-Nasa’i, Ibn Majah (ara / eng / ben)',
    url: 'https://github.com/fawazahmed0/hadith-api',
    license: 'Open public dataset with attribution',
    status: 'active',
    attributionNote:
      'Grades are displayed strictly as supplied in the edition metadata. When a source omits a grade, Wird shows none. Grading can differ across scholars and editions.',
    versionOrDate: 'v1 CDN',
  },
];
