import { and, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { blogPosts } from "@/lib/db/schema";
import { articlesIn } from "@/lib/content/articles";
import { pickCourseLink } from "@/lib/content/internal-links";
import { articleIn, contentLocales, shownLocale, type SiteLocale } from "@/lib/content/languages";
import { mailReviewNeeded, type MailResult } from "@/lib/growth/review-mail";
import { aiOnlyMonthly, type CourseKey } from "@/lib/pricing";
import { getPricing } from "@/lib/pricing-server";
import { ARTICLE_PLAN, COURSE_SLUGS, type ArticleTopic } from "@/lib/seo/article-plan";
import type { WrittenArticle } from "@/lib/seo/article-check";

/**
 * How an article is briefed and stored, whoever writes it.
 *
 * Two writers use this: the site's own AI (src/lib/agents/content-agent.ts) and
 * Claude working on a schedule (src/app/api/growth/agent). Both get the same
 * rules, and neither can publish: everything lands in the review queue and the
 * academy is emailed.
 */
const LANGUAGE_NAMES: Record<SiteLocale, string> = {
  en: "English",
  ur: "Urdu (Urdu script)",
  ar: "Modern Standard Arabic",
  fr: "French",
  id: "Indonesian",
};

/** The writing rules, the links allowed in the text, and the prices it may state. */
export async function articleInstructions(
  locale: SiteLocale,
  course: CourseKey,
  country?: string
): Promise<{ instructions: string; links: string[]; allowedPrices: number[] }> {
  const [pricing, related] = await Promise.all([getPricing(), articlesIn(locale, 6)]);
  const links = [
    { url: `/${locale}/courses/${COURSE_SLUGS[course]}`, about: "our course page for this topic" },
    { url: `/${locale}/pricing`, about: "our prices" },
    ...(country ? [{ url: `/${locale}/${country}`, about: "our page for families in this country" }] : []),
    ...related.map((a) => ({ url: `/${locale}/blog/${a.slug}`, about: `our article "${a.title}"` })),
  ];
  const ai = aiOnlyMonthly(pricing, course);
  const { threeDays, fiveDays, hifz } = pricing.oneOnOne;
  const livePrices =
    course === "hifz"
      ? `$${hifz} a month with a live teacher, 5 days a week`
      : `$${threeDays} a month with a live teacher 3 days a week, $${fiveDays} for 5 days a week`;

  const instructions = `Write it in ${LANGUAGE_NAMES[locale]}, the way an educated native speaker would. Do not translate from English in your head.

The reader:
- Answer their question in the first paragraph, in one or two sentences under 155 characters.
- Then give what a caring, experienced teacher would add: steps, examples, a timetable, mistakes to avoid. Every section must be useful even to someone who never joins us.
- 900 to 1400 words. Markdown. Headings start at "##"; the page shows the title itself.
- No filler, no keyword repetition, no list of cities.
- It must still be true next year. Give no calendar date for Ramadan or Eid: they depend on the moon.

Facts about Tibyaan Academy. These are the ONLY things you may say about it:
- Live one-to-one lessons on Zoom with a teacher, plus AI Ustaz, an AI practice tool students can use at any time.
- Courses: Nazra Quran, Hifz Quran, Arabic Language, Aalim Course.
- Prices for this course: ${livePrices}, $${ai} a month for AI Ustaz only.
- A 5-day free trial with no credit card.
- Mention the academy once or twice, where it honestly helps. The page adds its own call to action at the end.
Never invent student numbers, ratings, reviews, success stories, teacher qualifications, awards or guarantees. Never name another academy.

Religious accuracy:
- Do not write out Quranic verses in Arabic from memory. Name the surah and ayah number, and give the meaning in ${LANGUAGE_NAMES[locale]}.
- Use a hadith only if it is well known and you are certain of the collection. If you are not certain, leave it out.
- Give no fatwa. Where schools differ, say so and send the reader to a scholar they trust.
- List every ayah, hadith and scholar you rely on in "citations", so that a person can check each one.

Links: include two to four of these, inside sentences, exactly as written. No other links.
${links.map((l) => `- ${l.url} (${l.about})`).join("\n")}

Other fields:
- title: under 65 characters, says what the reader will learn.
- metaDescription: 110 to 155 characters, in ${LANGUAGE_NAMES[locale]}.
- keywords: 3 to 6 phrases a reader would type.
- englishSummary: 3 to 5 plain English sentences on what the article says and advises, for a reviewer who may not read ${LANGUAGE_NAMES[locale]}.`;

  return {
    instructions,
    links: links.map((l) => l.url),
    allowedPrices: course === "hifz" ? [hifz, ai] : [threeDays, fiveDays, ai],
  };
}

/** The database has a meta description column for English and Urdu only. */
function articleColumns(locale: SiteLocale, a: WrittenArticle) {
  const suffix = `${locale[0].toUpperCase()}${locale.slice(1)}` as "En" | "Ur" | "Ar" | "Fr" | "Id";
  return {
    [`title${suffix}`]: a.title,
    [`content${suffix}`]: a.content,
    ...(locale === "en" ? { metaDescriptionEn: a.metaDescription } : {}),
    ...(locale === "ur" ? { metaDescriptionUr: a.metaDescription } : {}),
    keywords: a.keywords,
  };
}

function reviewerNotes(a: WrittenArticle): string {
  const checks = a.citations.length
    ? a.citations.map((c) => `• ${c.reference} (${c.usedFor})`).join("\n")
    : "• No ayah or hadith is quoted.";
  return `Check before approving:\n${checks}\n\nIn short: ${a.englishSummary}`;
}

export async function saveNewArticle(topic: ArticleTopic, article: WrittenArticle): Promise<MailResult> {
  const notes = reviewerNotes(article);
  await getDb()
    .insert(blogPosts)
    .values({
      slug: topic.slug,
      ...articleColumns(topic.locale, article),
      reviewNote: notes,
      status: "pending_review",
      isPublished: false,
      aiGenerated: true,
    });
  return mailReviewNeeded({ type: "blog", slug: topic.slug, title: article.title, locale: topic.locale, notes });
}

/** An article a reviewer sent back, with their note. */
export async function articleToRevise(slug: string) {
  const [post] = await getDb()
    .select({
      titleEn: blogPosts.titleEn, titleUr: blogPosts.titleUr, titleAr: blogPosts.titleAr,
      titleFr: blogPosts.titleFr, titleId: blogPosts.titleId,
      contentEn: blogPosts.contentEn, contentUr: blogPosts.contentUr, contentAr: blogPosts.contentAr,
      contentFr: blogPosts.contentFr, contentId: blogPosts.contentId,
      reviewNote: blogPosts.reviewNote,
    })
    .from(blogPosts)
    .where(and(eq(blogPosts.slug, slug), eq(blogPosts.status, "needs_revision")))
    .limit(1);
  if (!post) throw new Error(`"${slug}" is not waiting for a revision`);

  const available = contentLocales(post);
  // Rewriting one language would leave its translations saying the old thing.
  if (available.length !== 1) {
    throw new Error(`"${slug}" exists in ${available.length} languages; only one-language articles are rewritten`);
  }
  const locale = shownLocale(available, "en");
  return {
    slug,
    locale,
    course: ARTICLE_PLAN.find((t) => t.slug === slug)?.course ?? pickCourseLink(slug.replaceAll("-", " ")).key,
    current: articleIn(post, locale),
    note: post.reviewNote ?? "",
  };
}

export async function saveRevisedArticle(
  { slug, locale, note }: Pick<Awaited<ReturnType<typeof articleToRevise>>, "slug" | "locale" | "note">,
  article: WrittenArticle
): Promise<MailResult> {
  const notes = `Rewritten after your note: "${note}"\n\n${reviewerNotes(article)}`;
  const saved = await getDb()
    .update(blogPosts)
    .set({
      // Old rows can hold copies of the English in the other columns. Once
      // the English changes, those copies would pass for translations.
      titleEn: null, titleUr: null, titleAr: null, titleFr: null, titleId: null,
      contentEn: null, contentUr: null, contentAr: null, contentFr: null, contentId: null,
      ...articleColumns(locale, article),
      reviewNote: notes,
      status: "pending_review",
    })
    .where(and(eq(blogPosts.slug, slug), eq(blogPosts.status, "needs_revision")))
    .returning({ slug: blogPosts.slug });
  if (!saved[0]) throw new Error(`"${slug}" is no longer waiting for a revision, so the rewrite was not saved`);
  return mailReviewNeeded({ type: "blog", slug, title: article.title, locale, notes, revised: true });
}
