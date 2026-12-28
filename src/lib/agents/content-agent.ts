import { and, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { dailyDars, blogPosts } from "@/lib/db/schema";
import { BaseAgent } from "./base-agent";
import type { AgentName, AgentTask } from "./types";
import {
  internalLinkInstructions,
  planInternalLinks,
  recordCountryLink,
  pickCourseLink,
} from "@/lib/content/internal-links";
import {
  articleIn,
  contentLocales,
  shownLocale,
  type SiteLocale,
} from "@/lib/content/languages";
import { articlesIn } from "@/lib/content/articles";
import type { DarsCategory } from "@/lib/content/dars-queue";
import { aiOnlyMonthly, type CourseKey } from "@/lib/pricing";
import { getPricing } from "@/lib/pricing-server";
import { ARTICLE_PLAN, COURSE_SLUGS, type ArticleTopic } from "@/lib/seo/article-plan";
import { checkArticle, type WrittenArticle } from "@/lib/seo/article-check";

interface DarsContent {
  slug: string;
  titleEn: string;
  contentEn: string;
  sourceReference: string;
}

const LANGUAGE_NAMES: Record<SiteLocale, string> = {
  en: "English",
  ur: "Urdu (Urdu script)",
  ar: "Modern Standard Arabic",
  fr: "French",
  id: "Indonesian",
};

const text = { type: "string" };
const ARTICLE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["title", "metaDescription", "content", "keywords", "citations", "englishSummary"],
  properties: {
    title: text,
    metaDescription: text,
    content: text,
    keywords: { type: "array", items: text },
    citations: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["reference", "usedFor"],
        properties: { reference: text, usedFor: text },
      },
    },
    englishSummary: text,
  },
};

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

function courseFor(slug: string): CourseKey {
  return (
    ARTICLE_PLAN.find((t) => t.slug === slug)?.course ?? pickCourseLink(slug.replaceAll("-", " ")).key
  );
}

export class ContentAgent extends BaseAgent {
  name: AgentName = "content-agent";
  systemPrompt = `You are an Islamic education content specialist for Tibyaan Academy, a digital madrasah.
You create authentic, well-referenced Islamic educational content.

Rules:
- Every Quran verse needs its Surah:Ayah reference
- All Hadith must include source book (Bukhari, Muslim, etc.) and narrator
- Content must follow Sunni mainstream scholarly consensus
- Language must be simple, educational, and accessible
- Each piece must be original and unique
- Always provide source references`;

  protected async run(task: AgentTask) {
    switch (task.type) {
      case "generate_daily_dars":
        return this.generateDailyDars(task);
      case "generate_blog":
        return this.generateBlog(task);
      case "revise_blog":
        return this.reviseBlog(task);
      case "translate_content":
        return this.translateContent(task);
      default:
        throw new Error(`ContentAgent: unsupported task type ${task.type}`);
    }
  }

  private async generateDailyDars(task: AgentTask) {
    const { category, writtenTitles } = task.input as {
      category: DarsCategory;
      writtenTitles: string[];
    };

    const categoryPrompts: Record<DarsCategory, string> = {
      quran: "Generate a short Quran Tafseer post. Pick a meaningful verse, provide Arabic text, translation, and brief tafseer (explanation). Include Surah name and verse number.",
      hadith: "Generate a Hadith of the Day post. Pick an authentic hadith, provide Arabic text, translation, narrator chain, and brief explanation of its lesson. Include source book.",
      fiqh: "Generate a short Fiqh Q&A. Pick a common daily practice question and answer it with scholarly evidence. Keep it practical.",
      seerah: "Generate a short Seerah episode. Pick an incident from Prophet Muhammad (PBUH) life with a lesson. Include historical context.",
      dua: "Generate a Daily Dua post. Pick a Sunnah dua, provide Arabic text, transliteration, translation, and when to recite it. Include source.",
    };

    const linkPlan = await planInternalLinks(category);

    const { text: englishJson, tokensUsed: genTokens } = await this.callClaude(
      [
        {
          role: "user",
          content: `${categoryPrompts[category]}

Requirements:
- At least 600 words that teach the topic itself. Open by answering the question a reader would have typed ("How do I make wudu?", "What is the dua for travelling?").
- Apart from the two links described below, do not mention cities, countries, tutors or classes. A religious lesson padded with "Quran tutor London" helps no reader, and Google treats it as spam.
- Use proper HTML heading hierarchy: start at <h2> (the page renders the title as the only <h1>), with 2-3 <h3>s as needed
- Write content in proper HTML (not Markdown)
- Choose a subject none of the lessons below covers. A lesson that answers the same question again, quotes the same ayah or hadith as its main text, or retells the same incident competes with our own page in Google and gives readers nothing new.

Lessons we already have:
${writtenTitles.map((t) => `- ${t}`).join("\n") || "- none yet"}

${internalLinkInstructions(linkPlan)}

Respond in JSON format (valid JSON only, no extra text):
\`\`\`json
{
  "slug": "kebab-case-unique-slug",
  "titleEn": "Title in English — max 60 characters, says what the lesson teaches",
  "contentEn": "Full article content in proper HTML starting at H2, minimum 600 words, containing exactly the two internal links specified above.",
  "sourceReference": "Source reference (e.g., Sahih Bukhari #123)"
}
\`\`\``,
        },
      ],
      { maxTokens: 3000 }
    );

    const parsed = this.parseJSON<DarsContent>(englishJson);
    const today = new Date().toISOString().split("T")[0];
    const slug = `${today}-${parsed.slug}`;

    // English only. Existing translated dars are left untouched; new dars are
    // written in English and the other locales fall back to the English field.
    const db = getDb();
    await db.insert(dailyDars).values({
      slug,
      titleEn: parsed.titleEn,
      contentEn: parsed.contentEn,
      category,
      sourceReference: parsed.sourceReference,
      generatedBy: this.name,
      status: "pending_review",
      isPublished: false,
    });

    await recordCountryLink(linkPlan.country.country, "dars", slug);

    return {
      output: {
        slug,
        category,
        titleEn: parsed.titleEn,
        status: "pending_review",
        countryLinked: linkPlan.country.country,
      },
      tokensUsed: genTokens,
    };
  }

