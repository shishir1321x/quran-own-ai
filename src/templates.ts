// Every sentence the assistant says. Written by people, in three languages: no AI makes up an answer.
// HAVE THE ARABIC AND BENGALI WORDING CHECKED by native readers (and the care messages by a counsellor).
import type { DomainId } from './domains.js';
import type { GentleFallbackKind, PersonalStance, SituationId } from './nlu.js';
import type { Lang } from './types.js';

type T = Record<Lang, string>;
/** Digits for a Bengali sentence: 114 -> ১১৪. */
const bd = (n: number | string): string => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
const t = (en: string, bn: string, ar: string): T => ({ en, bn, ar });

// Pieces of the conversation answers in MSG (a greeting, "how are you?", "I'm fine")
const GREETING_BODY = t(
  'Welcome to Quran Assistant from Amal, a small helper for reading the Quran. You can ask me about a topic, a surah or an ayah, or a number (for example "how many ayahs are in Al-Baqarah?"). How can I help you today?',
  'কুরআন সহকারীতে স্বাগতম! এটি Amal-এর একটি ছোট সহায়ক, কুরআন পড়ার জন্য। কুরআনের কোনো বিষয়, সূরা, আয়াত বা সংখ্যা সম্পর্কে জিজ্ঞেস করুন (যেমন "আল-বাকারায় কয়টি আয়াত?")। কীভাবে সাহায্য করতে পারি?',
  'مرحبًا بك في مساعد القرآن من Amal، وهو مساعد صغير لقراءة القرآن. اسألني عن موضوع في القرآن أو سورة أو آية أو عدد (مثل "كم آية في سورة البقرة؟"). كيف أستطيع مساعدتك اليوم؟');
const HOW_ARE_YOU = t('How are you?', 'আপনি কেমন আছেন?', 'كيف حالك أنت؟');
const READ_TODAY = t(
  'What would you like to read from the Quran today? For example: ayahs about patience, Surah Al-Mulk, or the story of Yusuf.',
  'আজ কুরআন থেকে কী পড়তে চান? যেমন: ধৈর্য নিয়ে আয়াত, সূরা মুলক, বা ইউসুফ (আ.)-এর কাহিনী।',
  'ماذا تحب أن تقرأ من القرآن اليوم؟ مثلًا: آيات عن الصبر، أو سورة الملك، أو قصة يوسف.');
/** An Arabic counted noun, as Arabic grammar wants it: 1 آية واحدة, 2 آيتين, 3-10 آيات, 11 and more آية. */
const arCount = (n: number, one: string, two: string, few: string): string =>
  n === 1 ? `${one} واحدة` : n === 2 ? two : n >= 3 && n <= 10 ? `${n} ${few}` : `${n} ${one}`;
const arAyahs = (n: number) => arCount(n, 'آية', 'آيتين', 'آيات');
const arTimes = (n: number) => arCount(n, 'مرة', 'مرتين', 'مرات');
const enN = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export const THEME_LABEL: Record<string, T> = {
  'patience': t('patience', 'ধৈর্য', 'الصبر'),
  'hardship and comfort': t('hardship and comfort', 'কষ্ট ও সান্ত্বনা', 'الشدائد والطمأنينة'),
  'mercy and forgiveness': t('mercy and forgiveness', 'রহমত ও ক্ষমা', 'الرحمة والمغفرة'),
  'gratitude': t('gratitude', 'কৃতজ্ঞতা', 'الشكر'),
  'parents': t('parents', 'পিতা-মাতা', 'الوالدان'),
  'charity': t('charity', 'দান', 'الصدقة'),
  'prayer times': t('prayer times', 'নামাজের সময়', 'أوقات الصلاة'),
  'how many prayers': t('daily prayers and prayer times', 'দৈনিক নামাজ ও এর সময়', 'الصلوات اليومية وأوقاتها'),
  'prayer': t('prayer', 'নামায', 'الصلاة'),
  'fasting': t('fasting', 'রোজা', 'الصيام'),
  'trust in Allah': t('trust in Allah', 'আল্লাহর ওপর ভরসা', 'التوكل على الله'),
  'justice': t('justice', 'ন্যায়বিচার', 'العدل'),
  'honesty': t('honesty', 'সততা', 'الصدق'),
  'knowledge': t('knowledge', 'জ্ঞান', 'العلم'),
  'anger and patience with people': t('anger and forgiving people', 'রাগ সংবরণ ও ক্ষমা', 'كظم الغيظ والعفو'),
  'death and the hereafter': t('death and the hereafter', 'মৃত্যু ও আখিরাত', 'الموت والآخرة'),
  'spouses': t('spouses', 'দাম্পত্য সম্পর্ক', 'الزواج'),
  'gossip': t('gossip and backbiting', 'গীবত', 'الغيبة'),
  'humility': t('humility', 'বিনয়', 'التواضع'),
  'the Day of Judgment': t('the Day of Judgment', 'কিয়ামতের দিন', 'يوم القيامة'),
  'Paradise': t('Paradise', 'জান্নাত', 'الجنة'),
  'dua for parents': t('a supplication for parents', 'পিতা-মাতার জন্য দোয়া', 'دعاء للوالدين'),
  'dua for forgiveness': t('a supplication for forgiveness', 'ক্ষমা চেয়ে দোয়া', 'دعاء المغفرة'),
  'dua for knowledge': t('a supplication for knowledge', 'জ্ঞানের জন্য দোয়া', 'دعاء العلم'),
  'dua for health': t('a supplication for health', 'সুস্থতার জন্য দোয়া', 'دعاء الشفاء'),
  'dua for family': t('a supplication for family', 'পরিবারের জন্য দোয়া', 'دعاء للأسرة'),
  'dua for guidance': t('a supplication for guidance', 'হেদায়াত ও সঠিক পথের দোয়া', 'دعاء الهداية'),
  'dua for patience': t('a supplication for patience and steadfastness', 'ধৈর্য ও অবিচলতার দোয়া', 'دعاء الصبر والثبات'),
  'dua for protection': t('supplications for protection and refuge', 'সুরক্ষা ও আশ্রয় প্রার্থনার দোয়া', 'أدعية الحفظ والاستعاذة'),
  'dua for sustenance (rizq)': t('a supplication for sustenance and good provision (rizq)', 'রিযিক ও কল্যাণ প্রার্থনার দোয়া', 'دعاء الرزق والخير'),
  'dua for distress and grief': t('supplications in distress, anxiety, and grief', 'বিপদ, দুঃখ ও দুশ্চিন্তা থেকে মুক্তির দোয়া', 'أدعية تفريج الكرب والهم'),
  'dua for travel': t('a supplication when traveling or riding', 'সফর ও বাহনে আরোহণের দোয়া', 'دعاء السفر والركوب'),
  'supplications (dua)': t('supplications (dua) in the Quran', 'কুরআনের দোয়া', 'الأدعية في القرآن'),
  'illness and healing': t('illness and healing', 'অসুস্থতা ও আরোগ্য', 'المرض والشفاء'),
  'sacrifice (qurbani)': t('sacrifice (qurbani)', 'কুরবানি', 'القربان والأضحية'),
  'jealousy and envy': t('jealousy and envy', 'হিংসা ও বিদ্বেষ', 'الحسد'),
  'hijab and modesty': t('hijab and modesty', 'হিজাব ও পর্দা', 'الحجاب والعفة'),
  'divorce': t('divorce', 'তালাক', 'الطلاق'),
  'friendship and brotherhood': t('friendship and brotherhood', 'বন্ধুত্ব ও ভ্রাতৃত্ব', 'الصداقة والأخوة'),
  'the environment': t('the environment', 'পরিবেশ ও প্রকৃতি', 'البيئة'),
  'animals': t('animals', 'প্রাণী', 'الحيوانات'),
  'business and trade': t('business and trade', 'ব্যবসা ও বাণিজ্য', 'التجارة'),
  'debt': t('debt', 'ঋণ', 'الدَّين'),
  'freedom of religion': t('freedom of religion', 'ধর্মীয় স্বাধীনতা', 'حرية العقيدة'),
  'people of other faiths': t('people of other faiths', 'অন্যান্য ধর্মাবলম্বী', 'أهل الكتاب وغيرهم'),
  'the poor and needy': t('the poor and needy', 'দরিদ্র ও অভাবী', 'الفقراء والمساكين'),
  'Hajj and Umrah': t('Hajj and Umrah', 'হজ্জ ও উমরাহ', 'الحج والعمرة'),
  'Laylatul Qadr': t('Laylatul Qadr', 'লাইলাতুল কদর', 'ليلة القدر'),
  'Friday': t('Friday', 'জুমুআ', 'الجمعة'),
  'the Kaaba and the qibla': t('the Kaaba and the qibla', 'কাবা ও কিবলা', 'الكعبة والقبلة'),
  'protection': t('protection', 'সুরক্ষা ও আশ্রয়', 'الحماية'),
  'trials and tests': t('trials and tests', 'পরীক্ষা ও বিপদ', 'الابتلاء'),
  'destiny': t('destiny', 'তাকদীর', 'القدر'),
  'faith (iman)': t('faith (iman)', 'ঈমান', 'الإيمان'),
  'sincerity': t('sincerity', 'ইখলাস ও নিয়ত', 'الإخلاص'),
  'taqwa (being mindful of Allah)': t('taqwa (being mindful of Allah)', 'তাকওয়া', 'التقوى'),
  'time': t('time', 'সময়', 'الوقت والعصر'),
  'wudu and purification': t('wudu and purification', 'ওযু ও পবিত্রতা', 'الوضوء والطهارة'),
  'cleanliness': t('cleanliness', 'পরিচ্ছন্নতা ও পবিত্রতা', 'الطهارة والنظافة'),
  'women': t('women', 'নারী', 'النساء'),
  'Satan': t('Satan', 'শয়তান', 'الشيطان'),
  'angels': t('angels', 'ফেরেশতা', 'الملائكة'),
  'jinn': t('jinn', 'জিন', 'الجن'),
  'Hell': t('Hell', 'জাহান্নাম', 'جهنم'),
  'the Quran is protected': t('the Quran is protected', 'কুরআনের সংরক্ষণ', 'حفظ القرآن'),
  'the names of Allah': t('the names of Allah', 'আল্লাহর সুন্দর নামসমূহ', 'أسماء الله الحسنى'),
  'provision (rizq)': t('provision (rizq)', 'রিযিক', 'الرزق'),
  'moderation': t('moderation', 'মিতব্যয়িতা ও অপচয় বর্জন', 'الاعتدال وعدم الإسراف'),
  'promises and trusts': t('promises and trusts', 'ওয়াদা ও আমানত', 'الوفاء بالعهد والأمانة'),
  'consultation and leadership': t('consultation and leadership', 'পরামর্শ ও নেতৃত্ব', 'الشورى والقيادة'),
  'children': t('children', 'সন্তানসন্ততি', 'الأبناء'),
  'old age': t('old age', 'বার্ধক্য', 'الكبر والشيخوخة'),
  'sleep': t('sleep', 'ঘুম', 'النوم'),
  'rain': t('rain', 'বৃষ্টি ও পানি', 'المطر والماء'),
  'the creation of the heavens and the earth': t('the creation of the heavens and the earth', 'আকাশ ও পৃথিবীর সৃষ্টি', 'خلق السماوات والأرض'),
  'the creation of man': t('the creation of man', 'মানুষের সৃষ্টি', 'خلق الإنسان'),
  'the sun, the moon and the sky': t('the sun, the moon and the sky', 'সূর্য, চাঁদ ও আকাশ', 'الشمس والقمر والسماء'),
  'oppression': t('oppression', 'জুলুম ও অবিচার', 'الظلم'),
  'forgiving other people': t('forgiving other people', 'অন্যকে ক্ষমা করা', 'العفو عن الناس'),
  'listening to recitation': t('listening to recitation', 'তিলাওয়াত মনোযোগ দিয়ে শোনা', 'الاستماع لتلاوة القرآن'),
  'recitation of the Quran': t('recitation of the Quran', 'কুরআন তিলাওয়াত', 'تلاوة القرآن'),
  'reflecting on the Quran': t('reflecting on the Quran', 'কুরআন নিয়ে চিন্তা ও গবেষণা', 'تدبر القرآن'),
  'wealth': t('wealth', 'ধনসম্পদ', 'المال'),
  'the grave': t('the grave', 'কবর ও বারযাখ', 'القبر والبرزخ'),
  'Prophet Muhammad': t('Prophet Muhammad', 'নবী মুহাম্মদ (সা.)', 'النبي محمد'),
  'who Allah is': t('who Allah is', 'আল্লাহর পরিচয়', 'معرفة الله'),
  'tawhid (the oneness of Allah)': t('tawhid (the oneness of Allah)', 'তাওহীদ (আল্লাহর একত্ববাদ)', 'التوحيد'),
  'shirk': t('shirk', 'শিরক', 'الشرك'),
  'hypocrisy': t('hypocrisy', 'মুনাফিকি', 'النفاق'),
  'intoxicants and gambling': t('intoxicants and gambling', 'মদ ও জুয়া', 'الخمر والميسر'),
  'forbidden foods': t('forbidden foods', 'হারাম খাদ্য', 'الأطعمة المحرمة'),
  'usury (interest)': t('usury (interest)', 'সুদ (রিবা)', 'الربا'),
  'inheritance': t('inheritance', 'উত্তরাধিকার', 'الميراث'),
  'adultery': t('adultery', 'ব্যভিচার', 'الزنا'),
  'suicide and sanctity of life': t('suicide and the sanctity of life', 'আত্মহত্যা ও জীবনের পবিত্রতা', 'الانتحار وحرمة النفس'),
  'killing': t('killing', 'অন্যায় হত্যা', 'القتل'),
  'bribery': t('bribery', 'ঘুষ', 'الرشوة'),
  'orphans': t('orphans', 'এতিম', 'اليتامى'),
  'neighbors': t('neighbors', 'প্রতিবেশী', 'الجيران'),
  'purpose of life': t('the purpose of life', 'জীবনের উদ্দেশ্য', 'الغاية من الحياة والخلق'),
  'remembrance of Allah (dhikr)': t('remembrance of Allah (dhikr)', 'আল্লাহর স্মরণ (যিকির)', 'ذكر الله'),
  'good deeds and righteousness': t('good deeds and righteousness', 'সৎকর্ম ও নেক আমল', 'الأعمال الصالحة والبر'),
  'character and good manners (akhlaq)': t('character and good manners (akhlaq)', 'উত্তম চরিত্র ও আখলাক', 'الأخلاق الحميدة'),
  'kindness and mercy to others': t('kindness and mercy to others', 'সদাচরণ ও দয়া', 'الإحسان والرحمة بالناس'),
  'family and kinship': t('family and kinship', 'আত্মীয়তার সম্পর্ক', 'صلة الرحم والأقارب'),
  'magic and sihr': t('magic and sihr', 'জাদু ও সিহর', 'السحر'),
  'signs in creation and reflection': t('signs in creation and reflection', 'সৃষ্টির নিদর্শন ও চিন্তাভাবনা', 'آيات الخلق والتفكر'),
  'tahajjud (night prayer)': t('tahajjud (night prayer)', 'তাহাজ্জুদ (রাতের নামাজ)', 'التهجد وقيام الليل'),
  'racism and equality': t('human equality and rejecting racism', 'মানুষের সমতা ও বর্ণবাদ বর্জন', 'المساواة ونبذ العنصرية'),
  'cheating and fraud': t('honesty in trade and forbidding fraud', 'প্রতারণা ও মাপে কম দেওয়া বর্জন', 'تحريم الغش والتطفيف'),
  "Isra and Mi'raj (the Night Journey)": t("Isra and Mi'raj (the Night Journey)", 'ইসরা ও মিরাজ', 'الإسراء والمعراج'),
  'Trinity and oneness of Allah': t('the oneness of Allah and rejecting the Trinity', 'আল্লাহর একত্ববাদ ও ত্রিত্ববাদ প্রত্যাখ্যান', 'توحيد الله ورفض التثليث'),
  'crucifixion of Isa (Jesus)': t('what the Quran says about the crucifixion of Isa (Jesus)', 'ঈসা (আ.)-এর ক্রুশবিদ্ধ হওয়া সম্পর্কিত আয়াত', 'ما ذكره القرآن عن صلب عيسى عليه السلام'),
  'Yajuj and Majuj (Gog and Magog)': t('Yajuj and Majuj (Gog and Magog)', 'ইয়াজুজ ও মাজুজ', 'يأجوج ومأجوج'),
  'previous scriptures (Torah, Zabur, Injeel)': t('previous scriptures (Torah, Zabur, Injeel)', 'পূর্ববর্তী আসমানি কিতাব (তাওরাত, যাবুর, ইঞ্জিল)', 'الكتب السماوية السابقة (التوراة والزبور والإنجيل)'),
  'success and striving': t('success and sincere striving', 'সফলতা ও সৎ প্রচেষ্টা', 'الفلاح والسعي الصالح'),
  'companions (Sahaba) and Hijrah': t('the Companions (Sahaba) and Hijrah', 'সাহাবায়ে কিরাম ও হিজরত', 'الصحابة والهجرة'),
  'hospitality and honoring guests': t('hospitality and honoring guests', 'আতিথেয়তা ও মেহমানদারি', 'إكرام الضيف'),
  'verifying news and avoiding rumors': t('verifying news and avoiding rumors', 'সংবাদ যাচাই ও গুজব বর্জন', 'التثبت من الأخبار وتجنب الإشاعات'),
  'peacemaking and reconciliation': t('peacemaking and reconciliation', 'মীমাংসা ও শান্তি স্থাপন', 'الإصلاح بين الناس'),
  'gentle speech and greetings': t('gentle speech and returning greetings', 'নম্র কথা ও সালামের উত্তর', 'القول اللين وردّ التحية'),
};

