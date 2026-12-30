import { SITE_NAME, absoluteUrl } from "@/lib/site-config";

/**
 * Structured data that lets Google show "Tibyaan Academy › Courses › Hifz"
 * above a result instead of a raw address. The last step is the page itself.
 */
export function breadcrumbJsonLd(locale: string, steps: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: SITE_NAME, path: "" }, ...steps].map((step, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: step.name,
      item: absoluteUrl(locale, step.path),
    })),
  };
}
