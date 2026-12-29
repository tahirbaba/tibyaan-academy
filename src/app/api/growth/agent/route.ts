import { NextResponse } from "next/server";
import { z } from "zod";
import { sendFailureAlert } from "@/lib/alerts";
import { articleInstructions, articleToRevise, saveNewArticle, saveRevisedArticle } from "@/lib/content/article-draft";
import { checkDars, darsInstructions, darsToRevise, saveNewDars, saveRevisedDars } from "@/lib/content/dars-draft";
import { DARS_CATEGORIES, nextDarsJob } from "@/lib/content/dars-queue";
import { CLAUDE, agentHistory, isAgentRequest, logAgent } from "@/lib/growth/agent";
import { recentlyPublished, waitingForReview } from "@/lib/growth/review-queue";
import { mailFromClaude, reviewUrl, type MailResult } from "@/lib/growth/review-mail";
import { checkArticle, unprovenClaims } from "@/lib/seo/article-check";
import { ARTICLE_PLAN, cleanSuggestedTopics } from "@/lib/seo/article-plan";
import { articlePlanProgress, nextArticleJob, suggestedTopics, usedArticleSlugs } from "@/lib/seo/article-queue";
import { latestGrowthReport } from "@/lib/seo/weekly-report";

/**
 * Where Claude, on its schedule, gets its brief and hands in its work.
 *
 * GET  what to write next, with the rules, and how the site is doing
 * POST an article, a lesson, topics from research, or a message to the academy
 *
 * Nothing here publishes. A draft goes to the review queue and the academy is
 * emailed. See src/lib/growth/agent.ts for the key.
 */
export const maxDuration = 60;

const MAX_MESSAGES_A_DAY = 3;

async function articleBrief() {
  const job = await nextArticleJob();
  if (job.kind === "wait") return job;
  if (job.kind === "revise") {
    const { slug, locale, course, current, note } = await articleToRevise(job.slug);
    const { instructions } = await articleInstructions(locale, course);
    return { kind: job.kind, slug, locale, note, current: { title: current.title, content: current.content }, instructions };
  }
  const { topic } = job;
  return { kind: job.kind, topic, instructions: (await articleInstructions(topic.locale, topic.course, topic.country)).instructions };
}

async function darsBrief() {
  const revise = await darsToRevise();
  if (revise) return { kind: "revise", ...revise, instructions: darsInstructions(revise.category, []) };
  const job = await nextDarsJob();
  return job.kind === "wait"
    ? job
    : { kind: job.kind, category: job.category, instructions: darsInstructions(job.category, job.writtenTitles) };
}

async function brief() {
  const [article, dars, waiting, published, plan, report] = await Promise.all([
    articleBrief(), darsBrief(), waitingForReview(), recentlyPublished(30), articlePlanProgress(), latestGrowthReport(),
  ]);
  await logAgent("brief", { article: article.kind, dars: dars.kind, waiting: waiting.length });
  return NextResponse.json({ article, dars, waiting, published, plan, report });
}

const line = (max: number) => z.string().trim().min(1).max(max);
const shareText = line(500).refine((t) => !/https?:|www\./i.test(t), "The link is added by itself; leave it out");

const submission = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("article"),
    slug: line(200),
    article: z.object({
      title: line(200),
      metaDescription: line(300),
      content: line(40_000),
      keywords: z.array(line(100)).min(1).max(10),
      citations: z.array(z.object({ reference: line(300), usedFor: line(500) })).max(40),
      englishSummary: line(2000),
    }),
    shareText,
  }),
  z.object({
    kind: z.literal("dars"),
    /** For a rewrite, the slug from the brief. For a new lesson, only its words: the date is added here. */
    slug: z.string().max(200).regex(/^[a-z0-9]+(-[a-z0-9]+)+$/),
    category: z.enum(DARS_CATEGORIES),
    title: line(200),
    content: line(40_000),
    sourceReference: line(500),
    /** What the reviewer should check, reference by reference. */
    notes: line(4000),
    shareText,
  }),
  z.object({ kind: z.literal("topics"), topics: z.array(z.unknown()).min(1).max(20) }),
  z.object({ kind: z.literal("message"), subject: line(150), body: line(8000) }),
]);
type Submission = z.infer<typeof submission>;

const refuse = (status: number, error: string, problems?: string[]) =>
  NextResponse.json({ error, ...(problems ? { problems } : {}) }, { status });

