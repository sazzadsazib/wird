import type { PrayerName, SupportedLanguage } from '../domain/types';

export interface TranslationDict {
  brandName: string;
  tagline: string;
  nav: {
    home: string;
    quran: string;
    explore: string;
    tasbih: string;
    library: string;
    settings: string;
    sources: string;
  };
  common: {
    loading: string;
    offlineBanner: string;
    skip: string;
    continue: string;
    back: string;
    save: string;
    reset: string;
    cancel: string;
    confirm: string;
    manual: string;
    comingSoon: string;
    enabled: string;
    disabled: string;
  };
  prayers: Record<PrayerName, string>;
  home: {
    greeting: string;
    nextPrayer: string;
    remaining: string;
    todaySchedule: string;
    viewFullSchedule: string;
    quickActions: string;
    dailyReflectionTitle: string;
    dailyReflectionEmpty: string;
    hijriNotice: string;
    notificationsStatus: string;
  };
  onboarding: {
    welcomeTitle: string;
    welcomeBody: string;
    languageTitle: string;
    languageBody: string;
    locationTitle: string;
    locationBody: string;
    useGps: string;
    gpsDenied: string;
    methodTitle: string;
    methodBody: string;
    notifTitle: string;
    notifBody: string;
    enableNotifs: string;
    finishTitle: string;
    finishBody: string;
    startApp: string;
  };
  prayerPage: {
    title: string;
    subtitle: string;
    methodLabel: string;
    asrLabel: string;
    timezoneLabel: string;
    adjustmentsTitle: string;
    adjustmentsHint: string;
  };
  qibla: {
    title: string;
    subtitle: string;
    bearingLabel: string;
    fromNorth: string;
    sensorNotice: string;
    calibrationTitle: string;
    calibrationBody: string;
  };
  quran: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyBody: string;
    viewSources: string;
  };
  explore: {
    title: string;
    subtitle: string;
    duaTitle: string;
    duaBody: string;
    hadithTitle: string;
    hadithBody: string;
    prayerTitle: string;
    prayerBody: string;
    qiblaTitle: string;
    qiblaBody: string;
  };
  tasbih: {
    title: string;
    subtitle: string;
    tapToCount: string;
    target: string;
    noTarget: string;
    resetConfirm: string;
    customCounter: string;
    addCounter: string;
    haptics: string;
    note: string;
  };
  library: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyBody: string;
    manageData: string;
  };
  settings: {
    title: string;
    subtitle: string;
    appearance: string;
    language: string;
    theme: string;
    themeSystem: string;
    themeLight: string;
    themeDark: string;
    arabicSize: string;
    transliteration: string;
    prayerSection: string;
    locationSection: string;
    notificationsSection: string;
    notificationLimit: string;
    dataSection: string;
    exportBtn: string;
    clearBtn: string;
    clearConfirm: string;
    aboutLink: string;
    rerunOnboarding: string;
  };
  sources: {
    title: string;
    subtitle: string;
    aiPolicyTitle: string;
    aiPolicyBody: string;
    statusActive: string;
    statusEvaluating: string;
  };
}

