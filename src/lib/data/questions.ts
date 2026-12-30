import type { SiteLocale } from "@/lib/content/languages";
import { feeSentence, type CourseKey, type PricingConfig } from "@/lib/pricing";

export interface Question {
  q: string;
  a: string;
}

/**
 * The academy's terms, in one place, for every page that states them.
 *
 * The FAQ page once promised 20% and 30% family discounts while checkout gave
 * 15% and 20%. Every figure here comes from the pricing config.
 */
export function discountSentence(locale: string, pricing: PricingConfig): string {
  const { secondChildPercent: second, thirdChildOnwardPercent: third } = pricing.familyDiscount;
  switch (locale) {
    case "ur":
      return `دوسرے بچے کی فیس ${second}% کم ہے اور تیسرے سے آگے ہر بچے کی ${third}% کم۔`;
    case "ar":
      return `خصم ${second}% للطفل الثاني، و${third}% للطفل الثالث وكل من بعده.`;
    case "fr":
      return `Le deuxième enfant paie ${second} % de moins, le troisième et les suivants ${third} % de moins.`;
    case "id":
      return `Anak kedua membayar ${second}% lebih murah, anak ketiga dan seterusnya ${third}% lebih murah.`;
    default:
      return `A second child pays ${second}% less, and a third or later child ${third}% less.`;
  }
}

const yearlySentence: Record<SiteLocale, (months: number) => string> = {
  en: (n) => `Fees are in US dollars. A yearly plan costs ${n} months instead of 12.`,
  ur: (n) => `فیس امریکی ڈالر میں ہے۔ سالانہ پلان میں 12 کی جگہ ${n} ماہ کی فیس لگتی ہے۔`,
  ar: (n) => `الرسوم بالدولار الأمريكي. وفي الاشتراك السنوي تدفع رسوم ${n} أشهر بدل 12.`,
  fr: (n) => `Les tarifs sont en dollars américains. La formule annuelle coûte ${n} mois au lieu de 12.`,
  id: (n) => `Biaya dalam dolar AS. Paket tahunan seharga ${n} bulan, bukan 12.`,
};

