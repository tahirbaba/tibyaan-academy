import { NextResponse } from "next/server";
import { withCron } from "@/lib/cron-auth";
import { sendFailureAlert } from "@/lib/alerts";
import { agentStatus, CLAUDE_COVERS_DAYS } from "@/lib/growth/agent";
import { mailStillWaiting } from "@/lib/growth/review-mail";
import { waitingForReview } from "@/lib/growth/review-queue";

/** After one day, three days, a week, and then every week. Daily mail stops being read. */
const isReminderDay = (days: number) => days === 1 || days === 3 || (days > 0 && days % 7 === 0);

/**
 * Every morning (vercel.json): reminds the academy of what waits for approval,
 * and says so when Claude has a key but has stopped coming.
 */
async function remind() {
  const [waiting, claude] = await Promise.all([waitingForReview(), agentStatus()]);

  const due = waiting.some((i) => isReminderDay(i.days));
  if (due) await mailStillWaiting(waiting);

  const lastSeen = claude.keyMade && (claude.lastVisit ?? claude.keyMade);
  const silentDays = lastSeen ? Math.floor((Date.now() - Date.parse(lastSeen)) / 86_400_000) : 0;
  const stopped = silentDays === CLAUDE_COVERS_DAYS || (silentDays > 0 && silentDays % 7 === 0);
  if (stopped) {
    await sendFailureAlert({
      source: "growth:claude-schedule",
      summary: `Claude has not come for ${silentDays} days`,
      error: new Error("The scheduled task may be paused, or its key may have been replaced."),
      context: { lastSeen, consequence: "The site's own AI writes the articles and lessons meanwhile." },
    });
  }
  return NextResponse.json({ waiting: waiting.length, reminded: due, claudeSilentDays: silentDays });
}

export const GET = withCron("/api/growth/reminder", remind, { allowAdminSecret: true });