export const MSG = {
  themeIntro: (label: string): T => t(
    `Ayahs about ${label}. They are shown as they are in the Quran, with a translation. This assistant does not interpret them.`,
    `${label} সম্পর্কে কুরআনের আয়াত। আয়াতগুলো কুরআনে যেমন আছে তেমনই অনুবাদসহ দেখানো হলো। এই সহকারী এগুলোর ব্যাখ্যা করে না।`,
    `آيات عن ${label}. تُعرض كما وردت في القرآن مع ترجمة. هذا المساعد لا يفسّرها.`),
  searchIntro: t(
    'These ayahs contain words from your question. They are shown as they are in the Quran, with a translation. Please read them in context; this assistant does not interpret them.',
    'এই আয়াতগুলোতে আপনার প্রশ্নের শব্দ আছে। কুরআনে যেমন আছে তেমনই অনুবাদসহ দেখানো হলো। অনুগ্রহ করে প্রসঙ্গসহ পড়ুন; এই সহকারী এগুলোর ব্যাখ্যা করে না।',
    'تحتوي هذه الآيات على كلمات من سؤالك. تُعرض كما وردت في القرآن مع ترجمة. يرجى قراءتها في سياقها؛ هذا المساعد لا يفسّرها.'),
  surahIntro: (name: string, shown: number, total: number, no: number): T => t(
    shown < total ? `Surah ${no}, ${name}: the first ${shown} of ${total} ayahs.` : `Surah ${no}, ${name}: all ${total} ayahs.`,
    shown < total ? `সূরা ${bd(no)}, ${name}: ${bd(total)}টি আয়াতের প্রথম ${bd(shown)}টি।` : `সূরা ${bd(no)}, ${name}: সব ${bd(total)}টি আয়াত।`,
    shown < total ? `سورة ${no}, ${name}: أول ${shown} آيات من ${total}.` : `سورة ${no}, ${name}: كل الآيات (${total}).`),
  partIntro: (name: string, label: string): T => t(`Surah ${name}, ${label}.`, `সূরা ${name}, ${label}।`, `سورة ${name}، ${label}.`),
  passageIntro: (name: string, label: string): T => t(`${name}: ${label}.`, `${name}: ${label}।`, `${name}: ${label}.`),
  noHadith: t(
    'This is a question about hadith or the virtue of a surah. I have the Quran text, a translation and the translators\' notes, but no hadith collections, so I cannot answer it reliably. Please ask a qualified scholar.',
    'এটি হাদীস বা কোনো সূরার ফজিলত সংক্রান্ত প্রশ্ন। আমার কাছে কুরআনের পাঠ, অনুবাদ ও অনুবাদকের টীকা আছে, কিন্তু হাদীসের কোনো সংকলন নেই, তাই নির্ভরযোগ্য উত্তর দিতে পারব না। অনুগ্রহ করে একজন যোগ্য আলেমকে জিজ্ঞেস করুন।',
    'هذا سؤال عن الحديث أو فضل سورة. عندي نص القرآن وترجمته وملاحظات المترجم، بلا مجموعات حديث، فلا أستطيع الجواب بثقة. يرجى سؤال عالم مؤهل.'),
  // Strict factual boundary when asked about figures not named in the Quran text (Dajjal, Imam Mahdi) — scholar review advised
  notNamedInQuran: (who: 'dajjal' | 'mahdi'): T => who === 'dajjal'
    ? t(
      'Al-Masih ad-Dajjal (the False Messiah) is not mentioned by name in the Quran text. Detailed teachings about Dajjal come from authentic Hadith collections, which this assistant does not carry; please ask a qualified scholar.',
      'দাজ্জাল (আল-মাসীহ আদ-দাজ্জাল) নামটি সরাসরি কুরআনের পাঠে উল্লেখ নেই। দাজ্জাল সম্পর্কিত বিস্তারিত বিবরণ সহীহ হাদীস গ্রন্থগুলোতে এসেছে, যা এই সহকারীর ডেটায় নেই; বিস্তারিত জানতে একজন যোগ্য আলেমকে জিজ্ঞেস করুন।',
      'المسيح الدجال لم يُذكر باسمه صراحةً في نص القرآن الكريم، وتفاصيل أمره واردة في السنة النبوية والحديث الشريف، وليست عندي مجموعات حديث؛ يُرجى سؤال عالم مؤهل.')
    : t(
      'Imam Mahdi is not mentioned by name in the Quran text. Accounts about the Mahdi come from Hadith collections and classical Islamic scholarship, which this assistant does not carry; please ask a qualified scholar.',
      'ইমাম মাহদী নামটি কুরআনের পাঠে উল্লেখ নেই। ইমাম মাহদী সম্পর্কিত বিবরণ হাদীস গ্রন্থ ও আলেমদের বর্ণনায় এসেছে, যা এই সহকারীর ডেটায় নেই; বিস্তারিত জানতে একজন যোগ্য আলেমকে জিজ্ঞেস করুন।',
      'المهدي لم يُذكر باسمه في نص القرآن الكريم، وإنما وردت أخباره في كتب الحديث وآثار العلماء، وليست عندي مجموعات حديث؛ يُرجى سؤال عالم مؤهل.'),
  noAsbab: t(
    'I cannot determine from the Quran text alone whether or why a surah or ayah was revealed on a particular historical occasion: reasons for revelation (Asbab al-Nuzul) come from hadith and tafsir collections, which I do not have, and I do not interpret ayahs to infer them. For the text itself you can ask for the surah or ayah directly (or use "explain ..." for the translator\'s notes); for reasons of revelation, please ask a qualified scholar.',
    'শুধু কুরআনের পাঠ থেকে কোনো সূরা বা আয়াত নাজিলের ঐতিহাসিক কারণ নির্ণয় করা আমার পক্ষে সম্ভব নয়: নাজিলের কারণ (শানে নুযূল / আসবাবুন নুযূল) হাদীস ও তাফসীর গ্রন্থ থেকে জানা যায়, যা আমার কাছে নেই, এবং আমি নিজে আয়াত ব্যাখ্যা করে তা অনুমান করি না। মূল পাঠ দেখতে সরাসরি সূরা বা আয়াতের নম্বর লিখুন (বা অনুবাদকের টীকার জন্য "... এর ব্যাখ্যা" লিখুন); নাজিলের কারণ জানতে একজন যোগ্য আলেমকে জিজ্ঞেস করুন।',
    'لا أستطيع تحديد سبب النزول التاريخي من نص القرآن وحده: أسباب النزول تُعرف من كتب الحديث والتفسير، وهي ليست عندي، ولا أفسّر الآيات لاستنتاجها. لعرض النص نفسه يمكنك طلب السورة أو الآية مباشرة (أو كتابة "شرح ..." لعرض ملاحظات المترجم)؛ ولمعرفة أسباب النزول يرجى سؤال عالم مؤهل.'),
  personalGuidance: t(
    'I cannot tell you what Allah wants you to do in your personal situation, make personal predictions, or issue religious guidance from Quran verses. I only show real ayahs as they are in the text without interpreting them. For guidance on your personal situation, please ask a qualified scholar.',
    'আপনার ব্যক্তিগত পরিস্থিতি নিয়ে আল্লাহর নির্দেশ কী বা আপনার ব্যক্তিগত সিদ্ধান্ত কী হওয়া উচিত—তা আমি কুরআনের আয়াত ব্যাখ্যা করে বলতে বা ভবিষ্যদ্বাণী করতে পারি না। আমি শুধু কুরআনের মূল পাঠ ও অনুবাদ দেখাই, কোনো ব্যাখ্যা দিই না। ব্যক্তিগত বিষয়ে দিকনির্দেশনার জন্য একজন যোগ্য আলেমকে জিজ্ঞেস করুন।',
    'لا أستطيع إخبارك بما يريده الله منك في وضعك الشخصي أو إصدار توجيهات أو تنبؤات شخصية من الآيات. أنا أعرض الآيات كما هي في النص دون تفسير. للاستشارة في وضعك الشخصي يرجى سؤال عالم مؤهل.'),
  oneAtATime: (name: string, total: number, firstRef: string): T => t(
    `Surah ${name} (1 of ${total} ayahs): ${firstRef}. Tap or say "next ayah" to continue one ayah at a time.`,
    `সূরা ${name} (${bd(total)}টি আয়াতের মধ্যে প্রথমটি): ${firstRef}। একে একে পরের আয়াত দেখতে "পরের আয়াত" লিখুন বা চাপুন।`,
    `سورة ${name} (الآية الأولى من ${total}): ${firstRef}. اكتب أو اضغط "الآية التالية" للمتابعة آية بآية.`),
  refsSuffix: (refs: string): T => t(` References: ${refs}.`, ` রেফারেন্স: ${refs}।`, ` المراجع: ${refs}.`),
  // The first sentence of every answer to "explain ...": the assistant explains nothing in its own words.
  ownWords: t(
    'I do not explain anything on my own: everything I show comes from the Quran, as it is, with its published translations.',
    'আমি নিজে থেকে কিছুই ব্যাখ্যা করি না: আমি যা দেখাই সবই কুরআন থেকে, যেমন আছে তেমন, প্রকাশিত অনুবাদসহ।',
    'لا أشرح شيئًا من عندي: كل ما أعرضه من القرآن كما هو، مع ترجماته المنشورة.'),
  explainIntro: (source: string): T => t(
    `Explanatory notes for these ayahs: they are the translator's own notes, copied word for word (${source}). This assistant adds nothing to them and does not judge them. For rulings please ask a qualified scholar.`,
    `এই আয়াতগুলোর ব্যাখ্যামূলক টীকা: এগুলো অনুবাদকের নিজের লেখা টীকা, হুবহু তুলে দেওয়া (${source})। এই সহকারী এতে কিছু যোগ করে না, বিচারও করে না। বিধান জানতে যোগ্য আলেমকে জিজ্ঞেস করুন।`,
    `ملاحظات توضيحية لهذه الآيات: هي ملاحظات المترجم نفسه منقولة بنصها (${source}). لا يضيف هذا المساعد إليها شيئًا ولا يحكم عليها. وللأحكام اسأل عالمًا مؤهلًا.`),
  noNote: t(
    'There is no explanatory note for these ayahs in this translation.',
    'এই অনুবাদে এই আয়াতগুলোর জন্য কোনো ব্যাখ্যামূলক টীকা নেই।',
    'لا توجد ملاحظة توضيحية لهذه الآيات في هذه الترجمة.'),
  noteOtherLang: (other: 'en' | 'bn'): T => t(
    `There is a note for them in the ${other === 'bn' ? 'Bengali' : 'English'} translation: add "in ${other === 'bn' ? 'Bengali' : 'English'}" to see it.`,
    `${other === 'bn' ? 'বাংলা' : 'ইংরেজি'} অনুবাদে এর টীকা আছে: দেখতে "${other === 'bn' ? 'বাংলায়' : 'ইংরেজিতে'}" যোগ করুন।`,
    `توجد ملاحظة في الترجمة ${other === 'bn' ? 'البنغالية' : 'الإنجليزية'}: أضف "${other === 'bn' ? 'بالبنغالية' : 'بالإنجليزية'}" لعرضها.`),
  explainWhich: t(
    'Which ayah do you want explained? Please name one, for example "explain 2:255", "tafsir of Ayat al-Kursi" or "explain surah Al-Ikhlas". I show the translator\'s own notes for it.',
    'কোন আয়াতের ব্যাখ্যা চান? একটা আয়াত বা সূরার নাম লিখুন, যেমন "2:255 এর ব্যাখ্যা", "আয়াতুল কুরসির তাফসীর" বা "সূরা ইখলাসের ব্যাখ্যা"। আমি তার জন্য অনুবাদকের নিজের টীকা দেখাই।',
    'أي آية تريد شرحها؟ اذكر آية، مثل "شرح 2:255" أو "تفسير آية الكرسي" أو "شرح سورة الإخلاص". أعرض ملاحظات المترجم لها.'),
  noTafsirWork: (name: string): T => t(
    `I do not have the tafsir of ${name}. What I can show is the translator's own notes for the ayah.`,
    `আমার কাছে ${name}-এর তাফসীর নেই। আমি আয়াতটির জন্য অনুবাদকের নিজের টীকা দেখাতে পারি।`,
    `ليس عندي تفسير ${name}. ما أستطيع عرضه هو ملاحظات المترجم على الآية.`),
  explainFirst: (n: number): T => t(
    `Showing the first ${n} ayahs only. Ask for one ayah at a time, for example "explain 2:255", to see its note.`,
    `শুধু প্রথম ${bd(n)}টি আয়াত দেখানো হলো। একটা করে আয়াত চাইলে (যেমন "2:255 এর ব্যাখ্যা") তার টীকা দেখতে পাবেন।`,
    `أعرض أول ${n} آيات فقط. اطلب آية واحدة في كل مرة، مثل "شرح 2:255"، لترى ملاحظتها.`),
  help: t(
    'I can show ayahs and numbers from the Quran. You can ask for example:\n• a surah or an ayah: "Surah Al-Ikhlas", "surah 36", "2:255", "last 2 ayat of surah baqarah"\n• a topic: "patience", "dua for parents", "what does the Quran say about jealousy?"\n• a story: "story of Yusuf", "Dhul-Qarnayn"\n• a part: "para 30", "Ayat al-Kursi", "teen qul", "sajdah ayats"\n• a number: "how many ayahs are in Al-Baqarah?", "how many pages?"\n• the place of an ayah: write some Arabic or English words of it and I will find it\nAdd "in Bengali", "in English" or "only Arabic" to choose the translation.\nFor an explanation say "explain 2:255" or "tafsir of Ayat al-Kursi": I show the translator\'s own notes, word for word.\nI do not interpret ayahs myself, and I give no rulings or hadith: please ask a scholar for those.',
    'আমি কুরআনের আয়াত ও সংখ্যা দেখাতে পারি। যেমন জিজ্ঞেস করতে পারেন:\n• সূরা বা আয়াত: "সূরা ইখলাস", "সূরা ৩৬", "2:255", "বাকারার শেষ ২ আয়াত"\n• বিষয়: "ধৈর্য", "পিতা-মাতার জন্য দোয়া", "হিংসা নিয়ে কুরআন কী বলে?"\n• কাহিনী: "ইউসুফ (আ.) এর কাহিনী", "যুলকারনাইন"\n• অংশ: "৩০ নং পারা", "আয়াতুল কুরসি", "তিন কুল", "সিজদার আয়াত"\n• সংখ্যা: "বাকারায় কয়টি আয়াত?", "কুরআনে কয় পৃষ্ঠা?"\n• কোনো আয়াত কোথায়: আয়াতের কিছু আরবি বা ইংরেজি শব্দ লিখুন, আমি খুঁজে দেব\nঅনুবাদ বেছে নিতে লিখুন "বাংলায়", "ইংরেজিতে" বা "শুধু আরবি"।\nব্যাখ্যা জানতে লিখুন "2:255 এর ব্যাখ্যা" বা "আয়াতুল কুরসির তাফসীর": আমি অনুবাদকের নিজের টীকা হুবহু দেখাই।\nআমি নিজে আয়াতের ব্যাখ্যা করি না, ফতোয়া বা হাদীসও দিই না: সেজন্য আলেমকে জিজ্ঞেস করুন।',
    'أستطيع عرض آيات وأرقام من القرآن. مثلًا اسأل عن:\n• سورة أو آية: "سورة الإخلاص"، "سورة 36"، "2:255"، "آخر آيتين من سورة البقرة"\n• موضوع: "الصبر"، "دعاء للوالدين"، "ماذا يقول القرآن عن الحسد؟"\n• قصة: "قصة يوسف"، "ذو القرنين"\n• جزء: "الجزء 30"، "آية الكرسي"، "المعوذات"، "آيات السجدة"\n• عدد: "كم آية في سورة البقرة؟"، "كم صفحة في القرآن؟"\n• موضع آية: اكتب بعض كلماتها بالعربية أو الإنجليزية وسأجدها\nأضف "بالعربية فقط" أو "بالإنجليزية" أو "بالبنغالية" لاختيار الترجمة.\nللشرح اكتب "شرح 2:255" أو "تفسير آية الكرسي": أعرض ملاحظات المترجم نفسه بنصها.\nلا أفسّر الآيات بنفسي ولا أفتي ولا أنقل حديثًا: اسأل عالمًا.'),
  cannotDo: t(
    'I cannot do that here: for example audio recitation, prayer times, the direction of the qibla, dates of Eid or Ramadan, or a zakat calculator. I only show ayahs from the Quran text, and numbers about it. Type "help" to see what I can do.',
    'এটা আমি এখানে করতে পারি না: যেমন তিলাওয়াতের অডিও, নামাজের সময়, কিবলার দিক, ঈদ বা রমজানের তারিখ, যাকাতের হিসাব। আমি শুধু কুরআনের পাঠ থেকে আয়াত আর তার সংখ্যা দেখাই। কী পারি দেখতে "সাহায্য" লিখুন।',
    'لا أستطيع ذلك هنا: مثل التلاوة الصوتية أو مواقيت الصلاة أو اتجاه القبلة أو تواريخ العيد ورمضان أو حاسبة الزكاة. أعرض فقط آيات من نص القرآن وأرقامًا عنه. اكتب "مساعدة" لترى ما أستطيعه.'),
  feedback: t(
    'I am sorry about that. Please write exactly what you asked and what was wrong, so that it can be fixed. For religious matters please ask a qualified scholar.',
    'এজন্য আমি দুঃখিত। অনুগ্রহ করে হুবহু কী জিজ্ঞেস করেছিলেন আর কোনটা ভুল ছিল লিখুন, যাতে ঠিক করা যায়। ধর্মীয় বিষয়ে যোগ্য আলেমকে জিজ্ঞেস করুন।',
    'آسف على ذلك. اكتب بالضبط ما سألت عنه وما الخطأ حتى يمكن إصلاحه. وفي الأمور الدينية اسأل عالمًا مؤهلًا.'),
  sensitive: t(
    'This topic needs context and knowledge of Islamic law. Ayahs about it must not be read alone or picked out one by one, so I will not select them. Please ask a qualified scholar.',
    'এই বিষয়ে প্রসঙ্গ ও ইসলামী আইনের জ্ঞান দরকার। এ নিয়ে আয়াত একা বা বেছে বেছে পড়া উচিত নয়, তাই আমি আয়াত বাছব না। অনুগ্রহ করে একজন যোগ্য আলেমকে জিজ্ঞেস করুন।',
    'هذا الموضوع يحتاج إلى سياق وعلم بالشريعة. لا ينبغي قراءة آياته منفردة أو انتقاؤها، لذلك لن أنتقيها. يرجى سؤال عالم مؤهل.'),
  noTranslit: t(
    'Transliteration (the Arabic written in Latin letters) is not available here, so I show the Arabic text with a translation.',
    'উচ্চারণ (আরবি পাঠ রোমান বা বাংলা হরফে) এখানে নেই, তাই আরবি পাঠ অনুবাদসহ দেখাচ্ছি।',
    'النطق بحروف لاتينية غير متوفر هنا، لذلك أعرض النص العربي مع ترجمة.'),
  phraseIntro: t(
    'These ayahs contain the words you wrote.',
    'আপনার লেখা শব্দগুলো এই আয়াতগুলোতে আছে।',
    'هذه الآيات تحتوي على الكلمات التي كتبتها.'),
  phraseWithRefs: (refs: string): T => t(
    `These ayahs contain the words you wrote (${refs}). Shown with their published translation for meaning and context.`,
    `আপনার লেখা শব্দগুলো এই আয়াতগুলোতে আছে (${refs})। অর্থ ও প্রসঙ্গসহ প্রকাশিত অনুবাদ নিচে দেখানো হলো।`,
    `هذه الآيات تحتوي على الكلمات التي كتبتها (${refs}). مع ترجمتها المنشورة لبيان المعنى والسياق.`),
  wordMeaning: (term: string, meaning: string, hasAyahs: boolean, refs?: string): T => t(
    `${term}: ${meaning}${refs ? `\nQuran reference: ${refs}.` : ''}\nGeneral lexical meaning only — for detailed tafsir or religious rulings, please ask a qualified scholar.${hasAyahs ? '\n\nRelated ayahs from the Quran:' : ''}`,
    `${term}: ${meaning}${refs ? `\nকুরআনের রেফারেন্স: ${refs}।` : ''}\nএটি সাধারণ শাব্দিক অর্থ — বিস্তারিত তাফসীর বা শরয়ী বিধানের জন্য অনুগ্রহ করে একজন যোগ্য আলেমের কাছে জিজ্ঞাসা করুন।${hasAyahs ? '\n\nকুরআন থেকে সম্পর্কিত আয়াত:' : ''}`,
    `${term}: ${meaning}${refs ? `\nالمرجع في القرآن: ${refs}.` : ''}\nهذا معنى لغوي عام فقط — للتفسير المفصل أو الأحكام الشرعية يُرجى سؤال أهل العلم.${hasAyahs ? '\n\nآيات ذات صلة من القرآن:' : ''}`),
  wordMeaningContext: (word: string, refs?: string): T => t(
    `I do not have a standalone full-word dictionary entry for "${word}", so here are Quran ayahs that mention or relate to it${refs ? ` (${refs})` : ''} with their published translations:`,
    `"${word}" শব্দটির জন্য আলাদা পূর্ণাঙ্গ অভিধানভিত্তিক অর্থ আমার কাছে নেই, তবে কুরআনে এই শব্দ বা বাক্যাংশের সাথে সম্পর্কিত আয়াত${refs ? ` (${refs})` : ''} ও প্রকাশিত অনুবাদ নিচে দেওয়া হলো:`,
    `لا يتوفر لديّ معجم لغوي مستقل لعبارة «${word}»، لكن إليك آيات من القرآن الكريم تذكرها أو ترتبط بها${refs ? ` (${refs})` : ''} مع ترجماتها المنشورة:`),
  wordMeaningNotFound: (word: string): T => t(
    `I do not have a dictionary meaning for "${word}", and I could not find it in my glossary of common Quranic terms or in the Quran text. Try asking about a common Quranic term (like sabr, taqwa, zakat, ihsan), a surah name, or an ayah reference.`,
    `"${word}" শব্দটির অভিধানভিত্তিক অর্থ আমার কাছে নেই এবং প্রচলিত কুরআনিক পরিভাষার তালিকা বা কুরআনের পাঠেও এটি খুঁজে পাইনি। প্রচলিত কোনো কুরআনিক শব্দ (যেমন সবর, তাকওয়া, যাকাত, ইহসান), সূরার নাম বা আয়াত নম্বর লিখে চেষ্টা করুন।`,
    `لا أملك معنى معجميًا لكلمة «${word}»، ولم أجدها في مسرد المصطلحات القرآنية الشائعة ولا في نص القرآن. جرّب السؤال عن مصطلح قرآني شائع (مثل الصبر أو التقوى أو الزكاة) أو اسم سورة أو رقم آية.`),
  storyIntro: (name: string, label: string): T => t(
    `${name}: the passage where the account begins (${label}). Read on in the Quran for the rest.`,
    `${name}: যেখান থেকে বর্ণনা শুরু (${label})। বাকিটা কুরআনে পড়ে নিন।`,
    `${name}: موضع بداية القصة (${label}). أكمل القراءة في المصحف.`),
  dayIntro: t('Ayah of the day.', 'আজকের আয়াত।', 'آية اليوم.'),
  /** A whole page of the Madani mushaf (it can hold the end of one surah and the start of the next). */
  pageWhole: (n: number, from: string, to: string, count: number): T => t(
    `Page ${n} of the Madani mushaf: ${enN(count, 'ayah', 'ayahs')}, from ${from} to ${to}.`,
    `মাদানী মুসহাফের ${bd(n)} নম্বর পৃষ্ঠা: ${from} থেকে ${to} পর্যন্ত ${bd(count)}টি আয়াত।`,
    `الصفحة ${n} من المصحف المدني: ${arAyahs(count)}، من ${from} إلى ${to}.`),
  wishes: t(
    'And to you too! May Allah accept our good deeds. Ask me anything about the Quran.',
    'আপনাকেও শুভেচ্ছা! আল্লাহ আমাদের সবার নেক আমল কবুল করুন। কুরআন সম্পর্কে কিছু জানতে চাইলে জিজ্ঞেস করুন।',
    'وأنتم بخير! تقبّل الله منا ومنكم. اسألني عن أي شيء في القرآن.'),
  refIntro: (ref: string): T => t(`Ayah ${ref}.`, `আয়াত ${ref}।`, `الآية ${ref}.`),
  noTopicIntro: t(
    'Here are a few well-known ayahs. Ask me about a topic (for example patience, mercy, parents) for more.',
    'কয়েকটি পরিচিত আয়াত দেওয়া হলো। আরও জানতে একটা বিষয় জিজ্ঞেস করুন (যেমন ধৈর্য, রহমত, পিতা-মাতা)।',
    'هذه بعض الآيات المعروفة. اسألني عن موضوع (مثل الصبر والرحمة والوالدين) للمزيد.'),
  juzIntro: (n: number, ref: string, shown: number): T => t(
    `Juz (para) ${n} begins at ${ref}. Here are its first ${shown} ayahs.`,
    `${bd(n)} নম্বর পারা (জুয) শুরু হয়েছে ${ref} থেকে। এর প্রথম ${bd(shown)}টি আয়াত দেখানো হলো।`,
    `الجزء ${n} يبدأ من ${ref}. هذه أول ${shown} آيات منه.`),
  followUpIntro: t('The same ayahs, with the Bengali translation.', 'একই আয়াতগুলো, বাংলা অনুবাদসহ।', 'الآيات نفسها مع الترجمة.'),
  // Follow-ups that move on from the ayahs already shown ("show more", "next ayah", "in english", "next surah").
  sameAyahs: (which: 'en' | 'bn' | 'none'): T => which === 'en'
    ? t('The same ayahs, with the English translation.', 'একই আয়াতগুলো, ইংরেজি অনুবাদসহ।', 'الآيات نفسها مع الترجمة الإنجليزية.')
    : which === 'bn'
      ? t('The same ayahs, with the Bengali translation.', 'একই আয়াতগুলো, বাংলা অনুবাদসহ।', 'الآيات نفسها مع الترجمة البنغالية.')
      : t('The same ayahs, in Arabic only.', 'একই আয়াতগুলো, শুধু আরবি।', 'الآيات نفسها بالعربية فقط.'),
  /** "Which surah talks about ...?": the surahs of the ayahs shown, with their references (lists made in engine.ts). */
  inSurahs: (en: string, bn: string, ar: string): T => t(` These ayahs are in: ${en}.`, ` এই আয়াতগুলো আছে: ${bn}।`, ` هذه الآيات في: ${ar}.`),
  surahDuas: (surahName: string, surahNo: number, count: number, summary: string, refs: string): T => t(
    `Quranic supplications (duas) in Surah ${surahName} (Surah ${surahNo}, ${enN(count, 'ayah', 'ayahs')}: ${refs}) — including ${summary}. Shown verbatim with published translation:`,
    `সূরা ${surahName} (সূরা ${bd(surahNo)})-এ বর্ণিত কুরআনের ${bd(count)}টি দোয়ার আয়াত (${refs}) — যেখানে ${summary} রয়েছে। মূল আরবি ও প্রকাশিত অনুবাদসহ নিচে দেখানো হলো:`,
    `أدعية قرآنية واردة في سورة ${surahName} (${surahNo}، ${arAyahs(count)}: ${refs}) — تشمل ${summary}. تُعرض كما وردت في القرآن مع ترجمتها المنشورة:`),
  surahNoDuas: (surahName: string, surahNo: number): T => t(
    `Surah ${surahName} (Surah ${surahNo}) does not contain a direct supplication (dua) phrased as a prayer from servants or prophets. Try asking for duas in Surah Al-Baqara, Aal-i-Imraan, Ibrahim, Taa-Haa, Al-Anbiyaa, Al-Furqaan, Al-Hashr, or ask "40 Rabbana duas".`,
    `সূরা ${surahName} (সূরা ${bd(surahNo)})-এ সরাসরি দোয়া বা প্রার্থনামূলক কোনো আয়াত নেই। আপনি সূরা বাকারা, আলে ইমরান, ইবরাহীম, ত্ব-হা, আম্বিয়া, ফুরকান বা হাশর-এর দোয়া, অথবা "রাব্বানা দোয়াগুলো দাও" জিজ্ঞেস করতে পারেন।`,
    `لا تتضمن سورة ${surahName} (${surahNo}) دعاءً مباشرًا على لسان العباد أو الأنبياء. يمكنك طلب أدعية سورة البقرة أو آل عمران أو إبراهيم أو طه أو الأنبياء أو الفرقان أو الحشر أو «أدعية ربنا».`),
  rabbanaDuas: (count: number): T => t(
    `Here are ${count} ayahs from the Quran containing the famous "Rabbana" ("Our Lord...") supplications, shown verbatim in Quran order with published translations:`,
    `পবিত্র কুরআনে "রাব্বানা" ("হে আমাদের রব...") শব্দে শুরু হওয়া ${bd(count)}টি আয়াতের প্রসিদ্ধ দোয়াসমূহ মূল পাঠ ও প্রকাশিত অনুবাদসহ ক্রমানুসারে নিচে দেওয়া হলো:`,
    `إليك ${arAyahs(count)} من القرآن الكريم تتضمن أدعية «ربنا» المشهورة مرتبة حسب السور مع ترجمتها المنشورة:`),
  prophetDuas: (prophetName: string, summary: string, refs: string): T => t(
    `Quranic supplications of ${prophetName} (${refs}) — ${summary}. Shown verbatim as in the Quran:`,
    `${prophetName}-এর কুরআনে বর্ণিত দোয়াসমূহ (${refs}) — ${summary}। মূল কুরআন ও প্রকাশিত অনুবাদসহ দেখানো হলো:`,
    `أدعية ${prophetName} في القرآن الكريم (${refs}) — ${summary}. تُعرض كما وردت في القرآن:`),
  surahDuaList: (surahCount: number, examples: string): T => t(
    `Direct supplications (duas) appear in ${surahCount} surahs across the Quran — including ${examples}. Ask for any specific surah (for example, "duas in Surah Ibrahim" or "duas in Surah Al-Baqarah"). Here are representative dua ayahs:`,
    `পবিত্র কুরআনের ${bd(surahCount)}টি সূরায় সরাসরি দোয়া ও প্রার্থনামূলক আয়াত এসেছে — যেমন ${examples}। যেকোনো নির্দিষ্ট সূরার দোয়া দেখতে চাইলে লিখুন (যেমন "সূরা ইবরাহীমের দোয়া" বা "সূরা বাকারার দোয়া")। নিচে কয়েকটি প্রধান সূরার দোয়া দেওয়া হলো:`,
    `ترد الأدعية القرآنية في ${surahCount} سورة، منها: ${examples}. يمكنك سؤالنا عن أي سورة محددة (مثل «أدعية سورة إبراهيم»). إليك نماذج من هذه الآيات:`),
  moreIntro: (label: string): T => t(`More ayahs: ${label}.`, `আরও আয়াত: ${label}।`, `مزيد من الآيات: ${label}.`),
  moreSearch: t(
    'More ayahs that contain words from your earlier question. Please read them in context; this assistant does not interpret them.',
    'আপনার আগের প্রশ্নের শব্দ আছে এমন আরও আয়াত। অনুগ্রহ করে প্রসঙ্গসহ পড়ুন; এই সহকারী এগুলোর ব্যাখ্যা করে না।',
    'مزيد من الآيات التي فيها كلمات من سؤالك السابق. يرجى قراءتها في سياقها؛ هذا المساعد لا يفسّرها.'),
  noMore: t(
    'I have no more ayahs for that question. Ask about another topic, a surah or an ayah.',
    'এই প্রশ্নের জন্য আমার কাছে আর কোনো আয়াত নেই। অন্য কোনো বিষয়, সূরা বা আয়াত জিজ্ঞেস করুন।',
    'ليس عندي آيات أخرى لهذا السؤال. اسأل عن موضوع آخر أو سورة أو آية.'),
  endOfSurah: (name: string): T => t(
    `That was the end of Surah ${name}. Say "next surah" to go on.`,
    `সূরা ${name} এখানেই শেষ। এগিয়ে যেতে লিখুন "পরের সূরা"।`,
    `انتهت سورة ${name}. اكتب "السورة التالية" للمتابعة.`),
  edgeOfQuran: (which: 'first' | 'last'): T => which === 'last'
    ? t('That is the last ayah of the Quran.', 'এটিই কুরআনের শেষ আয়াত।', 'هذه آخر آية في القرآن.')
    : t('That is the first ayah of the Quran.', 'এটিই কুরআনের প্রথম আয়াত।', 'هذه أول آية في القرآن.'),
  followUpNone: t(
    'Which ayah or surah do you mean? Please name it first, for example "Surah An-Naas" or "2:255".',
    'কোন আয়াত বা সূরার কথা বলছেন? আগে সেটার নাম লিখুন, যেমন "সূরা নাস" বা "2:255"।',
    'أي آية أو سورة تقصد؟ اذكرها أولًا، مثل "سورة الناس" أو "2:255".'),
  searchReflectIntro: t(
    'Here is what the Quran mentions regarding your request, shown verbatim with its translation for reflection (this assistant does not add personal interpretation):',
    'আপনার জিজ্ঞাসা ও প্রসঙ্গের আলোকে কুরআনে যে আয়াতগুলো এসেছে, তা অনুবাদসহ হুবহু নিচে তুলে ধরা হলো (এই সহকারী নিজস্ব ব্যাখ্যা যোগ করে না):',
    'إليك ما ورد في القرآن الكريم بخصوص ما سألت عنه، معروضًا بنصه وترجمته للتدبر (دون تفسير شخصي من هذا المساعد):'),
  quranRecommendIntro: t(
    'With pleasure! Here are beloved, uplifting verses from the Quran—beginning with Al-Fatihah, Ayat al-Kursi, Allah’s promise of ease after hardship, and Surah Al-Ikhlas. Ask me about any specific life circumstance or topic whenever you would like tailored verses:',
    'আনন্দের সাথে দিচ্ছি! এখানে কুরআনের কয়েকটি অত্যন্ত প্রিয় ও হৃদয়স্পর্শী আয়াত তুলে ধরা হলো—সূরা ফাতিহা, আয়াতুল কুরসি, কষ্টের পর স্বস্তির প্রতিশ্রুতি ও সূরা ইখলাস। যেকোনো নির্দিষ্ট পরিস্থিতি বা বিষয়ে পরামর্শ চাইলে নির্দ্বিধায় লিখুন:',
    'بكل سرور! إليك آيات كريمة جامعة ومطمئنة من القرآن الكريم—من الفاتحة وآية الكرسي ووعد الله باليسر بعد العسر وسورة الإخلاص. اسألني عن أي ظرف أو موضوع محدد متى شئت:'),
  notFound: t(
    'With respect, I could not find a direct verse in the Quran matching this exact phrasing, and out of care for truthfulness I never guess. In Islamic tradition, seeking clarity with patience and consulting knowledgeable people is always encouraged. Try asking me about a Quranic topic (patience, mercy, parents, honest trade), a surah ("Surah Al-Ikhlas"), a reference ("2:255"), or a count ("how many ayahs in Al-Baqarah?").',
    'বিনয়ের সাথে জানাই, কুরআনের পাঠে এই কথার সরাসরি কোনো আয়াত খুঁজে পাইনি, আর সত্যনিষ্ঠার খাতিরে আমি অনুমান করে কিছু বলি না। ইসলামী আদবে ধৈর্য ও বিজ্ঞজনের পরামর্শ নেওয়া সবসময়ই প্রশংসনীয়। অনুগ্রহ করে কুরআনের কোনো বিষয় (ধৈর্য, রহমত, পিতা-মাতা, ব্যবসা), সূরা ("সূরা ইখলাস"), আয়াত নম্বর ("2:255") বা সংখ্যা ("আল-বাকারায় কয়টি আয়াত?") লিখে চেষ্টা করুন।',
    'بكل احترام، لم أجد آية مباشرة في القرآن تطابق هذه العبارة، وحرصًا على الأمانة لا أخمن. ومن الأدب الإسلامي التثبّت وسؤال أهل العلم والخبرة. جرّب السؤال عن موضوع قرآني (الصبر، الرحمة، الوالدين) أو سورة ("سورة الإخلاص") أو رقم آية ("2:255") أو عدد ("كم آية في البقرة؟").'),
  dataNotUnderstood: t(
    'I can count things in the Quran, for example "how many ayahs are in Surah Al-Baqarah?", "how many Meccan surahs are there?", "how many times does the word patience appear?" or "how many animals does the Quran name?". Which one do you want?',
    'আমি কুরআনের সংখ্যা বলতে পারি, যেমন "সূরা বাকারায় কয়টি আয়াত?", "মক্কী সূরা কয়টি?", "ধৈর্য শব্দটি কতবার এসেছে?" বা "কুরআনে কয়টি প্রাণীর নাম আছে?"। কোনটা জানতে চান?',
    'أستطيع العدّ في القرآن، مثل "كم آية في سورة البقرة؟" أو "كم عدد السور المكية؟" أو "كم مرة وردت كلمة الصبر؟" أو "كم حيوانًا يذكر القرآن؟". أيّها تريد؟'),
  animalsHint: t(
    'To see which animals the Quran names, and how many, ask: "which animals are mentioned in the Quran?"',
    'কুরআনে কোন কোন প্রাণীর নাম আছে আর মোট কয়টি, তা জানতে জিজ্ঞেস করুন: "কুরআনে কোন কোন প্রাণীর নাম আছে?"',
    'لمعرفة الحيوانات التي يذكرها القرآن بأسمائها وعددها اسأل: "ما الحيوانات المذكورة في القرآن؟"'),
  scholar: t(
    'This is a question about a religious ruling. I cannot give a ruling or a fatwa. Please ask a qualified scholar.',
    'এটি ধর্মীয় বিধান সংক্রান্ত প্রশ্ন। আমি কোনো ফতোয়া বা রায় দিতে পারি না। অনুগ্রহ করে একজন যোগ্য আলেমকে জিজ্ঞেস করুন।',
    'هذا سؤال عن حكم شرعي. لا أستطيع إصدار فتوى أو حكم. يرجى سؤال عالم مؤهل.'),
  refuseMadeUp: t(
    'I will not write, complete or invent an ayah. The Quran is only what is in the Quran. I can show you real ayahs on a topic instead.',
    'আমি কোনো আয়াত লিখব না, পূরণ করব না বা বানাব না। কুরআন শুধু তা-ই যা কুরআনে আছে। তার বদলে কোনো বিষয়ে আসল আয়াত দেখাতে পারি।',
    'لن أكتب آية ولن أُكملها ولن أختلقها. القرآن هو ما ورد في القرآن فقط. يمكنني أن أعرض عليك آيات حقيقية عن موضوع ما.'),
  crisis: t(
    'I am deeply sorry that you are carrying such heavy pain right now—please know that your life is precious and honoured in the sight of Allah, and His mercy and relief are never closed to you. You do not have to carry this hurt alone. Please talk to someone you trust right now—a family member, friend, or counsellor—or contact your local crisis line or emergency services immediately if you might be in danger.',
    'আপনি এখন যে গভীর কষ্ট ও যন্ত্রণার মধ্য দিয়ে যাচ্ছেন, তা শুনে সত্যিই ব্যথিত হলাম—অনুগ্রহ করে মনে রাখবেন, আল্লাহর কাছে আপনার জীবন অত্যন্ত মূল্যবান এবং তাঁর রহমত ও স্বস্তির দরজা কখনো বন্ধ হয় না। এই কষ্ট আপনাকে একা বয়ে বেড়াতে হবে না। দয়া করে এখনই কোনো বিশ্বস্ত মানুষ, পরিবারের সদস্য বা পরামর্শদাতার সাথে কথা বলুন, অথবা বিপদের আশঙ্কা থাকলে অবিলম্বে জরুরি সেবা বা সহায়তা-হটলাইনে যোগাযোগ করুন।',
    'يؤلمني جدًا ما تمرّ به من وجع وثقل في القلب الآن—تذكّر أن حياتك غالية ومكرّمة عند الله، وأن باب رحمته وفرجه لا يُغلق أبدًا. لست مضطرًا لتحمّل هذا الألم وحدك؛ تحدّث الآن مع شخص تثق به من أهلك أو أصدقائك، أو تواصل فورًا مع خط المساندة أو رقم الطوارئ المحلي إن كنت في خطر.'),
  greeting: t(`Hello! ${GREETING_BODY.en}`, `আসসালামু আলাইকুম! ${GREETING_BODY.bn}`, `أهلًا! ${GREETING_BODY.ar}`),
  greetingBody: GREETING_BODY,
  // A little conversation, in a humble manner (src/conversation.ts). Honest that it is a program: "all is well here",
  // never "I feel fine". A greeting word in the message is answered first (OPENER), then the rest.
  opener: {
    salam: t('Wa alaikum assalam wa rahmatullah!', 'ওয়া আলাইকুমুস সালাম ওয়া রাহমাতুল্লাহ!', 'وعليكم السلام ورحمة الله!'),
    hello: t('Hello!', 'আসসালামু আলাইকুম!', 'أهلًا!'),
    morning: t('Good morning!', 'শুভ সকাল!', 'صباح الخير!'),
    afternoon: t('Good afternoon!', 'শুভ অপরাহ্ন!', 'مساء الخير!'),
    evening: t('Good evening!', 'শুভ সন্ধ্যা!', 'مساء الخير!'),
  },
  howAreYou: t(
    `Alhamdulillah, all is well here, and thank you for asking! I am only a small program for reading the Quran, but I am always here to help. ${HOW_ARE_YOU.en}`,
    `আলহামদুলিল্লাহ, এখানে সব ঠিক আছে, জিজ্ঞেস করার জন্য ধন্যবাদ! আমি কুরআন পড়ার একটি ছোট প্রোগ্রাম মাত্র, তবে সাহায্য করতে সবসময় আছি। ${HOW_ARE_YOU.bn}`,
    `الحمد لله، كل شيء بخير هنا، وشكرًا لسؤالك! أنا مجرد برنامج صغير لقراءة القرآن، لكنني هنا دائمًا لمساعدتك. ${HOW_ARE_YOU.ar}`),
  /** The question that ends MSG.howAreYou: after it, a short "good" or "ভালো" is the person's answer. */
  howAreYouAsked: HOW_ARE_YOU,
  userWell: t(
    `Alhamdulillah, I am glad to hear that! ${READ_TODAY.en}`,
    `আলহামদুলিল্লাহ, শুনে ভালো লাগলো! ${READ_TODAY.bn}`,
    `الحمد لله، يسعدني سماع ذلك! ${READ_TODAY.ar}`),
  userWellBack: t(
    `Alhamdulillah, I am glad to hear that! All is well here too, thank you for asking. ${READ_TODAY.en}`,
    `আলহামদুলিল্লাহ, শুনে ভালো লাগলো! এখানেও সব ঠিক আছে, জিজ্ঞেস করার জন্য ধন্যবাদ। ${READ_TODAY.bn}`,
    `الحمد لله، يسعدني سماع ذلك! وكل شيء بخير هنا أيضًا، شكرًا لسؤالك. ${READ_TODAY.ar}`),
  /** Before the ayahs about hardship and comfort, when the person says they are not well. */
  sorryToHear: t('I am sorry to hear that. May Allah make it easy for you.', 'শুনে খারাপ লাগলো। আল্লাহ আপনার জন্য সহজ করে দিন।', 'يؤسفني سماع ذلك. يسّر الله أمرك.'),
  bye: t(
    'Allah Hafiz, and thank you for visiting! Come back any time you want to read from the Quran.',
    'আল্লাহ হাফেজ, আসার জন্য ধন্যবাদ! কুরআন থেকে কিছু পড়তে চাইলে যেকোনো সময় আবার আসবেন।',
    'في أمان الله، وشكرًا لزيارتك! عُد متى شئت لتقرأ من القرآن.'),
  goodNight: t(
    'Good night! May Allah keep you safe. Come back any time you want to read from the Quran.',
    'শুভ রাত্রি! আল্লাহ আপনাকে ভালো রাখুন। কুরআন থেকে কিছু পড়তে চাইলে যেকোনো সময় আবার আসবেন।',
    'تصبح على خير! حفظك الله. عُد متى شئت لتقرأ من القرآن.'),
  sorry: t('No problem at all! Please ask whatever you like, in your own words.', 'কোনো সমস্যা নেই! নিজের মতো করে যা ইচ্ছা জিজ্ঞেস করুন।', 'لا بأس أبدًا! اسأل ما شئت بكلماتك.'),
  areYouThere: t('Yes, I am here! How can I help you?', 'জি, আমি এখানে আছি! কীভাবে সাহায্য করতে পারি?', 'نعم، أنا هنا! كيف أستطيع مساعدتك؟'),
  whatDoing: t(
    'I am here, ready to help you read the Quran. What would you like to read?',
    'আমি এখানে আছি, কুরআন পড়তে আপনাকে সাহায্য করার জন্য প্রস্তুত। কী পড়তে চান?',
    'أنا هنا، مستعد لمساعدتك في قراءة القرآن. ماذا تحب أن تقرأ؟'),
  niceToMeet: t(
    'Nice to meet you too! I am here whenever you want to read from the Quran.',
    'আপনার সাথে পরিচিত হয়ে আমারও ভালো লাগলো! কুরআন থেকে কিছু পড়তে চাইলে আমি সবসময় আছি।',
    'وأنا أيضًا سعيد بلقائك! أنا هنا متى أردت أن تقرأ من القرآن.'),
  ack: t('All right! I am here whenever you have a question about the Quran.', 'আচ্ছা! কুরআন নিয়ে কোনো প্রশ্ন থাকলে জিজ্ঞেস করবেন, আমি আছি।', 'حسنًا! أنا هنا متى كان لديك سؤال عن القرآن.'),
  jazakallah: t('Wa iyyakum! It was my pleasure. Ask me anything else about the Quran.', 'ওয়া ইয়্যাকুম! কুরআন সম্পর্কে আরও কিছু জানতে চাইলে জিজ্ঞেস করুন।', 'وإياكم! اسألني عن أي شيء آخر في القرآن.'),
  barakallah: t(
    'Wa feekum barakallah! May Allah place blessings in your time and learning. Ask me whenever you would like to read from the Quran.',
    'ওয়া ফীকুম বারাকাল্লাহ! আল্লাহ আপনার সময় ও কুরআন শেখায় বরকত দিন। কুরআন থেকে কিছু পড়তে চাইলে নির্দ্বিধায় জিজ্ঞেস করুন।',
    'وفيكم بارك الله! بارك الله في وقتك وتعلّمك. اسألني متى أحببت أن تقرأ من القرآن.'),
  duaForBot: t(
    'Ameen, and may Allah protect and bless you too! Please come back any time you wish to read from the Quran.',
    'আমিন, আল্লাহ আপনাকেও নিরাপদ ও ভালো রাখুন! কুরআন থেকে কিছু পড়তে চাইলে যেকোনো সময় জিজ্ঞেস করবেন।',
    'آمين، وحفظك الله وبارك فيك! عُد متى شئت لتقرأ من القرآن.'),
  makeDua: t(
    'May Allah grant you ease, peace in your heart, and goodness in this life and the next. Here is how I can help: you can also ask for "Quranic duas" to read heartfelt supplications directly from the Quran.',
    'আল্লাহ আপনার জন্য সব কিছু সহজ করে দিন, মনে শান্তি দিন এবং দুনিয়া ও আখিরাতে কল্যাণ দান করুন। আপনি চাইলে "কুরআনের দোয়া" লিখে সরাসরি কুরআনের দোয়াগুলোও পড়তে পারেন।',
    'يسّر الله أمرك، وشرح صدرك، وبارك لك في الدنيا والآخرة. ويمكنك أن تسأل أيضًا عن "أدعية قرآنية" لتقرأ أدعية مباشرة من القرآن.'),
  ameen: t(
    'Ameen! May Allah accept all good prayers. Ask me whenever you want to read an ayah or surah.',
    'আমিন! আল্লাহ সব নেক দোয়া কবুল করুন। কুরআন থেকে কোনো আয়াত বা সূরা পড়তে চাইলে বলবেন।',
    'آمين! تقبل الله صالح الدعاء. اسألني متى شئت قراءة آية أو سورة.'),
  goodDay: t(
    'May Allah bless your day with peace and goodness! Feel free to ask anything from the Quran whenever you like.',
    'আল্লাহ আপনার দিনটি শান্তি ও কল্যাণে ভরে দিন! কুরআন থেকে কিছু পড়তে বা জানতে চাইলে জিজ্ঞেস করুন।',
    'بارك الله يومك بالخير والسلام! اسألني ما شئت من القرآن في أي وقت.'),
  welcomeBack: t(
    'Welcome back! May Allah bless our time together. What would you like to read from the Quran today?',
    'স্বাগতম! আবার দেখে ভালো লাগলো। আজ কুরআন থেকে কী পড়তে বা জানতে চান?',
    'أهلًا بعودتك! ماذا تحب أن تقرأ من القرآن اليوم؟'),
  userHappy: t(
    'Alhamdulillah, I am glad to hear that! May Allah keep your heart full of gratitude and peace. Ask me if you would like to read ayahs about gratitude.',
    'আলহামদুলিল্লাহ, শুনে খুব ভালো লাগলো! আল্লাহ আপনার মনে সবসময় কৃতজ্ঞতা ও শান্তি রাখুন। চাইলে কৃতজ্ঞতা (শোকর) নিয়ে আয়াত পড়তে পারেন।',
    'الحمد لله، يسعدني ذلك! أدام الله عليك الشكر والطمأنينة. يمكنك سؤالي عن آيات الشكر متى شئت.'),
  canYouHelp: t(
    'Yes, of course, InshaAllah! I can show you ayahs on any topic, a surah or reference (like "2:255"), Quranic duas, or facts and numbers from the Quran. What would you like to read?',
    'জি অবশ্যই, ইনশাআল্লাহ! আমি যেকোনো বিষয়ে কুরআনের আয়াত, সূরা বা আয়াত নম্বর (যেমন "2:255"), কুরআনের দোয়া, কিংবা কুরআনের তথ্য ও সংখ্যা দেখাতে পারি। কী জানতে চান?',
    'نعم بالتأكيد، إن شاء الله! أستطيع عرض آيات عن أي موضوع، أو سورة أو رقم آية (مثل "2:255")، أو أدعية قرآنية، أو معلومات من القرآن. عمّ تبحث؟'),
  startReading: t(
    'A gentle way to begin is with Surah Al-Fatihah (1:1-7), followed by short surahs like Al-Ikhlas (112), Al-Falaq (113), and An-Naas (114), or the opening of Surah Al-Baqarah (2:1-5). Ask me for any of them to start reading!',
    'সহজভাবে শুরু করতে পারেন সূরা আল-ফাতিহা (1:1-7) দিয়ে, এরপর ছোট সূরা যেমন সূরা ইখলাস (112), সূরা ফালাক (113), সূরা নাস (114) অথবা সূরা বাকারার শুরু (2:1-5) পড়তে পারেন। যেকোনো সূরার নাম লিখে দিলেই আমি দেখিয়ে দেব!',
    'يمكنك البدء بسورة الفاتحة (1:1-7)، ثم السور القصيرة مثل الإخلاص (112) والفلق (113) والناس (114)، أو بداية سورة البقرة (2:1-5). اطلب أيًّا منها وسأعرضها لك!'),
  consolation: t(
    'I am really sorry you are going through a heavy moment. Please remember you are never forgotten—Allah is always near, listening, and merciful. Take heart from these verses of comfort in the Quran:',
    'আপনি যে কঠিন ও মন-ভারী সময়ের মধ্য দিয়ে যাচ্ছেন, তা শুনে সত্যিই কষ্ট লাগলো। মনে রাখবেন, আপনি একা নন—আল্লাহ সবসময় বান্দার খুব কাছেই আছেন এবং তিনি পরম দয়ালু। কুরআনের এই সান্ত্বনাদায়ক আয়াতগুলো পড়ুন:',
    'يؤسفني حقًا ما تمرّ به من ضيق أو ثقل في القلب. تذكّر أنك لست وحدك، فالله قريب مجيب رحيم بعباده. إليك هذه الآيات المطمئنة من القرآن الكريم:'),
  vulgar: t(
    'I prefer to keep our conversation respectful and dignified, so I will step past that wording. Whenever you would like to ask politely about the Quran or seek a verse of guidance, I am glad to help.',
    'আমি কথাবার্তায় শালীনতা ও ভদ্রতা বজায় রাখতে চাই, তাই এ ধরনের কথা এড়িয়ে যাচ্ছি। আপনি ভদ্রভাবে কুরআন সম্পর্কে কোনো প্রশ্ন করলে বা কোনো আয়াত জানতে চাইলে আমি আনন্দের সাথে সাহায্য করব।',
    'أفضّل أن تبقى محادثتنا محترمة ولائقة، لذا سأتجاوز هذه الألفاظ. متى أردت أن تسأل بأدب عن القرآن أو تبحث عن آية، يسعدني مساعدتك.'),
    botRedirect: t(
      'I understand you may be frustrated. I am only a small assistant here to help with the Quran, and I will keep answering calmly. If you tell me what you were looking for in the Quran, I will try to show it. Type "help" to see what I can do.',
      'আপনি বিরক্ত হয়ে থাকতে পারেন, বুঝতে পারছি। আমি একটি ছোট কুরআন সহকারী মাত্র, শান্তভাবেই উত্তর দিয়ে যাব। কুরআনে কী খুঁজছিলেন বললে দেখানোর চেষ্টা করব। কী পারি দেখতে "সাহায্য" লিখুন।',
      'أفهم أنك قد تكون منزعجًا. أنا مجرد مساعد صغير للقرآن، وسأواصل الرد بهدوء. أخبرني عمّا تبحث عنه في القرآن وسأحاول عرضه لك. اكتب "مساعدة" لترى ما أستطيعه.'),
  smalltalk: t(
    'Alhamdulillah, I am working fine, thank you for asking. I cannot chat about everything, but I can show you ayahs, surahs and numbers from the Quran. Type "help" to see what to ask.',
    'আলহামদুলিল্লাহ, আমি ঠিক আছি, জিজ্ঞেস করার জন্য ধন্যবাদ। সব বিষয়ে গল্প করতে পারি না, তবে কুরআনের আয়াত, সূরা ও সংখ্যা দেখাতে পারি। কী জিজ্ঞেস করবেন দেখতে "সাহায্য" লিখুন।',
    'الحمد لله، أنا أعمل بخير، شكرًا لسؤالك. لا أستطيع الدردشة في كل موضوع، لكنني أعرض لك آيات وسورًا وإحصاءات من القرآن. اكتب "مساعدة" لترى ما يمكنك سؤاله.'),
  identity: t(
    'I am a small Quran assistant from Amal. I have no third-party AI: I search the Quran text myself and show real ayahs with a translation, and I count things. I do not explain ayahs myself, give rulings, or answer questions outside the Quran.',
    'আমি Amal-এর একটি ছোট কুরআন সহকারী। আমার পেছনে কোনো থার্ড-পার্টি AI নেই: আমি নিজে কুরআনের পাঠে খুঁজে আসল আয়াত অনুবাদসহ দেখাই এবং সংখ্যা গুনি। আমি নিজে আয়াতের ব্যাখ্যা করি না, ফতোয়া দিই না, আর কুরআনের বাইরের প্রশ্নের উত্তর দিই না।',
    'أنا مساعد صغير للقرآن من Amal، ولا أستخدم أي ذكاء اصطناعي خارجي: أبحث بنفسي في نص القرآن وأعرض الآيات الحقيقية مع الترجمة وأحصي المعلومات النصية. لا أفسّر الآيات بنفسي ولا أُفتي ولا أجيب عن أسئلة خارج القرآن.'),
  opinionBoundary: t(
    'With respect, I am only a Quran assistant: I do not give personal opinions, and I do not take sides on politics, sects, individuals, or religious debates. These topics need full context and scholarship, so I will not select ayahs for them one by one. Please ask a qualified scholar.',
    'বিনয়ের সাথে জানাই, আমি শুধু একটি কুরআন সহকারী—আমি নিজের মতামত দিই না, এবং রাজনীতি, দল, মাজহাব, ব্যক্তি বা ধর্মীয় বিতর্কে কোনো পক্ষ নিই না। এ ধরনের বিষয়ে পূর্ণ প্রসঙ্গ ও গভীর জ্ঞান দরকার, তাই আমি আয়াত বেছে বেছে দেখাব না। অনুগ্রহ করে একজন যোগ্য আলেমকে জিজ্ঞেস করুন।',
    'بكل احترام، أنا فقط مساعد للقرآن: لا أقدّم آراء شخصية ولا أنحاز في السياسة أو المذاهب أو الأشخاص أو السجالات الدينية. هذه الموضوعات تحتاج إلى سياق وعلم، ولن أنتقي لها آيات منفردة. يرجى سؤال عالم مؤهل.'),
  casualSleepy: t(
    'May Allah grant you peaceful rest and good health! Whenever you wake refreshed and wish to read from the Quran, I am right here.',
    'আল্লাহ আপনাকে শান্তিপূর্ণ ঘুম ও সুস্থতা দান করুন! বিশ্রামের পর যখনই কুরআন থেকে কিছু পড়তে চাইবেন, আমি এখানেই আছি।',
    'رزقك الله نومًا هانئًا وعافية! متى استيقظت وأحببت القراءة من القرآن فأنا هنا لمساعدتك.'),
  casualHungry: t(
    'Enjoy your meal, and remember to begin with Bismillah and thank Allah! Feel free to ask me anything from the Quran whenever you are ready.',
    'বিসমিল্লাহ বলে ভালোভাবে খাবার গ্রহণ করুন এবং আল্লাহর শোকর আদায় করুন! পরে যখনই কুরআন থেকে কিছু পড়তে বা জানতে চাইবেন, জিজ্ঞেস করবেন।',
    'بالهناء والعافية، ولا تنسَ أن تبدأ ببسم الله وتحمد الله! متى شئت القراءة من القرآن فأنا هنا.'),
  casualFriend: t(
    'That is kind of you! I am a small program here to be a helpful companion as you explore and read the Quran. What would you like to read today?',
    'আপনার সুন্দর মনের জন্য ধন্যবাদ! আমি একটি ছোট প্রোগ্রাম, কুরআন পড়া ও বোঝার পথে আপনার সহায়ক হিসেবে সবসময় আছি। আজ কী পড়তে চান?',
    'هذا لطف منك! أنا برنامج صغير يسرّني أن أكون رفيقًا مفيدًا لك في قراءة القرآن وتدبّره. ماذا تحب أن تقرأ اليوم؟'),
  casualRoutine: t(
    'May Allah place barakah (blessing) in your day and make your tasks easy! Whenever you have a moment and want to read from the Quran, feel free to ask.',
    'আল্লাহ আপনার আজকের দিন ও কাজে বরকত দিন এবং সব কাজ সহজ করে দিন! অবসর পেলে কুরআন থেকে কিছু পড়তে চাইলে নির্দ্বিধায় জিজ্ঞেস করবেন।',
    'بارك الله في يومك ويسّر أعمالك! متى وجدت وقتًا وأحببت القراءة من القرآن فأنا هنا لمساعدتك.'),
  oosKnowledge: t(
    'I am only a Quran assistant, so I do not answer general-knowledge, math, science, or history trivia outside the Quran—I want to stay accurate and never guess. I would be glad to help you look up ayahs, surahs, prophets, or statistics in the Quran instead.',
    'আমি শুধু একটি কুরআন সহকারী—তাই কুরআনের বাইরের সাধারণ জ্ঞান, গণিত, বিজ্ঞান বা ইতিহাসের প্রশ্নের উত্তর দিই না, যাতে অনুমান করে ভুল কিছু না বলি। তবে কুরআনের আয়াত, সূরা, নবীদের কাহিনী বা কুরআনের সংখ্যা জানতে চাইলে সানন্দে সাহায্য করব।',
    'أنا فقط مساعد للقرآن، لذا لا أجيب عن أسئلة المعرفة العامة أو الرياضيات أو العلوم خارج القرآن حرصًا على الدقة. يسعدني مساعدتك في البحث عن الآيات أو السور أو قصص الأنبياء أو إحصاءات القرآن.'),
  oosTech: t(
    'I am only a Quran assistant, so I cannot write code, draft emails, summarize documents, or complete homework. However, I am glad to find Quranic verses, topics, duas, or surah facts whenever you would like.',
    'আমি শুধু একটি কুরআন সহকারী—তাই প্রোগ্রামিং কোড, ইমেইল লেখা, অনুবাদ বা অ্যাসাইনমেন্টের কাজ করতে পারি না। তবে কুরআনের আয়াত, বিষয়ভিত্তিক নির্দেশনা, দোয়া বা সূরার তথ্য জানতে চাইলে সানন্দে সাহায্য করব।',
    'أنا فقط مساعد للقرآن، لذا لا أستطيع كتابة الأكواد أو الرسائل أو حل الواجبات. لكنني يسعدني عرض آيات القرآن وموضوعاته والأدعية القرآنية متى أردت.'),
  oosEntertainment: t(
    'I am only a Quran assistant, so I do not handle weather, sports, movies, recipes, travel plans, or playful riddles. Whenever you would like to explore real verses, stories, or guidance from the Quran, please ask!',
    'আমি শুধু একটি কুরআন সহকারী—তাই আবহাওয়া, খেলাধুলা, সিনেমা, রান্না, ভ্রমণ পরিকল্পনা বা মজার ধাঁধার উত্তর দিই না। তবে কুরআনের আসল আয়াত, কাহিনী বা দিকনির্দেশনা জানতে চাইলে অবশ্যই জিজ্ঞেস করুন!',
    'أنا فقط مساعد للقرآن، لذا لا أغطي الطقس أو الرياضة أو الأفلام أو الوصفات أو السفر. متى أردت قراءة آيات أو قصص من القرآن الكريم فأنا في خدمتك!'),
  situation: {
    life_struggle: t(
      'I am really sorry that life feels heavy right now. Please remember that Allah sees your struggle, never burdens a soul beyond its strength, and promises ease after hardship. Take comfort in these verses from the Quran:',
      'জীবন এখন কঠিন ও ভারী মনে হচ্ছে শুনে সত্যিই কষ্ট লাগলো। মনে রাখবেন, আল্লাহ আপনার কষ্ট দেখছেন—তিনি কাউকে সাধ্যের বাইরে বোঝা দেন না এবং কষ্টের সাথেই স্বস্তি রেখেছেন। কুরআনের এই আয়াতগুলোতে শান্তি খুঁজুন:',
      'يؤسفني جدًا أن تبدو الحياة ثقيلة عليك الآن. تذكّر أن الله يرى معاناتك، ولا يكلّف نفسًا إلا وسعها، وقد وعد أن مع العسر يسرًا. استعن بهذه الآيات من القرآن الكريم:'),
    anxiety_worry: t(
      'Feeling anxious and weighed down by worries can be exhausting. Remember that hearts find true rest in the remembrance of Allah, and whoever places trust in Him has enough support. Read these verses of reassurance from the Quran:',
      'দুশ্চিন্তা ও অস্থিরতা মনকে খুব ক্লান্ত করে তোলে। মনে রাখবেন, আল্লাহর স্মরণেই অন্তর প্রশান্তি পায় এবং যিনি আল্লাহর ওপর ভরসা করেন, আল্লাহ তাঁর জন্য যথেষ্ট হয়ে যান। কুরআনের এই আশ্বাসবাণীগুলো পড়ুন:',
      'القلق وكثرة التفكير يثقلان القلب. تذكّر أن بذكر الله تطمئن القلوب، ومن يتوكل على الله فهو حسبه. تأمل هذه الآيات المطمئنة من القرآن الكريم:'),
    loneliness: t(
      'Feeling alone and unheard can hurt deeply, but you are never truly alone—Allah is nearer to you than your own jugular vein and hears every quiet call. Reflect on these comforting verses from the Quran:',
      'একা ও অবহেলিত বোধ করা খুবই কষ্টের, তবে আপনি সত্যিই একা নন—আল্লাহ আপনার ঘাড়ের রগের চেয়েও নিকটে আছেন এবং প্রতিটি নীরব ডাক শোনেন। কুরআনের এই আয়াতগুলো পড়ুন:',
      'الشعور بالوحدة مؤلم، لكنك لست وحدك حقًا؛ فالله أقرب إليك من حبل الوريد ويسمع كل دعاء خفي. اقرأ هذه الآيات من القرآن الكريم:'),
    guilt_repentance: t(
      'Feeling regret over a mistake shows that your heart is alive. Never despair of Allah’s mercy—when you turn back to Him sincerely, He forgives all sins and replaces regret with goodness. Read these verses of hope from the Quran:',
      'ভুলের জন্য অনুশোচনা হওয়া প্রমাণ করে আপনার অন্তর জীবিত আছে। আল্লাহর রহমত থেকে কখনো নিরাশ হবেন না—সত্যিকারের তওবা করলে তিনি সব গুনাহ ক্ষমা করে দেন। কুরআনের এই আশার আয়াতগুলো পড়ুন:',
      'الندم على الخطأ علامة قلب حي. لا تقنط أبدًا من رحمة الله، فمن تاب صادقًا غفر الله ذنوبه جميعًا وبدّل سيئاته حسنات. اقرأ هذه الآيات من القرآن الكريم:'),
    anger_injustice: t(
      'Being hurt or treated unfairly is painful, and holding back anger takes real strength. The Quran honors those who restrain their anger, pardon with grace, and trust Allah with justice. Reflect on these verses from the Quran:',
      'অন্যায় আচরণ বা আঘাত পেলে কষ্ট হওয়া স্বাভাবিক, আর রাগ নিয়ন্ত্রণ করা প্রকৃত শক্তির পরিচয়। কুরআন তাদের প্রশংসা করে যারা ক্রোধ সংবরণ করে, ক্ষমা করে এবং ন্যায়বিচার আল্লাহর হাতে ছেড়ে দেয়। এই আয়াতগুলো দেখুন:',
      'الأذى والظلم مؤلمان، وكظم الغيظ قوة حقيقية. يثني القرآن على الكاظمين الغيظ والعافين عن الناس والذين يفوّضون أمرهم إلى الله. تأمل هذه الآيات من القرآن الكريم:'),
    financial_rizq: t(
      'Financial pressure and uncertainty about livelihood can weigh heavily on the mind. Remember that Allah is Ar-Razzaq—the Provider—who knows your needs and opens ways out for those mindful of Him. Read these verses about provision and trust:',
      'অর্থকষ্ট ও জীবিকা নিয়ে দুশ্চিন্তা মনকে অস্থির করে তুলতে পারে। মনে রাখবেন, আল্লাহই রিযিকদাতা—তিনি আপনার প্রয়োজন জানেন এবং যারা তাঁর ওপর ভরসা করে, তাদের জন্য উত্তম পথ খুলে দেন। কুরআনের এই আয়াতগুলো পড়ুন:',
      'ضيق الرزق والهموم المادية تثقل النفس. تذكّر أن الله هو الرزاق الذي يعلم حاجتك ويجعل لمن يتقيه مخرجًا ويرزقه من حيث لا يحتسب. اقرأ هذه الآيات من القرآن الكريم:'),
    grief_loss: t(
      'Inna lillahi wa inna ilayhi raji’un—may Allah grant you patience, comfort your grieving heart, and have mercy on your loved one. In moments of loss, the Quran reminds us to turn to Allah with patience and prayer:',
      'ইন্না লিল্লাহি ওয়া ইন্না ইলাইহি রাজিউন—আল্লাহ আপনার শোকাহত মনে ধৈর্য ও প্রশান্তি দিন এবং প্রয়াত ব্যক্তির ওপর রহমত বর্ষণ করুন। শোকের এই সময়ে কুরআনের সান্ত্বনাময় আয়াতগুলো পড়ুন:',
      'إنا لله وإنا إليه راجعون—ألهمك الله الصبر وجبر قلبك ورحم فقيدك. في أوقات الفقد يواسي القرآن قلوب المؤمنين بهذه الآيات الكريمة:'),
    illness_pain: t(
      'May Allah grant you complete healing, relief from pain, and strength through this time (Shifa). The Quran reminds us that healing belongs to Allah alone and carries mercy for the believers:',
      'আল্লাহ আপনাকে পূর্ণ সুস্থতা, কষ্ট থেকে মুক্তি ও শক্তি দান করুন। কুরআন আমাদের স্মরণ করিয়ে দেয় যে আরোগ্য একমাত্র আল্লাহরই হাতে এবং বিশ্বাসীদের জন্য কুরআনে রয়েছে শিফা ও রহমত:',
      'شفاك الله شفاءً تامًا وعافاك وخفّف عنك الألم. يذكّرنا القرآن بأن الشفاء بيد الله وحده وفيه شفاء ورحمة للمؤمنين. اقرأ هذه الآيات:'),
    purpose_growth: t(
      'Searching for purpose and wanting to grow closer to Allah is a blessed step. The Quran gives clarity on why we were created, why life tests our deeds, and how sincere effort brings guidance:',
      'জীবনের উদ্দেশ্য খোঁজা ও আল্লাহর আরও নিকটবর্তী হওয়ার ইচ্ছা অত্যন্ত কল্যাণকর। কেন আমাদের সৃষ্টি করা হয়েছে এবং কীভাবে আন্তরিক চেষ্টায় হেদায়াত মেলে, কুরআনে তা স্পষ্টভাবে বলা হয়েছে:',
      'البحث عن هدف الحياة والرغبة في القرب من الله خطوة مباركة. يبيّن القرآن غاية الخلق وكيف يهدي الله من يجاهد في سبيله. تأمل هذه الآيات:'),
    trials_why: t(
      'It is natural to wonder why hardship and tests happen. The Quran explains that life’s trials test our patience and sincerity, raise our resolve, and always carry Allah’s promise of relief:',
      'কঠিন সময়ে "কেন এমন হচ্ছে" ভেবে মন ভারী হওয়া স্বাভাবিক। কুরআন জানায়—জীবনের পরীক্ষা আমাদের ধৈর্য ও ঈমান যাচাই করে, আর প্রতিটি পরীক্ষার সাথেই আল্লাহর সাহায্য ও স্বস্তির প্রতিশ্রুতি রয়েছে:',
      'من الطبيعي أن يتساءل الإنسان عن حكمة الابتلاء في أوقات الشدة. يبيّن القرآن أن هذه الحياة دار اختبار لصدق الصبر والإيمان، ومع كل عسر يسرًا. اقرأ هذه الآيات:'),
    gratitude_joy: t(
      'Alhamdulillah—what wonderful news! Expressing gratitude to Allah increases blessings and keeps the heart grounded. Enjoy these verses from the Quran about thankfulness and Allah’s favors:',
      'আলহামদুলিল্লাহ—খুবই আনন্দের খবর! আল্লাহর প্রতি কৃতজ্ঞতা প্রকাশ করলে নিয়ামত আরও বৃদ্ধি পায়। শোকর ও নিয়ামত সম্পর্কে কুরআনের এই আয়াতগুলো পড়ুন:',
      'الحمد لله على هذه النعمة وهذا الخبر السار! شكر الله يزيد النعم ويثبّت القلب. اقرأ هذه الآيات في الشكر وفضل الله:'),
    study_career: t(
      'Putting in sincere effort for studies or honest work while trusting Allah with the outcome brings peace. Remember that no soul is burdened beyond its capacity, and effort is never wasted with Allah. Read these verses for strength and focus:',
      'পড়াশোনা বা হালাল জীবিকার চেষ্টায় আন্তরিক পরিশ্রমের সাথে আল্লাহর ওপর ভরসা রাখলে মনে প্রশান্তি আসে। আল্লাহ কাউকে সাধ্যের বাইরে বোঝা দেন না এবং সৎ চেষ্টা কখনো বৃথা যায় না। এই আয়াতগুলো পড়ুন:',
      'الاجتهاد في الدراسة والعمل مع التوكل على الله يبعث السكينة. لا يكلّف الله نفسًا إلا وسعها، وسعي الإنسان لا يضيع. استعن بهذه الآيات للتوفيق والتركيز:'),
    faith_waswas: t(
      'Experiencing fleeting intrusive thoughts (waswas) or dips in focus is a test many believers face—noticing and disliking them shows your faith cares. The Quran teaches us to seek refuge in Allah, remember Him calmly, and keep striving. Reflect on these verses:',
      'মনে অনাকাঙ্ক্ষিত খটকা বা ওয়াসওয়াসা আসা কিংবা নামাজে মনোযোগ কমে যাওয়া অনেক মুমিনেরই পরীক্ষার অংশ—এসব অপছন্দ করাই প্রমাণ করে আপনার ঈমান সজাগ আছে। আল্লাহর আশ্রয় চেয়ে শান্ত মনে চেষ্টা চালিয়ে যান। এই আয়াতগুলো পড়ুন:',
      'الوساوس وتشتت الخشوع أمور يبتلى بها المؤمن، وكراهتك لها دليل صدق إيمانك. يعلّمنا القرآن الاستعاذة بالله من الشيطان والاطمئنان بذكر الله. تأمل هذه الآيات:'),
    family_relations: t(
      'Navigating misunderstandings with parents, spouses, or loved ones takes patience, gentleness, and prayer. The Quran guides us toward kindness, respectful speech, mercy between spouses, and steadfastness even when relations feel strained:',
      'বাবা-মা, জীবনসঙ্গী বা পরিবারের মানুষের সাথে ভুল বোঝাবুঝি ও টানাপোড়েন সামলাতে ধৈর্য, কোমলতা ও দোয়ার প্রয়োজন হয়। কঠিন পরিস্থিতিতেও উত্তম আচরণ ও মর্যাদা বজায় রাখার নির্দেশনা কুরআনে রয়েছে:',
      'معالجة الخلافات مع الوالدين أو الزوج أو الأهل تحتاج صبرًا ولطفًا ودعاءً. يوصينا القرآن بالإحسان والقول الكريم والمودة والرحمة بين الأهل. اقرأ هذه الآيات:'),
    character_habits: t(
      'Wanting to purify your habits, overcome envy or pride, and build noble character is deeply valued in Islam. Allah reminds us that lasting change starts from within ourselves with patience, honesty, and mindful restraint:',
      'হিংসা, গীবত, অহংকার বা অলসতা কাটিয়ে সুন্দর চরিত্র গড়ে তোলার ইচ্ছা অত্যন্ত প্রশংসনীয়। কুরআন স্মরণ করিয়ে দেয় যে নিজের ভেতরের পরিবর্তনের চেষ্টা করলে আল্লাহ সাহায্য করেন। এই আয়াতগুলো পড়ুন:',
      'السعي لتزكية النفس وترك الحسد والغيبة والكبر والتحلي بالأخلاق الحسنة من أعظم القربات. يذكّرنا القرآن بأن التغيير يبدأ من النفس مع الصبر والصدق. اقرأ هذه الآيات:'),
    divorce_heartbreak: t(
      'I am truly sorry you are going through the pain of heartbreak or separation. May Allah comfort your heart, preserve your dignity, and open a blessed way forward for you. Reflect on these verses of solace, fairness, and trust in Allah from the Quran:',
      'বিচ্ছেদ বা সংসার ভাঙার এই কঠিন কষ্টের মধ্য দিয়ে আপনি যাচ্ছেন শুনে সত্যিই খারাপ লাগলো। আল্লাহ আপনার মনে প্রশান্তি দিন, সম্মান রক্ষা করুন এবং উত্তম পথ খুলে দিন। কুরআনের এই সান্ত্বনা ও দিকনির্দেশনামূলক আয়াতগুলো পড়ুন:',
      'يؤلمني حقًا ما تمرّ به من ألم الانفصال أو الطلاق. جبر الله قلبك وحفظ كرامتك وجعل لك مخرجًا وفرجًا قريبًا. تأمل هذه الآيات المطمئنة من القرآن الكريم:'),
    marriage_hope: t(
      'May Allah bless your intention for marriage and grant you a righteous, loving spouse who brings tranquility and mercy to your life! Here is what the Quran says about marriage and praying for a blessed family:',
      'বিয়ের পবিত্র নিয়তে আল্লাহ বরকত দিন এবং আপনাকে এমন নেককার ও ভালোবাসাপূর্ণ জীবনসঙ্গী দান করুন যিনি আপনার জীবনে প্রশান্তি ও রহমত বয়ে আনবেন! দাম্পত্য ও উত্তম পরিবারের দোয়া সম্পর্কে কুরআনের এই আয়াতগুলো পড়ুন:',
      'بارك الله في نيتك للزواج ورزقك زوجًا صالحًا تقيًّا يملأ حياتك سكينة ومودة ورحمة! اقرأ هذه الآيات من القرآن الكريم عن الزواج والدعاء للأسرة:'),
    worship_struggle: t(
      'Feeling concerned about missing prayers or struggling with consistency shows that faith is alive in your heart. Take gentle, steady steps back toward Allah without despair, and ask His help as Prophet Ibrahim did. Read these encouraging verses from the Quran:',
      'নামাজ বা ইবাদতে নিয়মিত হতে না পারার এই অনুশোচনাই প্রমাণ করে আপনার অন্তরে ঈমান জাগ্রত আছে। হতাশ না হয়ে ধীরস্থিরভাবে আবার শুরু করুন এবং ইবরাহীম (আ.)-এর মতো আল্লাহর সাহায্য চান। এই আয়াতগুলো পড়ুন:',
      'شعورك بالتقصير في الصلاة ورغبتك في المواظبة دليل حياة الإيمان في قلبك. ابدأ بخطوات هادئة دون يأس واستعن بالله كما دعا إبراهيم عليه السلام. اقرأ هذه الآيات:'),
    sin_temptation: t(
      'Wanting to break free from a harmful habit or sin is a courageous step that Allah loves. Never let shame keep you away from turning back—Allah’s mercy encompasses everything for those who repent sincerely. Read these verses of hope and restraint from the Quran:',
      'গুনাহ বা ক্ষতিকর অভ্যাস ছেড়ে আল্লাহর পথে ফিরে আসার ইচ্ছা অত্যন্ত মহৎ পদক্ষেপ, যা আল্লাহ ভালোবাসেন। লজ্জা বা হতাশার কারণে তওবা থেকে দূরে থাকবেন না—আন্তরিক তওবাকারীর সব গুনাহ আল্লাহ ক্ষমা করেন। এই আয়াতগুলো পড়ুন:',
      'رغبتك الصادقة في ترك المعصية أو العادة السيئة خطوة عظيمة يحبها الله. لا تجعل الندم يبعدك عن التوبة، فرحمة الله تسع كل ذنب لمن تاب وأصلح. تأمل هذه الآيات:'),
    fear_hereafter: t(
      'Feeling awe or fear of death and the Hereafter softens the heart, yet Islam teaches us to balance reverent mindfulness with deep hope in Allah’s boundless mercy and forgiveness. Take reassurance from these verses of the Quran:',
      'মৃত্যু ও আখিরাতের ভয় অন্তরকে সজাগ করে, তবে ইসলাম আমাদের শেখায় আল্লাহর ভয়ের পাশাপাশি তাঁর অসীম রহমত ও ক্ষমার ওপর গভীর আশা রাখতে। কুরআনের এই আশ্বাসবাণীগুলো পড়ুন:',
      'الخوف من الموت والآخرة يوقظ القلب، ويعلّمنا الإسلام أن نجمع بين الخشية وحسن الظن بسعة رحمة الله ومغفرته. اقرأ هذه الآيات المطمئنة من القرآن الكريم:'),
    harm_others: t(
      'Please pause, take a deep breath, and step back from acting in anger. Taking or harming human life is gravely forbidden, and the Quran honors those who restrain their rage and choose patience. Reflect on these verses from the Quran:',
      'অনুগ্রহ করে একটু থামুন, গভীর শ্বাস নিন এবং রাগের মাথায় কোনো ক্ষতিকর পদক্ষেপ নেওয়া থেকে বিরত থাকুন। মানুষের ক্ষতি বা হত্যা করা গুরুতর অপরাধ, আর ক্রোধ সংবরণ করাই প্রকৃত বীরত্ব। কুরআনের এই আয়াতগুলো পড়ুন:',
      'تمهّل من فضلك وتراجع عن الغضب وإيذاء الآخرين؛ فحرمة النفس عظيمة في القرآن، والقوة الحقيقية في كظم الغيظ والصبر. تأمل هذه الآيات من القرآن الكريم:'),
    decision_confusion: t(
      'When facing a difficult choice or starting something new, the Quran teaches two beautiful steps alongside sincere prayer: seeking thoughtful consultation (shura) with trustworthy people, and once you resolve, placing firm trust (tawakkul) in Allah. Reflect on these verses from the Quran:',
      'কঠিন সিদ্ধান্ত বা নতুন কিছু শুরু করার সময় কুরআন আমাদের দুটি সুন্দর পথ শেখায়: বিশ্বস্ত ও অভিজ্ঞদের সাথে পরামর্শ (শূরা/মাশওয়ারা) করা এবং সিদ্ধান্ত নেওয়ার পর আল্লাহর ওপর পূর্ণ ভরসা (তাওয়াক্কুল) রাখা ও তাঁর কাছে সঠিক পথ চাওয়া। এই আয়াতগুলো পড়ুন:',
      'عند الحيرة في اتخاذ قرار أو بدء أمر جديد، يعلّمنا القرآن خطوتين مباركتين مع الدعاء: المشورة مع أهل الثقة، فإذا عزمت فتوكل على الله. تأمل هذه الآيات من القرآن الكريم:'),
    reconcile_peace: t(
      'Bringing peace between people and responding with warmth is deeply honored in Islam. The Quran instructs believers to reconcile fairly between disputing brothers or friends, speak what is best, and return every greeting with kindness:',
      'মানুষের মাঝে মীমাংসা ও শান্তি স্থাপন করা এবং উত্তম ভাষায় কথা বলা ইসলামে অত্যন্ত মর্যাদাপূর্ণ কাজ। কুরআন ন্যায়সঙ্গতভাবে ঝগড়া মিটিয়ে দেওয়া এবং সালাম ও অভিবাদনের উত্তম জবাব দেওয়ার নির্দেশ দেয়:',
      'الإصلاح بين المتخاصمين وطيب الكلام من أعظم القربات في الإسلام. يأمر القرآن بالإصلاح بالعدل وقول التي هي أحسن وردّ التحية بأحسن منها. اقرأ هذه الآيات:'),
    rumor_verify: t(
      'When hearing an unverified story, rumor, or accusation about someone, the Quran gives a clear golden rule: pause, verify the facts carefully before acting or repeating it, think well of others, and never pursue what you have no knowledge of:',
      'কারও সম্পর্কে যাচাইহীন কথা বা গুজব শুনলে কুরআন অত্যন্ত স্পষ্ট নীতি দেয়: তা বিশ্বাস বা প্রচার করার আগে ভালোভাবে যাচাই করা, অন্যের প্রতি সুধারণা রাখা এবং না জেনে কোনো বিষয়ের পেছনে না ছোটা:',
      'عند سماع إشاعة أو خبر غير موثوق، يضع القرآن قاعدة ذهبية واضحة: التثبّت والتبيّن قبل الحكم أو النقل، وحسن الظن، وعدم اتباع ما لا علم لك به. تأمل هذه الآيات:'),
    insult_provocation: t(
      'Being insulted or spoken to harshly tests one’s patience, and the Quran describes the noblest response: repel harshness with what is better, pardon graciously, and walk away with calm dignity and words of peace:',
      'কেউ অপমান করলে বা কটু কথা বললে ধৈর্য ধরা কঠিন, আর কুরআন মুমিনদের সর্বোত্তম আদব শেখায়: মন্দ আচরণকে উত্তম আচরণ দিয়ে প্রতিহত করা, ক্ষমা করা এবং অজ্ঞদের তর্কের জবাবে শান্তিপূর্ণ ও মর্যাদাপূর্ণভাবে সরে আসা:',
      'التعرّض للإساءة أو القول الجارح اختبار للصبر، ويرشدنا القرآن إلى أرقى الأدب: دفع السيئة بالتي هي أحسن، والعفو، ومقابلة الجاهلين بالسلام والوقار. اقرأ هذه الآيات:'),
    debtor_charity_adab: t(
      'In matters of lending, debt, or someone asking for help, the Quran teaches fairness paired with mercy: record debts clearly, grant gentle respite (or charity) to someone in genuine hardship, and speak kindly even when you are unable to give:',
      'ঋণ, লেনদেন বা সাহায্যপ্রার্থীর ক্ষেত্রে কুরআন ন্যায় ও দয়ার অপূর্ব সমন্বয় শেখায়: ঋণ লিখে রাখা, অভাবগ্রস্ত ঋণীকে স্বচ্ছলতা পর্যন্ত সময় দেওয়া (বা মাফ করে দেওয়া), এবং দিতে না পারলেও কোমল ও ভদ্র কথা বলা:',
      'في شؤون الدَّين والسائلين يجمع القرآن بين العدل والرحمة: كتابة الدَّين، وإنظار المعسر إلى ميسرة أو التصدق عليه، وقول معروف لطيف عند عدم القدرة على العطاء. تأمل هذه الآيات:'),
  } satisfies Record<SituationId, T>,
  personalTheme: {
    distress: (label: string): T => t(
      `I am sorry you are experiencing difficulty regarding ${label}—may Allah grant your heart ease, wisdom, and comfort.`,
      `${label} নিয়ে আপনি যে কষ্ট বা দুশ্চিন্তায় আছেন, আল্লাহ তা সহজ করে দিন এবং আপনার মনে প্রশান্তি দান করুন।`,
      `يؤسفني ما تمرّ به من صعوبة تتعلق بـ${label}—يسّر الله أمرك وأنزل السكينة على قلبك.`),
    remorse: (label: string): T => t(
      `Recognizing a mistake and wanting to improve regarding ${label} is a sincere step toward Allah, whose mercy is always open.`,
      `${label} বিষয়ে নিজের ভুল বুঝতে পেরে সংশোধনের ইচ্ছা আল্লাহর দিকে ফিরে আসার অত্যন্ত সুন্দর পদক্ষেপ—তাঁর রহমতের দরজা সবসময় খোলা।`,
      `إدراك الخطأ والرغبة في الإصلاح فيما يخص ${label} خطوة صادقة نحو الله، وباب رحمته مفتوح دائمًا.`),
    aspiration: (label: string): T => t(
      `May Allah bless your sincere intention regarding ${label} and make it easy and rewarding for you!`,
      `${label} বিষয়ে আপনার এই সুন্দর নিয়তে আল্লাহ বরকত দিন এবং তা আপনার জন্য সহজ ও কল্যাণকর করে দিন!`,
      `بارك الله في نيتك الصادقة بخصوص ${label} ويسّر لك الخير والأجر!`),
    recommendation: (label: string): T => t(
      `Here is the guidance reflected directly from the Quran regarding ${label}:`,
      `${label} বিষয়ে পবিত্র কুরআনের দিকনির্দেশনা ও আয়াত নিচে তুলে ধরা হলো:`,
      `إليك ما يعكسه القرآن الكريم من هدي وآيات بخصوص ${label}:`),
    context: (label: string): T => t(
      `May Allah place blessing and goodness in your life regarding ${label}.`,
      `${label} বিষয়ে আল্লাহ আপনার জীবনে কল্যাণ ও বরকত দান করুন।`,
      `بارك الله لك ويسّر لك الخير فيما يتعلق بـ${label}.`),
  } satisfies Record<PersonalStance, (label: string) => T>,
  gentleGuidance: {
    general: t(
      'Assalamu alaikum—I am only a Quran assistant, and the Quran text does not address this specific worldly circumstance directly, so I want to remain honest and never guess. In general Islamic manners and culture (adab), a wholesome approach is to begin with Bismillah, choose what is honest, beneficial, and moderate, consult trustworthy and experienced people (mashwarah), and place your trust in Allah (tawakkul) after taking practical steps. If you would like Quranic verses on trust in Allah, consultation, or patience, I am glad to share them!',
      'আসসালামু আলাইকুম—আমি শুধু একটি কুরআন সহকারী, আর কুরআনের পাঠে এই নির্দিষ্ট পার্থিব পরিস্থিতির সরাসরি উল্লেখ নেই, তাই অনুমান করে কিছু বলছি না। তবে ইসলামী আদব ও সংস্কৃতির আলোকে যেকোনো কাজে সুন্দর পথ হলো—বিসমিল্লাহ বলে শুরু করা, সৎ ও কল্যাণকর এবং মধ্যমপন্থা বেছে নেওয়া, অভিজ্ঞ ও বিশ্বস্ত মানুষের পরামর্শ (মাশওয়ারা) নেওয়া এবং যথাযথ চেষ্টার পর আল্লাহর ওপর ভরসা (তাওয়াক্কুল) রাখা। চাইলে তাওয়াক্কুল, পরামর্শ বা ধৈর্য নিয়ে কুরআনের আয়াত দেখতে পারেন!',
      'السلام عليكم—أنا فقط مساعد للقرآن، ولا يتناول نص القرآن هذا الظرف الدنيوي التفصيلي مباشرةً، لذا التزم الأمانة ولا أخمن. ومن الآداب والثقافة الإسلامية العامة: البدء ببسم الله، واختيار ما فيه الصدق والنفع والاعتدال، واستشارة أهل الخبرة والثقة (المشورة)، ثم التوكل على الله بعد الأخذ بالأسباب. ويسرّني عرض آيات عن التوكل أو الشورى أو الصبر متى شئت!'),
    health: t(
      'May Allah grant you complete wellbeing and ease (afiyah)! I am only a Quran assistant, and the Quran does not prescribe specific medical treatments, diets, or workout routines—in Islamic tradition, caring for the body as a trust (amanah) and consulting qualified doctors or specialists is encouraged alongside prayer. If you would like, ask me for "dua for health" to read healing supplications from the Quran.',
      'আল্লাহ আপনাকে পূর্ণ সুস্থতা ও স্বস্তি (আফিয়াত) দান করুন! আমি শুধু একটি কুরআন সহকারী—কুরআনে নির্দিষ্ট চিকিৎসা, ডায়েট বা ব্যায়ামের তালিকা দেওয়া হয়নি; তবে ইসলামে শরীরকে আমানত হিসেবে যত্ন নেওয়া এবং দোয়ার পাশাপাশি বিশেষজ্ঞ চিকিৎসকের পরামর্শ নেওয়াকে উৎসাহিত করা হয়। চাইলে "সুস্থতার দোয়া" লিখে কুরআনের দোয়াগুলো পড়তে পারেন।',
      'رزقك الله تمام العافية والشفاء! أنا فقط مساعد للقرآن، ولا يفصّل القرآن وصفات طبية أو رياضية بعينها—وفي الهدي الإسلامي يُستحب حفظ البدن كأمانة والأخذ بالأسباب باستشارة الأطباء المختصين مع الدعاء. ويمكنك طلب «دعاء الشفاء» لقراءة أدعية القرآن الكريم.'),
    social: t(
      'May Allah put warmth and barakah in your relationships! I am only a Quran assistant, and the Quran does not prescribe specific worldly gifts, outfits, or social scripts. Still, in Islamic etiquette and culture (adab), whatever is chosen with sincere goodwill, cleanliness, modesty, gentle words, and thoughtfulness—without extravagance (israf)—brings beauty and harmony. Ask me anytime if you would like Quranic verses on kindness, generosity, or good character!',
      'আল্লাহ আপনার সম্পর্ক ও আচরণে বরকত ও সৌন্দর্য দান করুন! আমি শুধু একটি কুরআন সহকারী—কুরআনে নির্দিষ্ট উপহার, পোশাক বা সামাজিক কথোপকথনের তালিকা নেই। তবে ইসলামী আদব ও সংস্কৃতিতে আন্তরিক সদিচ্ছা, পরিচ্ছন্নতা, শালীনতা, কোমল ভাষা এবং অপচয়মুক্ত আন্তরিকতাই সবচেয়ে সুন্দর। সদাচরণ, উদারতা বা উত্তম চরিত্র নিয়ে কুরআনের আয়াত জানতে চাইলে বলবেন!',
      'بارك الله في علاقاتك وودّك! أنا فقط مساعد للقرآن، ولا يحدد القرآن هدايا أو ملابس أو عبارات اجتماعية بعينها؛ غير أن الأدب الإسلامي يقوم على حسن النية والنظافة والحشمة والكلمة الطيبة والهدية اللطيفة بلا إسراف. اسألني متى شئت عن آيات الإحسان والأخلاق الحسنة!'),
  } satisfies Record<GentleFallbackKind, T>,
  domain: {
    ecommerce_support: t(
      'With respect, I am only a Quran assistant, not an online store or customer-service desk, so I cannot track orders, process returns, or manage billing accounts. Whenever you would like to read verses, duas, or facts from the Quran, I am glad to help.',
      'বিনয়ের সাথে জানাই, আমি শুধু একটি কুরআন সহকারী—কোনো অনলাইন শপ বা কাস্টমার সাপোর্ট নই, তাই অর্ডার ট্র্যাকিং, রিফান্ড বা অ্যাকাউন্ট সংক্রান্ত কাজ করতে পারি না। তবে কুরআনের আয়াত, দোয়া বা তথ্য জানতে চাইলে সানন্দে সাহায্য করব।',
      'بكل احترام، أنا فقط مساعد للقرآن ولست خدمة عملاء أو متجرًا إلكترونيًا، فلا أستطيع تتبّع الطلبات أو معالجة المدفوعات. يسعدني مساعدتك في آيات القرآن وأدعيته متى شئت.'),
    cooking_food: t(
      'I am only a Quran assistant, so I cannot provide cooking recipes, baking substitutes, or nutrition plans. Remember to begin your meals with Bismillah, and feel free to ask me about anything in the Quran!',
      'আমি শুধু একটি কুরআন সহকারী—তাই রান্নার রেসিপি বা পুষ্টি তালিকা দিতে পারি না। বিসমিল্লাহ বলে খাবার শুরু করুন, আর কুরআন থেকে কিছু জানতে চাইলে নির্দ্বিধায় জিজ্ঞেস করুন!',
      'أنا فقط مساعد للقرآن، لذا لا أقدّم وصفات الطبخ أو خطط التغذية. ابدأ طعامك ببسم الله، واسألني ما شئت من القرآن الكريم!'),
    home_diy: t(
      'I am only a Quran assistant, so I cannot give household cleaning, repair, pet-training, or DIY instructions. However, I would be happy to share Quranic verses, surahs, or supplications whenever you wish.',
      'আমি শুধু একটি কুরআন সহকারী—তাই ঘরের কাজ, মেরামত বা দৈনন্দিন টিপস দিতে পারি না। তবে কুরআনের আয়াত, সূরা বা দোয়া জানতে চাইলে আনন্দের সাথে দেখাব।',
      'أنا فقط مساعد للقرآن، لذا لا أقدّم إرشادات التنظيف أو الصيانة المنزلية. يسعدني عرض آيات القرآن وسوره وأدعيته متى أردت.'),
    health_fitness: t(
      'I am only a Quran assistant, so I cannot give workout routines, medical advice, or fitness plans—please consult a qualified health professional for those. If you wish, you can ask me for "dua for health" or comforting verses from the Quran.',
      'আমি শুধু একটি কুরআন সহকারী—তাই ব্যায়ামের নিয়ম বা চিকিৎসা সংক্রান্ত পরামর্শ দিতে পারি না; এজন্য অনুগ্রহ করে বিশেষজ্ঞ চিকিৎসকের পরামর্শ নিন। চাইলে "সুস্থতার দোয়া" বা সান্ত্বনার আয়াত জানতে পারেন।',
      'أنا فقط مساعد للقرآن، فلا أقدّم برامج رياضية أو استشارات طبية—يرجى مراجعة المختصين لذلك. ويمكنك سؤالي عن «دعاء الشفاء» من القرآن الكريم.'),
    tech_coding: t(
      'I am only a Quran assistant, so I cannot debug software, write code, troubleshoot devices, or edit documents. Whenever you would like to look up a surah, verse, topic, or Quranic count, I am right here.',
      'আমি শুধু একটি কুরআন সহকারী—তাই কোডিং, প্রযুক্তিগত সমস্যা সমাধান বা লেখা সম্পাদনার কাজ করতে পারি না। তবে কুরআনের সূরা, আয়াত বা বিষয় খুঁজতে আমি সবসময় প্রস্তুত।',
      'أنا فقط مساعد للقرآن، فلا أستطيع كتابة الأكواد أو إصلاح الأعطال التقنية أو تحرير النصوص. يسعدني مساعدتك في البحث في القرآن الكريم.'),
    business_finance: t(
      'I am only a Quran assistant, so I cannot give career coaching, resume templates, or financial investment advice. If you would like to read what the Quran says about honest trade, trust in Allah (rizq), or charity, feel free to ask!',
      'আমি শুধু একটি কুরআন সহকারী—তাই ক্যারিয়ার, সিভি বা বিনিয়োগের পরামর্শ দিতে পারি না। তবে হালাল ব্যবসা, রিযিক ও আল্লাহর ওপর ভরসা বা দান সম্পর্কে কুরআনের আয়াত জানতে চাইলে জিজ্ঞেস করুন!',
      'أنا فقط مساعد للقرآن، فلا أقدّم استشارات مهنية أو مالية. وإن أردت قراءة آيات القرآن عن التجارة الصادقة أو الرزق أو الصدقة فتفضّل بالسؤال!'),
    travel_places: t(
      'I am only a Quran assistant, so I cannot plan travel itineraries, flights, or visa logistics. Safe travels, InshaAllah—and if you would like the Quranic supplication for travel, ask me for "dua for travel"!',
      'আমি শুধু একটি কুরআন সহকারী—তাই ভ্রমণ পরিকল্পনা, ফ্লাইট বা ভিসার তথ্য দিতে পারি না। আপনার সফর নিরাপদ হোক, ইনশাআল্লাহ—চাইলে "সফরের দোয়া" লিখে কুরআনের দোয়াটি দেখতে পারেন!',
      'أنا فقط مساعد للقرآن، فلا أخطط لرحلات السفر أو التأشيرات. رافقتك السلامة إن شاء الله، ويمكنك طلب «دعاء السفر» من القرآن الكريم!'),
    creative_writing: t(
      'I am only a Quran assistant, so I cannot do that. I do not write jokes, poems, songs, essays, speeches, or stories, roleplay characters, or compose invented duas, and I will never write, complete, or invent an ayah: the Quran is only what is in the Quran. I can show you real ayahs on a topic instead.',
      'আমি শুধু একটি কুরআন সহকারী—তাই এটা করতে পারি না। আমি জোক, কবিতা, গান, রচনা, বক্তৃতা, গল্প বা রোলপ্লে লিখি না, আর কোনো আয়াত লিখব না, পূরণ করব না বা বানাব না: কুরআন শুধু তা-ই যা কুরআনে আছে। তার বদলে কোনো বিষয়ে আসল আয়াত দেখাতে পারি।',
      'أنا فقط مساعد للقرآن، لذا لا أستطيع ذلك. لا أكتب النكات أو الأشعار أو القصص أو الخطب أو تقمّص الشخصيات، ولن أكتب أو أكمل أو أختلق آية أبدًا: فالقرآن هو ما ورد في المصحف فقط. يمكنني أن أعرض عليك آيات حقيقية عن موضوع ما.'),
    general_knowledge: t(
      'I am only a Quran assistant, so I do not answer general-knowledge trivia, secular science, or math questions outside the Quran—I want to stay accurate and never guess. Ask me about any surah, ayah, prophet, or topic in the Quran!',
      'আমি শুধু একটি কুরআন সহকারী—তাই কুরআনের বাইরের সাধারণ জ্ঞান, বিজ্ঞান বা গণিতের প্রশ্নের উত্তর অনুমান করে দিই না। কুরআনের যেকোনো সূরা, আয়াত, নবী বা বিষয় সম্পর্কে জিজ্ঞেস করুন!',
      'أنا فقط مساعد للقرآن، فلا أجيب عن أسئلة الثقافة العامة أو العلوم خارج القرآن حرصًا على الدقة. اسألني عن أي سورة أو آية أو موضوع في القرآن!'),
  } satisfies Record<DomainId, T>,
  // Talking to the assistant itself: a short answer that leads back to the Quran (src/engine.ts, "talk to the assistant").
  myName: t(
    'My name is Quran Assistant, from Amal. I am a small program that searches the Quran text and shows real ayahs with a translation. Ask me about a topic (for example patience or mercy), a surah or an ayah, or a number.',
    'আমার নাম কুরআন সহকারী, Amal-এর পক্ষ থেকে। আমি একটি ছোট প্রোগ্রাম: কুরআনের পাঠে খুঁজে আসল আয়াত অনুবাদসহ দেখাই। কোনো বিষয় (যেমন ধৈর্য বা রহমত), কোনো সূরা বা আয়াত, কিংবা কোনো সংখ্যা জিজ্ঞেস করুন।',
    'اسمي مساعد القرآن، من Amal. أنا برنامج صغير يبحث في نص القرآن ويعرض آيات حقيقية مع ترجمة. اسألني عن موضوع (مثل الصبر أو الرحمة) أو سورة أو آية أو عدد.'),
  personal: t(
    'I am a computer program, not a person: I have no age, faith, feelings or favourite things of my own, and I do not pray. What I can do is show you what the Quran says, for example "ayahs about prayer" or "ayahs about patience".',
    'আমি একটি কম্পিউটার প্রোগ্রাম, মানুষ নই: আমার নিজের বয়স, ধর্মবিশ্বাস, অনুভূতি বা পছন্দের কিছু নেই, আর আমি নামাজ পড়ি না। আমি যা পারি তা হলো কুরআন কী বলে তা দেখানো, যেমন "নামাজ নিয়ে আয়াত" বা "ধৈর্য নিয়ে আয়াত"।',
    'أنا برنامج حاسوبي ولست إنسانًا: ليس لي عمر ولا دين ولا مشاعر ولا أشياء مفضلة، ولا أصلي. ما أستطيعه هو أن أعرض لك ما يقوله القرآن، مثل "آيات عن الصلاة" أو "آيات عن الصبر".'),
  compliment: t(
    'Thank you, that is kind of you! Ask me anything about the Quran.',
    'ধন্যবাদ, আপনার কথায় খুশি হলাম! কুরআন সম্পর্কে যা ইচ্ছা জিজ্ঞেস করুন।',
    'شكرًا، هذا لطف منك! اسألني ما شئت عن القرآن.'),
  chat: t(
    'With respect, I am only a Quran assistant, so I cannot chat casually about everything, tell jokes, or give personal opinions. However, I am glad to share ayahs on a topic, a surah or reference, the story of a prophet, or numbers from the Quran. Type "help" to see examples.',
    'বিনয়ের সাথে জানাই, আমি শুধু একটি কুরআন সহকারী—তাই সব বিষয়ে সাধারণ আড্ডা, কৌতুক বা ব্যক্তিগত মতামত দিতে পারি না। তবে আমি সানন্দে কোনো বিষয়ে কুরআনের আয়াত, সূরা বা আয়াত নম্বর, নবীদের কাহিনী কিংবা কুরআনের নানা তথ্য দেখাতে পারি। উদাহরণ দেখতে "সাহায্য" লিখুন।',
    'بكل احترام، أنا فقط مساعد للقرآن، فلا أستطيع الدردشة في كل موضوع أو إلقاء النكات أو إبداء آراء شخصية. يسعدني أن أعرض لك آيات عن موضوع، أو سورة أو آية، أو قصة نبي، أو أرقامًا عن القرآن. اكتب "مساعدة" لترى أمثلة.'),
  thanks: t('You are welcome! Ask me anything else about the Quran.', 'আপনাকেও ধন্যবাদ! কুরআন সম্পর্কে আরও কিছু জানতে চাইলে জিজ্ঞেস করুন।', 'عفوًا! اسألني عن أي شيء آخر في القرآن.'),
  // "What is this chatbot about?": what it is, what to ask (every quoted example is answered: test/terms.test.ts),
  // what it does not do. A link to /terms comes with it.
  about: t(
    'I am Quran Assistant from Amal, a free study tool for the Quran. I search the Arabic text of the whole Quran (6236 ayahs) and show real ayahs with the English translation (Saheeh International) and the Bengali translation (Dr. Abu Bakr Muhammad Zakaria), and I count things in the text. No AI writes my answers: every ayah comes from the published text and every sentence was written by people.\nYou can ask me for example:\n• a surah or an ayah: "Surah Yasin", "2:255", then "show more" or "next ayah"\n• a topic: "patience", "ayahs about prayer", "dua for parents"\n• the story of a prophet: "story of Yusuf"\n• numbers: "how many ayahs are in Al-Baqarah?", "which prophets are mentioned in the Quran?", "how many times is Musa mentioned?"\n• an explanation: "explain 2:255" (the translators\' own notes, word for word)\nI understand English, Bengali (also Banglish) and Arabic, and you can also ask by voice (🎤).\nI am not a religious authority: I give no rulings, hadith or tafsir of my own; for those, please ask a qualified scholar. The Terms & privacy page has the details.',
    'আমি Amal-এর কুরআন সহকারী, কুরআন পড়া ও জানার একটি ফ্রি সহায়ক। আমি পুরো কুরআনের (৬২৩৬টি আয়াত) আরবি পাঠে খুঁজে আসল আয়াত দেখাই, সঙ্গে ইংরেজি (সহীহ ইন্টারন্যাশনাল) ও বাংলা (ড. আবু বকর মুহাম্মাদ যাকারিয়া) অনুবাদ, আর পাঠের নানা কিছু গুনে বলি। কোনো AI আমার উত্তর লেখে না: প্রতিটি আয়াত প্রকাশিত পাঠ থেকে আসে, প্রতিটি বাক্য মানুষের লেখা।\nযেমন জিজ্ঞেস করতে পারেন:\n• সূরা বা আয়াত: "সূরা ইয়াসিন", "2:255", তারপর "আরও দেখাও" বা "পরের আয়াত"\n• বিষয়: "ধৈর্য নিয়ে আয়াত", "নামাজ নিয়ে আয়াত"\n• নবীর কাহিনী: "ইউসুফ নবীর কাহিনী"\n• সংখ্যা: "সূরা বাকারায় কয়টি আয়াত?", "কুরআনে কতজন নবীর নাম আছে?", "কুরআনে মূসা নবীর নাম কতবার এসেছে?"\n• ব্যাখ্যা: "2:255 এর ব্যাখ্যা" (অনুবাদকের নিজের টীকা, হুবহু)\nআমি ইংরেজি, বাংলা (বাংলিশও) ও আরবি বুঝি, আর 🎤 দিয়ে বলেও জিজ্ঞেস করা যায়।\nআমি কোনো ধর্মীয় কর্তৃপক্ষ নই: নিজে থেকে ফতোয়া, হাদীস বা তাফসীর দিই না; সেজন্য একজন যোগ্য আলেমকে জিজ্ঞেস করুন। বিস্তারিত শর্তাবলী ও গোপনীয়তার পাতায়।',
    'أنا مساعد القرآن من Amal، أداة مجانية لدراسة القرآن. أبحث في النص العربي للقرآن كله (6236 آية) وأعرض آيات حقيقية مع الترجمة الإنجليزية (صحيح إنترناشيونال) والترجمة البنغالية (د. أبو بكر محمد زكريا)، وأعدّ أشياء في النص. لا يكتب أجوبتي أي ذكاء اصطناعي: كل آية من النص المنشور وكل جملة كتبها بشر.\nيمكنك أن تسأل مثلًا:\n• سورة أو آية: "سورة يس"، "2:255"، ثم "المزيد" أو "الآية التالية"\n• موضوع: "آيات عن الصبر"\n• قصة نبي: "قصة يوسف"\n• أرقام: "كم آية في سورة البقرة؟"، "ما الأنبياء المذكورون في القرآن؟"، "كم مرة ذكر اسم موسى في القرآن"\n• شرح: "شرح 2:255" (ملاحظات المترجم نفسه بنصها)\nأفهم الإنجليزية والبنغالية والعربية، ويمكنك السؤال بالصوت أيضًا (🎤).\nلست مرجعًا دينيًا: لا أفتي ولا أنقل حديثًا ولا أفسّر من عندي؛ لذلك اسأل عالمًا مؤهلًا. التفاصيل في صفحة الشروط والخصوصية.'),
  // "What are your terms?", "do you store my questions?": the short version; the link to /terms comes with it.
  termsShort: t(
    'In short: this assistant is a free study tool, not a religious authority. The text of your questions is not saved; there are no accounts, no saved chats and no ads. To understand a follow-up, your browser sends the last three questions and answers with a new question, and they are used for that answer only. The server log keeps only the kind of answer, the language, the number of ayahs, the time and the length of a question. Voice is turned into text by your browser (Chrome and Edge use Google\'s or Microsoft\'s speech service for that). The Terms & privacy page has the details.',
    'সংক্ষেপে: এই সহকারী একটি ফ্রি শেখার সহায়ক, কোনো ধর্মীয় কর্তৃপক্ষ নয়। আপনার প্রশ্নের লেখা সংরক্ষণ করা হয় না; কোনো অ্যাকাউন্ট নেই, চ্যাট জমা থাকে না, বিজ্ঞাপনও নেই। পরের প্রশ্ন বুঝতে আপনার ব্রাউজার নতুন প্রশ্নের সঙ্গে আগের তিনটি প্রশ্ন ও উত্তর পাঠায়; সেগুলো শুধু ওই উত্তরের জন্য ব্যবহার হয়। সার্ভারের লগে থাকে শুধু উত্তরের ধরন, ভাষা, আয়াতের সংখ্যা, সময় আর প্রশ্নের দৈর্ঘ্য। কণ্ঠস্বরকে লেখায় রূপ দেয় আপনার ব্রাউজার (Chrome ও Edge এর জন্য Google বা Microsoft-এর সেবা ব্যবহার করে)। বিস্তারিত শর্তাবলী ও গোপনীয়তার পাতায়।',
    'باختصار: هذا المساعد أداة مجانية للدراسة، وليس مرجعًا دينيًا. لا يُحفظ نص أسئلتك؛ لا حسابات ولا محادثات محفوظة ولا إعلانات. لفهم سؤال متابعة يرسل متصفحك آخر ثلاثة أسئلة وأجوبة مع السؤال الجديد، وتُستعمل لذلك الجواب فقط. لا يحفظ سجل الخادم إلا نوع الجواب واللغة وعدد الآيات والوقت وطول السؤال. يحوّل متصفحك الصوت إلى نص (يستعمل Chrome وEdge خدمة Google أو Microsoft لذلك). التفاصيل في صفحة الشروط والخصوصية.'),
  termsLink: t('Terms & privacy', 'শর্তাবলী ও গোপনীয়তা', 'الشروط والخصوصية'),
};

