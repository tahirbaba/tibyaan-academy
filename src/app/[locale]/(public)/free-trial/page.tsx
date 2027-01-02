import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Check, MessageCircle } from "lucide-react";
import { ApprovedReviews } from "@/components/shared/approved-reviews";
import { Footer } from "@/components/shared/footer";
import { FreeTrialForm } from "@/components/shared/free-trial-form";
import { Link } from "@/i18n/navigation";
import { feeSentence, type CourseKey } from "@/lib/pricing";
import { getPricing } from "@/lib/pricing-server";
import { absoluteUrl, openGraphBase } from "@/lib/site-config";

/**
 * Where every ad and every "free trial" button sends people: one promise, one form, no menu to wander into.
 *
 * ?course=hifz&country=uk makes the headline repeat the ad and fills in the
 * form. Kept out of Google's results, because the same words are already on the
 * course and country pages and this must not compete with them.
 */
// Maps, not objects: the keys come from the address bar.
const COURSES = new Map<string, { key: CourseKey; title: string; name: string }>(Object.entries({
  nazra: { key: "nazra", title: "titleNazra", name: "Nazra Quran" },
  hifz: { key: "hifz", title: "titleHifz", name: "Hifz Quran" },
  arabic: { key: "arabic", title: "titleArabic", name: "Arabic Language" },
  aalim: { key: "aalim", title: "titleAalim", name: "Aalim Course" },
}));

const COUNTRIES = new Map(Object.entries({
  uk: "UK", usa: "USA", canada: "Canada", australia: "Australia", uae: "UAE",
  saudi: "Saudi Arabia", germany: "Germany", france: "France",
  indonesia: "Indonesia", pakistan: "Pakistan",
}));

type Search = Promise<Record<string, string | string[] | undefined>>;

const first = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value)?.toLowerCase() ?? "";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "freeTrialPage" });
  const title = t("metaTitle");
  const description = t("metaDescription");
  const url = absoluteUrl(locale, "/free-trial");
  return {
    title,
    description,
    robots: { index: false, follow: true },
    alternates: { canonical: url },
    openGraph: { ...openGraphBase(locale), title, description, url },
  };
}

export default async function FreeTrialPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Search;
}) {
  const [{ locale }, search] = await Promise.all([params, searchParams]);
  const [t, pricing] = await Promise.all([getTranslations("freeTrialPage"), getPricing()]);

  const chosen = COURSES.get(first(search.course));
  const course = chosen ?? COURSES.get("nazra")!;
  const country = COUNTRIES.get(first(search.country)) ?? "";

  return (
    <div className="flex flex-col min-h-screen">
      <header className="border-b bg-background">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl font-bold text-primary">Tibyaan</span>
            <span className="text-sm text-muted-foreground font-medium">Academy</span>
          </Link>
          <a
            href="https://wa.me/923129114002"
            className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
          >
            <MessageCircle className="w-5 h-5" />
            <span className="hidden sm:inline">{t("whatsapp")}</span>
            <span className="sm:hidden">WhatsApp</span>
          </a>
        </div>
      </header>

      <main className="flex-1 bg-muted/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 md:py-16 grid gap-10 lg:grid-cols-2 lg:gap-16 items-start">
          <div>
            <h1 className="text-3xl md:text-5xl font-bold text-primary leading-tight">
              {t(course.title)}
            </h1>
            <p className="mt-4 text-lg text-muted-foreground">{t("subtitle")}</p>
            <ul className="mt-6 space-y-3">
              {["point1", "point2", "point3", "point4"].map((key) => (
                <li key={key} className="flex items-start gap-3 text-foreground">
                  <Check className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                  {t(key)}
                </li>
              ))}
            </ul>

            <section className="hidden lg:block mt-10">
              <NextSteps t={t} />
            </section>
          </div>

          <div className="premium-card p-6 hover:!translate-y-0 md:p-8">
            <h2 className="text-2xl font-bold text-primary">{t("formTitle")}</h2>
            <p className="mt-1 mb-6 text-muted-foreground">{t("formSubtitle")}</p>
            <FreeTrialForm course={chosen?.name ?? ""} country={country} />
          </div>

          <section className="lg:hidden">
            <NextSteps t={t} />
          </section>

          <section className="lg:col-span-2 border-t pt-8">
            <h2 className="text-xl font-bold text-primary">{t("priceTitle")}</h2>
            <p className="mt-2 text-foreground">
              {feeSentence(locale, pricing, course.key)}{" "}
              <Link href="/pricing" className="text-primary font-medium underline">
                {t("priceLink")}
              </Link>
            </p>
          </section>
        </div>
        <ApprovedReviews course={chosen?.key} />
      </main>
      <Footer />
    </div>
  );
}

function NextSteps({ t }: { t: (key: string) => string }) {
  return (
    <>
      <h2 className="text-xl font-bold text-primary">{t("stepsTitle")}</h2>
      <ol className="mt-4 space-y-4">
        {["step1", "step2", "step3"].map((key, i) => (
          <li key={key} className="flex items-start gap-3 text-foreground">
            <span className="w-7 h-7 rounded-full bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center shrink-0">
              {i + 1}
            </span>
            <span className="pt-0.5">{t(key)}</span>
          </li>
        ))}
      </ol>
    </>
  );
}
