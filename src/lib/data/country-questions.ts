import type { SiteLocale } from "@/lib/content/languages";
import type { COUNTRY_PATHS } from "@/lib/seo/article-plan";
import type { Question } from "./questions";

/**
 * What a family in this country needs to know and a family elsewhere does not:
 * the clock, the school week, the mosque down the road.
 *
 * Without this the eight pages said the same thing with another name in it.
 * Write only what is true of the place, and nothing about how many families
 * there have joined.
 */
export const COUNTRY_QUESTIONS: Record<
  (typeof COUNTRY_PATHS)[number],
  Record<SiteLocale, Question[]>
> = {
  uk: {
    en: [
      { q: "What time are lessons in the UK?", a: "You choose the days and the time. In term time, 4pm to 8pm suits most school children. In the holidays a morning lesson can be calmer, and adults can learn after work. We agree everything in UK time. The clocks change in March and October, so settle the new time with your teacher a week before." },
      { q: "Our child already goes to madrasah. Do we need this too?", a: "Not always. If your child reads well there and enjoys it, stay with it. One-to-one lessons help a child who is falling behind, who is shy about reading in front of others, or whose tajweed needs correcting letter by letter. Tell the teacher which Qaida page or juz your child is on, so that both places teach the same thing." },
      { q: "In London, Maghrib is about 4pm in December and after 9pm in June. How do we plan around it?", a: "Plan by season. In winter, a lesson fits well after Maghrib; in summer, before it. When the season turns, ask your teacher to move the lesson instead of missing it." },
    ],
    ur: [
      { q: "برطانیہ میں کلاس کا وقت کیا ہوگا؟", a: "دن اور وقت آپ چنتے ہیں۔ اسکول کے دنوں میں شام 4 سے 8 بجے اکثر بچوں کے لیے مناسب رہتا ہے۔ چھٹیوں میں صبح کا سبق سکون سے ہو جاتا ہے، اور بڑے کام کے بعد پڑھ سکتے ہیں۔ سب کچھ برطانیہ کے وقت کے مطابق طے ہوتا ہے۔ مارچ اور اکتوبر میں گھڑیاں بدلتی ہیں، اس لیے نیا وقت استاد سے ایک ہفتہ پہلے طے کر لیں۔" },
      { q: "بچہ پہلے ہی مسجد کے مدرسے جاتا ہے، کیا پھر بھی ضرورت ہے؟", a: "ہمیشہ نہیں۔ اگر بچہ وہاں اچھا پڑھ رہا ہے اور خوش ہے تو وہیں رہنے دیں۔ ون ٹو ون سبق اس بچے کے کام آتا ہے جو پیچھے رہ گیا ہو، سب کے سامنے پڑھنے سے جھجھکتا ہو، یا جس کی تجوید ایک ایک حرف پر درست کرنی ہو۔ استاد کو بتا دیں کہ بچہ قاعدے کے کس صفحے یا کس پارے پر ہے، تاکہ دونوں جگہ ایک ہی سبق چلے۔" },
      { q: "لندن میں مغرب دسمبر میں تقریباً 4 بجے اور جون میں 9 بجے کے بعد ہوتی ہے، وقت کیسے رکھیں؟", a: "موسم کے حساب سے رکھیں۔ سردیوں میں سبق مغرب کے بعد آسانی سے ہو جاتا ہے اور گرمیوں میں مغرب سے پہلے۔ موسم بدلے تو سبق چھوڑنے کے بجائے استاد سے وقت بدلوا لیں۔" },
    ],
    ar: [
      { q: "ما مواعيد الدروس في بريطانيا؟", a: "أنت تختار الأيام والوقت. في أيام الدراسة يناسب معظم الأطفال ما بين الرابعة والثامنة مساءً. وفي العطل يكون درس الصباح أهدأ، ويمكن للكبار أن يتعلموا بعد العمل. نتفق على كل شيء بتوقيت بريطانيا. تتغير الساعة في مارس وأكتوبر، فاتفق مع المعلم على الوقت الجديد قبلها بأسبوع." },
      { q: "طفلنا يذهب إلى مدرسة المسجد. هل نحتاج إلى هذه الدروس أيضًا؟", a: "ليس دائمًا. إن كان يقرأ جيدًا هناك ويحبها فليبقَ فيها. الدرس الفردي ينفع من تأخر عن زملائه، أو يخجل من القراءة أمامهم، أو يحتاج إلى تصحيح التجويد حرفًا حرفًا. أخبر المعلم بالصفحة أو الجزء الذي وصل إليه حتى يسير المكانان في اتجاه واحد." },
      { q: "المغرب في لندن نحو الرابعة في ديسمبر وبعد التاسعة في يونيو. كيف ننظم الوقت؟", a: "نظّمه حسب الفصل. في الشتاء يناسب الدرس بعد المغرب، وفي الصيف قبله. وعندما يتغير الفصل اطلب من المعلم نقل الموعد بدل أن يفوت الدرس." },
    ],
    fr: [
      { q: "À quelle heure ont lieu les cours au Royaume-Uni ?", a: "Vous choisissez les jours et l'heure. En période scolaire, le créneau de 16 h à 20 h convient à la plupart des enfants. Pendant les vacances, un cours le matin est souvent plus calme, et les adultes peuvent apprendre après le travail. Tout est fixé à l'heure britannique. L'heure change en mars et en octobre : convenez du nouvel horaire avec l'enseignant une semaine avant." },
      { q: "Notre enfant va déjà à la madrassa. Est-ce utile ?", a: "Pas toujours. S'il y lit bien et s'y plaît, qu'il y reste. Le cours individuel aide un enfant qui prend du retard, qui n'ose pas lire devant les autres ou dont le tajwid doit être corrigé lettre par lettre. Dites à l'enseignant à quelle page de la Qaida ou à quel juz il en est, pour que les deux avancent ensemble." },
      { q: "À Londres, le Maghrib est vers 16 h en décembre et après 21 h en juin. Comment s'organiser ?", a: "Par saison. En hiver, le cours se place bien après le Maghrib ; en été, avant. Quand la saison change, demandez à l'enseignant de déplacer le cours plutôt que de le manquer." },
    ],
    id: [
      { q: "Jam berapa pelajaran di Inggris?", a: "Anda yang memilih hari dan jamnya. Pada masa sekolah, pukul 16.00 sampai 20.00 cocok untuk kebanyakan anak. Saat liburan, pelajaran pagi lebih tenang, dan orang dewasa bisa belajar setelah bekerja. Semua disepakati menurut waktu Inggris. Jam berubah pada Maret dan Oktober, jadi sepakati jam baru dengan guru seminggu sebelumnya." },
      { q: "Anak kami sudah ke madrasah. Apakah ini masih perlu?", a: "Tidak selalu. Jika di sana bacaannya baik dan ia senang, teruskan saja. Pelajaran satu lawan satu membantu anak yang tertinggal, malu membaca di depan teman, atau perlu perbaikan tajwid huruf demi huruf. Beri tahu guru halaman Qaida atau juz terakhirnya supaya keduanya sejalan." },
      { q: "Di London, Magrib sekitar pukul 16.00 pada Desember dan lewat pukul 21.00 pada Juni. Bagaimana mengaturnya?", a: "Atur menurut musim. Pada musim dingin, pelajaran cocok setelah Magrib; pada musim panas, sebelumnya. Saat musim berganti, mintalah guru memindahkan jam daripada melewatkan pelajaran." },
    ],
  },
  usa: {
    en: [
      { q: "Which US time zone are lessons in?", a: "Yours. Tell us your city, because 5pm in New York is still 2pm in Los Angeles. After school works for most children, home-schooling families can take a lesson in the morning, and adults can learn in the evening. Most states change their clocks in March and November, so check the new time with your teacher." },
      { q: "Our mosque has a Sunday school. Is that enough?", a: "Sunday school gives children friends and a sense of belonging, so keep it if you can. Reading is different: a child who reads once a week forgets much of it by the next. Lessons with a live teacher here are 3 or 5 days a week, which keeps the reading alive between Sundays." },
      { q: "Can I sit in on my child's lesson?", a: "Yes, please do. Lessons are on Zoom, so use a tablet or computer in the family room rather than a phone in a bedroom. You will hear for yourself how the teacher corrects your child." },
    ],
    ur: [
      { q: "امریکہ میں کلاس کس ٹائم زون کے مطابق ہوگی؟", a: "آپ کے اپنے ٹائم زون کے مطابق۔ ہمیں اپنا شہر بتائیں، کیونکہ جب نیویارک میں شام کے 5 بجے ہوتے ہیں تو لاس اینجلس میں دوپہر کے 2 بجے ہوتے ہیں۔ اکثر بچوں کے لیے اسکول کے بعد کا وقت ٹھیک رہتا ہے، ہوم اسکولنگ والے صبح پڑھ سکتے ہیں اور بڑے شام کو۔ زیادہ تر ریاستوں میں مارچ اور نومبر میں گھڑیاں بدلتی ہیں، اس لیے نیا وقت استاد سے طے کر لیں۔" },
      { q: "ہماری مسجد میں سنڈے اسکول ہے، کیا وہ کافی نہیں؟", a: "سنڈے اسکول سے بچوں کو دوست اور اپنائیت ملتی ہے، اس لیے ہو سکے تو جاری رکھیں۔ قرآن پڑھنا الگ بات ہے: ہفتے میں ایک بار پڑھنے والا بچہ اگلے ہفتے تک بہت کچھ بھول جاتا ہے۔ یہاں لائیو استاد کے ساتھ سبق ہفتے میں 3 یا 5 دن ہوتا ہے، جس سے پڑھائی تازہ رہتی ہے۔" },
      { q: "کیا میں بچے کے سبق میں ساتھ بیٹھ سکتا ہوں؟", a: "جی ہاں، ضرور بیٹھیں۔ سبق Zoom پر ہوتا ہے، اس لیے بیڈروم میں فون کے بجائے سب کے بیٹھنے کے کمرے میں ٹیبلٹ یا کمپیوٹر رکھیں۔ آپ خود سنیں گے کہ استاد بچے کی غلطی کیسے درست کرتے ہیں۔" },
    ],
    ar: [
      { q: "بأي توقيت تكون الدروس في الولايات المتحدة؟", a: "بتوقيتك أنت. أخبرنا بمدينتك، فالخامسة مساءً في نيويورك هي الثانية ظهرًا في لوس أنجلوس. يناسب معظم الأطفال وقت ما بعد المدرسة، ويمكن لمن يدرسون في البيت أن يأخذوا درسًا صباحيًا، وللكبار أن يتعلموا مساءً. تتغير الساعة في معظم الولايات في مارس ونوفمبر، فتأكد من الوقت الجديد مع المعلم." },
      { q: "في مسجدنا مدرسة يوم الأحد. ألا تكفي؟", a: "مدرسة الأحد تمنح الأطفال الصحبة والشعور بالانتماء، فحافظوا عليها إن استطعتم. أما القراءة فأمر آخر: من يقرأ مرة في الأسبوع ينسى كثيرًا قبل المرة التالية. الدروس مع المعلم هنا 3 أو 5 أيام في الأسبوع، فتبقى القراءة حية." },
      { q: "هل يمكنني حضور درس طفلي؟", a: "نعم، ونتمنى ذلك. الدروس على Zoom، فضعوا جهازًا لوحيًا أو حاسوبًا في غرفة الجلوس بدل الهاتف في غرفة النوم، وستسمعون بأنفسكم كيف يصحح المعلم لطفلكم." },
    ],
    fr: [
      { q: "Dans quel fuseau horaire ont lieu les cours aux États-Unis ?", a: "Le vôtre. Dites-nous votre ville : quand il est 17 h à New York, il n'est que 14 h à Los Angeles. Après l'école convient à la plupart des enfants, les familles qui font l'école à la maison peuvent choisir le matin, et les adultes le soir. La plupart des États changent d'heure en mars et en novembre : vérifiez le nouvel horaire avec l'enseignant." },
      { q: "Notre mosquée a une école du dimanche. N'est-ce pas suffisant ?", a: "L'école du dimanche donne aux enfants des amis et un sentiment d'appartenance : gardez-la si vous le pouvez. La lecture, c'est autre chose : un enfant qui lit une fois par semaine en oublie beaucoup avant la suivante. Ici, les cours avec un enseignant ont lieu 3 ou 5 jours par semaine, ce qui entretient la lecture." },
      { q: "Puis-je assister au cours de mon enfant ?", a: "Oui, et c'est une bonne idée. Le cours est sur Zoom : installez une tablette ou un ordinateur au salon plutôt qu'un téléphone dans une chambre. Vous entendrez vous-même comment l'enseignant corrige votre enfant." },
    ],
    id: [
      { q: "Pelajaran di AS mengikuti zona waktu mana?", a: "Zona waktu Anda. Beri tahu kota Anda, karena pukul 17.00 di New York masih pukul 14.00 di Los Angeles. Setelah sekolah cocok untuk kebanyakan anak, keluarga homeschooling bisa memilih pagi, dan orang dewasa malam hari. Sebagian besar negara bagian mengubah jam pada Maret dan November, jadi pastikan jam barunya dengan guru." },
      { q: "Masjid kami punya sekolah hari Minggu. Apakah itu cukup?", a: "Sekolah Minggu di masjid memberi anak teman dan rasa memiliki, jadi teruskan jika bisa. Membaca Al-Quran lain halnya: anak yang membaca seminggu sekali banyak lupa sebelum minggu berikutnya. Di sini pelajaran dengan guru langsung 3 atau 5 hari seminggu sehingga bacaannya tetap terjaga." },
      { q: "Bolehkah saya ikut mendampingi pelajaran anak?", a: "Boleh, silakan. Pelajaran lewat Zoom, jadi letakkan tablet atau komputer di ruang keluarga, bukan ponsel di kamar tidur. Anda akan mendengar sendiri bagaimana guru memperbaiki bacaan anak Anda." },
    ],
  },
  canada: {
    en: [
      { q: "Which Canadian time zone are lessons in?", a: "Yours. Canada has six time zones, so tell us your city: 5pm in Toronto is 6:30pm in St. John's and still the middle of the afternoon out west. Not every province changes its clocks. We agree the time by the clock on your own wall." },
      { q: "Can lessons be in French?", a: "The website and the AI Ustaz are in French as well as English. For the live teacher, tell us on the form which language your child is most comfortable in. Before the trial we will tell you whether a teacher who speaks it is free." },
      { q: "There is no mosque near us. Can online lessons work?", a: "Yes. All you need is internet and a quiet corner, so a small town has the same choice as Toronto, and nobody drives through snow for a half-hour lesson. If you can reach a mosque now and then for Jumu'ah or Eid, keep going. It gives children something a screen cannot." },
    ],
    ur: [
      { q: "کینیڈا میں کلاس کس ٹائم زون کے مطابق ہوگی؟", a: "آپ کے اپنے ٹائم زون کے مطابق۔ کینیڈا میں چھ ٹائم زون ہیں، اس لیے اپنا شہر بتائیں: جب ٹورنٹو میں شام کے 5 بجے ہوں تو سینٹ جانز میں 6:30 ہوتے ہیں اور مغربی صوبوں میں ابھی سہ پہر ہوتی ہے۔ ہر صوبہ گھڑیاں نہیں بدلتا۔ وقت آپ کے گھر کی گھڑی کے مطابق طے ہوتا ہے۔" },
      { q: "کیا سبق فرانسیسی میں ہو سکتا ہے؟", a: "ویب سائٹ اور AI استاذ انگریزی کے ساتھ فرانسیسی میں بھی ہیں۔ لائیو استاد کے لیے فارم میں لکھ دیں کہ بچہ کس زبان میں آسانی سے سمجھتا ہے۔ ٹرائل سے پہلے ہم بتا دیں گے کہ وہ زبان بولنے والے استاد دستیاب ہیں یا نہیں۔" },
      { q: "ہمارے قریب کوئی مسجد نہیں، کیا آن لائن سبق کافی ہوگا؟", a: "قرآن پڑھنا سیکھنے کے لیے انٹرنیٹ اور ایک خاموش کونا چاہیے، اس لیے چھوٹے قصبے میں بھی وہی سہولت ہے جو ٹورنٹو میں، اور آدھے گھنٹے کے سبق کے لیے برف میں گاڑی نہیں چلانی پڑتی۔ لیکن جمعے یا عید پر مسجد جا سکیں تو ضرور جائیں۔ بچوں کو وہاں وہ ملتا ہے جو اسکرین نہیں دے سکتی۔" },
    ],
    ar: [
      { q: "بأي توقيت تكون الدروس في كندا؟", a: "بتوقيتك أنت. في كندا ست مناطق زمنية، فأخبرنا بمدينتك: الخامسة مساءً في تورونتو هي السادسة والنصف في سانت جونز، ولا يزال الوقت عصرًا في الغرب. ولا تغيّر كل المقاطعات ساعاتها. نتفق على الموعد حسب الساعة في بيتك." },
      { q: "هل يمكن أن تكون الدروس بالفرنسية؟", a: "الموقع والأستاذ الذكي متاحان بالفرنسية والإنجليزية. أما المعلم المباشر فاكتب في النموذج اللغة التي يرتاح لها طفلك، وسنخبرك قبل التجربة هل يتوفر معلم يتحدثها." },
      { q: "لا يوجد مسجد قريب منا. هل تنفع الدروس عن بُعد؟", a: "نعم. كل ما تحتاجه إنترنت وركن هادئ، فالبلدة الصغيرة لها الخيار نفسه الذي في تورونتو، ولا حاجة إلى القيادة في الثلج من أجل درس مدته نصف ساعة. وإن استطعتم الذهاب إلى المسجد في الجمعة أو العيد فلا تتركوه، ففيه ما لا تعطيه الشاشة." },
    ],
    fr: [
      { q: "Dans quel fuseau horaire ont lieu les cours au Canada ?", a: "Le vôtre. Le Canada compte six fuseaux horaires, dites-nous donc votre ville : quand il est 17 h à Montréal ou à Toronto, il est 18 h 30 à Saint-Jean de Terre-Neuve et encore l'après-midi dans l'Ouest. Toutes les provinces ne changent pas d'heure. Nous fixons l'heure selon l'horloge de votre maison." },
      { q: "Les cours peuvent-ils être en français ?", a: "Le site et l'AI Ustaz sont en français. Pour l'enseignant en direct, indiquez dans le formulaire la langue dans laquelle votre enfant est le plus à l'aise. Avant l'essai, nous vous dirons si un enseignant qui la parle est libre." },
      { q: "Il n'y a pas de mosquée près de chez nous. Les cours en ligne suffisent-ils ?", a: "Pour apprendre à lire le Coran, une connexion et un coin calme suffisent. Une petite ville a donc le même choix que Montréal, et personne ne prend la route dans la neige pour une demi-heure de cours. Si vous pouvez aller à la mosquée pour le vendredi ou l'Aïd, continuez : elle donne aux enfants ce qu'un écran ne peut pas donner." },
    ],
    id: [
      { q: "Pelajaran di Kanada mengikuti zona waktu mana?", a: "Zona waktu Anda. Kanada punya enam zona waktu, jadi sebutkan kota Anda: pukul 17.00 di Toronto adalah pukul 18.30 di St. John's dan masih sore di wilayah barat. Tidak semua provinsi mengubah jam. Kami menyepakati jam menurut jam di rumah Anda." },
      { q: "Bisakah pelajaran dalam bahasa Prancis?", a: "Situs dan AI Ustaz tersedia dalam bahasa Prancis dan Inggris. Untuk guru langsung, tulis di formulir bahasa yang paling nyaman bagi anak Anda. Sebelum uji coba, kami beri tahu apakah ada guru yang menguasainya." },
      { q: "Tidak ada masjid di dekat kami. Apakah belajar online bisa berhasil?", a: "Bisa. Yang dibutuhkan hanya internet dan sudut yang tenang, jadi kota kecil punya pilihan yang sama dengan Toronto, dan tidak perlu menyetir di tengah salju demi pelajaran setengah jam. Jika sesekali bisa ke masjid untuk Jumat atau Id, teruskan. Di sana anak mendapat sesuatu yang tidak bisa diberikan layar." },
    ],
  },
  australia: {
    en: [
      { q: "Which Australian time zone are lessons in?", a: "Yours. Sydney, Melbourne, Canberra, Hobart and Adelaide move their clocks in October and April. Brisbane, Perth and Darwin do not. Tell us your city and we agree the time by your local clock." },
      { q: "Australia is hours ahead. Will a teacher really be free after school?", a: "This is an easy time to teach. 4pm in Sydney is mid-morning in South Asia, so your child's teacher does not have to work in the middle of the night. Tell us the times that suit you and we confirm the teacher before the trial." },
      { q: "Our child goes to Islamic school on Saturday. What does this add?", a: "A weekend class teaches many subjects to many children in a few hours. Here one teacher listens to one child for the whole lesson, 3 or 5 days a week, and reading grows from that regular listening. Tell the teacher which page your child is on at the weekend school, so that the two do not pull in different directions." },
    ],
    ur: [
      { q: "آسٹریلیا میں کلاس کس ٹائم زون کے مطابق ہوگی؟", a: "آپ کے اپنے ٹائم زون کے مطابق۔ سڈنی، میلبورن، کینبرا، ہوبارٹ اور ایڈیلیڈ میں اکتوبر اور اپریل میں گھڑیاں بدلتی ہیں، جبکہ برسبین، پرتھ اور ڈارون میں نہیں۔ اپنا شہر بتائیں، وقت آپ کی مقامی گھڑی کے مطابق طے ہوگا۔" },
      { q: "آسٹریلیا کا وقت آگے ہے، کیا اسکول کے بعد واقعی استاد ملیں گے؟", a: "یہ پڑھانے کے لیے آسان وقت ہے۔ جب سڈنی میں شام کے 4 بجتے ہیں تو جنوبی ایشیا میں صبح کا وقت ہوتا ہے، اس لیے استاد کو آدھی رات میں نہیں پڑھانا پڑتا۔ اپنے مناسب اوقات بتائیں، ہم ٹرائل سے پہلے استاد کی تصدیق کر دیتے ہیں۔" },
      { q: "بچہ ہفتے کو اسلامک اسکول جاتا ہے، اس سے مزید کیا ملے گا؟", a: "ہفتہ وار کلاس میں چند گھنٹوں میں بہت سے بچوں کو کئی مضامین پڑھائے جاتے ہیں۔ یہاں ایک استاد پورا سبق ایک ہی بچے کو سنتے ہیں، ہفتے میں 3 یا 5 دن، اور پڑھائی اسی باقاعدہ سننے سے بہتر ہوتی ہے۔ استاد کو بتا دیں کہ بچہ وہاں کس صفحے پر ہے تاکہ دونوں جگہ ایک ہی سمت رہے۔" },
    ],
    ar: [
      { q: "بأي توقيت تكون الدروس في أستراليا؟", a: "بتوقيتك أنت. تتغير الساعة في سيدني وملبورن وكانبرا وهوبارت وأديلايد في أكتوبر وأبريل، ولا تتغير في بريزبن وبيرث وداروين. أخبرنا بمدينتك ونتفق على الموعد حسب ساعتك المحلية." },
      { q: "أستراليا تسبق غيرها بساعات. هل يتوفر معلم فعلًا بعد المدرسة؟", a: "هذا وقت سهل للتدريس. الرابعة عصرًا في سيدني هي منتصف الصباح في جنوب آسيا، فلا يضطر المعلم إلى العمل في منتصف الليل. أخبرنا بالأوقات التي تناسبك، ونؤكد لك المعلم قبل التجربة." },
      { q: "طفلنا يذهب إلى المدرسة الإسلامية يوم السبت. ماذا يضيف هذا؟", a: "حصة نهاية الأسبوع تعلّم أطفالًا كثيرين مواد كثيرة في ساعات قليلة. أما هنا فمعلم واحد يستمع إلى طفل واحد طوال الدرس، 3 أو 5 أيام في الأسبوع، والقراءة تنمو بهذا الاستماع المنتظم. أخبر المعلم بالصفحة التي وصل إليها هناك حتى يسير الاثنان معًا." },
    ],
    fr: [
      { q: "Dans quel fuseau horaire ont lieu les cours en Australie ?", a: "Le vôtre. Sydney, Melbourne, Canberra, Hobart et Adélaïde changent d'heure en octobre et en avril. Brisbane, Perth et Darwin, non. Dites-nous votre ville et nous fixons l'heure selon votre horloge locale." },
      { q: "L'Australie a plusieurs heures d'avance. Un enseignant sera-t-il vraiment libre après l'école ?", a: "C'est une heure facile pour enseigner. Quand il est 16 h à Sydney, c'est le milieu de la matinée en Asie du Sud : l'enseignant n'a donc pas à travailler en pleine nuit. Donnez-nous vos créneaux et nous confirmons l'enseignant avant l'essai." },
      { q: "Notre enfant va à l'école islamique le samedi. Qu'est-ce que cela ajoute ?", a: "Un cours de week-end enseigne beaucoup de matières à beaucoup d'enfants en quelques heures. Ici, un enseignant écoute un seul enfant pendant tout le cours, 3 ou 5 jours par semaine, et c'est cette écoute régulière qui fait progresser la lecture. Dites-lui à quelle page votre enfant en est, pour que les deux aillent dans le même sens." },
    ],
    id: [
      { q: "Pelajaran di Australia mengikuti zona waktu mana?", a: "Zona waktu Anda. Sydney, Melbourne, Canberra, Hobart, dan Adelaide mengubah jam pada Oktober dan April. Brisbane, Perth, dan Darwin tidak. Sebutkan kota Anda dan kami sepakati jam menurut waktu setempat." },
      { q: "Waktu Australia lebih cepat. Apakah benar ada guru setelah jam sekolah?", a: "Ini justru jam yang mudah untuk mengajar. Pukul 16.00 di Sydney masih pagi menjelang siang di Asia Selatan, jadi guru tidak perlu mengajar tengah malam. Beri tahu jam yang cocok dan kami pastikan gurunya sebelum uji coba." },
      { q: "Anak kami ikut sekolah Islam hari Sabtu. Apa tambahannya di sini?", a: "Kelas akhir pekan mengajarkan banyak pelajaran kepada banyak anak dalam beberapa jam. Di sini satu guru menyimak satu anak sepanjang pelajaran, 3 atau 5 hari seminggu, dan bacaan berkembang dari simakan yang teratur itu. Beri tahu guru halaman terakhir anak Anda supaya keduanya searah." },
    ],
  },
  uae: {
    en: [
      { q: "What time are lessons in the UAE?", a: "You choose. The UAE does not change its clocks, so your lesson can stay at the same hour all year. Most schools finish early on Friday, and Saturday and Sunday are free, which leaves room for a calm morning lesson." },
      { q: "My child already has Islamic Education at school. Why add this?", a: "School teaches one lesson to a whole class. Reading the Quran well needs someone to hear your child alone and stop at every mistake, and that is what a one-to-one teacher does. If your child already reads fluently with tajweed, look at Hifz instead." },
      { q: "We may move to another country. What happens to the lessons?", a: "They can go with you. Your child keeps the same course and the same place in the book wherever you live. Only the hour changes: tell your teacher the new city and agree a new time." },
    ],
    ur: [
      { q: "امارات میں کلاس کا وقت کیا ہوگا؟", a: "وقت آپ چنتے ہیں۔ امارات میں گھڑیاں نہیں بدلتیں، اس لیے سبق سارا سال ایک ہی وقت پر رہ سکتا ہے۔ جمعے کو اکثر اسکول جلدی ختم ہوتے ہیں اور ہفتہ اتوار چھٹی ہوتی ہے، تو صبح سکون سے سبق ہو سکتا ہے۔" },
      { q: "بچہ اسکول میں اسلامیات پڑھتا ہے، پھر اس کی کیا ضرورت؟", a: "اسکول میں ایک سبق پوری کلاس کو پڑھایا جاتا ہے۔ قرآن اچھا پڑھنے کے لیے ضروری ہے کہ کوئی بچے کو اکیلے سنے اور ہر غلطی پر روکے، اور ون ٹو ون استاد یہی کرتے ہیں۔ اگر بچہ پہلے ہی تجوید سے روانی کے ساتھ پڑھتا ہے تو حفظ کورس دیکھیں۔" },
      { q: "ہم کسی اور ملک منتقل ہو سکتے ہیں، تب سبق کا کیا ہوگا؟", a: "سبق آپ کے ساتھ جا سکتے ہیں۔ آپ جہاں بھی رہیں، بچے کا کورس اور کتاب میں اس کی جگہ وہی رہتی ہے۔ صرف وقت بدلتا ہے: استاد کو نیا شہر بتائیں اور نیا وقت طے کر لیں۔" },
    ],
    ar: [
      { q: "ما مواعيد الدروس في الإمارات؟", a: "أنت تختار. لا تتغير الساعة في الإمارات، فيمكن أن يبقى الدرس في الموعد نفسه طوال العام. وتنتهي معظم المدارس مبكرًا يوم الجمعة، والسبت والأحد عطلة، مما يتيح درسًا هادئًا في الصباح." },
      { q: "طفلي يدرس التربية الإسلامية في المدرسة. فلماذا هذه الدروس؟", a: "المدرسة تعلّم الصف كله درسًا واحدًا. أما إتقان القراءة فيحتاج إلى من يستمع إلى طفلك وحده ويقف عند كل خطأ، وهذا عمل المعلم في الدرس الفردي. وإن كان طفلك يقرأ بطلاقة وتجويد فاطلع على دورة الحفظ." },
      { q: "قد ننتقل إلى بلد آخر. ماذا يحدث للدروس؟", a: "يمكن أن تنتقل معكم. يبقى طفلك في الدورة نفسها وعند الموضع نفسه من الكتاب أينما سكنتم. الموعد وحده يتغير: أخبروا المعلم بالمدينة الجديدة واتفقوا على وقت جديد." },
    ],
    fr: [
      { q: "À quelle heure ont lieu les cours aux Émirats ?", a: "Vous choisissez. Les Émirats ne changent pas d'heure : le cours peut donc rester au même créneau toute l'année. La plupart des écoles finissent tôt le vendredi, et le samedi et le dimanche sont libres, ce qui laisse la place à un cours calme le matin." },
      { q: "Mon enfant a déjà l'éducation islamique à l'école. Pourquoi ajouter ceci ?", a: "L'école donne une même leçon à toute une classe. Pour bien lire le Coran, il faut quelqu'un qui écoute votre enfant seul et s'arrête à chaque erreur : c'est le rôle de l'enseignant en cours individuel. Si votre enfant lit déjà couramment avec le tajwid, regardez plutôt le Hifz." },
      { q: "Nous allons peut-être déménager dans un autre pays. Que deviennent les cours ?", a: "Ils peuvent vous suivre. Votre enfant garde le même cours et la même page du livre où que vous viviez. Seule l'heure change : indiquez la nouvelle ville à l'enseignant et convenez d'un nouvel horaire." },
    ],
    id: [
      { q: "Jam berapa pelajaran di Uni Emirat Arab?", a: "Anda yang memilih. UEA tidak mengubah jam, jadi pelajaran bisa tetap pada jam yang sama sepanjang tahun. Kebanyakan sekolah selesai lebih awal pada hari Jumat, dan Sabtu-Minggu libur, sehingga ada waktu untuk pelajaran pagi yang tenang." },
      { q: "Anak saya sudah belajar Pendidikan Islam di sekolah. Mengapa menambah ini?", a: "Sekolah mengajarkan satu pelajaran untuk seluruh kelas. Agar bacaan Al-Quran baik, perlu ada yang menyimak anak Anda seorang diri dan berhenti pada setiap kesalahan, dan itulah tugas guru satu lawan satu. Jika anak sudah lancar dengan tajwid, lihatlah Hifz." },
      { q: "Kami mungkin pindah negara. Bagaimana dengan pelajarannya?", a: "Pelajaran bisa ikut pindah. Anak Anda tetap di kursus dan halaman yang sama di mana pun Anda tinggal. Hanya jamnya yang berubah: beri tahu guru kota barunya dan sepakati jam baru." },
    ],
  },
  germany: {
    en: [
      { q: "What time are lessons in Germany?", a: "You choose, in German time. After school or early evening suits most children, and adults can learn after work. The clocks change in March and October, so settle the new time with your teacher a week before." },
      { q: "Do you teach in German?", a: "The website is not in German yet. It is in English, Urdu, Arabic, French and Indonesian. Tell us on the form which languages your child speaks, and before the trial we will tell you whether we have a teacher who suits." },
    ],
    ur: [
      { q: "جرمنی میں کلاس کا وقت کیا ہوگا؟", a: "وقت آپ چنتے ہیں، جرمنی کے وقت کے مطابق۔ اکثر بچوں کے لیے اسکول کے بعد یا شام کا وقت مناسب ہے، اور بڑے کام کے بعد پڑھ سکتے ہیں۔ مارچ اور اکتوبر میں گھڑیاں بدلتی ہیں، اس لیے نیا وقت استاد سے ایک ہفتہ پہلے طے کر لیں۔" },
      { q: "کیا آپ جرمن زبان میں پڑھاتے ہیں؟", a: "ویب سائٹ ابھی جرمن میں نہیں ہے۔ یہ اردو، انگریزی، عربی، فرانسیسی اور انڈونیشی میں ہے۔ فارم میں لکھ دیں کہ بچہ کون سی زبانیں بولتا ہے، ٹرائل سے پہلے ہم بتا دیں گے کہ مناسب استاد موجود ہیں یا نہیں۔" },
    ],
    ar: [
      { q: "ما مواعيد الدروس في ألمانيا؟", a: "أنت تختار، وبتوقيت ألمانيا. يناسب معظم الأطفال ما بعد المدرسة أو أول المساء، ويمكن للكبار أن يتعلموا بعد العمل. تتغير الساعة في مارس وأكتوبر، فاتفق مع المعلم على الوقت الجديد قبلها بأسبوع." },
      { q: "هل تدرّسون بالألمانية؟", a: "الموقع ليس بالألمانية بعد، بل بالعربية والإنجليزية والأوردية والفرنسية والإندونيسية. اكتب في النموذج اللغات التي يتحدثها طفلك، وسنخبرك قبل التجربة هل لدينا معلم مناسب." },
    ],
    fr: [
      { q: "À quelle heure ont lieu les cours en Allemagne ?", a: "Vous choisissez, à l'heure allemande. Après l'école ou en début de soirée convient à la plupart des enfants, et les adultes peuvent apprendre après le travail. L'heure change en mars et en octobre : convenez du nouvel horaire avec l'enseignant une semaine avant." },
      { q: "Enseignez-vous en allemand ?", a: "Le site n'est pas encore en allemand. Il est en français, anglais, arabe, ourdou et indonésien. Indiquez dans le formulaire les langues que parle votre enfant et, avant l'essai, nous vous dirons si nous avons un enseignant qui convient." },
    ],
    id: [
      { q: "Jam berapa pelajaran di Jerman?", a: "Anda yang memilih, menurut waktu Jerman. Setelah sekolah atau awal malam cocok untuk kebanyakan anak, dan orang dewasa bisa belajar setelah bekerja. Jam berubah pada Maret dan Oktober, jadi sepakati jam baru dengan guru seminggu sebelumnya." },
      { q: "Apakah Anda mengajar dalam bahasa Jerman?", a: "Situs ini belum tersedia dalam bahasa Jerman. Tersedia dalam bahasa Indonesia, Inggris, Arab, Prancis, dan Urdu. Tulis di formulir bahasa yang dikuasai anak Anda, dan sebelum uji coba kami beri tahu apakah ada guru yang cocok." },
    ],
  },
  indonesia: {
    en: [
      { q: "What time are lessons in Indonesia?", a: "You choose, in WIB, WITA or WIT. Many families keep the time after Maghrib for the Quran, and a lesson fits there well. Indonesia does not change its clocks, so the hour can stay the same all year." },
      { q: "Our child already goes to a TPA or TPQ. What does this add?", a: "At a TPA one teacher hears many children in turn. Here the teacher hears only your child for 30 minutes, so there is time to correct every letter. The two go well together: tell the teacher which Iqra book or juz your child has reached." },
      { q: "Why are the fees in dollars?", a: "Because families join from many countries. Your bank or card converts the amount to rupiah at its own rate, so check that rate before you subscribe. The 5 trial days cost nothing." },
    ],
    ur: [
      { q: "انڈونیشیا میں کلاس کا وقت کیا ہوگا؟", a: "وقت آپ چنتے ہیں، WIB، WITA یا WIT کے مطابق۔ بہت سے خاندان مغرب کے بعد کا وقت قرآن کے لیے رکھتے ہیں اور سبق وہیں آسانی سے آ جاتا ہے۔ انڈونیشیا میں گھڑیاں نہیں بدلتیں، اس لیے سارا سال ایک ہی وقت رہ سکتا ہے۔" },
      { q: "بچہ پہلے ہی TPA یا TPQ جاتا ہے، اس سے مزید کیا ملے گا؟", a: "TPA میں ایک استاد باری باری بہت سے بچوں کو سنتے ہیں۔ یہاں استاد 30 منٹ صرف آپ کے بچے کو سنتے ہیں، اس لیے ہر حرف درست کرنے کا وقت ہوتا ہے۔ دونوں ساتھ چل سکتے ہیں: استاد کو بتا دیں کہ بچہ اقرأ کی کس کتاب یا کس پارے پر ہے۔" },
      { q: "فیس ڈالر میں کیوں ہے؟", a: "کیونکہ خاندان کئی ملکوں سے شامل ہوتے ہیں۔ آپ کا بینک یا کارڈ رقم کو اپنے ریٹ پر روپیہ میں بدلتا ہے، اس لیے سبسکرائب کرنے سے پہلے ریٹ دیکھ لیں۔ ٹرائل کے 5 دن بالکل مفت ہیں۔" },
    ],
    ar: [
      { q: "ما مواعيد الدروس في إندونيسيا؟", a: "أنت تختار، بتوقيت غرب إندونيسيا أو وسطها أو شرقها. تخصص أسر كثيرة ما بعد المغرب للقرآن، وهو وقت مناسب للدرس. ولا تتغير الساعة في إندونيسيا، فيمكن أن يبقى الموعد ثابتًا طوال العام." },
      { q: "طفلنا يذهب إلى حلقة TPA أو TPQ. ماذا يضيف هذا؟", a: "في الحلقة يستمع معلم واحد إلى أطفال كثيرين بالدور. أما هنا فيستمع المعلم إلى طفلك وحده 30 دقيقة، فيجد الوقت لتصحيح كل حرف. ويسير الاثنان معًا جيدًا: أخبر المعلم بالكتاب أو الجزء الذي وصل إليه." },
      { q: "لماذا الرسوم بالدولار؟", a: "لأن الأسر تنضم إلينا من بلدان كثيرة. يحوّل بنكك أو بطاقتك المبلغ إلى الروبية بسعره الخاص، فاطلع عليه قبل الاشتراك. أما أيام التجربة الخمسة فمجانية." },
    ],
    fr: [
      { q: "À quelle heure ont lieu les cours en Indonésie ?", a: "Vous choisissez, en WIB, WITA ou WIT. Beaucoup de familles réservent au Coran le moment qui suit le Maghrib, et un cours s'y place bien. L'Indonésie ne change pas d'heure : l'horaire peut donc rester le même toute l'année." },
      { q: "Notre enfant va déjà à une TPA ou une TPQ. Qu'est-ce que cela ajoute ?", a: "À la TPA, un enseignant écoute beaucoup d'enfants à tour de rôle. Ici, il n'écoute que votre enfant pendant 30 minutes : il a le temps de corriger chaque lettre. Les deux vont bien ensemble : dites-lui à quel livre Iqra ou à quel juz il en est." },
      { q: "Pourquoi les tarifs sont-ils en dollars ?", a: "Parce que les familles viennent de nombreux pays. Votre banque ou votre carte convertit le montant en roupies à son propre taux : vérifiez-le avant de vous abonner. Les 5 jours d'essai sont gratuits." },
    ],
    id: [
      { q: "Jam berapa pelajaran di Indonesia?", a: "Anda yang memilih, dalam WIB, WITA, atau WIT. Banyak keluarga menyediakan waktu setelah Magrib untuk mengaji, dan pelajaran cocok di jam itu. Indonesia tidak mengubah jam, jadi jadwalnya bisa tetap sepanjang tahun." },
      { q: "Anak kami sudah ikut TPA atau TPQ. Apa tambahannya di sini?", a: "Di TPA satu guru menyimak banyak anak bergantian. Di sini guru hanya menyimak anak Anda selama 30 menit, jadi ada waktu untuk memperbaiki setiap huruf. Keduanya bisa berjalan bersama: beri tahu guru jilid Iqra atau juz terakhir anak Anda." },
      { q: "Mengapa biayanya dalam dolar?", a: "Karena keluarga bergabung dari banyak negara. Bank atau kartu Anda mengubahnya ke rupiah dengan kurs mereka, jadi periksa kursnya sebelum berlangganan. Uji coba 5 hari gratis." },
    ],
  },
  saudi: {
    en: [
      { q: "What time are lessons in Saudi Arabia?", a: "You choose. Saudi Arabia does not change its clocks, so the hour can stay the same all year. Friday and Saturday are free from school, and in Ramadan, when day and night change places, ask your teacher for a new time." },
      { q: "My child already speaks Arabic. What will they learn?", a: "Speaking Arabic is not the same as reciting the Quran. Tajweed has its own rules for where each letter is made, how long a vowel is held and where to stop, and Nazra teaches these. A child who already recites correctly can go straight to Hifz." },
    ],
    ur: [
      { q: "سعودی عرب میں کلاس کا وقت کیا ہوگا؟", a: "وقت آپ چنتے ہیں۔ سعودی عرب میں گھڑیاں نہیں بدلتیں، اس لیے سارا سال ایک ہی وقت رہ سکتا ہے۔ جمعہ اور ہفتہ اسکول سے چھٹی ہوتی ہے، اور رمضان میں جب دن رات کا معمول بدل جائے تو استاد سے نیا وقت طے کر لیں۔" },
      { q: "بچہ عربی بولتا ہے، پھر وہ کیا سیکھے گا؟", a: "عربی بولنا اور قرآن کی تلاوت الگ چیزیں ہیں۔ تجوید کے اپنے قاعدے ہیں: حرف کہاں سے نکلتا ہے، مد کتنی لمبی ہے اور وقف کہاں کرنا ہے۔ ناظرہ میں یہی سکھایا جاتا ہے۔ جو بچہ پہلے ہی صحیح پڑھتا ہے وہ سیدھا حفظ شروع کر سکتا ہے۔" },
    ],
    ar: [
      { q: "ما مواعيد الدروس في السعودية؟", a: "أنت تختار. لا تتغير الساعة في المملكة، فيمكن أن يبقى الموعد ثابتًا طوال العام. والجمعة والسبت عطلة من المدرسة، وفي رمضان حين يتبدل نظام اليوم اتفق مع المعلم على موعد جديد." },
      { q: "طفلي يتحدث العربية. فماذا سيتعلم؟", a: "التحدث بالعربية غير تلاوة القرآن. للتجويد أحكامه: مخرج كل حرف، ومقدار المد، ومواضع الوقف، وهذا ما تعلّمه دورة الناظرة. ومن كان يقرأ قراءة صحيحة يمكنه أن يبدأ الحفظ مباشرة." },
    ],
    fr: [
      { q: "À quelle heure ont lieu les cours en Arabie saoudite ?", a: "Vous choisissez. L'Arabie saoudite ne change pas d'heure : l'horaire peut donc rester le même toute l'année. Il n'y a pas école le vendredi et le samedi, et pendant le Ramadan, quand le rythme s'inverse, demandez un nouvel horaire à l'enseignant." },
      { q: "Mon enfant parle déjà arabe. Qu'apprendra-t-il ?", a: "Parler arabe n'est pas réciter le Coran. Le tajwid a ses propres règles : d'où vient chaque lettre, combien de temps tenir une voyelle, où s'arrêter. C'est ce qu'enseigne le cours Nazra. Un enfant qui récite déjà correctement peut commencer directement le Hifz." },
    ],
    id: [
      { q: "Jam berapa pelajaran di Arab Saudi?", a: "Anda yang memilih. Arab Saudi tidak mengubah jam, jadi jadwalnya bisa tetap sepanjang tahun. Jumat dan Sabtu libur sekolah, dan pada bulan Ramadan, saat pola siang dan malam berubah, mintalah jam baru kepada guru." },
      { q: "Anak saya sudah bisa berbahasa Arab. Apa yang akan ia pelajari?", a: "Berbicara bahasa Arab tidak sama dengan membaca Al-Quran. Tajwid punya aturannya sendiri: tempat keluarnya huruf, panjang mad, dan tempat berhenti. Itulah yang diajarkan Nazra. Anak yang bacaannya sudah benar bisa langsung ke Hifz." },
    ],
  },
};