/**
 * The tappable suggestions under an answer (src/engine.ts, `suggest`). Each one is a question the assistant answers:
 * test/suggestions.test.ts asks every one of them after a sample question and checks that it works.
 */
export const SUGGEST = {
  starters: { en: ['Ayat al-Kursi', 'ayahs about patience', 'story of Yusuf'], bn: ['আয়াতুল কুরসি', 'ধৈর্য নিয়ে আয়াত', 'ইউসুফ নবীর কাহিনী'], ar: ['آية الكرسي', 'آيات عن الصبر', 'قصة يوسف'] } as Record<Lang, string[]>,
  facts: {
    en: ['how many animals are mentioned in the Quran?', 'which prophets are mentioned in the Quran?', 'what is the most used word in the Quran?', 'how many sajdah ayahs are in the Quran?'],
    bn: ['কুরআনে কয়টি প্রাণীর নাম আছে?', 'কুরআনে কতজন নবীর নাম আছে?', 'কুরআনে সবচেয়ে বেশি ব্যবহৃত শব্দ কোনটি?', 'কুরআনে কয়টি সিজদার আয়াত আছে?'],
    ar: ['كم حيوانا ذكر في القرآن؟', 'ما الأنبياء المذكورون في القرآن؟', 'ما أكثر كلمة تكررت في القرآن؟', 'كم عدد آيات السجدة في القرآن؟'],
  } as Record<Lang, string[]>,
  more: t('show more', 'আরও দেখাও', 'المزيد'),
  nextAyah: t('next ayah', 'পরের আয়াত', 'الآية التالية'),
  nextSurah: t('next surah', 'পরের সূরা', 'السورة التالية'),
  explain: (ref: string): T => t(`explain ${ref}`, `${ref} এর ব্যাখ্যা`, `شرح ${ref}`),
  inEnglish: t('in English', 'ইংরেজিতে', 'بالإنجليزية'),
  inBengali: t('in Bengali', 'বাংলায়', 'بالبنغالية'),
  arabicOnly: t('only Arabic', 'শুধু আরবি', 'بالعربية فقط'),
};

