import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { Star } from "lucide-react";

import { SITE_URL as BASE_URL, localeMetadataAlternates, openGraphBase } from "@/lib/site-config";
import { ReviewCards } from "@/components/shared/approved-reviews";
import { NothingYet } from "@/components/shared/nothing-yet";
import { robotsForList } from "@/lib/content/live-sections";
import { approvedReviews } from "@/lib/reviews";

const reviewsMeta: Record<string, { title: string; description: string }> = {
  ur: {
    title: "جائزے — تبیان اکیڈمی",
    description: "تبیان اکیڈمی کے طلبا کے تجربات اور جائزے پڑھیں۔",
  },
  ar: {
    title: "التقييمات — أكاديمية تبيان",
    description: "اقرأ تجارب وتقييمات طلاب أكاديمية تبيان.",
  },
  en: {
    title: "Reviews — Tibyaan Academy",
    description: "Read reviews and experiences from Tibyaan Academy students.",
  },
  fr: {
    title: "Avis — Tibyaan Academy",
    description: "Lisez les avis et expériences des étudiants de Tibyaan Academy.",
  },
  id: {
    title: "Ulasan — Tibyaan Academy",
    description: "Baca ulasan dan pengalaman siswa Tibyaan Academy.",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const meta = reviewsMeta[locale] || reviewsMeta.en;

  return {
    title: meta.title,
    description: meta.description,
    ...(await robotsForList("/reviews")),
    alternates: localeMetadataAlternates(locale, "/reviews"),
    openGraph: {
      ...openGraphBase(locale),
      title: meta.title,
      description: meta.description,
      url: `${BASE_URL}/${locale}/reviews`,
    },
  };
}

export default async function ReviewsPage() {
  const [t, reviews] = await Promise.all([getTranslations("reviewsSection"), approvedReviews()]);

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-accent/5 py-16 md:py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Star className="w-7 h-7 text-primary" />
            </div>
            <h1 className="text-3xl md:text-5xl font-bold text-primary">
              {t("title")}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">{t("howWeCollect")}</p>
          </div>
        </section>

        {/* Reviews Grid */}
        <section className="py-12 md:py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            {reviews.length > 0 ? <ReviewCards reviews={reviews} /> : <NothingYet message={t("noReviews")} />}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
