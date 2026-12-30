import type { SiteLocale } from "@/lib/content/languages";
import type { CourseKey } from "@/lib/pricing";
import type { Question } from "./questions";

export interface CourseGuide {
  /** For search results. The fee sentence is added after it. */
  description: string;
  duration: string;
  /** What happens in one lesson, in order. */
  steps: string[];
  questions: Question[];
}

/**
 * What a parent asks before paying for a course, answered without promises:
 * no guaranteed finishing date, no recognition we do not hold.
 */
export const COURSE_GUIDES: Record<CourseKey, Record<SiteLocale, CourseGuide>> = {
  nazra: {
    en: {
      description: "Learn to read the Quran with tajweed, one to one with a live teacher. For children from about 5 and for adults. Planned for 3 to 6 months.",
      duration: "3 to 6 months",
      steps: [
        "The student reads the last lesson again. The teacher listens and stops at each mistake.",
        "The teacher reads a few new letters or lines, and the student repeats them until the sound is right.",
        "They agree what to practise before the next lesson. Parents can listen in and help.",
      ],
      questions: [
        { q: "What does the course start with?", a: "With single letters. The 30 lessons go from letters to joined letters, short vowels, tanween, long vowels, sukoon and tashdeed, and then to the first pages of the Quran. A student who already knows some of this starts further on." },
        { q: "How long until my child can read the Quran?", a: "The course is planned for 3 to 6 months, but children differ. Age, practice at home and the number of days a week all matter. After a few lessons the teacher can give you an honest estimate." },
        { q: "What age can a child start?", a: "From about 5. Whether your child can sit for a short lesson and repeat a sound matters more than the birthday. The free trial will show you." },
        { q: "I am an adult and cannot read a single letter. Can I start?", a: "Yes. The course begins with the letters, and because lessons are one to one, only your teacher hears your mistakes." },
      ],
    },
    ur: {
      description: "لائیو استاد سے ون ٹو ون تجوید کے ساتھ قرآن پڑھنا سیکھیں۔ تقریباً 5 سال کے بچوں سے بڑوں تک۔ اندازاً 3 سے 6 ماہ۔",
      duration: "3 سے 6 ماہ",
      steps: [
        "طالب علم پچھلا سبق دوبارہ پڑھتا ہے۔ استاد سنتے ہیں اور ہر غلطی پر روکتے ہیں۔",
        "استاد چند نئے حروف یا سطریں پڑھتے ہیں اور طالب علم آواز درست ہونے تک دہراتا ہے۔",
        "دونوں طے کرتے ہیں کہ اگلے سبق تک کیا مشق کرنی ہے۔ والدین سن سکتے ہیں اور مدد کر سکتے ہیں۔",
      ],
      questions: [
        { q: "کورس کہاں سے شروع ہوتا ہے؟", a: "مفرد حروف سے۔ 30 اسباق میں مفرد حروف، مرکب حروف، حرکات، تنوین، مد، جزم اور تشدید آتے ہیں، پھر قرآن کے ابتدائی صفحات۔ جسے کچھ آتا ہو وہ آگے سے شروع کرتا ہے۔" },
        { q: "بچہ کتنے عرصے میں قرآن پڑھنے لگے گا؟", a: "کورس 3 سے 6 ماہ کے لیے بنایا گیا ہے، مگر ہر بچہ مختلف ہے۔ عمر، گھر کی مشق اور ہفتے کے دن، سب کا اثر ہوتا ہے۔ چند اسباق کے بعد استاد آپ کو سچا اندازہ دے سکتے ہیں۔" },
        { q: "بچہ کس عمر میں شروع کر سکتا ہے؟", a: "تقریباً 5 سال سے۔ عمر سے زیادہ یہ دیکھیں کہ بچہ مختصر سبق کے لیے بیٹھ سکتا ہے اور آواز دہرا سکتا ہے یا نہیں۔ مفت ٹرائل میں خود پتا چل جائے گا۔" },
        { q: "میں بڑا ہوں اور ایک حرف بھی نہیں پڑھ سکتا، کیا شروع کر سکتا ہوں؟", a: "جی ہاں۔ کورس حروف سے شروع ہوتا ہے، اور سبق ون ٹو ون ہوتا ہے، اس لیے آپ کی غلطی صرف استاد سنتے ہیں۔" },
      ],
    },
    ar: {
      description: "تعلّم قراءة القرآن بالتجويد في دروس فردية مع معلم مباشر، للأطفال من نحو 5 سنوات وللكبار. مدة الدورة من 3 إلى 6 أشهر تقريبًا.",
      duration: "من 3 إلى 6 أشهر",
      steps: [
        "يعيد الطالب قراءة الدرس السابق، ويستمع المعلم ويقف عند كل خطأ.",
        "يقرأ المعلم حروفًا أو أسطرًا جديدة، ويكررها الطالب حتى يستقيم النطق.",
        "يتفقان على ما يُراجع قبل الدرس التالي، ويمكن للوالدين الاستماع والمساعدة.",
      ],
      questions: [
        { q: "بماذا تبدأ الدورة؟", a: "بالحروف المفردة. تنتقل الدروس الثلاثون من الحروف إلى الحروف المركبة، ثم الحركات والتنوين والمد والسكون والتشديد، ثم الصفحات الأولى من القرآن. ومن يعرف بعض ذلك يبدأ من موضع متقدم." },
        { q: "متى يستطيع طفلي قراءة القرآن؟", a: "الدورة معدّة لمدة 3 إلى 6 أشهر، لكن الأطفال يختلفون. للعمر والمراجعة في البيت وعدد الأيام في الأسبوع أثر كبير. وبعد بضعة دروس يستطيع المعلم أن يعطيك تقديرًا صادقًا." },
        { q: "في أي عمر يبدأ الطفل؟", a: "من نحو 5 سنوات. والأهم من العمر أن يستطيع الجلوس لدرس قصير وتكرار الصوت. التجربة المجانية ستبيّن لك ذلك." },
        { q: "أنا كبير ولا أعرف القراءة بالعربية. هل أستطيع البدء؟", a: "نعم. تبدأ الدورة من الحروف، والدرس فردي، فلا يسمع أخطاءك إلا معلمك." },
      ],
    },
    fr: {
      description: "Apprenez à lire le Coran avec le tajwid, en cours individuel avec un enseignant. Enfants dès 5 ans environ et adultes. Prévu pour 3 à 6 mois.",
      duration: "3 à 6 mois",
      steps: [
        "L'élève relit la leçon précédente. L'enseignant écoute et s'arrête à chaque erreur.",
        "L'enseignant lit quelques lettres ou lignes nouvelles, et l'élève les répète jusqu'à ce que le son soit juste.",
        "Ils décident ensemble de ce qu'il faut travailler avant le prochain cours. Les parents peuvent écouter et aider.",
      ],
      questions: [
        { q: "Par quoi commence le cours ?", a: "Par les lettres isolées. Les 30 leçons vont des lettres aux lettres liées, aux voyelles courtes, au tanwin, aux voyelles longues, au soukoun et à la chadda, puis aux premières pages du Coran. Un élève qui en connaît déjà une partie commence plus loin." },
        { q: "Combien de temps avant que mon enfant lise le Coran ?", a: "Le cours est prévu pour 3 à 6 mois, mais chaque enfant est différent. L'âge, l'entraînement à la maison et le nombre de jours par semaine comptent. Après quelques cours, l'enseignant pourra vous donner une estimation honnête." },
        { q: "À quel âge un enfant peut-il commencer ?", a: "Vers 5 ans. Plus que l'âge, il faut qu'il puisse rester assis pour un cours court et répéter un son. L'essai gratuit vous le montrera." },
        { q: "Je suis adulte et je ne connais aucune lettre. Puis-je commencer ?", a: "Oui. Le cours part des lettres et il est individuel : seul votre enseignant entend vos erreurs." },
      ],
    },
    id: {
      description: "Belajar membaca Al-Quran dengan tajwid, satu lawan satu dengan guru langsung. Untuk anak mulai sekitar 5 tahun dan dewasa. Dirancang 3 sampai 6 bulan.",
      duration: "3 sampai 6 bulan",
      steps: [
        "Murid membaca ulang pelajaran terakhir. Guru menyimak dan berhenti pada setiap kesalahan.",
        "Guru membacakan beberapa huruf atau baris baru, dan murid mengulang sampai bunyinya benar.",
        "Keduanya menentukan apa yang dilatih sebelum pelajaran berikutnya. Orang tua boleh ikut menyimak dan membantu.",
      ],
      questions: [
        { q: "Dari mana kursus ini dimulai?", a: "Dari huruf tunggal. Ada 30 pelajaran: huruf tunggal, huruf sambung, harakat, tanwin, mad, sukun, dan tasydid, lalu halaman-halaman awal Al-Quran. Murid yang sudah menguasai sebagian mulai lebih jauh." },
        { q: "Berapa lama sampai anak saya bisa membaca Al-Quran?", a: "Kursus ini dirancang 3 sampai 6 bulan, tetapi setiap anak berbeda. Usia, latihan di rumah, dan jumlah hari per minggu berpengaruh. Setelah beberapa pelajaran, guru bisa memberi perkiraan yang jujur." },
        { q: "Mulai usia berapa anak bisa belajar?", a: "Sekitar 5 tahun. Yang lebih penting dari usia adalah apakah anak bisa duduk untuk pelajaran singkat dan menirukan bunyi. Uji coba gratis akan memperlihatkannya." },
        { q: "Saya dewasa dan belum kenal satu huruf pun. Bisakah mulai?", a: "Bisa. Kursus dimulai dari huruf, dan karena satu lawan satu, hanya guru yang mendengar kesalahan Anda." },
      ],
    },
  },
  hifz: {
    en: {
      description: "Memorise the Quran with a live teacher five days a week, with a daily plan for new lines and revision. Planned for 2 to 4 years.",
      duration: "2 to 4 years",
      steps: [
        "Sabaq: the student recites the new lines learned since the last lesson.",
        "Sabqi: the pages of the last few days are recited, so that they settle.",
        "Manzil: a part memorised long ago is recited, so that it is not lost.",
        "The teacher hears the next lines read aloud and corrects them before they are memorised.",
      ],
      questions: [
        { q: "Must my child read well before starting Hifz?", a: "Yes. Lines memorised with a wrong sound are hard to correct later. If the reading is not ready, the teacher will tell you in the trial and suggest Nazra first." },
        { q: "How long does Hifz take?", a: "The course is planned for 2 to 4 years at five days a week. Steady revision decides more than speed: a student who learns less each day and keeps it finishes better than one who rushes and forgets." },
        { q: "Can my child do Hifz while at school?", a: "Yes, with a small daily portion at a fixed time. In exam weeks, keep the revision and pause the new lines. Tell the teacher the exam dates early." },
        { q: "Can we memorise only Juz Amma or a few surahs?", a: "Yes. Tell the teacher your goal in the trial. Short surahs for prayer are a good first goal for a young child or a busy adult." },
      ],
    },
    ur: {
      description: "لائیو استاد کے ساتھ ہفتے میں 5 دن قرآن حفظ کریں، نئے سبق اور دہرائی کے روزانہ شیڈول کے ساتھ۔ اندازاً 2 سے 4 سال۔",
      duration: "2 سے 4 سال",
      steps: [
        "سبق: طالب علم پچھلی کلاس کے بعد یاد کی ہوئی نئی سطریں سناتا ہے۔",
        "سبقی: پچھلے چند دنوں کے صفحات سنے جاتے ہیں تاکہ پکے ہو جائیں۔",
        "منزل: بہت پہلے یاد کیا ہوا حصہ سنا جاتا ہے تاکہ بھول نہ جائے۔",
        "استاد اگلی سطریں دیکھ کر پڑھوا کر درست کرتے ہیں، پھر وہ یاد کی جاتی ہیں۔",
      ],
      questions: [
        { q: "کیا حفظ سے پہلے بچے کا ناظرہ اچھا ہونا ضروری ہے؟", a: "جی ہاں۔ غلط تلفظ سے یاد کی ہوئی آیات بعد میں درست کرنا مشکل ہوتا ہے۔ اگر ناظرہ ابھی تیار نہیں تو استاد ٹرائل میں بتا دیں گے اور پہلے ناظرہ کا مشورہ دیں گے۔" },
        { q: "حفظ میں کتنا وقت لگتا ہے؟", a: "کورس ہفتے میں 5 دن کے حساب سے 2 سے 4 سال کے لیے ہے۔ رفتار سے زیادہ پابندی کی دہرائی اہم ہے: جو روز تھوڑا یاد کرے اور اسے پکا رکھے، وہ جلدی کر کے بھولنے والے سے بہتر رہتا ہے۔" },
        { q: "کیا بچہ اسکول کے ساتھ حفظ کر سکتا ہے؟", a: "جی ہاں، روز تھوڑا سبق اور ایک مقررہ وقت رکھیں۔ امتحان کے دنوں میں دہرائی جاری رکھیں اور نیا سبق روک دیں۔ امتحان کی تاریخیں استاد کو پہلے بتا دیں۔" },
        { q: "کیا صرف پارہ عم یا چند سورتیں یاد کی جا سکتی ہیں؟", a: "جی ہاں۔ ٹرائل میں استاد کو اپنا مقصد بتا دیں۔ چھوٹے بچے یا مصروف بڑے کے لیے نماز کی چھوٹی سورتیں اچھا پہلا ہدف ہیں۔" },
      ],
    },
    ar: {
      description: "احفظ القرآن مع معلم مباشر خمسة أيام في الأسبوع، بخطة يومية للحفظ الجديد والمراجعة. مدة الدورة من سنتين إلى 4 سنوات تقريبًا.",
      duration: "من سنتين إلى 4 سنوات",
      steps: [
        "السبق: يسمّع الطالب الآيات الجديدة التي حفظها منذ الدرس الماضي.",
        "السبقي: يسمّع صفحات الأيام القليلة الماضية حتى تثبت.",
        "المنزل: يسمّع جزءًا حفظه من زمن حتى لا ينساه.",
        "يقرأ الطالب الآيات التالية نظرًا، ويصححها المعلم قبل حفظها.",
      ],
      questions: [
        { q: "هل يجب أن يتقن طفلي القراءة قبل الحفظ؟", a: "نعم. ما حُفظ بنطق خاطئ يصعب تصحيحه لاحقًا. فإن لم تكن القراءة جاهزة أخبرك المعلم في التجربة ونصح بدورة الناظرة أولًا." },
        { q: "كم يستغرق الحفظ؟", a: "الدورة معدّة لمدة سنتين إلى 4 سنوات بمعدل خمسة أيام في الأسبوع. والمراجعة المنتظمة أهم من السرعة: من يحفظ القليل ويثبّته خير ممن يسرع وينسى." },
        { q: "هل يستطيع طفلي الحفظ مع المدرسة؟", a: "نعم، بمقدار يومي صغير ووقت ثابت. وفي أسابيع الامتحانات حافظوا على المراجعة وأوقفوا الجديد، وأخبروا المعلم بمواعيد الامتحانات مبكرًا." },
        { q: "هل يمكن حفظ جزء عمّ أو بضع سور فقط؟", a: "نعم. أخبر المعلم بهدفك في التجربة. السور القصيرة للصلاة هدف أول جيد لطفل صغير أو لكبير مشغول." },
      ],
    },
    fr: {
      description: "Mémorisez le Coran avec un enseignant cinq jours par semaine, avec un plan quotidien pour les nouvelles lignes et la révision. Prévu pour 2 à 4 ans.",
      duration: "2 à 4 ans",
      steps: [
        "Sabaq : l'élève récite les nouvelles lignes apprises depuis le dernier cours.",
        "Sabqi : il récite les pages des derniers jours pour qu'elles s'ancrent.",
        "Manzil : il récite une partie apprise il y a longtemps pour ne pas la perdre.",
        "L'enseignant écoute la lecture des lignes suivantes et les corrige avant qu'elles soient mémorisées.",
      ],
      questions: [
        { q: "Mon enfant doit-il bien lire avant de commencer le Hifz ?", a: "Oui. Des lignes mémorisées avec un mauvais son sont difficiles à corriger ensuite. Si la lecture n'est pas prête, l'enseignant vous le dira pendant l'essai et conseillera d'abord Nazra." },
        { q: "Combien de temps dure le Hifz ?", a: "Le cours est prévu pour 2 à 4 ans, à raison de cinq jours par semaine. La révision régulière compte plus que la vitesse : mieux vaut apprendre peu et le garder que se presser et oublier." },
        { q: "Mon enfant peut-il faire le Hifz en allant à l'école ?", a: "Oui, avec une petite portion chaque jour, à heure fixe. Pendant les examens, gardez la révision et suspendez les nouvelles lignes. Donnez tôt les dates à l'enseignant." },
        { q: "Peut-on mémoriser seulement Juz Amma ou quelques sourates ?", a: "Oui. Dites votre objectif à l'enseignant pendant l'essai. Les sourates courtes pour la prière sont un bon premier objectif pour un jeune enfant ou un adulte occupé." },
      ],
    },
    id: {
      description: "Hafalkan Al-Quran bersama guru langsung lima hari seminggu, dengan rencana harian untuk hafalan baru dan murajaah. Dirancang 2 sampai 4 tahun.",
      duration: "2 sampai 4 tahun",
      steps: [
        "Sabaq: murid menyetorkan baris baru yang dihafal sejak pelajaran terakhir.",
        "Sabqi: halaman beberapa hari terakhir disetorkan agar melekat.",
        "Manzil: bagian yang dihafal sejak lama disetorkan agar tidak hilang.",
        "Guru menyimak bacaan baris berikutnya dan memperbaikinya sebelum dihafal.",
      ],
      questions: [
        { q: "Haruskah anak saya lancar membaca sebelum Hifz?", a: "Ya. Ayat yang dihafal dengan bunyi yang salah sulit diperbaiki. Jika bacaannya belum siap, guru akan mengatakannya saat uji coba dan menyarankan Nazra dahulu." },
        { q: "Berapa lama Hifz berlangsung?", a: "Kursus ini dirancang 2 sampai 4 tahun dengan lima hari seminggu. Murajaah yang teratur lebih menentukan daripada kecepatan: menghafal sedikit tetapi terjaga lebih baik daripada terburu-buru lalu lupa." },
        { q: "Bisakah anak menghafal sambil sekolah?", a: "Bisa, dengan porsi kecil setiap hari pada jam yang tetap. Pada minggu ujian, teruskan murajaah dan hentikan sementara hafalan baru. Beri tahu guru tanggal ujian lebih awal." },
        { q: "Bisakah hanya menghafal Juz Amma atau beberapa surah?", a: "Bisa. Sampaikan tujuan Anda saat uji coba. Surah pendek untuk salat adalah tujuan awal yang baik bagi anak kecil atau orang dewasa yang sibuk." },
      ],
    },
  },
  arabic: {
    en: {
      description: "Learn Arabic grammar, vocabulary and conversation to understand the Quran, one to one with a live teacher. Planned for 6 to 12 months.",
      duration: "6 to 12 months",
      steps: [
        "The student goes over the words and the rule of the last lesson.",
        "The teacher explains one new rule and shows it in a sentence.",
        "The student reads a short text aloud, finds the rule in it and says what it means.",
        "The student makes a few sentences of their own, aloud, and the teacher corrects them.",
      ],
      questions: [
        { q: "Will I understand the Quran after this course?", a: "You will start to. The course gives you the main grammar and a base of common words, so you begin to follow verses you already recite. Full understanding also needs a tafsir and more years of study." },
        { q: "Do you teach Quranic Arabic or spoken Arabic?", a: "The heart of the course is grammar (Nahw and Sarf) and the vocabulary of the Quran. There is conversation practice as well, in standard Arabic. We do not teach a dialect such as Egyptian or Gulf Arabic." },
        { q: "Do I need to be able to read Arabic letters first?", a: "Yes, at least slowly. If you cannot yet, start with Nazra. The teacher will tell you in the trial which of the two suits you." },
      ],
    },
    ur: {
      description: "قرآن سمجھنے کے لیے عربی گرامر، الفاظ اور گفتگو، لائیو استاد سے ون ٹو ون۔ اندازاً 6 سے 12 ماہ۔",
      duration: "6 سے 12 ماہ",
      steps: [
        "طالب علم پچھلے سبق کے الفاظ اور قاعدہ دہراتا ہے۔",
        "استاد ایک نیا قاعدہ سمجھاتے ہیں اور جملے میں دکھاتے ہیں۔",
        "طالب علم چھوٹی عبارت پڑھتا ہے، اس میں وہی قاعدہ ڈھونڈتا ہے اور معنی بتاتا ہے۔",
        "طالب علم خود چند جملے بناتا ہے اور استاد درست کرتے ہیں۔",
      ],
      questions: [
        { q: "کیا اس کورس کے بعد قرآن سمجھ آنے لگے گا؟", a: "آنا شروع ہو جائے گا۔ کورس میں بنیادی گرامر اور کثرت سے آنے والے الفاظ سکھائے جاتے ہیں، اس لیے جو آیات آپ پہلے سے پڑھتے ہیں وہ سمجھ آنے لگتی ہیں۔ پوری سمجھ کے لیے تفسیر اور مزید برسوں کا مطالعہ بھی چاہیے۔" },
        { q: "آپ قرآنی عربی پڑھاتے ہیں یا بول چال کی؟", a: "کورس کی بنیاد نحو، صرف اور قرآن کے الفاظ ہیں۔ فصیح عربی میں گفتگو کی مشق بھی ہوتی ہے۔ مصری یا خلیجی جیسی مقامی بولی نہیں سکھائی جاتی۔" },
        { q: "کیا پہلے عربی حروف پڑھنے آنے چاہییں؟", a: "جی ہاں، کم از کم آہستہ آہستہ۔ اگر ابھی نہیں آتے تو ناظرہ سے شروع کریں۔ ٹرائل میں استاد بتا دیں گے کہ آپ کے لیے کون سا کورس مناسب ہے۔" },
      ],
    },
    ar: {
      description: "تعلّم النحو والصرف والمفردات والمحادثة لفهم القرآن، في دروس فردية مع معلم مباشر. مدة الدورة من 6 إلى 12 شهرًا تقريبًا.",
      duration: "من 6 إلى 12 شهرًا",
      steps: [
        "يراجع الطالب كلمات الدرس السابق وقاعدته.",
        "يشرح المعلم قاعدة جديدة واحدة ويبيّنها في جملة.",
        "يقرأ الطالب نصًا قصيرًا، ويجد القاعدة فيه ويذكر معناه.",
        "يكوّن الطالب جملًا من عنده، ويصححها المعلم.",
      ],
      questions: [
        { q: "هل سأفهم القرآن بعد هذه الدورة؟", a: "ستبدأ في ذلك. تعطيك الدورة أهم القواعد ورصيدًا من الكلمات الشائعة، فتبدأ بفهم آيات تتلوها من قبل. أما الفهم الكامل فيحتاج إلى التفسير وسنوات أخرى من الدراسة." },
        { q: "هل تدرّسون عربية القرآن أم العامية؟", a: "أساس الدورة النحو والصرف ومفردات القرآن، ومعها تدريب على المحادثة بالفصحى. ولا ندرّس لهجة كالمصرية أو الخليجية." },
        { q: "هل يجب أن أعرف قراءة الحروف العربية أولًا؟", a: "نعم، ولو ببطء. وإن لم تكن تعرفها فابدأ بدورة الناظرة. وسيخبرك المعلم في التجربة أيهما أنسب لك." },
      ],
    },
    fr: {
      description: "Grammaire, vocabulaire et conversation arabes pour comprendre le Coran, en cours individuel avec un enseignant. Prévu pour 6 à 12 mois.",
      duration: "6 à 12 mois",
      steps: [
        "L'élève reprend les mots et la règle du dernier cours.",
        "L'enseignant explique une nouvelle règle et la montre dans une phrase.",
        "L'élève lit un court texte à voix haute, y retrouve la règle et en donne le sens.",
        "L'élève forme quelques phrases à lui, et l'enseignant les corrige.",
      ],
      questions: [
        { q: "Vais-je comprendre le Coran après ce cours ?", a: "Vous commencerez. Le cours donne l'essentiel de la grammaire et une base de mots fréquents : vous suivrez peu à peu des versets que vous récitez déjà. Une compréhension complète demande aussi un tafsir et des années d'étude." },
        { q: "Enseignez-vous l'arabe coranique ou l'arabe parlé ?", a: "Le cœur du cours est la grammaire (Nahw et Sarf) et le vocabulaire du Coran. Il y a aussi de la conversation, en arabe standard. Nous n'enseignons pas de dialecte, comme l'égyptien ou l'arabe du Golfe." },
        { q: "Faut-il déjà savoir lire les lettres arabes ?", a: "Oui, au moins lentement. Sinon, commencez par Nazra. Pendant l'essai, l'enseignant vous dira lequel des deux vous convient." },
      ],
    },
    id: {
      description: "Belajar tata bahasa, kosakata, dan percakapan Arab untuk memahami Al-Quran, satu lawan satu dengan guru langsung. Dirancang 6 sampai 12 bulan.",
      duration: "6 sampai 12 bulan",
      steps: [
        "Murid mengulang kata dan kaidah dari pelajaran terakhir.",
        "Guru menjelaskan satu kaidah baru dan menunjukkannya dalam kalimat.",
        "Murid membaca teks pendek, menemukan kaidah itu, dan menyebutkan artinya.",
        "Murid membuat beberapa kalimat sendiri, dan guru memperbaikinya.",
      ],
      questions: [
        { q: "Apakah saya akan memahami Al-Quran setelah kursus ini?", a: "Anda akan mulai memahaminya. Kursus ini memberi tata bahasa pokok dan dasar kata yang sering muncul, sehingga ayat yang biasa Anda baca mulai terasa maknanya. Pemahaman penuh juga memerlukan tafsir dan belajar bertahun-tahun." },
        { q: "Yang diajarkan bahasa Arab Al-Quran atau percakapan?", a: "Intinya nahwu, sharaf, dan kosakata Al-Quran. Ada juga latihan percakapan dalam bahasa Arab baku. Kami tidak mengajarkan dialek seperti Mesir atau Teluk." },
        { q: "Haruskah saya bisa membaca huruf Arab dahulu?", a: "Ya, setidaknya perlahan. Jika belum, mulailah dengan Nazra. Saat uji coba, guru akan mengatakan mana yang cocok untuk Anda." },
      ],
    },
  },
  aalim: {
    en: {
      description: "Study the Dars-e-Nizami at home: Arabic, fiqh, tafseer and hadith, one to one with a live teacher. Programmes of 2, 4, 6 and 8 years.",
      duration: "2, 4, 6 or 8 years",
      steps: [
        "The student reads the text of the lesson aloud in Arabic.",
        "The teacher explains the words, the grammar and the ruling or meaning.",
        "The student explains it back in their own words, and asks what is not clear.",
        "They agree what to prepare in the book before the next lesson.",
      ],
      questions: [
        { q: "What is studied in each stage?", a: "Years 1 and 2: Arabic grammar and first fiqh, with books such as Nahw Meer and Qudoori. Years 3 and 4: Kanz-ud-Daqaiq, Mishkat-ul-Masabih and Tafseer Jalalain. Years 5 and 6: the six books of hadith, beginning with Sahih al-Bukhari. Years 7 and 8: Muwatta, Tahawi and Hidaya. You choose how far you go: 2, 4, 6 or 8 years." },
        { q: "Is the certificate recognised by a university or a government?", a: "At the end you receive the academy's own certificate. Recognition elsewhere is a separate matter. If you need it for a job, a university or an education board, ask them before you enrol, and ask us exactly what the certificate says." },
        { q: "Can I study while I work or go to college?", a: "Yes. Lessons are 30 minutes at a time you choose. Leave time as well to prepare the text before each lesson, because the course is built on books and not on listening alone." },
        { q: "Do I need Arabic before I start?", a: "You should be able to read Arabic script. Grammar is taught from the beginning in the first two years. If you want to prepare, the Arabic course uses some of the same books." },
      ],
    },
    ur: {
      description: "گھر بیٹھے درس نظامی: عربی، فقہ، تفسیر اور حدیث، لائیو استاد سے ون ٹو ون۔ 2، 4، 6 اور 8 سال کے پروگرام۔",
      duration: "2، 4، 6 یا 8 سال",
      steps: [
        "طالب علم سبق کی عربی عبارت پڑھتا ہے۔",
        "استاد الفاظ، ترکیب اور مسئلہ یا مفہوم سمجھاتے ہیں۔",
        "طالب علم اپنے الفاظ میں دہراتا ہے اور جو سمجھ نہ آئے پوچھتا ہے۔",
        "طے ہوتا ہے کہ اگلے سبق سے پہلے کتاب کا کون سا حصہ مطالعہ کرنا ہے۔",
      ],
      questions: [
        { q: "ہر مرحلے میں کیا پڑھایا جاتا ہے؟", a: "سال 1 اور 2: عربی گرامر اور ابتدائی فقہ، جیسے نحو میر اور قدوری۔ سال 3 اور 4: کنز الدقائق، مشکوٰۃ المصابیح اور تفسیر جلالین۔ سال 5 اور 6: صحاح ستہ، صحیح بخاری سے شروع۔ سال 7 اور 8: موطا، طحاوی اور ہدایہ۔ آپ خود طے کرتے ہیں کہ 2، 4، 6 یا 8 سال پڑھنا ہے۔" },
        { q: "کیا سند کسی یونیورسٹی یا حکومت سے منظور شدہ ہے؟", a: "آخر میں آپ کو اکیڈمی کی اپنی سند ملتی ہے۔ کہیں اور اس کا مانا جانا الگ معاملہ ہے۔ اگر نوکری، یونیورسٹی یا تعلیمی بورڈ کے لیے چاہیے تو داخلے سے پہلے ان سے پوچھ لیں، اور ہم سے بھی پوچھیں کہ سند پر کیا لکھا ہوتا ہے۔" },
        { q: "کیا نوکری یا کالج کے ساتھ پڑھ سکتا ہوں؟", a: "جی ہاں۔ سبق 30 منٹ کا ہوتا ہے اور وقت آپ چنتے ہیں۔ ہر سبق سے پہلے عبارت کے مطالعے کا وقت بھی رکھیں، کیونکہ یہ کورس کتابوں پر چلتا ہے، صرف سننے پر نہیں۔" },
        { q: "کیا پہلے سے عربی آنی چاہیے؟", a: "عربی عبارت پڑھنی آنی چاہیے۔ گرامر پہلے دو سال میں شروع سے پڑھائی جاتی ہے۔ تیاری کرنا چاہیں تو عربی زبان کے کورس میں انہی میں سے کچھ کتابیں پڑھائی جاتی ہیں۔" },
      ],
    },
    ar: {
      description: "ادرس الدرس النظامي من بيتك: العربية والفقه والتفسير والحديث، دروس فردية مع معلم مباشر. برامج مدتها سنتان و4 و6 و8 سنوات.",
      duration: "سنتان أو 4 أو 6 أو 8 سنوات",
      steps: [
        "يقرأ الطالب نص الدرس بالعربية.",
        "يشرح المعلم الألفاظ والإعراب والحكم أو المعنى.",
        "يعيد الطالب الشرح بكلماته ويسأل عما لم يتضح.",
        "يتفقان على ما يحضّره الطالب من الكتاب قبل الدرس التالي.",
      ],
      questions: [
        { q: "ماذا يُدرس في كل مرحلة؟", a: "السنتان الأولى والثانية: النحو ومبادئ الفقه، ككتابي نحو مير والقدوري. الثالثة والرابعة: كنز الدقائق ومشكاة المصابيح وتفسير الجلالين. الخامسة والسادسة: كتب الحديث الستة بدءًا بصحيح البخاري. السابعة والثامنة: الموطأ والطحاوي والهداية. وأنت تختار المدة: سنتان أو 4 أو 6 أو 8 سنوات." },
        { q: "هل الشهادة معترف بها من جامعة أو حكومة؟", a: "تحصل في النهاية على شهادة الأكاديمية نفسها، والاعتراف بها في مكان آخر أمر مستقل. فإن كنت تحتاج إليها لعمل أو جامعة أو هيئة تعليمية فاسألهم قبل التسجيل، واسألنا عما يُكتب في الشهادة بالضبط." },
        { q: "هل يمكنني الدراسة مع العمل أو الجامعة؟", a: "نعم. مدة الدرس 30 دقيقة في وقت تختاره. واترك وقتًا لتحضير النص قبل كل درس، لأن الدورة قائمة على الكتب لا على الاستماع وحده." },
        { q: "هل أحتاج إلى العربية قبل البدء؟", a: "ينبغي أن تستطيع قراءة النص العربي. أما القواعد فتُدرّس من البداية في السنتين الأوليين. وإن أردت الاستعداد فدورة اللغة العربية تستعمل بعض الكتب نفسها." },
      ],
    },
    fr: {
      description: "Étudiez le Dars-e-Nizami chez vous : arabe, fiqh, tafsir et hadith, en cours individuel avec un enseignant. Programmes de 2, 4, 6 et 8 ans.",
      duration: "2, 4, 6 ou 8 ans",
      steps: [
        "L'élève lit à voix haute le texte arabe du cours.",
        "L'enseignant explique les mots, la grammaire et la règle ou le sens.",
        "L'élève le réexplique avec ses mots et demande ce qui n'est pas clair.",
        "Ils décident du passage à préparer dans le livre pour le cours suivant.",
      ],
      questions: [
        { q: "Qu'étudie-t-on à chaque étape ?", a: "Années 1 et 2 : grammaire arabe et premier fiqh, avec des livres comme Nahw Meer et Qudoori. Années 3 et 4 : Kanz-ud-Daqaiq, Mishkat-ul-Masabih et Tafsir al-Jalalayn. Années 5 et 6 : les six livres de hadith, en commençant par Sahih al-Bukhari. Années 7 et 8 : Muwatta, Tahawi et Hidaya. Vous choisissez la durée : 2, 4, 6 ou 8 ans." },
        { q: "Le certificat est-il reconnu par une université ou un État ?", a: "À la fin, vous recevez le certificat de l'académie. Sa reconnaissance ailleurs est une question à part. Si vous en avez besoin pour un emploi, une université ou un organisme, demandez-leur avant de vous inscrire, et demandez-nous ce que dit exactement le certificat." },
        { q: "Puis-je étudier en travaillant ou en allant à l'université ?", a: "Oui. Les cours durent 30 minutes, à l'heure que vous choisissez. Prévoyez aussi du temps pour préparer le texte avant chaque cours, car on y étudie des livres, on n'y fait pas qu'écouter." },
        { q: "Faut-il connaître l'arabe avant de commencer ?", a: "Il faut savoir lire l'écriture arabe. La grammaire est enseignée depuis le début pendant les deux premières années. Pour vous préparer, le cours d'arabe utilise certains des mêmes livres." },
      ],
    },
    id: {
      description: "Pelajari Dars-e-Nizami dari rumah: bahasa Arab, fikih, tafsir, dan hadis, satu lawan satu dengan guru langsung. Program 2, 4, 6, dan 8 tahun.",
      duration: "2, 4, 6, atau 8 tahun",
      steps: [
        "Murid membaca teks Arab pelajaran itu dengan suara keras.",
        "Guru menjelaskan kata, tata bahasa, dan hukum atau maknanya.",
        "Murid menjelaskan kembali dengan kata-katanya sendiri dan menanyakan yang belum jelas.",
        "Keduanya menentukan bagian kitab yang dipersiapkan sebelum pelajaran berikutnya.",
      ],
      questions: [
        { q: "Apa yang dipelajari di setiap tahap?", a: "Tahun 1 dan 2: tata bahasa Arab dan fikih dasar, dengan kitab seperti Nahw Meer dan Qudoori. Tahun 3 dan 4: Kanz-ud-Daqaiq, Mishkat-ul-Masabih, dan Tafsir Jalalain. Tahun 5 dan 6: enam kitab hadis, dimulai dengan Sahih al-Bukhari. Tahun 7 dan 8: Muwatta, Tahawi, dan Hidaya. Anda memilih lamanya: 2, 4, 6, atau 8 tahun." },
        { q: "Apakah sertifikatnya diakui universitas atau pemerintah?", a: "Di akhir, Anda menerima sertifikat dari akademi kami. Pengakuan di tempat lain adalah urusan terpisah. Jika Anda memerlukannya untuk pekerjaan, universitas, atau lembaga pendidikan, tanyakan kepada mereka sebelum mendaftar, dan tanyakan kepada kami apa yang tertulis di sertifikat." },
        { q: "Bisakah belajar sambil bekerja atau kuliah?", a: "Bisa. Pelajaran 30 menit pada jam yang Anda pilih. Sediakan juga waktu untuk mempersiapkan teks sebelum setiap pelajaran, karena kursus ini berdasar kitab, bukan hanya mendengarkan." },
        { q: "Haruskah saya bisa bahasa Arab sebelum mulai?", a: "Anda sebaiknya bisa membaca tulisan Arab. Tata bahasa diajarkan dari awal selama dua tahun pertama. Jika ingin bersiap, kursus Bahasa Arab memakai sebagian kitab yang sama." },
      ],
    },
  },
};
