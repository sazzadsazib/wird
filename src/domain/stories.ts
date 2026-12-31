export type StoryCategory = 'adab' | 'history' | 'mercy' | 'honesty';

export interface IslamicStory {
  id: string;
  category: StoryCategory;
  readMinutes: number;
  eraLabel: string;
  titleEn: string;
  titleBn: string;
  titleAr: string;
  summaryEn: string;
  summaryBn: string;
  bodyEn: string[];
  bodyBn: string[];
  lessonEn: string;
  lessonBn: string;
}

export const STORY_CATEGORIES: {
  id: StoryCategory | 'all';
  labelEn: string;
  labelBn: string;
  labelAr: string;
}[] = [
  { id: 'all', labelEn: 'All Stories', labelBn: 'সব গল্প', labelAr: 'الكل' },
  { id: 'adab', labelEn: 'Manners & Adab', labelBn: 'আদব ও আচরণ', labelAr: 'الأدب والأخلاق' },
  { id: 'history', labelEn: 'Islamic History', labelBn: 'ইসলামী ইতিহাস', labelAr: 'التاريخ الإسلامي' },
  { id: 'mercy', labelEn: 'Kindness & Mercy', labelBn: 'দয়া ও সহমর্মিতা', labelAr: 'الرحمة والإحسان' },
  { id: 'honesty', labelEn: 'Trust & Honesty', labelBn: 'আমানত ও সততা', labelAr: 'الأمانة والصدق' },
];

/**
 * Educational reflections inspired by classical Islamic history and adab.
 * IMPORTANT: These are retold narrative stories for learning values — NOT canonical Quran verses or Hadith.
 */
