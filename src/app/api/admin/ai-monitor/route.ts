import { NextResponse } from "next/server";
import { requireDbAdmin } from "@/lib/db-role";
import { getDb } from "@/lib/db";
import { aiUsageLogs, users } from "@/lib/db/schema";
import { eq, sum, count, sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const auth = await requireDbAdmin();
    if (!auth.ok) return auth.response;

    const db = getDb();

    // Total tokens and cost
    const [totals] = await db
      .select({
        totalTokens: sum(aiUsageLogs.tokensUsed),
        totalCostCents: sum(aiUsageLogs.estimatedCostCents),
      })
      .from(aiUsageLogs);

    // Flagged count
    const [flagged] = await db
      .select({ count: count() })
      .from(aiUsageLogs)
      .where(eq(aiUsageLogs.isFlagged, true));

    // Flagged conversations with student names
    const flaggedConversations = await db
      .select({
        id: aiUsageLogs.id,
        studentName: users.fullName,
        sessionId: aiUsageLogs.sessionId,
        flagReason: aiUsageLogs.flagReason,
        tokensUsed: aiUsageLogs.tokensUsed,
        createdAt: aiUsageLogs.createdAt,
      })
      .from(aiUsageLogs)
      .leftJoin(users, eq(aiUsageLogs.studentId, users.id))
      .where(eq(aiUsageLogs.isFlagged, true))
      .orderBy(sql`${aiUsageLogs.createdAt} DESC`)
      .limit(20);

    return NextResponse.json({
      totalTokens: Number(totals.totalTokens) || 0,
      totalCostCents: Number(totals.totalCostCents) || 0,
      flaggedCount: flagged.count,
      flaggedConversations,
    });
  } catch (error) {
    console.error("AI monitor error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