  /** Write one planned article, in its own language, for the review queue. */
  private async generateBlog(task: AgentTask) {
    const topic = task.input.topic as ArticleTopic;
    const { article, tokensUsed } = await this.writeArticle(topic.locale, topic.course, topic.country, [
      `Write an article for someone who searches for: "${topic.keyword}"`,
      `What it must give them: ${topic.angle}`,
    ]);

    await getDb()
      .insert(blogPosts)
      .values({
        slug: topic.slug,
        ...articleColumns(topic.locale, article),
        reviewNote: reviewerNotes(article),
        status: "pending_review",
        isPublished: false,
        aiGenerated: true,
      });

    return {
      output: { slug: topic.slug, locale: topic.locale, title: article.title, status: "pending_review" },
      tokensUsed,
    };
  }

  /** Rewrite an article the reviewer sent back, following their note. */
  private async reviseBlog(task: AgentTask) {
    const slug = task.input.slug as string;
    const db = getDb();
    const [post] = await db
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
    const current = articleIn(post, locale);
    const { article, tokensUsed } = await this.writeArticle(locale, courseFor(slug), undefined, [
      "Rewrite the article below. A human reviewer sent it back with this note, which matters more than anything else here:",
      `<reviewer_note>${post.reviewNote}</reviewer_note>`,
      `<article title="${current.title}">\n${current.content}\n</article>`,
    ]);

    await db
      .update(blogPosts)
      .set({
        // Old rows can hold copies of the English in the other columns. Once
        // the English changes, those copies would pass for translations.
        titleEn: null, titleUr: null, titleAr: null, titleFr: null, titleId: null,
        contentEn: null, contentUr: null, contentAr: null, contentFr: null, contentId: null,
        ...articleColumns(locale, article),
        reviewNote: `Rewritten after your note: "${post.reviewNote}"\n\n${reviewerNotes(article)}`,
        status: "pending_review",
      })
      .where(and(eq(blogPosts.slug, slug), eq(blogPosts.status, "needs_revision")));

    return { output: { slug, locale, title: article.title, revised: true, status: "pending_review" }, tokensUsed };
  }

  /**
   * One article that has passed the automatic checks. A failed check goes back
   * to the writer once, with the reasons. A second failure throws, so the cron
   * alerts and nothing half-right reaches the reviewer.
   */
  private async writeArticle(
    locale: SiteLocale,
    course: CourseKey,
    country: string | undefined,
    brief: string[]
  ): Promise<{ article: WrittenArticle; tokensUsed: number }> {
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

    const prompt = `${brief.join("\n\n")}

Write it in ${LANGUAGE_NAMES[locale]}, the way an educated native speaker would. Do not translate from English in your head.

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

    const messages: { role: "user" | "assistant"; content: string }[] = [
      { role: "user", content: prompt },
    ];
    const allowedPrices = course === "hifz" ? [hifz, ai] : [threeDays, fiveDays, ai];
    let tokensUsed = 0;
    let problems: string[] = [];

    for (let attempt = 0; attempt < 2; attempt++) {
      const reply = await this.callClaude(messages, {
        maxTokens: 9000,
        effort: "medium",
        schema: ARTICLE_SCHEMA,
      });
      tokensUsed += reply.tokensUsed;
      const article = JSON.parse(reply.text) as WrittenArticle;
      problems = checkArticle(article, locale, links.map((l) => l.url), allowedPrices);
      if (problems.length === 0) return { article, tokensUsed };

      messages.push(
        { role: "assistant", content: reply.text },
        { role: "user", content: `Send the whole article again with these problems fixed:\n- ${problems.join("\n- ")}` }
      );
    }
    throw new Error(`The article failed its checks twice: ${problems.join(" | ")}`);
  }

  private async translateContent(task: AgentTask) {
    const { content, targetLanguage } = task.input as {
      content: string;
      targetLanguage: string;
    };
    const langName =
      targetLanguage === "ur"
        ? "Urdu"
        : targetLanguage === "ar"
          ? "Arabic"
          : targetLanguage === "fr"
            ? "French"
            : targetLanguage === "id"
              ? "Indonesian"
              : "English";

    const { text, tokensUsed } = await this.callClaude(
      [
        {
          role: "user",
          content: `Translate the following Islamic educational content to ${langName}. Keep Arabic Quran/Hadith text as-is.\n\n${content}`,
        },
      ],
      { maxTokens: 4096 }
    );

    return {
      output: { translatedContent: text },
      tokensUsed,
    };
  }
}