const TERMS: Record<SiteLocale, { fees: string; trial: Question; lesson: Question; female: Question; stop: Question }> = {
  en: {
    fees: "How much does it cost?",
    trial: {
      q: "How does the free trial work?",
      a: "Send us the short form. We message you on WhatsApp and agree a day and a time, and you meet the teacher on Zoom. You have 5 days free, no card is needed, and nothing is charged automatically at the end.",
    },
    lesson: {
      q: "What is a lesson like?",
      a: "One teacher and one student on Zoom for 30 minutes, 3 or 5 days a week. Hifz is always 5 days. A phone, tablet or computer is enough. Between lessons you can put questions to our AI Ustaz at any hour.",
    },
    female: {
      q: "Can I ask for a female teacher?",
      a: "Yes. Say so when you ask for the trial. Before it starts we tell you honestly whether a female teacher is free at the time you want.",
    },
    stop: {
      q: "Can I stop, or get my money back?",
      a: "You can cancel at any time. If you change your mind within 7 days of subscribing, you get a full refund.",
    },
  },
  ur: {
    fees: "فیس کتنی ہے؟",
    trial: {
      q: "مفت ٹرائل کیسے ہوتا ہے؟",
      a: "چھوٹا سا فارم بھیج دیں۔ ہم واٹس ایپ پر آپ سے دن اور وقت طے کرتے ہیں، پھر Zoom پر استاد سے ملاقات ہوتی ہے۔ 5 دن مفت ہیں، کارڈ کی ضرورت نہیں، اور آخر میں خود بخود کوئی رقم نہیں کٹتی۔",
    },
    lesson: {
      q: "سبق کیسا ہوتا ہے؟",
      a: "Zoom پر ایک استاد اور ایک طالب علم، 30 منٹ، ہفتے میں 3 یا 5 دن۔ حفظ ہمیشہ 5 دن ہوتا ہے۔ فون، ٹیبلٹ یا کمپیوٹر کافی ہے۔ سبق کے علاوہ کسی بھی وقت AI استاذ سے سوال پوچھ سکتے ہیں۔",
    },
    female: {
      q: "کیا خاتون استاد مل سکتی ہیں؟",
      a: "جی ہاں، ٹرائل مانگتے وقت بتا دیں۔ ٹرائل شروع ہونے سے پہلے ہم صاف بتا دیتے ہیں کہ آپ کے وقت پر خاتون استاد دستیاب ہیں یا نہیں۔",
    },
    stop: {
      q: "کیا میں چھوڑ سکتا ہوں یا رقم واپس لے سکتا ہوں؟",
      a: "آپ جب چاہیں سبسکرپشن ختم کر سکتے ہیں۔ سبسکرائب کرنے کے 7 دن کے اندر ارادہ بدل جائے تو پوری رقم واپس ملتی ہے۔",
    },
  },
  ar: {
    fees: "كم تبلغ الرسوم؟",
    trial: {
      q: "كيف تعمل التجربة المجانية؟",
      a: "أرسل النموذج القصير، فنراسلك على واتساب ونتفق على اليوم والوقت، ثم تلتقي بالمعلم على Zoom. التجربة 5 أيام مجانًا، بلا بطاقة، ولا يُخصم شيء تلقائيًا عند نهايتها.",
    },
    lesson: {
      q: "كيف يكون الدرس؟",
      a: "معلم واحد وطالب واحد على Zoom لمدة 30 دقيقة، 3 أو 5 أيام في الأسبوع. أما الحفظ فخمسة أيام دائمًا. يكفي هاتف أو جهاز لوحي أو حاسوب. وبين الدروس يمكنك سؤال الأستاذ الذكي في أي ساعة.",
    },
    female: {
      q: "هل يمكنني طلب معلمة؟",
      a: "نعم. اذكر ذلك عند طلب التجربة، وسنخبرك بصراحة قبل بدايتها هل تتوفر معلمة في الوقت الذي تريده.",
    },
    stop: {
      q: "هل يمكنني التوقف أو استرداد المبلغ؟",
      a: "يمكنك الإلغاء في أي وقت. وإذا غيّرت رأيك خلال 7 أيام من الاشتراك فلك استرداد كامل المبلغ.",
    },
  },
  fr: {
    fees: "Combien ça coûte ?",
    trial: {
      q: "Comment se passe l'essai gratuit ?",
      a: "Envoyez-nous le petit formulaire. Nous vous écrivons sur WhatsApp pour convenir d'un jour et d'une heure, puis vous rencontrez l'enseignant sur Zoom. L'essai dure 5 jours, sans carte bancaire, et rien n'est prélevé automatiquement à la fin.",
    },
    lesson: {
      q: "À quoi ressemble un cours ?",
      a: "Un enseignant et un élève sur Zoom pendant 30 minutes, 3 ou 5 jours par semaine. Le Hifz a toujours lieu 5 jours. Un téléphone, une tablette ou un ordinateur suffit. Entre deux cours, vous pouvez poser vos questions à l'AI Ustaz à toute heure.",
    },
    female: {
      q: "Peut-on demander une enseignante ?",
      a: "Oui. Dites-le en demandant l'essai. Avant qu'il commence, nous vous dirons franchement si une enseignante est libre à l'heure souhaitée.",
    },
    stop: {
      q: "Puis-je arrêter ou être remboursé ?",
      a: "Vous pouvez résilier à tout moment. Si vous changez d'avis dans les 7 jours suivant l'abonnement, vous êtes remboursé intégralement.",
    },
  },
  id: {
    fees: "Berapa biayanya?",
    trial: {
      q: "Bagaimana cara kerja uji coba gratis?",
      a: "Kirim formulir singkat. Kami menghubungi Anda lewat WhatsApp untuk menentukan hari dan jam, lalu Anda bertemu guru di Zoom. Gratis 5 hari, tanpa kartu, dan tidak ada tagihan otomatis di akhir.",
    },
    lesson: {
      q: "Seperti apa satu pelajaran?",
      a: "Satu guru dan satu murid di Zoom selama 30 menit, 3 atau 5 hari seminggu. Hifz selalu 5 hari. Cukup dengan ponsel, tablet, atau komputer. Di luar jam pelajaran, Anda bisa bertanya kepada AI Ustaz kapan saja.",
    },
    female: {
      q: "Bisakah meminta guru perempuan?",
      a: "Bisa. Sampaikan saat meminta uji coba. Sebelum dimulai, kami beri tahu dengan jujur apakah ada guru perempuan pada jam yang Anda inginkan.",
    },
    stop: {
      q: "Bisakah saya berhenti atau meminta uang kembali?",
      a: "Anda bisa berhenti kapan saja. Jika berubah pikiran dalam 7 hari setelah berlangganan, uang Anda kembali penuh.",
    },
  },
};

/** Fees, trial, lessons, female teachers and refunds, as the site states them. */
export function termsQuestions(
  locale: SiteLocale,
  pricing: PricingConfig,
  course?: CourseKey
): Question[] {
  const { fees, trial, lesson, female, stop } = TERMS[locale];
  const answer = [
    feeSentence(locale, pricing, course),
    yearlySentence[locale](pricing.yearlyMonthsCharged),
    discountSentence(locale, pricing),
  ].join(" ");
  return [{ q: fees, a: answer }, trial, lesson, female, stop];
}