export const TRANSLATIONS: Record<SupportedLanguage, TranslationDict> = {
  en: {
    brandName: 'Wird',
    tagline: 'Your daily companion in faith.',
    nav: {
      home: 'Home',
      quran: 'Quran',
      explore: 'Explore',
      tasbih: 'Tasbih',
      library: 'Library',
      settings: 'Settings',
      sources: 'Sources',
    },
    common: {
      loading: 'Loading…',
      offlineBanner: 'You are offline. Prayer calculations, tasbih, and saved settings remain available.',
      skip: 'Skip',
      continue: 'Continue',
      back: 'Back',
      save: 'Save',
      reset: 'Reset',
      cancel: 'Cancel',
      confirm: 'Confirm',
      manual: 'Manual',
      comingSoon: 'Planned',
      enabled: 'On',
      disabled: 'Off',
    },
    prayers: {
      fajr: 'Fajr',
      sunrise: 'Sunrise',
      dhuhr: 'Dhuhr',
      asr: 'Asr',
      maghrib: 'Maghrib',
      isha: 'Isha',
    },
    home: {
      greeting: 'Assalamu Alaikum',
      nextPrayer: 'Next prayer',
      remaining: 'remaining',
      todaySchedule: 'Today’s schedule',
      viewFullSchedule: 'Full schedule & settings',
      quickActions: 'Quick actions',
      dailyReflectionTitle: 'Verified daily reading',
      dailyReflectionEmpty:
        'Quran verses, duas, and hadith will appear here once verified, licensed datasets are connected in Phases 3–4. Wird never displays fabricated religious text.',
      hijriNotice: 'Hijri date is an astronomical estimate; local moon sighting may vary by ±1 day.',
      notificationsStatus: 'Prayer notifications',
    },
    onboarding: {
      welcomeTitle: 'Welcome to Wird',
      welcomeBody:
        'A calm, local-first companion for daily prayer times, Quran, authentic duas, hadith, tasbih, and Qibla. No account is required.',
      languageTitle: 'Choose your language',
      languageBody: 'You can change this anytime in Settings. Arabic religious text is always displayed right-to-left.',
      locationTitle: 'Set your location',
      locationBody:
        'Location is used only on your device to calculate prayer times and Qibla direction. Choose a city manually or allow browser location.',
      useGps: 'Use current location',
      gpsDenied: 'Location permission was unavailable or denied. You can choose a city manually below.',
      methodTitle: 'Prayer calculation method',
      methodBody:
        'Different regions and scholars follow slightly different twilight angles and Asr shadow rules. Select what matches your local mosque.',
      notifTitle: 'Prayer notifications',
      notifBody:
        'Notifications are optional and off by default. On web browsers, background delivery depends on OS and browser power settings.',
      enableNotifs: 'Enable notifications preference',
      finishTitle: 'You are ready',
      finishBody: 'Everything stays stored locally on your device. You can export or clear your data at any time.',
      startApp: 'Open Home',
    },
    prayerPage: {
      title: 'Prayer Times',
      subtitle: 'Calculated locally on your device using astronomical formulas.',
      methodLabel: 'Calculation method',
      asrLabel: 'Asr juristic method',
      timezoneLabel: 'Detected timezone',
      adjustmentsTitle: 'Manual minute adjustments',
      adjustmentsHint: 'Fine-tune individual times by ±30 minutes to match your local mosque.',
    },
    qibla: {
      title: 'Qibla Direction',
      subtitle: 'Great-circle bearing from your selected location toward the Ka‘bah in Makkah.',
      bearingLabel: 'Qibla bearing',
      fromNorth: 'clockwise from true north',
      sensorNotice:
        'Web compass sensors vary widely in accuracy and are unavailable on many desktop devices. Use this bearing together with a reliable map or reference.',
      calibrationTitle: 'Compass calibration',
      calibrationBody:
        'If your device supports compass sensors, move it slowly in a figure-8 away from magnets, metal cases, and electronics. Never treat an uncertain reading as exact.',
    },
    quran: {
      title: 'Quran',
      subtitle: 'Arabic script with attributed English and Bangla translations.',
      emptyTitle: 'Verified Quran dataset connects in Phase 3',
      emptyBody:
        'To uphold religious text integrity, Wird will not display placeholder or AI-generated verses. Phase 3 will integrate a licensed Uthmani text source with clear translator attribution and offline caching.',
      viewSources: 'View content source registry',
    },
    explore: {
      title: 'Explore',
      subtitle: 'Daily worship, learning, and local tools.',
      duaTitle: 'Duas',
      duaBody: 'Authentic categories with Arabic, transliteration, EN/BN translations, and references (Phase 4).',
      hadithTitle: 'Hadith',
      hadithBody: 'Collections with book numbering and explicit source grading where provided (Phase 4).',
      prayerTitle: 'Prayer Schedule',
      prayerBody: 'Full daily schedule, calculation methods, Asr rules, and minute adjustments.',
      qiblaTitle: 'Qibla',
      qiblaBody: 'Location-based bearing toward Makkah with honest sensor guidance.',
    },
    tasbih: {
      title: 'Tasbih & Dhikr',
      subtitle: 'A calm, offline counter with no streaks or pressure.',
      tapToCount: 'Tap anywhere here to count',
      target: 'Optional target',
      noTarget: 'No target',
      resetConfirm: 'Reset this counter to 0?',
      customCounter: 'New counter label',
      addCounter: 'Add counter',
      haptics: 'Haptic feedback',
      note: 'Targets are optional convenience presets, not presented as obligations.',
    },
    library: {
      title: 'Library',
      subtitle: 'Your locally saved items and reading progress.',
      emptyTitle: 'Nothing saved yet',
      emptyBody: 'Bookmarked Quran verses, saved duas, and hadith will appear here as Phases 3–4 are connected.',
      manageData: 'Manage local data & export',
    },
    settings: {
      title: 'Settings',
      subtitle: 'Preferences are stored locally on your device.',
      appearance: 'Language & appearance',
      language: 'Language',
      theme: 'Theme',
      themeSystem: 'System',
      themeLight: 'Light',
      themeDark: 'Dark',
      arabicSize: 'Arabic text size',
      transliteration: 'Show transliteration',
      prayerSection: 'Prayer calculation',
      locationSection: 'Location',
      notificationsSection: 'Notifications',
      notificationLimit:
        'Browser notifications may be delayed or paused when the tab is closed or the device enters battery saver mode.',
      dataSection: 'Privacy & local data',
      exportBtn: 'Export data (JSON)',
      clearBtn: 'Clear all local data',
      clearConfirm: 'This will remove all local preferences, counters, and bookmarks. Continue?',
      aboutLink: 'Content sources, licences & AI policy',
      rerunOnboarding: 'Run setup walkthrough again',
    },
    sources: {
      title: 'Content Sources & About',
      subtitle: 'Provenance, licences, and our commitment to religious accuracy.',
      aiPolicyTitle: 'AI & Religious Content Policy',
      aiPolicyBody:
        'Wird never uses generative AI to create, paraphrase, or grade canonical Quran verses, duas, or hadith. Every religious text item must come from a verified, attributed source.',
      statusActive: 'Active',
      statusEvaluating: 'Evaluating',
    },
  },
  bn: {
    brandName: 'Wird',
    tagline: 'দৈনন্দিন ইবাদত ও আমলে আপনার নির্ভরযোগ্য সঙ্গী।',
    nav: {
      home: 'হোম',
      quran: 'কুরআন',
      explore: 'অন্বেষণ',
      tasbih: 'তাসবিহ',
      library: 'লাইব্রেরি',
      settings: 'সেটিংস',
      sources: 'উৎসসমূহ',
    },
    common: {
      loading: 'লোড হচ্ছে…',
      offlineBanner: 'আপনি অফলাইনে আছেন। নামাজের সময়সূচি, তাসবিহ এবং সংরক্ষিত সেটিংস চালু আছে।',
      skip: 'এড়িয়ে যান',
      continue: 'এগিয়ে যান',
      back: 'পিছনে',
      save: 'সংরক্ষণ',
      reset: 'রিসেট',
      cancel: 'বাতিল',
      confirm: 'নিশ্চিত করুন',
      manual: 'ম্যানুয়াল',
      comingSoon: 'পরিকল্পিত',
      enabled: 'চালু',
      disabled: 'বন্ধ',
    },
    prayers: {
      fajr: 'ফজর',
      sunrise: 'সূর্যোদয়',
      dhuhr: 'যোহর',
      asr: 'আসর',
      maghrib: 'মাগরিব',
      isha: 'ইশা',
    },
    home: {
      greeting: 'আসসালামু আলাইকুম',
      nextPrayer: 'পরবর্তী নামাজ',
      remaining: 'বাকি',
      todaySchedule: 'আজকের নামাজের সময়সূচি',
      viewFullSchedule: 'পূর্ণ সময়সূচি ও সেটিংস',
      quickActions: 'দ্রুত অ্যাক্সেস',
      dailyReflectionTitle: 'যাচাইকৃত দৈনিক পাঠ',
      dailyReflectionEmpty:
        'ফেজ ৩–৪-এ লাইসেন্সকৃত ও যাচাইকৃত ডেটাসেট যুক্ত হলে এখানে কুরআনের আয়াত, দোয়া ও হাদিস দেখাবে। Wird কখনো কাল্পনিক ধর্মীয় তথ্য প্রদর্শন করে না।',
      hijriNotice: 'হিজরি তারিখ একটি জ্যোতির্বৈজ্ঞানিক হিসাব; স্থানীয় চাঁদ দেখার ওপর ভিত্তি করে ±১ দিন পার্থক্য হতে পারে।',
      notificationsStatus: 'নামাজের নোটিফিকেশন',
    },
    onboarding: {
      welcomeTitle: 'Wird-এ স্বাগতম',
      welcomeBody:
        'নামাজের সময়, কুরআন, সহীহ দোয়া, হাদিস, তাসবিহ এবং কিবলা নির্দেশনার জন্য একটি শান্ত ও লোকাল-ফার্স্ট সঙ্গী। কোনো অ্যাকাউন্টের প্রয়োজন নেই।',
      languageTitle: 'আপনার ভাষা বেছে নিন',
      languageBody: 'আপনি যেকোনো সময় সেটিংস থেকে ভাষা পরিবর্তন করতে পারবেন। আরবি পাঠ সর্বদা ডান থেকে বামে প্রদর্শিত হবে।',
      locationTitle: 'আপনার অবস্থান নির্ধারণ করুন',
      locationBody:
        'নামাজের সময় এবং কিবলার দিক নির্ণয়ের জন্য অবস্থান শুধুমাত্র আপনার ডিভাইসে ব্যবহৃত হয়। শহর নির্বাচন করুন অথবা ব্রাউজার লোকেশনের অনুমতি দিন।',
      useGps: 'বর্তমান অবস্থান ব্যবহার করুন',
      gpsDenied: 'লোকেশন অনুমতি পাওয়া যায়নি। নিচ থেকে ম্যানুয়ালি শহর নির্বাচন করুন।',
      methodTitle: 'নামাজের হিসাবের পদ্ধতি',
      methodBody:
        'বিভিন্ন অঞ্চল ও মাযহাব অনুযায়ী হিসাবের পদ্ধতিতে সামান্য পার্থক্য থাকে। আপনার স্থানীয় মসজিদের সাথে সামঞ্জস্যপূর্ণ পদ্ধতি বেছে নিন।',
      notifTitle: 'নামাজের নোটিফিকেশন',
      notifBody:
        'নোটিফিকেশন ঐচ্ছিক এবং ডিফল্টভাবে বন্ধ থাকে। ওয়েব ব্রাউজারে ব্যাকগ্রাউন্ড ডেলিভারি ডিভাইসের সেটিংসের ওপর নির্ভর করে।',
      enableNotifs: 'নোটিফিকেশন পছন্দ চালু করুন',
      finishTitle: 'আপনি প্রস্তুত',
      finishBody: 'সব তথ্য আপনার ডিভাইসেই সংরক্ষিত থাকে। যেকোনো সময় ডেটা এক্সপোর্ট বা মুছে ফেলতে পারবেন।',
      startApp: 'হোমে যান',
    },
    prayerPage: {
      title: 'নামাজের সময়সূচি',
      subtitle: 'আপনার ডিভাইসে সরাসরি জ্যোতির্বৈজ্ঞানিক সূত্র অনুযায়ী হিসাবকৃত।',
      methodLabel: 'হিসাবের পদ্ধতি',
      asrLabel: 'আসরের মাযহাব',
      timezoneLabel: 'শনাক্তকৃত টাইমজোন',
      adjustmentsTitle: 'ম্যানুয়াল মিনিট সমন্বয়',
      adjustmentsHint: 'স্থানীয় মসজিদের সাথে মেলাতে প্রতিটি ওয়াক্তে ±৩০ মিনিট সমন্বয় করুন।',
    },
    qibla: {
      title: 'কিবলার দিক',
      subtitle: 'আপনার নির্বাচিত অবস্থান থেকে মক্কার কাবা শরীফের দিক।',
      bearingLabel: 'কিবলার কোণ',
      fromNorth: 'প্রকৃত উত্তর দিক থেকে ঘড়ির কাঁটার দিকে',
      sensorNotice:
        'ওয়েব কম্পাস সেন্সরের নির্ভুলতা ডিভাইসভেদে ভিন্ন হয় এবং অনেক ডেস্কটপে এটি থাকে না। নির্ভরযোগ্য মানচিত্র বা রেফারেন্সের সাথে মিলিয়ে নিন।',
      calibrationTitle: 'কম্পাস ক্যালিব্রেশন',
      calibrationBody:
        'ডিভাইসে সেন্সর থাকলে চুম্বক ও ধাতব বস্তু থেকে দূরে রেখে ধীরে ধীরে ৮-আকৃতিতে ঘোরান। অনিশ্চিত রিডিংকে শতভাগ সঠিক মনে করবেন না।',
    },
    quran: {
      title: 'কুরআন',
      subtitle: 'উৎস উল্লেখসহ আরবি পাঠ, বাংলা ও ইংরেজি অনুবাদ।',
      emptyTitle: 'যাচাইকৃত কুরআন ডেটাসেট ফেজ ৩-এ যুক্ত হবে',
      emptyBody:
        'ধর্মীয় পাঠের বিশুদ্ধতা রক্ষার্থে Wird কোনো প্লেসহোল্ডার বা AI-সৃষ্ট আয়াত দেখায় না। ফেজ ৩-এ লাইসেন্সকৃত উসমানী লিপি ও বাংলা-ইংরেজি অনুবাদ যুক্ত হবে।',
      viewSources: 'তথ্যের উৎস তালিকা দেখুন',
    },
    explore: {
      title: 'অন্বেষণ',
      subtitle: 'দৈনন্দিন ইবাদত, শিক্ষা এবং প্রয়োজনীয় টুলস।',
      duaTitle: 'দোয়া',
      duaBody: 'আরবি, উচ্চারণ, বাংলা ও ইংরেজি অর্থ এবং সূত্রসহ সহীহ দোয়া (ফেজ ৪)।',
      hadithTitle: 'হাদিস',
      hadithBody: 'বই, নম্বর ও উৎস-ভিত্তিক তাহকিকসহ হাদিস সংকলন (ফেজ ৪)।',
      prayerTitle: 'নামাজের সময়সূচি',
      prayerBody: 'আজকের পূর্ণ সময়সূচি, হিসাবের পদ্ধতি ও মিনিট সমন্বয়।',
      qiblaTitle: 'কিবলা',
      qiblaBody: 'অবস্থান-ভিত্তিক কিবলার দিক ও সেন্সর নির্দেশনা।',
    },
    tasbih: {
      title: 'তাসবিহ ও যিকির',
      subtitle: 'কোনো চাপ বা স্ট্রিক ছাড়াই শান্ত, অফলাইন কাউন্টার।',
      tapToCount: 'গুনতে এখানে ট্যাপ করুন',
      target: 'ঐচ্ছিক লক্ষ্য',
      noTarget: 'লক্ষ্য নেই',
      resetConfirm: 'এই কাউন্টারটি ০-তে রিসেট করবেন?',
      customCounter: 'নতুন কাউন্টারের নাম',
      addCounter: 'কাউন্টার যোগ করুন',
      haptics: 'হ্যাপটিক ফিডব্যাক',
      note: 'লক্ষ্যমাত্রাগুলো কেবল সুবিধার্থে ঐচ্ছিক, কোনো বাধ্যতামূলক নির্দেশ নয়।',
    },
    library: {
      title: 'লাইব্রেরি',
      subtitle: 'আপনার ডিভাইসে সংরক্ষিত আইটেম ও পড়ার অগ্রগতি।',
      emptyTitle: 'এখনো কিছু সংরক্ষিত নেই',
      emptyBody: 'ফেজ ৩–৪ যুক্ত হলে বুকমার্ক করা আয়াত, দোয়া এবং হাদিস এখানে দেখা যাবে।',
      manageData: 'লোকাল ডেটা ও এক্সপোর্ট পরিচালনা',
    },
    settings: {
      title: 'সেটিংস',
      subtitle: 'আপনার সকল পছন্দ স্থানীয়ভাবে ডিভাইসেই সংরক্ষিত থাকে।',
      appearance: 'ভাষা ও প্রদর্শন',
      language: 'ভাষা',
      theme: 'থিম',
      themeSystem: 'সিস্টেম',
      themeLight: 'লাইট',
      themeDark: 'ডার্ক',
      arabicSize: 'আরবি অক্ষরের আকার',
      transliteration: 'উচ্চারণ দেখান',
      prayerSection: 'নামাজের হিসাব',
      locationSection: 'অবস্থান',
      notificationsSection: 'নোটিফিকেশন',
      notificationLimit: 'ট্যাব বন্ধ থাকলে বা ব্যাটারি সেভার চালু থাকলে ব্রাউজার নোটিফিকেশন দেরিতে আসতে পারে।',
      dataSection: 'গোপনীয়তা ও লোকাল ডেটা',
      exportBtn: 'ডেটা এক্সপোর্ট (JSON)',
      clearBtn: 'সব লোকাল ডেটা মুছে ফেলুন',
      clearConfirm: 'এতে আপনার সব সেটিংস, কাউন্টার ও বুকমার্ক মুছে যাবে। এগিয়ে যাবেন?',
      aboutLink: 'উৎসসমূহ, লাইসেন্স ও AI নীতিমালা',
      rerunOnboarding: 'সেটআপ গাইড পুনরায় দেখুন',
    },
    sources: {
      title: 'উৎসসমূহ ও পরিচিতি',
      subtitle: 'তথ্যের উৎস, লাইসেন্স এবং ধর্মীয় বিশুদ্ধতার প্রতি আমাদের অঙ্গীকার।',
      aiPolicyTitle: 'AI ও ধর্মীয় তথ্য নীতিমালা',
      aiPolicyBody:
        'Wird কখনোই জেনারেটিভ AI ব্যবহার করে কুরআনের আয়াত, দোয়া বা হাদিস তৈরি, পরিবর্তন বা মান নির্ণয় করে না। প্রতিটি ধর্মীয় তথ্য যাচাইকৃত ও স্বীকৃত উৎস থেকে আনা হয়।',
      statusActive: 'সক্রিয়',
      statusEvaluating: 'পর্যালোচনাধীন',
    },
  },
  ar: {
    brandName: 'وِرْد',
    tagline: 'رفيقك اليومي في العبادة والذكر.',
    nav: {
      home: 'الرئيسية',
      quran: 'القرآن',
      explore: 'استكشف',
      tasbih: 'التسبيح',
      library: 'المكتبة',
      settings: 'الإعدادات',
      sources: 'المصادر',
    },
    common: {
      loading: 'جارٍ التحميل…',
      offlineBanner: 'أنت غير متصل بالإنترنت. حسابات الصلاة والتسبيح والإعدادات المحفوظة متاحة.',
      skip: 'تخطي',
      continue: 'متابعة',
      back: 'رجوع',
      save: 'حفظ',
      reset: 'إعادة ضبط',
      cancel: 'إلغاء',
      confirm: 'تأكيد',
      manual: 'يدوي',
      comingSoon: 'مخطط',
      enabled: 'مفعل',
      disabled: 'متوقف',
    },
    prayers: {
      fajr: 'الفجر',
      sunrise: 'الشروق',
      dhuhr: 'الظهر',
      asr: 'العصر',
      maghrib: 'المغرب',
      isha: 'العشاء',
    },
    home: {
      greeting: 'السلام عليكم',
      nextPrayer: 'الصلاة القادمة',
      remaining: 'متبقٍ',
      todaySchedule: 'مواقيت اليوم',
      viewFullSchedule: 'الجدول الكامل والإعدادات',
      quickActions: 'اختصارات سريعة',
      dailyReflectionTitle: 'القراءة اليومية الموثقة',
      dailyReflectionEmpty:
        'ستظهر الآيات والأدعية والأحاديث هنا بعد ربط المصادر المرخصة والموثقة في المرحلتين 3 و4. لا يعرض وِرْد أي نصوص دينية مختلقة.',
      hijriNotice: 'التاريخ الهجري تقدير فلكي؛ وقد يختلف عن الرؤية المحلية بيوم واحد.',
      notificationsStatus: 'إشعارات الصلاة',
    },
    onboarding: {
      welcomeTitle: 'مرحبًا بك في وِرْد',
      welcomeBody:
        'رفيق هادئ يعمل محليًا أولًا لمواقيت الصلاة والقرآن والأدعية والحديث والتسبيح والقبلة. لا حاجة لإنشاء حساب.',
      languageTitle: 'اختر لغتك',
      languageBody: 'يمكنك تغيير اللغة في أي وقت من الإعدادات. تُعرض النصوص العربية دائمًا من اليمين إلى اليسار.',
      locationTitle: 'حدد موقعك',
      locationBody:
        'يُستخدم الموقع على جهازك فقط لحساب مواقيت الصلاة واتجاه القبلة. اختر مدينة يدويًا أو اسمح بالوصول إلى الموقع.',
      useGps: 'استخدام الموقع الحالي',
      gpsDenied: 'تعذر الوصول إلى الموقع. يمكنك اختيار مدينة يدويًا أدناه.',
      methodTitle: 'طريقة حساب الصلاة',
      methodBody: 'تختلف طرق الحساب ومذهب العصر باختلاف المناطق. اختر الطريقة الموافقة لمسجدك المحلي.',
      notifTitle: 'إشعارات الصلاة',
      notifBody: 'الإشعارات اختيارية ومتوقفة افتراضيًا. في المتصفحات، يعتمد وصولها في الخلفية على إعدادات الجهاز.',
      enableNotifs: 'تفعيل تفضيل الإشعارات',
      finishTitle: 'أنت جاهز',
      finishBody: 'تبقى جميع البيانات محفوظة محليًا على جهازك. يمكنك تصديرها أو حذفها في أي وقت.',
      startApp: 'الانتقال إلى الرئيسية',
    },
    prayerPage: {
      title: 'مواقيت الصلاة',
      subtitle: 'محسوبة محليًا على جهازك باستخدام معادلات فلكية.',
      methodLabel: 'طريقة الحساب',
      asrLabel: 'مذهب صلاة العصر',
      timezoneLabel: 'المنطقة الزمنية',
      adjustmentsTitle: 'تعديلات الدقائق اليدوية',
      adjustmentsHint: 'عدّل كل وقت بمقدار ±30 دقيقة لمطابقة مسجدك المحلي.',
    },
    qibla: {
      title: 'اتجاه القبلة',
      subtitle: 'الزاوية من موقعك المحدد باتجاه الكعبة المشرفة في مكة المكرمة.',
      bearingLabel: 'زاوية القبلة',
      fromNorth: 'باتجاه عقارب الساعة من الشمال الحقيقي',
      sensorNotice: 'تختلف دقة مستشعرات البوصلة في المتصفحات وقد لا تتوفر على أجهزة الحاسوب.',
      calibrationTitle: 'معايرة البوصلة',
      calibrationBody: 'إذا كان جهازك يدعم المستشعرات، حرّكه ببطء على شكل رقم 8 بعيدًا عن المعادن والمغناطيس.',
    },
    quran: {
      title: 'القرآن الكريم',
      subtitle: 'نص عربي موثق مع ترجمات إنجليزية وبنغالية منسوبة.',
      emptyTitle: 'سيتم ربط مصدر القرآن الموثق في المرحلة 3',
      emptyBody: 'حفاظًا على سلامة النص القرآني، لا يعرض وِرْد أي نصوص تجريبية أو مولّدة بالذكاء الاصطناعي.',
      viewSources: 'عرض سجل المصادر',
    },
    explore: {
      title: 'استكشف',
      subtitle: 'العبادة اليومية والتعلم والأدوات المحلية.',
      duaTitle: 'الأدعية',
      duaBody: 'أدعية مأثورة مع النصوص والمراجع والترجمات (المرحلة 4).',
      hadithTitle: 'الحديث',
      hadithBody: 'مجموعات الحديث مع بيان المصدر والحكم إن توفر (المرحلة 4).',
      prayerTitle: 'مواقيت الصلاة',
      prayerBody: 'الجدول اليومي وطرق الحساب والتعديلات اليدوية.',
      qiblaTitle: 'القبلة',
      qiblaBody: 'اتجاه مكة المكرمة بناءً على الموقع مع إرشادات الدقة.',
    },
    tasbih: {
      title: 'التسبيح والذكر',
      subtitle: 'عداد هادئ يعمل دون اتصال ودون ضغط.',
      tapToCount: 'اضغط هنا للعدّ',
      target: 'هدف اختياري',
      noTarget: 'بلا هدف',
      resetConfirm: 'هل تريد تصفير هذا العداد؟',
      customCounter: 'تسمية عداد جديد',
      addCounter: 'إضافة عداد',
      haptics: 'الاهتزاز اللمسي',
      note: 'الأهداف اختيارية للتيسير وليست إلزامية.',
    },
    library: {
      title: 'المكتبة',
      subtitle: 'العناصر المحفوظة محليًا وتقدم القراءة.',
      emptyTitle: 'لا توجد عناصر محفوظة بعد',
      emptyBody: 'ستظهر الآيات والأدعية والأحاديث المحفوظة هنا عند ربط المرحلتين 3 و4.',
      manageData: 'إدارة البيانات المحلية والتصدير',
    },
    settings: {
      title: 'الإعدادات',
      subtitle: 'تُحفظ التفضيلات محليًا على جهازك.',
      appearance: 'اللغة والمظهر',
      language: 'اللغة',
      theme: 'المظهر',
      themeSystem: 'النظام',
      themeLight: 'فاتح',
      themeDark: 'داكن',
      arabicSize: 'حجم الخط العربي',
      transliteration: 'إظهار النطق اللاتيني',
      prayerSection: 'حساب الصلاة',
      locationSection: 'الموقع',
      notificationsSection: 'الإشعارات',
      notificationLimit: 'قد تتأخر إشعارات المتصفح عند إغلاق الصفحة أو تفعيل توفير الطاقة.',
      dataSection: 'الخصوصية والبيانات المحلية',
      exportBtn: 'تصدير البيانات (JSON)',
      clearBtn: 'حذف جميع البيانات المحلية',
      clearConfirm: 'سيؤدي هذا إلى حذف جميع الإعدادات والعدادات والإشارات المرجعية. هل تريد المتابعة؟',
      aboutLink: 'المصادر والتراخيص وسياسة الذكاء الاصطناعي',
      rerunOnboarding: 'إعادة عرض جولة الإعداد',
    },
    sources: {
      title: 'المصادر وعن وِرْد',
      subtitle: 'التوثيق والتراخيص والتزامنا بالدقة الشرعية.',
      aiPolicyTitle: 'سياسة الذكاء الاصطناعي والمحتوى الديني',
      aiPolicyBody:
        'لا يستخدم وِرْد الذكاء الاصطناعي التوليدي لإنشاء أو تحريف أو تصحيح نصوص القرآن أو الأدعية أو الأحاديث. يجب أن يأتي كل نص ديني من مصدر موثوق ومنسوب.',
      statusActive: 'مفعل',
      statusEvaluating: 'قيد التقييم',
    },
  },
};
