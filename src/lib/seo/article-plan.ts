import type { SiteLocale } from "@/lib/content/languages";
import type { CourseKey } from "@/lib/pricing";

/**
 * What the academy's articles are about.
 *
 * Each topic belongs to ONE language and is written in it from the start, for
 * the families who search in it. The old generator wrote one English text and
 * stored it five times.
 *
 * "online quran classes uk" and its siblings are deliberately absent: the
 * country pages (/uk, /usa …) are for those, and an article on the same words
 * would compete with our own page.
 *
 * These were chosen by judgement, not from search volumes; nobody has given us
 * those yet. Once Search Console is connected, the weekly report adds topics
 * from what people really search, and those are written first.
 */
export interface ArticleTopic {
  /** The address of the article. Never change one that has been published. */
  slug: string;
  locale: SiteLocale;
  /** What the reader would type. */
  keyword: string;
  /** What the article must actually give them. */
  angle: string;
  course: CourseKey;
  /** Country page to link to, when the topic is about one place. */
  country?: (typeof COUNTRY_PATHS)[number];
  /** Written only in the months when people look for it, and then before the rest. */
  season?: "ramadan";
}

export const COUNTRY_PATHS = [
  "uk", "usa", "uae", "canada", "australia", "germany", "indonesia", "saudi",
] as const;

export const COURSE_SLUGS: Record<CourseKey, string> = {
  nazra: "nazra-quran",
  hifz: "hifz-quran",
  arabic: "arabic-language",
  aalim: "aalim-course",
};