export const ISLAMIC_STORIES: IslamicStory[] = [
  {
    id: 'house-of-wisdom-baghdad',
    category: 'history',
    readMinutes: 3,
    eraLabel: '9th Century · Baghdad',
    titleEn: 'The House of Wisdom & the Love of Learning',
    titleBn: 'বায়তুল হিকমাহ ও জ্ঞানের প্রতি ভালোবাসা',
    titleAr: 'بيت الحكمة وحب العلم',
    summaryEn:
      'How scholars of many backgrounds gathered in Baghdad to preserve knowledge, translate works, and advance medicine, astronomy, and mathematics.',
    summaryBn:
      'কীভাবে বাগদাদে বিভিন্ন পটভূমির পণ্ডিতরা একত্রিত হয়ে জ্ঞান সংরক্ষণ ও অনুবাদে এবং চিকিৎসা, জ্যোতির্বিদ্যা ও গণিতের অগ্রগতিতে অবদান রেখেছিলেন।',
    bodyEn: [
      'In ninth-century Baghdad, the House of Wisdom (Bayt al-Hikma) became one of the great centers of scholarship in human history. Translators, astronomers, physicians, and mathematicians worked side by side to preserve manuscripts from Greek, Persian, Indian, and Syriac traditions.',
      'Rather than discarding older knowledge, Muslim scholars studied it carefully, questioned assumptions, tested ideas through observation, and built upon them. Figures like al-Khwarizmi shaped algebra and algorithms, while Ibn al-Haytham pioneered experimental optics centuries later.',
      'Their work reminds us that seeking beneficial knowledge — with humility, curiosity, and respect for truth wherever it is found — has long been celebrated in Islamic civilization.',
    ],
    bodyBn: [
      'নবম শতাব্দীর বাগদাদে বায়তুল হিকমাহ মানব ইতিহাসের অন্যতম বৃহৎ জ্ঞানকেন্দ্র হয়ে উঠেছিল। অনুবাদক, জ্যোতির্বিদ, চিকিৎসক এবং গণিতবিদরা একসাথে কাজ করে গ্রিক, ফারসি, ভারতীয় ও সিরীয় পাণ্ডুলিপিগুলো সংরক্ষণ করেছিলেন।',
      'পূর্ববর্তী জ্ঞানকে বাতিল না করে মুসলিম পণ্ডিতরা তা মনোযোগ দিয়ে অধ্যয়ন করেন, পর্যবেক্ষণের মাধ্যমে যাচাই করেন এবং নতুন আবিষ্কার যোগ করেন। আল-খওয়ারিজমির মতো পণ্ডিতরা বীজগণিত ও অ্যালগরিদমের ভিত্তি গড়েন।',
      'এই ইতিহাস আমাদের মনে করিয়ে দেয় যে নম্রতা, কৌতূহল এবং সত্যের প্রতি শ্রদ্ধার সাথে উপকারী জ্ঞান অর্জন করা ইসলামী সভ্যতার অন্যতম সুন্দর ঐতিহ্য।',
    ],
    lessonEn: 'Seek beneficial knowledge with humility, patience, and openness to learning from reliable sources.',
    lessonBn: 'নম্রতা, ধৈর্য এবং নির্ভরযোগ্য উৎস থেকে শেখার মানসিকতা নিয়ে উপকারী জ্ঞান অর্জন করুন।',
  },
  {
    id: 'fatima-al-fihri-university',
    category: 'history',
    readMinutes: 3,
    eraLabel: '9th Century · Fez',
    titleEn: 'Fatima al-Fihri & the Mosque of al-Qarawiyyin',
    titleBn: 'ফাতিমা আল-ফিহরি ও আল-কারাউইন বিশ্ববিদ্যালয়',
    titleAr: 'فاطمة الفهرية وجامعة القرويين',
    summaryEn:
      'A woman who used her inheritance to build a lasting endowment for worship and education in Fez, Morocco.',
    summaryBn:
      'একজন মহীয়সী নারী যিনি তার উত্তরাধিকারের সম্পদ দিয়ে মরক্কোর ফেজ শহরে ইবাদত ও শিক্ষার এক চিরস্থায়ী কেন্দ্র গড়ে তুলেছিলেন।',
    bodyEn: [
      'In the year 859 CE, Fatima al-Fihri inherited a significant sum from her father in Fez. Instead of spending it on personal comfort, she chose to dedicate her wealth to serving her community through a lasting charitable endowment (waqf).',
      'She founded the mosque of al-Qarawiyyin, which grew into a renowned center of learning teaching theology, grammar, astronomy, medicine, and literature. Over centuries, students traveled from across North Africa, Europe, and the Middle East to study there.',
      'Her story reflects the power of quiet generosity: when wealth is used sincerely for the benefit of others, its impact can outlive generations.',
    ],
    bodyBn: [
      '৮৫৯ খ্রিস্টাব্দে ফাতিমা আল-ফিহরি তার বাবার কাছ থেকে উল্লেখযোগ্য সম্পদ উত্তরাধিকার সূত্রে পান। ব্যক্তিগত বিলাসিতায় তা ব্যয় না করে তিনি সমাজের কল্যাণে একটি চিরস্থায়ী ওয়াকফ (সদকায়ে জারিয়া) প্রতিষ্ঠার সিদ্ধান্ত নেন।',
      'তিনি আল-কারাউইন মসজিদ প্রতিষ্ঠা করেন, যা ধীরে ধীরে ধর্মতত্ত্ব, ব্যাকরণ, জ্যোতির্বিদ্যা, চিকিৎসা ও সাহিত্যের এক প্রসিদ্ধ বিদ্যাপীঠে পরিণত হয়। শতাব্দীর পর শতাব্দী ধরে দূরদূরান্ত থেকে শিক্ষার্থীরা সেখানে পড়তে আসতেন।',
      'তার জীবন আমাদের শেখায়—নিঃস্বার্থ ও আন্তরিক দানশীলতার প্রভাব প্রজন্মের পর প্রজন্ম টিকে থাকতে পারে।',
    ],
    lessonEn: 'True legacy is built through sincere service and generosity that continues to benefit people.',
    lessonBn: 'সত্যিকারের উত্তরাধিকার গড়ে ওঠে আন্তরিক সেবা ও এমন দানের মাধ্যমে যা মানুষের উপকার করতে থাকে।',
  },
  {
    id: 'honest-merchant-scale',
    category: 'honesty',
    readMinutes: 2,
    eraLabel: 'Moral Reflection · Adab',
    titleEn: 'The Merchant Who Fixed His Own Scale',
    titleBn: 'যে ব্যবসায়ী নিজেই তার দাঁড়িপাল্লা সংশোধন করেছিলেন',
    titleAr: 'التاجر الذي أصلح ميزانه',
    summaryEn:
      'A classic teaching story about honesty in trade when no one else is watching.',
    summaryBn:
      'কেউ দেখছে না জেনেও ব্যবসা-বাণিজ্যে সততা ও আমানত রক্ষার একটি শিক্ষণীয় গল্প।',
    bodyEn: [
      'In a busy market, a young apprentice noticed his master weighing grain slightly in favor of the customer whenever a scale seemed uncertain. Curious, the apprentice asked why he did not simply round the measurement in his own favor.',
      'The merchant smiled and explained that a small mistake in the seller’s favor might bring a coin today, yet it takes away trust and peace of heart. Giving full measure — and being transparent when something is imperfect — protects both the buyer and the seller.',
      'In Islamic ethics, daily work and trade are spaces to practice integrity. Honesty does not only belong in quiet moments of worship; it shows most clearly in promises kept and fair dealings.',
    ],
    bodyBn: [
      'এক ব্যস্ত বাজারে একজন তরুণ শিক্ষানবিশ লক্ষ্য করলেন যে ওজনে সামান্য সন্দেহ হলেই তার ওস্তাদ ক্রেতার পক্ষে একটু বেশি শস্য দেন। কৌতূহলী হয়ে তিনি জানতে চাইলেন, নিজের লাভের দিকে ওজন করলে কী হতো।',
      'ব্যবসায়ী হেসে বললেন, বিক্রেতার পক্ষে সামান্য বাড়তি ওজন আজ হয়তো একটি মুদ্রা এনে দেবে, কিন্তু তা বিশ্বাস ও মনের প্রশান্তি কেড়ে নেবে। পূর্ণ ওজন দেওয়া ও ত্রুটি স্পষ্ট করে বলা ক্রেতা ও বিক্রেতা উভয়ের জন্যই কল্যাণকর।',
      'ইসলামী নৈতিকতায় দৈনন্দিন কাজ ও ব্যবসা হলো সততা চর্চার ক্ষেত্র। প্রতিশ্রুতি রক্ষা ও ন্যায্য লেনদেনেই প্রকৃত ঈমানদারির সৌন্দর্য ফুটে ওঠে।',
    ],
    lessonEn: 'Integrity matters most in ordinary dealings when choosing honesty costs a little comfort.',
    lessonBn: 'দৈনন্দিন লেনদেনে সততাই সবচেয়ে মূল্যবান—বিশেষ করে যখন কেউ আপনাকে দেখছে না।',
  },
  {
    id: 'quiet-kindness-neighbor',
    category: 'mercy',
    readMinutes: 2,
    eraLabel: 'Daily Adab · Community',
    titleEn: 'The Lantern Left by the Door',
    titleBn: 'দরজার পাশে রেখে যাওয়া প্রদীপ',
    titleAr: 'المصباح عند الباب',
    summaryEn:
      'A reflective story about caring for neighbors quietly, without expecting praise or recognition.',
    summaryBn:
      'কোনো প্রশংসা বা স্বীকৃতির আশা না করে নীরবে প্রতিবেশীর পাশে দাঁড়ানোর একটি গল্প।',
    bodyEn: [
      'During a long winter in a small town, an elderly neighbor who lived alone noticed a warm basket of bread and a small jar of broth appearing on her doorstep each morning. There was never a note, only careful wrapping to keep the food warm.',
      'She wondered for weeks who had left it. Only months later did she learn it was a busy baker down the street who woke slightly earlier than usual so he could share the first loaf before opening his shop — quietly preserving her dignity.',
      'In Islamic manners (adab), kindness is gentlest when it never makes the receiver feel small. A calm word, a shared meal, or steady care for those nearby turns ordinary days into acts of mercy.',
    ],
    bodyBn: [
      'এক দীর্ঘ শীতে ছোট্ট একটি শহরে একাকী বসবাসকারী এক বৃদ্ধা লক্ষ্য করলেন প্রতিদিন সকালে তার দরজার সামনে গরম রুটির ঝুড়ি ও স্যুপের পাত্র রাখা থাকে। কখনো কোনো চিরকুট থাকত না, শুধু খাবার গরম রাখার যত্নশীল ব্যবস্থা।',
      'সপ্তাহের পর সপ্তাহ তিনি ভাবলেন কে এটি রেখে যায়। কয়েক মাস পরে জানা গেল রাস্তার মোড়ের এক রুটিওয়ালা প্রতিদিন দোকান খোলার আগে একটু আগে উঠে প্রথম রুটিটি নীরবে তার দরজায় রেখে যেতেন, যাতে বৃদ্ধার আত্মসম্মান অক্ষুণ্ণ থাকে।',
      'ইসলামী আদবে দয়া তখনই সবচেয়ে সুন্দর হয় যখন তা গ্রহীতাকে বিব্রত করে না। নরম কথা, খাবার ভাগ করে নেওয়া ও প্রতিবেশীর খোঁজ রাখা সাধারণ দিনকেও রহমতে ভরিয়ে দেয়।',
    ],
    lessonEn: 'Offer help in ways that protect dignity — kindness does not need an audience.',
    lessonBn: 'অন্যের আত্মসম্মান রক্ষা করে সাহায্য করুন; দয়ার জন্য প্রচারের প্রয়োজন নেই।',
  },
  {
    id: 'patience-of-the-gardener',
    category: 'adab',
    readMinutes: 2,
    eraLabel: 'Daily Adab · Gratitude',
    titleEn: 'Planting a Tree for Tomorrow',
    titleBn: 'আগামীকালের জন্য গাছ লাগানো',
    titleAr: 'غرس الشجرة للغد',
    summaryEn:
      'A gentle reflection on patience, gratitude, and continuing to do good even when results take time.',
    summaryBn:
      'ধৈর্য, কৃতজ্ঞতা এবং ফলাফল পেতে সময় লাগলেও সৎকাজ চালিয়ে যাওয়ার একটি প্রশান্ত ভাবনা।',
    bodyEn: [
      'A traveler once passed an old gardener carefully planting date-palm saplings in dry soil. The traveler asked why he worked so hard on trees whose shade and fruit might only arrive decades later.',
      'The gardener rested on his spade and answered softly: those before me planted what gave me shade today. It is only right that I plant what may shelter someone tomorrow, whether I see it or not.',
      'Good character grows much like a garden. Small daily habits — speaking softly, pausing before anger, praying with calm presence — steadily bear fruit over time.',
    ],
    bodyBn: [
      'এক পথিক এক বৃদ্ধ মালিকে শুষ্ক মাটিতে যত্ন করে খেজুরের চারা লাগাতে দেখে জানতে চাইলেন, যে গাছের ছায়া ও ফল পেতে দশকের পর দশক লাগবে তার জন্য তিনি এত পরিশ্রম করছেন কেন।',
      'মালি শান্তভাবে উত্তর দিলেন, আমার পূর্বপুরুষরা যে গাছ লাগিয়েছিলেন তার ছায়ায় আমি আজ বসছি। আমি দেখে যেতে না পারলেও আগামীকাল কারো উপকার হবে ভেবেই আমি আজ চারা লাগাচ্ছি।',
      'সুন্দর চরিত্রও একটি বাগানের মতো ধীরে ধীরে গড়ে ওঠে। নরম ভাষায় কথা বলা, রাগের আগে থামা এবং প্রশান্ত মনে নামাজ আদায়ের মতো ছোট ছোট অভ্যাসই সময়ের সাথে ফল দেয়।',
    ],
    lessonEn: 'Stay steady in small good habits — meaningful growth rarely happens overnight.',
    lessonBn: 'ছোট ছোট ভালো অভ্যাসে অবিচল থাকুন; অর্থবহ পরিবর্তন রাতারাতি নয়, ধীরে ধীরে আসে।',
  },
];
