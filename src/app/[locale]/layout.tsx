import type { Metadata } from "next";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages } from "next-intl/server";
import { PUBLIC_CLIENT_NAMESPACES } from "@/i18n/client-namespaces";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { ThemeProvider } from "next-themes";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { PWAInstallPrompt } from "@/components/shared/pwa-install-prompt";
import { ServiceWorkerRegistration } from "@/components/shared/sw-register";
import { FloatingWhatsApp } from "@/components/shared/floating-whatsapp";
import { ExitIntentPopup } from "@/components/shared/exit-intent-popup";
import { WhatsAppClickTracker } from "@/components/shared/whatsapp-click-tracker";
import { AttributionCapture } from "@/components/shared/attribution-capture";
import { ConsentManager } from "@/components/shared/consent-manager";
import { adPixelIds } from "@/lib/ad-pixel-ids";

import { absoluteUrl, openGraphBase, shareLocale } from "@/lib/site-config";
import { getPricingOrNull } from "@/lib/pricing-server";
import { feeSentence } from "@/lib/pricing";

const localeMetadata: Record<
  string,
  { title: string; description: string }
> = {
  ur: {
    title: "تبیان اکیڈمی — آن لائن قرآن و اسلامی تعلیم",
    description:
      "قرآن، حفظ، عربی اور اسلامی علوم آن لائن سیکھیں — لائیو اساتذہ + AI استاذ کے ساتھ۔",
  },
  ar: {
    title: "أكاديمية تبيان — تعليم القرآن والعلوم الإسلامية",
    description:
      "تعلم القرآن والحفظ والعربية والعلوم الإسلامية عبر الإنترنت مع معلمين مباشرين + أستاذ ذكاء اصطناعي.",
  },
  en: {
    title: "Tibyaan Academy — Online Quran & Islamic Education",
    description:
      "Learn Quran, Hifz, Arabic & Islamic Sciences online with live teachers + AI Ustaz.",
  },
  fr: {
    title: "Tibyaan Academy — Éducation Coranique et Islamique en Ligne",
    description:
      "Apprenez le Coran, le Hifz, l'arabe et les sciences islamiques en ligne avec des enseignants en direct + AI Ustaz.",
  },
  id: {
    title: "Tibyaan Academy — Pendidikan Quran & Islam Online",
    description:
      "Belajar Quran, Hifz, Bahasa Arab & Ilmu Islam online dengan guru langsung + AI Ustaz.",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  // An unknown segment here is a 404 (e.g. /uk, whose real URL is /en/uk).
  // Emitting a self-canonical and hreflang for it would tell Google the 404 is
  // a real page, so return noindex metadata instead.
  if (!hasLocale(routing.locales, locale)) {
    return {
      title: "Page Not Found",
      robots: { index: false, follow: false },
    };
  }

  const base = localeMetadata[locale] || localeMetadata.en;
  // The price in the default description comes from the pricing config. If it
  // cannot be read, the sentence is left out rather than filled with a guess.
  const pricing = await getPricingOrNull();
  const meta = {
    title: base.title,
    description: pricing
      ? `${base.description} ${feeSentence(locale, pricing)}`
      : base.description,
  };

  // Link previews: English for Urdu pages (see shareLocale).
  const shareLang = shareLocale(locale);
  const shareBase = localeMetadata[shareLang] || localeMetadata.en;
  const share = {
    title: shareBase.title,
    description: pricing
      ? `${shareBase.description} ${feeSentence(shareLang, pricing)}`
      : shareBase.description,
  };

  return {
    title: meta.title,
    description: meta.description,
    // No canonical here. A page that forgot its own inherited the home page's,
    // which told Google that every teacher profile was a copy of the home page.
    openGraph: {
      ...openGraphBase(locale),
      title: share.title,
      description: share.description,
      url: absoluteUrl(locale),
      locale: locale,
      alternateLocale: routing.locales.filter((l) => l !== locale),
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // Only the namespaces public pages use go to the browser; the dashboard
  // layouts add a provider with everything (src/i18n/client-namespaces.ts).
  const allMessages = await getMessages();
  const publicMessages = Object.fromEntries(
    PUBLIC_CLIENT_NAMESPACES.filter((ns) => ns in allMessages).map((ns) => [ns, allMessages[ns]]),
  );

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem
      disableTransitionOnChange
    >
      <NextIntlClientProvider messages={publicMessages}>
        {children}
        <AttributionCapture />
        <WhatsAppClickTracker />
        <PWAInstallPrompt />
        <FloatingWhatsApp />
        <ExitIntentPopup />
        <ConsentManager {...adPixelIds()} />
      </NextIntlClientProvider>
      <ServiceWorkerRegistration />
      <Analytics />
      <SpeedInsights />
    </ThemeProvider>
  );
}