const saved = (type: "blog" | "dars", slug: string, mail: MailResult) =>
  NextResponse.json({ saved: true, slug, status: "pending_review", reviewUrl: reviewUrl({ type, slug }), ...mail });

async function takeArticle({ slug, article, shareText }: Extract<Submission, { kind: "article" }>) {
  const job = await nextArticleJob();
  if (job.kind === "wait") return refuse(409, job.reason);

  const revision = job.kind === "revise" ? await articleToRevise(job.slug) : null;
  if (revision && revision.slug !== slug) return refuse(409, `Rewrite "${revision.slug}" first: the academy asked for it.`);

  const used = await usedArticleSlugs();
  const topic = [...ARTICLE_PLAN, ...(await suggestedTopics(used))].find((t) => t.slug === slug);
  if (!revision && (!topic || used.has(slug))) return refuse(409, `"${slug}" is not an open topic. Take the one in the brief.`);

  const { locale, course } = revision ?? topic!;
  const { links, allowedPrices } = await articleInstructions(locale, course, topic?.country);
  const problems = [
    ...checkArticle(article, locale, links, allowedPrices),
    ...unprovenClaims(shareText).map((p) => `In shareText: ${p}`),
  ];
  if (problems.length) return refuse(422, "The article did not pass its checks", problems);

  const mail = revision ? await saveRevisedArticle(revision, article) : await saveNewArticle(topic!, article);
  await logAgent("article", { slug, locale, shareText });
  return saved("blog", slug, mail);
}

async function takeDars({ shareText, ...draft }: Extract<Submission, { kind: "dars" }>) {
  const revision = await darsToRevise();
  if (revision && revision.slug !== draft.slug) return refuse(409, `Rewrite "${revision.slug}" first: the academy asked for it.`);
  if (!revision) {
    const job = await nextDarsJob();
    if (job.kind === "wait") return refuse(409, job.reason);
    if (job.category !== draft.category) return refuse(409, `The next lesson is due in "${job.category}", not "${draft.category}".`);
    if (job.writtenTitles.some((t) => t.toLowerCase() === draft.title.toLowerCase())) return refuse(409, "We already have a lesson with this title.");
  }
  const category = revision?.category ?? draft.category;
  const problems = checkDars({ ...draft, category });
  if (problems.length) return refuse(422, "The lesson did not pass its checks", problems);

  const slug = revision?.slug ?? `${new Date().toISOString().slice(0, 10)}-${draft.slug}`;
  const lesson = { ...draft, slug, category, generatedBy: CLAUDE };
  const mail = revision ? await saveRevisedDars(lesson, revision.note) : await saveNewDars(lesson);
  await logAgent("dars", { slug, locale: "en", shareText });
  return saved("dars", slug, mail);
}

async function takeTopics({ topics }: Extract<Submission, { kind: "topics" }>) {
  const accepted = cleanSuggestedTopics(topics, await usedArticleSlugs());
  if (accepted.length === 0) return refuse(422, "None of these topics is new and complete (slug, locale, keyword, angle, course)");
  await logAgent("topics", { newTopics: accepted });
  return NextResponse.json({ saved: true, accepted: accepted.map((t) => t.slug), dropped: topics.length - accepted.length });
}

async function takeMessage({ subject, body }: Extract<Submission, { kind: "message" }>) {
  const today = (await agentHistory(1)).filter((h) => h.taskType === "message");
  if (today.length >= MAX_MESSAGES_A_DAY) return refuse(429, `${MAX_MESSAGES_A_DAY} messages were already sent in the last 24 hours`);
  await mailFromClaude(subject, body);
  await logAgent("message", { subject });
  return NextResponse.json({ emailed: true });
}

async function receive(request: Request) {
  const parsed = submission.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return refuse(400, "The submission is not complete", parsed.error.issues.map((i) => `${i.path.join(".") || "body"}: ${i.message}`));
  }
  switch (parsed.data.kind) {
    case "article": return takeArticle(parsed.data);
    case "dars": return takeDars(parsed.data);
    case "topics": return takeTopics(parsed.data);
    case "message": return takeMessage(parsed.data);
  }
}

function guarded(handler: (request: Request) => Promise<Response>) {
  return async (request: Request) => {
    try {
      if (!(await isAgentRequest(request))) return refuse(401, "Unauthorized");
      return await handler(request);
    } catch (error) {
      await sendFailureAlert({ source: "/api/growth/agent", summary: "Claude's scheduled work could not be read or saved", error });
      return refuse(500, "Internal server error");
    }
  };
}

export const GET = guarded(brief);
export const POST = guarded(receive);
