import type { MetadataRoute } from "next";

import { SITE_URL as BASE_URL, SITE_LOCALES } from "@/lib/site-config";
import { publishedBlogPosts, publishedDars } from "@/lib/content/publication";
import { withoutRepeats } from "@/lib/content/repeated-dars";
import { LIST_PAGES, hasContent } from "@/lib/content/live-sections";
import { contentLocalesSql } from "@/lib/content/languages";
import { sendFailureAlert } from "@/lib/alerts";

/**
 * Regenerate at most once an hour.
 *
 * Without this the sitemap is generated once at build time, so a dars approved
 * after a deploy stayed absent from the sitemap until someone happened to
 * redeploy — invisible to Google in the meantime. An hour is the floor worth
 * having: Google does not recrawl faster than that, and it keeps this off the
 * database on every crawler hit.
 */
export const revalidate = 3600;

const locales = [...SITE_LOCALES];

// A sitemap must list only URLs that resolve. "/blog" is deliberately absent:
// next.config.ts permanently redirects /:locale/blog → /:locale/dars, so listing
// it would advertise a 308. Individual /blog/[slug] articles are NOT redirected
// and are still included below.
const staticPages = [
  "",
  "/courses",
  "/pricing",
  "/dars",
  "/about",
  "/teachers",
  "/faq",
  "/contact",
];

const courseSlugs = [
  "nazra-quran",
  "hifz-quran",
  "arabic-language",
  "aalim-course",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];

  // Static pages per locale. No lastModified here or on the other fixed pages:
  // they used to claim "changed just now" every hour, and Google ignores the
  // field altogether on a site where it is not true.
  for (const page of staticPages) {
    for (const locale of locales) {
      entries.push({
        url: `${BASE_URL}/${locale}${page}`,
        changeFrequency: page === "" ? "weekly" : "monthly",
        priority: page === "" ? 1.0 : 0.8,
      });
    }
  }

  // Course detail pages per locale
  for (const slug of courseSlugs) {
    for (const locale of locales) {
      entries.push({
        url: `${BASE_URL}/${locale}/courses/${slug}`,
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  }

  // Articles: only the languages each one is really written in. Listing the
  // English text at five addresses is what Google reported as duplicates.
  try {
    const { getDb } = await import("@/lib/db");
    const { blogPosts, dailyDars } = await import("@/lib/db/schema");
    const db = getDb();

    const [posts, dars] = await Promise.all([
      db
        .select({
          slug: blogPosts.slug,
          publishedAt: blogPosts.publishedAt,
          locales: contentLocalesSql({
            ur: blogPosts.contentUr,
            ar: blogPosts.contentAr,
            en: blogPosts.contentEn,
            fr: blogPosts.contentFr,
            id: blogPosts.contentId,
          }),
        })
        .from(blogPosts)
        .where(publishedBlogPosts()),
      db
        .select({
          slug: dailyDars.slug,
          publishedAt: dailyDars.publishedAt,
          locales: contentLocalesSql({
            ur: dailyDars.contentUr,
            ar: dailyDars.contentAr,
            en: dailyDars.contentEn,
            fr: dailyDars.contentFr,
            id: dailyDars.contentId,
          }),
        })
        .from(dailyDars)
        .where(publishedDars()),
    ]);

    for (const [section, rows] of [["blog", posts], ["dars", withoutRepeats(dars)]] as const) {
      for (const row of rows) {
        for (const locale of row.locales) {
          entries.push({
            url: `${BASE_URL}/${locale}/${section}/${row.slug}`,
            ...(row.publishedAt ? { lastModified: row.publishedAt } : {}),
            changeFrequency: "monthly",
            priority: 0.6,
          });
        }
      }
    }

    // Pages that are only a list, while there is something on it.
    for (const page of LIST_PAGES) {
      if (!(await hasContent(page))) continue;
      for (const locale of locales) {
        entries.push({ url: `${BASE_URL}/${locale}${page}`, changeFrequency: "weekly", priority: 0.7 });
      }
    }
  } catch (error) {
    // `next build` can run without a database; the hourly refresh fills it in.
    if (process.env.NEXT_PHASE === "phase-production-build") {
      console.error("[sitemap] built without articles — query failed:", error);
    } else {
      // Rethrown on purpose: a failed refresh keeps serving the last good
      // sitemap. Returning a short one would tell Google the articles are gone.
      await sendFailureAlert({
        source: "/sitemap.xml",
        summary: "The sitemap could not be refreshed — Google still sees the previous one.",
        error,
      });
      throw error;
    }
  }

  // Group class (cohort) detail pages. Separate from the block above so a
  // failure here cannot remove blog and dars URLs from the sitemap. A cohort
  // missing from the sitemap is an omission, not a false statement, so this
  // logs instead of failing the whole sitemap.
  try {
    const { listPublishedCohortSlugs } = await import("@/lib/cohorts/queries");
    for (const cohort of await listPublishedCohortSlugs()) {
      for (const locale of locales) {
        entries.push({
          url: `${BASE_URL}/${locale}/group-classes/${cohort.slug}`,
          lastModified: cohort.updatedAt,
          changeFrequency: "weekly",
          priority: 0.7,
        });
      }
    }
  } catch (error) {
    console.error("[sitemap] cohort pages omitted — query failed:", error);
  }

  // Country-specific landing pages
  // Each country page is translated and served in all five languages, and
  // each version already declares the other four as hreflang alternates. The
  // sitemap used to list only one language per country (e.g. /en/uk), so the
  // Urdu, Arabic, French and Indonesian versions were never submitted to
  // Google even though the pages exist and point at each other.
  const countryPages = [
    "uk", "usa", "uae", "canada", "australia", "indonesia", "germany", "saudi",
  ].map((path) => ({ path, locales: [...locales] as string[] }));

  for (const { path, locales: pagLocales } of countryPages) {
    for (const locale of pagLocales) {
      entries.push({
        url: `${BASE_URL}/${locale}/${path}`,
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  }

  return entries;
}
