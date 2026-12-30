"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { readConsent, saveConsent, subscribeConsent } from "@/lib/consent";
import { loadPixels, trackPixelPage } from "@/lib/ad-pixels";

/** Signed-in areas. Advertising tools never see what a student does. */
const PRIVATE_PREFIXES = ["/student", "/teacher", "/admin"];

interface Props {
  /** Is anything configured that needs an answer? */
  needed: boolean;
  metaPixelId?: string;
  tiktokPixelId?: string;
}

export function ConsentManager({ needed, metaPixelId, tiktokPixelId }: Props) {
  const t = useTranslations("consent");
  const pathname = usePathname();
  // The server cannot know the answer; assuming "denied" there keeps the
  // banner out of the HTML instead of flashing it at returning visitors.
  const consent = useSyncExternalStore(subscribeConsent, readConsent, () => "denied" as const);
  const pixelsLoaded = useRef(false);

  const isPrivate = PRIVATE_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  useEffect(() => {
    if (consent === "granted" && !isPrivate) {
      loadPixels({ metaPixelId, tiktokPixelId });
      pixelsLoaded.current = true;
      trackPixelPage();
    }
    if (consent === "denied" && pixelsLoaded.current) {
      // A loaded script cannot be unloaded. A reload is the honest "off".
      window.location.reload();
    }
  }, [consent, isPrivate, pathname, metaPixelId, tiktokPixelId]);

  if (!needed || consent !== null || isPrivate) return null;

  return (
    <div
      role="region"
      aria-label={t("title")}
      className="fixed inset-x-3 bottom-3 z-[10000] mx-auto max-w-2xl rounded-2xl border bg-card p-4 shadow-2xl sm:p-5"
    >
      <p className="text-sm font-semibold text-foreground">{t("title")}</p>
      {/* Two short paragraphs, not one long one. On a phone the single block was
          larger than the page's own opening text, so Google timed the page by
          when this banner appeared. */}
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">{t("body")}</p>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
        {t("promise")}{" "}
        <Link href="/privacy" className="underline hover:text-foreground">
          {t("policy")}
        </Link>
      </p>
      {/* Same size, same weight: refusing must be as easy as accepting. */}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => saveConsent("denied")}
          className="h-11 rounded-full border border-primary px-3 text-sm font-semibold text-primary hover:bg-muted"
        >
          {t("reject")}
        </button>
        <button
          type="button"
          onClick={() => saveConsent("granted")}
          className="h-11 rounded-full border border-primary px-3 text-sm font-semibold text-primary hover:bg-muted"
        >
          {t("accept")}
        </button>
      </div>
    </div>
  );
}
