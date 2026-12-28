import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ApprovedReviews } from "@/components/shared/approved-reviews";
import CourseDetailClient from "@/components/courses/course-detail-client";

import { SITE_URL as BASE_URL, localeMetadataAlternates, openGraphBase } from "@/lib/site-config";
import {
  COURSE_SLUG_TO_KEY,
  aiOnlyMonthly,
  courseDescription,
  feeSentence,
  liveTeacherPrice,
  oneOnOneMonthly,
} from "@/lib/pricing";
import { getPricing } from "@/lib/pricing-server";
import { breadcrumbJsonLd } from "@/lib/seo/breadcrumbs";
import { articlesAbout } from "@/lib/content/articles";
import type { SiteLocale } from "@/lib/content/languages";
import { COURSE_GUIDES } from "@/lib/data/course-guides";
import { termsQuestions } from "@/lib/data/questions";

const courseInfo: Record<
  string,
  {
    nameEn: string;
    nameUr: string;
    nameAr: string;
    nameFr: string;
    nameId: string;
  }
> = {
  "nazra-quran": {
    nameEn: "Nazra Quran — Learn to Read Quran",
    nameUr: "ناظرہ قرآن — قرآن پاک پڑھنا سیکھیں",
    nameAr: "الناظرة — تعلم قراءة القرآن",
    nameFr: "Nazra Coran — Apprendre à lire le Coran",
    nameId: "Nazra Quran — Belajar Membaca Quran",
  },
  "hifz-quran": {
    nameEn: "Hifz Quran — Memorize the Holy Quran",
    nameUr: "حفظ قرآن — قرآن پاک حفظ کریں",
    nameAr: "حفظ القرآن — احفظ القرآن الكريم",
    nameFr: "Hifz Coran — Mémoriser le Saint Coran",
    nameId: "Hifz Quran — Hafal Al-Quran",
  },
  "arabic-language": {
    nameEn: "Arabic Language — Learn Arabic for Quran",
    nameUr: "عربی زبان — قرآن کے لیے عربی سیکھیں",
    nameAr: "اللغة العربية — تعلم العربية للقرآن",
    nameFr: "Langue Arabe — Apprendre l'arabe pour le Coran",
    nameId: "Bahasa Arab — Belajar Bahasa Arab untuk Quran",
  },
  "aalim-course": {
    nameEn: "Aalim Course — Dars-e-Nizami Online",
    nameUr: "عالم کورس — آن لائن درس نظامی",
    nameAr: "دورة العالم — درس نظامي أونلاين",
    nameFr: "Cours Aalim — Dars-e-Nizami en ligne",
    nameId: "Kursus Aalim — Dars-e-Nizami Online",
  },
};

type LocaleKey = "en" | "ur" | "ar" | "fr" | "id";

function getCourseTitle(
  info: (typeof courseInfo)[string],
  locale: string
): string {
  const nameMap: Record<LocaleKey, string> = {
    en: info.nameEn,
    ur: info.nameUr,
    ar: info.nameAr,
    fr: info.nameFr,
    id: info.nameId,
  };
  return nameMap[locale as LocaleKey] || info.nameEn;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const info = courseInfo[slug];

  if (!info) {
    return { title: "Course Not Found" };
  }

  const title = getCourseTitle(info, locale);
  const pricing = await getPricing();
  const course = COURSE_SLUG_TO_KEY[slug];
  // In the page's own language. Arabic, French and Indonesian pages used to
  // carry the English description, and that is what Google showed there.
  const description = courseDescription(COURSE_GUIDES[course][locale as SiteLocale].description, locale, pricing, course);

  return {
    title,
    description,
    alternates: localeMetadataAlternates(locale, `/courses/${slug}`),
    openGraph: {
      ...openGraphBase(locale),
      title,
      description,
      url: `${BASE_URL}/${locale}/courses/${slug}`,
      type: "website",
    },
  };
}

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const info = courseInfo[slug];
  if (!info) notFound();

  const lang = locale as SiteLocale;
  const courseKey = COURSE_SLUG_TO_KEY[slug];
  const guide = COURSE_GUIDES[courseKey][lang];
  const [pricing, articles, tCommon] = await Promise.all([
    getPricing(),
    articlesAbout(lang, { course: courseKey }, 3),
    getTranslations("common"),
  ]);
  // Structured data states the full range for this course: the AI-only fee
  // at the bottom, the dearest live-teacher fee at the top.
  const lowPrice = aiOnlyMonthly(pricing, courseKey);
  const highPrice = Math.max(lowPrice, oneOnOneMonthly(pricing, courseKey, 5), liveTeacherPrice(pricing, courseKey).amount);

  const courseJsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: getCourseTitle(info, locale),
    description: `${guide.description} ${feeSentence(locale, pricing, courseKey)}`,
    provider: {
      "@type": "Organization",
      name: "Tibyaan Academy",
      url: BASE_URL,
    },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: pricing.currency,
      lowPrice: String(lowPrice),
      highPrice: String(highPrice),
      offerCount: courseKey === "hifz" ? "2" : "3",
      availability: "https://schema.org/InStock",
    },
    educationalLevel: "Beginner to Advanced",
    inLanguage: ["en", "ur", "ar", "fr", "id"],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            courseJsonLd,
            breadcrumbJsonLd(locale, [
              { name: tCommon("courses"), path: "/courses" },
              { name: getCourseTitle(info, locale), path: `/courses/${slug}` },
            ]),
          ]),
        }}
      />
      <CourseDetailClient
        pricing={pricing}
        guide={{ ...guide, questions: [...guide.questions, ...termsQuestions(lang, pricing, courseKey)] }}
        articles={articles}
        reviews={<ApprovedReviews course={courseKey} />}
      />
    </>
  );
}
