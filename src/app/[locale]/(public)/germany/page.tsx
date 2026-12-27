import type { Metadata } from "next";
import { getPricing } from "@/lib/pricing-server";
import { appendFeeSentence } from "@/lib/pricing";
import { CountryPageTemplate } from "@/components/country/country-page-template";
import { GERMANY_PAGE } from "@/lib/data/country-pages";
import { localeMetadataAlternates, absoluteUrl, openGraphBase } from "@/lib/site-config";

const metaByLocale: Record<string, { title: string; description: string }> = {
  en: { title: "Online Quran Classes in Germany | Tibyaan Academy", description: "One-to-one Quran lessons on Zoom for families in Germany, at German times. 5-day free trial." },
  ur: { title: "جرمنی میں آن لائن قرآن کلاسز | تبیان اکیڈمی", description: "جرمنی میں مسلم خاندانوں کے ساتھ آن لائن قرآن سیکھیں۔" },
  ar: { title: "تعلم القرآن أونلاين في ألمانيا | أكاديمية تبيان", description: "انضم للعائلات المسلمة في ألمانيا." },
  fr: { title: "Cours de Coran en ligne en Allemagne | Tibyaan Academy", description: "Rejoignez les familles musulmanes en Allemagne." },
  id: { title: "Kelas Quran Online Jerman | Tibyaan Academy", description: "Bergabunglah dengan keluarga Muslim di Jerman." },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const meta = metaByLocale[locale] || metaByLocale.en;
  // Short country descriptions get the fee sentence too, when it fits.
  const description = appendFeeSentence(meta.description, locale, await getPricing());
  return {
    title: meta.title,
    description,
    alternates: localeMetadataAlternates(locale, "/germany"),
    openGraph: {
      ...openGraphBase(locale), title: meta.title, description, url: absoluteUrl(locale, "/germany") },
  };
}

export default async function GermanyLandingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const pricing = await getPricing();
  return <CountryPageTemplate locale={locale} country="germany" data={GERMANY_PAGE} pricing={pricing} />;
}