export const ARTICLE_PLAN: ArticleTopic[] = [
  // ── Ramadan, one round of languages and then another ──────────────────────
  { slug: "ramadan-quran-plan-for-families", locale: "en", course: "nazra", season: "ramadan", keyword: "Ramadan Quran reading plan for families", angle: "Plans for a beginner, a slow reader and a fluent reader, in one home, with school and work." },
  { slug: "ramzan-mein-khatm-e-quran-ka-schedule", locale: "ur", course: "nazra", season: "ramadan", keyword: "رمضان میں قرآن ختم کرنے کا شیڈول", angle: "روز کتنے صفحے، ہر نماز کے ساتھ کتنا، نوکری اور گھر کے کام کے ساتھ، آہستہ پڑھنے والے کے لیے الگ ہدف، ناغہ ہو جائے تو کیا کریں۔" },
  { slug: "jadwal-khatm-quran-fi-ramadan", locale: "ar", course: "nazra", season: "ramadan", keyword: "جدول ختم القرآن في رمضان", angle: "كم صفحة في اليوم وبعد كل صلاة، خطة لمن يعمل، خطة أخف لمن يقرأ ببطء، ماذا يفعل من فاته يوم." },
  { slug: "finir-le-coran-pendant-le-ramadan", locale: "fr", course: "nazra", season: "ramadan", keyword: "finir le Coran pendant le Ramadan planning", angle: "Combien de pages par jour et après chaque prière, un plan pour ceux qui travaillent, un objectif plus doux pour un lecteur lent, que faire après un jour manqué." },
  { slug: "target-khatam-quran-di-bulan-ramadan", locale: "id", course: "nazra", season: "ramadan", keyword: "target khatam Al-Quran di bulan Ramadan", angle: "Berapa halaman per hari dan setiap selesai salat, rencana untuk yang bekerja, target ringan bagi yang masih pelan, cara mengejar hari yang terlewat." },
  { slug: "how-to-finish-the-quran-in-ramadan", locale: "en", course: "nazra", season: "ramadan", keyword: "how to finish the Quran in Ramadan", angle: "Pages per day and per prayer, a plan for a working adult, a kinder goal for a slow reader, catching up after a missed day. Say that reading less with care is no failure." },
  { slug: "ramzan-mein-bachon-ko-quran-ki-aadat", locale: "ur", course: "nazra", season: "ramadan", keyword: "رمضان میں بچوں کو قرآن کی عادت کیسے ڈالیں", angle: "عمر کے حساب سے چھوٹے ہدف، سحری اور افطار کے گرد معمول، اسکول کے دن، رمضان کے بعد عادت کیسے برقرار رہے۔" },
  { slug: "ramadan-lil-atfal-maa-al-quran", locale: "ar", course: "hifz", season: "ramadan", keyword: "تحفيظ الأطفال القرآن في رمضان", angle: "سور قصيرة مناسبة لكل عمر، وقت هادئ في يوم الصيام، التشجيع بلا ضغط، المحافظة على الحفظ بعد رمضان." },
  { slug: "ramadan-enfants-apprendre-coran", locale: "fr", course: "nazra", season: "ramadan", keyword: "apprendre le Coran aux enfants pendant le Ramadan", angle: "De petits objectifs selon l'âge, un moment calme avec l'école, encourager sans pression, garder l'habitude après l'Aïd." },
  { slug: "membiasakan-anak-mengaji-saat-ramadan", locale: "id", course: "nazra", season: "ramadan", keyword: "membiasakan anak mengaji di bulan Ramadan", angle: "Target kecil sesuai umur, waktu yang tenang sebelum berbuka atau setelah tarawih, sekolah, menjaga kebiasaan setelah Lebaran." },
  { slug: "start-learning-quran-in-ramadan", locale: "en", course: "nazra", season: "ramadan", keyword: "start learning to read Quran in Ramadan", angle: "For an adult who cannot read Arabic yet: what is realistic in 30 days, a 15 minute daily routine around fasting and work, listening and translation meanwhile, how to go on after Eid." },

  // ── English: UK, USA, Canada, Australia, UAE ──────────────────────────────
  { slug: "how-to-choose-online-quran-teacher-for-child", locale: "en", course: "nazra", keyword: "how to choose an online Quran teacher for my child", angle: "Questions to ask, warning signs, what to look for in the trial lesson, safeguarding on video calls. Useful to a parent whichever academy they pick." },
  { slug: "what-age-should-child-start-learning-quran", locale: "en", course: "nazra", keyword: "what age should a child start learning Quran", angle: "Signs of readiness rather than one number, what is realistic at 4, 6, 8 and 10, lesson length by age." },
  { slug: "how-long-does-it-take-to-learn-to-read-quran", locale: "en", course: "nazra", keyword: "how long does it take to learn to read Quran", angle: "Honest ranges for children and adults, what speeds it up, a sample month by month path from letters to fluent reading." },
  { slug: "learn-quran-as-adult-beginner", locale: "en", course: "nazra", keyword: "learn to read Quran as an adult beginner", angle: "Embarrassment, finding time around work, where to start if you know no Arabic letters, a 15 minute daily routine." },
  { slug: "cost-of-online-quran-classes-uk", locale: "en", course: "nazra", country: "uk", keyword: "how much do online Quran classes cost UK", angle: "What drives the price (one-to-one or group, days per week, teacher), our own prices stated plainly, how to compare fairly. Do not state other providers' prices." },
  { slug: "noorani-qaida-guide-for-parents", locale: "en", course: "nazra", keyword: "Noorani Qaida for kids", angle: "What it is, the order it teaches things in, how a parent who cannot read Arabic can still help, common mistakes." },
  { slug: "hifz-while-at-school", locale: "en", course: "hifz", keyword: "how to memorise Quran while going to school", angle: "A realistic weekday and weekend timetable, sabaq, sabqi and manzil explained simply, exam season, when to slow down." },
  { slug: "quran-classes-after-school-usa", locale: "en", course: "nazra", country: "usa", keyword: "after school Quran classes online USA", angle: "Fitting lessons around school across US time zones, weekend school versus one-to-one at home, a sample week." },
  { slug: "how-to-improve-tajweed-at-home", locale: "en", course: "nazra", keyword: "how to improve tajweed at home", angle: "The handful of mistakes most learners make, how to practise each one, recording yourself, why a teacher's ear still matters." },
  { slug: "child-not-interested-in-quran-class", locale: "en", course: "nazra", keyword: "my child does not want to go to Quran class", angle: "Kind, practical help for a tired parent: finding the reason, changing the routine, praise, when to change teacher. No guilt." },
  { slug: "online-quran-class-or-local-mosque", locale: "en", course: "nazra", keyword: "online Quran classes vs mosque classes", angle: "A fair comparison including what the mosque does better, and how families combine both." },
  { slug: "how-to-revise-hifz-and-not-forget", locale: "en", course: "hifz", keyword: "how to revise Quran after hifz", angle: "A revision cycle that survives work or university, how much per day, using prayer for revision, recovering weak juz." },
  { slug: "learn-arabic-to-understand-quran", locale: "en", course: "arabic", keyword: "learn Arabic to understand the Quran", angle: "What to learn first, how Quranic Arabic differs from spoken Arabic, a first 90 days plan." },
  { slug: "what-is-an-aalim-course", locale: "en", course: "aalim", keyword: "what is an Alim course", angle: "What is studied, how long, who it suits, how online differs from a residential darul uloom, questions to ask any provider about recognition." },
  { slug: "quran-learning-for-new-muslims", locale: "en", course: "nazra", keyword: "learn Quran for new Muslims", angle: "Gentle first steps, short surahs for prayer, using transliteration as a bridge and then leaving it." },
  { slug: "quran-classes-gulf-expat-families", locale: "en", course: "nazra", country: "uae", keyword: "Quran classes for kids Dubai", angle: "For expat families: timing around UAE school days, home tutor or online, continuity when you move country." },
  { slug: "help-child-memorise-short-surahs", locale: "en", course: "hifz", keyword: "how to help my child memorise short surahs", angle: "An order to learn them in, a five minute method, revision games, what to do when they mix verses." },
  { slug: "canada-muslim-kids-quran-at-home", locale: "en", course: "nazra", country: "canada", keyword: "online Quran teacher Canada for kids", angle: "Long distances to a mosque, winter, time zones from Vancouver to Halifax, setting up a study corner." },
  { slug: "australia-quran-lessons-time-zones", locale: "en", course: "nazra", country: "australia", keyword: "Quran tutor online Australia", angle: "Lesson times that work with AEST and AWST, before or after school, daylight saving, what to test in a trial." },

  // ── Urdu ──────────────────────────────────────────────────────────────────
  { slug: "bachon-ka-quran-kis-umar-mein", locale: "ur", course: "nazra", keyword: "بچوں کو قرآن پڑھانا کس عمر میں شروع کریں", angle: "تیاری کی علامتیں، ہر عمر کے لیے سبق کا دورانیہ، بیرون ملک رہنے والے والدین کی مشکلات۔" },
  { slug: "tajweed-ki-aam-ghaltiyan", locale: "ur", course: "nazra", keyword: "تجوید کی عام غلطیاں", angle: "ملتے جلتے حروف، مد، غنہ، ہر غلطی کی پہچان اور گھر پر مشق کا طریقہ۔" },
  { slug: "hifz-ki-dohrai-ka-tareeqa", locale: "ur", course: "hifz", keyword: "حفظ کی دہرائی کا بہترین طریقہ", angle: "سبق، سبقی، منزل کا عملی شیڈول، مصروف زندگی میں منزل برقرار رکھنا۔" },
  { slug: "baray-umar-mein-quran-seekhna", locale: "ur", course: "nazra", keyword: "بڑی عمر میں قرآن پڑھنا سیکھنا", angle: "جھجھک، وقت کی کمی، پہلا مہینہ کیسے گزاریں، روزانہ پندرہ منٹ کا معمول۔" },
  { slug: "bairoon-e-mulk-bachon-ki-deeni-taleem", locale: "ur", course: "nazra", keyword: "بیرون ملک بچوں کی دینی تعلیم", angle: "اردو کمزور ہونے کے باوجود قرآن سے تعلق، اسکول کے بعد کا شیڈول، گھر کا ماحول۔" },
  { slug: "online-quran-teacher-kaise-chunein", locale: "ur", course: "nazra", keyword: "آن لائن قرآن ٹیچر کیسے منتخب کریں", angle: "ٹرائل کلاس میں کیا دیکھیں، استاد سے کیا پوچھیں، بچوں کی حفاظت۔" },
  { slug: "dars-e-nizami-ghar-baithe", locale: "ur", course: "aalim", keyword: "گھر بیٹھے عالم کورس", angle: "کیا پڑھایا جاتا ہے، کتنا وقت، کس کے لیے مناسب، داخلے سے پہلے کون سے سوال پوچھیں۔" },
  { slug: "noorani-qaida-ghar-par", locale: "ur", course: "nazra", keyword: "نورانی قاعدہ گھر پر کیسے پڑھائیں", angle: "اسباق کی ترتیب، والدین کا کردار، عام غلطیاں، کب استاد ضروری ہے۔" },

  // ── Arabic ────────────────────────────────────────────────────────────────
  { slug: "tahfeez-quran-atfal-online", locale: "ar", course: "hifz", country: "saudi", keyword: "تحفيظ القرآن للأطفال عن بعد", angle: "كيف تختار الأسرة معلمًا، مدة الحصة المناسبة لكل عمر، دور الوالدين، ما الذي تلاحظه في الحصة التجريبية." },
  { slug: "muraja-at-hifz-jadwal", locale: "ar", course: "hifz", keyword: "جدول مراجعة القرآن للحافظ", angle: "جدول عملي للمراجعة اليومية والأسبوعية لمن لديه عمل أو دراسة، وعلاج المواضع الضعيفة." },
  { slug: "akhta-tajweed-shaia", locale: "ar", course: "nazra", keyword: "أخطاء التجويد الشائعة وكيفية تصحيحها", angle: "أخطاء المخارج والمدود والغنة، وطريقة التدرب على كل واحد منها في البيت." },
  { slug: "taleem-quran-abna-mughtaribeen", locale: "ar", course: "nazra", keyword: "تعليم القرآن لأبناء المغتربين", angle: "ضعف العربية عند الأبناء، تنظيم الوقت مع المدرسة الأجنبية، الجمع بين المسجد والتعلم من البيت." },
  { slug: "hifz-quran-lil-kibar", locale: "ar", course: "hifz", keyword: "حفظ القرآن للكبار", angle: "خطة واقعية للموظف، كم يحفظ يوميًا، كيف يثبت الحفظ، التعامل مع الانقطاع." },
  { slug: "taleem-arabia-lighair-natiqeen-atfal", locale: "ar", course: "arabic", keyword: "تعليم اللغة العربية للأطفال في الخارج", angle: "خطوات عملية للأسرة العربية في الغرب، القراءة قبل القواعد، أنشطة منزلية." },

  // ── French ────────────────────────────────────────────────────────────────
  { slug: "apprendre-lire-coran-adulte-debutant", locale: "fr", course: "nazra", keyword: "apprendre à lire le Coran adulte débutant", angle: "Par où commencer sans connaître l'alphabet arabe, une routine de 15 minutes, des délais honnêtes." },
  { slug: "a-quel-age-commencer-le-coran", locale: "fr", course: "nazra", keyword: "à quel âge apprendre le Coran à son enfant", angle: "Signes que l'enfant est prêt, durée des séances selon l'âge, éviter le dégoût." },
  { slug: "choisir-professeur-coran-en-ligne", locale: "fr", course: "nazra", keyword: "choisir un professeur de Coran en ligne", angle: "Questions à poser, sécurité des enfants en visio, ce qu'il faut observer pendant l'essai." },
  { slug: "memoriser-coran-methode", locale: "fr", course: "hifz", keyword: "méthode pour mémoriser le Coran", angle: "Nouvelle leçon, révision récente, révision ancienne : un planning réaliste avec l'école ou le travail." },
  { slug: "erreurs-tajwid-frequentes-francophones", locale: "fr", course: "nazra", keyword: "erreurs de tajwid fréquentes", angle: "Les lettres difficiles pour un francophone, comment s'exercer à chacune, pourquoi l'oreille d'un professeur reste nécessaire." },
  { slug: "apprendre-arabe-comprendre-coran", locale: "fr", course: "arabic", keyword: "apprendre l'arabe pour comprendre le Coran", angle: "Arabe coranique ou dialecte, quoi apprendre d'abord, plan de 90 jours." },
  { slug: "cours-coran-enfant-apres-ecole", locale: "fr", course: "nazra", keyword: "cours de Coran pour enfant en ligne", angle: "Organiser la semaine avec le mercredi et le week-end, mosquée ou maison, une semaine type." },

  // ── Indonesian ────────────────────────────────────────────────────────────
  { slug: "cara-memilih-guru-ngaji-online", locale: "id", course: "nazra", country: "indonesia", keyword: "cara memilih guru ngaji online untuk anak", angle: "Pertanyaan untuk calon guru, keamanan anak di kelas video, hal yang diperhatikan saat kelas percobaan." },
  { slug: "belajar-ngaji-dari-nol-dewasa", locale: "id", course: "nazra", keyword: "belajar ngaji dari nol untuk dewasa", angle: "Mengatasi rasa malu, langkah minggu pertama, rutinitas 15 menit, perkiraan waktu yang jujur." },
  { slug: "umur-berapa-anak-belajar-ngaji", locale: "id", course: "nazra", keyword: "umur berapa anak mulai belajar ngaji", angle: "Tanda anak siap, durasi belajar sesuai umur, cara agar anak tidak bosan." },
  { slug: "cara-murojaah-hafalan", locale: "id", course: "hifz", keyword: "cara murojaah hafalan Al-Quran", angle: "Jadwal harian dan mingguan, menjaga hafalan saat sekolah atau bekerja, memperbaiki juz yang lemah." },
  { slug: "kesalahan-tajwid-umum", locale: "id", course: "nazra", keyword: "kesalahan tajwid yang sering terjadi", angle: "Huruf yang sulit bagi penutur Indonesia, cara berlatih di rumah, kapan perlu guru." },
  { slug: "belajar-bahasa-arab-memahami-quran", locale: "id", course: "arabic", keyword: "belajar bahasa Arab untuk memahami Al-Quran", angle: "Apa yang dipelajari lebih dulu, rencana 90 hari, sumber kosakata yang sudah dikenal di bahasa Indonesia." },
  { slug: "anak-tidak-mau-ngaji", locale: "id", course: "nazra", keyword: "anak tidak mau mengaji", angle: "Mencari penyebab, mengubah rutinitas, pujian, kapan mengganti guru. Tanpa menyalahkan orang tua." },
];

