export type ZikrCategory =
  | 'after-prayer'
  | 'istighfar'
  | 'daily'
  | 'tahlil'
  | 'salawat'
  | 'reliance';

export interface ZikrSuggestion {
  id: string;
  category: ZikrCategory;
  label: string;
  arabic: string;
  transliteration: string;
  meaningEn: string;
  meaningBn: string;
  defaultTarget: number | null;
}

export const ZIKR_CATEGORIES: {
  id: ZikrCategory | 'all';
  labelEn: string;
  labelBn: string;
  labelAr: string;
}[] = [
  { id: 'all', labelEn: 'All', labelBn: 'সব', labelAr: 'الكل' },
  { id: 'after-prayer', labelEn: 'After Prayer', labelBn: 'নামাজের পর', labelAr: 'بعد الصلاة' },
  { id: 'istighfar', labelEn: 'Istighfar', labelBn: 'ইস্তিগফার', labelAr: 'الاستغفار' },
  { id: 'daily', labelEn: 'Daily', labelBn: 'দৈনিক', labelAr: 'يومي' },
  { id: 'tahlil', labelEn: 'Tahlil', labelBn: 'তাহলিল', labelAr: 'التهليل' },
  { id: 'salawat', labelEn: 'Salawat', labelBn: 'দরুদ', labelAr: 'الصلاة على النبي' },
  { id: 'reliance', labelEn: 'Reliance', labelBn: 'তাওয়াক্কুল', labelAr: 'التوكل' },
];

