import { NextRequest, NextResponse } from "next/server";
import { orchestrate } from "@/lib/agents/orchestrator";
import { withCron } from "@/lib/cron-auth";

/** One long generation call; the default limit can be shorter than it needs. */
export const maxDuration = 300;

const CATEGORIES = ["quran", "hadith", "fiqh", "seerah", "dua"] as const;

export const GET = withCron("/api/dars/generate", generateDars);

export const POST = withCron("/api/dars/generate", generateDars, {
  allowAdminSecret: true,
});

async function generateDars() {
  try {
    // Rotate through categories based on day of year
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
    const category = CATEGORIES[dayOfYear % CATEGORIES.length];

    const result = await orchestrate({
      taskType: "generate_daily_dars",
      input: { category },
      priority: "normal",
    });

    if (result.status === "error") {
      return NextResponse.json(
        { error: result.error ?? "Failed to generate dars" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      dars: result.output,
      tokensUsed: result.tokensUsed,
      durationMs: result.durationMs,
    });
  } catch (error) {
    console.error("[Dars Generation] Error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal error" },
      { status: 500 }
    );
  }
}
