import { and, asc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { dailyDars } from "@/lib/db/schema";
import type { DarsCategory } from "@/lib/content/dars-queue";
import { contentLocalesSql } from "@/lib/content/languages";
import { internalLinkInstructions, pickCourseLink } from "@/lib/content/internal-links";
import { mailReviewNeeded, type MailResult } from "@/lib/growth/review-mail";
import { contentToPlainText } from "@/lib/markdown";

/** How a lesson is briefed, checked and stored, whoever writes it. */
const CATEGORY_PROMPTS: Record<DarsCategory, string> = {
  quran: "Generate a short Quran Tafseer post. Pick a meaningful verse, provide Arabic text, translation, and brief tafseer (explanation). Include Surah name and verse number.",
  hadith: "Generate a Hadith of the Day post. Pick an authentic hadith, provide Arabic text, translation, narrator chain, and brief explanation of its lesson. Include source book.",
  fiqh: "Generate a short Fiqh Q&A. Pick a common daily practice question and answer it with scholarly evidence. Keep it practical.",
  seerah: "Generate a short Seerah episode. Pick an incident from Prophet Muhammad (PBUH) life with a lesson. Include historical context.",
  dua: "Generate a Daily Dua post. Pick a Sunnah dua, provide Arabic text, transliteration, translation, and when to recite it. Include source.",
};

export function darsInstructions(category: DarsCategory, writtenTitles: string[]): string {
  return `${CATEGORY_PROMPTS[category]}

Requirements:
- At least 600 words that teach the topic itself. Open by answering the question a reader would have typed ("How do I make wudu?", "What is the dua for travelling?").
- Apart from the one link described below, do not mention cities, countries, tutors or classes, unless the place is part of the ayah, hadith or incident itself. A religious lesson padded with "Quran tutor London" helps no reader, and Google treats it as spam.
- Use proper HTML heading hierarchy: start at <h2> (the page renders the title as the only <h1>), with 2-3 <h3>s as needed
- Write content in proper HTML (not Markdown)
- Choose a subject none of the lessons below covers. A lesson that answers the same question again, quotes the same ayah or hadith as its main text, or retells the same incident competes with our own page in Google and gives readers nothing new.

Lessons we already have:
${writtenTitles.map((t) => `- ${t}`).join("\n") || "- none yet"}

${internalLinkInstructions(pickCourseLink(category))}`;
}

export interface DarsDraft {
  slug: string;
  category: DarsCategory;
  title: string;
  /** HTML, starting at h2. */
  content: string;
  sourceReference: string;
  generatedBy: string;
  /** What the reviewer should check, when the writer can say. */
  notes?: string;
}

/** What a machine can check. Whether the lesson is right stays with the reviewer. */
export function checkDars(d: Pick<DarsDraft, "category" | "title" | "content" | "sourceReference">): string[] {
  const problems: string[] = [];
  if (d.title.length < 10 || d.title.length > 70) {
    problems.push(`The title is ${d.title.length} characters; keep it between 10 and 70.`);
  }
  if (!d.sourceReference.trim()) problems.push("The source reference is missing.");
  const words = contentToPlainText(d.content).split(/\s+/).length;
  if (words < 550) problems.push(`Only ${words} words; the reader needs at least 600.`);
  if (/<h1\b|^#{1,6}\s/im.test(d.content)) problems.push("Write HTML headings, and none above <h2>.");
  if (!/<h2\b/i.test(d.content)) problems.push("Start with an <h2> heading.");

  const links = [...d.content.matchAll(/<a\b[^>]*href=["']([^"']+)["']/gi)].map((m) => m[1]);
  const course = pickCourseLink(d.category).path;
  if (links.length !== 1 || links[0] !== course) {
    problems.push(`Use exactly one link, to ${course}. Found: ${links.join(", ") || "none"}.`);
  }
  return problems;
}

/**
 * English only. Existing translated dars are left untouched; new ones are
 * written in English and the other locales fall back to the English field.
 */
export async function saveNewDars(d: DarsDraft): Promise<MailResult> {
  await getDb().insert(dailyDars).values({
    slug: d.slug,
    titleEn: d.title,
    contentEn: d.content,
    category: d.category,
    sourceReference: d.sourceReference,
    generatedBy: d.generatedBy,
    reviewNote: d.notes ?? null,
    status: "pending_review",
    isPublished: false,
  });
  return mailReviewNeeded({ type: "dars", slug: d.slug, title: d.title, locale: "en", notes: [`Source: ${d.sourceReference}`, d.notes].filter(Boolean).join("\n\n") });
}

/**
 * The lesson that has waited longest for a rewrite the reviewer asked for.
 * English-only lessons, for the same reason as articles: a rewrite would leave
 * the translations saying the old thing.
 */
export async function darsToRevise() {
  const rows = await getDb()
    .select({
      locales: contentLocalesSql({
        ur: dailyDars.contentUr, ar: dailyDars.contentAr, en: dailyDars.contentEn,
        fr: dailyDars.contentFr, id: dailyDars.contentId,
      }),
      slug: dailyDars.slug,
      category: dailyDars.category,
      title: dailyDars.titleEn,
      content: dailyDars.contentEn,
      sourceReference: dailyDars.sourceReference,
      note: dailyDars.reviewNote,
    })
    .from(dailyDars)
    .where(eq(dailyDars.status, "needs_revision"))
    .orderBy(asc(dailyDars.reviewedAt));
  return rows.find((r) => r.locales.length === 1 && r.locales[0] === "en") ?? null;
}

export async function saveRevisedDars(d: Omit<DarsDraft, "category">, note: string | null): Promise<MailResult> {
  const notes = `Rewritten after your note: "${note ?? ""}"${d.notes ? `\n\n${d.notes}` : ""}`;
  const saved = await getDb()
    .update(dailyDars)
    .set({
      titleEn: d.title,
      contentEn: d.content,
      // Old rows hold copies of the English here, which would pass for
      // translations once the English changes.
      titleUr: null, titleAr: null, titleFr: null, titleId: null,
      contentUr: null, contentAr: null, contentFr: null, contentId: null,
      sourceReference: d.sourceReference,
      generatedBy: d.generatedBy,
      reviewNote: notes,
      status: "pending_review",
    })
    .where(and(eq(dailyDars.slug, d.slug), eq(dailyDars.status, "needs_revision")))
    .returning({ slug: dailyDars.slug });
  if (!saved[0]) throw new Error(`"${d.slug}" is no longer waiting for a revision, so the rewrite was not saved`);
  return mailReviewNeeded({ type: "dars", slug: d.slug, title: d.title, locale: "en", notes, revised: true });
}