/** English every other turn: it reaches five of the academy's markets. */
const TURNS: SiteLocale[] = ["en", "ur", "en", "ar", "en", "fr", "en", "id"];

/**
 * From about three months before Ramadan until its tenth day.
 *
 * Google needs weeks to show a new page, so an article written in Ramadan is
 * read by nobody that year. Asked of the Islamic calendar, so that no date has
 * to be changed here every year.
 */
export function isRamadanSeason(today: Date): boolean {
  const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
    month: "numeric",
    day: "numeric",
    timeZone: "UTC",
  }).formatToParts(today);
  const read = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const month = read("month");
  // Jumada al-Thani, Rajab, Shaban, and the start of Ramadan.
  return (month >= 6 && month <= 8) || (month === 9 && read("day") <= 10);
}

/**
 * The next article to write, or null when nothing is left for this time of year.
 *
 * In season the Ramadan topics go first, in the order they are listed, because
 * they are worth nothing late. Then `suggested`, which comes from real searches.
 */
export function pickNextTopic(
  usedSlugs: ReadonlySet<string>,
  suggested: ArticleTopic[],
  today = new Date()
): ArticleTopic | null {
  const left = ARTICLE_PLAN.filter((t) => !usedSlugs.has(t.slug));
  const seasonal = left.find((t) => t.season);
  if (seasonal && isRamadanSeason(today)) return seasonal;

  const fromSearch = suggested.find((t) => !usedSlugs.has(t.slug));
  if (fromSearch) return fromSearch;

  const anyTime = left.filter((t) => !t.season);
  if (anyTime.length === 0) return null;
  const turn = TURNS[(ARTICLE_PLAN.length - left.length) % TURNS.length];
  return anyTime.find((t) => t.locale === turn) ?? anyTime[0];
}

