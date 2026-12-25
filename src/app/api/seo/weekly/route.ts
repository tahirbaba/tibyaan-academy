import { NextResponse } from "next/server";
import { withCron } from "@/lib/cron-auth";
import { buildGrowthReport, emailGrowthReport, saveGrowthReport } from "@/lib/seo/weekly-report";

/** Opens ~48 of our own pages, asks Google, then asks the AI to read it. */
export const maxDuration = 300;

/** Friday 04:00 UTC. */
async function weeklyReport() {
  const started = Date.now();
  const report = await buildGrowthReport();
  // Saved first: the articles read their new topics from it, and a mail
  // problem must not cost the week's numbers.
  await saveGrowthReport(report, Date.now() - started);
  await emailGrowthReport(report);

  // A report with a hole in it still goes out, but it is not a success.
  return NextResponse.json(report, { status: report.failures.length ? 500 : 200 });
}

export const GET = withCron("/api/seo/weekly", weeklyReport);
export const POST = withCron("/api/seo/weekly", weeklyReport, { allowAdminSecret: true });
