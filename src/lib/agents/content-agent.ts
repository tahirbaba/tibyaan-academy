import { BaseAgent } from "./base-agent";
import type { AgentName, AgentTask } from "./types";
import type { SiteLocale } from "@/lib/content/languages";
import {
  articleInstructions,
  articleToRevise,
  saveNewArticle,
  saveRevisedArticle,
} from "@/lib/content/article-draft";
import { darsInstructions, saveNewDars } from "@/lib/content/dars-draft";
import type { DarsCategory } from "@/lib/content/dars-queue";
import type { CourseKey } from "@/lib/pricing";
import type { ArticleTopic } from "@/lib/seo/article-plan";
import { checkArticle, type WrittenArticle } from "@/lib/seo/article-check";

interface DarsContent {
  slug: string;
  titleEn: string;
  contentEn: string;
  sourceReference: string;
}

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

    const { text: englishJson, tokensUsed: genTokens } = await this.callClaude(
      [
        {
          role: "user",
          content: `${darsInstructions(category, writtenTitles)}

Respond in JSON format (valid JSON only, no extra text):
\`\`\`json
{
  "slug": "kebab-case-unique-slug",
  "titleEn": "Title in English — max 60 characters, says what the lesson teaches",
  "contentEn": "Full article content in proper HTML starting at H2, minimum 600 words, containing exactly the one internal link specified above.",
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

    await saveNewDars({
      slug,
      category,
      title: parsed.titleEn,
      content: parsed.contentEn,
      sourceReference: parsed.sourceReference,
      generatedBy: this.name,
    });

    return {
      output: {
        slug,
        category,
        titleEn: parsed.titleEn,
        status: "pending_review",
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

    await saveNewArticle(topic, article);

    return {
      output: { slug: topic.slug, locale: topic.locale, title: article.title, status: "pending_review" },
      tokensUsed,
    };
  }

  /** Rewrite an article the reviewer sent back, following their note. */
  private async reviseBlog(task: AgentTask) {
    const slug = task.input.slug as string;
    const post = await articleToRevise(slug);
    const { locale, current } = post;
    const { article, tokensUsed } = await this.writeArticle(locale, post.course, undefined, [
      "Rewrite the article below. A human reviewer sent it back with this note, which matters more than anything else here:",
      `<reviewer_note>${post.note}</reviewer_note>`,
      `<article title="${current.title}">\n${current.content}\n</article>`,
    ]);

    await saveRevisedArticle(post, article);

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
    const { instructions, links, allowedPrices } = await articleInstructions(locale, course, country);
    const prompt = `${brief.join("\n\n")}\n\n${instructions}`;

    const messages: { role: "user" | "assistant"; content: string }[] = [
      { role: "user", content: prompt },
    ];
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
      problems = checkArticle(article, locale, links, allowedPrices);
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