export const ZIKR_SUGGESTIONS: ZikrSuggestion[] = [
  {
    id: 'subhanallah',
    category: 'after-prayer',
    label: 'SubhanAllah',
    arabic: 'سُبْحَانَ ٱللَّهِ',
    transliteration: 'SubhanAllah',
    meaningEn: 'Glory be to Allah',
    meaningBn: 'আল্লাহ পবিত্র ও মহান',
    defaultTarget: 33,
  },
  {
    id: 'alhamdulillah',
    category: 'after-prayer',
    label: 'Alhamdulillah',
    arabic: 'ٱلْحَمْدُ لِلَّهِ',
    transliteration: 'Alhamdulillah',
    meaningEn: 'All praise is due to Allah',
    meaningBn: 'সকল প্রশংসা আল্লাহর জন্য',
    defaultTarget: 33,
  },
  {
    id: 'allahuakbar',
    category: 'after-prayer',
    label: 'Allahu Akbar',
    arabic: 'ٱللَّهُ أَكْبَرُ',
    transliteration: 'Allahu Akbar',
    meaningEn: 'Allah is the Greatest',
    meaningBn: 'আল্লাহ সর্বশ্রেষ্ঠ',
    defaultTarget: 34,
  },
  {
    id: 'astaghfirullah',
    category: 'istighfar',
    label: 'Astaghfirullah',
    arabic: 'أَسْتَغْفِرُ ٱللَّهَ',
    transliteration: 'Astaghfirullah',
    meaningEn: 'I seek forgiveness from Allah',
    meaningBn: 'আমি আল্লাহর কাছে ক্ষমা প্রার্থনা করছি',
    defaultTarget: 100,
  },
  {
    id: 'astaghfirullah-atubu',
    category: 'istighfar',
    label: 'Astaghfirullah wa Atubu Ilayh',
    arabic: 'أَسْتَغْفِرُ ٱللَّهَ وَأَتُوبُ إِلَيْهِ',
    transliteration: 'Astaghfirullaha wa atubu ilayh',
    meaningEn: 'I seek forgiveness from Allah and repent to Him',
    meaningBn: 'আমি আল্লাহর কাছে ক্ষমা চাই এবং তাঁর নিকট তওবা করি',
    defaultTarget: 100,
  },
  {
    id: 'rabbighfir-li',
    category: 'istighfar',
    label: 'Rabbighfir li wa tub ‘alayya',
    arabic: 'رَبِّ ٱغْفِرْ لِي وَتُبْ عَلَيَّ',
    transliteration: 'Rabbighfir li wa tub ‘alayya',
    meaningEn: 'My Lord, forgive me and accept my repentance',
    meaningBn: 'হে আমার রব, আমাকে ক্ষমা করুন এবং আমার তওবা কবুল করুন',
    defaultTarget: 100,
  },
  {
    id: 'subhanallahi-wa-bihamdihi',
    category: 'daily',
    label: 'SubhanAllahi wa bihamdihi',
    arabic: 'سُبْحَانَ ٱللَّهِ وَبِحَمْدِهِ',
    transliteration: 'SubhanAllahi wa bihamdihi',
    meaningEn: 'Glory be to Allah and praise Him',
    meaningBn: 'আল্লাহ পবিত্র এবং সকল প্রশংসা তাঁরই',
    defaultTarget: 100,
  },
  {
    id: 'subhanallah-al-azim',
    category: 'daily',
    label: 'SubhanAllahil-Azim',
    arabic: 'سُبْحَانَ ٱللَّهِ وَبِحَمْدِهِ ، سُبْحَانَ ٱللَّهِ ٱلْعَظِيمِ',
    transliteration: 'SubhanAllahi wa bihamdihi, SubhanAllahil-‘Azim',
    meaningEn: 'Glory be to Allah and praise Him; Glory be to Allah the Supreme',
    meaningBn: 'আল্লাহর পবিত্রতা ও প্রশংসা; মহান আল্লাহর পবিত্রতা ঘোষণা করছি',
    defaultTarget: 33,
  },
  {
    id: 'tasbih-four-words',
    category: 'daily',
    label: 'Al-Baqiyat as-Salihat',
    arabic: 'سُبْحَانَ ٱللَّهِ ، وَٱلْحَمْدُ لِلَّهِ ، وَلَا إِلَٰهَ إِلَّا ٱللَّهُ ، وَٱللَّهُ أَكْبَرُ',
    transliteration: 'SubhanAllah, walhamdulillah, wa la ilaha illallah, wallahu akbar',
    meaningEn: 'Glory be to Allah, praise be to Allah, none is worthy of worship except Allah, Allah is the Greatest',
    meaningBn: 'আল্লাহ পবিত্র, সকল প্রশংসা আল্লাহর, আল্লাহ ছাড়া কোনো উপাস্য নেই, আল্লাহ সর্বশ্রেষ্ঠ',
    defaultTarget: 33,
  },
  {
    id: 'alhamdulillah-ala-kulli-hal',
    category: 'daily',
    label: 'Alhamdulillah ‘ala kulli hal',
    arabic: 'ٱلْحَمْدُ لِلَّهِ عَلَىٰ كُلِّ حَالٍ',
    transliteration: 'Alhamdulillah ‘ala kulli hal',
    meaningEn: 'All praise is due to Allah in every condition',
    meaningBn: 'সকল অবস্থায় সকল প্রশংসা আল্লাহর জন্য',
    defaultTarget: 33,
  },
  {
    id: 'la-ilaha-illallah',
    category: 'tahlil',
    label: 'La ilaha illallah',
    arabic: 'لَا إِلَٰهَ إِلَّا ٱللَّهُ',
    transliteration: 'La ilaha illallah',
    meaningEn: 'There is no deity worthy of worship except Allah',
    meaningBn: 'আল্লাহ ছাড়া কোনো উপাস্য নেই',
    defaultTarget: 100,
  },
  {
    id: 'tahlil-full',
    category: 'tahlil',
    label: 'La ilaha illallahu wahdahu',
    arabic: 'لَا إِلَٰهَ إِلَّا ٱللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ ، لَهُ ٱلْمُلْكُ وَلَهُ ٱلْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
    transliteration: 'La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa huwa ‘ala kulli shay’in qadir',
    meaningEn: 'None has the right to be worshipped except Allah alone, without partner; His is the dominion and praise, and He is over all things capable',
    meaningBn: 'আল্লাহ ছাড়া কোনো উপাস্য নেই, তিনি এক ও অদ্বিতীয়; রাজত্ব ও প্রশংসা তাঁরই, এবং তিনি সবকিছুর ওপর ক্ষমতাবান',
    defaultTarget: 10,
  },
  {
    id: 'salawat-short',
    category: 'salawat',
    label: 'Allahumma salli ‘ala Muhammad',
    arabic: 'ٱللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ',
    transliteration: 'Allahumma salli ‘ala Muhammad',
    meaningEn: 'O Allah, send blessings upon Muhammad',
    meaningBn: 'হে আল্লাহ, মুহাম্মদ (সা.)-এর ওপর দরুদ ও শান্তি বর্ষণ করুন',
    defaultTarget: 100,
  },
  {
    id: 'la-hawla',
    category: 'reliance',
    label: 'La hawla wa la quwwata illa billah',
    arabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِٱللَّهِ',
    transliteration: 'La hawla wa la quwwata illa billah',
    meaningEn: 'There is no power nor strength except through Allah',
    meaningBn: 'আল্লাহ ছাড়া কোনো শক্তি ও সামর্থ্য নেই',
    defaultTarget: 33,
  },
  {
    id: 'hasbunallah',
    category: 'reliance',
    label: 'Hasbunallahu wa ni‘mal wakeel',
    arabic: 'حَسْبُنَا ٱللَّهُ وَنِعْمَ ٱلْوَكِيلُ',
    transliteration: 'Hasbunallahu wa ni‘mal wakeel',
    meaningEn: 'Sufficient for us is Allah, and He is the best Disposer of affairs',
    meaningBn: 'আল্লাহই আমাদের জন্য যথেষ্ট, এবং তিনি কতই না উত্তম কর্মবিধায়ক',
    defaultTarget: 33,
  },
  {
    id: 'ya-hayyu-ya-qayyum',
    category: 'reliance',
    label: 'Ya Hayyu Ya Qayyum',
    arabic: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ',
    transliteration: 'Ya Hayyu Ya Qayyum, bi-rahmatika astagheeth',
    meaningEn: 'O Ever-Living, O Sustainer, in Your mercy I seek relief',
    meaningBn: 'হে চিরঞ্জীব, হে সর্বনিয়ন্তা, আপনার রহমতে আমি সাহায্য প্রার্থনা করছি',
    defaultTarget: 33,
  },
];