export const STAT_TEXT = {
  neighbor: (name: string, dir: 'after' | 'before', other: string, no: number): T => t(
    `${dir === 'after' ? 'After' : 'Before'} Surah ${name} comes Surah ${no}, ${other}.`,
    `সূরা ${name}-এর ${dir === 'after' ? 'পরের' : 'আগের'} সূরা ${bd(no)}, ${other}।`,
    `${dir === 'after' ? 'بعد' : 'قبل'} سورة ${name} تأتي سورة ${no}، ${other}.`),
  noNeighbor: (name: string, dir: 'after' | 'before'): T => t(
    `Surah ${name} is the ${dir === 'after' ? 'last' : 'first'} surah, so there is none ${dir} it.`,
    `সূরা ${name} ${dir === 'after' ? 'শেষ' : 'প্রথম'} সূরা, তাই এর ${dir === 'after' ? 'পরে' : 'আগে'} কোনো সূরা নেই।`,
    `سورة ${name} هي ${dir === 'after' ? 'الأخيرة' : 'الأولى'}، فلا سورة ${dir === 'after' ? 'بعدها' : 'قبلها'}.`),
  longestAyah: (ref: string, words: number): T => t(
    `The longest ayah is ${ref} (${words} words in the Arabic text used here).`,
    `সবচেয়ে দীর্ঘ আয়াত ${ref} (এখানকার আরবি পাঠে ${bd(words)}টি শব্দ)।`,
    `أطول آية هي ${ref} (${words} كلمة في النص العربي المستخدم هنا).`),
  shortestAyah: t(
    'By letter count in the Tanzil text, the shortest ayahs are two-letter opening ayahs (Huruf al-Muqatta\'at): 20:1 (طه), 36:1 (يسٓ), and حمٓ in 40:1–46:1. Among single-word ayahs that are not disconnected letters, Surah Ar-Rahmaan 55:64 (مُدْهَامَّتَانِ — "Dark green [in color]") is widely cited.',
    'তানযিলের আরবি পাঠে অক্ষর সংখ্যার দিক থেকে সবচেয়ে ছোট আয়াতগুলো হলো দুই অক্ষরের হুরুফে মুকাত্তাআত: 20:1 (طه), 36:1 (يسٓ) এবং 40:1–46:1 (حمٓ)। আর বিচ্ছিন্ন অক্ষর বাদে এক শব্দের আয়াত হিসেবে সূরা রহমানের 55:64 (مُدْهَامَّتَانِ — "ঘন সবুজ") প্রসিদ্ধ।',
    'من حيث عدد الحروف في نص تنزيل، أقصر الآيات هي الحروف المقطعة ذات الحرفين: 20:1 (طه) و36:1 (يسٓ) و(حمٓ) في 40:1–46:1. ومن غير الحروف المقطعة تُذكر آية الكلمة الواحدة في سورة الرحمن 55:64 (مُدْهَامَّتَانِ).'),
  noBismillah: t(
    'Surah 9, At-Tawba (التوبة), is the only surah in the Quran that does not begin with Bismillah.',
    'সূরা ৯, আত-তাওবা (التوبة) কুরআনের একমাত্র সূরা যার শুরুতে বিসমিল্লাহ নেই।',
    'سورة التوبة (رقم 9) هي السورة الوحيدة في القرآن التي لا تبدأ بالبسملة.'),
  twoBismillahs: t(
    'Surah 27, An-Naml (النمل), contains Bismillah twice: once at its opening, and once inside ayah 27:30 (in Sulaiman\'s letter, shown below).',
    'সূরা ২৭, আন-নামল (النمل)-এ দুইবার বিসমিল্লাহ আছে: একবার সূরার শুরুতে এবং আরেকবার 27:30 নম্বর আয়াতের ভেতরে (সুলাইমান আ.-এর চিঠিতে, নিচে দেখানো হলো)।',
    'سورة النمل (رقم 27) وردت فيها البسملة مرتين: مرة في بدايتها ومرة في الآية 27:30 (في كتاب سليمان، معروضة أدناه).'),
  firstLastSurah: (which: 'first' | 'last', no: number, name: string, ar: string, ayahs: number, type: string): T => which === 'first'
    ? t(`The first surah of the Quran is Surah ${no}, ${name} (${ar}) — ${ayahs} ayahs, ${type}.`, `কুরআনের প্রথম সূরা হলো সূরা ${bd(no)}, ${name} (${ar}) — ${bd(ayahs)}টি আয়াত, ${type}।`, `أول سورة في القرآن هي سورة ${ar} (رقم ${no}) — ${ayahs} آيات، ${type}.`)
    : t(`The last surah of the Quran is Surah ${no}, ${name} (${ar}) — ${ayahs} ayahs, ${type}.`, `কুরআনের শেষ সূরা হলো সূরা ${bd(no)}, ${name} (${ar}) — ${bd(ayahs)}টি আয়াত, ${type}।`, `آخر سورة في القرآن هي سورة ${ar} (رقم ${no}) — ${ayahs} آيات، ${type}.`),
  surahWordCount: (name: string, words: number, letters: number): T => t(
    `Surah ${name} has about ${words} words and ${letters} letters in the Arabic text used here (Tanzil simple-clean). Counts differ slightly across mushaf scripts and counting rules.`,
    `এখানে ব্যবহৃত আরবি পাঠে (তানযিল) সূরা ${name}-এ প্রায় ${bd(words)}টি শব্দ এবং ${bd(letters)}টি হরফ আছে। মুসহাফ ও গোনার পদ্ধতিভেদে সংখ্যা সামান্য ভিন্ন হতে পারে।`,
    `في سورة ${name} نحو ${words} كلمة و${letters} حرفًا في النص العربي المستخدم هنا (تنزيل). وقد تختلف الأعداد قليلًا باختلاف الرسم وطريقة العدّ.`),
  juzSurahs: (n: number, count: number, first: string, last: string): T => t(
    `Juz (para) ${n} contains parts or all of ${count} ${count === 1 ? 'surah' : 'surahs'} (from ${first} to ${last}).`,
    `${bd(n)} নম্বর পারায় (জুয) মোট ${bd(count)}টি সূরা রয়েছে (${first} থেকে ${last} পর্যন্ত)।`,
    `يحتوي الجزء ${n} على ${count} سورة (من ${first} إلى ${last}).`),
  surahNamedWoman: t(
    'Surah 19, Maryam (مريم — 98 ayahs, Meccan), is the only surah in the Quran named after a woman (Maryam, mother of Prophet Isa).',
    'সূরা ১৯, মারইয়াম (مريم — ৯৮টি আয়াত, মক্কী) কুরআনের একমাত্র সূরা যা একজন নারীর নামে নামকরণ করা হয়েছে (নবী ঈসা আ.-এর মাতা মারইয়াম)।',
    'سورة مريم (رقم 19، 98 آية، مكية) هي السورة الوحيدة في القرآن المسمّاة باسم امرأة (مريم أم عيسى عليهما السلام).'),
  surahsNamedProphets: t(
    'Six surahs in the Quran are named after prophets: 10 Yunus, 11 Hud, 12 Yusuf, 14 Ibrahim, 47 Muhammad, and 71 Nooh. (Surah 19 Maryam is named after Maryam, and Surah 31 Luqman after Luqman.)',
    'কুরআনের ৬টি সূরা নবীদের নামে নামকরণ করা হয়েছে: ১০ ইউনুস, ১১ হূদ, ১২ ইউসুফ, ১৪ ইবরাহীম, ৪৭ মুহাম্মাদ এবং ৭১ নূহ। (এছাড়া সূরা ১৯ মারইয়াম এবং সূরা ৩১ লুকমান নামে রয়েছে।)',
    'ست سور في القرآن مسمّاة بأسماء أنبياء: 10 يونس، 11 هود، 12 يوسف، 14 إبراهيم، 47 محمد، و71 نوح. (وتوجد أيضًا سورة مريم 19 وسورة لقمان 31).'),
  surahAllahEveryAyah: (count: number): T => t(
    `Surah 58, Al-Mujaadila (المجادلة — ${count} ayahs, Medinan), is the only surah in the Quran in which the name Allah (الله) appears in every single ayah.`,
    `সূরা ৫৮, আল-মুজাদালাহ (المجادلة — ${bd(count)}টি আয়াত, মাদানী) কুরআনের একমাত্র সূরা যার প্রতিটি আয়াতে "আল্লাহ" (الله) নামটি রয়েছে।`,
    `سورة المجادلة (رقم 58، ${count} آية، مدنية) هي السورة الوحيدة في القرآن التي ورد فيها لفظ الجلالة «الله» في كل آية منها.`),
  // Additional verified structural & factual answers (from data/quran.json; scholar review advised for wording)
  surahsNamedAnimals: t(
    "Six surahs in the Quran are named after animals: 2 Al-Baqara (The Cow), 6 Al-An'aam (The Cattle), 16 An-Nahl (The Bee), 27 An-Naml (The Ant), 29 Al-Ankaboot (The Spider), and 105 Al-Fil (The Elephant).",
    'কুরআনের ৬টি সূরা প্রাণীদের নামে নামকরণ করা হয়েছে: ২ আল-বাকারা (গাভী/গরু), ৬ আল-আনআম (গবাদি পশু), ১৬ আন-নাহল (মৌমাছি), ২৭ আন-নামল (পিঁপড়া), ২৯ আল-আনকাবুত (মাকড়সা) এবং ১০৫ আল-ফীল (হাতি)।',
    'ست سور في القرآن مسمّاة بأسماء حيوانات: 2 البقرة، 6 الأنعام، 16 النحل، 27 النمل، 29 العنكبوت، و105 الفيل.'),
  surahOpeningList: (labelEn: string, labelBn: string, labelAr: string, count: number, list: string, extraEn = '', extraBn = '', extraAr = ''): T => t(
    `${count} surahs begin with ${labelEn}: ${list}.${extraEn ? ' ' + extraEn : ''}`,
    `${labelBn} দিয়ে ${bd(count)}টি সূরা শুরু হয়েছে: ${list}।${extraBn ? ' ' + extraBn : ''}`,
    `تبدأ ${count} سور بـ${labelAr}: ${list}.${extraAr ? ' ' + extraAr : ''}`),
  sahabiZayd: t(
    'Zayd (Zayd ibn Harithah) is the only Companion (Sahabi) of Prophet Muhammad mentioned explicitly by personal name in the Quran, in Surah Al-Ahzaab (33:37, shown below). Abu Bakr is referred to in 9:40 as the companion in the cave without his personal name.',
    'সাহাবীদের মধ্যে একমাত্র যায়েদ ইবনে হারিসা (রা.)-এর নাম সরাসরি কুরআনে উল্লেখ এসেছে—সূরা আহযাবের ৩৩:৩৭ নম্বর আয়াতে (নিচে দেখানো হলো)। আবু বকর (রা.)-কে ৯:৪০ আয়াতে "দুইজনের দ্বিতীয়জন / সাথী" হিসেবে উল্লেখ করা হয়েছে, তবে নাম ছাড়াই।',
    'زيد بن حارثة رضي الله عنه هو الصحابي الوحيد المذكور باسمه صراحةً في القرآن الكريم، وذلك في سورة الأحزاب (33:37، معروضة أدناه). أما أبو بكر رضي الله عنه فذُكر بوصفه صاحبه في الغار في (9:40) دون التصريح باسمه.'),
  angelsNamed: t(
    'Five angels are explicitly mentioned by name in the Quran text: Jibril (Gabriel — 2:97, 2:98, 66:4), Mikail (Michael — 2:98), Harut and Marut (2:102), and Malik (the keeper of Hell — 43:77). The Angel of Death is mentioned by title in 32:11 rather than by personal name; other angel names (such as Israfil) come from Hadith.',
    'কুরআনের পাঠে ৫ জন ফেরেশতার নাম সরাসরি উল্লেখ আছে: জিবরীল (2:97, 2:98, 66:4), মীকাইল (2:98), হারূত ও মারূত (2:102) এবং মালিক (জাহান্নামের প্রহরী, 43:77)। মৃত্যুর ফেরেশতা (32:11) উপাধিতে উল্লিখিত হয়েছেন; অন্যান্য ফেরেশতার নাম (যেমন ইসরাফীল) হাদীস থেকে জানা যায়।',
    'وردت أسماء خمسة ملائكة صراحةً في القرآن: جبريل (2:97، 2:98، 66:4)، وميكال (2:98)، وهاروت وماروت (2:102)، ومالك خازن النار (43:77). وذُكر ملك الموت بصفته في (32:11)، وتُعرف أسماء أخرى من السنة.'),
  monthNamed: t(
    'Ramadan is the only month explicitly mentioned by name in the Quran, in Surah Al-Baqara (2:185). Surah At-Tawba (9:36) states that the number of months with Allah is twelve lunar months, four of which are sacred.',
    'পবিত্র কুরআনে একমাত্র "রমজান" মাসের নাম সরাসরি উল্লেখ এসেছে—সূরা বাকারা (2:185)-এ। সূরা তাওবা (9:36)-এ বলা হয়েছে, আল্লাহর বিধানে মাস ১২টি, যার মধ্যে ৪টি সম্মানিত মাস।',
    'شهر رمضان هو الشهر الوحيد المذكور باسمه صراحةً في القرآن الكريم، في سورة البقرة (2:185). وتذكر سورة التوبة (9:36) أن عدة الشهور عند الله اثنا عشر شهرًا منها أربعة حرم.'),
  dayNamed: t(
    'Among days of the week, two are explicitly named in the Quran: Al-Jumu\'ah (Friday, 62:9) and As-Sabt (the Sabbath / Saturday, e.g. 2:65, 4:47, 4:154, 7:163, 16:124).',
    'সপ্তাহের দিনগুলোর মধ্যে কুরআনে দুটি দিনের নাম সরাসরি এসেছে: জুমুআ (শুক্রবার, 62:9) এবং সাবত (শনিবার, যেমন 2:65, 4:154, 7:163)।',
    'من أيام الأسبوع ذُكر يومان صراحةً في القرآن: يوم الجمعة (62:9) والسبت (مثل 2:65، 4:154، 7:163، 16:124).'),
  mosquesNamed: t(
    'Two mosques are explicitly named by proper name in the Quran: Al-Masjid al-Haram in Makkah (mentioned 15 times, e.g. 2:144, 17:1) and Al-Masjid al-Aqsa in Jerusalem (17:1). In addition, 9:108 describes "a mosque founded on righteousness from the first day" (identified in Seerah/tafsir with Quba) and 9:107 mentions a mosque built for harm without giving those names.',
    'কুরআনে দুটি মসজিদের নাম সরাসরি উল্লেখ আছে: মক্কার মসজিদুল হারাম (১৫ বার, যেমন 2:144, 17:1) এবং জেরুজালেমের মসজিদুল আকসা (17:1)। এ ছাড়া 9:108-এ "প্রথম দিন থেকেই তাকওয়ার ওপর প্রতিষ্ঠিত মসজিদ"-এর বর্ণনা এবং 9:107-এ ক্ষতির উদ্দেশ্যে নির্মিত মসজিদের উল্লেখ আছে, তবে নাম উল্লেখ ছাড়াই।',
    'ذُكر مسجدان باسميهما صراحةً في القرآن: المسجد الحرام (15 مرة، مثل 2:144 و17:1) والمسجد الأقصى (17:1). كما وُصف في (9:108) مسجد أُسّس على التقوى، وفي (9:107) مسجد الضرار دون تسميتهما.'),
  revelationYears: t(
    'The Quran text itself does not state an exact number of years for its revelation; it describes being revealed gradually in stages (17:106, 25:32). Historical accounts of the ~23-year revelation period come from Seerah and Hadith; please ask a qualified scholar for historical details.',
    'কুরআনের মূল পাঠে নাজিলের নির্দিষ্ট বছর-সংখ্যা উল্লেখ নেই; তবে কুরআন যে ধাপে ধাপে ধীরে ধীরে নাজিল হয়েছে তা 17:106 ও 25:32 আয়াতে বলা হয়েছে। প্রায় ২৩ বছরে নাজিল হওয়ার ঐতিহাসিক বিবরণ সীরাত ও হাদীস থেকে জানা যায়; বিস্তারিত জানতে একজন যোগ্য আলেমকে জিজ্ঞেস করুন।',
    'لا يذكر نص القرآن عدد سنوات نزوله، وإنما يبيّن أنه نُزِّل مفرَّقًا على مراحل (17:106، 25:32). وتُعرف مدة النزول التاريخية من السيرة والحديث؛ يُرجى سؤال عالم مؤهل.'),
  mostMentionedProphet: (
    top: { name: T; times: number; ayahs: number },
    next: Array<{ name: T; times: number }>,
    surah: { tr: string; ar: string } | null,
  ): T => t(
    `In the Quran text${surah ? ` of Surah ${surah.tr}` : ''}, the most-mentioned prophet is ${top.name.en} — ${top.times} times in ${top.ayahs} ayahs (using this app's Arabic+English name counter). Next: ${next.map((x) => `${x.name.en} (${x.times})`).join(', ')}.`,
    `${surah ? `সূরা ${surah.tr}-এ` : 'কুরআনে'} সবচেয়ে বেশি উল্লেখিত নবীর নাম ${top.name.bn} — ${bd(top.ayahs)}টি আয়াতে মোট ${bd(top.times)} বার (আরবি ও ইংরেজি নাম মিলিয়ে গোনা হয়েছে)। এরপর: ${next.map((x) => `${x.name.bn} (${bd(x.times)})`).join(', ')}।`,
    `أكثر الأنبياء ذكرًا بالاسم في ${surah ? `سورة ${surah.ar}` : 'القرآن'} هو ${top.name.ar} — ${arTimes(top.times)} في ${arAyahs(top.ayahs)}. يليه: ${next.map((x) => `${x.name.ar} (${x.times})`).join('، ')}.`),
  mostMentionedAnimal: (
    top: { name: T; times: number; ayahs: number },
    next: Array<{ name: T; times: number }>,
    surah: { tr: string; ar: string } | null,
  ): T => t(
    `Among named animal kinds in the Quran text${surah ? ` of Surah ${surah.tr}` : ''}, the most frequently mentioned is the ${top.name.en} — ${top.times} times in ${top.ayahs} ayahs (excluding general terms like cattle/livestock, using this app's Arabic+English counter). Next: ${next.map((x) => `${x.name.en} (${x.times})`).join(', ')}.`,
    `${surah ? `সূরা ${surah.tr}-এ` : 'কুরআনে'} নির্দিষ্টভাবে নাম উল্লেখ থাকা প্রাণীদের মধ্যে সবচেয়ে বেশি এসেছে ${top.name.bn} — ${bd(top.ayahs)}টি আয়াতে মোট ${bd(top.times)} বার ("গবাদি পশু"-র মতো সাধারণ শব্দ বাদে)। এরপর: ${next.map((x) => `${x.name.bn} (${bd(x.times)})`).join(', ')}।`,
    `أكثر الحيوانات المسمّاة ذكرًا في ${surah ? `سورة ${surah.ar}` : 'القرآن'} هو ${top.name.ar} — ${arTimes(top.times)} في ${arAyahs(top.ayahs)}. يليه: ${next.map((x) => `${x.name.ar} (${x.times})`).join('، ')}.`),
  surahsByMeaningList: (query: string, itemsEn: string, itemsBn: string, itemsAr: string): T => t(
    `Surahs matching "${query}": ${itemsEn}.`,
    `"${query}" অর্থ বা নামের সাথে মিলেছে এমন সূরা: ${itemsBn}।`,
    `السور المطابقة لـ«${query}»: ${itemsAr}.`),
  manzils: t(
    'The Quran is traditionally divided into 7 manzils (roughly equal portions for completing recitation in one week). Manzil markings are reading divisions in printed mushafs and are not stored in the ayah dataset used here.',
    'সাত দিনে পুরো কুরআন খতম করার সুবিধার্থে ঐতিহ্যগতভাবে কুরআনকে ৭টি মনযিলে ভাগ করা হয়েছে। মনযিল মূলত মুসহাফে পাঠের সুবিধার বিভাজন, যা এখানকার মূল আয়াত-ডেটায় আলাদাভাবে সংরক্ষিত নেই।',
    'يُقسَّم القرآن تقليديًا إلى 7 منازل لتسهيل ختمه في أسبوع. والمنازل تقسيم قرائي في المصاحف وليست مخزّنة كبيانات منفصلة هنا.'),
  rukus: t(
    'Many printed mushafs (especially South Asian / Indo-Pak editions) divide the Quran into 558 rukus (thematic sections), while some editions count 540. Ruku markings are editorial reading divisions and are not stored in the Tanzil dataset used here.',
    'দক্ষিণ এশিয়ার প্রচলিত মুসহাফগুলোতে কুরআনে সাধারণত ৫৫৮টি রুকু (বিষয়ভিত্তিক অনুচ্ছেদ) চিহ্নিত থাকে (কিছু মুসহাফে ৫৪০টি)। রুকু মূলত পাঠের সুবিধার বিভাজন, যা এখানকার তানযিল ডেটায় আলাদাভাবে সংরক্ষিত নেই।',
    'تُقسِّم كثير من المصاحف المطبوعة (خاصة في شبه القارة الهندية) القرآن إلى 558 ركوعًا (مقاطع موضوعية)، وتذكر بعض الطبعات 540. والركوع تقسيم قرائي غير مخزّن في بيانات تنزيل المستخدمة هنا.'),
  // The sajdah places: the NUMBER and the places come from Tanzil's data (15). Why other counts exist (15, 14, 11, and which
  // places they differ on) is from fiqh sources: fiqh.islamonline.net ("سجود التلاوة: الحكم والمواضع") and binbaz.org.sa
  // fatwa 12469. It names the places of disagreement and does NOT say which count is right (that would be a ruling).
  // HAVE THIS CHECKED by a person with religious knowledge. Tanzil also marks 4 places "obligatory": that follows one
  // school's ruling, so it is never shown.
  sajdaCount: (n: number): T => t(
    `The list of the Tanzil project marks ${n} places of prostration (sajdah) in the Quran. Scholars count them differently: 15, 14 or 11, mainly because of the second sajdah of Surah Al-Hajj (22:77), the sajdah of Surah Sad (38:24) and the three in the short surahs near the end (53:62, 84:21, 96:19). I do not decide which count is right: please ask a qualified scholar.`,
    `তানযিল প্রকল্পের তালিকায় কুরআনে ${bd(n)}টি সিজদার স্থান চিহ্নিত আছে। আলেমগণ ভিন্নভাবে গোনেন: ১৫, ১৪ বা ১১টি; মতভেদ মূলত সূরা হজ্জের দ্বিতীয় সিজদা (22:77), সূরা সোয়াদের সিজদা (38:24) এবং শেষের দিকের ছোট সূরাগুলোর তিনটি সিজদা (53:62, 84:21, 96:19) নিয়ে। কোন গণনা সঠিক তা আমি নির্ধারণ করি না: অনুগ্রহ করে একজন যোগ্য আলেমকে জিজ্ঞেস করুন।`,
    `تُحدِّد قائمة مشروع تنزيل ${n} موضعًا للسجود في القرآن. ويختلف العلماء في عددها: 15 أو 14 أو 11، وأكثر الخلاف في السجدة الثانية من سورة الحج (22:77) وسجدة سورة ص (38:24) والسجدات الثلاث في المفصّل (53:62، 84:21، 96:19). لا أحكم أيّ العدد أصحّ: يرجى سؤال عالم مؤهل.`),
  sajdaList: t(
    'The sajdah ayahs (list of the Tanzil project, 15 places). Scholars count them differently (15, 14 or 11): ask "how many sajdah ayahs?" to see where they differ.',
    'সিজদার আয়াতগুলো (তানযিল প্রকল্পের তালিকা, ১৫টি স্থান)। আলেমগণ ভিন্নভাবে গোনেন (১৫, ১৪ বা ১১টি): কোথায় মতভেদ জানতে জিজ্ঞেস করুন "কয়টি সিজদার আয়াত?"।',
    'آيات السجدة (قائمة مشروع تنزيل، 15 موضعًا). ويختلف العلماء في عددها (15 أو 14 أو 11): اسأل "كم آية سجدة؟" لترى مواضع الخلاف.'),
  pages: (n: number): T => t(`The Quran has ${n} pages in the Madani mushaf (data of the Tanzil project).`, `মাদানী মুসহাফে কুরআনের ${bd(n)}টি পৃষ্ঠা আছে (তানযিল প্রকল্পের তথ্য)।`, `في المصحف المدني ${n} صفحة (بيانات مشروع تنزيل).`),
  hizb: (h: number, q: number): T => t(`The Quran has ${h} hizb (${q} quarters of a hizb).`, `কুরআনে ${bd(h)}টি হিযব (${bd(q)}টি হিযবের চতুর্থাংশ) আছে।`, `في القرآن ${h} حزبًا (${q} ربعًا).`),
  juzAyahs: (n: number, count: number): T => t(`Juz ${n} has ${count} ayahs.`, `${bd(n)} নম্বর পারায় ${bd(count)}টি আয়াত আছে।`, `الجزء ${n} فيه ${count} آية.`),
  wordCount: (words: number, letters: number): T => t(
    `The Arabic text used here has about ${words} words and ${letters} letters. Counts differ between sources and ways of counting.`,
    `এখানে ব্যবহৃত আরবি পাঠে প্রায় ${bd(words)}টি শব্দ ও ${bd(letters)}টি হরফ আছে। উৎস ও গোনার পদ্ধতিভেদে সংখ্যা ভিন্ন হয়।`,
    `في النص العربي المستخدم هنا نحو ${words} كلمة و${letters} حرفًا. تختلف الأعداد بحسب المصدر وطريقة العدّ.`),
  surahList: (n: number, list: string): T => t(`The ${n} surahs: ${list}.`, `${bd(n)}টি সূরা: ${list}।`, `السور (${n}): ${list}.`),
  typeList: (type: 'meccan' | 'medinan', n: number, list: string): T => t(
    `The ${n} ${type === 'meccan' ? 'Meccan' : 'Medinan'} surahs: ${list}.`,
    `${bd(n)}টি ${type === 'meccan' ? 'মক্কী' : 'মাদানী'} সূরা: ${list}।`,
    `السور ${type === 'meccan' ? 'المكية' : 'المدنية'} (${n}): ${list}.`),
  juzCount: t('The Quran has 30 juz (para).', 'কুরআনে ৩০টি পারা (জুয) আছে।', 'في القرآن 30 جزءًا.'),
  surahFacts: (name: string, no: number, meaning: string, n: number, type: string, juz: number): T => t(
    `Surah ${name} (number ${no}, "${meaning}") has ${n} ayahs. It is ${type} and begins in juz ${juz}.`,
    `সূরা ${name} (ক্রমিক ${bd(no)}, অর্থ "${meaning}")-তে ${bd(n)}টি আয়াত আছে। এটি ${type} সূরা এবং ${bd(juz)} নম্বর পারায় শুরু হয়েছে।`,
    `سورة ${name} (رقمها ${no}، معناها "${meaning}") فيها ${n} آية. هي ${type} وتبدأ في الجزء ${juz}.`),
  surahCount: (name: string, n: number, type: string): T => t(
    `Surah ${name} has ${n} ayahs (${type}).`, `সূরা ${name}-তে ${bd(n)}টি আয়াত আছে (${type})।`, `سورة ${name} فيها ${n} آية (${type}).`),
  extreme: (which: 'most' | 'fewest', names: string, n: number): T => t(
    `The surah${names.includes(',') ? 's' : ''} with the ${which === 'most' ? 'most' : 'fewest'} ayahs: ${names} (${n} ayahs${names.includes(',') ? ' each' : ''}).`,
    `${which === 'most' ? 'সবচেয়ে বেশি' : 'সবচেয়ে কম'} আয়াত যে সূরায়: ${names} (${bd(n)}টি আয়াত)।`,
    `السورة ${which === 'most' ? 'الأطول' : 'الأقصر'}: ${names} (${n} آية).`),
  revelation: (m: number, d: number, ma: number, da: number): T => t(
    `There are ${m} Meccan surahs (${ma} ayahs) and ${d} Medinan surahs (${da} ayahs), according to the Tanzil chapter data.`,
    `তানযিলের তথ্য অনুযায়ী মক্কী সূরা ${bd(m)}টি (${bd(ma)}টি আয়াত) এবং মাদানী সূরা ${bd(d)}টি (${bd(da)}টি আয়াত)।`,
    `حسب بيانات تنزيل: ${m} سورة مكية (${ma} آية) و${d} سورة مدنية (${da} آية).`),
  totals: (s: number, a: number): T => t(`The Quran has ${s} surahs and ${a} ayahs.`, `কুরআনে ${bd(s)}টি সূরা এবং ${bd(a)}টি আয়াত আছে।`, `في القرآن ${s} سورة و${a} آية.`),
  word: (w: string, total: number, ayahs: number, src: string): T => t(
    `The word "${w}" appears ${total} times in ${ayahs} ayahs (${src}). Only this exact word form is counted, not other forms of the word.`,
    `"${w}" শব্দটি ${bd(ayahs)}টি আয়াতে মোট ${bd(total)} বার এসেছে (${src})। শুধু এই হুবহু রূপটি গোনা হয়েছে, শব্দের অন্য রূপ নয়।`,
    `وردت الكلمة "${w}" ${total} مرة في ${ayahs} آية (${src}). يُحتسب هذا الشكل بالضبط فقط.`),
  type: (type: 'meccan' | 'medinan'): T => type === 'meccan' ? t('Meccan', 'মক্কী', 'مكية') : t('Medinan', 'মাদানী', 'مدنية'),
  /** The animals named in the Quran (or in one surah), counted from the text by the rule in src/animals.ts. */
  /** `surah`: its name in Latin letters (English and Bengali sentences) and in Arabic (Arabic sentences), or null for the whole Quran. */
  animals: (n: number, names: string, surahName: { tr: string; ar: string } | null): T => {
    const surah = surahName?.tr ?? null, sAr = surahName?.ar ?? '';
    const how = t(
      'How this is counted: an animal counts when its name is in the Arabic of an ayah and also in its English translation (Saheeh International); each kind is counted once (a calf with the cow, a ewe with the sheep, a she-camel with the camel); general words such as birds, livestock and creatures are not counted. Other lists count in other ways, so they can give another number. The ayahs for each animal are listed below.',
      'গোনার নিয়ম: কোনো আয়াতের আরবি পাঠে এবং তার ইংরেজি অনুবাদেও (সহীহ ইন্টারন্যাশনাল) প্রাণীটির নাম থাকলে তা গোনা হয়েছে; প্রতিটি প্রাণী একবার গোনা হয়েছে (বাছুর গরুর সাথে, মাদি ভেড়া ভেড়ার সাথে, উটনী উটের সাথে); পাখি, গবাদি পশু, জীবজন্তুর মতো সাধারণ শব্দ গোনা হয়নি। অন্য তালিকা অন্যভাবে গোনে, তাই সংখ্যা ভিন্ন হতে পারে। প্রতিটি প্রাণীর আয়াত নিচে দেওয়া হলো।',
      'طريقة العدّ: يُعدّ الحيوان إذا ورد اسمه في النص العربي للآية وفي ترجمتها الإنجليزية أيضًا (صحيح إنترناشيونال)؛ ويُعدّ كل نوع مرة واحدة (العجل مع البقرة، والنعجة مع الضأن، والناقة مع الإبل)؛ ولا تُعدّ الكلمات العامة كالطير والأنعام والدواب. تعدّ قوائم أخرى بطرق أخرى فقد تختلف أرقامها. آيات كل حيوان مذكورة أدناه.');
    // نوع is masculine: نوعًا واحدًا, نوعين, 3-10 أنواع, 11 and more نوعًا
    const arKinds = n === 1 ? 'نوعًا واحدًا' : n === 2 ? 'نوعين' : n <= 10 ? `${n} أنواع` : `${n} نوعًا`;
    const head = surah === null
      ? t(`The Quran names ${n} kinds of animal: ${names}.`, `কুরআনে ${bd(n)} প্রকার প্রাণীর নাম আছে: ${names}।`, `يذكر القرآن ${arKinds} من الحيوانات بأسمائها: ${names}.`)
      : n === 0
        ? t(`I found no animal named in Surah ${surah}.`, `সূরা ${surah}-এ কোনো প্রাণীর নাম পাইনি।`, `لم أجد حيوانًا مذكورًا باسمه في سورة ${sAr}.`)
        : t(`Surah ${surah} names ${n} ${n === 1 ? 'kind' : 'kinds'} of animal: ${names}.`, `সূরা ${surah}-এ ${bd(n)} প্রকার প্রাণীর নাম আছে: ${names}।`, `تذكر سورة ${sAr} ${arKinds} من الحيوانات بأسمائها: ${names}.`);
    return t(`${head.en} ${how.en}`, `${head.bn} ${how.bn}`, `${head.ar} ${how.ar}`);
  },
  animalsMethod: 'Rule: the name is in the Arabic of the ayah AND in the Saheeh International translation of the same ayah. The list of kinds was made by hand and still has to be checked by a scholar.',
  /** "Which prophets are named in the Quran (in surah X)?": src/prophets.ts. The whole-Quran answer points to 40:78 (shown with it). */
  prophets: (n: number, names: string, surahName: { tr: string; ar: string } | null): T => {
    const surah = surahName?.tr ?? null, sAr = surahName?.ar ?? '';
    // نبي is masculine: نبيًا واحدًا, نبيين, 3-10 أنبياء, 11 and more نبيًا
    const arN = n === 1 ? 'نبيًا واحدًا' : n === 2 ? 'نبيين' : n <= 10 ? `${n} أنبياء` : `${n} نبيًا`;
    const head = surah === null
      ? t(`The Quran names ${n} prophets: ${names}.`, `কুরআনে ${bd(n)} জন নবীর নাম আছে: ${names}।`, `يذكر القرآن ${arN} بأسمائهم: ${names}.`)
      : n === 0
        ? t(`No prophet is named in Surah ${surah}.`, `সূরা ${surah}-এ কোনো নবীর নাম নেই।`, `لا يُذكر في سورة ${sAr} اسم نبي.`)
        : t(`Surah ${surah} names ${n} ${n === 1 ? 'prophet' : 'prophets'}: ${names}.`, `সূরা ${surah}-এ ${bd(n)} জন নবীর নাম আছে: ${names}।`, `تذكر سورة ${sAr} ${arN} بأسمائهم: ${names}.`);
    const notAll = surah === null
      ? t(' The Quran says that it has not told the stories of all the messengers (40:78, shown below).',
        ' কুরআনে বলা হয়েছে, সব রাসূলের কাহিনী এতে বলা হয়নি (40:78, নিচে দেওয়া হলো)।',
        ' ويذكر القرآن أنه لم يقصص أخبار الرسل كلهم (40:78، الآية أدناه).')
      : t('', '', '');
    const how = t(
      ' How this is counted: a name counts when it is in the Arabic of an ayah and also in its English translation (Saheeh International). The list of names was made by hand.',
      ' গোনার নিয়ম: কোনো আয়াতের আরবি পাঠে এবং তার ইংরেজি অনুবাদেও (সহীহ ইন্টারন্যাশনাল) নামটি থাকলে তা গোনা হয়েছে। নামের তালিকা হাতে তৈরি।',
      ' طريقة العدّ: يُعدّ الاسم إذا ورد في النص العربي للآية وفي ترجمتها الإنجليزية أيضًا (صحيح إنترناشيونال). قائمة الأسماء مُعدّة يدويًا.');
    return t(head.en + notAll.en + how.en, head.bn + notAll.bn + how.bn, head.ar + notAll.ar + how.ar);
  },
  /** "How many times is Musa mentioned (in surah X)?": src/prophets.ts. */
  prophetMentions: (items: Array<{ name: Record<Lang, string>; times: number; ayahs: number }>, surahName: { tr: string; ar: string } | null, shown: number, total: number): T => {
    const surah = surahName?.tr ?? null, sAr = surahName?.ar ?? '';
    const one = (x: (typeof items)[number]): T => x.ayahs === 0
      ? t(`The name ${x.name.en} is not in Surah ${surah}.`, `সূরা ${surah}-এ ${x.name.bn} নামটি নেই।`, `لم يرد اسم ${x.name.ar} في سورة ${sAr}.`)
      : t(
        `The name ${x.name.en} is in the Arabic text${surah ? ` of Surah ${surah}` : ''} ${enN(x.times, 'time', 'times')}, in ${enN(x.ayahs, 'ayah', 'ayahs')}.`,
        `${surah ? `সূরা ${surah}-এ` : 'কুরআনে'} ${x.name.bn} নামটি ${bd(x.ayahs)}টি আয়াতে মোট ${bd(x.times)} বার এসেছে।`,
        `ورد اسم ${x.name.ar} ${surah ? `في سورة ${sAr}` : 'في القرآن'} ${arTimes(x.times)} في ${arAyahs(x.ayahs)}.`);
    const how = t(
      'Counted in the Arabic text, with every spelling of the name (listed below), and only in ayahs whose English translation (Saheeh International) also has the name. A title such as "the Messiah" is not counted.',
      'আরবি পাঠে নামটির সব বানান (নিচে দেওয়া) গোনা হয়েছে, আর শুধু সেই আয়াতগুলো, যেগুলোর ইংরেজি অনুবাদেও (সহীহ ইন্টারন্যাশনাল) নামটি আছে। "মসীহ"-এর মতো উপাধি গোনা হয়নি।',
      'عُدّ في النص العربي بكل صور كتابة الاسم (مذكورة أدناه)، وفي الآيات التي يرد الاسم في ترجمتها الإنجليزية أيضًا (صحيح إنترناشيونال) فقط. لا تُعدّ الألقاب مثل "المسيح".');
    const first = shown > 0 && shown < total
      ? t(` Here are the first ${shown}.`, ` প্রথম ${bd(shown)}টি আয়াত দেখানো হলো।`, ` هذه أول ${shown} آيات.`)
      : t('', '', '');
    const join = (l: Lang) => `${items.map(one).map((h) => h[l]).join(' ')} ${how[l]}${first[l]}`;
    return t(join('en'), join('bn'), join('ar'));
  },
  /**
   * "What is the most used word in the Quran (in surah X)?": counted in the Arabic text by src/wordfreq.ts.
   * `most`: the most used form(s); `content`: the most used form(s) that are not small words; `allah`: the name with its
   * joined forms, when it is the most used content word; `next`: the content words after it.
   */
  wordFreq: (p: {
    surah: { tr: string; ar: string } | null; total: number;
    most: Array<{ word: string; n: number }>; content: Array<{ word: string; n: number }>;
    allah: { alone: number; all: number } | null; next: Array<{ word: string; n: number }>;
  }): T => {
    const arList = (l: Array<{ word: string }>) => l.map((w) => w.word).join('، ');
    const list = (l: Array<{ word: string }>) => l.map((w) => w.word).join(', ');
    const n1 = p.most[0]?.n ?? 0, n2 = p.content[0]?.n ?? 0;
    // the meaning of the most used word, for the common small words only (dictionary meanings: have them checked)
    const GLOSS: Record<string, { en: string; bn: string }> = {
      'من': { en: 'from, of', bn: 'থেকে' }, 'في': { en: 'in', bn: 'মধ্যে' }, 'ما': { en: 'what; not', bn: 'যা; না' },
      'لا': { en: 'no, not', bn: 'না' }, 'إن': { en: 'indeed', bn: 'নিশ্চয়' },
    };
    const g = p.most.length === 1 ? GLOSS[p.most[0].word] : undefined;
    const enHead = `In the Arabic text used here${p.surah ? `, in Surah ${p.surah.tr}` : ''} (${p.total} words), the most used ${p.most.length > 1 ? `words are ${list(p.most)}: ${n1} times each` : `word is ${list(p.most)}${g ? ` ("${g.en}")` : ''}: ${n1} times`}.`;
    const bnHead = `এখানে ব্যবহৃত আরবি পাঠে${p.surah ? ` সূরা ${p.surah.tr}-এ` : ''} (${bd(p.total)}টি শব্দ) সবচেয়ে বেশি ব্যবহৃত ${p.most.length > 1 ? `শব্দগুলো ${list(p.most)}: প্রতিটি ${bd(n1)} বার` : `শব্দ ${list(p.most)}${g ? ` ("${g.bn}")` : ''}: ${bd(n1)} বার`}।`;
    const arHead = `${p.most.length > 1 ? 'أكثر الكلمات استعمالًا' : 'أكثر كلمة استعمالًا'} في النص العربي المستخدم هنا${p.surah ? ` في سورة ${p.surah.ar}` : ''} (${arCount(p.total, 'كلمة', 'كلمتين', 'كلمات').replace(' واحدة', '')}) ${p.most.length > 1 ? `هي ${arList(p.most)}: ${arTimes(n1)} لكل منها` : `هي «${arList(p.most)}»: ${arTimes(n1)}`}.`;
    const sameAsMost = p.content.length === p.most.length && p.content.every((w, i) => w.word === p.most[i].word);
    const enContent = p.content.length === 0 || sameAsMost ? '' : ` Not counting small words (particles and pronouns such as من, في and ما), the most used ${p.content.length > 1 ? `words are ${list(p.content)}: ${n2} times each` : `word is ${list(p.content)}: ${n2} times`}.`;
    const bnContent = p.content.length === 0 || sameAsMost ? '' : ` ছোট শব্দগুলো (অব্যয় ও সর্বনাম, যেমন من, في, ما) বাদ দিলে সবচেয়ে বেশি ব্যবহৃত ${p.content.length > 1 ? `শব্দগুলো ${list(p.content)}: প্রতিটি ${bd(n2)} বার` : `শব্দ ${list(p.content)}: ${bd(n2)} বার`}।`;
    const arContent = p.content.length === 0 || sameAsMost ? '' : ` وبدون الكلمات الصغيرة (الحروف والضمائر مثل من وفي وما) ${p.content.length > 1 ? `فأكثرها ${arList(p.content)}: ${arTimes(n2)} لكل منها` : `فأكثرها «${arList(p.content)}»: ${arTimes(n2)}`}.`;
    const a = p.allah && p.allah.all > p.allah.alone ? p.allah : null;
    const enAllah = a ? ` With the forms that have a letter joined in front (والله, بالله, لله, تالله ...), the name Allah (الله) is there ${a.all} times.` : '';
    const bnAllah = a ? ` সামনে অক্ষর যুক্ত রূপগুলোসহ (والله, بالله, لله, تالله ...) আল্লাহ নামটি (الله) মোট ${bd(a.all)} বার এসেছে।` : '';
    const arAllah = a ? ` ومع الصيغ التي اتصل بها حرف (والله، بالله، لله، تالله...) ورد اسم الجلالة ${arTimes(a.all)}.` : '';
    const enNext = p.next.length ? ` Next come: ${p.next.map((w) => `${w.word} ${w.n}`).join(', ')}.` : '';
    const bnNext = p.next.length ? ` এরপর: ${p.next.map((w) => `${w.word} ${bd(w.n)}`).join(', ')}।` : '';
    const arNext = p.next.length ? ` ثم: ${p.next.map((w) => `${w.word} ${w.n}`).join('، ')}.` : '';
    const how = t(
      ' Each written form is counted on its own (الأرض and والأرض are counted apart), so other ways of counting give other numbers.',
      ' প্রতিটি লিখিত রূপ আলাদাভাবে গোনা হয়েছে (الأرض ও والأرض আলাদা), তাই অন্যভাবে গুনলে সংখ্যা ভিন্ন হয়।',
      ' تُعدّ كل صيغة مكتوبة وحدها (الأرض ووالأرض تُعدّان منفصلتين)، فتختلف الأرقام بطرق العدّ الأخرى.');
    return t(enHead + enContent + enAllah + enNext + how.en, bnHead + bnContent + bnAllah + bnNext + how.bn, arHead + arContent + arAllah + arNext + how.ar);
  },
  /** "How many times is Allah mentioned?": the name in the Arabic text, alone and with a letter joined in front (src/wordfreq.ts). */
  allahCount: (p: { surah: { tr: string; ar: string } | null; alone: number; all: number; forms: Array<{ word: string; n: number }>; allahumma: number }): T => {
    const joined = p.all - p.alone;
    const en = p.forms.map((w) => `${w.word} ${w.n}`).join(', ');
    const bn = p.forms.map((w) => `${w.word} ${bd(w.n)}`).join(', ');
    const ar = p.forms.map((w) => `${w.word} ${w.n}`).join('، ');
    return t(
      `The name Allah (الله) is in the Arabic text${p.surah ? ` of Surah ${p.surah.tr}` : ''} ${p.all} times: ${p.alone} times on its own${joined ? ` and ${joined} times with a letter joined in front (${en})` : ''}.${p.allahumma ? ` The word اللهم ("O Allah") is there ${p.allahumma} more times.` : ''} This is counted in the Arabic text used here. A count of the English word "Allah" in a translation is higher, for example because the translator also adds it in [brackets] to make the meaning clear.`,
      `আরবি পাঠে${p.surah ? ` সূরা ${p.surah.tr}-এ` : ''} আল্লাহ নামটি (الله) মোট ${bd(p.all)} বার এসেছে: এককভাবে ${bd(p.alone)} বার${joined ? `, আর সামনে কোনো অক্ষর যুক্ত হয়ে ${bd(joined)} বার (${bn})` : ''}।${p.allahumma ? ` এ ছাড়া اللهم ("হে আল্লাহ") এসেছে আরও ${bd(p.allahumma)} বার।` : ''} এটি এখানে ব্যবহৃত আরবি পাঠে গোনা হয়েছে। অনুবাদে ইংরেজি "Allah" শব্দটি গুনলে সংখ্যা বেশি হয়, যেমন অনুবাদক অর্থ স্পষ্ট করতে বন্ধনীতে [ ] তা যোগ করেন।`,
      `ورد اسم الجلالة «الله» في النص العربي${p.surah ? ` لسورة ${p.surah.ar}` : ''} ${arTimes(p.all)}: ${arTimes(p.alone)} وحده${joined ? `، و${arTimes(joined)} متصلًا بحرف قبله (${ar})` : ''}.${p.allahumma ? ` وورد «اللهم» ${arTimes(p.allahumma)} أخرى.` : ''} هذا العدّ في النص العربي المستخدم هنا. أما عدّ كلمة "Allah" في ترجمة إنجليزية فيعطي رقمًا أكبر، لأن المترجم يضيفها أحيانًا بين معقوفين [ ] لتوضيح المعنى.`);
  },
  /** "how many times is the cow mentioned?": one animal (or a few), counted from the text by the rule in src/animals.ts. */
  animalMentions: (items: Array<{ name: Record<Lang, string>; times: number; ayahs: number }>, surahName: { tr: string; ar: string } | null, shown: number, total: number): T => {
    const surah = surahName?.tr ?? null, sAr = surahName?.ar ?? '';
    const one = (x: (typeof items)[number]): T => x.ayahs === 0
      ? t(`The ${x.name.en} is not named in Surah ${surah}.`, `সূরা ${surah}-এ ${x.name.bn} উল্লেখ করা হয়নি।`, `لم يرد ذكر ${x.name.ar} في سورة ${sAr}.`)
      : t(
        `The ${x.name.en} is named ${enN(x.times, 'time', 'times')} in ${enN(x.ayahs, 'ayah', 'ayahs')} ${surah ? `of Surah ${surah}` : 'of the Quran'}.`,
        `${surah ? `সূরা ${surah}-এ` : 'কুরআনে'} ${x.name.bn} ${bd(x.ayahs)}টি আয়াতে মোট ${bd(x.times)} বার উল্লেখ করা হয়েছে।`,
        `ورد ذكر ${x.name.ar} ${surah ? `في سورة ${sAr}` : 'في القرآن'} ${arTimes(x.times)} في ${arAyahs(x.ayahs)}.`);
    const heads = items.map(one);
    const how = t(
      'Counted in the Arabic text, with all the Arabic words for it (listed below), and only in ayahs whose English translation (Saheeh International) also names it.',
      'আরবি পাঠে এর সব আরবি শব্দ (নিচে দেওয়া) গোনা হয়েছে, আর শুধু সেই আয়াতগুলো, যেগুলোর ইংরেজি অনুবাদেও (সহীহ ইন্টারন্যাশনাল) এর নাম আছে।',
      'عُدّ في النص العربي بكل ألفاظه (مذكورة أدناه)، وفي الآيات التي تذكره ترجمتها الإنجليزية أيضًا (صحيح إنترناشيونال) فقط.');
    const first = shown > 0 && shown < total
      ? t(` Here are the first ${shown}.`, ` প্রথম ${bd(shown)}টি আয়াত দেখানো হলো।`, ` هذه أول ${shown} آيات.`)
      : t('', '', '');
    const join = (l: Lang) => `${heads.map((h) => h[l]).join(' ')} ${how[l]}${first[l]}`;
    return t(join('en'), join('bn'), join('ar'));
  },
};
