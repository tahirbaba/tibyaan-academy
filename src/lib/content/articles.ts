import { desc } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { blogPosts } from "@/lib/db/schema";
import { STATIC_BLOG_POSTS } from "@/lib/data/blog-seed";
import { ARTICLE_PLAN, type ArticleTopic } from "@/lib/seo/article-plan";
import { articleIn, contentLocalesSql, type SiteLocale } from "./languages";
import { publishedBlogPosts } from "./publication";

export interface ArticleLink {
  slug: string;
  title: string;
}

/**
 * Published articles that exist in this language, newest first.
 *
 * Until now nothing on the site linked to an article: /blog redirects to /dars,
 * and /dars listed only lessons. A page no other page links to is one Google
 * rarely shows and visitors never find.
 */
export async function articlesIn(locale: SiteLocale, limit: number): Promise<ArticleLink[]> {
  const rows = await getDb()
    .select({
      slug: blogPosts.slug,
      titleEn: blogPosts.titleEn, titleUr: blogPosts.titleUr, titleAr: blogPosts.titleAr,
      titleFr: blogPosts.titleFr, titleId: blogPosts.titleId,
      locales: contentLocalesSql({
        ur: blogPosts.contentUr, ar: blogPosts.contentAr, en: blogPosts.contentEn,
        fr: blogPosts.contentFr, id: blogPosts.contentId,
      }),
    })
    .from(blogPosts)
    .where(publishedBlogPosts())
    .orderBy(desc(blogPosts.publishedAt));

  const written = rows
    .filter((r) => r.locales.includes(locale))
    .map((r) => ({ slug: r.slug, title: articleIn(r, locale).title }));
  // The articles that ship with the code. A database row wins over its seed.
  const seeds = STATIC_BLOG_POSTS.filter(
    (p) => p.contents[locale]?.trim() && !rows.some((r) => r.slug === p.slug)
  ).map((p) => ({ slug: p.slug, title: p.titles[locale] }));
  return [...written, ...seeds].slice(0, limit);
}

/** The same list with the articles planned for this place or course first. */
export async function articlesAbout(
  locale: SiteLocale,
  subject: Partial<Pick<ArticleTopic, "country" | "course">>,
  limit: number
): Promise<ArticleLink[]> {
  const fits = new Set(
    ARTICLE_PLAN.filter(
      (t) =>
        (!subject.country || t.country === subject.country) &&
        (!subject.course || t.course === subject.course)
    ).map((t) => t.slug)
  );
  const all = await articlesIn(locale, Infinity);
  return [...all.filter((a) => fits.has(a.slug)), ...all.filter((a) => !fits.has(a.slug))].slice(0, limit);
}
