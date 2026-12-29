import { NextResponse } from "next/server";
import { orchestrate } from "@/lib/agents/orchestrator";
import { nextDarsJob } from "@/lib/content/dars-queue";
import { withCron } from "@/lib/cron-auth";
import { claudeIsWriting } from "@/lib/growth/agent";

/** One long generation call; the default limit can be shorter than it needs. */
export const maxDuration = 300;

/**
 * Writes ONE lesson and leaves it in the review queue, on Tuesday and Thursday
 * (vercel.json). Two a week is the owner's choice. Nothing is published here:
 * an admin approves every lesson in /admin/content-review.
 */
async function generateDars() {
  const job = await nextDarsJob();
  if (job.kind === "wait") return NextResponse.json({ skipped: true, reason: job.reason });
  if (await claudeIsWriting()) {
    return NextResponse.json({ skipped: true, reason: "Claude is doing the writing on its own schedule." });
  }

  const result = await orchestrate({
    taskType: "generate_daily_dars",
    input: { category: job.category, writtenTitles: job.writtenTitles },
    priority: "normal",
  });

  if (result.status === "error") {
    return NextResponse.json({ error: result.error ?? "Failed to generate dars" }, { status: 500 });
  }
  return NextResponse.json({
    success: true,
    dars: result.output,
    tokensUsed: result.tokensUsed,
    durationMs: result.durationMs,
  });
}

// withCron adds auth + failure alerting to both entry points.
export const GET = withCron("/api/dars/generate", generateDars);
export const POST = withCron("/api/dars/generate", generateDars, { allowAdminSecret: true });
