import { NextResponse } from "next/server";
import { orchestrate } from "@/lib/agents/orchestrator";
import { withCron } from "@/lib/cron-auth";
import { claudeIsWriting } from "@/lib/growth/agent";
import { nextArticleJob } from "@/lib/seo/article-queue";

/** One article, and a second attempt when the first fails its checks. */
export const maxDuration = 300;

/**
 * Writes or rewrites ONE article and leaves it in the review queue. Nothing is
 * published here: a person approves every article in /admin/content-review.
 */
async function generateArticle() {
  const job = await nextArticleJob();
  if (job.kind === "wait") return NextResponse.json({ skipped: true, reason: job.reason });
  if (await claudeIsWriting()) {
    return NextResponse.json({ skipped: true, reason: "Claude is doing the writing on its own schedule." });
  }

  const result = await orchestrate(
    job.kind === "revise"
      ? { taskType: "revise_blog", input: { slug: job.slug } }
      : { taskType: "generate_blog", input: { topic: job.topic } }
  );
  if (result.status === "error") {
    return NextResponse.json({ error: result.error, job }, { status: 500 });
  }
  return NextResponse.json({ success: true, ...result.output, tokensUsed: result.tokensUsed });
}

// withCron adds auth + failure alerting to both entry points.
export const GET = withCron("/api/blog/generate", generateArticle, { allowAdminSecret: true });
export const POST = withCron("/api/blog/generate", generateArticle, { allowAdminSecret: true });
