import { and, asc, count, desc, eq, or } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { agentLogs, blogPosts } from "@/lib/db/schema";
import { contentLocalesSql } from "@/lib/content/languages";
import { CLAUDE } from "@/lib/growth/agent";
import {
  ARTICLE_PLAN,
  cleanSuggestedTopics,
  pickNextTopic,
  type ArticleTopic,
} from "./article-plan";

/**
 * Stop writing when this many articles wait for a person. Each one costs money
 * and none of them helps anybody until it has been read and approved.
 */
export const MAX_WAITING_ARTICLES = 5;

/** How the weekly report is filed in agent_logs, where the topics come from. */
export const GROWTH_REPORT = { agentName: "growth-report", taskType: "weekly_growth_report" } as const;

export async function usedArticleSlugs(): Promise<Set<string>> {
  const rows = await getDb().select({ slug: blogPosts.slug }).from(blogPosts);
  return new Set(rows.map((r) => r.slug));
}

/** Topics from real searches (weekly report) and from Claude's research, newest first. */
export async function suggestedTopics(used: ReadonlySet<string>): Promise<ArticleTopic[]> {
  const rows = await getDb()
    .select({ output: agentLogs.output })
    .from(agentLogs)
    .where(
      or(
        and(eq(agentLogs.agentName, GROWTH_REPORT.agentName), eq(agentLogs.taskType, GROWTH_REPORT.taskType)),
        and(eq(agentLogs.agentName, CLAUDE), eq(agentLogs.taskType, "topics"))
      )
    )
    .orderBy(desc(agentLogs.createdAt))
    .limit(16);
  return cleanSuggestedTopics(
    rows.flatMap((r) => (r.output as { newTopics?: unknown[] } | null)?.newTopics ?? []),
    used
  );
}

export type NextArticleJob =
  | { kind: "revise"; slug: string }
  | { kind: "write"; topic: ArticleTopic }
  | { kind: "wait"; reason: string };

/** A rewrite somebody asked for comes before anything new. */
export async function nextArticleJob(): Promise<NextArticleJob> {
  const db = getDb();

  const sentBack = await db
    .select({
      slug: blogPosts.slug,
      locales: contentLocalesSql({
        ur: blogPosts.contentUr, ar: blogPosts.contentAr, en: blogPosts.contentEn,
        fr: blogPosts.contentFr, id: blogPosts.contentId,
      }),
    })
    .from(blogPosts)
    .where(eq(blogPosts.status, "needs_revision"))
    .orderBy(asc(blogPosts.reviewedAt));
  const revise = sentBack.find((r) => r.locales.length === 1);
  if (revise) return { kind: "revise", slug: revise.slug };

  const [{ waiting }] = await db
    .select({ waiting: count() })
    .from(blogPosts)
    .where(eq(blogPosts.status, "pending_review"));
  if (waiting >= MAX_WAITING_ARTICLES) {
    return { kind: "wait", reason: `${waiting} articles are waiting for review. Approve or reject some first.` };
  }

  const used = await usedArticleSlugs();
  const topic = pickNextTopic(used, await suggestedTopics(used));
  return topic
    ? { kind: "write", topic }
    : { kind: "wait", reason: "Every topic for this time of year has been written. Add topics to src/lib/seo/article-plan.ts." };
}

export async function articlePlanProgress() {
  const used = await usedArticleSlugs();
  const suggested = await suggestedTopics(used);
  return {
    planned: ARTICLE_PLAN.length,
    written: ARTICLE_PLAN.filter((t) => used.has(t.slug)).length,
    suggested,
    next: pickNextTopic(used, suggested),
  };
}