/**
 * Accept a topic suggested by the AI only if it could be written as it stands.
 * Anything malformed is dropped: it is a suggestion, not a request.
 */
export function cleanSuggestedTopics(input: unknown, usedSlugs: ReadonlySet<string>): ArticleTopic[] {
  if (!Array.isArray(input)) return [];
  const taken = new Set([...usedSlugs, ...ARTICLE_PLAN.map((t) => t.slug)]);
  const clean: ArticleTopic[] = [];
  for (const raw of input as Partial<ArticleTopic>[]) {
    if (
      typeof raw?.slug === "string" &&
      /^[a-z0-9]+(-[a-z0-9]+){1,11}$/.test(raw.slug) &&
      !taken.has(raw.slug) &&
      TURNS.includes(raw.locale as SiteLocale) &&
      typeof raw.keyword === "string" && raw.keyword.trim() &&
      typeof raw.angle === "string" && raw.angle.trim() &&
      raw.course !== undefined && raw.course in COURSE_SLUGS
    ) {
      taken.add(raw.slug);
      clean.push({
        slug: raw.slug,
        locale: raw.locale as SiteLocale,
        keyword: raw.keyword.trim(),
        angle: raw.angle.trim(),
        course: raw.course,
        ...(COUNTRY_PATHS.includes(raw.country as never) ? { country: raw.country } : {}),
      });
    }
  }
  return clean;
}
