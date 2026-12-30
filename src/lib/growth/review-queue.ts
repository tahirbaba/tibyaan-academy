import { and, desc, eq, gte } from "drizzle-orm";
import { articleIn, contentLocalesSql, shownLocale, type SiteLocale } from "@/lib/content/languages";
import { publishedBlogPosts, publishedDars } from "@/lib/content/publication";
import { getDb } from "@/lib/db";
import { blogPosts, dailyDars } from "@/lib/db/schema";
import { agentHistory } from "@/lib/growth/agent";
import type { ReviewItem } from "@/lib/growth/review-mail";
import { SITE_URL, absoluteUrl } from "@/lib/site-config";

const DAY = 86_400_000;

const darsColumns = {
  slug: dailyDars.slug,
  titleUr: dailyDars.titleUr, titleAr: dailyDars.titleAr, titleEn: dailyDars.titleEn,
  titleFr: dailyDars.titleFr, titleId: dailyDars.titleId,
  locales: contentLocalesSql({
    ur: dailyDars.contentUr, ar: dailyDars.contentAr, en: dailyDars.contentEn,
    fr: dailyDars.contentFr, id: dailyDars.contentId,
  }),
  createdAt: dailyDars.createdAt,
  reviewedAt: dailyDars.reviewedAt,
};
const blogColumns = {
  slug: blogPosts.slug,
  titleUr: blogPosts.titleUr, titleAr: blogPosts.titleAr, titleEn: blogPosts.titleEn,
  titleFr: blogPosts.titleFr, titleId: blogPosts.titleId,
  locales: contentLocalesSql({
    ur: blogPosts.contentUr, ar: blogPosts.contentAr, en: blogPosts.contentEn,
    fr: blogPosts.contentFr, id: blogPosts.contentId,
  }),
  createdAt: blogPosts.createdAt,
  reviewedAt: blogPosts.reviewedAt,
};

type Row = { slug: string; locales: SiteLocale[]; createdAt: Date; reviewedAt: Date | null };

function item(type: ReviewItem["type"], row: Row): ReviewItem {
  const locale = shownLocale(row.locales, "en");
  return { type, slug: row.slug, title: articleIn(row, locale).title, locale };
}

/** Everything waiting for a person, longest first. A rewrite counts from when it was asked for. */
export async function waitingForReview(): Promise<(ReviewItem & { days: number })[]> {
  const db = getDb();
  const [dars, blog] = await Promise.all([
    db.select(darsColumns).from(dailyDars).where(eq(dailyDars.status, "pending_review")),
    db.select(blogColumns).from(blogPosts).where(eq(blogPosts.status, "pending_review")),
  ]);
  const waiting = (type: ReviewItem["type"]) => (row: Row) => ({
    ...item(type, row),
    days: Math.floor((Date.now() - (row.reviewedAt ?? row.createdAt).getTime()) / DAY),
  });
  return [...dars.map(waiting("dars")), ...blog.map(waiting("blog"))].sort((a, b) => b.days - a.days);
}

/** What went live lately, with what is needed to share it. */
export async function recentlyPublished(days: number) {
  const db = getDb();
  const since = new Date(Date.now() - days * DAY);
  const [dars, blog, history] = await Promise.all([
    db.select(darsColumns).from(dailyDars)
      .where(and(publishedDars(), gte(dailyDars.reviewedAt, since))).orderBy(desc(dailyDars.reviewedAt)),
    db.select(blogColumns).from(blogPosts)
      .where(and(publishedBlogPosts(), gte(blogPosts.reviewedAt, since))).orderBy(desc(blogPosts.reviewedAt)),
    agentHistory(180),
  ]);
  const drafts = history.map((h) => h.output as { slug?: string; shareText?: string } | null);
  const shareable = (type: ReviewItem["type"]) => (row: Row) => {
    const i = item(type, row);
    return {
      ...i,
      url: absoluteUrl(i.locale, `/${type}/${i.slug}`),
      poster: type === "dars" ? `${SITE_URL}/api/og/dars/${i.slug}` : null,
      shareText: drafts.find((d) => d?.slug === i.slug)?.shareText ?? null,
      approvedAt: row.reviewedAt?.toISOString() ?? null,
    };
  };
  return [...dars.map(shareable("dars")), ...blog.map(shareable("blog"))];
}
